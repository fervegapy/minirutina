// Home. El tráfico de Meta entra acá y tiene que llegar al producto rápido:
// una promesa, los dos productos y, para quien necesita leer antes de decidir,
// por qué funciona, consejos de uso y preguntas.
//
// Decisiones de esta página, para que no se deshagan sin querer:
//   - Sin precio en las tarjetas: aparece en el detalle del producto.
//   - Un solo CTA, siempre con el mismo texto, y sin nav de secciones.
//     El header lo repite recién cuando pasaron las tarjetas (AccionesHeader).
//   - Formas planas y las ilustraciones de los tableros como stickers, sin
//     sombras ni gradientes. Las imágenes están en public/home/.
//
// Se sirve en "/", "/es", "/en" y "/pt": el middleware reescribe a /v/<variante>
// según idioma y mercado (ver lib/i18n). Los textos están en
// lib/i18n/home.ts — cada variante es una página estática aparte.
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { isVariante, localeDeVariante, prefijoVariante, hreflang, HTML_LANG, VARIANTES, type Variante } from "@/lib/i18n";
import { SEMANA_VISIBLE } from "@/lib/productos";
import { getHomeDict } from "@/lib/i18n/home";
import { compartirInicio } from "@/lib/compartir";
import { getSiteConfig } from "@/lib/site-config";
import { datosInicio } from "@/lib/seo";
import DatosEstructurados from "@/components/DatosEstructurados";
import SiteHeader from "@/components/landing/SiteHeader";
import Footer from "@/components/landing/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { cn } from "@/lib/utils";
import Casa from "./Casa";
import s from "./home.module.css";

// La landing se sirve desde el CDN en vez de armarse en cada visita. Las
// acciones de /admin/cms ya llaman revalidatePath("/") al tocar precios o
// textos, así que los cambios salen al instante; este techo de tiempo es solo
// la red de seguridad por si alguna revalidación se pierde.
export const revalidate = 300;

export const dynamicParams = false;
export function generateStaticParams() {
  return VARIANTES.map((variante) => ({ variante }));
}

export async function generateMetadata({ params: p }: { params: Promise<{ variante: string }> }): Promise<Metadata> {
  const params = await p;
  if (!isVariante(params.variante)) return {};
  const d = getHomeDict(params.variante);
  return {
    title: { absolute: d.metaTitle }, // ya termina en "| Minirutina"
    description: d.metaDescription,
    ...compartirInicio(params.variante, (await getSiteConfig()).og_image_url),
    // La URL pública de cada idioma, no la interna /v/….
    alternates: {
      canonical: prefijoVariante(params.variante) || "/",
      languages: hreflang(""),
    },
  };
}

const giro = (deg: number, espera = 0) =>
  ({ "--giro": `${deg}deg`, "--desde": `${deg - 14}deg`, "--espera": `${espera}ms` }) as React.CSSProperties;

const BOTON =
  "inline-flex items-center justify-center h-14 px-7 rounded-full text-base font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#22244e]";

function Sticker({ src, w, h, deg = 0, className, sizes = "240px" }: {
  src: string; w: number; h: number; deg?: number; className?: string; sizes?: string;
}) {
  // Decorativos: el texto de al lado ya dice lo mismo.
  return (
    <Image src={`/home/${src}.webp`} alt="" width={w} height={h} sizes={sizes} style={giro(deg)} className={cn(s.sticker, "h-auto", className)} />
  );
}

// La fila de actividades: es el producto contado en dibujos.
const ACTIVIDADES = [
  { src: "2b/levantarse", w: 550, h: 510, deg: -5 },
  { src: "2b/desayunar", w: 426, h: 386, deg: 4 },
  { src: "2b/cepillarse", w: 426, h: 359, deg: -3 },
  { src: "2b/mochila", w: 398, h: 426, deg: 6 },
  { src: "2b/cuento", w: 426, h: 400, deg: -4 },
  { src: "2b/dormir", w: 388, h: 415, deg: 3 },
];

const FORMAS_PASOS = [
  "bg-[#f5d78e] rounded-[50%] -rotate-12",
  "bg-[#a8c5a0] rounded-[42%_58%_60%_40%/55%_45%_55%_45%] rotate-6",
  "bg-[#336aea] text-white rounded-[50%] rotate-12",
];

export default async function Home({ params: p }: { params: Promise<{ variante: string }> }) {
  const params = await p;
  if (!isVariante(params.variante)) notFound();
  const variante: Variante = params.variante;
  const locale = localeDeVariante(variante);
  const pre = prefijoVariante(variante);
  const d = getHomeDict(variante);
  const preguntas = [...d.obj.items, ...d.faq.items];

  return (
    <div className="min-h-screen bg-[#faf6e7] text-[#22244e] overflow-x-clip">
      {/* El <html lang> lo fija el layout raíz (es); cambiarlo ahí obligaría a
          renderizar todo el sitio por request. Lo corregimos en el cliente. */}
      {locale !== "es" && (
        <script
          dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(HTML_LANG[locale])}` }}
        />
      )}
      <DatosEstructurados datos={datosInicio(variante, d.metaDescription, preguntas)} />
      <SiteHeader ancho="6xl" d={d} homeHref={pre || "/"} locale={locale} conCta />
      <main>
        {/* ── Hero: la promesa y la familia ── */}
        <section className="max-w-6xl mx-auto px-5 md:px-8 pt-4 md:pt-6 md:grid md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10">
          <div>
            <h1 className={cn(s.titular, "text-[2.6rem] sm:text-6xl lg:text-[4.25rem]")}>
              {d.h1[0]} {d.h1[1]} {d.h1Destacado}
            </h1>
            <p className="mt-4 md:mt-6 text-base md:text-xl text-[#22244e]/80 max-w-sm md:max-w-md text-pretty">{d.bajada}</p>
            <Link href="#productos" className={cn(BOTON, "mt-5 md:mt-8 bg-[#336aea] text-white hover:bg-[#2856c7]")}>
              {d.cta}
            </Link>
          </div>
          <Casa className="mt-6 md:mt-0 max-w-md md:max-w-none mx-auto" />
        </section>

        {/* ── Productos ── */}
        <section id="productos" className="scroll-mt-16 max-w-6xl mx-auto px-3 md:px-8 pt-14 md:pt-20 grid gap-3 md:gap-5">
          <Link href={`${pre}/productos/rutinas`} className={cn(s.producto, "overflow-hidden rounded-[2.25rem] bg-[#c6dbc0] md:grid md:grid-cols-[1fr_1.2fr] md:items-center")}>
            <div className="p-7 pb-0 md:p-12 md:pr-0">
              <h2 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>{d.cards.rutinas.titulo}</h2>
              <p className="mt-3 text-base md:text-lg max-w-sm">{d.cards.rutinas.bajada}</p>
              <span className={cn(BOTON, "mt-6 bg-[#22244e] text-white")}>{d.cta}</span>
            </div>
            <div className="p-4 pt-7 md:p-6 md:pl-0">
              <Image src={`/home/foto-rutinas-${locale}.webp`} alt="" width={1400} height={1050} sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 92vw" quality={85} className="w-full h-auto rounded-[1.75rem]" />
            </div>
          </Link>

          <Link href={`${pre}/productos/recompensas`} className={cn(s.producto, "overflow-hidden rounded-[2.25rem] bg-[#f5d78e] md:grid md:grid-cols-[1.2fr_1fr] md:items-center")}>
            <div className="p-7 pb-0 md:p-12 md:pl-4 md:order-2">
              <h2 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>{d.cards.recompensas.titulo}</h2>
              <p className="mt-3 text-base md:text-lg max-w-sm">{d.cards.recompensas.bajada}</p>
              <span className={cn(BOTON, "mt-6 bg-[#22244e] text-white")}>{d.cta}</span>
            </div>
            <div className="p-4 pt-7 md:p-6 md:pr-0">
              <Image src={`/home/foto-recompensas-${locale}.webp`} alt="" width={1400} height={1050} sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 92vw" quality={85} className="w-full h-auto rounded-[1.75rem]" />
            </div>
          </Link>

          {SEMANA_VISIBLE && (
            <Link href={`${pre}/productos/semana`} className={cn(s.producto, "overflow-hidden rounded-[2.25rem] bg-[#a8c8e8] md:grid md:grid-cols-[1fr_1.2fr] md:items-center")}>
              <div className="p-7 pb-0 md:p-12 md:pr-0">
                <h2 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>{d.cards.semana.titulo}</h2>
                <p className="mt-3 text-base md:text-lg max-w-sm">{d.cards.semana.bajada}</p>
                <span className={cn(BOTON, "mt-6 bg-[#22244e] text-white")}>{d.cta}</span>
              </div>
              <div className="p-4 pt-7 md:p-6 md:pl-0">
                <Image src={`/home/foto-semana-${locale}.webp`} alt="" width={1400} height={1050} sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 92vw" quality={85} className="w-full h-auto rounded-[1.75rem]" />
              </div>
            </Link>
          )}
        </section>

        {/* ── Tres pasos: acá el número sí informa, es una secuencia ── */}
        <section className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
          <ol className="grid gap-9 md:grid-cols-3 md:gap-10">
            {d.pasos.map((p, i) => (
              <li key={p.texto} className="flex items-center gap-5 md:flex-col md:items-start">
                <span className={cn("shrink-0 grid place-items-center w-20 h-16 md:w-28 md:h-22 font-display text-3xl md:text-5xl font-medium", FORMAS_PASOS[i])}>
                  {i + 1}
                </span>
                <p className="font-display text-[1.4rem] md:text-3xl leading-tight tracking-tight text-balance">{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Por qué funciona ── */}
        <section className="bg-[#22244e] text-white rounded-[2.25rem] md:rounded-[4rem] mx-3 md:mx-5 py-16 md:py-24 overflow-hidden">
          <div className="max-w-6xl mx-auto px-5 md:px-8">
            <h2 className={cn(s.titular, "text-[2.6rem] md:text-7xl max-w-3xl")}>
              {d.porQue.titulo} {d.porQue.destacado}
            </h2>
            <p className="mt-5 text-base md:text-xl leading-relaxed text-white/85 max-w-2xl">{d.porQue.bajada}</p>
          </div>
          <div className={cn(s.fila, "mt-10 md:mt-14 overflow-x-auto py-5")} tabIndex={0} role="group" aria-label={`${d.porQue.titulo} ${d.porQue.destacado}`}>
            <div className="flex items-center gap-6 md:gap-8 w-max mx-auto px-5 md:px-8">
              {ACTIVIDADES.map((a) => (
                <Sticker key={a.src} {...a} sizes="180px" className="w-36 md:w-40 shrink-0" />
              ))}
            </div>
          </div>
          <div className="max-w-6xl mx-auto px-5 md:px-8 mt-10 md:mt-14 grid gap-10 md:grid-cols-3">
            {d.porQue.motivos.map((m) => (
              <div key={m.titulo}>
                <h3 className="text-2xl md:text-[1.75rem] font-medium leading-tight tracking-tight text-[#f5d78e] text-balance">{m.titulo}</h3>
                <p className="mt-3 text-base leading-relaxed text-white/85">{m.texto}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Consejos ── */}
        <section className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28 md:grid md:grid-cols-[1fr_1.15fr] md:gap-16">
          <div>
            <h2 className={cn(s.titular, "text-[2.6rem] md:text-6xl")}>{d.reco.titulo} {d.reco.destacado}</h2>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-[#22244e]/80 max-w-md">{d.reco.bajada}</p>
            <div className="relative w-64 md:w-80 mt-8 mx-auto md:mx-0">
              <svg viewBox="0 0 320 300" className="absolute inset-0 w-full h-full" aria-hidden>
                <ellipse cx="160" cy="165" rx="165" ry="112" transform="rotate(-34 160 165)" fill="#a8c5a0" />
              </svg>
              <Sticker src="2b/agua" w={525} h={550} deg={-3} sizes="300px" className="relative w-[82%] mx-auto" />
            </div>
          </div>
          <ul className="mt-10 md:mt-2 divide-y-2 divide-[#22244e]/10">
            {d.reco.items.map((r) => (
              <li key={r} className="py-6 first:pt-0 text-lg md:text-xl leading-relaxed text-pretty">{r}</li>
            ))}
          </ul>
        </section>

        {/* ── Preguntas: objeciones y logística en una sola lista ── */}
        <section id="faq" className="bg-[#f5d78e] rounded-[2.25rem] md:rounded-[4rem] mx-3 md:mx-5 px-5 py-16 md:py-24">
          <div className="max-w-3xl mx-auto">
            <h2 className={cn(s.titular, "text-[2.6rem] md:text-6xl mb-8 md:mb-12")}>{d.obj.titulo} {d.obj.destacado}</h2>
            {/* keepMounted: sin esto las respuestas cerradas no están en el HTML
                y Google y los asistentes de IA leen solo las preguntas. */}
            <Accordion multiple={false} defaultValue={["p-0"]}>
              {preguntas.map((p, i) => (
                <AccordionItem key={p.q} value={`p-${i}`} className="border-[#22244e]/20">
                  <AccordionTrigger className="py-5 text-lg md:text-xl font-semibold leading-snug hover:no-underline **:data-[slot=accordion-trigger-icon]:size-6 **:data-[slot=accordion-trigger-icon]:text-[#22244e]">
                    {p.q}
                  </AccordionTrigger>
                  <AccordionContent keepMounted className="pb-6 pr-8 text-base leading-relaxed">{p.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      {/* El footer envuelve el cierre: un solo bloque azul con el panel claro adentro. */}
      <Footer d={d} locale={locale} pre={pre}>
        <div className="max-w-3xl mx-auto text-center text-white pt-14 md:pt-20">
          <h2 className={cn(s.titular, "text-[2.6rem] md:text-7xl px-3")}>{d.cierre}</h2>
          <Link href="#productos" className={cn(BOTON, "mt-7 bg-[#faf6e7] text-[#22244e] hover:bg-white")}>{d.cta}</Link>
          <Sticker src="familia-vestirse-nina" w={420} h={693} sizes="200px" className="w-32 md:w-40 mx-auto mt-8 -mb-1 relative" />
        </div>
      </Footer>
      {/* FAB solo en la home: en el resto del flujo molesta la conversión, ahí
          WhatsApp queda accesible desde el footer. */}
      <WhatsAppFloat mensaje={d.waFab.mensaje} aria={d.waFab.aria} />
    </div>
  );
}
