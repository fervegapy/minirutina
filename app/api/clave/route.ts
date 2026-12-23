import { NextResponse, type NextRequest } from "next/server";
import { limitar } from "@/lib/limites";
import { CLAVE_COOKIE, huella } from "@/lib/clave";

// Valida la contraseña del ambiente de prueba y deja la cookie por 30 días.
export async function POST(req: NextRequest) {
  const clave = process.env.SITIO_CLAVE;
  if (!clave) return NextResponse.json({ ok: true });
  const freno = await limitar(req, "clave", 15);
  if (freno) return freno;
  const body = (await req.json().catch(() => ({}))) as { clave?: unknown };
  if (typeof body.clave !== "string" || body.clave !== clave) {
    return NextResponse.json({ ok: false, error: "Contraseña incorrecta." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CLAVE_COOKIE, await huella(clave), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
