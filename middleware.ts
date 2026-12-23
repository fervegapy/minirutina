// Middleware: keeps the Supabase auth session fresh on every request and
// protects /admin (except /admin/login + auth callback) by checking that
// the logged-in user's email is in the ADMIN_EMAILS allowlist.
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdminEmail } from "@/lib/admin-emails";
import { CLAVE_COOKIE, huella } from "@/lib/clave";
import { MONEDA_COOKIE, MONEDA_COOKIE_MAX_AGE, monedaFromCountryCode, type Moneda } from "@/lib/mercado";
import { rutaBlogEn } from "@/lib/blog/slugs";
import { LOCALE_COOKIE, PAIS_COOKIE, PAIS_FORZADO_COOKIE, PAIS_IP_COOKIE, isLocale, prefijo, varianteDe, type Locale } from "@/lib/i18n";

// País elegido a mano (selector del header, o ?pais=AR para probar): va en
// PAIS_FORZADO_COOKIE, aparte, para que sin elección la moneda se recalcule
// por IP en cada visita.
const COOKIE_OPTS = { maxAge: MONEDA_COOKIE_MAX_AGE, path: "/" };

// Los robots que arman la vista previa de un link (Facebook, Instagram,
// WhatsApp, Telegram…) suelen entrar desde Estados Unidos: sin esto verían la
// versión de afuera (solo digital) en links compartidos en Paraguay.
const ROBOT_COMPARTIR = /facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|pinterest/i;

// Los buscadores y asistentes de IA también entran desde Estados Unidos. En las
// URLs de Paraguay ven lo mismo que una persona en Paraguay, sin que los
// mandemos a /es; en /es, /en y /pt ven la versión de afuera, como cualquiera.
const ROBOT_BUSCADOR =
  /googlebot|google-inspectiontool|storebot-google|bingbot|duckduckbot|duckassistbot|applebot|yandexbot|gptbot|oai-searchbot|chatgpt-user|perplexity|claudebot|claude-user|claude-searchbot|mistralai-user|amazonbot|meta-external/i;

// ─── Sitio público: idioma + moneda ──────────────────────────────────────────
// No toca Supabase: en el embudo público solo resuelve idioma y moneda y
// reescribe a la variante estática de la página (ver lib/i18n.ts).
function publico(req: NextRequest): NextResponse {
  const { pathname, searchParams } = req.nextUrl;

  // Archivos estáticos (fotos de public/productos/, íconos, etc.) pasan de
  // largo: /productos/rutinas.png comparte prefijo con el detalle de
  // producto y si no se reescribía a /v/…, que no existe (404).
  if (/\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();

  // País → moneda. ?pais=XX lo fuerza (y ?pais=auto lo vuelve a la IP).
  const paisParam = searchParams.get("pais")?.toUpperCase() ?? null;
  const paisForzado = paisParam === "AUTO" ? null : paisParam ?? req.cookies.get(PAIS_FORZADO_COOKIE)?.value ?? null;
  const paisIp = req.headers.get("x-vercel-ip-country")?.toUpperCase() ?? null;
  const ua = req.headers.get("user-agent") ?? "";
  const esRobot = ROBOT_COMPARTIR.test(ua) || (ROBOT_BUSCADOR.test(ua) && !/^\/(es|en|pt)(\/|$)/.test(pathname));
  const pais = paisForzado ?? (esRobot ? "PY" : paisIp);
  const moneda: Moneda = monedaFromCountryCode(pais);

  // Idioma: el prefijo de la URL manda; si no hay, lo que la persona eligió
  // con el selector (cookie); si no eligió nada, español. Nunca se cambia de
  // idioma por lo detectado: para eso está el aviso (AvisoPais), que sugiere
  // y deja decidir.
  const seg = pathname.split("/")[1];
  const idiomaParam = searchParams.get("idioma");
  const idiomaCookie = req.cookies.get(LOCALE_COOKIE)?.value;
  let locale: Locale;
  let resto = pathname; // ruta sin el prefijo de idioma
  if (seg === "es" || seg === "en" || seg === "pt") {
    locale = seg;
    resto = pathname.slice(3) || "/";
  } else {
    locale = isLocale(idiomaParam) ? idiomaParam
           : isLocale(idiomaCookie) ? idiomaCookie
           : "es";
  }

  const conCookies = (r: NextResponse) => {
    if (paisParam) {
      if (paisParam === "AUTO") r.cookies.delete(PAIS_FORZADO_COOKIE);
      else r.cookies.set(PAIS_FORZADO_COOKIE, paisParam, COOKIE_OPTS);
    }
    if (req.cookies.get(MONEDA_COOKIE)?.value !== moneda) {
      // Legible desde el cliente: los precios se eligen en el navegador.
      r.cookies.set(MONEDA_COOKIE, moneda, COOKIE_OPTS);
    }
    // País en uso (el elegido o el de la IP) y el de la IP aparte: el
    // selector muestra el primero y el aviso compara contra el segundo.
    const paisUso = pais?.toUpperCase() ?? "PY";
    if (req.cookies.get(PAIS_COOKIE)?.value !== paisUso) r.cookies.set(PAIS_COOKIE, paisUso, COOKIE_OPTS);
    if (paisIp && req.cookies.get(PAIS_IP_COOKIE)?.value !== paisIp) r.cookies.set(PAIS_IP_COOKIE, paisIp, COOKIE_OPTS);
    // El idioma se guarda solo cuando la persona lo eligió con el selector
    // (?idioma=). Entrar por /en o /pt no lo fija: esa visita suele venir de
    // nuestra propia redirección o de un link compartido, y fijarlo dejaba a
    // la persona atrapada en ese idioma aunque después entrara por la URL en
    // español.
    const elegido = isLocale(idiomaParam) ? idiomaParam : null;
    if (elegido && idiomaCookie !== elegido) r.cookies.set(LOCALE_COOKIE, elegido, COOKIE_OPTS);
    return r;
  };

  // Blog: una sola dirección por idioma, sin versión por país. Si la persona
  // eligió otro idioma, o el artículo se llama distinto en ese idioma, a la suya.
  if (resto === "/blog" || resto.startsWith("/blog/")) {
    const destino = `${prefijo(locale)}${rutaBlogEn(locale, resto)}`;
    if (destino === pathname) return conCookies(NextResponse.next());
    const url = req.nextUrl.clone();
    url.pathname = destino;
    url.searchParams.delete("idioma");
    return conCookies(NextResponse.redirect(url));
  }

  // Una URL en español con otro idioma elegido → a su prefijo. Solo en las
  // páginas traducidas: home, detalle de producto y el flujo de compra.
  const esTraducible = resto === "/" || resto.startsWith("/productos/");
  // El flujo de compra existe de verdad en /en/… y /pt/… (app/[locale]/): no
  // se reescribe, se sirve tal cual.
  const esFlujo =
    resto.startsWith("/personalizar/") || resto === "/checkout" || resto === "/confirmacion";
  if (seg !== "en" && seg !== "pt" && locale !== "es" && (esTraducible || esFlujo)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}${resto === "/" ? "" : resto}`;
    url.searchParams.delete("idioma");
    return conCookies(NextResponse.redirect(url));
  }

  // Español: la raíz es Paraguay (impreso) y /es, el resto (digital). Cada
  // dirección muestra siempre lo mismo; a quien entra por la otra lo llevamos a
  // la suya. A los buscadores en /es no: ahí tienen que poder leerla.
  if (esTraducible && locale === "es") {
    const enParaguay = moneda === "PYG";
    const url = req.nextUrl.clone();
    if (seg === "es" && enParaguay && !ROBOT_BUSCADOR.test(ua) && !ROBOT_COMPARTIR.test(ua)) {
      url.pathname = resto;
      return conCookies(NextResponse.redirect(url));
    }
    if (seg !== "es" && !enParaguay) {
      url.pathname = resto === "/" ? "/es" : `/es${resto}`;
      return conCookies(NextResponse.redirect(url));
    }
    if (seg === "es") {
      url.pathname = `/v/es-intl${resto === "/" ? "" : resto}`;
      return conCookies(NextResponse.rewrite(url));
    }
  }

  if (esTraducible) {
    const url = req.nextUrl.clone();
    url.pathname = `/v/${varianteDe(locale, moneda)}${resto === "/" ? "" : resto}`;
    return conCookies(NextResponse.rewrite(url));
  }

  // El flujo de compra en español no tiene /es.
  if (esFlujo && seg !== "es") return conCookies(NextResponse.next());

  // Lo que no está traducido (/en/pagar/…, etc.) va a la versión en español.
  if (seg === "es" || seg === "en" || seg === "pt") {
    const url = req.nextUrl.clone();
    url.pathname = resto;
    return conCookies(NextResponse.redirect(url));
  }

  return conCookies(NextResponse.next());
}

// ─── Ambiente de prueba con contraseña ──────────────────────────────────────
// Si SITIO_CLAVE está definida (solo en el ambiente Preview de Vercel), todo
// el sitio pide esa contraseña antes de mostrarse. En producción no se define
// y esto no hace nada. La cookie guarda una huella de la clave, no la clave.
const SITIO_CLAVE = process.env.SITIO_CLAVE;

async function candado(req: NextRequest): Promise<NextResponse | null> {
  if (!SITIO_CLAVE) return null;
  const p = req.nextUrl.pathname;
  // La propia pantalla de la clave, su API y los archivos estáticos pasan.
  if (p === "/clave" || p === "/api/clave" || /\.[a-z0-9]+$/i.test(p)) return null;
  if (req.cookies.get(CLAVE_COOKIE)?.value === (await huella(SITIO_CLAVE))) return null;
  if (p.startsWith("/api/")) return NextResponse.json({ error: "Falta la contraseña del sitio de prueba." }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/clave";
  url.search = "";
  url.searchParams.set("volver", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

// Las rutas del sitio público y del admin; el resto pasa de largo.
const RUTAS = /^\/(admin|auth|es|en|pt|productos|personalizar|pagar|blog)(\/|$)|^\/(checkout|confirmacion)?$/;

export async function middleware(req: NextRequest) {
  const bloqueo = await candado(req);
  if (bloqueo) return bloqueo;
  const p = req.nextUrl.pathname;
  if (!RUTAS.test(p)) {
    const res = NextResponse.next();
    if (SITIO_CLAVE) res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  if (!p.startsWith("/admin") && !p.startsWith("/auth")) return publico(req);

  // Build a response we can attach cookies to as the session refreshes.
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value;
        },
        set(name: string, value: string, options) {
          req.cookies.set({ name, value, ...options });
          res = NextResponse.next({ request: req });
          res.cookies.set({ name, value, ...options });
        },
        remove(name: string, options) {
          req.cookies.set({ name, value: "", ...options });
          res = NextResponse.next({ request: req });
          res.cookies.set({ name, value: "", ...options });
        },
      },
    },
  );

  const pathname = req.nextUrl.pathname;

  // Refresh the session if needed.
  const { data: { user } } = await supabase.auth.getUser();

  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/admin/login";

  if (isAdminRoute && !isLoginRoute) {
    // Logged in and allowed? Continue.
    if (user && isAdminEmail(user.email)) return res;
    // Logged in but not on allowlist → sign out and bounce to login.
    if (user && !isAdminEmail(user.email)) {
      await supabase.auth.signOut();
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("error", "not_allowed");
      return NextResponse.redirect(url);
    }
    // Not logged in → bounce to login.
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  // Supabase solo arranca en /admin y /auth; las públicas pasan por
  // publico(), que es solo leer headers/cookies. Todas las rutas menos los archivos de Next: con SITIO_CLAVE definida hay
  // que cubrir el sitio entero. Las que no están en RUTAS salen enseguida.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
