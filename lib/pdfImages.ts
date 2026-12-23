import fs from "fs";
import path from "path";
import { V2_ACTIVO, capasV2, iconDir, iconFileName, nombreV2, setManifiestoV2, type Genero } from "./iconAssets";
import type { Personaje } from "./personaje";

function toDataUrl(filePath: string, mime = "image/png"): string {
  const buffer = fs.readFileSync(filePath);
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

function tryRead(filePath: string): string | null {
  try {
    return toDataUrl(filePath);
  } catch {
    return null;
  }
}

const ICONS_DIR = path.join(process.cwd(), "public", "icons");
const DECO_DIR = path.join(process.cwd(), "public", "decorations");
const RECOMPENSAS_DIR = path.join(process.cwd(), "public", "recompensas");

const DECO_KEYS = [
  "manana-left",
  "manana-right",
  "siesta-left",
  "siesta-right",
  "noche-left",
  "noche-right",
];

// Asset keys for the Tablero de Recompensas. Files live in /public/recompensas/
// and are loaded into a flat dict keyed by these names.
const RECOMPENSAS_KEYS = [
  "comienza-aqui",
  "lo-lograste-nino",
  "lo-lograste-nina",
  "circulo-nino",
  "circulo-nina",
];

/** Lo publicado se lee en cada PDF: lo que se publique después queda disponible sin reiniciar. */
function cargarManifiesto() {
  try { setManifiestoV2(JSON.parse(fs.readFileSync(path.join(ICONS_DIR, "v2", "manifiesto.json"), "utf8"))); }
  catch { setManifiestoV2({}); }
}

// `idioma`: las ilustraciones traen la etiqueta dibujada en español; las de
// inglés y portugués están en subcarpetas (public/icons/en/…). Si falta una
// traducida se usa la original antes que dejar el hueco.
export function loadImages(
  iconIds: string[],
  genero?: Genero | null,
  idioma?: string | null,
  personaje?: Personaje | null,
): Record<string, string> {
  const images: Record<string, string> = {};
  const dir = iconDir(idioma);
  const V2_DIR = path.join(ICONS_DIR, "v2");
  if (V2_ACTIVO) {
    cargarManifiesto();
  }

  for (const id of iconIds) {
    // Set nuevo (v2): el mismo dibujo en todos los idiomas. Las capas
    // del personaje (pelo, ropa, accesorios)
    // van como `${id}#1`, `${id}#2`…, para apilar encima.
    const v2 = nombreV2(id, genero, personaje);
    // El dibujo solo, sin la etiqueta: el nombre lo escribe el PDF (lib/pdf/etiquetas.ts).
    const baseV2 = v2 && tryRead(path.join(V2_DIR, "sin", `${v2}.png`));
    if (v2 && baseV2) {
      images[id] = baseV2;
      images[`${id}@sola`] = "1";
      capasV2(v2, personaje).forEach((c, i) => {
        const capa = tryRead(path.join(V2_DIR, "sin", "capas", `${c}.png`));
        if (capa) images[`${id}#${i + 1}`] = capa;
      });
      continue;
    }

    // Resolve gendered variants (e.g. agua-nino.png) when applicable.
    // The dictionary is still keyed by the bare id so TableroPDF doesn't need to know.
    const fileName = iconFileName(id, genero);
    let src = (dir && tryRead(path.join(ICONS_DIR, dir, fileName))) || tryRead(path.join(ICONS_DIR, fileName));
    // Defensive fallback: if the gendered file is missing, try the bare id.
    if (!src && fileName !== `${id}.png`) {
      src = tryRead(path.join(ICONS_DIR, `${id}.png`));
    }
    if (src) images[id] = src;
  }

  for (const key of DECO_KEYS) {
    const src = tryRead(path.join(DECO_DIR, `${key}.png`));
    if (src) images[`deco:${key}`] = src;
  }
  // Set nuevo: el sol y la luna del encabezado.
  if (V2_ACTIVO) {
    for (const [momento, archivo] of [["manana", "sol-feliz"], ["noche", "luna-noche"]] as const) {
      const src = tryRead(path.join(V2_DIR, "sin", `${archivo}.png`));
      if (src) images[`deco:${momento}`] = src;
    }
  }

  return images;
}

/** Loads the Tablero de Recompensas asset set. Keys come back without prefix.
 *  "comienza aquí" y "¡lo lograste!" tienen versión por idioma. */
export function loadRecompensaImages(idioma?: string | null, personaje?: Personaje | null): Record<string, string> {
  const images: Record<string, string> = {};
  const dir = iconDir(idioma);
  for (const key of RECOMPENSAS_KEYS) {
    const src =
      (dir && tryRead(path.join(RECOMPENSAS_DIR, dir, `${key}.png`))) ||
      tryRead(path.join(RECOMPENSAS_DIR, `${key}.png`));
    if (src) images[key] = src;
  }
  if (V2_ACTIVO) {
    cargarManifiesto();
    for (const g of ["nino", "nina"]) {
      // Con silla de ruedas es otro dibujo (festejo-{g}-silla).
      const nombre = nombreV2("festejo", g as Genero, personaje) ?? `festejo-${g}`;
      const src = tryRead(path.join(ICONS_DIR, "v2", "sin", `${nombre}.png`));
      if (src) images[`festejo-${g}`] = src;
      capasV2(nombre, personaje).forEach((c, i) => {
        const capa = tryRead(path.join(ICONS_DIR, "v2", "sin", "capas", `${c}.png`));
        if (capa) images[`festejo-${g}#${i + 1}`] = capa;
      });
    }
  }
  return images;
}

/** Loads a single sticker PNG from /public/recompensas/stickers/{id}.png. */
export function loadStickerImage(stickerId: string): string | null {
  return (
    (V2_ACTIVO && tryRead(path.join(ICONS_DIR, "v2", "sin", `${stickerId}.png`))) ||
    tryRead(path.join(RECOMPENSAS_DIR, "stickers", `${stickerId}.png`))
  );
}
