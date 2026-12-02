// Contraseña del ambiente de prueba (SITIO_CLAVE, ver middleware.ts).
// La cookie guarda una huella de la clave, nunca la clave.
export const CLAVE_COOKIE = "mr_clave";

export async function huella(texto: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`minirutina:${texto}`));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
