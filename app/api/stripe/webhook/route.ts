// Stripe webhook handler. Listens for:
//   - checkout.session.completed     → mark pedido as 'pagado', snapshot
//                                       Stripe refs, send customer +
//                                       admin email notifications
//   - payment_intent.payment_failed  → log + leave the pedido as 'pendiente'
//
// IMPORTANT: this endpoint MUST receive the raw request body (not parsed
// JSON) so we can verify Stripe's signature. We use req.text() and the
// Stripe SDK's constructEvent helper.
import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";
import { enviarPedidoConfirmado } from "@/lib/emails/pedido-emails";
import { avisoInterno } from "@/lib/emails/template";
import { formatPrecio } from "@/lib/mercado";
import Stripe from "stripe";

// Force node runtime — edge runtime can't validate signatures with the
// stripe sdk reliably.
export const runtime = "nodejs";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

const NOMBRE_PRODUCTO: Record<string, string> = {
  rutinas:     "Tablero de Rutinas",
  recompensas: "Tablero de Recompensas",
  semana:      "Tablero Semanal",
};

interface PedidoMinimo {
  nombre_nino: string;
  producto:    string;
  contacto?:   string | null;
}

/** Best-effort: extract an email out of the contacto column ("Email: foo | WhatsApp: 09xx"). */
function extractEmail(contacto?: string | null): string | null {
  if (!contacto) return null;
  const match = contacto.match(/Email:\s*([^\s|]+)/i);
  return match?.[1] ?? null;
}

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing signature" }, { status: 400 });
  }
  if (!WEBHOOK_SECRET) {
    console.error("[stripe/webhook] STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "server not configured" }, { status: 500 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, WEBHOOK_SECRET);
  } catch (e) {
    console.error("[stripe/webhook] signature verification failed:", e);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const pedidoId = session.metadata?.pedido_id;
        if (!pedidoId) {
          console.warn("[stripe/webhook] session.completed without pedido_id metadata");
          break;
        }

        const tasa  = Number(session.metadata?.tasa_pyg_usd ?? 0);
        const moneda = (session.currency ?? "usd").toUpperCase();
        const amountTotal = session.amount_total ?? 0;          // in minor units
        const amountUsd = amountTotal / 100;
        const amountPyg = tasa > 0 ? amountUsd * tasa : null;
        const pi = typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null;

        const { data: updated, error: updErr } = await supabaseAdmin
          .from("pedidos")
          .update({
            estado:                   "pagado",
            tipo_cambio_usado:        tasa > 0 ? tasa : null,
            moneda_pago:              moneda,
            stripe_session_id:        session.id,
            stripe_payment_intent_id: pi,
          })
          .eq("id", pedidoId)
          .select("id, nombre_nino, producto, contacto");

        if (updErr) {
          console.error("[stripe/webhook] supabase update error:", updErr);
          return NextResponse.json({ error: "db update failed" }, { status: 500 });
        }
        if (!updated || updated.length === 0) {
          console.warn("[stripe/webhook] 0 rows affected for pedido", pedidoId);
          break;
        }

        const pedido = updated[0] as PedidoMinimo & { id: string };
        const productoLabel = NOMBRE_PRODUCTO[pedido.producto] ?? pedido.producto;

        // Customer email — best-effort, don't fail the webhook if email fails.
        const customerEmail = session.customer_details?.email
          ?? session.customer_email
          ?? extractEmail(pedido.contacto);
        if (customerEmail) {
          enviarPedidoConfirmado({
            to:       customerEmail,
            pedidoId,
            items:    [{ productoLabel, nombreNino: pedido.nombre_nino, tipoEntrega: "fisico", precioPyg: amountUsd }],
            total:    amountUsd,
            moneda:   "USD",
          }).catch((e) => console.error("[stripe/webhook] customer email failed:", e));
        }

        // Admin notification — sent to every address in ADMIN_EMAILS.
        const adminEmails = (process.env.ADMIN_EMAILS ?? "")
          .split(",").map((s) => s.trim()).filter(Boolean);
        for (const adminEmail of adminEmails) {
          sendEmail({
            to:      adminEmail,
            subject: `Pago nuevo: ${pedido.nombre_nino} (${productoLabel})`,
            html:    avisoInterno({
              titulo:    "Pago nuevo",
              destacado: formatPrecio(amountUsd, "USD"),
              filas: [
                ["Pedido", pedidoId.slice(0, 8).toUpperCase()],
                [productoLabel, pedido.nombre_nino],
                ["En guaraníes", amountPyg ? formatPrecio(amountPyg, "PYG") : null],
                ["Contacto", pedido.contacto],
              ],
              boton: { href: `https://www.minirutina.com/admin/pedidos/${pedidoId}`, label: "Ver el pedido" },
            }),
          }).catch((e) => console.error("[stripe/webhook] admin email failed:", e));
        }

        console.log("[stripe/webhook] pedido", pedidoId, "marcado como pagado");
        break;
      }

      case "payment_intent.payment_failed": {
        const intent = event.data.object as Stripe.PaymentIntent;
        const pedidoId = intent.metadata?.pedido_id;
        console.warn(
          "[stripe/webhook] payment failed for pedido",
          pedidoId,
          intent.last_payment_error?.message,
        );
        break;
      }

      default:
        break;
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("[stripe/webhook] handler error:", e);
    return NextResponse.json({ error: "handler error" }, { status: 500 });
  }
}
