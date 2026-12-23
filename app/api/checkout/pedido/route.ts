// Crea el pedido. El navegador manda qué tableros quiere y a dónde van; los
// precios, el envío y el descuento salen de la base.
//
// `totalVisto` es el total que la persona tenía en pantalla. Si no coincide
// (cambió un precio, venció el cupón) no se crea nada: se responde 409 para
// que lo revise. Nunca se cobra un monto distinto del que vio.
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { limitar } from "@/lib/limites";
import { limpiarTablero, texto } from "@/lib/validar-pedido";
import { costoEnvio, leerPrecios, precioTablero, redondear } from "@/lib/pedido-servidor";
import { evaluarCupon, fetchCupon } from "@/lib/cupones";
import { isMoneda, vendeImpreso, type Moneda } from "@/lib/mercado";
import { isLocale } from "@/lib/i18n";
import { leerTasas } from "@/lib/tasas";
import type { DeliveryZona } from "@/lib/delivery";

const MAX_TABLEROS = 20;
const MAX_CUERPO = 200_000;
const EMAIL_RX = /^[^\s@|·<>"]+@[^\s@|·<>"]+\.[^\s@|·<>"]+$/;

const mal = (error: string, status = 400, codigo?: string) => NextResponse.json({ ok: false, error, codigo }, { status });
// "|" y "·" separan los datos dentro de `contacto` y `direccion`.
const dato = (v: unknown, max: number) => texto(v, max).replace(/[|·]/g, " ").trim();

export async function POST(req: NextRequest) {
  // Ambiente de prueba (ver middleware.ts): no se guarda ni se cobra.
  if (process.env.NEXT_PUBLIC_PAGOS_BLOQUEADOS === "1") return mal("Sitio de prueba: las compras están desactivadas.", 403);
  const freno = await limitar(req, "pedido", 20);
  if (freno) return freno;

  try {
    const crudo = await req.text();
    if (crudo.length > MAX_CUERPO) return mal("El pedido es demasiado grande.", 413);
    let b: Record<string, unknown>;
    try { b = JSON.parse(crudo) as Record<string, unknown>; } catch { return mal("Pedido inválido."); }
    if (!b || typeof b !== "object") return mal("Pedido inválido.");

    const moneda: Moneda = isMoneda(b.moneda) ? b.moneda : "PYG";
    const idioma = isLocale(b.idioma as string) ? (b.idioma as string) : "es";
    const soloDigital = !vendeImpreso(moneda);

    // ─── Quién compra ───────────────────────────────────────────────────────
    const nombre = dato(b.nombre, 120), whatsapp = dato(b.whatsapp, 40), email = texto(b.email, 200);
    if (!nombre || !EMAIL_RX.test(email) || whatsapp.replace(/\D/g, "").length < 7) return mal("Revisá tu nombre, email y WhatsApp.");
    const contacto = `Nombre: ${nombre} | Email: ${email} | WhatsApp: ${whatsapp}`;

    // ─── Tableros y precios ─────────────────────────────────────────────────
    if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > MAX_TABLEROS) return mal("El carrito está vacío o tiene demasiados tableros.");
    const [precios, tasas] = await Promise.all([leerPrecios(), soloDigital ? leerTasas(supabaseAdmin) : Promise.resolve({})]);
    const items = [];
    for (const crudoItem of b.items as Record<string, unknown>[]) {
      const t = crudoItem && typeof crudoItem === "object" ? limpiarTablero(crudoItem) : null;
      if (!t) return mal("Un tablero del carrito quedó incompleto. Quitalo y armalo de nuevo.", 400, "tablero");
      const tipo_entrega: "digital" | "fisico" = soloDigital || crudoItem.formato === "digital" ? "digital" : "fisico";
      const precio = precioTablero(precios, moneda, tasas, { ...t, tipo_entrega });
      if (precio === null) return mal("Este tablero todavía no está a la venta en tu país.", 400, "sin_precio");
      items.push({ ...t, personalizacion: { ...t.personalizacion, idioma }, tipo_entrega, precio });
    }
    const subtotal = redondear(items.reduce((a, it) => a + it.precio, 0), moneda);

    // ─── Entrega ────────────────────────────────────────────────────────────
    const anyFisico = items.some((it) => it.tipo_entrega === "fisico");
    const esDelivery = anyFisico && b.modalidad === "delivery";
    let direccion: string | null = anyFisico ? "Pickup — Asunción" : null;
    let envio = 0, zona: string | null = null, zonas: DeliveryZona[] | null = null;
    const e = (b.envio && typeof b.envio === "object" ? b.envio : {}) as Record<string, unknown>;
    const calle = dato(e.calle, 200), numero = dato(e.numero, 40), referencia = dato(e.referencia, 300);
    if (esDelivery) {
      const departamento = dato(e.departamento, 80), ciudad = dato(e.ciudad, 80), barrio = dato(e.barrio, 80);
      if (!departamento || !ciudad || !calle || !numero) return mal("Completá la dirección de entrega.");
      const c = await costoEnvio(ciudad);
      envio = c.precio; zona = c.zona; zonas = c.zonas;
      const lat = typeof e.lat === "number" ? e.lat : NaN, lng = typeof e.lng === "number" ? e.lng : NaN;
      direccion = [
        `Delivery — ${departamento}, ${ciudad}${barrio ? `, ${barrio}` : ""}`,
        `Calle: ${calle} ${numero}`,
        referencia && `Referencia: ${referencia}`,
        Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && `Ubicación: https://www.google.com/maps?q=${lat},${lng}`,
      ].filter(Boolean).join(" · ");
    }

    // ─── Cupón (solo Paraguay) ──────────────────────────────────────────────
    let descuento = 0, cuponCodigo: string | null = null;
    if (!soloDigital && typeof b.cuponCodigo === "string" && b.cuponCodigo.trim()) {
      const cupon = await fetchCupon(b.cuponCodigo.slice(0, 60));
      const ev = cupon ? evaluarCupon(cupon, subtotal) : null;
      if (!cupon || !ev?.ok) return mal(ev?.error ?? "Ese cupón ya no está disponible.", 409, "cupon");
      descuento = ev.descuento; cuponCodigo = cupon.codigo;
    }

    const total = redondear(subtotal - descuento + envio, moneda);
    if (Math.abs(total - Number(b.totalVisto)) > 0.01 || !Number.isFinite(Number(b.totalVisto))) {
      // Van los precios vigentes: si en el navegador no cargaron, pedirlos de
      // nuevo desde ahí podría fallar otra vez y la persona no podría comprar.
      return NextResponse.json({
        ok: false, codigo: "precio", error: "Los precios se actualizaron. Revisá el total y confirmá de nuevo.",
        precios: Array.from(precios.values()), zonas, tasas,
      }, { status: 409 });
    }

    // ─── Guardar ────────────────────────────────────────────────────────────
    const factura = b.factura && typeof b.factura === "object" ? (b.factura as Record<string, unknown>) : null;
    const atribucion = b.atribucion && typeof b.atribucion === "object" && JSON.stringify(b.atribucion).length <= 8_000 ? b.atribucion : null;
    const primero = items[0]!;
    const id = crypto.randomUUID();
    const { error: errPedido } = await supabaseAdmin.from("pedidos").insert({
      id, estado: "pendiente",
      // Columnas viejas: repiten el primer tablero para el código que aún las lee.
      producto: primero.producto, nombre_nino: primero.nombre_nino, color_acento: primero.color_acento,
      personalizacion: primero.personalizacion, tipo_entrega: primero.tipo_entrega,
      contacto, direccion, costo_envio: envio, moneda_pedido: moneda, cupon_codigo: cuponCodigo, atribucion,
      envio_zona: zona, envio_calle: esDelivery ? calle : null, envio_numero: esDelivery ? numero : null,
      envio_referencia: esDelivery ? referencia || null : null,
      ruc: factura ? texto(factura.ruc, 40) || null : null,
      razon_social: factura ? texto(factura.razonSocial, 160) || null : null,
    });
    if (errPedido) throw new Error(`pedidos: ${errPedido.message}`);

    const { error: errItems } = await supabaseAdmin.from("pedido_items").insert(items.map(({ precio, ...it }, orden) => ({
      ...it, pedido_id: id, orden,
      precio_pyg: soloDigital ? 0 : precio,
      ...(soloDigital ? { precio_moneda: precio } : {}),
    })));
    if (errItems) {
      await supabaseAdmin.from("pedidos").delete().eq("id", id);   // recién creado acá, sin ítems
      throw new Error(`pedido_items: ${errItems.message}`);
    }
    return NextResponse.json({ ok: true, pedidoId: id });
  } catch (err) {
    console.error("[checkout/pedido]", err);
    return mal("No pudimos guardar tu pedido. Probá de nuevo.", 500);
  }
}
