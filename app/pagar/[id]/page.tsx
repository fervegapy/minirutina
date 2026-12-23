// "Resume payment" page — the CTA target of the recordatorio email. Loads an
// existing pending pedido by id and lets the customer complete its payment
// WITHOUT creating a new order (reuses the same pedidoId via create-session).
import Link from "next/link";
import Image from "next/image";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { productoLabel } from "@/lib/emails/pedido-emails";
import { extraerEmail, extraerNombre } from "@/lib/contacto";
import Logo from "@/components/landing/Logo";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";
import ResumePayButton from "./ResumePayButton";

export const dynamic = "force-dynamic";

const fmt = (n: number) => "Gs. " + Math.round(n).toLocaleString("es-PY");

// Same summary shown in the checkout cart — activity counts for rutinas,
// step count for recompensas.
function resumenPersonalizacion(producto: string, personalizacion: unknown): string {
  const p = personalizacion as Record<string, unknown> | null;
  if (!p) return "";
  if (producto === "rutinas") {
    const m = Array.isArray((p as { manana?: unknown }).manana) ? (p as { manana: unknown[] }).manana.length : 0;
    const n = Array.isArray((p as { noche?: unknown }).noche)   ? (p as { noche: unknown[] }).noche.length   : 0;
    return `${m} de mañana · ${n} de noche`;
  }
  if (producto === "recompensas") {
    const cantidad = (p as { cantidad?: number }).cantidad ?? 10;
    return `${cantidad} pasos`;
  }
  if (producto === "semana") {
    const fichas = Array.isArray(p.fichas) ? (p.fichas as { cantidad?: number }[]) : [];
    return `${fichas.reduce((n, f) => n + (Number(f.cantidad) || 0), 0)} fichas`;
  }
  return "";
}

export default async function PagarPedidoPage({ params }: { params: { id: string } }) {
  const { id } = params;

  const { data: pedido } = await supabaseAdmin
    .from("pedidos")
    .select("id, estado, contacto, costo_envio, cupon_codigo, cupon_descuento, producto, nombre_nino, tipo_entrega")
    .eq("id", id)
    .maybeSingle();

  const { data: itemRows } = await supabaseAdmin
    .from("pedido_items")
    .select("producto, nombre_nino, tipo_entrega, precio_pyg, orden, color_acento, personalizacion")
    .eq("pedido_id", id)
    .order("orden", { ascending: true });

  const items = itemRows ?? [];

  // ─── Guard states ─────────────────────────────────────────────────────────
  if (!pedido) return <Shell><Estado titulo="No encontramos este pedido" texto="El enlace puede estar incompleto o vencido. Escribinos y te ayudamos." /></Shell>;

  if (pedido.estado !== "pendiente") {
    const yaPago = ["pagado", "en_produccion", "enviado", "entregado"].includes(pedido.estado);
    return (
      <Shell>
        <Estado
          titulo={yaPago ? "Este pedido ya está pagado" : "Este pedido ya fue procesado"}
          texto={yaPago ? "¡Gracias! No hace falta que vuelvas a pagar." : "Si tenés dudas, escribinos y lo revisamos."}
        />
      </Shell>
    );
  }

  if (items.length === 0) {
    return <Shell><Estado titulo="No pudimos cargar el pedido" texto="Escribinos por WhatsApp y completamos el pago juntos." /></Shell>;
  }

  // ─── Amounts ──────────────────────────────────────────────────────────────
  const subtotal = items.reduce((s, it) => s + (Number(it.precio_pyg) || 0), 0);
  const envio    = Number(pedido.costo_envio) || 0;
  const descuento = Number(pedido.cupon_descuento) || 0;
  const total    = Math.max(0, subtotal - descuento) + envio;

  const first = items[0];
  const esFisico = first.tipo_entrega !== "digital";
  const modalidad = esFisico ? (envio > 0 ? "delivery" : "pickup") : null;

  return (
    <Shell>
      <div className="px-2 pt-3 pb-6">
        <h1 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>Completá tu pedido</h1>
        <p className="mt-2 text-base md:text-lg">Pedido #{pedido.id.slice(0, 8).toUpperCase()}</p>
      </div>

      <div className="rounded-[2.25rem] bg-white px-5 py-6 md:p-9 mb-5">
        <ul className="divide-y-2 divide-[#22244e]/10">
          {items.map((it, i) => (
            <li key={i} className="flex gap-3 py-4 first:pt-0">
              <div className="relative size-20 shrink-0 rounded-2xl bg-[#c6dbc0]">
                <Image src={DIBUJO[it.producto] ?? `/productos/${it.producto}.webp`} alt="" fill sizes="80px" className="object-contain p-1.5 -rotate-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-medium leading-tight tracking-tight">{productoLabel(it.producto)}</h2>
                <p className="text-base font-semibold break-words">Para {it.nombre_nino}</p>
                <p className="text-sm">
                  {resumenPersonalizacion(it.producto, it.personalizacion)}
                  {" · "}{it.tipo_entrega === "digital" ? "Digital" : "Impreso"}
                </p>
                <p className="mt-1 font-display text-lg font-medium tabular-nums">{fmt(Number(it.precio_pyg) || 0)}</p>
              </div>
            </li>
          ))}
        </ul>

        <dl className="pt-5 border-t-2 border-[#22244e]/10 space-y-2 text-base tabular-nums">
          <Linea label="Subtotal" value={fmt(subtotal)} />
          {descuento > 0 && <Linea label="Descuento" value={`- ${fmt(descuento)}`} />}
          {esFisico && <Linea label={envio > 0 ? "Envío" : "Retiro"} value={envio > 0 ? fmt(envio) : "Gratis"} />}
          <div className="flex items-baseline justify-between gap-4 pt-2">
            <dt className="font-semibold">Total</dt>
            <dd className="font-display text-2xl font-medium">{fmt(total)}</dd>
          </div>
        </dl>
      </div>

      <ResumePayButton
        pedidoId={pedido.id}
        productoPyg={subtotal}
        envioPyg={envio}
        cuponCodigo={pedido.cupon_codigo ?? null}
        email={extraerEmail(pedido.contacto)}
        nombreComprador={extraerNombre(pedido.contacto)}
        nombreNino={first.nombre_nino}
        producto={first.producto}
        tipoEntrega={first.tipo_entrega === "digital" ? "digital" : "fisico"}
        modalidad={modalidad}
        total={total}
      />

      <p className="text-center text-sm mt-4">
        Pago seguro procesado por dLocal.
      </p>
    </Shell>
  );
}

const DIBUJO: Record<string, string> = {
  rutinas: "/home/2b/dia-es.webp",
  recompensas: "/home/2b/recompensas-es.webp",
  semana: "/home/2b/semana-es.webp",
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#faf6e7] text-[#22244e]">
      <header className="w-full max-w-2xl mx-auto px-5 h-16 flex items-center">
        <Link href="/" className="flex items-center h-10"><Logo priority /></Link>
      </header>
      <main className="flex-1 flex flex-col w-full max-w-2xl mx-auto px-3 pb-6">{children}</main>
    </div>
  );
}

function Linea({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Estado({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex-1 rounded-[2.25rem] bg-[#c6dbc0] px-6 py-12 text-center flex flex-col items-center justify-center">
      <h1 className={cn(s.titular, "text-[2.25rem] md:text-5xl")}>{titulo}</h1>
      <p className="mt-4 text-base md:text-lg max-w-sm text-pretty">{texto}</p>
      <Link href="/" className="mt-8 inline-flex items-center justify-center h-14 px-7 rounded-full bg-[#22244e] text-white text-base font-semibold hover:bg-[#22244e]/90">
        Volver al inicio
      </Link>
    </div>
  );
}
