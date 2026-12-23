import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Genero } from "@/lib/iconAssets";
import { generateBuffer, type PdfData, type PdfMode } from "@/lib/pdf/render";
import { esAdmin } from "@/lib/admin-sesion";
import { isLocale } from "@/lib/i18n";
import { limitar } from "@/lib/limites";
import { limpiarTablero } from "@/lib/validar-pedido";
import type { FichaSemana,
  PersonalizacionRutinas,
  PersonalizacionRecompensas,
} from "@/types/pedido";

// Generar PDFs en una función "fría" tarda ~30 s. Techo explícito para que
// el límite de Vercel no corte la vista previa o la descarga a la mitad.
export const maxDuration = 60;

// Hard-coded test pedido — used when pedidoId === "test" (rutinas only)
const TEST_PEDIDO = {
  id: "test",
  producto: "rutinas" as const,
  nombre_nino: "Sofía",
  color_acento: "#A5C9E8",
  personalizacion: {
    manana: ["levantarse", "cama", "bano", "cepillo", "vestirse", "desayunar", "agua"],
    noche: ["cena", "bano", "pijama", "cepillarse", "cuento", "orar", "dormir"],
    genero: "nina" as Genero,
  },
};

// ─── Route handler ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const crudo = await req.text();
  if (crudo.length > 50_000) return NextResponse.json({ error: "Demasiado grande" }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(crudo) as Record<string, unknown>; } catch { body = {}; }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });

  // Preview mode: inline data, watermarked, served inline (not as a download)
  if (body.preview) {
    const freno = await limitar(req, "previa", 80);
    if (freno) return freno;
    // Los mismos controles que al comprar: lo que no se puede vender, no se dibuja.
    const t = limpiarTablero({
      producto: body.producto ?? "rutinas", nombre_nino: body.nombreNino, color_acento: body.colorAcento,
      personalizacion: body,
    });
    if (!t) return NextResponse.json({ error: "Tablero incompleto" }, { status: 400 });
    const buffer = await generateBuffer(
      t.producto,
      {
        ...(t.personalizacion as Omit<PdfData, "nombreNino" | "colorAcento">),
        nombreNino:  t.nombre_nino,
        colorAcento: t.color_acento,
        idioma:      isLocale(body.idioma) ? body.idioma : "es",
        armado:      true, // Semanal: la vista previa muestra un ejemplo con las fichas puestas
      },
      true,
    );
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="preview.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // De acá para abajo es el archivo final sin marca de agua: solo el equipo.
  // Los clientes lo reciben por email o en /api/pdf/[itemId] si está pagado.
  if (!(await esAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  // Pedido mode: fetch from DB (or use test hardcode).
  // Accepts either:
  //   { pedidoItemId } → new multi-item path, reads from pedido_items
  //   { pedidoId }     → legacy single-item path, reads from pedidos
  //   { pedidoId: "test" } → hardcoded test fixture
  const { pedidoId, pedidoItemId } = body as {
    pedidoId?:     string;
    pedidoItemId?: string;
  };
  let pedido: typeof TEST_PEDIDO;
  // Used later when uploading to Storage — items get a per-item filename.
  const storageId = pedidoItemId ?? pedidoId ?? "test";

  if (pedidoId === "test") {
    pedido = TEST_PEDIDO;
  } else if (pedidoItemId) {
    const { data, error } = await supabaseAdmin
      .from("pedido_items")
      .select("*")
      .eq("id", pedidoItemId)
      .single();
    if (error || !data) {
      return NextResponse.json({ error: "Pedido item not found" }, { status: 404 });
    }
    // Map item shape → pedido shape for the generator.
    pedido = {
      ...TEST_PEDIDO,
      nombre_nino:    data.nombre_nino,
      color_acento:   data.color_acento,
      producto:       data.producto,
      personalizacion: data.personalizacion,
      tipo_entrega:   data.tipo_entrega,
    } as typeof TEST_PEDIDO;
  } else if (pedidoId) {
    const { data, error } = await supabaseAdmin
      .from("pedidos")
      .select("*")
      .eq("id", pedidoId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Pedido not found" }, { status: 404 });
    }
    pedido = data;
  } else {
    return NextResponse.json({ error: "Missing pedidoId or pedidoItemId" }, { status: 400 });
  }

  const producto = pedido.producto ?? "rutinas";
  const p = pedido.personalizacion as
    & Partial<PersonalizacionRutinas>
    & Partial<PersonalizacionRecompensas>
    & { genero?: Genero | null; idioma?: string; fichas?: FichaSemana[] };

  const mode: PdfMode = body.mode === "imprenta" ? "imprenta" : "cliente";

  // Paid path: no watermark — this is the final printable file (or the
  // expanded imprenta file with extra ficha pages).
  const buffer = await generateBuffer(
    producto,
    {
      nombreNino:  pedido.nombre_nino,
      colorAcento: pedido.color_acento,
      manana:      p.manana,
      noche:       p.noche,
      genero:      p.genero ?? null,
      cantidad:    p.cantidad,
      sticker:     p.sticker,
      idioma:      p.idioma,
      personaje:   p.personaje,
      fichas:      p.fichas,
    },
    false,
    mode,
  );

  // Test mode OR imprenta mode: return PDF directly so the admin can
  // download/preview without going through Supabase Storage.
  if (pedidoId === "test" || mode === "imprenta") {
    const fname = mode === "imprenta"
      ? `imprenta-${pedido.nombre_nino ?? storageId}.pdf`
      : `tablero-${pedido.nombre_nino ?? storageId}.pdf`;
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${fname}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // Upload to Supabase Storage — per-item filenames keep multi-item
  // pedidos from clobbering each other.
  const fileName = `${storageId}.pdf`;
  const { error: uploadError } = await supabaseAdmin.storage
    .from("pdfs")
    .upload(fileName, buffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: "Upload failed", detail: uploadError.message }, { status: 500 });
  }

  // Signed URL valid for 48h
  const { data: signed, error: signError } = await supabaseAdmin.storage
    .from("pdfs")
    .createSignedUrl(fileName, 60 * 60 * 48);

  if (signError || !signed) {
    return NextResponse.json({ error: "Could not create signed URL" }, { status: 500 });
  }

  // Persist URL on the pedido (legacy path only — pedido_items doesn't
  // have an archivo_url column today, and the cliente PDF download path
  // is only used by the legacy single-item /confirmacion page).
  if (pedidoId && pedidoId !== "test") {
    await supabaseAdmin
      .from("pedidos")
      .update({ archivo_url: signed.signedUrl })
      .eq("id", pedidoId);
  }

  return NextResponse.json({ url: signed.signedUrl });
}
