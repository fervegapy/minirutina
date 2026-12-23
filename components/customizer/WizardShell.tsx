"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import BotonFeedback from "@/components/feedback/BotonFeedback";
import { cn } from "@/lib/utils";
import { prefijo, type Locale } from "@/lib/i18n";
import s from "./wizard.module.css";

interface Props {
  idioma: Locale;
  /** Lo pasa la página: Logo es un componente de servidor. */
  logo: React.ReactNode;
  /** "Tablero de Rutinas de Mati" */
  tablero: string;
  paso: number;
  /** Pantalla dentro del paso (0 = la primera). Anima el cambio y muestra «Atrás» en el primer paso. */
  pantalla?: number;
  total: number;
  pasoDe: (n: number, total: number) => string;
  titulo: string;
  bajada: string;
  /** Color del panel de este paso. `oscuro` pasa el texto a blanco. */
  fondo: string;
  oscuro?: boolean;
  /** Dibujo chico al lado del título. */
  adorno?: React.ReactNode;
  /** Va arriba de los botones, siempre a la vista. */
  bandeja?: React.ReactNode;
  aviso?: string | null;
  atras: string;
  onAtras: () => void;
  siguiente: string;
  onSiguiente: () => void;
  siguienteDisabled?: boolean;
  /** La pantalla avanza sola al elegir: no lleva botón. */
  sinSiguiente?: boolean;
  children: React.ReactNode;
}

/** Marco común de los personalizadores: progreso, panel de color y botones. */
export default function WizardShell({
  idioma, logo, tablero, paso, pantalla = 0, total, pasoDe, titulo, bajada, fondo, oscuro = false, adorno,
  bandeja, aviso, atras, onAtras, siguiente, onSiguiente, siguienteDisabled, sinSiguiente = false, children,
}: Props) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const orden = paso * 10 + pantalla;
  const anterior = useRef(orden);
  const volviendo = orden < anterior.current;

  // Cada paso arranca arriba, y el lector de pantalla lee el título nuevo.
  useEffect(() => {
    if (anterior.current === orden) return;
    anterior.current = orden;
    window.scrollTo(0, 0);
    h1.current?.focus({ preventScroll: true });
  }, [orden]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#faf6e7] text-[#22244e]">
      <header className="w-full max-w-4xl mx-auto px-5 pt-2">
        <div className="h-14 flex items-center justify-between gap-4">
          <Link href={prefijo(idioma) || "/"} className="flex items-center h-10 shrink-0">{logo}</Link>
          <div className="flex items-center gap-1">
            <BotonFeedback idioma={idioma} />
            <p className="text-sm font-medium tabular-nums whitespace-nowrap">{pasoDe(paso + 1, total)}</p>
          </div>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="h-2.5 flex-1 rounded-full bg-[#22244e]/12 overflow-hidden">
              {i <= paso && <span className={cn(s.tramo, "block h-full rounded-full bg-[#336aea]")} />}
            </span>
          ))}
        </div>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-4xl mx-auto px-3 md:px-5 pt-4 pb-4 overflow-x-clip">
        <div
          className={cn("flex-1 rounded-[2.25rem] px-4 py-7 md:p-10 transition-colors duration-500", oscuro && "text-white")}
          style={{ backgroundColor: fondo }}
        >
          <div key={orden} className={s.paso} style={{ "--desde": volviendo ? "-28px" : "28px" } as React.CSSProperties}>
            <div className="px-2 flex items-center justify-between gap-3">
              <p className="text-sm font-medium truncate">{tablero}</p>
              {adorno}
            </div>
            <h1 ref={h1} tabIndex={-1} className={cn(s.titular, "px-2 mt-1.5 text-[2.25rem] md:text-6xl outline-none")}>{titulo}</h1>
            <p className="px-2 mt-3 mb-6 md:mb-8 text-base md:text-lg leading-snug max-w-lg text-pretty">{bajada}</p>
            {children}
          </div>
        </div>
      </main>

      <div className="sticky bottom-0 z-30 bg-[#faf6e7] pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto px-4 md:px-5">
          {aviso && <p role="alert" className="mb-2 text-sm font-medium text-center text-[#a3281f]">{aviso}</p>}
          {bandeja}
          <div className="flex gap-3">
            {orden > 0 && (
              <Button variant="ghost" onClick={onAtras} className="h-14 px-5 rounded-full text-base font-semibold bg-[#22244e]/8 hover:bg-[#22244e]/15 dark:hover:bg-[#22244e]/15">
                {atras}
              </Button>
            )}
            {!sinSiguiente && <Button
              onClick={onSiguiente}
              disabled={siguienteDisabled}
              className="h-14 px-8 flex-1 md:flex-none md:ml-auto rounded-full text-base font-semibold bg-[#336aea] hover:bg-[#2856c7] text-white disabled:bg-[#22244e]/12 disabled:text-[#22244e]/70 disabled:opacity-100"
            >
              {siguiente}
            </Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Espera del PDF: las piezas que eligió la persona, saltando de a una. */
export function Armando({ texto, children }: { texto: string; children: React.ReactNode[] }) {
  return (
    <div className="py-14 text-center" role="status">
      <div className="flex justify-center gap-2" aria-hidden>
        {children.map((c, i) => (
          <span key={i} className={cn(s.espera, "block relative size-11 md:size-16")} style={{ animationDelay: `${i * 110}ms` }}>{c}</span>
        ))}
      </div>
      <p className="mt-6 text-base font-medium">{texto}</p>
    </div>
  );
}
