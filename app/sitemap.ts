import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/compartir";
import { leerCatalogo } from "@/lib/catalogo";
import { hreflang } from "@/lib/i18n";
import { articulos, hreflangBlog } from "@/lib/blog";

export const revalidate = 3600;

// Las páginas que queremos en Google. Solo los artículos del blog llevan fecha: en el resto
// no la sabemos con certeza y una inventada hace que Google la ignore.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const conIdiomas = (versiones: Record<string, string>) => {
    const languages = Object.fromEntries(
      Object.entries(versiones).map(([idioma, url]) => [idioma, `${SITIO}${url === "/" ? "" : url}`]),
    );
    return Array.from(new Set(Object.values(languages))).map((url) => ({ url, alternates: { languages } }));
  };
  const enIdiomas = (ruta: string) => conIdiomas(hreflang(ruta));
  const catalogo = await leerCatalogo();
  return [
    ...enIdiomas(""),
    ...catalogo.flatMap(({ producto: { slug } }) => enIdiomas(`/productos/${slug}`)),
    ...conIdiomas(hreflangBlog()),
    ...articulos("es").flatMap((g) => conIdiomas(hreflangBlog(g.id)).map((x) => ({ ...x, lastModified: g.fecha }))),
    ...["/envios-y-devoluciones", "/contacto", "/terminos"].map((r) => ({ url: `${SITIO}${r}` })),
  ];
}
