// Receives anonymous funnel events from the client. The anon Supabase
// key is fine here — RLS allows inserts but no reads from anon.
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { session_id, evento, producto, paso, data, pedido_id } = body ?? {};
    if (!session_id || !evento || !VALID_EVENTOS.has(evento)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await supabase.from("eventos_sesion").insert({
      session_id,
      evento,
      producto: producto ?? null,
      paso:     paso ?? null,
      data:     data ?? null,
      pedido_id: pedido_id ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Tracking should never break the client — swallow failures.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
