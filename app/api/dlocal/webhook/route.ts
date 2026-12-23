// dLocal Go webhook handler.
//
// dLocal POSTs { "payment_id": "DP-xxx" } with an HMAC-SHA256 signature in
// the Authorization header. We verify it, fetch the full payment to read
// its status, and if PAID we mark the pedido as 'pagado' + fire the
// customer / admin notification emails (same as the old Stripe webhook).
import { formatPrecio, isMoneda, type Moneda } from "@/lib/mercado";
import { NextRequest, NextResponse } from "next/server";
import { getPayment, verifyWebhookSignature, pedidoIdFromOrderId, type DlocalPayment } from "@/lib/dlocal";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";
import { enviarPedidoConfirmado, idiomaDePedido, productoLabel } from "@/lib/emails/pedido-emails";
import { avisoInterno } from "@/lib/emails/template";
import { generarAdjuntosDigitales } from "@/lib/pdf/adjuntos";
import { extraerNombre } from "@/lib/contacto";
import { captureServerEvent } from "@/lib/posthog-server";
import { propiedadesDeAtribucion, type Atribucion } from "@/lib/atribucion";
import { escaparHtml, notificarPagoTelegram, sendTelegram, telegramConfigurado } from "@/lib/telegram";
import { getAdminEmails } from "@/lib/admin-emails";
import { cotizarPedido } from "@/lib/pedido-servidor";
import { SITIO } from "@/lib/sitio";

export const runtime = "nodejs";
// Generar PDFs en una función "fría" tarda ~30 s. Sin este techo explícito,
// el límite de Vercel podría cortar la función a la mitad (el pedido queda
// pagado y el email con el PDF no sale). No la hace más lenta: es un tope.
export const maxDuration = 60;

function extractEmail(contacto?: string | null): string | null {
  if (!contacto) return null;
  const m = contacto.match(/Email:\s*([^\s|]+)/i);
  // En minúsculas: es el distinct_id de PostHog y el navegador identifica con
  // el email en minúsculas (lib/tracking.ts). Si difieren, la venta queda en
  // otra persona y pierde la visita que la originó.
  return m?.[1]?.toLowerCase() ?? null;
}

/** Llegó plata que no cierra con el pedido: lo revisa una persona. */
async function avisarPagoRaro(pedidoId: string, payment: DlocalPayment, motivo: string) {
  const nro = pedidoId.slice(0, 8).toUpperCase();
  const monto = `${payment.currency ?? "?"} ${Number(payment.amount) || 0}`;
  console.error("[dlocal/webhook] pago para revisar", { pedidoId, pago: payment.id, monto, motivo });
  const html = avisoInterno({
    titulo: "Pago para revisar", destacado: monto,
    filas: [["Pedido", nro], ["Pago en dLocal", payment.id]],
    mensaje: motivo,
    boton: { href: `${SITIO}/admin/pedidos/${pedidoId}`, label: "Ver el pedido" },
  });
  await Promise.all([
    sendTelegram(`⚠️ <b>Pago para revisar</b>\nPedido #${nro} · ${escaparHtml(monto)}\n${escaparHtml(motivo)}`),
    ...getAdminEmails().map((to) => sendEmail({ to, subject: `Pago para revisar: pedido #${nro}`, html })),
  ]).catch((e) => console.error("[dlocal/webhook] aviso de pago raro falló:", e));
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const auth = req.headers.get("authorization");

  if (!(await verifyWebhookSignature(rawBody, auth))) {
    console.error("[dlocal/webhook] invalid signature");
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let paymentId: string | undefined;
  try {
    paymentId = (JSON.parse(rawBody) as { payment_id?: string }).payment_id;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  if (!paymentId) {
    return NextResponse.json({ error: "missing payment_id" }, { status: 400 });
  }

  try {
    // Always fetch the authoritative status from dLocal.
    const payment = await getPayment(paymentId);
    // order_id is `<pedidoUuid>-r<token>` (unique per attempt) — parse the
    // pedido UUID back out. Legacy order_ids that ARE the raw UUID still work.
    const pedidoId = pedidoIdFromOrderId(payment.order_id);
    if (!pedidoId) {
      console.warn("[dlocal/webhook] payment", paymentId, "has no order_id");
      return NextResponse.json({ received: true });
    }

    if (payment.status !== "PAID") {
      // Capture the non-PAID terminal states (REJECTED / EXPIRED /
      // CANCELLED) to PostHog so we can analyze drop-off reasons. We use
      // the pedido_id as distinct_id since we don't have an email here.
      if (["REJECTED", "EXPIRED", "CANCELLED"].includes(payment.status)) {
        captureServerEvent({
          distinctId: pedidoId,
          event:      "pago_fallido",
          properties: {
            pedido_id:        pedidoId,
            dlocal_payment:   payment.id,
            status:           payment.status,
            payment_method:   payment.payment_method_type ?? null,
            amount_pyg:       Number(payment.amount) || 0,
            currency:         payment.currency ?? "PYG",
          },
        }).catch(() => {});
      }
      console.log("[dlocal/webhook]", paymentId, "status", payment.status);
      return NextResponse.json({ received: true });
    }

    // ¿Pagaron lo que vale el pedido? Sin esto, cualquier cobro aprobado a
    // nombre del pedido lo daba por pagado.
    const cotizacion = await cotizarPedido(pedidoId);
    if (!cotizacion) {
      console.warn("[dlocal/webhook] no existe el pedido", pedidoId);
      return NextResponse.json({ received: true });
    }
    if (cotizacion.pedido.estado === "pendiente" &&
        (payment.currency !== cotizacion.moneda || !(Number(payment.amount) + 0.01 >= cotizacion.total))) {
      await avisarPagoRaro(pedidoId, payment, `No coincide con el pedido, que vale ${formatPrecio(cotizacion.total, cotizacion.moneda)}. Quedó pendiente.`);
      return NextResponse.json({ received: true });
    }

    // Solo pasa de pendiente a pagado, y una vez: dLocal puede repetir el aviso
    // y no hay que reenviar emails ni volver atrás un pedido ya entregado.
    const { data: updated, error: updErr } = await supabaseAdmin
      .from("pedidos")
      .update({
        estado:            "pagado",
        dlocal_payment_id: payment.id,
        metodo_pago:       "dlocal",
        moneda_pago:       payment.currency ?? "PYG",
      })
      .eq("id", pedidoId)
      .eq("estado", "pendiente")
      .select("id, nombre_nino, producto, contacto, costo_envio, cupon_descuento");

    if (updErr) {
      console.error("[dlocal/webhook] supabase update error:", updErr);
      return NextResponse.json({ error: "db update failed" }, { status: 500 });
    }
    if (!updated || updated.length === 0) {
      const { data: previo } = await supabaseAdmin
        .from("pedidos").select("dlocal_payment_id").eq("id", pedidoId).maybeSingle();
      if (previo?.dlocal_payment_id !== payment.id) {
        await avisarPagoRaro(pedidoId, payment, "El pedido ya estaba pagado: puede ser un pago repetido para devolver.");
      }
      return NextResponse.json({ received: true });
    }

    const pedido = updated[0] as { id: string; nombre_nino: string; producto: string; costo_envio?: number | null; cupon_descuento?: number | null; contacto?: string | null };
    // Moneda real del cobro: Gs. en Paraguay, ARS/BRL/USD afuera. `montoPyg`
    // queda con su nombre histórico pero va en esa moneda.
    const moneda: Moneda = isMoneda(payment.currency) ? payment.currency : "PYG";
    const montoPyg = Number(payment.amount) || 0;
    const fmtM = (n: number) => formatPrecio(n, moneda);

    // Customer email
    const customerEmail = extractEmail(pedido.contacto);

    // Origen de la venta. Consulta aparte y tolerante a errores: si la
    // columna todavía no existe, el pago igual se confirma sin atribución.
    const { data: atribRow } = await supabaseAdmin
      .from("pedidos")
      .select("atribucion")
      .eq("id", pedidoId)
      .maybeSingle();
    const atribucion = (atribRow as { atribucion?: Atribucion | null } | null)?.atribucion ?? null;

    // Fetch items so emails + analytics reflect the full cart.
    const { data: itemsRows } = await supabaseAdmin
      .from("pedido_items")
      .select("*")
      .eq("pedido_id", pedidoId)
      .order("orden", { ascending: true });
    const items = ((itemsRows ?? []) as Array<{
      producto: string; nombre_nino: string; tipo_entrega: string; precio_pyg: number;
      precio_moneda?: number | null; orden: number; personalizacion?: unknown;
    }>).map((it) => ({
      ...it,
      // Precio en la moneda del cobro (los pedidos de afuera lo guardan en
      // precio_moneda; precio_pyg queda en 0).
      precio_pyg: moneda === "PYG" ? Number(it.precio_pyg) || 0 : Number(it.precio_moneda) || 0,
    }));

    // Subject / headline reflect single vs multi-item.
    const subjectName = items.length > 1
      ? `${items.length} tableros (${items.map((it) => it.nombre_nino).join(", ")})`
      : `${pedido.nombre_nino} (${productoLabel(pedido.producto)})`;

    // Team Telegram ping — awaited (serverless can freeze right after the
    // response, killing in-flight fetches) and flagged to PostHog on failure
    // so a silent miss is queryable. Never throws, so it can't block the 200.
    const tgOk = await notificarPagoTelegram({
      pedidoId,
      items: items.length > 0
        ? items.map((it) => ({
            producto:    productoLabel(it.producto),
            nombreNino:  it.nombre_nino,
            tipoEntrega: it.tipo_entrega,
            precioPyg:   it.precio_pyg,
          }))
        : [{
            producto:    productoLabel(pedido.producto),
            nombreNino:  pedido.nombre_nino,
            tipoEntrega: "fisico",
            precioPyg:   montoPyg,
          }],
      totalPyg: montoPyg,
      metodo:   "dLocal",
      contacto: pedido.contacto,
      moneda,
    }).catch(() => false);
    if (telegramConfigurado() && !tgOk) {
      captureServerEvent({
        distinctId: customerEmail ?? pedidoId,
        event:      "telegram_notificacion_fallida",
        properties: { pedido_id: pedidoId, origen: "dlocal_webhook" },
      }).catch(() => {});
    }

    // Server-side analytics — confirmed payment.
    captureServerEvent({
      distinctId: customerEmail ?? pedidoId,
      event:      "pago_completado",
      properties: {
        pedido_id:      pedidoId,
        dlocal_payment: payment.id,
        items_count:    items.length,
        productos:      items.map((it) => it.producto),
        amount_pyg:     montoPyg,
        currency:       payment.currency ?? "PYG",
        payment_method: payment.payment_method_type ?? null,
        ...propiedadesDeAtribucion(atribucion),
      },
    }).catch(() => {});

    if (customerEmail) {
      // Idioma en el que compró (el checkout lo guarda en cada ítem).
      const idioma = idiomaDePedido(items);
      // Map items → branded email summary. Fall back to the pedido's legacy
      // columns when there are no pedido_items rows (old single-item orders).
      const emailItems = items.length > 0
        ? items.map((it) => ({
            productoLabel: productoLabel(it.producto, idioma),
            nombreNino:    it.nombre_nino,
            tipoEntrega:   it.tipo_entrega === "digital" ? ("digital" as const) : ("fisico" as const),
            precioPyg:     it.precio_pyg,
          }))
        : [{
            productoLabel: productoLabel(pedido.producto, idioma),
            nombreNino:    pedido.nombre_nino,
            tipoEntrega:   ("fisico" as const),
            precioPyg:     montoPyg,
          }];
      // Auto-generate the print-ready PDF for any digital item and attach it
      // to the confirmation email. Físico items go through producción/envío.
      const adjuntos = await generarAdjuntosDigitales(pedidoId).catch((e) => {
        console.error("[dlocal/webhook] adjuntos digitales fallaron:", e);
        return [];
      });

      // Visibility: a digital order that produced no PDF is a silent failure
      // (e.g. a render error swallowed per-item). Flag it to PostHog so it's
      // queryable instead of vanishing.
      const tieneDigital = items.some((it) => it.tipo_entrega === "digital");
      if (tieneDigital && adjuntos.length === 0) {
        console.error("[dlocal/webhook] pedido", pedidoId, "es digital pero no se generó ningún PDF");
        captureServerEvent({
          distinctId: customerEmail,
          event:      "pdf_digital_fallido",
          properties: { pedido_id: pedidoId, productos: items.map((it) => it.producto) },
        }).catch(() => {});
      }

      // Await + inspect the result. sendEmail RESOLVES with { ok:false } on a
      // Resend error (it doesn't throw), so a plain .catch would miss it and
      // the failure would be invisible. Awaiting also matters on serverless,
      // where the function can freeze right after returning the response.
      const envio = await enviarPedidoConfirmado({
        to:            customerEmail,
        nombreCliente: extraerNombre(pedido.contacto),
        pedidoId,
        items:         emailItems,
        total:         montoPyg,
        envio:         Number(pedido.costo_envio) || 0,
        descuento:     Number(pedido.cupon_descuento) || 0,
        moneda,
        idioma,
        attachments:   adjuntos,
      }).catch((e) => ({ ok: false as const, error: e instanceof Error ? e.message : String(e) }));
      if (!envio.ok) {
        console.error("[dlocal/webhook] email de confirmación NO se envió para", pedidoId, ":", envio.error);
        captureServerEvent({
          distinctId: customerEmail,
          event:      "email_confirmacion_fallido",
          properties: { pedido_id: pedidoId, error: envio.error ?? "unknown", adjuntos: adjuntos.length },
        }).catch(() => {});
      }
    }

    // Admin notification
    const adminEmails = (process.env.ADMIN_EMAILS ?? "")
      .split(",").map((s) => s.trim()).filter(Boolean);
    for (const adminEmail of adminEmails) {
      sendEmail({
        to:      adminEmail,
        subject: `Pago nuevo: ${subjectName}`,
        html: avisoInterno({
          titulo:    "Pago nuevo",
          destacado: fmtM(montoPyg),
          filas: [
            ["Pedido", pedidoId.slice(0, 8).toUpperCase()],
            ...(items.length > 0
              ? items.map((it): [string, string] => [
                  productoLabel(it.producto),
                  `${it.nombre_nino} · ${it.tipo_entrega === "digital" ? "Digital" : "Impreso"} · ${fmtM(it.precio_pyg)}`,
                ])
              : [[productoLabel(pedido.producto), pedido.nombre_nino] as [string, string]]),
            ["Contacto", pedido.contacto],
          ],
          boton: { href: `https://www.minirutina.com/admin/pedidos/${pedidoId}`, label: "Ver el pedido" },
        }),
      }).catch((e) => console.error("[dlocal/webhook] admin email failed:", e));
    }

    console.log("[dlocal/webhook] pedido", pedidoId, "marcado como pagado");
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("[dlocal/webhook] handler error:", e);
    return NextResponse.json({ error: "handler error" }, { status: 500 });
  }
}
