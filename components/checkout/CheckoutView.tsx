"use client";
import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Bike, Plus, Smartphone, Store, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Campo from "@/components/checkout/Campo";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";
import { supabase } from "@/lib/supabase";
import type { LocationValue } from "@/components/checkout/LocationPicker";
import type { MapLocationValue } from "@/components/checkout/MapLocationPicker";
import { track, identify } from "@/lib/tracking";
import { metaTrack } from "@/lib/meta-pixel";
import { leerAtribucion } from "@/lib/atribucion";
import { getPostHog } from "@/lib/posthog-client";
import { SEMANA_VISIBLE } from "@/lib/productos";
import { getCheckoutDict, nombreProducto, type CheckoutDict } from "@/lib/i18n/compra";
import { prefijo, type Locale } from "@/lib/i18n";

// Se sirve en /checkout (español) y en /en/checkout y /pt/checkout (ver
// app/[locale]/checkout). El mapa y la factura son solo de Paraguay.

// Leaflet needs the DOM at module load — client-only, no SSR.
const MapLocationPicker = dynamic(
  () => import("@/components/checkout/MapLocationPicker"),
  { ssr: false, loading: () => (
    <div className="w-full h-56 rounded-3xl bg-white flex items-center justify-center text-base">
      …
    </div>
  ) },
);
import { findZonaForCiudad, type DeliveryZona } from "@/lib/delivery";
import DlocalCardForm, { type DlocalCardFormHandle } from "@/components/checkout/DlocalCardForm";
import { useCarrito, type CartItem, type Formato, type Producto } from "@/lib/carrito";
import { formatPrecio, getMonedaClient, precioEn, vendeImpreso, type Moneda, type PreciosProducto, type Tasas } from "@/lib/mercado";
import { leerTasas } from "@/lib/tasas";
import { leerPersonaje, textoPersonaje } from "@/lib/personaje";

const PRECIO_DELIVERY_FALLBACK = 35000;
const PAGOS_BLOQUEADOS = process.env.NEXT_PUBLIC_PAGOS_BLOQUEADOS === "1";
const FALLBACK_IMPRESO = 149000;
const FALLBACK_DIGITAL = 89000;

type CheckoutMode = "redirect" | "embedded";
const CHECKOUT_MODE_FALLBACK = (process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "redirect") as CheckoutMode;

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const esEmailCompleto = (v: string) => EMAIL_RX.test(v.trim());
const esWhatsappCompleto = (v: string) => v.replace(/\D/g, "").length >= 7;

// ─── Pricing ─────────────────────────────────────────────────────────────────
// Precios row from Supabase. We fetch once for BOTH products and resolve
// each cart item's price client-side.
interface PrecioRow {
  producto:           string;
  precio_impreso:     number;
  precio_digital:     number;
  precio_impreso_20:  number | null;
  precio_digital_20:  number | null;
}

function getItemPrice(item: CartItem, prices: Record<string, PrecioRow>, moneda: Moneda, tasas: Tasas): number {
  const row = prices[item.producto];
  // Fuera de Paraguay: solo digital, en la moneda local y sin fallback (un
  // precio sin cargar = 0, y el formulario no deja pagar).
  if (moneda !== "PYG") {
    const usar20 =
      item.producto === "recompensas" &&
      (item.personalizacion as { cantidad?: number } | null)?.cantidad === 20;
    return precioEn(row as unknown as PreciosProducto, moneda, "digital", usar20, tasas) ?? 0;
  }
  if (!row) {
    // Fallback if precios row not loaded — keeps the UI usable even if DB is slow.
    return item.formato === "digital" ? FALLBACK_DIGITAL : FALLBACK_IMPRESO;
  }
  const usar20 =
    item.producto === "recompensas" &&
    (item.personalizacion as { cantidad?: number } | null)?.cantidad === 20;
  if (item.formato === "digital") {
    return (usar20 && row.precio_digital_20) || row.precio_digital;
  }
  return (usar20 && row.precio_impreso_20) || row.precio_impreso;
}

function CheckoutInner({ idioma, logo }: { idioma: Locale; logo: React.ReactNode }) {
  const t = getCheckoutDict(idioma);
  const pre = prefijo(idioma);
  // Los errores del servidor vienen en español: en otro idioma se muestra el
  // genérico del diccionario.
  const errSrv = (e: unknown, generico: string) =>
    (idioma === "es" && typeof e === "string" && e) || generico;
  const router = useRouter();
  const params = useSearchParams();
  const { items, removeItem, setFormato, clear } = useCarrito();

  // Moneda del visitante (cookie del middleware). Fuera de Paraguay se vende
  // solo el digital: sin envío, sin factura paraguaya, sin cupones (están en
  // Gs.) y siempre por el checkout hospedado de dLocal.
  const [moneda, setMoneda] = useState<Moneda>("PYG");
  useEffect(() => setMoneda(getMonedaClient()), []);
  const soloDigital = !vendeImpreso(moneda);
  const fmt = (n: number) => formatPrecio(n, moneda);
  useEffect(() => {
    if (!soloDigital) return;
    for (const it of items) if (it.formato !== "digital") setFormato(it.id, "digital");
  }, [soloDigital, items, setFormato]);

  // Form state — order-level (shared by all items)
  const [modalidad, setModalidad] = useState<"pickup" | "delivery">("pickup");
  const [nombre,    setNombre]    = useState("");
  const [apellido,  setApellido]  = useState("");
  const [email,     setEmail]     = useState("");
  const [whatsapp,  setWhatsapp]  = useState("");
  const [location,  setLocation]  = useState<LocationValue>({ departamento: "", ciudad: "", barrio: "" });
  const [calle,      setCalle]      = useState("");
  const [numero,     setNumero]     = useState("");
  const [referencia, setReferencia] = useState("");
  const [coords,     setCoords]     = useState<{ lat: number; lng: number } | null>(null);
  const [zonas, setZonas] = useState<DeliveryZona[]>([]);

  // The map picker auto-fills ciudad/depto/calle/numero (all editable) and
  // gives us a precise pin we attach to the order's address.
  const handleMapChange = (v: MapLocationValue) => {
    setLocation({ departamento: v.departamento, ciudad: v.ciudad, barrio: v.barrio });
    setCalle(v.calle);
    setNumero(v.numero);
    setCoords(v.lat != null && v.lng != null ? { lat: v.lat, lng: v.lng } : null);
  };
  const [titular, setTitular] = useState("");
  const cardRef = useRef<DlocalCardFormHandle>(null);

  // Facturación
  const [necesitaFactura, setNecesitaFactura] = useState(false);
  const [ruc,         setRuc]         = useState("");
  const [razonSocial, setRazonSocial] = useState("");

  // Checkout mode (dynamic from /api/dlocal/public-config)
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>(CHECKOUT_MODE_FALLBACK);
  useEffect(() => {
    fetch("/api/dlocal/public-config", { cache: "no-store" })
      .then((r) => r.json())
      .then((c: { checkout_mode?: CheckoutMode }) => {
        if (c.checkout_mode === "embedded" || c.checkout_mode === "redirect") {
          setCheckoutMode(c.checkout_mode);
        }
      })
      .catch(() => {});
  }, []);

  // Cupón
  const [cuponInput,    setCuponInput]    = useState("");
  const [cuponAplicado, setCuponAplicado] = useState<{ codigo: string; descuento: number } | null>(null);
  const [cuponError,    setCuponError]    = useState<string | null>(null);
  const [cuponLoading,  setCuponLoading]  = useState(false);

  // Loading / error
  const [loading, setLoading] = useState(false);
  // True only during the final hop to the external payment gateway — the
  // browser is fetching an off-site page, which can take several seconds on
  // a slow connection while THIS page just sits there. A distinct message +
  // spinner here keeps that stretch from reading as a frozen/broken screen.
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState("");

  // Add-another panel toggle
  const [showAddPanel, setShowAddPanel] = useState(false);

  // Prices for BOTH products (we don't know which the cart has until items load)
  const [pricesMap, setPricesMap] = useState<Record<string, PrecioRow>>({});
  const [loadingPrecios, setLoadingPrecios] = useState(true);
  // Tipo de cambio del día: ARS/BRL se calculan desde el precio en USD.
  const [tasas, setTasas] = useState<Tasas>({});
  const [tasasListas, setTasasListas] = useState(false);
  useEffect(() => {
    if (!soloDigital) return;
    leerTasas(supabase).then((t) => { setTasas(t); setTasasListas(true); });
  }, [soloDigital]);

  useEffect(() => {
    supabase
      .from("precios")
      .select("*") // incluye ARS/BRL/USD si ya se corrió supabase/i18n_monedas.sql
      .then(({ data }) => {
        if (data) {
          const map: Record<string, PrecioRow> = {};
          for (const row of data as PrecioRow[]) map[row.producto] = row;
          setPricesMap(map);
        }
        setLoadingPrecios(false);
      });
  }, []);

  useEffect(() => {
    supabase
      .from("delivery_zonas")
      .select("*")
      .order("orden", { ascending: true })
      .then(({ data }) => {
        if (data) setZonas(data as DeliveryZona[]);
      });
  }, []);

  // Funnel — once per page load
  useEffect(() => {
    if (items.length > 0) {
      track({
        evento: "cart_viewed",
        data: {
          items_count: items.length,
          productos:   items.map((it) => it.producto),
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // checkout_filled — cuando el email o el WhatsApp están completos y la
  // persona deja de escribir. Si después completa o corrige uno, se vuelve a
  // mandar: el admin usa el último de cada sesión. Un dato ya válido no se
  // pierde si lo borra a medias.
  const contactoEnviado = useRef<{ email: string | null; whatsapp: string | null }>({ email: null, whatsapp: null });
  useEffect(() => {
    const espera = setTimeout(() => {
      const previo = contactoEnviado.current;
      const data = {
        email:    esEmailCompleto(email) ? email.trim() : previo.email,
        whatsapp: esWhatsappCompleto(whatsapp) ? whatsapp.trim() : previo.whatsapp,
      };
      if (data.email === previo.email && data.whatsapp === previo.whatsapp) return;
      contactoEnviado.current = data;
      track({ evento: "checkout_filled", data });
    }, 1200);
    return () => clearTimeout(espera);
  }, [email, whatsapp]);

  // ─── Derived ────────────────────────────────────────────────────────────
  const itemsConPrecio = useMemo(
    () => items.map((it) => ({ ...it, precio: getItemPrice(it, pricesMap, moneda, tasas) })),
    [items, pricesMap, moneda, tasas],
  );

  const anyFisico = !soloDigital && items.some((it) => it.formato === "fisico");
  // Algún ítem sin precio cargado en la moneda del visitante.
  const faltaPrecio = soloDigital && !loadingPrecios && tasasListas && itemsConPrecio.some((it) => it.precio <= 0);

  const subtotal = itemsConPrecio.reduce((acc, it) => acc + it.precio, 0);

  const zonaActual = findZonaForCiudad(location.ciudad, zonas);
  const precioEnvio = anyFisico && modalidad === "delivery"
    ? (zonaActual?.precio ?? PRECIO_DELIVERY_FALLBACK)
    : 0;

  const descuentoCupon = cuponAplicado ? Math.min(cuponAplicado.descuento, subtotal) : 0;
  const total = subtotal - descuentoCupon + precioEnvio;

  // Meta InitiateCheckout — first time the user types contact info (same
  // moment as checkout_filled; AddToCart already covers landing here). Waits
  // for prices so the value is real.
  const initiateFiredRef = useRef(false);
  useEffect(() => {
    if (initiateFiredRef.current || loadingPrecios || items.length === 0) return;
    if (!email.trim() && !whatsapp.trim()) return;
    initiateFiredRef.current = true;
    metaTrack("InitiateCheckout", {
      value:        subtotal,
      currency:     moneda,
      content_ids:  Array.from(new Set(items.map((it) => it.producto))),
      content_type: "product",
      num_items:    items.length,
    });
  }, [email, whatsapp, loadingPrecios, items, subtotal, moneda]);

  // ─── Coupon ─────────────────────────────────────────────────────────────
  const aplicarCupon = async () => {
    const codigo = cuponInput.trim();
    if (!codigo) return;
    setCuponLoading(true);
    setCuponError(null);
    try {
      const res = await fetch("/api/cupon/validar", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ codigo, montoBase: subtotal }),
      });
      const json = await res.json();
      if (json.ok) {
        setCuponAplicado({ codigo: codigo.toUpperCase(), descuento: json.descuento });
        track({
          evento: "cupon_aplicado",
          data:   { codigo: codigo.toUpperCase(), descuento: json.descuento, monto_base: subtotal },
        });
      } else {
        setCuponAplicado(null);
        setCuponError(errSrv(json.error, t.cuponInvalido));
        track({
          evento: "cupon_invalido",
          data:   { codigo: codigo.toUpperCase(), motivo: json.error ?? "unknown" },
        });
      }
    } catch {
      setCuponError(t.cuponNoValidado);
    } finally {
      setCuponLoading(false);
    }
  };

  const quitarCupon = () => {
    setCuponAplicado(null);
    setCuponInput("");
    setCuponError(null);
  };

  // ─── Validation ──────────────────────────────────────────────────────────
  const emailValido = esEmailCompleto(email);
  const whatsappValido = esWhatsappCompleto(whatsapp);
  const datosEntregaOk =
    !(anyFisico && modalidad === "delivery") ||
    !!(location.departamento && location.ciudad && calle.trim() && numero.trim());
  const facturaOk = !necesitaFactura || (!!ruc.trim() && !!razonSocial.trim());
  const formValido =
    items.length > 0 &&
    !!nombre.trim() && !!apellido.trim() && emailValido && whatsappValido &&
    datosEntregaOk && facturaOk && !loadingPrecios && !faltaPrecio &&
    (!soloDigital || tasasListas);

  // Navigates to an external URL (the payment gateway) after giving React a
  // chance to paint the "Redirigiendo..." button state. Without the rAF
  // hop, `setRedirecting(true)` and `window.location.href = url` land in the
  // same tick and the browser never paints the update before unloading the
  // page — on a slow connection the screen just sits there looking frozen
  // for however long the off-site page takes to start loading.
  const redirectToGateway = (url: string) => {
    setRedirecting(true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.location.href = url;
    }));
  };

  // ─── Submit ─────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Ambiente de prueba: se puede recorrer todo el flujo, pero no se guarda el
    // pedido ni se cobra (la base de datos y dLocal son los de producción).
    if (PAGOS_BLOQUEADOS) return setError("Sitio de prueba: las compras están desactivadas.");

    if (items.length === 0) {
      setError(t.carritoVacio);
      return;
    }
    if (!nombre.trim() || !apellido.trim()) return setError(t.errNombre);
    if (!emailValido) return setError(t.errEmail);
    if (!whatsappValido) return setError(t.errWhatsapp);
    if (necesitaFactura && (!ruc.trim() || !razonSocial.trim()))
      return setError(t.errFactura);
    if (anyFisico && modalidad === "delivery") {
      if (!location.departamento || !location.ciudad) return setError(t.errDepto);
      if (!calle.trim() || !numero.trim()) return setError(t.errCalle);
    }

    setLoading(true);
    setError("");

    const nombreCompleto = `${nombre.trim()} ${apellido.trim()}`;
    const contacto = [
      `Nombre: ${nombreCompleto}`,
      email.trim() && `Email: ${email.trim()}`,
      whatsapp.trim() && `WhatsApp: ${whatsapp.trim()}`,
    ].filter(Boolean).join(" | ");

    let direccion: string | null = null;
    if (anyFisico) {
      if (modalidad === "pickup") {
        direccion = "Pickup — Asunción";
      } else {
        const { departamento, ciudad, barrio } = location;
        const partes = [
          `Delivery — ${departamento}, ${ciudad}${barrio ? `, ${barrio}` : ""}`,
          `Calle: ${calle.trim()} ${numero.trim()}`,
          referencia.trim() && `Referencia: ${referencia.trim()}`,
          // Precise pin from the map — a Google Maps link the courier can open.
          coords && `Ubicación: https://www.google.com/maps?q=${coords.lat},${coords.lng}`,
        ].filter(Boolean);
        direccion = partes.join(" · ");
      }
    }

    const esDelivery = anyFisico && modalidad === "delivery";

    // 1. Insert the order (pedido) — legacy columns get the FIRST item's
    //    values so admin / PDF code that still reads pedido.producto keeps
    //    working as a fallback.
    // Un idioma por pedido: el de esta página. Va dentro de personalizacion
    // (jsonb, sin migración) y de ahí lo leen el PDF y el email.
    const conIdioma = (p: unknown) => ({ ...(p as Record<string, unknown> | null), idioma });
    const first = itemsConPrecio[0]!;
    const pedidoRow: Record<string, unknown> = {
      producto:        first.producto,
      nombre_nino:     first.nombre_nino,
      color_acento:    first.color_acento,
      personalizacion: conIdioma(first.personalizacion),
      tipo_entrega:    first.formato,
      contacto,
      direccion,
      estado:          "pendiente",
      costo_envio:      esDelivery ? precioEnvio : 0,
      envio_zona:       esDelivery ? (zonaActual?.nombre ?? null) : null,
      envio_calle:      esDelivery ? calle.trim() : null,
      envio_numero:     esDelivery ? numero.trim() : null,
      envio_referencia: esDelivery ? (referencia.trim() || null) : null,
      ruc:              necesitaFactura ? ruc.trim() : null,
      razon_social:     necesitaFactura ? razonSocial.trim() : null,
      // Solo para pedidos de afuera: así un pedido en Gs. no depende de que
      // se haya corrido supabase/i18n_monedas.sql.
      ...(soloDigital ? { moneda_pedido: moneda } : {}),
    };
    // De dónde vino la persona (ver lib/atribucion.ts). El webhook la lee de
    // acá para adjuntarla a la venta en PostHog.
    const atribucion = {
      ...leerAtribucion(),
      posthog_session_id: getPostHog()?.get_session_id() ?? null,
    };
    // El id se genera acá y no se vuelve a leer: el sitio público puede crear
    // pedidos, pero no consultarlos (ahí están los datos de los clientes).
    const pedidoData = { id: crypto.randomUUID() as string };
    let { error: dbError } = await supabase
      .from("pedidos")
      .insert({ id: pedidoData.id, ...pedidoRow, atribucion });
    // PGRST204 = la columna no existe (migración pedidos_atribucion.sql sin
    // correr). Perder el origen es preferible a perder la venta.
    if (dbError?.code === "PGRST204") {
      ({ error: dbError } = await supabase
        .from("pedidos")
        .insert({ id: pedidoData.id, ...pedidoRow }));
    }

    if (dbError) {
      setLoading(false);
      setError(t.errGuardar);
      return;
    }

    // 2. Insert all items.
    const itemsPayload = itemsConPrecio.map((it, idx) => ({
      pedido_id:       pedidoData.id,
      producto:        it.producto,
      nombre_nino:     it.nombre_nino,
      color_acento:    it.color_acento,
      personalizacion: conIdioma(it.personalizacion),
      tipo_entrega:    soloDigital ? "digital" : it.formato,
      precio_pyg:      soloDigital ? 0 : it.precio,
      ...(soloDigital ? { precio_moneda: it.precio } : {}),
      orden:           idx,
    }));
    const { error: itemsErr } = await supabase.from("pedido_items").insert(itemsPayload);
    if (itemsErr) {
      setLoading(false);
      setError(t.errItems);
      return;
    }

    track({
      evento:   "pedido_created",
      pedidoId: pedidoData.id,
      data: {
        items_count:     items.length,
        total_pyg:       total,
        subtotal_pyg:    subtotal,
        envio_pyg:       precioEnvio,
        cupon_codigo:    cuponAplicado?.codigo ?? null,
        cupon_descuento: descuentoCupon || null,
      },
    });

    identify(email.trim(), {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      whatsapp: whatsapp.trim() || null,
    });

    track({
      evento:   "pago_iniciado",
      pedidoId: pedidoData.id,
      data:     { modo: checkoutMode, total_pyg: total, items_count: items.length },
    });

    // Description for dLocal — single item: "Tablero X — Mati"; multi: "N tableros"
    const descripcion = items.length === 1
      ? t.descripcionPago(nombreProducto(first.producto, idioma), first.nombre_nino)
      : t.descripcionVarios(items.length, itemsConPrecio.map((it) => it.nombre_nino).join(", "));

    try {
      if (checkoutMode === "embedded" && !soloDigital) {
        const token = await cardRef.current!.tokenize(titular.trim() || nombreCompleto);
        const res = await fetch("/api/checkout/pay-with-token", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            pedidoId:    pedidoData.id,
            token,
            productoPyg: subtotal,
            envioPyg:    precioEnvio,
            cuponCodigo: cuponAplicado?.codigo ?? null,
            email:       email.trim() || null,
            nombre:      nombreCompleto,
            nombreNino:  first.nombre_nino,
            producto:    first.producto,
            tipoEntrega: first.formato,
            modalidad:   anyFisico ? modalidad : undefined,
            descripcion,
          }),
        });
        const json = await res.json();
        if (json.ok && json.status === "PAID") {
          clear();
          const p = new URLSearchParams({ nombre_nino: first.nombre_nino, pedido_id: pedidoData.id, pagado: "1" });
          router.push(`${pre}/confirmacion?${p.toString()}`);
          return;
        }
        if (json.ok && json.status === "PENDING" && json.redirectUrl) {
          clear();
          redirectToGateway(json.redirectUrl);
          return;
        }
        throw new Error(errSrv(json.error, t.errPago));
      }

      const res = await fetch("/api/checkout/create-session", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          pedidoId:    pedidoData.id,
          // Fuera de Paraguay el servidor recalcula el monto desde la base;
          // productoPyg se ignora.
          moneda,
          // Para volver a /en|/pt/confirmacion y escribir el email en ese idioma.
          idioma,
          productoPyg: subtotal,
          envioPyg:    precioEnvio,
          cuponCodigo: cuponAplicado?.codigo ?? null,
          email:       email.trim() || null,
          nombreComprador: nombreCompleto,
          nombreNino:  first.nombre_nino,
          producto:    first.producto,
          tipoEntrega: first.formato,
          modalidad:   anyFisico ? modalidad : undefined,
          descripcion,
        }),
      });
      const json = await res.json();
      if (json.ok && json.url) {
        clear();
        redirectToGateway(json.url);
        return;
      }
      throw new Error(errSrv(json.error, t.errIniciarPago));
    } catch (e) {
      const msg = e instanceof Error ? e.message : t.errPagoReintentar;
      setError(msg);
      setRedirecting(false);
      track({
        evento:   "pago_fallido_cliente",
        pedidoId: pedidoData.id,
        data:     { modo: checkoutMode, error: msg },
      });
    } finally {
      setLoading(false);
    }
  };

  // ─── Render: empty state ────────────────────────────────────────────────
  // Skipped while redirecting to the gateway: clear() empties the cart right
  // before the hop, and without this guard the whole form (including the
  // "Redirigiendo..." button) got replaced by "Tu carrito está vacío" for
  // however long the external page took to start loading — exactly the
  // confusing-looking freeze this fix is meant to get rid of.
  if (items.length === 0 && !redirecting) {
    return (
      <Marco logo={logo} pre={pre}>
        <div className="flex-1 rounded-[2.25rem] bg-[#a8c5a0] px-6 py-12 md:p-16 text-center flex flex-col items-center justify-center">
          <Image src={`/home/2b/dia-${idioma}.webp`} alt="" width={1400} height={990} sizes="260px" className="w-60 h-auto -rotate-4" />
          <h1 className={cn(s.titular, "mt-6 text-[2.25rem] md:text-6xl")}>{t.vacioTitulo}</h1>
          <p className="mt-3 text-base md:text-lg max-w-sm text-pretty">{t.vacioSub}</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link href={`${pre}/personalizar/rutinas`} className={cn(PASTILLA, "bg-[#22244e] text-white")}>
              {nombreProducto("rutinas", idioma)}
            </Link>
            <Link href={`${pre}/personalizar/recompensas`} className={cn(PASTILLA, "bg-[#faf6e7]")}>
              {nombreProducto("recompensas", idioma)}
            </Link>
          </div>
        </div>
      </Marco>
    );
  }

  // ─── Render: redirecting to the payment gateway ────────────────────────
  // Own screen (not just a state on the submit button): clear() already
  // emptied the cart, so the form below would show a stale "0 tableros"
  // summary while we wait for the external page to start loading — this
  // covers that instead of leaving it half-visible.
  if (redirecting) {
    return (
      <Marco logo={logo} pre={pre}>
        <div role="status" className="flex-1 rounded-[2.25rem] bg-[#336aea] text-white px-6 py-12 text-center flex flex-col items-center justify-center">
          <span className="w-10 h-10 border-4 border-white/35 border-t-white rounded-full animate-spin mb-7" />
          <h1 className={cn(s.titular, "text-[2rem] md:text-5xl max-w-xl")}>{t.redirigiendo}</h1>
          <p className="mt-4 text-base md:text-lg max-w-sm text-pretty">{t.redirigiendoSub}</p>
        </div>
      </Marco>
    );
  }

  const esDelivery = anyFisico && modalidad === "delivery";
  const nDatos = anyFisico ? (esDelivery ? 3 : 2) : 1;
  const falta = !nombre.trim() || !apellido.trim()
    ? t.faltaNombre
    : !emailValido
    ? t.faltaEmail
    : !whatsappValido
    ? t.faltaWhatsapp
    : !datosEntregaOk
    ? t.faltaDireccion
    : !facturaOk
    ? t.faltaFactura
    : faltaPrecio
    ? t.noALaVenta
    : t.completaDatos;

  // ─── Render: normal checkout ────────────────────────────────────────────
  return (
    <Marco logo={logo} pre={pre}>
      <div className="px-3 pt-3 pb-6 md:pt-6 md:pb-8">
        <h1 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>{t.confirma}</h1>
        <p className="mt-2 text-base md:text-lg">{t.unPaso(items.length)}</p>
      </div>

      {params.get("cancelado") === "1" && (
        <p role="status" className="mb-3 px-5 py-4 bg-white border-2 border-[#22244e]/15 rounded-3xl text-base">{t.cancelado}</p>
      )}

      {/* Cart items */}
      <section className={cn(PANEL, "mb-3")}>
        <h2 className={TITULO}>{t.tuCarrito(items.length)}</h2>
        <div className="divide-y-2 divide-[#22244e]/10">
          {itemsConPrecio.map((it) => (
            <CartItemRow
              key={it.id}
              item={it}
              price={it.precio}
              fmt={fmt}
              soloDigital={soloDigital}
              t={t}
              idioma={idioma}
              onRemove={() => removeItem(it.id)}
              onChangeFormato={(f) => setFormato(it.id, f)}
            />
          ))}
        </div>

        {/* Add-another panel */}
        {!showAddPanel ? (
          <Button type="button" variant="ghost" onClick={() => setShowAddPanel(true)} className="mt-2.5 w-full h-13 rounded-full text-base font-semibold bg-[#22244e]/6 hover:bg-[#22244e]/12 dark:hover:bg-[#22244e]/12">
            <Plus className="size-5" />
            {t.agregarOtro}
          </Button>
        ) : (
          <div className="mt-5">
            <p className="px-2 mb-2.5 text-base font-semibold">{t.queAgregar}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link href={`${pre}/personalizar/rutinas`} className="rounded-3xl border-2 border-[#22244e]/15 p-4">
                <span className="block font-display text-xl font-medium">{t.rutinasCorto}</span>
                <span className="block text-sm">{t.rutinasSub}</span>
              </Link>
              <Link href={`${pre}/personalizar/recompensas`} className="rounded-3xl border-2 border-[#22244e]/15 p-4">
                <span className="block font-display text-xl font-medium">{t.recompensasCorto}</span>
                <span className="block text-sm">{t.recompensasSub}</span>
              </Link>
              {SEMANA_VISIBLE && idioma === "es" && moneda === "PYG" && (
                <Link href="/personalizar/semana" className="col-span-2 rounded-3xl border-2 border-[#22244e]/15 p-4">
                  <span className="block font-display text-xl font-medium">Semanal</span>
                  <span className="block text-sm">Su semana en fichas con velcro</span>
                </Link>
              )}
            </div>
            <Button type="button" variant="ghost" onClick={() => setShowAddPanel(false)} className="mt-1 w-full h-11 rounded-full text-base hover:bg-transparent dark:hover:bg-transparent underline underline-offset-4">
              {t.cancelar}
            </Button>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-3">
        {/* Modalidad — only if any item is físico */}
        {anyFisico && (
          <section className={PANEL}>
            <StepTitle n={1}>{t.pickupODelivery}</StepTitle>
            <div className="grid grid-cols-2 gap-2.5">
              {([
                { id: "pickup", nombre: "Pickup", precio: fmt(0), desc: t.pickupDesc, Icono: Store },
                {
                  id: "delivery", nombre: "Delivery", desc: t.deliveryDesc, Icono: Bike,
                  precio: location.ciudad && zonaActual
                    ? fmt(zonaActual.precio)
                    : `${t.desde} ${fmt(zonas[0]?.precio ?? PRECIO_DELIVERY_FALLBACK)}`,
                },
              ] as const).map(({ id, nombre: rotulo, precio, desc, Icono }) => (
                <Button
                  key={id}
                  type="button"
                  variant="ghost"
                  aria-pressed={modalidad === id}
                  onClick={() => setModalidad(id)}
                  className={cn(
                    s.tocable,
                    "h-auto flex-col items-start justify-start gap-0 p-4 rounded-3xl border-2 bg-white hover:bg-white dark:hover:bg-white whitespace-normal text-left text-[#22244e]",
                    modalidad === id ? "border-[#22244e] bg-[#faf6e7] hover:bg-[#faf6e7] dark:hover:bg-[#faf6e7]" : "border-[#22244e]/15",
                  )}
                >
                  <Icono className="size-7 mb-2" strokeWidth={1.75} />
                  <span className="font-display text-xl font-medium">{rotulo}</span>
                  <span className="text-sm font-semibold">{precio.replace(/Gs\. /g, "Gs.\u00a0")}</span>
                  <span className="mt-1.5 text-sm font-normal leading-snug">{desc}</span>
                </Button>
              ))}
            </div>
          </section>
        )}

        {/* Dirección — only if delivery */}
        {esDelivery && (
          <section className={cn(PANEL, "space-y-4")}>
            <StepTitle n={2}>{t.aDonde}</StepTitle>
            <MapLocationPicker onChange={handleMapChange} />
            <Campo etiqueta={t.referencia} value={referencia} onChange={(e) => setReferencia(e.target.value)} />
            {location.ciudad && zonaActual && (
              <p className="px-1 text-base">
                {t.zona}: <strong>{zonaActual.nombre}</strong> · {t.envio} {fmt(zonaActual.precio)}
              </p>
            )}
          </section>
        )}

        {/* Tus datos */}
        <section className={cn(PANEL, "space-y-4")}>
          <StepTitle n={nDatos}>{t.tusDatos}</StepTitle>
          <div className="grid grid-cols-2 gap-2.5">
            <Campo etiqueta={t.nombre} value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" />
            <Campo etiqueta={t.apellido} value={apellido} onChange={(e) => setApellido(e.target.value)} autoComplete="family-name" />
          </div>
          <Campo etiqueta={t.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <div>
            <Campo etiqueta={soloDigital ? t.whatsappIntl : t.whatsappPy} type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} autoComplete="tel" />
            <p className="mt-2 px-1 text-sm">{t.contactoWhatsapp}</p>
          </div>

          {!soloDigital && (
            <>
              <label className="flex items-center gap-3 min-h-11 px-1 text-base font-semibold cursor-pointer">
                <Checkbox checked={necesitaFactura} onCheckedChange={(v) => setNecesitaFactura(v)} />
                {t.factura}
              </label>
              {necesitaFactura && (
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-2.5">
                  <Campo etiqueta="RUC" value={ruc} onChange={(e) => setRuc(e.target.value)} />
                  <Campo etiqueta={t.razonSocial} value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} />
                </div>
              )}
            </>
          )}
        </section>

        {/* Pago embebido */}
        {checkoutMode === "embedded" && !soloDigital && (
          <section className={cn(PANEL, "space-y-4")}>
            <StepTitle n={nDatos + 1}>{t.pagaTarjeta}</StepTitle>
            <Campo etiqueta={t.titularTarjeta} value={titular} onChange={(e) => setTitular(e.target.value)} autoComplete="cc-name" />
            <DlocalCardForm ref={cardRef} />
          </section>
        )}

        {/* Resumen: cupón y cuentas. Los cupones están en Gs., así que solo en Paraguay */}
        <section className={PANEL}>
          {!soloDigital && (
            <div className="px-1 pb-5 mb-5 border-b-2 border-[#22244e]/10">
              {cuponAplicado ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base">
                    {t.cupon} <strong>{cuponAplicado.codigo}</strong>
                  </p>
                  <Button type="button" variant="ghost" onClick={quitarCupon} className="h-11 rounded-full text-base underline underline-offset-4 hover:bg-[#22244e]/8 dark:hover:bg-[#22244e]/8">
                    {t.quitar}
                  </Button>
                </div>
              ) : (
                <>
                  <label htmlFor="cupon" className="block mb-2 text-base font-semibold">
                    {t.tenesCupon} <span className="font-normal">({t.opcional})</span>
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="cupon"
                      placeholder={t.codigoCupon}
                      value={cuponInput}
                      onChange={(e) => setCuponInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); aplicarCupon(); } }}
                      className="h-13 px-4 rounded-2xl border-2 border-[#22244e]/15 bg-[#faf6e7] dark:bg-[#faf6e7] text-[#22244e] text-base md:text-base uppercase placeholder:normal-case"
                    />
                    <Button type="button" onClick={aplicarCupon} disabled={!cuponInput.trim() || cuponLoading} className="h-13 px-5 rounded-full text-base font-semibold bg-[#22244e] text-white hover:bg-[#22244e]/90 disabled:opacity-100 disabled:bg-[#22244e]/12 disabled:text-[#22244e]/75">
                      {cuponLoading ? "..." : t.aplicar}
                    </Button>
                  </div>
                  {cuponError && <p role="alert" className="mt-2 text-sm font-medium text-[#a3281f]">{cuponError}</p>}
                </>
              )}
            </div>
          )}
          <dl className="px-1 space-y-2 text-base tabular-nums">
            <div className="flex justify-between gap-4"><dt>{t.subtotal(items.length)}</dt><dd>{fmt(subtotal)}</dd></div>
            {descuentoCupon > 0 && (
              <div className="flex justify-between gap-4 font-semibold"><dt>{t.cupon} {cuponAplicado?.codigo}</dt><dd>−{fmt(descuentoCupon)}</dd></div>
            )}
            {anyFisico && (
              <div className="flex justify-between gap-4"><dt>{t.envio} ({esDelivery ? "Delivery" : "Pickup"})</dt><dd>{fmt(precioEnvio)}</dd></div>
            )}
          </dl>
        </section>

        {/* Total y pago, siempre a la vista */}
        <div className="sticky bottom-0 z-50 mt-auto -mx-3 md:-mx-5 px-4 md:px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#faf6e7]">
          {error && <p role="alert" className="mb-2 text-base font-medium text-center text-[#a3281f]">{error}</p>}
          <div className="flex items-center gap-4">
            <p className="shrink-0 leading-tight">
              <span className="block text-sm">{t.total}</span>
              {loadingPrecios
                ? <span className="block w-24 h-6 bg-[#22244e]/12 rounded-full" />
                : <span className="block font-display text-xl font-medium tabular-nums">{fmt(total)}</span>}
            </p>
            <Button
              type="submit"
              disabled={loading || !formValido}
              className="flex-1 md:flex-none md:ml-auto md:min-w-64 h-14 rounded-full text-base font-semibold bg-[#336aea] hover:bg-[#2856c7] text-white disabled:opacity-100 disabled:bg-[#22244e]/12 disabled:text-[#22244e]/75"
            >
              {loading && <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />}
              {loading ? t.procesando : checkoutMode === "embedded" && !soloDigital ? t.pagar : t.irAPagar}
            </Button>
          </div>
          {!formValido && !loading && <p className="mt-2 text-sm text-center">{falta}</p>}
        </div>
      </form>
    </Marco>
  );
}

const PANEL = "bg-white rounded-[2.25rem] px-4 py-6 md:p-9";
const TITULO = "px-1 mb-4 text-2xl md:text-3xl font-medium leading-tight tracking-tight text-balance";
const PASTILLA = "inline-flex items-center justify-center h-14 px-7 rounded-full text-base font-semibold";

function Marco({ logo, pre, children }: { logo: React.ReactNode; pre: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#faf6e7] text-[#22244e]">
      <header className="w-full max-w-3xl mx-auto px-5 h-16 flex items-center">
        <Link href={pre || "/"} className="flex items-center h-10">{logo}</Link>
      </header>
      <main className="flex-1 flex flex-col w-full max-w-3xl mx-auto px-3 md:px-5">{children}</main>
    </div>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 px-1 mb-4 text-2xl md:text-3xl font-medium leading-tight tracking-tight">
      <span className="grid place-items-center w-11 h-9 rounded-[50%] -rotate-6 bg-[#22244e] text-white text-xl shrink-0">{n}</span>
      {children}
    </h2>
  );
}

const DIBUJO: Record<string, string> = {
  rutinas: "/home/2b/dia-es.webp",
  recompensas: "/home/2b/recompensas-es.webp",
  semana: "/home/2b/semana-es.webp",
};

// ─── Cart item row ─────────────────────────────────────────────────────────
function CartItemRow({
  item,
  price,
  fmt,
  soloDigital,
  t,
  idioma,
  onRemove,
  onChangeFormato,
}: {
  item:    CartItem & { producto: Producto };
  price:   number;
  fmt:     (n: number) => string;
  soloDigital: boolean;
  t:       CheckoutDict;
  idioma:  Locale;
  onRemove: () => void;
  onChangeFormato: (f: Formato) => void;
}) {
  const productoLabel = nombreProducto(item.producto, idioma);

  // Personalization summary — what feels meaningful per product
  const resumenBase = (() => {
    const p = item.personalizacion as Record<string, unknown> | null;
    if (!p) return "";
    if (item.producto === "rutinas") {
      const m = Array.isArray((p as { manana?: unknown }).manana) ? (p as { manana: unknown[] }).manana.length : 0;
      const n = Array.isArray((p as { noche?: unknown }).noche)   ? (p as { noche: unknown[] }).noche.length   : 0;
      return t.resumenRutinas(m, n);
    }
    if (item.producto === "recompensas") {
      const cantidad = (p as { cantidad?: number }).cantidad ?? 10;
      return t.resumenRecompensas(cantidad);
    }
    if (item.producto === "semana") {
      const fichas = Array.isArray((p as { fichas?: unknown }).fichas) ? (p as { fichas: { cantidad?: number }[] }).fichas : [];
      const total = fichas.reduce((n, f) => n + (Number(f.cantidad) || 0), 0);
      return `Tablero A3 + ${total} fichas`;
    }
    return "";
  })();
  // Pelo, ropa y accesorios del personaje, si se eligieron (set nuevo de ilustraciones).
  const pj = (item.personalizacion as { personaje?: unknown } | null)?.personaje;
  const summary = pj ? `${resumenBase} · ${textoPersonaje(leerPersonaje(pj), idioma).toLowerCase()}` : resumenBase;

  return (
    <div className="px-1 py-4 first:pt-0">
      <div className="flex gap-3">
        <div className="relative size-20 shrink-0 rounded-2xl bg-[#c6dbc0]">
          <Image src={DIBUJO[item.producto] ?? `/productos/${item.producto}.webp`} alt="" fill sizes="80px" className="object-contain p-1.5 -rotate-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <h3 className="pt-1 font-display text-xl font-medium leading-tight tracking-tight">{productoLabel}</h3>
            <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label={`${t.eliminar}: ${productoLabel}, ${item.nombre_nino}`} className="-mt-1 -mr-2 rounded-full hover:bg-[#22244e]/8 dark:hover:bg-[#22244e]/8">
              <X className="size-5" />
            </Button>
          </div>
          <p className="text-base font-semibold break-words">{t.para} {item.nombre_nino}</p>
          <p className="mt-0.5 text-sm leading-snug">{summary}</p>
        </div>
      </div>

      {/* Format toggle — fuera de Paraguay no hay impreso, no hay nada que elegir */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        {soloDigital ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Smartphone className="size-4" />
            {t.digitalPdf}
          </span>
        ) : (
          <div className="inline-flex rounded-full bg-[#22244e]/8 p-1">
            {/* El Tablero Semanal se vende solo impreso. */}
            {([["fisico", t.impreso], ["digital", t.digital]] as const).filter(([id]) => id === "fisico" || item.producto !== "semana").map(([id, rotulo]) => (
              <Button
                key={id}
                type="button"
                variant="ghost"
                aria-pressed={item.formato === id}
                onClick={() => onChangeFormato(id)}
                className={cn(
                  "h-10 px-3 rounded-full text-sm font-semibold",
                  item.formato === id
                    ? "bg-[#22244e] text-white hover:bg-[#22244e] hover:text-white dark:hover:bg-[#22244e]"
                    : "hover:bg-transparent dark:hover:bg-transparent",
                )}
              >
                {rotulo}
              </Button>
            ))}
          </div>
        )}
        <span className="font-display text-lg font-medium tabular-nums whitespace-nowrap">{price > 0 ? fmt(price) : "—"}</span>
      </div>
    </div>
  );
}

export default function CheckoutView({ idioma = "es", logo }: { idioma?: Locale; logo: React.ReactNode }) {
  return (
    <Suspense>
      <CheckoutInner idioma={idioma} logo={logo} />
    </Suspense>
  );
}
