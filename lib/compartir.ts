// Lo que se ve al compartir un link (WhatsApp, Instagram, Facebook…): título,
// texto e imagen de public/compartir/ (1200 × 630, livianas: WhatsApp no
// muestra las pesadas). Next no combina openGraph entre layout y página, así
// que cada página arma el bloque entero con estas funciones.
import type { Metadata } from "next";
import { localeDeVariante, type Locale, type Variante } from "@/lib/i18n";

/** Dominio público: las imágenes tienen que ir con la dirección completa. */
export const SITIO = "https://www.minirutina.com";

const OG_LOCALE = { es: "es_PY", en: "en_US", pt: "pt_BR" } as const;

const INICIO: Record<Variante, { titulo: string; texto: string; imagen: string }> = {
  "es-py": {
    titulo: "Tableros de rutina con el nombre de tu hijo",
    texto: "Elegís sus actividades, ves el diseño antes de pagar y te llega listo en 48 horas hábiles.",
    imagen: "/compartir/inicio-py.jpg",
  },
  "es-intl": {
    titulo: "Tableros de rutina con el nombre de tu hijo",
    texto: "Elegís sus actividades, ves el diseño antes de pagar y te llega en PDF, listo para imprimir.",
    imagen: "/compartir/inicio-es.jpg",
  },
  en: {
    titulo: "Routine charts with your child's name",
    texto: "Pick their activities, see the design before you pay and get a print-ready PDF by email.",
    imagen: "/compartir/inicio-en.jpg",
  },
  pt: {
    titulo: "Quadros de rotina com o nome do seu filho",
    texto: "Você escolhe as atividades, vê o quadro antes de pagar e recebe em PDF, pronto para imprimir.",
    imagen: "/compartir/inicio-pt.jpg",
  },
};

function armar(v: Variante, titulo: string, texto: string, imagen: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title: titulo, description: texto, type: "website", siteName: "Minirutina",
      locale: OG_LOCALE[localeDeVariante(v)],
      images: [{ url: imagen, width: 1200, height: 630, alt: titulo }],
    },
    twitter: { card: "summary_large_image", title: titulo, description: texto, images: [imagen] },
  };
}

/** `imagen`: la que se haya subido en /admin/branding, si hay. */
export function compartirInicio(v: Variante, imagen?: string | null) {
  const d = INICIO[v];
  return armar(v, d.titulo, d.texto, imagen || d.imagen);
}

export function compartirProducto(v: Variante, slug: string, nombre: string, tagline: string) {
  return armar(v, `${nombre} | Minirutina`, tagline, `/compartir/${slug}-${localeDeVariante(v)}.jpg`);
}

/** Sin `id`, la portada del blog. */
export function compartirBlog(locale: Locale, titulo: string, texto: string, id?: string) {
  const v = locale === "es" ? "es-py" : locale;
  return armar(v, titulo, texto, id ? `/blog/${id}.jpg` : INICIO[v].imagen);
}
