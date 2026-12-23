// Vista previa: los dibujos van en baja resolución y con una trama grabada.
// Así, aunque alguien saque la marca de agua del PDF, no le queda un archivo
// que sirva para imprimir. El PDF pagado usa los originales.
import sharp from "sharp";

const ESCALA = 0.45;

async function degradarUna(dataUrl: string): Promise<string> {
  const entrada = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  const { width = 400, height = 400 } = await sharp(entrada).metadata();
  const w = Math.max(1, Math.round(width * ESCALA)), h = Math.max(1, Math.round(height * ESCALA));
  // Mismas rayas en la base y en las capas del personaje: coinciden al apilarse.
  const paso = Math.max(9, Math.round(w / 13));
  const trama = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><pattern id="r" width="${paso}" height="${paso}" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">` +
    `<rect width="${paso * 0.28}" height="${paso}" fill="#ffffff" fill-opacity="0.34"/></pattern></defs><rect width="100%" height="100%" fill="url(#r)"/></svg>`,
  );
  const salida = await sharp(entrada).ensureAlpha().resize(w, h).composite([{ input: trama, blend: "atop" }]).png({ compressionLevel: 9 }).toBuffer();
  return `data:image/png;base64,${salida.toString("base64")}`;
}

/** Baja la calidad de todas las imágenes de un tablero. Si una falla, se omite: nunca sale la original. */
export async function degradar(images: Record<string, string>): Promise<Record<string, string>> {
  const pares = await Promise.all(Object.entries(images).map(async ([k, v]) => {
    if (!v.startsWith("data:image")) return [k, v] as const;
    try { return [k, await degradarUna(v)] as const; } catch { return null; }
  }));
  return Object.fromEntries(pares.filter((p): p is readonly [string, string] => p !== null));
}
