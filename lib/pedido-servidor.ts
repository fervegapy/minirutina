// Todo lo que toca plata se decide acá, en el servidor. El navegador dice QUÉ
// quiere comprar; nunca cuánto cuesta. Solo servidor.
import { supabaseAdmin } from "@/lib/supabase-admin";
import { evaluarCupon, fetchCupon } from "@/lib/cupones";
import { findZonaForCiudad, type DeliveryZona } from "@/lib/delivery";
import { PRECIO_DELIVERY } from "@/lib/precios";
import { UUID_RE } from "@/lib/validar-pedido";
import { isMoneda, precioEn, type Moneda, type PreciosProducto, type Tasas } from "@/lib/mercado";

/** ARS y PYG no usan decimales; BRL y USD sí (centavos). */
export function redondear(n: number, moneda: Moneda): number {
  return moneda === "PYG" || moneda === "ARS" ? Math.round(n) : Math.round(n * 100) / 100;
}

export async function leerPrecios(): Promise<Map<string, PreciosProducto>> {
  const { data, error } = await supabaseAdmin.from("precios").select("*");
  if (error) throw new Error(`precios: ${error.message}`);
  return new Map((data ?? []).map((r) => [r.producto as string, r as PreciosProducto]));
}

/** Precio de un tablero según la lista vigente, o null si no se vende así. */
export function precioTablero(
  precios: Map<string, PreciosProducto>, moneda: Moneda, tasas: Tasas,
  t: { producto: string; tipo_entrega: "fisico" | "digital"; personalizacion: unknown },
): number | null {
  const veinte = t.producto === "recompensas" && (t.personalizacion as { cantidad?: number } | null)?.cantidad === 20;
  return precioEn(precios.get(t.producto), moneda, t.tipo_entrega, veinte, tasas);
}

export async function costoEnvio(ciudad: string): Promise<{ precio: number; zona: string | null; zonas: DeliveryZona[] }> {
  const { data, error } = await supabaseAdmin.from("delivery_zonas").select("*").order("orden", { ascending: true });
  if (error) throw new Error(`delivery_zonas: ${error.message}`);
  const zonas = (data ?? []) as DeliveryZona[];
  const zona = findZonaForCiudad(ciudad, zonas);
  return { precio: zona?.precio ?? PRECIO_DELIVERY, zona: zona?.nombre ?? null, zonas };
}

export interface ItemPedido {
  id: string; producto: string; nombre_nino: string; color_acento: string; personalizacion: unknown;
  tipo_entrega: "fisico" | "digital"; precio_pyg: number | null; precio_moneda: number | null; orden: number;
}

export interface Cotizacion {
  pedido: { id: string; estado: string; contacto: string | null; direccion: string | null };
  items:     ItemPedido[];
  moneda:    Moneda;
  subtotal:  number;
  envio:     number;
  descuento: number;
  total:     number;
  cupon:     { id: string; codigo: string } | null;
  /** El pedido traía un cupón que ya no corre: se cobra sin descuento. */
  cuponVencido: boolean;
}

/**
 * Cuánto vale un pedido guardado. La usan la pantalla de pago y el cobro, así
 * lo que se muestra es siempre lo que se cobra. Los precios salen de los ítems,
 * que guardó el servidor al crear el pedido: si la lista cambia después, se
 * respeta lo que la persona vio.
 */
export async function cotizarPedido(pedidoId: string): Promise<Cotizacion | null> {
  const [{ data: pedido, error: e1 }, { data: filas, error: e2 }] = await Promise.all([
    supabaseAdmin.from("pedidos")
      .select("id, estado, contacto, direccion, costo_envio, cupon_codigo, cupon_descuento, moneda_pedido")
      .eq("id", pedidoId).maybeSingle(),
    supabaseAdmin.from("pedido_items").select("*").eq("pedido_id", pedidoId).order("orden", { ascending: true }),
  ]);
  if (e1 || e2) throw new Error(`cotizar: ${(e1 ?? e2)!.message}`);
  if (!pedido) return null;

  const items = (filas ?? []) as ItemPedido[];
  const moneda: Moneda = isMoneda(pedido.moneda_pedido) ? pedido.moneda_pedido : "PYG";
  const precios = items.map((it) => Number(moneda === "PYG" ? it.precio_pyg : it.precio_moneda) || 0);
  const subtotal = redondear(precios.reduce((a, b) => a + Math.max(0, b), 0), moneda);
  const envio = moneda === "PYG" ? Math.max(0, Number(pedido.costo_envio) || 0) : 0;

  let descuento = 0;
  let cupon: Cotizacion["cupon"] = null;
  let cuponVencido = false;
  // Los cupones son en guaraníes. Un descuento ya reservado para este pedido se
  // respeta aunque el cupón haya vencido desde entonces.
  if (moneda === "PYG") {
    descuento = Math.min(Math.max(0, Number(pedido.cupon_descuento) || 0), subtotal);
    if (descuento === 0 && pedido.cupon_codigo) {
      const c = await fetchCupon(pedido.cupon_codigo);
      const ev = c ? evaluarCupon(c, subtotal) : null;
      if (c && ev?.ok && ev.descuento > 0) { descuento = ev.descuento; cupon = { id: c.id, codigo: c.codigo }; }
      else cuponVencido = true;
    }
  }
  return {
    pedido: { id: pedido.id, estado: pedido.estado, contacto: pedido.contacto, direccion: pedido.direccion },
    items, moneda, subtotal, envio, descuento, cupon, cuponVencido,
    total: redondear(subtotal - descuento + envio, moneda),
  };
}

/**
 * Anota el uso del cupón y guarda el descuento en el pedido, todo junto y una
 * sola vez por pedido. false = el cupón llegó a su límite mientras tanto.
 */
export async function reservarCupon(c: Cotizacion, email: string | null): Promise<boolean> {
  if (!c.cupon) return true;
  const { data, error } = await supabaseAdmin.rpc("reservar_cupon", {
    p_cupon: c.cupon.id, p_pedido: c.pedido.id, p_email: email,
    p_original: c.subtotal + c.envio, p_descuento: c.descuento, p_final: c.total,
  });
  if (error) throw new Error(`reservar_cupon: ${error.message}`);
  return data === true;
}

export const PAGADOS = ["pagado", "en_produccion", "enviado", "entregado"];

/** Una descarga solo sale si el pedido está pagado y el tablero es digital. */
export async function itemDescargable(itemId: string): Promise<ItemPedido | null> {
  const { data: item } = await supabaseAdmin.from("pedido_items").select("*").eq("id", itemId).maybeSingle();
  if (!item || item.tipo_entrega !== "digital") return null;
  const { data: pedido } = await supabaseAdmin.from("pedidos").select("estado").eq("id", item.pedido_id).maybeSingle();
  return pedido && PAGADOS.includes(pedido.estado) ? (item as ItemPedido) : null;
}

const NOMBRE_PRODUCTO: Record<string, string> = {
  rutinas:     "Tablero de Rutinas",
  recompensas: "Tablero de Recompensas",
  semana:      "Tablero Semanal",
};

/** Lo que se lee en la pantalla de dLocal y en su panel. */
export function descripcionPago(c: Cotizacion): string {
  const nro = c.pedido.id.slice(0, 8).toUpperCase();
  const fisico = c.items.some((it) => it.tipo_entrega !== "digital");
  const entrega = !fisico ? "Digital (PDF)" : c.pedido.direccion?.startsWith("Delivery") ? "Impreso + envío" : "Impreso (retiro)";
  const que = c.items.length === 1
    ? `${NOMBRE_PRODUCTO[c.items[0]!.producto] ?? "Tablero"} — ${c.items[0]!.nombre_nino}`
    : `${c.items.length} tableros`;
  return `Pedido #${nro} · ${que} · ${entrega}`.slice(0, 100);
}

/**
 * Lo que tienen que cumplir los dos caminos de pago antes de cobrar: pedido
 * pendiente, con ítems, y el mismo total que la persona tenía en pantalla.
 */
export async function pedidoCobrable(pedidoId: unknown, totalVisto: unknown): Promise<
  { ok: true; c: Cotizacion } | { ok: false; status: number; error: string; codigo?: string }
> {
  if (typeof pedidoId !== "string" || !UUID_RE.test(pedidoId)) return { ok: false, status: 400, error: "Datos del pedido incompletos." };
  const c = await cotizarPedido(pedidoId);
  if (!c || c.items.length === 0) return { ok: false, status: 404, error: "No encontramos este pedido." };
  if (c.pedido.estado !== "pendiente") return { ok: false, status: 409, error: "Este pedido ya fue procesado.", codigo: "procesado" };
  if (typeof totalVisto !== "number" || Math.abs(c.total - totalVisto) > 0.01) {
    return { ok: false, status: 409, error: "Los precios se actualizaron. Recargá la página para ver el total.", codigo: "precio" };
  }
  return { ok: true, c };
}
