// High-level builders + senders for the customer email sequence. Each email
// has a pure `build*` function (returns { subject, html }) so it can be unit
// tested / previewed, plus a thin `enviar*` wrapper that dispatches via Resend
// (lib/email). The senders are safe to call fire-and-forget — they never throw.
//
// Sequence:
//   1. recordatorio de pago   — manual, from admin, while estado = pendiente
//   2. pedido confirmado      — auto, dLocal webhook on PAID
//   3. en camino              — auto, admin marks estado = enviado
//   4. feedback               — auto, admin marks estado = entregado
//   5. factura                — manual, from admin, on demand (not tied to estado)
import type { Moneda } from "@/lib/mercado";
import { isLocale, type Locale } from "@/lib/i18n";
import { nombreProducto } from "@/lib/i18n/compra";
import { sendEmail, type EmailAttachment } from "@/lib/email";
import { getSiteConfig } from "@/lib/site-config";
import {
  renderEmailShell,
  summaryCard,
  emailButton,
  enlace,
  esc,
  nota,
  nroPedido,
  piePedido,
  timeline,
  fmtMonto,
  type EmailItemSummary,
} from "@/lib/emails/template";

export function productoLabel(producto: string, idioma: Locale = "es"): string {
  return nombreProducto(producto, idioma);
}

/** Idioma de un pedido: el que el checkout guardó en personalizacion.idioma
 *  de sus ítems (español si no hay, como los pedidos de antes). */
export function idiomaDePedido(items: { personalizacion?: unknown }[]): Locale {
  for (const it of items) {
    const v = (it.personalizacion as { idioma?: unknown } | null | undefined)?.idioma;
    if (isLocale(v)) return v;
  }
  return "es";
}

// Business contact + feedback destination. Filled via env (see .env.local);
// degrade gracefully when not yet configured.
const WHATSAPP     = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");
const FEEDBACK_URL = process.env.FEEDBACK_FORM_URL ?? "";
// Con www: el apex redirige 307 hacia www, y estos links los abre gente con un
// pedido pendiente desde el celular. El redirect obliga a DNS, TCP y TLS nuevos
// contra otro hostname — medido, ~0,8 s antes de ver nada.
const SITE         = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.minirutina.com").replace(/\/$/, "");

// Logo for the email header — same one the website navbar/footer uses.
// Cached per process so we don't refetch site_config on every email.
let logoCache: string | null | undefined;
async function getLogoUrl(): Promise<string | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    logoCache = (await getSiteConfig()).logo_url ?? null;
  } catch {
    logoCache = null;
  }
  return logoCache;
}

/** "Hola Ana, " — o nada, si no sabemos el nombre: la frase sigue sola. */
function saludo(nombreCliente: string | null | undefined, idioma: Locale, frase: string): string {
  const nombre = nombreCliente?.trim().split(/\s+/)[0];
  if (!nombre) return frase.charAt(0).toUpperCase() + frase.slice(1);
  return `${{ es: "Hola", en: "Hi", pt: "Olá" }[idioma]} ${esc(nombre)}, ${frase}`;
}

/** Los tableros del pedido en una frase: uno se nombra, varios se cuentan. */
function deQuien(items: EmailItemSummary[]): string | null {
  const nombres = Array.from(new Set(items.map((it) => it.nombreNino.trim()).filter(Boolean)));
  return items.length === 1 && nombres.length === 1 ? nombres[0] : null;
}

export interface BuiltEmail { subject: string; html: string }

interface BaseArgs {
  nombreCliente?: string | null;
  pedidoId:       string;
  logoUrl?:       string | null;
  idioma?:        Locale;
}
// `moneda`: la del pedido (Gs. si no se pasa). `precioPyg` de cada ítem,
// `total`, `envio` y `descuento` vienen en esa moneda.
interface CartArgs extends BaseArgs {
  items: EmailItemSummary[]; total: number; moneda?: Moneda; envio?: number; descuento?: number;
}
// `nombreNino` solo si el pedido es de un único tablero.
interface ShipArgs extends BaseArgs { nombreNino?: string | null }
// `esRetiro`: el cliente pasa a buscar. La dirección no va nunca en el email
// (es la casa del equipo): se coordina por WhatsApp.
interface EnCaminoArgs extends ShipArgs { esRetiro?: boolean }

function detalle({ items, total, moneda, idioma = "es", envio, descuento }: CartArgs): string {
  return summaryCard(items, total, moneda, idioma, { envio, descuento });
}

// ─── Textos ────────────────────────────────────────────────────────────────
const PASOS: Record<Locale, { envio: string[]; retiro: string[]; neutro: string[] }> = {
  es: { envio: ["En preparación", "En camino", "Entregado"], retiro: ["En preparación", "Listo para retirar", "Entregado"], neutro: ["En preparación", "Listo", "Entregado"] },
  en: { envio: ["In production", "On its way", "Delivered"], retiro: ["In production", "Ready for pickup", "Delivered"], neutro: ["In production", "Ready", "Delivered"] },
  pt: { envio: ["Em produção", "A caminho", "Entregue"], retiro: ["Em produção", "Pronto para retirar", "Entregue"], neutro: ["Em produção", "Pronto", "Entregue"] },
};

const RECORDATORIO: Record<Locale, {
  asunto: (n: string | null) => string; pre: string; heading: string; intro: (n: string | null) => string;
  boton: string; transferencia: string; transferenciaLink: string; waMensaje: (nro: string) => string;
}> = {
  es: {
    asunto: (n) => n ? `El tablero de ${n} está a un paso` : "Tu pedido está a un paso",
    pre: "Guardamos todo tal como lo armaste.",
    heading: "Falta solo el pago",
    intro: (n) => `guardamos ${n ? `el tablero de ${n}` : "tu pedido"} tal como lo armaste. Apenas se confirme el pago, empezamos a prepararlo.`,
    boton: "Completar el pago",
    transferencia: "¿Preferís transferencia?", transferenciaLink: "Te pasamos los datos por WhatsApp",
    waMensaje: (nro) => `Hola Minirutina, quiero pagar por transferencia el pedido ${nro}`,
  },
  en: {
    asunto: (n) => n ? `${n}'s chart is one step away` : "Your order is one step away",
    pre: "We saved everything just as you made it.",
    heading: "Only the payment is left",
    intro: (n) => `we saved ${n ? `${n}'s chart` : "your order"} just as you made it. As soon as the payment is confirmed, we'll start preparing it.`,
    boton: "Complete payment",
    transferencia: "Need another way to pay?", transferenciaLink: "Message us on WhatsApp",
    waMensaje: (nro) => `Hi Minirutina, I need help paying for order ${nro}`,
  },
  pt: {
    asunto: (n) => n ? `O quadro de ${n} está a um passo` : "Seu pedido está a um passo",
    pre: "Guardamos tudo do jeito que você montou.",
    heading: "Só falta o pagamento",
    intro: (n) => `guardamos ${n ? `o quadro de ${n}` : "seu pedido"} do jeito que você montou. Assim que o pagamento for confirmado, começamos a preparar.`,
    boton: "Concluir pagamento",
    transferencia: "Precisa de outra forma de pagar?", transferenciaLink: "Fale com a gente no WhatsApp",
    waMensaje: (nro) => `Olá, Minirutina! Preciso de ajuda para pagar o pedido ${nro}`,
  },
};

const CONFIRMADO: Record<Locale, {
  asunto: (nro: string) => string; asuntoArchivo: (n: string | null) => string;
  pago: (monto: string) => string; sinPago: string;
  heading: string; headingArchivo: string;
  impreso: (n: string | null) => string; plazo: string;
  adjunto: string; botones: string; preparando: string;
  adjuntoMixto: string; botonesMixto: string;
  descargar: (nino: string) => string;
}> = {
  es: {
    asunto: (nro) => `Tu pedido está confirmado (${nro})`,
    asuntoArchivo: (n) => n ? `El tablero de ${n} está listo para imprimir` : "Tus tableros están listos para imprimir",
    pago: (m) => `recibimos tu pago de ${m}.`, sinPago: "tu pedido está confirmado.",
    heading: "Tu pedido está confirmado", headingArchivo: "Listo para imprimir",
    impreso: (n) => `Ya estamos preparando ${n ? `el tablero de ${n}` : "tus tableros"}.`,
    plazo: "Está listo en 48 horas hábiles. Te avisamos por email.",
    adjunto: "Tu archivo va adjunto en este correo.",
    botones: "Descargá tu archivo e imprimilo en casa o donde prefieras.",
    preparando: "Estamos terminando tu archivo y te lo mandamos por email.",
    adjuntoMixto: "El tablero digital va adjunto en este correo.",
    botonesMixto: "El tablero digital ya se puede descargar.",
    descargar: (n) => `Descargar el tablero de ${n}`,
  },
  en: {
    asunto: (nro) => `Your order is confirmed (${nro})`,
    asuntoArchivo: (n) => n ? `${n}'s chart is ready to print` : "Your charts are ready to print",
    pago: (m) => `we received your payment of ${m}.`, sinPago: "your order is confirmed.",
    heading: "Your order is confirmed", headingArchivo: "Ready to print",
    impreso: (n) => `We're already preparing ${n ? `${n}'s chart` : "your charts"}.`,
    plazo: "It will be ready within 48 business hours. We'll email you.",
    adjunto: "Your file is attached to this email.",
    botones: "Download your file and print it at home or wherever you like.",
    preparando: "We're finishing your file and will email it to you.",
    adjuntoMixto: "The digital chart is attached to this email.",
    botonesMixto: "The digital chart is ready to download.",
    descargar: (n) => `Download ${n}'s chart`,
  },
  pt: {
    asunto: (nro) => `Seu pedido está confirmado (${nro})`,
    asuntoArchivo: (n) => n ? `O quadro de ${n} está pronto para imprimir` : "Seus quadros estão prontos para imprimir",
    pago: (m) => `recebemos seu pagamento de ${m}.`, sinPago: "seu pedido está confirmado.",
    heading: "Seu pedido está confirmado", headingArchivo: "Pronto para imprimir",
    impreso: (n) => `Já estamos preparando ${n ? `o quadro de ${n}` : "seus quadros"}.`,
    plazo: "Fica pronto em 48 horas úteis. Avisamos por e-mail.",
    adjunto: "Seu arquivo está anexado a este e-mail.",
    botones: "Baixe seu arquivo e imprima em casa ou onde preferir.",
    preparando: "Estamos finalizando seu arquivo e vamos enviá-lo por e-mail.",
    adjuntoMixto: "O quadro digital está anexado a este e-mail.",
    botonesMixto: "O quadro digital já pode ser baixado.",
    descargar: (n) => `Baixar o quadro de ${n}`,
  },
};

const CAMINO: Record<Locale, {
  quien: (n: string | null) => string;
  asunto: (q: string) => string; heading: string; intro: (q: string) => string;
  asuntoRetiro: (q: string) => string; headingRetiro: string; introRetiro: (q: string) => string;
}> = {
  es: {
    quien: (n) => n ? `el tablero de ${n}` : "tu pedido",
    asunto: (q) => `${q} va en camino`, heading: "Va en camino",
    intro: (q) => `${q} ya salió hacia tu dirección. Si hace falta coordinar la entrega, te escribimos por WhatsApp.`,
    asuntoRetiro: (q) => `${q} está listo para retirar`, headingRetiro: "Listo para retirar",
    introRetiro: (q) => `${q} ya está listo. Te escribimos por WhatsApp para coordinar el día y el lugar.`,
  },
  en: {
    quien: (n) => n ? `${n}'s chart` : "your order",
    asunto: (q) => `${q} is on its way`, heading: "On its way",
    intro: (q) => `${q} is on its way to your address. If we need to arrange the delivery, we'll message you on WhatsApp.`,
    asuntoRetiro: (q) => `${q} is ready for pickup`, headingRetiro: "Ready for pickup",
    introRetiro: (q) => `${q} is ready. We'll message you on WhatsApp to arrange the day and place.`,
  },
  pt: {
    quien: (n) => n ? `o quadro de ${n}` : "seu pedido",
    asunto: (q) => `${q} está a caminho`, heading: "Está a caminho",
    intro: (q) => `${q} já saiu para o seu endereço. Se for preciso combinar a entrega, falamos com você no WhatsApp.`,
    asuntoRetiro: (q) => `${q} está pronto para retirar`, headingRetiro: "Pronto para retirar",
    introRetiro: (q) => `${q} está pronto. Falamos com você no WhatsApp para combinar o dia e o lugar.`,
  },
};

const FEEDBACK: Record<Locale, {
  asunto: (n: string | null) => string; pre: string; heading: string; intro: (n: string | null) => string; boton: string;
}> = {
  es: {
    asunto: (n) => n ? `¿Qué le pareció el tablero a ${n}?` : "¿Qué les pareció el tablero?",
    pre: "Contanos en menos de un minuto.", heading: "¿Qué les pareció?",
    intro: (n) => `${n ? `${n} ya tiene su tablero` : "tu pedido ya está en casa"}. Contanos qué les gustó y qué podemos mejorar: lleva menos de un minuto.`,
    boton: "Contar cómo nos fue",
  },
  en: {
    asunto: (n) => n ? `Does ${n} like the new chart?` : "How do you like the chart?",
    pre: "Tell us in under a minute.", heading: "How do you like it?",
    intro: (n) => `${n ? `${n}'s chart has arrived` : "your order has arrived"}. Tell us what you liked and what we can improve: it takes under a minute.`,
    boton: "Tell us how it went",
  },
  pt: {
    asunto: (n) => n ? `${n} gostou do quadro?` : "O que acharam do quadro?",
    pre: "Conte em menos de um minuto.", heading: "O que acharam?",
    intro: (n) => `${n ? `o quadro de ${n} já chegou` : "seu pedido já chegou"}. Conte o que vocês gostaram e o que podemos melhorar: leva menos de um minuto.`,
    boton: "Contar como foi",
  },
};

const FACTURA: Record<Locale, { asunto: (nro: string) => string; pre: string; heading: string; intro: string; boton: string }> = {
  es: { asunto: (nro) => `Tu factura del pedido ${nro}`, pre: "Ya podés verla y descargarla.", heading: "Tu factura está lista", intro: "acá está la factura de tu pedido, para ver o descargar.", boton: "Ver la factura" },
  en: { asunto: (nro) => `Your invoice for order ${nro}`, pre: "You can view and download it now.", heading: "Your invoice is ready", intro: "here is the invoice for your order, to view or download.", boton: "View invoice" },
  pt: { asunto: (nro) => `Sua nota fiscal do pedido ${nro}`, pre: "Você já pode ver e baixar.", heading: "Sua nota fiscal está pronta", intro: "aqui está a nota fiscal do seu pedido, para ver ou baixar.", boton: "Ver a nota fiscal" },
};

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const escOpc = (n: string | null | undefined) => (n?.trim() ? esc(n.trim()) : null);

// ─── 1. Recordatorio de pago ───────────────────────────────────────────────
export function buildRecordatorioPago(args: CartArgs): BuiltEmail {
  const { nombreCliente, pedidoId, items, logoUrl, idioma = "es" } = args;
  const t = RECORDATORIO[idioma];
  const nino = deQuien(items);
  const transferencia = WHATSAPP
    ? nota(`${t.transferencia} ${enlace(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.waMensaje(nroPedido(pedidoId)))}`, t.transferenciaLink)}`)
    : "";
  const html = renderEmailShell({
    logoUrl, idioma, dibujo: "sol",
    preheader: t.pre,
    heading:   t.heading,
    intro:     saludo(nombreCliente, idioma, t.intro(escOpc(nino))),
    contentHtml: emailButton(`${SITE}/pagar/${pedidoId}`, t.boton) + transferencia + detalle(args),
    pie: piePedido(pedidoId, WHATSAPP, idioma),
  });
  return { subject: t.asunto(nino), html };
}

// ─── 2. Pedido confirmado ──────────────────────────────────────────────────
// El archivo digital llega de dos formas:
//   • conAdjuntos     → el PDF va adjunto en este mismo email (pago con dLocal)
//   • downloadButtons → un botón por archivo (cupón del 100 %: no se genera
//                       nada pesado durante el checkout)
export interface ConfirmadoOpts {
  conAdjuntos?:     boolean;
  downloadButtons?: { label: string; href: string }[];
}

/** Texto del botón de descarga (flujo cupón 100 %). */
export function labelDescarga(nombreNino: string, idioma: Locale = "es"): string {
  return CONFIRMADO[idioma].descargar(nombreNino);
}

export function buildPedidoConfirmado(args: CartArgs, opts: ConfirmadoOpts = {}): BuiltEmail {
  const { nombreCliente, pedidoId, items, total, logoUrl, moneda, idioma = "es" } = args;
  const t = CONFIRMADO[idioma];
  const { conAdjuntos = false, downloadButtons = [] } = opts;
  const hayBotones  = downloadButtons.length > 0;
  const impresos    = items.filter((it) => it.tipoEntrega === "fisico");
  const soloDigital = items.length > 0 && impresos.length === 0;
  const hayArchivo  = hayBotones || conAdjuntos;
  const nino        = deQuien(items);

  const pago = total > 0 ? t.pago(fmtMonto(total, moneda).replace(/ /g, "&nbsp;")) : t.sinPago;
  const sigue = soloDigital
    ? (hayBotones ? t.botones : conAdjuntos ? t.adjunto : t.preparando)
    : t.impreso(escOpc(deQuien(impresos)));

  // Con impresos: el recorrido y el plazo. Si además hay un digital, una línea.
  const recorrido = soloDigital ? "" :
    timeline(1, PASOS[idioma].neutro) + nota(t.plazo) +
    (hayArchivo && impresos.length < items.length ? nota(hayBotones ? t.botonesMixto : t.adjuntoMixto) : "");
  const botones = downloadButtons.map((b, i) => emailButton(b.href, esc(b.label), i > 0)).join("");

  const archivoListo = soloDigital && hayArchivo;
  const html = renderEmailShell({
    logoUrl, idioma, dibujo: "estrella",
    preheader: sigue,
    heading:   archivoListo ? t.headingArchivo : t.heading,
    intro:     saludo(nombreCliente, idioma, `${pago} ${sigue}`),
    contentHtml: recorrido + botones + detalle(args),
    pie: piePedido(pedidoId, WHATSAPP, idioma),
  });
  return { subject: archivoListo ? t.asuntoArchivo(nino) : t.asunto(nroPedido(pedidoId)), html };
}

// ─── 3. En camino / listo para retirar ─────────────────────────────────────
export function buildEnCamino({ nombreCliente, pedidoId, nombreNino, logoUrl, esRetiro, idioma = "es" }: EnCaminoArgs): BuiltEmail {
  const t = CAMINO[idioma];
  const quien = t.quien(escOpc(nombreNino));
  const html = renderEmailShell({
    logoUrl, idioma, dibujo: esRetiro ? "mochila" : "casa",
    preheader:   mayus(esRetiro ? t.introRetiro(quien) : t.intro(quien)),
    heading:     esRetiro ? t.headingRetiro : t.heading,
    intro:       saludo(nombreCliente, idioma, esRetiro ? t.introRetiro(quien) : t.intro(quien)),
    contentHtml: timeline(2, esRetiro ? PASOS[idioma].retiro : PASOS[idioma].envio),
    pie: piePedido(pedidoId, WHATSAPP, idioma),
  });
  const asunto = t.quien(nombreNino?.trim() || null);
  return { subject: mayus(esRetiro ? t.asuntoRetiro(asunto) : t.asunto(asunto)), html };
}

// ─── 4. Feedback ───────────────────────────────────────────────────────────
export function buildFeedback({ nombreCliente, pedidoId, nombreNino, logoUrl, idioma = "es" }: ShipArgs): BuiltEmail {
  // El número corto va en el campo oculto "pedido" del formulario, para saber
  // de qué pedido es cada respuesta. Sin formulario configurado: /contacto.
  const destino = FEEDBACK_URL
    ? `${FEEDBACK_URL}${FEEDBACK_URL.includes("?") ? "&" : "?"}pedido=${nroPedido(pedidoId)}`
    : `${SITE}/contacto`;
  const t = FEEDBACK[idioma];
  const html = renderEmailShell({
    logoUrl, idioma, dibujo: "corazon",
    preheader:   t.pre,
    heading:     t.heading,
    intro:       saludo(nombreCliente, idioma, t.intro(escOpc(nombreNino))),
    contentHtml: emailButton(destino, t.boton),
    pie: piePedido(pedidoId, WHATSAPP, idioma),
  });
  return { subject: t.asunto(nombreNino?.trim() || null), html };
}

// ─── 5. Factura ─────────────────────────────────────────────────────────────
// Manual, desde el admin, cuando el equipo sube la factura. `facturaUrl` es
// un link firmado que se genera al enviar (ver actions.ts).
interface FacturaArgs extends BaseArgs { facturaUrl: string }
export function buildFactura({ nombreCliente, pedidoId, facturaUrl, logoUrl, idioma = "es" }: FacturaArgs): BuiltEmail {
  const t = FACTURA[idioma];
  const html = renderEmailShell({
    logoUrl, idioma,
    preheader:   t.pre,
    heading:     t.heading,
    intro:       saludo(nombreCliente, idioma, t.intro),
    contentHtml: emailButton(facturaUrl, t.boton),
    pie: piePedido(pedidoId, WHATSAPP, idioma),
  });
  return { subject: t.asunto(nroPedido(pedidoId)), html };
}

// ─── Senders (fetch logo, then dispatch) ─────────────────────────────────────
export async function enviarRecordatorioPago(args: CartArgs & { to: string }) {
  const { subject, html } = buildRecordatorioPago({ ...args, logoUrl: await getLogoUrl() });
  return sendEmail({ to: args.to, subject, html });
}
export async function enviarPedidoConfirmado(
  args: CartArgs & {
    to: string;
    attachments?:    EmailAttachment[];
    downloadButtons?: { label: string; href: string }[];
  },
) {
  const attachments = args.attachments ?? [];
  const { subject, html } = buildPedidoConfirmado(
    { ...args, logoUrl: await getLogoUrl() },
    { conAdjuntos: attachments.length > 0, downloadButtons: args.downloadButtons },
  );
  return sendEmail({ to: args.to, subject, html, attachments });
}
export async function enviarEnCamino(args: EnCaminoArgs & { to: string }) {
  const { subject, html } = buildEnCamino({ ...args, logoUrl: await getLogoUrl() });
  return sendEmail({ to: args.to, subject, html });
}
export async function enviarFeedback(args: ShipArgs & { to: string }) {
  const { subject, html } = buildFeedback({ ...args, logoUrl: await getLogoUrl() });
  return sendEmail({ to: args.to, subject, html });
}
export async function enviarFactura(args: FacturaArgs & { to: string }) {
  const { subject, html } = buildFactura({ ...args, logoUrl: await getLogoUrl() });
  return sendEmail({ to: args.to, subject, html });
}
