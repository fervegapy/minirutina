// Public endpoint to validate a coupon code and return the discount for
// display in the checkout. The authoritative re-validation happens again
// server-side when the order is created (/api/checkout/pedido), so a tampered
// client response can never produce a real discount.
import { NextRequest, NextResponse } from "next/server";
import { validarCupon } from "@/lib/cupones";
import { limitar } from "@/lib/limites";

export async function POST(req: NextRequest) {
  const freno = await limitar(req, "cupon", 20);   // frena probar códigos al azar
  if (freno) return freno;
  try {
    const { codigo, montoBase } = (await req.json()) as { codigo?: string; montoBase?: number };
    if (typeof codigo !== "string" || !codigo.trim() || codigo.length > 60 || typeof montoBase !== "number" || !(montoBase > 0)) {
      return NextResponse.json({ ok: false, error: "Datos incompletos." }, { status: 400 });
    }

    const r = await validarCupon(codigo, montoBase);
    if (!r.ok) {
      return NextResponse.json({ ok: false, error: r.error });
    }

    return NextResponse.json({
      ok:        true,
      descuento: r.descuento,
      tipo:      r.cupon!.tipo,
      valor:     r.cupon!.valor,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Error al validar." }, { status: 500 });
  }
}
