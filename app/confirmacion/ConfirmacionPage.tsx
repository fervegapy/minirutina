import { cotizarPedido } from "@/lib/pedido-servidor";
import { UUID_RE } from "@/lib/validar-pedido";
import MetaPurchase from "@/components/meta/MetaPurchase";
import Logo from "@/components/landing/Logo";
import ConfirmacionView from "./ConfirmacionView";
import { getMoneda, vendeImpreso } from "@/lib/mercado";
import type { Locale } from "@/lib/i18n";

// Server wrapper: when the customer lands here after a confirmed payment
// (`pagado=1`), reads the pedido's real total so the Meta Purchase event
// carries the amount actually charged (items − cupón + envío, en su moneda).
// The `fallback=1` path (pedido saved but gateway didn't open) never counts.
// Lo renderizan app/confirmacion/page.tsx (español) y
// app/[locale]/confirmacion/page.tsx (inglés y portugués).
export default async function ConfirmacionPage({
  searchParams,
  idioma = "es",
}: {
  searchParams: Promise<{ pedido_id?: string; pagado?: string }>;
  idioma?: Locale;
}) {
  const { pedido_id: pedidoId, pagado } = await searchParams;
  const c = pagado === "1" && pedidoId && UUID_RE.test(pedidoId)
    ? await cotizarPedido(pedidoId).catch(() => null)   // la pantalla sale igual si la base falla
    : null;
  const purchase = c && c.items.length > 0
    ? { pedidoId: c.pedido.id, value: c.total, moneda: c.moneda, productos: c.items.map((it) => it.producto) }
    : null;

  return (
    <>
      {purchase && <MetaPurchase {...purchase} />}
      {/* Fuera de Paraguay es todo digital: llega por email, no "se envía". */}
      <ConfirmacionView logo={<Logo priority />} idioma={idioma} soloDigital={!vendeImpreso(await getMoneda())} nombreNino={c?.items[0]?.nombre_nino ?? null} />
    </>
  );
}
