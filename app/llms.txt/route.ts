// /llms.txt: resumen del sitio para asistentes de IA. Los precios salen de la
// base, así no queda uno viejo dando vueltas.
import { SITIO } from "@/lib/compartir";
import { leerCatalogo } from "@/lib/catalogo";
import { formatPrecio, precioEn } from "@/lib/mercado";
import { getHomeDict } from "@/lib/i18n/home";
import { metaProducto } from "@/lib/seo";
import { articulos, rutaBlog } from "@/lib/blog";

export const revalidate = 3600;

export async function GET() {
  const catalogo = await leerCatalogo();
  const d = getHomeDict("es-py");
  const lineas = catalogo.map(({ producto: p, precios }) => {
    const gs = precioEn(precios, "PYG", "fisico");
    const usd = precioEn(precios, "USD", "digital");
    const precio = [
      gs !== null && `Impreso en Paraguay: ${formatPrecio(gs, "PYG")}.`,
      usd !== null && `Fuera de Paraguay, en PDF: ${formatPrecio(usd, "USD")}.`,
    ].filter(Boolean).join(" ");
    return `- [${p.nombre}](${SITIO}/productos/${p.slug}): ${metaProducto("es-py", p.slug)?.descripcion ?? p.tagline} ${p.paraQuien} ${precio}`;
  });
  const texto = `# Minirutina

> Minirutina hace tableros visuales personalizados para niños de 2 a 9 años, en Asunción, Paraguay. La familia los personaliza en línea con el nombre y las actividades de su hijo, y ve el diseño antes de pagar.

En Paraguay los tableros se entregan impresos en papel de 300 g con plastificado mate, listos en 48 horas hábiles desde la confirmación del pago, con envío a todo el país o retiro gratis en Asunción. Fuera de Paraguay se venden en PDF para imprimir.

## Productos

${lineas.join("\n")}

## Blog para familias

${articulos("es").map((g) => `- [${g.titulo}](${SITIO}${rutaBlog("es", g.id)}): ${g.descripcion}`).join("\n")}

## Preguntas frecuentes

${[...d.obj.items, ...d.faq.items].map((p) => `### ${p.q}\n\n${p.a}`).join("\n\n")}

## Más información

- [Envíos y devoluciones](${SITIO}/envios-y-devoluciones)
- [Contacto](${SITIO}/contacto): soporte@minirutina.com
- [Español, fuera de Paraguay](${SITIO}/es)
- [English](${SITIO}/en), [blog](${SITIO}/en/blog)
- [Português](${SITIO}/pt), [blog](${SITIO}/pt/blog)
`;
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
