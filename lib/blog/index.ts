// El blog (/blog, /en/blog, /pt/blog). Cada artículo responde una pregunta que
// los padres buscan en Google o le hacen a ChatGPT.
//
// Cómo se escriben:
//   - El título es la pregunta o el problema, con las palabras de quien busca.
//   - `respuesta` contesta en dos o tres frases, antes de cualquier otra cosa.
//   - Tienen que servir aunque la persona no compre nada. Se leen como blog, no
//     como página de venta: el producto aparece una sola vez, en `cierre`.
//   - Portada: foto real en public/blog/<id>.webp (1600 × 900) y .jpg (1200 × 630,
//     la que se ve al compartir). Solo de bancos con licencia comercial.
//   - Lo que se afirma sobre niños sale de `fuentes`, que se leyeron. Nada de
//     porcentajes ni plazos sin fuente, y nada de consejos médicos.
//
// Para sumar uno: dirección en slugs.ts, datos comunes acá y el texto en
// es.ts, en.ts y pt.ts.
import type { Locale } from "@/lib/i18n";
import { prefijo } from "@/lib/i18n";
import { IDS, SLUGS, type IdArticulo } from "./slugs";
import type { Articulo, Pieza, Texto } from "./tipos";
import es from "./es";
import en from "./en";
import pt from "./pt";

export type { Articulo, Pieza, Seccion, Icono } from "./tipos";

const TEXTOS: Record<Locale, Record<IdArticulo, Texto>> = { es, en, pt };

const DATOS: Record<IdArticulo, Pick<Articulo, "fecha" | "color" | "foto">> = {
  vestirse: { fecha: "2026-12-23", color: "#c6dbc0", foto: { autor: "Vitaly Gariev", url: "https://unsplash.com/photos/gMy9KkI9vng" } },
  dormir: { fecha: "2026-12-23", color: "#bfd7ee", foto: { autor: "Vitaly Gariev", url: "https://unsplash.com/photos/3jPqcPmtDKI" } },
  recompensas: { fecha: "2026-12-23", color: "#f7dfa3", foto: { autor: "Paige Cody", url: "https://unsplash.com/photos/FHFfHWWzbCc" } },
  semana: { fecha: "2026-12-23", color: "#bfd7ee", foto: { autor: "Vitaly Gariev", url: "https://unsplash.com/photos/DKHPbzfU1Ts" } },
  opciones: { fecha: "2026-12-23", color: "#c6dbc0", foto: { autor: "Stephen Andrews", url: "https://unsplash.com/photos/6NbSIxwZ3_4" } },
};

export function articulos(locale: Locale): Articulo[] {
  return IDS.map((id) => ({ id, locale, slug: SLUGS[id][locale], ...DATOS[id], ...TEXTOS[locale][id] }));
}

export function getArticulo(locale: Locale, slug: string): Articulo | null {
  return articulos(locale).find((a) => a.slug === slug) ?? null;
}

/** Artículos que tienen que ver con un producto. */
export function articulosDe(locale: Locale, producto: string): Articulo[] {
  return articulos(locale).filter((a) => a.cierre.producto === producto);
}

/** Dirección pública. Sin `id`, la portada del blog. */
export function rutaBlog(locale: Locale, id?: IdArticulo): string {
  return `${prefijo(locale)}/blog${id ? `/${SLUGS[id][locale]}` : ""}`;
}

/** Las versiones de una página del blog para Google. */
export function hreflangBlog(id?: IdArticulo): Record<string, string> {
  return { es: rutaBlog("es", id), en: rutaBlog("en", id), "pt-BR": rutaBlog("pt", id), "x-default": rutaBlog("en", id) };
}

const textoDe = (p: Pieza): string => (typeof p === "string" ? p : JSON.stringify(p).replace(/["[\]{},:]+/g, " "));

/** Minutos de lectura, a unas 200 palabras por minuto. */
export function minutosDeLectura(a: Articulo): number {
  const texto = [a.respuesta, ...a.secciones.flatMap((x) => [x.titulo, ...x.piezas.map(textoDe)])].join(" ");
  return Math.max(1, Math.round(texto.split(/\s+/).length / 200));
}

const REGION: Record<Locale, string> = { es: "es-PY", en: "en-US", pt: "pt-BR" };
export function fechaLarga(a: Articulo): string {
  return new Date(`${a.fecha}T12:00:00Z`).toLocaleDateString(REGION[a.locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Los textos fijos de las páginas del blog. */
export const UI: Record<Locale, {
  tituloSeo: string; bajada: string; lectura: string; por: string; enCorto: string; indice: string;
  fuentes: string; aviso: string; foto: string; seguir: string; delBlog: string;
  compartir: string; copiar: string; copiado: string;
}> = {
  es: {
    tituloSeo: "Blog de rutinas para niños", bajada: "Ideas para las mañanas, las noches y la semana con chicos de 2 a 9 años.",
    lectura: "min de lectura", por: "Por", enCorto: "En corto", indice: "En este artículo",
    fuentes: "Fuentes", aviso: "Es información general y no reemplaza la consulta con tu pediatra.", foto: "Foto",
    seguir: "Seguí leyendo", delBlog: "Del blog", compartir: "Compartir", copiar: "Copiar link", copiado: "Link copiado",
  },
  en: {
    tituloSeo: "Kids' routines blog", bajada: "Ideas for mornings, bedtimes and the week with kids ages 2 to 9.",
    lectura: "min read", por: "By", enCorto: "In short", indice: "In this article",
    fuentes: "Sources", aviso: "This is general information and doesn't replace your pediatrician's advice.", foto: "Photo",
    seguir: "Keep reading", delBlog: "From the blog", compartir: "Share", copiar: "Copy link", copiado: "Link copied",
  },
  pt: {
    tituloSeo: "Blog de rotinas para crianças", bajada: "Ideias para as manhãs, as noites e a semana com crianças de 2 a 9 anos.",
    lectura: "min de leitura", por: "Por", enCorto: "Em resumo", indice: "Neste artigo",
    fuentes: "Fontes", aviso: "São informações gerais e não substituem a consulta com o pediatra.", foto: "Foto",
    seguir: "Continue lendo", delBlog: "Do blog", compartir: "Compartilhar", copiar: "Copiar link", copiado: "Link copiado",
  },
};
