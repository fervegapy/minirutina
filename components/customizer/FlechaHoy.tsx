import { FLECHA_HOY, ROJO_HOY } from "@/lib/semana";

/** La flecha HOY que viene con el Tablero Semanal. El ancho lo pone quien la usa. */
export default function FlechaHoy({ className, ancho }: { className?: string; ancho?: number }) {
  return (
    <svg viewBox="0 0 330 160" className={className} style={ancho ? { width: ancho, height: (ancho * 160) / 330 } : undefined} aria-hidden>
      <path d={FLECHA_HOY} fill={ROJO_HOY} stroke="#ffffff" strokeWidth={10} strokeLinejoin="round" />
      <text x="124" y="105" textAnchor="middle" fontSize="70" fontWeight="700" fill="#ffffff" fontFamily="inherit">HOY</text>
    </svg>
  );
}
