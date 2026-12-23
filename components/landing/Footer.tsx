import Link from "next/link";
import Logo from "@/components/landing/Logo";
import { SEMANA_VISIBLE } from "@/lib/productos";
import { getSiteConfig } from "@/lib/site-config";
import { waMeUrl } from "@/lib/contacto";
import { getHomeDict, type HomeDict } from "@/lib/i18n/home";
import { prefijo, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Selector de idioma. Va con ?idioma= para que el middleware guarde la
// elección en la cookie: sin eso, un visitante con el navegador en inglés que
// elige "Español" volvería a ser redirigido a /en.
const IDIOMAS: { locale: Locale; label: string; href: string }[] = [
  { locale: "es", label: "Español",   href: "/?idioma=es" },
  { locale: "en", label: "English",   href: "/en?idioma=en" },
  { locale: "pt", label: "Português", href: "/pt?idioma=pt" },
];

export default async function Footer({
  d = getHomeDict("es-py"),
  locale,
  pre = locale ? prefijo(locale) : "",
  idiomas,
  children,
}: {
  d?: HomeDict;
  // Solo las páginas traducidas lo pasan; sin él no se muestra el selector.
  locale?: Locale;
  /** Prefijo de los links a productos ("/es", "/en"…). */
  pre?: string;
  /** A dónde lleva cada idioma. Sin esto, a la home. */
  idiomas?: Record<Locale, string>;
  // Cierre de la página (la home): si viene, el footer es un bloque azul que lo
  // contiene arriba del panel claro.
  children?: React.ReactNode;
} = {}) {
  const cfg = await getSiteConfig();
  // WhatsApp lives here in the footer for the rest of the flow — the floating
  // button is only on the home so it doesn't block conversion CTAs.
  const waUrl = waMeUrl(process.env.NEXT_PUBLIC_WHATSAPP ?? null, d.waFab.mensaje);
  const LINK = "inline-flex items-center min-h-10 hover:underline underline-offset-4";
  return (
    <footer
      className={cn(
        "text-[#22244e] px-3 pb-3 md:px-5 md:pb-5",
        children && "mt-20 md:mt-28 bg-[#336aea] rounded-t-[2.25rem] md:rounded-t-[4rem]",
      )}
    >
      {children}
      <div className={cn("rounded-[1.75rem] md:rounded-[3rem] px-6 py-9 md:p-12", children ? "bg-[#faf6e7] max-md:pb-20" : "bg-white")}>
        <div className="max-w-5xl mx-auto">
          <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-3 text-base max-w-xs text-pretty">{d.footer.descripcion || cfg.site_description}</p>
            </div>
            <div>
              <p className="font-semibold mb-1">{d.footer.productos}</p>
              <ul>
                <li><Link href={`${pre}/productos/rutinas`} className={LINK}>{d.footer.rutinas}</Link></li>
                <li><Link href={`${pre}/productos/recompensas`} className={LINK}>{d.footer.recompensas}</Link></li>
                {SEMANA_VISIBLE && <li><Link href={`${pre}/productos/semana`} className={LINK}>{d.footer.semana}</Link></li>}
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">{d.footer.ayuda}</p>
              <ul>
                {waUrl && <li><a href={waUrl} target="_blank" rel="noopener noreferrer" className={LINK}>WhatsApp</a></li>}
                <li><Link href={`${locale ? prefijo(locale) : ""}/blog`} className={LINK}>Blog</Link></li>
                <li><Link href="/contacto" className={LINK}>{d.footer.contacto}</Link></li>
                <li><Link href="/envios-y-devoluciones" className={LINK}>{d.footer.envios}</Link></li>
                <li><Link href="/terminos" className={LINK}>{d.footer.terminos}</Link></li>
                <li><a href="mailto:soporte@minirutina.com" className={LINK}>soporte@minirutina.com</a></li>
              </ul>
            </div>
          </div>

          {locale && (
            <nav aria-label={d.footer.idioma} className="mt-8 flex flex-wrap gap-2">
              {/* <a> y no <Link>: Link precarga la dirección y eso ya guardaba el idioma
                  sin que nadie lo tocara; además, así la página nueva carga con su lang. */}
              {IDIOMAS.map((i) => (
                <a
                  key={i.locale}
                  href={idiomas ? `${idiomas[i.locale]}?idioma=${i.locale}` : i.href}
                  hrefLang={i.locale}
                  aria-current={i.locale === locale ? "true" : undefined}
                  className={cn(
                    "inline-flex items-center h-10 px-4 rounded-full text-sm font-semibold",
                    i.locale === locale ? "bg-[#22244e] text-white" : "bg-[#22244e]/6 hover:bg-[#22244e]/12",
                  )}
                >
                  {i.label}
                </a>
              ))}
            </nav>
          )}

          <div className="mt-8 flex flex-col md:flex-row md:justify-between gap-1 text-sm text-[#22244e]/75">
            <p>© {new Date().getFullYear()} Minirutina. {d.footer.derechos}</p>
            <p>{d.footer.hecho}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
