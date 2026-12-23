import type { Locale } from "@/lib/i18n";
import { getSemanaDict } from "@/lib/i18n/semana";
import { FLECHA_HOY, ROJO_HOY } from "@/lib/semana";

/** La flecha HOY que viene con el Tablero Semanal. El ancho lo pone quien la usa. */
export default function FlechaHoy({ className, ancho, idioma = "es" }: { className?: string; ancho?: number; idioma?: Locale }) {
  const texto = getSemanaDict(idioma).hoy;
  return (
    <svg viewBox="0 0 330 160" className={className} style={ancho ? { width: ancho, height: (ancho * 160) / 330 } : undefined} aria-hidden>
      <path d={FLECHA_HOY} fill={ROJO_HOY} stroke="#ffffff" strokeWidth={10} strokeLinejoin="round" />
      <text x="124" y={texto.length > 4 ? 98 : texto.length > 3 ? 102 : 105} textAnchor="middle" fontSize={texto.length > 4 ? 52 : texto.length > 3 ? 62 : 70} fontWeight="700" fill="#ffffff" fontFamily="inherit">{texto}</text>
    </svg>
  );
}
