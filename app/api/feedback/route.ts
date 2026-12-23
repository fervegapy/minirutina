// Feedback del sitio: comentario suelto o calificación del pedido.
// Guarda en public.feedback (supabase/feedback.sql). Si la tabla todavía no
// existe, el comentario va a public.mensajes para que no se pierda.
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const VENTANA_MIN = 10;
const MAXIMO = 5;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MOTIVOS = ["idea", "error", "otro"];

const mal = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = (await req.json()) as Record<string, unknown>; } catch { return mal("JSON inválido."); }
  if (!b || typeof b !== "object") return mal("JSON inválido.");

  const tipo = b.tipo === "calificacion" ? "calificacion" : "comentario";
  const texto = typeof b.texto === "string" ? b.texto.trim().slice(0, 1000) : "";
  const puntaje = tipo === "calificacion" ? Number(b.puntaje) : null;
  if (tipo === "comentario" && texto.length < 3) return mal("Falta el comentario.");
  if (tipo === "calificacion" && !(Number.isInteger(puntaje) && puntaje! >= 1 && puntaje! <= 5)) return mal("Falta el puntaje.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-real-ip");
  if (ip) {
    const { count } = await supabaseAdmin
      .from("feedback").select("id", { count: "exact", head: true })
      .eq("ip", ip).gte("created_at", new Date(Date.now() - VENTANA_MIN * 60_000).toISOString());
    if ((count ?? 0) >= MAXIMO) return mal("Demasiados mensajes seguidos. Probá en unos minutos.", 429);
  }

  const fila = {
    tipo, puntaje, texto: texto || null, ip,
    motivo:     tipo === "comentario" && MOTIVOS.includes(b.motivo as string) ? (b.motivo as string) : null,
    pantalla:   typeof b.pantalla === "string" ? b.pantalla.slice(0, 200) : null,
    pedido_id:  typeof b.pedidoId === "string" && UUID.test(b.pedidoId) ? b.pedidoId : null,
    idioma:     typeof b.idioma === "string" ? b.idioma.slice(0, 5) : null,
    user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
  };
  const { error } = await supabaseAdmin.from("feedback").insert(fila);
  if (!error) return NextResponse.json({ ok: true });

  if (error.code === "PGRST205" || error.code === "42P01") {   // falta crear la tabla
    const detalle = [puntaje ? `Calificación: ${puntaje} de 5` : fila.motivo && `Motivo: ${fila.motivo}`, texto, fila.pantalla && `Pantalla: ${fila.pantalla}`].filter(Boolean).join("\n");
    const { error: e2 } = await supabaseAdmin.from("mensajes").insert({ nombre: "Feedback del sitio", email: "sin email", mensaje: detalle, ip, user_agent: fila.user_agent });
    if (!e2) return NextResponse.json({ ok: true });
  }
  console.error("[feedback]", error);
  return mal("No se pudo guardar. Probá de nuevo.", 500);
}
