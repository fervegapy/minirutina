// Lo que leen Google y los asistentes de IA (ChatGPT, Perplexity…): títulos y
// descripciones de producto, y los datos estructurados (schema.org).
//
// Regla: acá solo va lo que la página también muestra. Nada de reseñas,
// puntajes ni promesas que no estén a la vista: Google lo penaliza y las IA
// lo repiten como si fuera cierto.
import { SITIO } from "@/lib/compartir";
import { HTML_LANG, localeDeVariante, prefijo, prefijoVariante, type Variante } from "@/lib/i18n";
import { precioEn, type Moneda, type PreciosProducto, type Tasas } from "@/lib/mercado";
import { rutaBlog, type Articulo } from "@/lib/blog";

type Meta = { titulo: string; descripcion: string };

const PRODUCTO: Record<Variante, Record<string, Meta>> = {
  "es-py": {
    rutinas: {
      titulo: "Tablero de rutinas para niños, con su nombre",
      descripcion: "Dos tableros visuales A4, uno para la mañana y otro para la noche, con el nombre de tu hijo, hasta 7 actividades cada uno y velcro. Envíos a todo Paraguay.",
    },
    recompensas: {
      titulo: "Tablero de recompensas para niños, con stickers",
      descripcion: "Tablero de recompensas A4 con el nombre de tu hijo, 5 o 10 pasos y stickers incluidos. Vos elegís el premio. Impreso y plastificado, con envíos a todo Paraguay.",
    },
    semana: {
      titulo: "Calendario semanal para niños con velcro",
      descripcion: "Tablero semanal A3 con el nombre de tu hijo y fichas con velcro: cole, deportes, abuelos. Arman la semana juntos y la cambian cuando quieran. Envíos a todo Paraguay.",
    },
  },
  "es-intl": {
    rutinas: {
      titulo: "Tablero de rutinas para niños en PDF, con su nombre",
      descripcion: "Dos tableros visuales para imprimir, uno para la mañana y otro para la noche, con el nombre de tu hijo y sus actividades. En PDF, por email.",
    },
    recompensas: {
      titulo: "Tablero de recompensas para niños en PDF",
      descripcion: "Tablero de recompensas para imprimir, con el nombre de tu hijo y 5 o 10 pasos hasta el premio que vos elegís. En PDF, por email.",
    },
    semana: {
      titulo: "Calendario semanal para niños en PDF, con su nombre",
      descripcion: "Tablero semanal para imprimir, con el nombre de tu hijo y fichas sueltas: cole, deportes, abuelos. Arman la semana juntos. En PDF, por email.",
    },
  },
  en: {
    rutinas: {
      titulo: "Personalized morning & bedtime routine chart for kids",
      descripcion: "Two printable visual routine charts, one for the morning and one for bedtime, with your child's name and activities. Print-ready PDF by email.",
    },
    recompensas: {
      titulo: "Personalized reward chart for kids (printable PDF)",
      descripcion: "Printable reward chart with your child's name and 5 or 10 steps to the prize you choose. Print-ready PDF by email.",
    },
    semana: {
      titulo: "Personalized weekly calendar for kids (printable PDF)",
      descripcion: "Printable weekly chart with your child's name and loose activity cards: school, sports, grandparents. Set up the week together. Print-ready PDF by email.",
    },
  },
  pt: {
    rutinas: {
      titulo: "Quadro de rotina infantil personalizado, manhã e noite",
      descripcion: "Dois quadros visuais para imprimir, um para a manhã e outro para a noite, com o nome do seu filho e as atividades dele. Em PDF, por e-mail.",
    },
    recompensas: {
      titulo: "Quadro de recompensas infantil personalizado",
      descripcion: "Quadro de recompensas para imprimir, com o nome do seu filho e 5 ou 10 passos até o prêmio que você escolhe. Em PDF, por e-mail.",
    },
    semana: {
      titulo: "Calendário semanal infantil personalizado, em PDF",
      descripcion: "Quadro semanal para imprimir, com o nome do seu filho e fichas soltas: escola, esportes, avós. Vocês montam a semana juntos. Em PDF, por e-mail.",
    },
  },
};

export function metaProducto(v: Variante, slug: string): Meta | null {
  return PRODUCTO[v][slug] ?? null;
}

const ORG = `${SITIO}/#organizacion`;

/** Quién es Minirutina + las preguntas que se ven en la home. */
export function datosInicio(v: Variante, descripcion: string, preguntas: { q: string; a: string }[]) {
  const url = `${SITIO}${prefijoVariante(v)}`;
  const idioma = HTML_LANG[localeDeVariante(v)];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG,
        name: "Minirutina",
        url: SITIO,
        logo: `${SITIO}/icono-512.png`,
        description: descripcion,
        email: "soporte@minirutina.com",
        address: { "@type": "PostalAddress", addressLocality: "Asunción", addressCountry: "PY" },
      },
      { "@type": "WebSite", "@id": `${SITIO}/#sitio`, name: "Minirutina", url: SITIO, publisher: { "@id": ORG } },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: idioma,
        mainEntity: preguntas.map((p) => ({
          "@type": "Question",
          name: p.q,
          acceptedAnswer: { "@type": "Answer", text: p.a },
        })),
      },
    ],
  };
}

// El precio en dólares es el base de afuera; ARS y BRL se calculan de ahí.
const MONEDA: Record<Variante, Moneda> = {
  "es-py": "PYG",
  "es-intl": "USD",
  en: "USD",
  pt: "BRL",
};

/** Producto con su precio. null si no hay precio cargado. */
export function datosProducto(
  v: Variante,
  p: { slug: string; nombre: string; descripcion: string },
  precios: PreciosProducto | null,
  tasas: Tasas,
) {
  const moneda = MONEDA[v];
  const precio = precioEn(precios, moneda, moneda === "PYG" ? "fisico" : "digital", false, tasas);
  if (precio === null) return null;
  const inicio = `${SITIO}${prefijoVariante(v)}`;
  const url = `${inicio}/productos/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#producto`,
        name: p.nombre,
        description: p.descripcion,
        // El Semanal tiene una foto por idioma: el tablero lleva mucho texto.
        image: p.slug === "semana" && localeDeVariante(v) !== "es"
          ? [`${SITIO}/productos/semana-1-${v}.webp`]
          : [1, 2, 3].map((n) => `${SITIO}/productos/${p.slug}-${n}.webp`),
        brand: { "@type": "Brand", name: "Minirutina" },
        offers: {
          "@type": "Offer",
          url,
          price: precio,
          priceCurrency: moneda,
          availability: "https://schema.org/InStock",
          seller: { "@id": ORG },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Minirutina", item: inicio },
          { "@type": "ListItem", position: 2, name: p.nombre, item: url },
        ],
      },
    ],
  };
}

export function datosArticulo(g: Articulo) {
  const url = `${SITIO}${rutaBlog(g.locale, g.id)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#articulo`,
        headline: g.titulo,
        description: g.descripcion,
        image: `${SITIO}/blog/${g.id}.jpg`,
        inLanguage: HTML_LANG[g.locale],
        datePublished: g.fecha,
        dateModified: g.fecha,
        mainEntityOfPage: url,
        author: { "@type": "Organization", "@id": ORG, name: "Minirutina", url: SITIO },
        publisher: { "@type": "Organization", "@id": ORG, name: "Minirutina", url: SITIO },
        ...(g.fuentes.length > 0 && { citation: g.fuentes.map((f) => f.url) }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Minirutina", item: `${SITIO}${prefijo(g.locale)}` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITIO}${rutaBlog(g.locale)}` },
          { "@type": "ListItem", position: 3, name: g.titulo, item: url },
        ],
      },
    ],
  };
}
