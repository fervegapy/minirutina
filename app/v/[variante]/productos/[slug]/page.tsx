import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";
import { SEMANA_VISIBLE } from "@/lib/productos";
import { supabase } from "@/lib/supabase";
import SiteHeader from "@/components/landing/SiteHeader";
import Footer from "@/components/landing/Footer";
import ProductGallery from "@/components/ProductGallery";
import MetaViewContent from "@/components/meta/MetaViewContent";
import PrecioProducto, { NotaEntrega } from "@/components/producto/PrecioProducto";
import SemanaExplicacion from "@/components/producto/SemanaExplicacion";
import { isVariante, localeDeVariante, prefijo, prefijoVariante, hreflang, varianteImpresa, HTML_LANG, VARIANTES, type Locale, type Variante } from "@/lib/i18n";
import { getHomeDict } from "@/lib/i18n/home";
import { compartirProducto } from "@/lib/compartir";
import { getProducto, getProductoUI } from "@/lib/i18n/producto";
import { formatPrecio, precioEn, type PreciosProducto } from "@/lib/mercado";
import { leerTasas } from "@/lib/tasas";
import { datosProducto, metaProducto } from "@/lib/seo";
import DatosEstructurados from "@/components/DatosEstructurados";
import Entrada from "@/components/blog/Entrada";
import { articulosDe, UI as UI_BLOG } from "@/lib/blog";

// Se sirve en /productos/<slug>, /en/productos/<slug> y /pt/productos/<slug>:
// el middleware reescribe a /v/<variante>/productos/<slug> (ver lib/i18n).
//
// Se sirve desde el CDN. Las ediciones de precios y el toggle de pausa siguen
// saliendo al instante porque las acciones de /admin/cms revalidan esta
// ruta al guardar; el techo de tiempo es la red de seguridad si eso falla.
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return VARIANTES.flatMap((variante) =>
    ["rutinas", "recompensas", ...(SEMANA_VISIBLE ? ["semana"] : [])].map((slug) => ({ variante, slug })),
  );
}

export async function generateMetadata({ params: p }: { params: Promise<{ variante: string; slug: string }> }): Promise<Metadata> {
  const params = await p;
  if (!isVariante(params.variante)) return {};
  const producto = getProducto(params.slug, params.variante);
  if (!producto) return {};
  const seo = metaProducto(params.variante, params.slug);
  return {
    title: seo?.titulo ?? producto.nombre,
    description: seo?.descripcion ?? producto.tagline,
    ...compartirProducto(params.variante, params.slug, producto.nombre, producto.tagline),
    alternates: {
      canonical: `${prefijoVariante(params.variante)}/productos/${params.slug}`,
      languages: hreflang(`/productos/${params.slug}`),
    },
  };
}

export default async function ProductoPage({
  params: p,
}: {
  params: Promise<{ variante: string; slug: string }>;
}) {
  const params = await p;
  if (!isVariante(params.variante)) notFound();
  const variante: Variante = params.variante;
  if (params.slug === "semana" && !SEMANA_VISIBLE) notFound();
  const locale = localeDeVariante(variante);
  const producto = getProducto(params.slug, variante);
  if (!producto) notFound();
  const ui = getProductoUI(variante);
  const d = getHomeDict(variante);

  // CMS lookups: config (active + label overrides) y precios, en paralelo.
  // precios va con "*" para que la página no se rompa si todavía no se corrió
  // supabase/i18n_monedas.sql (las columnas ARS/BRL/USD no existirían).
  const [{ data: cfg }, { data: precioRow }, tasas] = await Promise.all([
    supabase
      .from("productos_config")
      .select("activo, nombre, tagline")
      .eq("producto", params.slug)
      .maybeSingle(),
    supabase
      .from("precios")
      .select("*")
      .eq("producto", params.slug)
      .maybeSingle(),
    // Solo hace falta afuera (ARS/BRL se calculan desde el USD).
    variante === "es-py" ? Promise.resolve({}) : leerTasas(supabase),
  ]);

  // Product paused → behave like it doesn't exist.
  if (cfg && cfg.activo === false) notFound();

  const precios = (precioRow ?? null) as PreciosProducto | null;

  // Los overrides de nombre/tagline del CMS están en español de Paraguay: solo
  // se aplican a esa variante (el tagline del impreso no sirve para el digital).
  const usaCms = variante === "es-py";
  const nombre  = (usaCms && cfg?.nombre  && cfg.nombre.trim())  || producto.nombre;
  const tagline = (usaCms && cfg?.tagline && cfg.tagline.trim()) || producto.tagline;

  // En es-py la moneda es siempre Gs. (el middleware solo manda ahí a quien
  // tiene moneda PYG), así que el precio sale en el HTML. En el resto lo elige
  // el cliente según la cookie de moneda.
  const precioPy = precioEn(precios, "PYG", "fisico");
  const precioFijo = usaCms
    ? (precioPy !== null ? formatPrecio(precioPy, "PYG") : producto.precioDesde)
    : null;

  const articulos = articulosDe(locale, params.slug).slice(0, 2);
  // El flujo de compra en español es uno solo, sin /es: la moneda la da la cookie.
  const hrefPersonalizar = `${prefijo(locale)}${producto.customizerHref}`;

  return (
    <div className="min-h-screen bg-[#faf6e7] text-[#22244e]">
      {locale !== "es" && (
        <script
          dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(HTML_LANG[locale])}` }}
        />
      )}
      <DatosEstructurados datos={datosProducto(variante, { slug: params.slug, nombre, descripcion: producto.descripcion }, precios, tasas)} />
      <SiteHeader ancho="5xl" d={d} homeHref={prefijoVariante(variante) || "/"} locale={locale} />
      <MetaViewContent
        producto={params.slug}
        precio={usaCms && precioPy !== null ? precioPy : undefined}
      />
      <main>
        {/* Hero: en el celular va título, fotos y nota; el precio y el botón
            están siempre a la vista en la barra de abajo. */}
        <section className="max-w-5xl mx-auto px-5 md:px-6 pt-4 pb-10 md:py-14 grid gap-x-14 gap-y-6 md:grid-cols-2 md:grid-rows-[1fr_auto_1fr]">
          <div className="md:col-start-2 md:row-start-1 md:self-end">
            <Link href={`${prefijoVariante(variante)}/#productos`} className="inline-flex items-center h-10 text-base font-semibold hover:underline underline-offset-4">
              {ui.volver}
            </Link>
            <h1 className={cn(s.titular, "mt-1 text-[2.5rem] md:text-6xl")}>{nombre}</h1>
            <p className="mt-3 text-base md:text-lg leading-relaxed text-pretty">{tagline}</p>
          </div>

          {/* 3 fotos por producto: /public/productos/{slug}-{1,2,3}.webp. Al cambiarlas, subir ?v= para que no quede la vieja en caché. */}
          <div className="min-w-0 md:col-start-1 md:row-start-1 md:row-span-3 md:self-center">
            <ProductGallery
              images={fotosProducto(params.slug, locale)}
              alt={nombre}
            />
          </div>

          <div className="md:col-start-2 md:row-start-2">
            <div className="hidden md:block">
              {precioFijo
                ? <p className="font-display text-4xl font-medium tracking-tight tabular-nums">{precioFijo}</p>
                : <PrecioProducto precios={precios} tasas={tasas} t={ui} />}
            </div>
            <Link href={hrefPersonalizar} className={cn(BOTON, "hidden md:inline-flex mt-5 px-10")}>{ui.cta}</Link>
            <p className="md:mt-3 text-base max-md:text-center"><NotaEntrega t={ui} /></p>
          </div>
        </section>

        {/* Qué es y qué incluye. El Tablero Semanal lo cuenta con dibujos. */}
        {params.slug === "semana" ? <SemanaExplicacion idioma={locale} digital={!varianteImpresa(variante)} incluye={producto.incluye} fondo={producto.accentColor} /> : <section className="max-w-5xl mx-auto px-3 md:px-6 pt-3 pb-16 md:pb-24 grid gap-3 md:gap-5 md:grid-cols-2">
          <div className="rounded-[2.25rem] bg-white px-6 py-8 md:p-10">
            <h2 className={TITULO}>{ui.queEs}</h2>
            <p className="mt-4 text-base leading-relaxed text-pretty">{producto.descripcion}</p>
            <h3 className="mt-8 text-xl font-medium tracking-tight">{ui.paraQuien}</h3>
            <p className="mt-2 text-base leading-relaxed text-pretty">{producto.paraQuien}</p>
          </div>
          <div className="rounded-[2.25rem] px-6 py-8 md:p-10" style={{ backgroundColor: producto.accentColor }}>
            <h2 className={TITULO}>{ui.queIncluye}</h2>
            <ul className="mt-5 space-y-3.5">
              {producto.incluye.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base leading-snug">
                  <Check className="mt-px size-5 shrink-0" strokeWidth={2.5} aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>}

        {articulos.length > 0 && (
          <section className="max-w-5xl mx-auto px-3 md:px-6 pb-16 md:pb-24">
            <h2 className={cn(TITULO, "px-3 md:px-0")}>{UI_BLOG[locale].delBlog}</h2>
            <ul className={cn("mt-6 px-3 md:px-0 grid gap-10 sm:gap-8", articulos.length > 1 && "sm:grid-cols-2")}>
              {articulos.map((a) => <li key={a.slug}><Entrada a={a} nivel="h3" destacada={articulos.length === 1} /></li>)}
            </ul>
          </section>
        )}
      </main>

      <Footer d={d} locale={locale} pre={prefijoVariante(variante)} />

      {/* Precio y botón siempre a la vista en el celular. Es sticky y va al
          final para no tapar el footer. */}
      <div className="md:hidden sticky bottom-0 z-40 bg-[#faf6e7] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-4">
        <div className="shrink-0 leading-tight">
          {precioFijo
            ? <p><span className="block text-sm">{ui.etiquetaPrecio}</span><span className="block font-display text-xl font-medium tabular-nums whitespace-nowrap">{precioFijo}</span></p>
            : <PrecioProducto precios={precios} tasas={tasas} t={ui} barra />}
        </div>
        <Link href={hrefPersonalizar} className={cn(BOTON, "flex-1 inline-flex px-5")}>{ui.ctaCorto}</Link>
      </div>
    </div>
  );
}

/** El Semanal tiene la foto de cada idioma: el tablero lleva mucho texto. */
function fotosProducto(slug: string, locale: Locale): string[] {
  if (slug === "semana" && locale !== "es") return [`/productos/semana-1-${locale}.webp`];
  return [1, 2, 3].map((n) => `/productos/${slug}-${n}.webp?v=2`);
}

const BOTON =
  "items-center justify-center h-14 rounded-full bg-[#336aea] hover:bg-[#2856c7] text-white text-base font-semibold transition-colors";
const TITULO = "text-3xl md:text-4xl font-medium leading-tight tracking-tight";
