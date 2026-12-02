import localFont from "next/font/local";
import { DIAS_LARGOS, LUGARES_POR_DIA } from "@/lib/semana";

// Las mismas tipografías que el PDF de los tableros.
const figtree = localFont({ src: "../../public/fonts/Figtree-Bold.woff", weight: "700", display: "swap" });
const kg = localFont({ src: "../../public/fonts/KGPrimaryPenmanship.ttf", display: "swap" });

// Tablero A3 en miniatura, como se imprime: vacío, con un velcro en cada
// lugar. Si se pasan `filas`, muestra un ejemplo de cómo podría quedar armado.
export default function TableroSemanaPreview({
  nombre,
  color,
  filas,
}: {
  nombre: string;
  color: string;
  filas?: string[][];
}) {
  const tinte = (pct: number) => `color-mix(in srgb, ${color} ${pct}%, white)`;
  return (
    <div
      className="bg-white border border-[#e5e7eb] rounded-lg px-2 pt-3 pb-2 flex flex-col"
      style={{ aspectRatio: "297 / 420" }}
    >
      <p className={`${kg.className} text-center text-[15px] leading-none text-[#7A9080]`}>La semana de</p>
      <p className={`${figtree.className} text-center text-[30px] leading-tight text-[#3D5240] mb-2 truncate`}>
        {nombre.trim() || "…"}
      </p>
      <div className="flex-1 flex flex-col gap-1">
        {DIAS_LARGOS.map((dia, i) => (
          <div
            key={dia}
            className="flex-1 flex items-center gap-[3px] px-1 rounded-[5px]"
            style={{ backgroundColor: tinte(i >= 5 ? 45 : 22) }}
          >
            <span
              className={`${figtree.className} w-[46px] h-[70%] shrink-0 bg-white rounded-[4px] text-[9px] text-[#3D5240] flex items-center justify-center`}
            >
              {dia}
            </span>
            {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
              const emoji = filas?.[i]?.[j];
              return (
                <span
                  key={j}
                  className="flex-1 aspect-square max-h-[80%] rounded-[3px] flex items-center justify-center text-[11px]"
                  style={
                    emoji
                      ? { backgroundColor: "#fff", border: "1px solid #ddd" }
                      : { backgroundColor: tinte(8), border: `1px dashed ${tinte(70)}` }
                  }
                >
                  {emoji ?? <span className="w-[30%] aspect-square rounded-full bg-white border border-[#e2e2e2]" />}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
