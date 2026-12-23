// Dirección de cada artículo en cada idioma. Aparte del contenido porque lo usa
// el middleware, que tiene que ser liviano: al cambiar de idioma lleva a la
// dirección traducida.
import type { Locale } from "@/lib/i18n";

export const SLUGS = {
  vestirse: { es: "mi-hijo-no-se-quiere-vestir", en: "child-wont-get-dressed-in-the-morning", pt: "meu-filho-nao-quer-se-vestir" },
  dormir: { es: "rutina-para-dormir-sin-peleas", en: "bedtime-routine-without-battles", pt: "rotina-para-dormir-sem-brigas" },
  recompensas: { es: "como-usar-un-tablero-de-recompensas", en: "how-to-use-a-reward-chart", pt: "como-usar-um-quadro-de-recompensas" },
  semana: { es: "que-hay-hoy-calendario-semanal-para-ninos", en: "weekly-calendar-for-kids", pt: "calendario-semanal-para-criancas" },
  opciones: { es: "tablero-de-rutinas-casero-imprimible-o-impreso", en: "routine-chart-homemade-printable-or-personalized", pt: "quadro-de-rotina-caseiro-ou-personalizado" },
} as const satisfies Record<string, Record<Locale, string>>;

export type IdArticulo = keyof typeof SLUGS;
export const IDS = Object.keys(SLUGS) as IdArticulo[];

/** Pasa "/blog/<slug en cualquier idioma>" al idioma pedido. Si no es un artículo, igual. */
export function rutaBlogEn(locale: Locale, ruta: string): string {
  if (!ruta.startsWith("/blog/")) return ruta;
  const slug = ruta.split("/")[2];
  const id = slug && IDS.find((i) => Object.values(SLUGS[i]).some((s) => s === slug));
  return id ? `/blog/${SLUGS[id][locale]}` : ruta;
}
