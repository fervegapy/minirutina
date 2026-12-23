// Shared resolver for icon asset paths.
// Some illustrations have boy/girl variants (e.g. agua-nino.png / agua-nina.png).
// Everything else uses a single shared PNG (e.g. bano.png).

export type Genero = "nino" | "nina";

// IDs that have gender-specific variants in /public/icons/.
// File convention: `${id}-${genero}.png` (e.g. agua-nino.png, agua-nina.png).
export const GENDERED_ICONS = new Set<string>([
  "agua",
  "calma",
  "cancion",
  "cara",
  "charla",
  "levantarse",
  "ordenar",
  "peinarse",
  "vestirse",
  "zapatos",
]);

/** Returns just the filename (without the leading folder). */
export function iconFileName(id: string, genero?: Genero | null): string {
  if (genero && GENDERED_ICONS.has(id)) {
    return `${id}-${genero}.png`;
  }
  return `${id}.png`;
}

/** Carpeta del idioma: las ilustraciones traen la etiqueta dibujada, así que
 *  en inglés y portugués se usan las de public/icons/{en,pt}/ (generadas con
 *  scripts/traducir-imagenes.py). El español está en la raíz. */
export function iconDir(idioma?: string | null): string {
  return idioma === "en" || idioma === "pt" ? `${idioma}/` : "";
}

// ─── Set nuevo de ilustraciones (v2) ─────────────────────────────────────────
// Las genera Gemini y las publica `python3 ilustraciones/publicar.py`, que
// también escribe public/icons/v2/manifiesto.json con lo que hay disponible. Solo se
// usan si NEXT_PUBLIC_ILUSTRACIONES_V2=1; si una ilustración todavía no está
// publicada, se sigue viendo la actual. Así se puede ir cargando de a poco.
export interface InfoV2 {
  piel?: string[]; pelo?: string[]; ropa?: string[]; idiomas?: string[];
  /** Accesorios de tipo "capa" que se pudieron dibujar sobre esta ilustración. */
  accesorios?: string[];
  /** Manifiestos viejos: antes solo había anteojos. */
  anteojos?: boolean;
}

// Lo publicado no va dentro del código: se lee de public/icons/v2/manifiesto.json
// al cargar la página (lib/useIlustracionesV2.ts) o al armar un PDF
// (lib/pdfImages.ts). Así publicar ilustraciones no requiere reiniciar ni deployar código.
let V2: Record<string, InfoV2> = {};
export function setManifiestoV2(m: unknown) {
  V2 = m && typeof m === "object" ? (m as Record<string, InfoV2>) : {};
}
import { ACCESORIOS, type Personaje } from "./personaje";

export const V2_ACTIVO = process.env.NEXT_PUBLIC_ILUSTRACIONES_V2 === "1";


// Ids del sitio que comparten ilustración en el set nuevo.
const ALIAS_V2: Record<string, string> = { cepillo: "cepillarse" };

// Accesorios que cambian la pose (silla de ruedas, yeso): son otra ilustración.
const VARIANTES = ACCESORIOS.filter((a) => a.tipo === "variante").map((a) => a.id as string);
const CAPAS_ACC = ACCESORIOS.filter((a) => a.tipo === "capa").map((a) => a.id as string);

/**
 * Nombre del archivo v2 (sin extensión) para un ícono, o null si no está publicado.
 * Si el personaje lleva silla de ruedas o yeso y ya está la versión de esa
 * escena ({escena}-{genero}-silla), usa esa.
 */
export function nombreV2(id: string, genero?: Genero | null, personaje?: Personaje | null): string | null {
  if (!V2_ACTIVO) return null;
  const base = ALIAS_V2[id] ?? id;
  if (genero) {
    for (const acc of VARIANTES) {
      if (personaje?.accesorios.includes(acc) && V2[`${base}-${genero}-${acc}`]) return `${base}-${genero}-${acc}`;
    }
    if (V2[`${base}-${genero}`]) return `${base}-${genero}`;
  }
  return V2[base] ? base : null;
}

/** Capas a apilar sobre la imagen base para un personaje: pelo, ropa y accesorios. */
export function capasV2(nombre: string, personaje?: Personaje | null): string[] {
  const info = V2[nombre];
  if (!info || !personaje) return [];
  const capas: string[] = [];
  // La piel va primero: el pelo, la ropa y los accesorios se apoyan encima.
  if (info.piel?.includes(personaje.piel)) capas.push(`${nombre}.piel-${personaje.piel}`);
  if (info.pelo?.includes(personaje.pelo)) capas.push(`${nombre}.pelo-${personaje.pelo}`);
  if (info.ropa?.includes(personaje.ropa)) capas.push(`${nombre}.ropa-${personaje.ropa}`);
  const disponibles = info.accesorios ?? (info.anteojos ? ["anteojos"] : []);
  for (const acc of CAPAS_ACC) {
    if (personaje.accesorios.includes(acc) && disponibles.includes(acc)) capas.push(`${nombre}.${acc}`);
  }
  return capas;
}

/** Accesorios elegidos que todavía no tienen dibujo para esta ilustración. */
export function accesoriosSinDibujo(nombre: string | null, personaje?: Personaje | null): string[] {
  if (!personaje?.accesorios.length) return [];
  const info = nombre ? V2[nombre] : undefined;
  const disponibles = info?.accesorios ?? (info?.anteojos ? ["anteojos"] : []);
  return personaje.accesorios.filter((acc) =>
    VARIANTES.includes(acc) ? !nombre?.endsWith(`-${acc}`) : !disponibles.includes(acc),
  );
}

export interface IlustracionV2 { src: string; capas: string[] }

/**
 * Ilustración del set nuevo lista para apilar en la web.
 * `etiqueta`: true = la ficha con el texto dibujado (Rutinas); false = el
 * dibujo solo (Tablero Semanal, selector de personaje). Con etiqueta en
 * inglés o portugués usa public/icons/v2/{en,pt}/; si esa traducción no está
 * publicada devuelve null y se sigue viendo la ilustración actual.
 */
export function ilustracionV2(
  id: string,
  genero?: Genero | null,
  personaje?: Personaje | null,
  etiqueta = false,
  idioma?: string | null,
): IlustracionV2 | null {
  const nombre = nombreV2(id, genero, personaje);
  if (!nombre) return null;
  const traducida = etiqueta && (idioma === "en" || idioma === "pt");
  if (traducida && !V2[nombre]?.idiomas?.includes(idioma)) return null;
  const dir = etiqueta ? "/icons/v2/" : "/icons/v2/sin/";
  return {
    src: `${dir}${traducida ? `${idioma}/` : ""}${nombre}.png`,
    capas: capasV2(nombre, personaje).map((c) => `${dir}capas/${c}.png`),
  };
}

/** Returns the public URL for use in <img src> on the web. */
export function iconUrl(id: string, genero?: Genero | null, idioma?: string | null): string {
  return `/icons/${iconDir(idioma)}${iconFileName(id, genero)}`;
}

/**
 * Dibujo para previsualizar el personaje en el selector: de cuerpo entero
 * (agua-{genero}) si está publicado; si no, la cabeza; si no, cualquier ilustración de ese género que
 * tenga capas. Null si todavía no hay ninguna (el selector muestra solo colores).
 */
export function muestraPersonajeV2(genero: Genero, personaje?: Personaje | null): IlustracionV2 | null {
  if (!V2_ACTIVO) return null;
  // La silla de ruedas y el yeso cambian la pose: tienen su propio dibujo.
  const variante = VARIANTES.slice().reverse().find((acc) => personaje?.accesorios.includes(acc) && V2[`muestra-${genero}-${acc}`]);
  if (variante) {
    const n = `muestra-${genero}-${variante}`;
    return { src: `/icons/v2/sin/${n}.png`, capas: capasV2(n, personaje).map((c) => `/icons/v2/sin/capas/${c}.png`) };
  }
  // De cuerpo entero, para que también se vea el color de la ropa.
  const nombre = V2[`agua-${genero}`]?.ropa?.length
    ? `agua-${genero}`
    : V2[genero]?.pelo?.length
    ? genero
    : Object.keys(V2).sort().find((k) => k.endsWith(`-${genero}`) && V2[k]?.pelo?.length);
  if (!nombre) return null;
  // Si eligió algo que ese dibujo todavía no muestra (silla de ruedas, por
  // ejemplo), el selector usa el dibujo provisional, que sí lo muestra.
  if (accesoriosSinDibujo(nombre, personaje).length) return null;
  const dir = nombre.startsWith("agua-") ? "/icons/v2/grande" : "/icons/v2/sin";
  return { src: `${dir}/${nombre}.png`, capas: capasV2(nombre, personaje).map((c) => `${dir}/capas/${c}.png`) };
}
