// Piezas compartidas de todos los emails. Todo pasa por `renderEmailShell`
// para que logo, colores y pie sean siempre los del sitio (crema #faf6e7,
// azul noche #22244e, azul #336aea).
//
// Reglas del diseño: un mensaje, un botón, y el detalle abajo sin cajas.
// Es HTML en texto, con tablas y estilos en línea, y colores sólidos de seis
// dígitos: es lo único que Gmail, Outlook y Apple Mail muestran igual.
import { formatPrecio, type Moneda } from "@/lib/mercado";
import { HTML_LANG, type Locale } from "@/lib/i18n";

const TXT: Record<Locale, {
  digital: string; impreso: string; envio: string; descuento: string; total: string;
  dudas: string; waMensaje: (nro: string) => string; pedido: string;
}> = {
  es: {
    digital: "Digital", impreso: "Impreso", envio: "Envío", descuento: "Descuento", total: "Total",
    dudas: "¿Dudas? Escribinos por WhatsApp",
    waMensaje: (nro) => `Hola Minirutina, les escribo por el pedido ${nro}`,
    pedido: "Pedido",
  },
  en: {
    digital: "Digital", impreso: "Printed", envio: "Shipping", descuento: "Discount", total: "Total",
    dudas: "Questions? Message us on WhatsApp",
    waMensaje: (nro) => `Hi Minirutina, I'm writing about order ${nro}`,
    pedido: "Order",
  },
  pt: {
    digital: "Digital", impreso: "Impresso", envio: "Entrega", descuento: "Desconto", total: "Total",
    dudas: "Dúvidas? Fale com a gente no WhatsApp",
    waMensaje: (nro) => `Olá, Minirutina! Escrevo sobre o pedido ${nro}`,
    pedido: "Pedido",
  },
};

const BG     = "#faf6e7";
const DARK   = "#22244e";
const TEXTO  = "#4e5071";   // cuerpo
const SUAVE  = "#6b6d8a";   // detalles
const BLUE   = "#336aea";
const LINEA  = "#ebe8dc";
const FUENTE = "Rubik,'Helvetica Neue',Helvetica,Arial,sans-serif";
// Dirección absoluta: los emails se abren fuera del sitio.
const IMG    = "https://www.minirutina.com/email";

export interface EmailItemSummary {
  productoLabel: string;
  nombreNino:    string;
  tipoEntrega:   "fisico" | "digital";
  precioPyg:     number;
}

/** Nombres y mensajes los escribe la gente: nunca van crudos al HTML. */
export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function nroPedido(pedidoId: string): string {
  return pedidoId.slice(0, 8).toUpperCase();
}

/** Monto en la moneda del pedido (Gs. por defecto; ARS/BRL/USD para afuera). */
export function fmtMonto(n: number, moneda: Moneda = "PYG"): string {
  return formatPrecio(n, moneda);
}

export type DibujoEmail = "estrella" | "sol" | "casa" | "mochila" | "corazon";

/** El email completo: logo, dibujo, título, texto, contenido y pie. */
export function renderEmailShell({
  preheader = "",
  dibujo,
  heading,
  intro,
  contentHtml,
  pie = "",
  logoUrl,
  idioma = "es",
}: {
  preheader?: string;
  dibujo?: DibujoEmail;
  heading: string;
  /** HTML: lo que escribió el cliente ya tiene que venir pasado por `esc`. */
  intro?: string;
  contentHtml: string;
  /** Línea de ayuda debajo de la tarjeta (WhatsApp y número de pedido). */
  pie?: string;
  logoUrl?: string | null;
  idioma?: Locale;
}): string {
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[idioma]}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>Minirutina</title>
</head>
<body style="margin:0;padding:0;background:${BG};font-family:${FUENTE};color:${DARK};">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}${"&#8199;&#65279;&#847; ".repeat(40)}</div>` : ""}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG};">
    <tr>
      <td align="center" style="padding:32px 16px 40px;">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;">
          <tr>
            <td align="center" style="padding:0 0 24px;">
              <a href="https://www.minirutina.com" style="text-decoration:none;"><img src="${logoUrl || `${IMG}/logo.png`}" alt="Minirutina" height="26" style="height:26px;width:auto;border:0;color:${DARK};font-size:20px;font-weight:700;" /></a>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border-radius:20px;padding:36px 28px 32px;">
              ${dibujo ? `<p style="margin:0 0 20px;text-align:center;line-height:0;"><img src="${IMG}/${dibujo}.png" alt="" width="104" height="104" style="width:104px;height:104px;border:0;" /></p>` : ""}
              <h1 style="margin:0;font-family:${FUENTE};font-size:26px;line-height:1.25;font-weight:600;color:${DARK};text-align:center;">${heading}</h1>
              ${intro ? `<p style="margin:12px 0 0;font-size:16px;line-height:1.55;color:${TEXTO};text-align:center;">${intro}</p>` : ""}
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 12px 0;">
              ${pie}
              <p style="margin:0;font-size:13px;line-height:1.6;color:${SUAVE};">
                <a href="https://www.minirutina.com" style="color:${SUAVE};text-decoration:none;">minirutina.com</a> · Asunción, Paraguay
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Botón azul. El primero de cada email es la única acción importante;
 *  `secundario` es para los que lo acompañan. */
export function emailButton(href: string, label: string, secundario = false): string {
  const [fondo, color] = secundario ? ["#ffffff", BLUE] : [BLUE, "#ffffff"];
  return `<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:${secundario ? "10px" : "24px"} auto 0;"><tr>
    <td align="center" style="background:${fondo};border:1px solid ${BLUE};border-radius:999px;">
      <a href="${href}" style="display:inline-block;padding:14px 28px;font-size:16px;line-height:20px;font-weight:600;color:${color};text-decoration:none;">${label}</a>
    </td></tr></table>`;
}

/** Aclaración corta debajo del botón. */
export function nota(html: string): string {
  return `<p style="margin:16px 0 0;font-size:14px;line-height:1.55;color:${SUAVE};text-align:center;">${html}</p>`;
}

export function enlace(href: string, texto: string): string {
  return `<a href="${href}" style="color:${BLUE};text-decoration:underline;">${texto}</a>`;
}

/** Detalle del pedido: renglones sueltos y el total. Envío y descuento solo
 *  aparecen si el pedido los tiene, así la cuenta siempre cierra. */
export function summaryCard(
  items: EmailItemSummary[],
  total: number,
  moneda: Moneda = "PYG",
  idioma: Locale = "es",
  extra: { envio?: number; descuento?: number } = {},
): string {
  const t = TXT[idioma];
  // Solo si la cuenta cierra: antes que mostrar números que no suman, el total solo.
  const suma = items.reduce((s, it) => s + it.precioPyg, 0) + (extra.envio ?? 0) - (extra.descuento ?? 0);
  if (Math.abs(suma - total) > 1) extra = {};
  const fila = (izq: string, der: string, fuerte = false) => `
    <tr>
      <td style="padding:7px 12px 7px 0;font-size:15px;line-height:1.45;color:${DARK};${fuerte ? "font-weight:600;" : ""}">${izq}</td>
      <td align="right" valign="top" style="padding:7px 0;font-size:15px;line-height:1.45;color:${DARK};white-space:nowrap;${fuerte ? "font-weight:600;" : ""}">${der}</td>
    </tr>`;
  const filas = items.map((it) => fila(
    `${it.productoLabel}<br /><span style="font-size:13px;color:${SUAVE};">${esc(it.nombreNino)} · ${it.tipoEntrega === "digital" ? t.digital : t.impreso}</span>`,
    fmtMonto(it.precioPyg, moneda),
  )).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-top:1px solid ${LINEA};">
    <tr><td colspan="2" height="10" style="font-size:0;line-height:0;">&nbsp;</td></tr>
    ${filas}
    ${extra.envio ? fila(t.envio, fmtMonto(extra.envio, moneda)) : ""}
    ${extra.descuento ? fila(t.descuento, `− ${fmtMonto(extra.descuento, moneda)}`) : ""}
    ${fila(t.total, fmtMonto(total, moneda), true)}
  </table>`;
}

const WHATSAPP_ICON = `${IMG}/whatsapp.png`;

/** Pie de los emails de un pedido: WhatsApp (con el número ya escrito en el
 *  mensaje) y el número de pedido. */
export function piePedido(pedidoId: string, waNumber: string, idioma: Locale = "es"): string {
  const t = TXT[idioma];
  const nro = nroPedido(pedidoId);
  const wa = waNumber
    ? `<p style="margin:0 0 10px;font-size:15px;line-height:24px;">
        <a href="https://wa.me/${waNumber}?text=${encodeURIComponent(t.waMensaje(nro))}" style="color:${DARK};text-decoration:none;font-weight:600;"><img src="${WHATSAPP_ICON}" width="18" height="18" alt="" style="vertical-align:-4px;margin-right:7px;border:0;" />${t.dudas}</a>
      </p>`
    : "";
  return `${wa}<p style="margin:0;font-size:13px;line-height:1.6;color:${SUAVE};">${t.pedido} ${nro}</p>`;
}

/** Recorrido del pedido en tres pasos: una barra y, debajo, cada nombre.
 *  `active` es el paso actual (desde 1). */
export function timeline(active: 1 | 2 | 3, steps: string[]): string {
  const celdas = steps.map((label, i) => {
    const hecho  = i + 1 <= active;
    const actual = i + 1 === active;
    return `<td width="33%" valign="top" style="padding:0 3px;">
      <div style="height:6px;line-height:6px;font-size:0;border-radius:3px;background:${hecho ? BLUE : LINEA};">&nbsp;</div>
      <p style="margin:8px 0 0;font-size:13px;line-height:1.3;text-align:center;color:${actual ? DARK : SUAVE};font-weight:${actual ? "600" : "400"};">${label}</p>
    </td>`;
  }).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;"><tr>${celdas}</tr></table>`;
}

/** Avisos para el equipo (pago nuevo, mensaje de contacto): mismo diseño,
 *  con los datos en renglones y un botón al panel. Escapa todo lo que recibe. */
export function avisoInterno({ titulo, destacado, filas, mensaje, boton }: {
  titulo: string;
  destacado?: string;
  filas: [string, string | null | undefined][];
  mensaje?: string;
  boton: { href: string; label: string };
}): string {
  const datos = filas.filter(([, v]) => v).map(([k, v]) => `
    <tr>
      <td valign="top" style="padding:6px 16px 6px 0;font-size:14px;line-height:1.5;color:${SUAVE};white-space:nowrap;">${esc(k)}</td>
      <td style="padding:6px 0;font-size:15px;line-height:1.45;color:${DARK};">${esc(v!)}</td>
    </tr>`).join("");
  return renderEmailShell({
    heading: esc(titulo),
    intro: destacado ? `<strong style="font-size:20px;color:${DARK};">${esc(destacado)}</strong>` : undefined,
    contentHtml:
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">${datos}</table>` +
      (mensaje ? `<p style="margin:16px 0 0;padding-top:16px;border-top:1px solid ${LINEA};font-size:15px;line-height:1.6;color:${DARK};white-space:pre-wrap;">${esc(mensaje)}</p>` : "") +
      emailButton(boton.href, boton.label),
  });
}
