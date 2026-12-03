// Opciones del personaje (el nene o la nena de las ilustraciones nuevas).
// Las claves coinciden con las capas que genera ilustraciones/publicar.py:
// public/icons/v2/capas/{imagen}.pelo-{id}.png, .ropa-{id}.png y .{accesorio}.png.
// "castano" y la ropa original de cada género no tienen capa: son el dibujo base.
export interface Personaje {
  pelo:       string;
  ropa:       string;
  /** Ids de ACCESORIOS. Puede llevar varios (anteojos y silla de ruedas, por ejemplo). */
  accesorios: string[];
}

export const PELOS = [
  { id: "castano",   label: "Castaño",   en: "Brown",  pt: "Castanho", hex: "#87553f" },
  { id: "negro",     label: "Negro",     en: "Black",  pt: "Preto",    hex: "#3a383a" },
  { id: "rubio",     label: "Rubio",     en: "Blond",  pt: "Loiro",    hex: "#d9b382" },
  { id: "pelirrojo", label: "Pelirrojo", en: "Red",    pt: "Ruivo",    hex: "#d47642" },
] as const;

export const ROPAS = [
  { id: "celeste",  label: "Celeste",  en: "Light blue", pt: "Azul-claro", hex: "#a5cdde" },
  { id: "coral",    label: "Coral",    en: "Coral",      pt: "Coral",      hex: "#f2805c" },
  { id: "verde",    label: "Verde",    en: "Green",      pt: "Verde",      hex: "#92c4a0" },
  { id: "amarillo", label: "Amarillo", en: "Yellow",     pt: "Amarelo",    hex: "#fad478" },
  { id: "lila",     label: "Lila",     en: "Lilac",      pt: "Lilás",      hex: "#b8a4da" },
] as const;

/**
 * Accesorios del personaje. `tipo` dice cómo llega al dibujo:
 * - "capa": publicar.py la dibuja sola sobre cada ilustración (anteojos, audífono).
 * - "variante": cambia la pose, así que es otra ilustración generada con Gemini
 *   ({escena}-{genero}-{id}). Mientras no esté, se confirma por WhatsApp.
 */
export const ACCESORIOS = [
  { id: "anteojos", label: "Anteojos",        en: "Glasses",     pt: "Óculos",          emoji: "👓", tipo: "capa" },
  { id: "audifono", label: "Audífono",        en: "Hearing aid", pt: "Aparelho auditivo", emoji: "🦻", tipo: "capa" },
  { id: "yeso",     label: "Yeso",            en: "Cast",        pt: "Gesso",           emoji: "🩹", tipo: "variante" },
  { id: "silla",    label: "Silla de ruedas", en: "Wheelchair",  pt: "Cadeira de rodas", emoji: "🦽", tipo: "variante" },
] as const;

type Idioma = "es" | "en" | "pt";
/** Nombre de un color de pelo o ropa en el idioma de la página. */
export function nombreColor(c: { label: string; en: string; pt: string }, idioma: Idioma = "es"): string {
  return idioma === "es" ? c.label : c[idioma];
}

export const ROPA_ORIGINAL = { nino: "celeste", nina: "coral" } as const;

export function personajeInicial(genero?: "nino" | "nina" | null): Personaje {
  return { pelo: "castano", ropa: ROPA_ORIGINAL[genero ?? "nino"], accesorios: [] };
}

/** Acepta lo que venga guardado (localStorage, pedido) y lo deja válido. */
export function leerPersonaje(v: unknown, genero?: "nino" | "nina" | null): Personaje {
  const base = personajeInicial(genero);
  if (!v || typeof v !== "object") return base;
  const p = v as Partial<Personaje> & { anteojos?: boolean };
  // Pedidos viejos guardaban `anteojos: true` en lugar de la lista de accesorios.
  const lista = Array.isArray(p.accesorios) ? p.accesorios : p.anteojos === true ? ["anteojos"] : [];
  return {
    pelo:       PELOS.some((x) => x.id === p.pelo) ? (p.pelo as string) : base.pelo,
    ropa:       ROPAS.some((x) => x.id === p.ropa) ? (p.ropa as string) : base.ropa,
    accesorios: ACCESORIOS.map((a) => a.id).filter((id) => lista.includes(id)),
  };
}

const TEXTO = {
  es: (pelo: string, ropa: string) => `Pelo ${pelo} · ropa ${ropa}`,
  en: (pelo: string, ropa: string) => `${pelo} hair · ${ropa} clothes`,
  pt: (pelo: string, ropa: string) => `Cabelo ${pelo} · roupa ${ropa}`,
};

/** Texto corto para el admin y el resumen: "Pelo rubio · ropa verde · anteojos · silla de ruedas". */
export function textoPersonaje(p: Personaje, idioma: Idioma = "es"): string {
  const pelo = PELOS.find((x) => x.id === p.pelo);
  const ropa = ROPAS.find((x) => x.id === p.ropa);
  const accesorios = ACCESORIOS.filter((a) => p.accesorios.includes(a.id)).map((a) => nombreColor(a, idioma).toLowerCase());
  return [
    TEXTO[idioma](
      pelo ? nombreColor(pelo, idioma).toLowerCase() : p.pelo,
      ropa ? nombreColor(ropa, idioma).toLowerCase() : p.ropa,
    ),
    ...accesorios,
  ].join(" · ");
}
