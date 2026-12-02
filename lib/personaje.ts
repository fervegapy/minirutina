// Opciones del personaje (el nene o la nena de las ilustraciones nuevas).
// Las claves coinciden con las capas que genera ilustraciones/publicar.py:
// public/icons/v2/capas/{imagen}.pelo-{id}.png, .ropa-{id}.png y .anteojos.png.
// "castano" y la ropa original de cada género no tienen capa: son el dibujo base.
export interface Personaje {
  pelo:     string;
  ropa:     string;
  anteojos: boolean;
}

export const PELOS = [
  { id: "castano",   label: "Castaño",   en: "Brown",  pt: "Castanho", hex: "#87553f" },
  { id: "negro",     label: "Negro",     en: "Black",  pt: "Preto",    hex: "#3a383a" },
  { id: "rubio",     label: "Rubio",     en: "Blond",  pt: "Loiro",    hex: "#f8d078" },
  { id: "pelirrojo", label: "Pelirrojo", en: "Red",    pt: "Ruivo",    hex: "#d47642" },
] as const;

export const ROPAS = [
  { id: "celeste",  label: "Celeste",  en: "Light blue", pt: "Azul-claro", hex: "#a5cdde" },
  { id: "coral",    label: "Coral",    en: "Coral",      pt: "Coral",      hex: "#f2805c" },
  { id: "verde",    label: "Verde",    en: "Green",      pt: "Verde",      hex: "#92c4a0" },
  { id: "amarillo", label: "Amarillo", en: "Yellow",     pt: "Amarelo",    hex: "#fad478" },
  { id: "lila",     label: "Lila",     en: "Lilac",      pt: "Lilás",      hex: "#b8a4da" },
] as const;

type Idioma = "es" | "en" | "pt";
/** Nombre de un color de pelo o ropa en el idioma de la página. */
export function nombreColor(c: { label: string; en: string; pt: string }, idioma: Idioma = "es"): string {
  return idioma === "es" ? c.label : c[idioma];
}

export const ROPA_ORIGINAL = { nino: "celeste", nina: "coral" } as const;

export function personajeInicial(genero?: "nino" | "nina" | null): Personaje {
  return { pelo: "castano", ropa: ROPA_ORIGINAL[genero ?? "nino"], anteojos: false };
}

/** Acepta lo que venga guardado (localStorage, pedido) y lo deja válido. */
export function leerPersonaje(v: unknown, genero?: "nino" | "nina" | null): Personaje {
  const base = personajeInicial(genero);
  if (!v || typeof v !== "object") return base;
  const p = v as Partial<Personaje>;
  return {
    pelo:     PELOS.some((x) => x.id === p.pelo) ? (p.pelo as string) : base.pelo,
    ropa:     ROPAS.some((x) => x.id === p.ropa) ? (p.ropa as string) : base.ropa,
    anteojos: p.anteojos === true,
  };
}

const TEXTO = {
  es: (pelo: string, ropa: string, a: boolean) => `Pelo ${pelo} · ropa ${ropa}${a ? " · anteojos" : ""}`,
  en: (pelo: string, ropa: string, a: boolean) => `${pelo} hair · ${ropa} clothes${a ? " · glasses" : ""}`,
  pt: (pelo: string, ropa: string, a: boolean) => `Cabelo ${pelo} · roupa ${ropa}${a ? " · óculos" : ""}`,
};

/** Texto corto para el admin y el resumen: "Pelo rubio · ropa verde · anteojos". */
export function textoPersonaje(p: Personaje, idioma: Idioma = "es"): string {
  const pelo = PELOS.find((x) => x.id === p.pelo);
  const ropa = ROPAS.find((x) => x.id === p.ropa);
  return TEXTO[idioma](
    pelo ? nombreColor(pelo, idioma).toLowerCase() : p.pelo,
    ropa ? nombreColor(ropa, idioma).toLowerCase() : p.ropa,
    p.anteojos,
  );
}
