// Abre el pago de un pedido que ya existe: devuelve la URL del checkout de
// dLocal Go (o la de confirmación, si un cupón cubre todo).
//
// El navegador solo manda el id del pedido y el total que tiene en pantalla.
// Monto, moneda, descuento, nombre y email salen de la base (ver
// lib/pedido-servidor.ts). dLocal avisa en /api/dlocal/webhook y ahí se marca
// el pedido como pagado.
import { NextRequest, NextResponse } from "next/server";
import { createPayment, buildOrderId } from "@/lib/dlocal";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { enviarPedidoConfirmado, idiomaDePedido, labelDescarga, productoLabel } from "@/lib/emails/pedido-emails";
import { prefijo, type Locale } from "@/lib/i18n";
import { instructivosDe, textosInstructivo } from "@/components/pdf/InstructivoPDF";
import { captureServerEvent } from "@/lib/posthog-server";
import { notificarPagoTelegram, telegramConfigurado } from "@/lib/telegram";
import { PAIS_DLOCAL } from "@/lib/mercado";
import { extraerEmail, extraerNombre } from "@/lib/contacto";
import { limitar } from "@/lib/limites";
import { descripcionPago, pedidoCobrable, reservarCupon, type Cotizacion } from "@/lib/pedido-servidor";
import { SITIO } from "@/lib/sitio";

const mal = (error: string, status: number, codigo?: string) => NextResponse.json({ ok: false, error, codigo }, { status });

// dLocal no acepta pagos de menos de ~1 USD: si el cupón cubre todo, el pedido
// se marca pagado acá mismo.
async function confirmarSinPago(c: Cotizacion, idioma: Locale) {
  const pedidoId = c.pedido.id;
  const { data: marcado, error } = await supabaseAdmin
    .from("pedidos")
    .update({ estado: "pagado", metodo_pago: "cupon_100" })
    .eq("id", pedidoId)
    .eq("estado", "pendiente")      // dos clics a la vez: solo uno manda el email
    .select("id");
  if (error) throw new Error(`cupón 100%: ${error.message}`);
  if (!marcado?.length) return;

  const email = extraerEmail(c.pedido.contacto);
  const tgOk = await notificarPagoTelegram({
    pedidoId,
    items: c.items.map((it) => ({
      producto: productoLabel(it.producto), nombreNino: it.nombre_nino,
      tipoEntrega: it.tipo_entrega, precioPyg: Number(it.precio_pyg) || 0,
    })),
    totalPyg: 0,
    metodo:   `Cupón 100% (${c.cupon?.codigo ?? "?"})`,
    contacto: email,
  }).catch(() => false);
  if (telegramConfigurado() && !tgOk) {
    captureServerEvent({
      distinctId: email?.toLowerCase() ?? pedidoId,
      event:      "telegram_notificacion_fallida",
      properties: { pedido_id: pedidoId, origen: "cupon_100" },
    }).catch(() => {});
  }
  if (!email) return;

  // Un botón de descarga por tablero digital en vez de adjuntos: así este
  // pedido no espera a que se armen los PDFs.
  const downloadButtons = c.items
    .filter((it) => it.tipo_entrega === "digital")
    .map((it) => ({ label: labelDescarga(it.nombre_nino, idioma), href: `${SITIO}/api/pdf/${it.id}` }));
  for (const prod of instructivosDe(c.items.filter((it) => it.tipo_entrega === "digital"))) {
    const q = new URLSearchParams({ ...(idioma === "es" ? {} : { idioma }), ...(prod ? { producto: prod } : {}) }).toString();
    downloadButtons.push({
      label: textosInstructivo(idioma, prod).titulo,
      href:  `${SITIO}/api/pdf/instructivo${q ? `?${q}` : ""}`,
    });
  }
  // sendEmail no lanza si Resend falla: devuelve { ok: false }.
  const envio = await enviarPedidoConfirmado({
    to: email, nombreCliente: extraerNombre(c.pedido.contacto), pedidoId,
    items: c.items.map((it) => ({
      productoLabel: productoLabel(it.producto, idioma), nombreNino: it.nombre_nino,
      tipoEntrega: it.tipo_entrega === "digital" ? "digital" as const : "fisico" as const,
      precioPyg: Number(it.precio_pyg) || 0,
    })),
    total: 0, descuento: c.descuento, downloadButtons, idioma,
  }).catch((e) => ({ ok: false as const, error: e instanceof Error ? e.message : String(e) }));
  if (!envio.ok) {
    console.error("[create-session] email de cupón 100% NO enviado para", pedidoId, ":", envio.error);
    captureServerEvent({
      distinctId: email.toLowerCase(),
      event:      "email_confirmacion_fallido",
      properties: { pedido_id: pedidoId, error: envio.error ?? "unknown", origen: "cupon_100" },
    }).catch(() => {});
  }
}

export async function POST(req: NextRequest) {
  // Ambiente de prueba (ver middleware.ts): no se cobra.
  if (process.env.NEXT_PUBLIC_PAGOS_BLOQUEADOS === "1") return mal("Sitio de prueba: las compras están desactivadas.", 403);
  const freno = await limitar(req, "pago", 30);
  if (freno) return freno;

  try {
    const body = (await req.json().catch(() => null)) as { pedidoId?: unknown; totalVisto?: unknown } | null;
    const r = await pedidoCobrable(body?.pedidoId, body?.totalVisto);
    if (!r.ok) return mal(r.error, r.status, r.codigo);
    const { c } = r;
    const gratis = c.total === 0 && c.descuento > 0;
    if (c.total <= 0 && !gratis) return mal("Datos del pedido incompletos.", 400);

    const email = extraerEmail(c.pedido.contacto);
    if (!(await reservarCupon(c, email))) return mal("Ese cupón alcanzó su límite de usos. Recargá la página para ver el total.", 409, "cupon");

    const idioma = idiomaDePedido(c.items);
    const pre = prefijo(idioma);
    const exito = `${SITIO}${pre}/confirmacion?pedido_id=${c.pedido.id}&pagado=1`;
    if (gratis) {
      await confirmarSinPago(c, idioma);
      return NextResponse.json({ ok: true, url: exito });
    }

    const pais = PAIS_DLOCAL[c.moneda];
    const payment = await createPayment({
      amount:           c.total,
      currency:         c.moneda,
      // USD sin país: el checkout hospedado de dLocal se lo pide al pagador.
      ...(pais ? { country: pais } : {}),
      order_id:         buildOrderId(c.pedido.id),   // único por intento
      description:      descripcionPago(c),
      success_url:      exito,
      back_url:         `${SITIO}${pre}/checkout?cancelado=1`,
      notification_url: `${SITIO}/api/dlocal/webhook`,
      payer: { name: extraerNombre(c.pedido.contacto) ?? undefined, email: email ?? undefined },
    });
    if (!payment.redirect_url) return mal("dLocal no devolvió URL de pago.", 502);

    await supabaseAdmin.from("pedidos")
      .update({ dlocal_payment_id: payment.id, metodo_pago: "dlocal", moneda_pago: c.moneda })
      .eq("id", c.pedido.id).eq("estado", "pendiente");
    return NextResponse.json({ ok: true, url: payment.redirect_url });
  } catch (e) {
    // El detalle queda en los registros: puede traer datos de dLocal o la base.
    console.error("[dlocal/create-session]", e);
    return mal("No se pudo iniciar el pago. Probá de nuevo en unos minutos.", 500);
  }
}
