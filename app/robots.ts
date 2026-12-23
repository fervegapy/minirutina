import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/compartir";

// Buscadores y asistentes de IA: pueden leer todo el sitio público. El sitio
// de prueba (con contraseña) no se indexa. Las páginas del flujo de compra no
// van acá sino con "noindex" en next.config.mjs: bloqueadas, Google no podría
// leer ese aviso.
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITIO_CLAVE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/auth/"] },
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
