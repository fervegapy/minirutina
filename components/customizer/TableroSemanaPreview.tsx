import type { ReactNode } from "react";
import localFont from "next/font/local";
import FlechaHoy from "./FlechaHoy";
import s from "./wizard.module.css";
import type { Locale } from "@/lib/i18n";
import { getSemanaDict } from "@/lib/i18n/semana";
import { getPdfTextos } from "@/lib/i18n/compra";
import { COLOR_FINDE, LUGARES_POR_DIA, esFinde } from "@/lib/semana";

// Las mismas tipografías que el PDF de los tableros.
const figtree = localFont({ src: "../../public/fonts/Figtree-Bold.woff", weight: "700", display: "swap" });
const kg = localFont({ src: "../../public/fonts/KGPrimaryPenmanship.ttf", display: "swap" });

// Tablero A3 en miniatura, con las mismas medidas que components/pdf/SemanaPDF.tsx:
// vacío, con un velcro en cada lugar. Si se pasan `filas`, muestra un ejemplo de
// cómo podría quedar armado. `ancho` (en px) escala todo.
export default function TableroSemanaPreview({
  idioma = "es",
  nombre,
  color,
  filas,
  ancho = 288,
  dibujo,
  carita,
  marca = false,
  animado = false,
}: {
  idioma?: Locale;
  nombre: string;
  color: string;
  filas?: { id: string; emoji: string }[][];
  ancho?: number;
  /** Dibuja una ficha (la ilustración del personaje elegido). Sin esto, o si devuelve null, va el emoji. */
  dibujo?: (id: string) => ReactNode;
  /** La cabeza del nene o la nena, para el encabezado. */
  carita?: ReactNode;
  /** Marca de agua encima, para la vista en grande. */
  marca?: boolean;
  /** Cada ficha nueva entra con un saltito. */
  animado?: boolean;
}) {
  const t = getSemanaDict(idioma);
  const mm = ancho / 297;
  const velcro = { width: 11.5 * mm, height: 11.5 * mm };
  const largo = Math.max(nombre.trim().length, 1);
  return (
    <div
      className="relative select-none [&_img]:pointer-events-none [&_img]:[-webkit-touch-callout:none] bg-white border border-[#e5e7eb] rounded-lg flex flex-col overflow-hidden"
      style={{ width: ancho, aspectRatio: "297 / 420", padding: `0 ${9 * mm}px ${9 * mm}px` }}
    >
      <div className="flex items-center justify-center shrink-0" style={{ height: 84 * mm, gap: 9 * mm }}>
        {carita && <span className="block shrink-0" style={{ width: 56 * mm, height: 56 * mm }}>{carita}</span>}
        <div className="min-w-0">
          <p className={`${kg.className} leading-none`} style={{ fontSize: 13.4 * mm, color: `color-mix(in srgb, ${color} 62%, black)` }}>{t.semanaDe}</p>
          <p className={`${figtree.className} leading-tight tracking-tight text-[#22244e] truncate`} style={{ fontSize: Math.min(32, 110 / (largo * 0.58)) * mm }}>
            {nombre.trim() || "…"}
          </p>
        </div>
      </div>
      <div className="flex-1 flex flex-col min-h-0" style={{ gap: 3.2 * mm }}>
        {t.diasLargos.map((dia, i) => (
          <div
            key={dia}
            className="flex-1 min-h-0 flex items-center"
            style={{ backgroundColor: `color-mix(in srgb, ${esFinde(i) ? COLOR_FINDE : color} 30%, white)`, borderRadius: 8 * mm }}
          >
            <span
              className={`${figtree.className} h-full shrink-0 text-[#22244e] relative flex flex-col items-center leading-none`}
              style={{ width: 44 * mm, paddingTop: 8.5 * mm, fontSize: 6.7 * mm, borderRadius: 8 * mm, backgroundColor: esFinde(i) ? COLOR_FINDE : color }}
            >
              {dia}
              <span className="absolute rounded-full bg-white" style={{ ...velcro, top: 21.5 * mm, left: 16.25 * mm }} />
              {filas && i === 1 && <span className="absolute" style={{ top: 18.5 * mm, left: 4 * mm }}><FlechaHoy idioma={idioma} ancho={36 * mm} /></span>}
            </span>
            <span className="flex-1 flex items-center justify-evenly">
              {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
                const ficha = filas?.[i]?.[j];
                return (
                  <span
                    key={ficha ? ficha.id : j}
                    className={`flex items-center justify-center leading-none ${ficha ? "bg-white" : ""} ${ficha && animado ? s.salta : ""}`}
                    style={{ width: 33 * mm, height: 33 * mm, fontSize: 20 * mm, borderRadius: 5 * mm }}
                  >
                    {ficha ? dibujo?.(ficha.id) ?? ficha.emoji : <span className="rounded-full bg-white" style={velcro} />}
                  </span>
                );
              })}
            </span>
          </div>
        ))}
      </div>
      {marca && (
        <span aria-hidden className={`${figtree.className} absolute inset-0 overflow-hidden pointer-events-none flex flex-col justify-around`}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="block whitespace-nowrap -ml-[30%] -rotate-[18deg] tracking-widest" style={{ fontSize: 10 * mm, color: i % 2 ? "rgb(34 36 78 / 0.24)" : "rgb(34 36 78 / 0.16)" }}>
              {`${getPdfTextos(idioma).vistaPrevia} · mini rutina · `.repeat(5)}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
