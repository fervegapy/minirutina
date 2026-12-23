"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CartBadge from "@/components/landing/CartBadge";
import { useCarrito } from "@/lib/carrito";
import { cn } from "@/lib/utils";

/**
 * La acción principal del header, una sola a la vez:
 *   - con tableros en el carrito → el carrito (lleva al checkout);
 *   - sin carrito, en la home → "Personalizar tablero", recién cuando las
 *     tarjetas de producto quedaron arriba: antes, el hero y cada tarjeta ya
 *     tienen ese mismo botón a la vista.
 * `children` es el selector de país: en celular le deja su lugar al botón,
 * porque los dos no entran.
 */
export default function AccionesHeader({ cta, carrito, children }: {
  /** Texto del botón. Sin él (producto, legales) solo aparece el carrito. */
  cta?: string;
  carrito: string;
  children: React.ReactNode;
}) {
  const { count } = useCarrito();
  const [productosPasados, setProductosPasados] = useState(false);

  useEffect(() => {
    const productos = cta ? document.getElementById("productos") : null;
    if (!productos) return;
    const obs = new IntersectionObserver(
      ([e]) => setProductosPasados(!e.isIntersecting && e.boundingClientRect.top < 0),
      { rootMargin: "-64px 0px 0px 0px" }, // el alto del header fijo
    );
    obs.observe(productos);
    return () => obs.disconnect();
  }, [cta]);

  const mostrarCta = !!cta && count === 0 && productosPasados;

  return (
    <div className="flex items-center gap-2">
      <div className={cn(mostrarCta && "hidden sm:block")}>{children}</div>
      {mostrarCta && (
        <Link
          href="#productos"
          className="inline-flex items-center h-10 px-5 rounded-full bg-[#336aea] text-sm font-semibold text-white hover:bg-[#2856c7] transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#22244e]"
        >
          {cta}
        </Link>
      )}
      <CartBadge etiqueta={carrito} />
    </div>
  );
}
