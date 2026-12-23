import SiteHeader from "@/components/landing/SiteHeader";
import Footer from "@/components/landing/Footer";
import { rutaBlog } from "@/lib/blog";
import type { IdArticulo } from "@/lib/blog/slugs";
import { prefijo, type Locale } from "@/lib/i18n";
import { getHomeDict } from "@/lib/i18n/home";

/** Encabezado y pie del blog. Con `id`, cambiar de idioma lleva al mismo artículo. */
export default function MarcoBlog({ locale, id, children }: { locale: Locale; id?: IdArticulo; children: React.ReactNode }) {
  const d = getHomeDict(locale === "es" ? "es-py" : locale);
  return (
    <div className="min-h-screen bg-[#faf6e7] text-[#22244e]">
      <SiteHeader ancho="5xl" d={d} locale={locale} homeHref={prefijo(locale) || "/"} />
      {children}
      <Footer d={d} locale={locale} idiomas={{ es: rutaBlog("es", id), en: rutaBlog("en", id), pt: rutaBlog("pt", id) }} />
    </div>
  );
}
