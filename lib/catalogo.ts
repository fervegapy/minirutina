// Productos a la venta con su fila de precios, para el sitemap y llms.txt.
import { supabase } from "@/lib/supabase";
import { productos, SEMANA_VISIBLE, type Producto } from "@/lib/productos";
import type { PreciosProducto } from "@/lib/mercado";

export async function leerCatalogo(): Promise<{ producto: Producto; precios: PreciosProducto | null }[]> {
  const [{ data: cfg }, { data: filas }] = await Promise.all([
    supabase.from("productos_config").select("producto, activo"),
    supabase.from("precios").select("*"),
  ]);
  return Object.values(productos)
    .filter((p) => (p.slug !== "semana" || SEMANA_VISIBLE) && !cfg?.some((c) => c.producto === p.slug && c.activo === false))
    .map((producto) => ({
      producto,
      precios: (filas?.find((f) => f.producto === producto.slug) ?? null) as PreciosProducto | null,
    }));
}
