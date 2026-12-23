// Recibe los eventos anónimos del embudo. Es la única puerta de entrada: el
// navegador no puede escribir directo en la tabla.
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { limitar } from "@/lib/limites";
import { UUID_RE } from "@/lib/validar-pedido";
import type { TrackEvent } from "@/lib/tracking";

// Record sobre TrackEvent: si se agrega un evento en lib/tracking.ts y falta
// acá, no compila (antes se descartaba en silencio con un 400).
const EVENTOS: Record<TrackEvent, true> = {
  customizer_started:   true,
  step_completed:       true,
  preview_generated:    true,
  add_to_cart:          true,
  remove_from_cart:     true,
  cart_viewed:          true,
  checkout_started:     true,
  checkout_filled:      true,
  cupon_aplicado:       true,
  cupon_invalido:       true,
  pedido_created:       true,
  pago_iniciado:        true,
  pago_fallido_cliente: true,
};
const VALID_EVENTOS = new Set<string>(Object.keys(EVENTOS));

const corto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);

export async function POST(req: NextRequest) {
  const freno = await limitar(req, "track", 400);
  if (freno) return freno;
  try {
    const crudo = await req.text();
    if (crudo.length > 10_000) return NextResponse.json({ error: "Invalid payload" }, { status: 413 });
    const body = JSON.parse(crudo);
    const { session_id, evento, producto, paso, data, pedido_id } = body ?? {};
    if (typeof session_id !== "string" || !session_id || session_id.length > 80 || !VALID_EVENTOS.has(evento)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await supabaseAdmin.from("eventos_sesion").insert({
      session_id,
      evento,
      producto: corto(producto, 40),
      paso:     corto(paso, 80),
      data:     data && typeof data === "object" ? data : null,
      pedido_id: typeof pedido_id === "string" && UUID_RE.test(pedido_id) ? pedido_id : null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Tracking should never break the client — swallow failures.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
