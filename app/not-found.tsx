"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PantallaAviso from "@/components/PantallaAviso";
import { avisosDe } from "@/lib/i18n/avisos";

export default function NotFound() {
  const { t, inicio } = avisosDe(usePathname());
  return (
    <PantallaAviso dibujo="perdidos" fondo="#f5d78e" titulo={t.perdido} texto={t.perdidoTexto}>
      <Link href={inicio} className="inline-flex items-center justify-center h-14 px-7 rounded-full bg-[#22244e] text-white text-base font-semibold hover:bg-[#22244e]/90">{t.inicio}</Link>
    </PantallaAviso>
  );
}
