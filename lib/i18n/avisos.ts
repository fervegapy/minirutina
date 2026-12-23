import type { Locale } from "@/lib/i18n";

const T = {
  es: { perdido: "Esta página se fue de excursión", perdidoTexto: "No la encontramos. Puede que el enlace haya cambiado.", inicio: "Ir al inicio",
        falla: "Respiremos hondo", fallaTexto: "Algo falló de nuestro lado. Probá de nuevo; lo que ya elegiste queda guardado.", reintentar: "Probar de nuevo" },
  en: { perdido: "This page went on a field trip", perdidoTexto: "We couldn't find it. The link may have changed.", inicio: "Go to the home page",
        falla: "Let's take a deep breath", fallaTexto: "Something went wrong on our side. Try again; what you already chose is saved.", reintentar: "Try again" },
  pt: { perdido: "Esta página foi passear", perdidoTexto: "Não a encontramos. O link pode ter mudado.", inicio: "Ir para o início",
        falla: "Vamos respirar fundo", fallaTexto: "Algo falhou do nosso lado. Tente de novo; o que você já escolheu está salvo.", reintentar: "Tentar de novo" },
};

/** Estas pantallas no reciben el idioma: sale del comienzo de la dirección (/en, /pt). */
export function avisosDe(ruta: string | null): { t: (typeof T)["es"]; inicio: string } {
  const seg = ruta?.split("/")[1];
  const l: Locale = seg === "en" || seg === "pt" ? seg : "es";
  return { t: T[l], inicio: l === "es" ? "/" : `/${l}` };
}
