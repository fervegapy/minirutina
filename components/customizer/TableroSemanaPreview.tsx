import type { ReactNode } from "react";
import localFont from "next/font/local";
import { DIAS_LARGOS, LUGARES_POR_DIA } from "@/lib/semana";

// Las mismas tipografías que el PDF de los tableros.
const figtree = localFont({ src: "../../public/fonts/Figtree-Bold.woff", weight: "700", display: "swap" });
const kg = localFont({ src: "../../public/fonts/KGPrimaryPenmanship.ttf", display: "swap" });

// Tablero A3 en miniatura, como se imprime: vacío, con un velcro en cada
// lugar. Si se pasan `filas`, muestra un ejemplo de cómo podría quedar armado.
// `ancho` (en px) escala todo, para la vista chica y la ampliada.
export default function TableroSemanaPreview({
  nombre,
  color,
  filas,
  ancho = 288,
  dibujo,
}: {
  nombre: string;
  color: string;
  filas?: { id: string; emoji: string }[][];
  ancho?: number;
  /** Dibuja una ficha (la ilustración del personaje elegido). Sin esto, o si devuelve null, va el emoji. */
  dibujo?: (id: string) => ReactNode;
}) {
  const tinte = (pct: number) => `color-mix(in srgb, ${color} ${pct}%, white)`;
  const u = ancho / 288; // 1 = tamaño de referencia
  return (
    <div
      className="bg-white border border-[#e5e7eb] rounded-lg flex flex-col"
      style={{ width: ancho, aspectRatio: "297 / 420", padding: `${12 * u}px ${8 * u}px ${8 * u}px` }}
    >
      <p className={`${kg.className} text-center leading-none text-[#7A9080]`} style={{ fontSize: 18 * u }}>La semana de</p>
      <p className={`${figtree.className} text-center leading-tight text-[#3D5240] truncate`} style={{ fontSize: 36 * u, marginBottom: 8 * u }}>
        {nombre.trim() || "…"}
      </p>
      <div className="flex-1 flex flex-col" style={{ gap: 4 * u }}>
        {DIAS_LARGOS.map((dia, i) => (
          <div
            key={dia}
            className="flex-1 flex items-center"
            style={{ backgroundColor: tinte(i >= 5 ? 45 : 22), gap: 3 * u, padding: `0 ${4 * u}px`, borderRadius: 5 * u }}
          >
            <span
              className={`${figtree.className} h-[70%] shrink-0 bg-white text-[#3D5240] flex items-center justify-center`}
              style={{ width: 54 * u, fontSize: 10.5 * u, borderRadius: 4 * u }}
            >
              {dia}
            </span>
            {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
              const ficha = filas?.[i]?.[j];
              return (
                <span
                  key={j}
                  className="flex-1 aspect-square max-h-[80%] flex items-center justify-center leading-none"
                  style={{
                    borderRadius: 3 * u,
                    fontSize: 17 * u,
                    ...(ficha
                      ? { backgroundColor: "#fff", border: "1px solid #ddd" }
                      : { backgroundColor: tinte(8), border: `1px dashed ${tinte(70)}` }),
                  }}
                >
                  {ficha ? dibujo?.(ficha.id) ?? ficha.emoji : <span className="w-[30%] aspect-square rounded-full bg-white border border-[#e2e2e2]" />}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
