import Image from "next/image";
import type { ReactNode } from "react";

/** Pantalla completa para avisos: página no encontrada o algo que falló. */
export default function PantallaAviso({ dibujo, titulo, texto, fondo, children }: {
  /** Archivo de public/home/2b, sin extensión (560 × 560). */
  dibujo: string; titulo: string; texto: string; fondo: string; children: ReactNode;
}) {
  return (
    <main className="min-h-dvh flex flex-col bg-[#faf6e7] text-[#22244e] p-3 md:p-5">
      <div className="flex-1 rounded-[2.25rem] px-6 py-12 text-center flex flex-col items-center justify-center" style={{ backgroundColor: fondo }}>
        <Image src={`/home/2b/${dibujo}.webp`} alt="" width={560} height={560} sizes="260px" priority className="w-52 md:w-64 h-auto" />
        <h1 className="mt-6 font-display text-[2.25rem] md:text-6xl font-medium leading-[1.04] tracking-tight text-balance">{titulo}</h1>
        <p className="mt-4 max-w-md text-base md:text-lg leading-relaxed text-pretty">{texto}</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">{children}</div>
      </div>
    </main>
  );
}
