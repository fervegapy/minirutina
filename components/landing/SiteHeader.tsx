// Header del sitio público: home y detalle de producto.
//
// A propósito no tiene nav: en la home, tres links de sección competían con
// las tarjetas de producto, que son lo único que queremos que se toque.
//
// La acción de la derecha depende del carrito (ver AccionesHeader): con
// tableros cargados es el carrito; sin nada, en la home, "Personalizar
// tablero". El detalle de producto tiene su propio CTA y no lo repite.
// Contactarnos no va acá: está en el botón flotante de WhatsApp y en el footer.
import Link from "next/link";
import Logo from "@/components/landing/Logo";
import AccionesHeader from "@/components/landing/AccionesHeader";
import { getHomeDict, type HomeDict } from "@/lib/i18n/home";
import type { Locale } from "@/lib/i18n";
import SelectorMercado from "@/components/mercado/SelectorMercado";
import AvisoPais from "@/components/mercado/AvisoPais";

export default function SiteHeader({
  // El contenedor acompaña el ancho del contenido de cada página, si no en
  // desktop el logo queda corrido respecto de lo que hay abajo: la home es
  // max-w-6xl y el detalle de producto max-w-5xl. Las clases van literales
  // porque Tailwind no ve las que se arman concatenando.
  ancho = "3xl",
  d = getHomeDict("es-py"),
  homeHref = "/",
  locale = "es",
  conCta = false,
}: {
  ancho?: "3xl" | "5xl" | "6xl";
  d?: HomeDict;
  homeHref?: string;
  // Idioma de la página: lo muestra el selector de país/idioma.
  locale?: Locale;
  // Solo la home: muestra "Personalizar tablero" si el carrito está vacío.
  conCta?: boolean;
}) {
  return (
    <>
    {/* Arriba de todo y solo si el país de la IP sugiere otro idioma. Fuera
        del header fijo para que no ocupe pantalla al scrollear. */}
    <AvisoPais locale={locale} />
    <header className="sticky top-0 z-50 bg-[#faf6e7]">
      <div
        className={`${
          { "3xl": "max-w-3xl px-5 md:px-6", "5xl": "max-w-5xl px-5 md:px-6", "6xl": "max-w-6xl px-5 md:px-8" }[ancho]
        } mx-auto h-16 flex items-center justify-between`}
      >
        <Link href={homeHref} className="flex items-center gap-2">
          <Logo priority />
        </Link>

        <AccionesHeader cta={conCta ? d.cta : undefined} carrito={d.header.carrito}>
          <SelectorMercado locale={locale} />
        </AccionesHeader>
      </div>
    </header>
    </>
  );
}
