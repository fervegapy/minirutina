// Límite de pedidos por visitante (función consumir_limite en
// supabase/seguridad_1.sql). Solo servidor.
//
// Los topes son holgados a propósito: en Paraguay mucha gente comparte la misma
// IP del celular. Frenan un script, no a una familia. Si la base falla, deja
// pasar: un problema del límite no puede cortar una venta.
import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export function ipDe(req: Request): string | null {
  const h = req.headers;
  return h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

/** Devuelve la respuesta 429 si se pasó del límite, o null si puede seguir. */
export async function limitar(req: Request, accion: string, maximo: number, minutos = 10): Promise<NextResponse | null> {
  const ip = ipDe(req);
  if (!ip) return null;
  // La IP no se guarda: solo una huella.
  const clave = `${accion}:${createHash("sha256").update(`minirutina:${ip}`).digest("hex").slice(0, 32)}`;
  try {
    const { data, error } = await supabaseAdmin.rpc("consumir_limite", { p_clave: clave, p_maximo: maximo, p_segundos: minutos * 60 });
    if (error || data !== false) return null;
  } catch { return null; }
  return NextResponse.json(
    { ok: false, error: "Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo." },
    { status: 429, headers: { "Retry-After": String(minutos * 60) } },
  );
}
