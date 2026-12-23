// El hero: una casa abierta con la misma familia en tres momentos del día.
// A la mañana, a la noche y saliendo al cole. A propósito no muestra los
// tableros: esos aparecen enseguida, en las tarjetas de producto.
//
// Las medidas están en unidades del viewBox (400 × 446) y se pasan a
// porcentaje, así la escena entera escala junta.
import Image from "next/image";
import { cn } from "@/lib/utils";
import s from "./home.module.css";

const ANCHO = 400;
const ALTO = 446;
const TECHO = "#dc8064";
const TEJAS = "#c56a4f";

// x: borde izquierdo · piso: dónde apoya · w: ancho en la escena.
const PERSONAS = [
  { src: "levantarse-nino", w: 640, h: 778, x: 58, piso: 262, ancho: 103, espera: 0 },
  { src: "cuento-nina", w: 760, h: 690, x: 211, piso: 262, ancho: 152, espera: 90 },
  { src: "zapatos-nino", w: 460, h: 524, x: 42, piso: 414, ancho: 76, espera: 180 },
  { src: "busca-papa", w: 560, h: 734, x: 126, piso: 414, ancho: 99, espera: 240 },
  { src: "vestirse-nina", w: 420, h: 693, x: 238, piso: 414, ancho: 63, espera: 300 },
];

export default function Casa({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full aspect-[400/446]", className)} aria-hidden>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="absolute inset-0 w-full h-full">
        <ellipse cx="200" cy="425" rx="200" ry="21" fill="#a8c5a0" />
        {/* Techo y chimenea */}
        <rect x="298" y="26" width="30" height="66" rx="4" fill="#22244e" />
        <path d="M20 104 200 12l180 92Z" fill={TECHO} stroke={TECHO} strokeWidth="16" strokeLinejoin="round" />
        {/* Tejas: filas de curvas corridas media teja */}
        <pattern id="tejas" width="24" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 3a12 9 0 0 0 24 0M-12 16a12 9 0 0 0 24 0a12 9 0 0 0 24 0" fill="none" stroke={TEJAS} strokeWidth="2.5" strokeLinecap="round" />
        </pattern>
        <path d="M20 104 200 12l180 92Z" fill="url(#tejas)" />
        <circle cx="200" cy="66" r="19" fill="#f5d78e" stroke={TECHO} strokeWidth="8" />
        <path d="M200 47v38M181 66h38" stroke={TECHO} strokeWidth="4" />
        {/* Paredes */}
        <rect x="24" y="106" width="352" height="318" rx="10" fill="#fff" />
        {/* Mañana */}
        <rect x="32" y="116" width="164" height="150" rx="8" fill="#fbeec6" />
        <path d="M32 252h164v6a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8Z" fill="#ecd9a0" />
        {/* Noche */}
        <rect x="204" y="116" width="164" height="150" rx="8" fill="#b9c7ee" />
        <path d="M204 252h164v6a8 8 0 0 1-8 8H212a8 8 0 0 1-8-8Z" fill="#98a9dc" />
        <rect x="214" y="124" width="32" height="32" rx="5" fill="#22244e" stroke="#fff" strokeWidth="4" />
        <path d="M231 131a8.5 8.5 0 1 0 6.5 13 9 9 0 0 1-6.5-13Z" fill="#f5d78e" />
        {/* Salida */}
        <rect x="32" y="274" width="336" height="144" rx="8" fill="#dfe9da" />
        <path d="M32 404h336v6a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8Z" fill="#c1d3ba" />
        <path d="M308 404v-94a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v94Z" fill="#336aea" />
        <rect x="318" y="313" width="32" height="30" rx="4" fill="#fbeec6" />
        <circle cx="317" cy="362" r="3.5" fill="#f5d78e" />
        <circle cx="84" cy="304" r="15" fill="#fff" />
        <path d="M84 296v8h6" fill="none" stroke="#22244e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {PERSONAS.map((p) => {
        const alto = (p.ancho * p.h) / p.w;
        return (
          <div
            key={p.src}
            className={cn(s.persona, "absolute")}
            style={{
              left: `${(p.x / ANCHO) * 100}%`,
              top: `${((p.piso - alto) / ALTO) * 100}%`,
              width: `${(p.ancho / ANCHO) * 100}%`,
              animationDelay: `${p.espera}ms`,
            }}
          >
            <Image src={`/home/familia-${p.src}.webp`} alt="" width={p.w} height={p.h} sizes="(min-width: 768px) 220px, 40vw" quality={90} priority className="w-full h-auto" />
          </div>
        );
      })}
    </div>
  );
}
