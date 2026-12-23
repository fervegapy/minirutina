"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Package,
  Truck,
  FileDown,
  CreditCard,
  ExternalLink,
  FileText,
  Send,
  Receipt,
} from "lucide-react";
import type { Pedido, EstadoPedido } from "@/types/pedido";
import {
  ESTADOS,
  labelDeEstado,
  siguienteEstado,
} from "@/lib/estado-pedido";
import {
  extraerEmail,
  extraerWhatsapp,
  waMeUrl,
} from "@/lib/contacto";
import { plantillaWhatsappCliente } from "@/lib/wa-templates";
import { COURIERS, courierPorId, type CourierId } from "@/lib/courier";
import {
  cambiarEstadoPedido,
  enviarRecordatorioPagoManual,
  reenviarConfirmacionPago,
  obtenerUrlFacturaActual,
} from "@/app/admin/(dashboard)/pedidos/[id]/actions";
import FacturaModal from "@/components/admin/FacturaModal";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ACCESORIOS, leerPersonaje, textoPersonaje } from "@/lib/personaje";

// react-pdf needs DOM APIs — client-only.
const PdfPagesPreview = dynamic(
  () => import("@/components/customizer/PdfPagesPreview"),
  { ssr: false },
);

const BADGE_CLS: Record<EstadoPedido, string> = {
  pendiente:     "bg-amber-100 text-amber-800 border border-amber-200",
  pagado:        "bg-sky-100 text-sky-800 border border-sky-200",
  en_produccion: "bg-violet-100 text-violet-800 border border-violet-200",
  enviado:       "bg-indigo-100 text-indigo-800 border border-indigo-200",
  entregado:     "bg-emerald-100 text-emerald-800 border border-emerald-200",
};

const PRODUCTO_LABEL: Record<string, string> = {
  rutinas: "Tablero de Rutinas",
  recompensas: "Tablero de Recompensas",
  semana: "Tablero Semanal",
};

const formatoFecha = (iso: string) =>
  new Date(iso).toLocaleString("es-PY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function PedidoDetail({
  pedido,
  items = [],
}: {
  pedido: Pedido;
  items?: import("@/types/pedido").PedidoItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [imprentaUrl, setImprentaUrl] = useState<string | null>(null);
  const [imprentaLoading, setImprentaLoading] = useState(false);
  const [facturaModalOpen, setFacturaModalOpen] = useState(false);
  const [verFacturaMsg, setVerFacturaMsg] = useState<string | null>(null);

  // Per-item download loading state — keyed by `${itemId}:${mode}` so it
  // scales to any number of cart items (2, 8, whatever) without special-casing.
  const [itemDownloading, setItemDownloading] = useState<Record<string, boolean>>({});

  const email      = useMemo(() => extraerEmail(pedido.contacto), [pedido.contacto]);
  const whatsapp   = useMemo(() => extraerWhatsapp(pedido.contacto), [pedido.contacto]);
  const proximo    = useMemo(() => siguienteEstado(pedido.estado), [pedido.estado]);
  const mensajeWa  = useMemo(
    () => plantillaWhatsappCliente(pedido, pedido.estado),
    [pedido],
  );
  const waLink     = useMemo(() => waMeUrl(whatsapp, mensajeWa), [whatsapp, mensajeWa]);

  // Mensaje para la imprenta (Raff)
  const mensajeImprenta = useMemo(() => {
    return (
`Hola Raff, te paso el archivo para imprimir:

Pedido: ${pedido.id.slice(0, 8)}
Niño/a: ${pedido.nombre_nino}
Producto: ${PRODUCTO_LABEL[pedido.producto] ?? pedido.producto}
Cantidad: 1

El PDF tiene todas las hojas: tableros + fichas para recortar.
¡Gracias!`
    );
  }, [pedido]);

  // Estado del selector de courier
  const [courierId, setCourierId] = useState<CourierId>("wallymotos");
  const mensajeCourier = useMemo(() => {
    return (
`Hola, necesito un envío:

Recoger en: Villamorra (Asunción)
Entregar a: ${pedido.nombre_nino}
Dirección: ${pedido.direccion ?? "—"}
Contacto destinatario: ${whatsapp ?? "—"}

Pedido ID: ${pedido.id.slice(0, 8)}
¡Gracias!`
    );
  }, [pedido, whatsapp]);
  const courierWaLink = useMemo(() => {
    const c = courierPorId(courierId);
    return waMeUrl(c?.phone ?? null, mensajeCourier);
  }, [courierId, mensajeCourier]);

  const cargarPdfCliente = async () => {
    if (pdfUrl || pdfLoading) return;
    setPdfLoading(true);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pedidoId: pedido.id }),
      });
      if (!res.ok) throw new Error("No se pudo generar el PDF");
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/pdf")) {
        const blob = await res.blob();
        setPdfUrl(URL.createObjectURL(blob));
      } else {
        const json = await res.json();
        setPdfUrl(json.url);
      }
    } finally {
      setPdfLoading(false);
    }
  };

  const cargarPdfImprenta = async (): Promise<string | null> => {
    if (imprentaUrl) return imprentaUrl;
    setImprentaLoading(true);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pedidoId: pedido.id, mode: "imprenta" }),
      });
      if (!res.ok) throw new Error("No se pudo generar el PDF de imprenta");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setImprentaUrl(url);
      return url;
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error generando PDF de imprenta");
      return null;
    } finally {
      setImprentaLoading(false);
    }
  };

  const descargarImprenta = async () => {
    const url = await cargarPdfImprenta();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `imprenta-${pedido.nombre_nino}-${pedido.id.slice(0, 8)}.pdf`;
    a.click();
  };

  const descargarCliente = async () => {
    if (!pdfUrl) {
      await cargarPdfCliente();
      return; // user can click again once preview is ready
    }
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = `tablero-${pedido.nombre_nino}-${pedido.id.slice(0, 8)}.pdf`;
    a.click();
  };

  // Per-item PDF download — uses the multi-item /api/generate-pdf path.
  // Works for any number of cart items; each button generates + downloads
  // only its own item's file (server reads pedido_items by id).
  const descargarItem = async (
    item: import("@/types/pedido").PedidoItem,
    mode: "cliente" | "imprenta",
  ) => {
    const key = `${item.id}:${mode}`;
    setItemDownloading((s) => ({ ...s, [key]: true }));
    try {
      const res = await fetch("/api/generate-pdf", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ pedidoItemId: item.id, mode }),
      });
      if (!res.ok) {
        alert("No se pudo generar el PDF de este item.");
        return;
      }
      const ct = res.headers.get("content-type") ?? "";
      let blobUrl: string;
      if (ct.includes("application/pdf")) {
        const blob = await res.blob();
        blobUrl = URL.createObjectURL(blob);
      } else {
        const { url } = await res.json();
        blobUrl = url;
      }
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${mode === "imprenta" ? "imprenta" : "tablero"}-${item.nombre_nino}-${item.id.slice(0, 8)}.pdf`;
      a.click();
    } catch (e) {
      console.error(e);
      alert("No se pudo descargar el PDF.");
    } finally {
      setItemDownloading((s) => ({ ...s, [key]: false }));
    }
  };

  const avanzarEstado = () => {
    if (!proximo) return;
    startTransition(async () => {
      const r = await cambiarEstadoPedido(pedido.id, proximo);
      if (r.ok) router.refresh();
      else alert(r.error ?? "Error al cambiar estado");
    });
  };

  // Manual "recordatorio de pago" email — only relevant while pending.
  const [enviandoRecord, setEnviandoRecord] = useState(false);
  const [recordatorioMsg, setRecordatorioMsg] = useState<string | null>(null);
  const enviarRecordatorio = async () => {
    setEnviandoRecord(true);
    setRecordatorioMsg(null);
    const r = await enviarRecordatorioPagoManual(pedido.id);
    setEnviandoRecord(false);
    setRecordatorioMsg(r.ok ? "✓ Recordatorio enviado" : (r.error ?? "Error al enviar"));
  };

  // Reenviar email de confirmación + regenerar el PDF digital. Sirve para
  // recuperar pedidos donde el email automático del webhook no llegó.
  const [reenviandoConf, setReenviandoConf] = useState(false);
  const [confMsg, setConfMsg] = useState<string | null>(null);
  const reenviarConfirmacion = async () => {
    setReenviandoConf(true);
    setConfMsg(null);
    const r = await reenviarConfirmacionPago(pedido.id);
    setReenviandoConf(false);
    if (r.ok) {
      setConfMsg(r.sinAdjuntos
        ? "✓ Email enviado (sin PDF adjunto — ningún item digital)"
        : "✓ Confirmación + PDF enviados");
    } else {
      setConfMsg(r.error ?? "Error al reenviar");
    }
  };

  // "Ver factura actual" — generates a fresh short-lived signed URL and
  // opens it, rather than storing a URL that could've expired.
  const verFacturaActual = async () => {
    setVerFacturaMsg(null);
    const r = await obtenerUrlFacturaActual(pedido.id);
    if (r.ok && r.url) {
      window.open(r.url, "_blank", "noopener,noreferrer");
    } else {
      setVerFacturaMsg(r.error ?? "No se pudo abrir la factura.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            {pedido.nombre_nino ?? "Sin nombre"}
          </h1>
          <p className="text-sm text-zinc-500 mt-1 flex items-center gap-2">
            <span className="font-mono text-xs text-zinc-400">
              {pedido.id.slice(0, 8)}…
            </span>
            <span>·</span>
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatoFecha(pedido.created_at)}</span>
          </p>
        </div>
        <Badge className={`${BADGE_CLS[pedido.estado]} text-xs h-6 px-2.5`}>
          {labelDeEstado(pedido.estado)}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Columna izquierda: data del pedido */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items del pedido (carrito multi-item). Cada item genera su propio
              PDF de forma independiente — esta sección es la única fuente de
              verdad para descargar archivos cuando el pedido tiene 2+ productos
              (ver nota junto a la sección "Personalización" más abajo). */}
          {items.length > 0 && (
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">
                  Items del pedido · {items.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((it, i) => (
                  <div
                    key={it.id}
                    className={`${i > 0 ? "pt-4 border-t border-zinc-100" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-zinc-900 text-sm">
                          {PRODUCTO_LABEL[it.producto] ?? it.producto}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Para <strong className="text-zinc-700">{it.nombre_nino}</strong>
                          {" · "}
                          <span className={it.tipo_entrega === "digital" ? "text-sky-600" : "text-zinc-600"}>
                            {it.tipo_entrega === "digital" ? "📲 Digital" : "📦 Impreso"}
                          </span>
                        </p>
                        {/* Pelo, ropa y accesorios elegidos (set nuevo de ilustraciones). */}
                        {(it.personalizacion as { personaje?: unknown } | null)?.personaje ? (() => {
                          const pj = leerPersonaje((it.personalizacion as { personaje?: unknown }).personaje);
                          // Silla de ruedas y yeso cambian la pose: hasta tener esas ilustraciones, se confirman a mano.
                          const aConfirmar = ACCESORIOS.filter((a) => a.tipo === "variante" && pj.accesorios.includes(a.id));
                          return (
                            <>
                              <p className="text-xs text-zinc-500 mt-0.5">Personaje: {textoPersonaje(pj).toLowerCase()}</p>
                              {aConfirmar.length > 0 && (
                                <p className="text-xs font-semibold text-amber-700 mt-0.5">
                                  ⚠️ Confirmar por WhatsApp los dibujos con {aConfirmar.map((a) => a.label.toLowerCase()).join(" y ")}
                                </p>
                              )}
                            </>
                          );
                        })() : null}
                      </div>
                      <span className="shrink-0 text-sm font-bold text-zinc-900 tabular-nums">
                        Gs. {it.precio_pyg.toLocaleString("es-PY")}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={itemDownloading[`${it.id}:cliente`]}
                        onClick={() => descargarItem(it, "cliente")}
                        className="h-8 text-xs border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        {itemDownloading[`${it.id}:cliente`] ? "Generando…" : "PDF cliente"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={itemDownloading[`${it.id}:imprenta`]}
                        onClick={() => descargarItem(it, "imprenta")}
                        className="h-8 text-xs border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        {itemDownloading[`${it.id}:imprenta`] ? "Generando…" : "PDF imprenta"}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Resumen */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {items.length === 0 && (
                <>
                  <Row icon={<Package className="w-4 h-4 text-zinc-400" />}
                       label="Producto"
                       value={PRODUCTO_LABEL[pedido.producto] ?? pedido.producto} />
                  <Row icon={<Truck className="w-4 h-4 text-zinc-400" />}
                       label="Tipo de entrega"
                       value={pedido.tipo_entrega === "fisico" ? "Físico" : "Digital"} />
                </>
              )}
              {pedido.direccion && (
                <Row icon={<MapPin className="w-4 h-4 text-zinc-400" />}
                     label="Dirección"
                     value={pedido.direccion} />
              )}
            </CardContent>
          </Card>

          {/* Contacto */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Contacto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {email && (
                <Row icon={<Mail className="w-4 h-4 text-zinc-400" />}
                     label="Email"
                     value={<a href={`mailto:${email}`} className="text-zinc-900 hover:underline">{email}</a>} />
              )}
              {whatsapp && (
                <Row icon={<Phone className="w-4 h-4 text-zinc-400" />}
                     label="WhatsApp"
                     value={whatsapp} />
              )}
              {!email && !whatsapp && (
                <p className="text-zinc-500 text-sm">
                  {pedido.contacto || "Sin datos de contacto."}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Facturación — solo si el cliente pidió factura */}
          {(pedido.ruc || pedido.razon_social) && (
            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-zinc-500" />
                    Datos de facturación
                  </CardTitle>
                  <Badge className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] h-5 px-2">
                    Pidió factura
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {pedido.ruc && (
                  <Row
                    icon={<FileText className="w-4 h-4 text-zinc-400" />}
                    label="RUC"
                    value={
                      <span className="font-mono text-zinc-900">{pedido.ruc}</span>
                    }
                  />
                )}
                {pedido.razon_social && (
                  <Row
                    icon={<FileText className="w-4 h-4 text-zinc-400" />}
                    label="Razón social"
                    value={pedido.razon_social}
                  />
                )}

                <div className="pt-2 border-t border-zinc-100 space-y-1.5">
                  <Button
                    variant="outline"
                    onClick={() => setFacturaModalOpen(true)}
                    className="w-full text-sm h-9 justify-start font-medium border-zinc-200 text-zinc-900 hover:bg-zinc-50"
                  >
                    <Receipt className="w-4 h-4 mr-2 text-zinc-700" />
                    {pedido.factura_path ? "Reenviar factura" : "Enviar factura"}
                  </Button>
                  {pedido.factura_enviada_at && (
                    <button
                      type="button"
                      onClick={verFacturaActual}
                      className="text-[11px] text-zinc-500 hover:text-zinc-900 underline underline-offset-2"
                    >
                      Enviada el {formatoFecha(pedido.factura_enviada_at)} · Ver factura actual
                    </button>
                  )}
                  {verFacturaMsg && (
                    <p className="text-[11px] text-red-600">{verFacturaMsg}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {facturaModalOpen && (
            <FacturaModal
              pedidoId={pedido.id}
              email={email}
              onClose={() => setFacturaModalOpen(false)}
              onSent={() => {
                setFacturaModalOpen(false);
                router.refresh();
              }}
            />
          )}

          {/* Pago — dLocal o Stripe (legacy) */}
          {(pedido.dlocal_payment_id || pedido.stripe_session_id) && (
            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-zinc-500" />
                    Pago
                  </CardTitle>
                  <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] h-5 px-2">
                    {pedido.dlocal_payment_id ? "dLocal" : "💳 Stripe"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {pedido.moneda_pago && (
                  <Row
                    icon={<CreditCard className="w-4 h-4 text-zinc-400" />}
                    label="Moneda"
                    value={pedido.moneda_pago}
                  />
                )}
                {pedido.dlocal_payment_id && (
                  <Row
                    icon={<FileDown className="w-4 h-4 text-zinc-400" />}
                    label="Payment ID"
                    value={
                      <span className="font-mono text-xs text-zinc-700">
                        {pedido.dlocal_payment_id}
                      </span>
                    }
                  />
                )}
                {!pedido.dlocal_payment_id && pedido.stripe_session_id && (
                  <>
                    <Row
                      icon={<FileDown className="w-4 h-4 text-zinc-400" />}
                      label="Session ID"
                      value={
                        <span className="font-mono text-xs text-zinc-700">
                          {pedido.stripe_session_id.slice(0, 20)}…
                        </span>
                      }
                    />
                    <div className="pt-2">
                      <a
                        href={`https://dashboard.stripe.com/test/payments?query=${encodeURIComponent(pedido.stripe_session_id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900"
                      >
                        Ver en dashboard de Stripe
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Personalización + PDF legacy (pedido de 1 solo producto, sin
              filas en pedido_items). Para pedidos multi-item la sección
              "Items del pedido" de arriba es la única fuente — estas cards
              solo reflejan el PRIMER item (columnas legacy de `pedidos`) y
              mostrarlas ahí sería confuso/engañoso. */}
          {items.length === 0 && (
            <>
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-base">Personalización</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs bg-zinc-50 border border-zinc-200 rounded-md p-3 overflow-auto text-zinc-700">
                    {JSON.stringify(pedido.personalizacion, null, 2)}
                  </pre>
                </CardContent>
              </Card>

              {/* Preview PDF cliente */}
              <Card className="bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">PDF para el cliente</CardTitle>
                    {!pdfUrl && !pdfLoading && (
                      <Button
                        variant="outline"
                        onClick={cargarPdfCliente}
                        className="text-xs h-8 border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        Generar preview
                      </Button>
                    )}
                    {pdfUrl && (
                      <Button
                        onClick={descargarCliente}
                        className="text-xs h-8 bg-zinc-900 hover:bg-zinc-800 text-white"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        Descargar PDF
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {pdfLoading ? (
                    <SpinnerSmall label="Generando PDF..." />
                  ) : pdfUrl ? (
                    <PdfPagesPreview url={pdfUrl} />
                  ) : (
                    <p className="text-sm text-zinc-500 text-center py-8">
                      Click en &quot;Generar preview&quot; para ver el archivo del cliente.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Preview PDF imprenta */}
              <Card className="bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">PDF para imprenta</CardTitle>
                    {!imprentaUrl && !imprentaLoading && (
                      <Button
                        variant="outline"
                        onClick={cargarPdfImprenta}
                        className="text-xs h-8 border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        Generar
                      </Button>
                    )}
                    {imprentaUrl && (
                      <Button
                        onClick={descargarImprenta}
                        className="text-xs h-8 bg-zinc-900 hover:bg-zinc-800 text-white"
                      >
                        <FileDown className="w-3.5 h-3.5 mr-1.5" />
                        Descargar PDF
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {imprentaLoading ? (
                    <SpinnerSmall label="Generando PDF de imprenta..." />
                  ) : imprentaUrl ? (
                    <>
                      <PdfPagesPreview url={imprentaUrl} />
                      <p className="text-[11px] text-zinc-500 mt-2">
                        Incluye tableros + hojas de fichas para recortar.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-zinc-500 text-center py-8">
                      Es el archivo que va a Raff Imprenta: tableros + fichas.
                    </p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Columna derecha: acciones */}
        <div className="space-y-5">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Cambiar estado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {ESTADOS.map((e) => (
                  <Badge
                    key={e.id}
                    className={`text-[10px] ${
                      e.id === pedido.estado
                        ? BADGE_CLS[e.id]
                        : "bg-zinc-50 text-zinc-400 border border-zinc-200"
                    }`}
                  >
                    {e.label}
                  </Badge>
                ))}
              </div>
              {proximo ? (
                <Button
                  onClick={avanzarEstado}
                  disabled={pending}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 text-white text-sm h-9 rounded-md"
                >
                  {pending ? "Guardando..." : (
                    <>
                      Avanzar a &quot;{labelDeEstado(proximo)}&quot;
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </>
                  )}
                </Button>
              ) : (
                <p className="text-xs text-zinc-500 text-center">
                  Estado final.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Acciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {/* Recordatorio de pago — solo mientras está pendiente */}
              {pedido.estado === "pendiente" && (
                <>
                  <ActionButton
                    onClick={enviarRecordatorio}
                    disabled={enviandoRecord || !email}
                    icon={<Mail className="w-4 h-4 text-amber-600" />}
                  >
                    {enviandoRecord
                      ? "Enviando..."
                      : email
                        ? "Enviar recordatorio de pago"
                        : "Sin email registrado"}
                  </ActionButton>
                  {recordatorioMsg && (
                    <p className={`text-[11px] ${recordatorioMsg.startsWith("✓") ? "text-emerald-600" : "text-red-600"}`}>
                      {recordatorioMsg}
                    </p>
                  )}
                </>
              )}

              {/* Reenviar confirmación + PDF — para recuperar pedidos donde
                  el email automático del pago no llegó. Disponible una vez
                  pagado. */}
              {pedido.estado !== "pendiente" && (
                <>
                  <ActionButton
                    onClick={reenviarConfirmacion}
                    disabled={reenviandoConf || !email}
                    icon={<Send className="w-4 h-4 text-sky-600" />}
                  >
                    {reenviandoConf
                      ? "Reenviando..."
                      : email
                        ? "Reenviar confirmación + PDF"
                        : "Sin email registrado"}
                  </ActionButton>
                  {confMsg && (
                    <p className={`text-[11px] ${confMsg.startsWith("✓") ? "text-emerald-600" : "text-red-600"}`}>
                      {confMsg}
                    </p>
                  )}
                </>
              )}

              {/* Notificar cliente */}
              {waLink ? (
                <a href={waLink} target="_blank" rel="noopener noreferrer">
                  <ActionButton icon={<MessageCircle className="w-4 h-4 text-emerald-600" />}>
                    Notificar cliente
                  </ActionButton>
                </a>
              ) : (
                <ActionButton disabled icon={<MessageCircle className="w-4 h-4" />}>
                  Sin WhatsApp registrado
                </ActionButton>
              )}

              {/* Enviar a imprenta (descarga PDF) */}
              <ActionButton
                onClick={descargarImprenta}
                disabled={imprentaLoading}
                icon={<FileDown className="w-4 h-4 text-zinc-700" />}
              >
                {imprentaLoading ? "Generando..." : "Descargar para imprenta"}
              </ActionButton>

              {/* Solicitar courier */}
              <div className="pt-2 border-t border-zinc-100 mt-2">
                <p className="text-[11px] uppercase tracking-wide text-zinc-400 font-medium mb-1.5">
                  Courier
                </p>
                <select
                  value={courierId}
                  onChange={(e) => setCourierId(e.target.value as CourierId)}
                  className="w-full text-sm h-9 px-3 rounded-md border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-400/50 focus:border-zinc-400 mb-2"
                >
                  {COURIERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                {courierWaLink ? (
                  <a href={courierWaLink} target="_blank" rel="noopener noreferrer">
                    <ActionButton icon={<Truck className="w-4 h-4 text-zinc-700" />}>
                      Solicitar a {courierPorId(courierId)?.nombre}
                    </ActionButton>
                  </a>
                ) : (
                  <ActionButton disabled icon={<Truck className="w-4 h-4" />}>
                    Falta cargar el WhatsApp del courier
                  </ActionButton>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Plantillas */}
          {waLink && (
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">Mensaje al cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-md p-3 leading-relaxed">
                  {mensajeWa}
                </pre>
                <p className="text-[11px] text-zinc-500 mt-2">
                  Se ajusta automáticamente al estado actual. Editás antes de mandar.
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">Mensaje a imprenta</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs whitespace-pre-wrap text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-md p-3 leading-relaxed">
                {mensajeImprenta}
              </pre>
              <p className="text-[11px] text-zinc-500 mt-2">
                Copiá y pegá junto al PDF descargado.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-zinc-400 font-medium">
          {label}
        </p>
        <p className="text-zinc-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function ActionButton({
  children,
  icon,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-sm h-9 justify-start font-medium border-zinc-200 ${
        disabled ? "text-zinc-400" : "text-zinc-900 hover:bg-zinc-50"
      }`}
    >
      <span className="mr-2">{icon}</span>
      {children}
    </Button>
  );
}

function SpinnerSmall({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-2">
      <div className="w-6 h-6 border-[3px] border-zinc-900 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}
