"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCarrito } from "@/lib/carrito";

/**
 * Cart icon + count for the public header. Renders nothing while the cart is
 * empty so a brand-new visitor doesn't see a "0". Click → goes to /checkout (which IS the cart view).
 */
export default function CartBadge({ etiqueta = "Carrito" }: { etiqueta?: string }) {
  const { count } = useCarrito();

  if (count === 0) return null;   // hide the whole icon when empty — keep the header clean

  return (
    <Link
      href="/checkout"
      aria-label={`${etiqueta} · ${count}`}
      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#336aea] text-white hover:bg-[#2856c7] transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#22244e]"
    >
      <ShoppingBag className="w-5 h-5" aria-hidden />
      <span className="text-sm font-semibold tabular-nums">{count}</span>
    </Link>
  );
}
