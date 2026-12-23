"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import PantallaAviso from "@/components/PantallaAviso";
import { avisosDe } from "@/lib/i18n/avisos";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, inicio } = avisosDe(usePathname());
  useEffect(() => { console.error(error); }, [error]);
  return (
    <PantallaAviso dibujo="respirar" fondo="#c6dbc0" titulo={t.falla} texto={t.fallaTexto}>
      <Button onClick={reset} className="h-14 px-7 rounded-full bg-[#22244e] text-white text-base font-semibold hover:bg-[#22244e]/90">{t.reintentar}</Button>
      <Link href={inicio} className="inline-flex items-center justify-center h-14 px-7 rounded-full bg-white text-base font-semibold hover:bg-white/80">{t.inicio}</Link>
    </PantallaAviso>
  );
}
