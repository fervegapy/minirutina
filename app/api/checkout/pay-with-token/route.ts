// Cobro con la tarjeta cargada en nuestra página (SmartFields). Recibe el token
// que arma dlocal.js; el monto y los datos salen de la base, igual que en
// create-session.
//
//   { ok: true, status: "PAID" }                  → a /confirmacion
//   { ok: true, status: "PENDING", redirectUrl }  → falta 3-D Secure
//   { ok: false, error }                          → rechazado
import { NextRequest, NextResponse } from "next/server";
import { createPaymentWithToken, buildOrderId } from "@/lib/dlocal";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { idiomaDePedido } from "@/lib/emails/pedido-emails";
import { extraerEmail, extraerNombre } from "@/lib/contacto";
import { prefijo } from "@/lib/i18n";
import { limitar } from "@/lib/limites";
import { descripcionPago, pedidoCobrable, reservarCupon } from "@/lib/pedido-servidor";
import { SITIO } from "@/lib/sitio";

const mal = (error: string, status: number, codigo?: string) => NextResponse.json({ ok: false, error, codigo }, { status });

export async function POST(req: NextRequest) {
  // Ambiente de prueba (ver middleware.ts): no se cobra.
  if (process.env.NEXT_PUBLIC_PAGOS_BLOQUEADOS === "1") return mal("Sitio de prueba: las compras están desactivadas.", 403);
  // Más bajo que create-session: acá se podrían probar tarjetas robadas.
  const freno = await limitar(req, "tarjeta", 8);
  if (freno) return freno;

  try {
    const body = (await req.json().catch(() => null)) as { pedidoId?: unknown; totalVisto?: unknown; token?: unknown } | null;
    if (typeof body?.token !== "string" || !body.token || body.token.length > 500) return mal("Faltan datos del pago.", 400);
    const r = await pedidoCobrable(body.pedidoId, body.totalVisto);
    if (!r.ok) return mal(r.error, r.status, r.codigo);
    const { c } = r;
    if (c.moneda !== "PYG" || c.total <= 0) return mal("Monto inválido.", 400);

    const email = extraerEmail(c.pedido.contacto);
    if (!(await reservarCupon(c, email))) return mal("Ese cupón alcanzó su límite de usos. Recargá la página para ver el total.", 409, "cupon");

    const pre = prefijo(idiomaDePedido(c.items));
    const payment = await createPaymentWithToken({
      amount:           c.total,
      currency:         "PYG",
      country:          "PY",
      order_id:         buildOrderId(c.pedido.id),   // único por intento
      description:      descripcionPago(c),
      token:            body.token,
      notification_url: `${SITIO}/api/dlocal/webhook`,
      success_url:      `${SITIO}${pre}/confirmacion?pedido_id=${c.pedido.id}&pagado=1`,
      back_url:         `${SITIO}${pre}/checkout?cancelado=1`,
      payer: { name: extraerNombre(c.pedido.contacto) ?? undefined, email: email ?? undefined },
    });

    await supabaseAdmin.from("pedidos")
      .update({ dlocal_payment_id: payment.id, metodo_pago: "dlocal", moneda_pago: "PYG" })
      .eq("id", c.pedido.id).eq("estado", "pendiente");

    if (payment.status === "PENDING" && payment.redirect_url) {
      return NextResponse.json({ ok: true, status: "PENDING", redirectUrl: payment.redirect_url });
    }
    // El webhook es el que marca el pedido como pagado y manda los emails.
    if (payment.status === "PAID") return NextResponse.json({ ok: true, status: "PAID" });
    return mal(`El pago no pudo procesarse (estado: ${payment.status}).`, 402);
  } catch (e) {
    console.error("[dlocal/pay-with-token]", e);
    return mal("No se pudo procesar el pago. Probá de nuevo o con otra tarjeta.", 500);
  }
}
