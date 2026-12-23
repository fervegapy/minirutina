import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { V2_ACTIVO } from "@/lib/iconAssets";
import { COLOR_FINDE, COLORES_SEMANA } from "@/lib/semana";
import FlechaHoy from "@/components/customizer/FlechaHoy";

// Cómo funciona el Tablero Semanal, en tres pasos con dibujos, y qué incluye.
// Reemplaza al "Qué es" de los otros productos: acá la foto ya lo muestra.
const EMOJI: Record<string, string> = { cole: "🏫", futbol: "⚽", abuelos: "👵", arte: "🎨", plaza: "🛝", primos: "👧" };
const TITULO = "text-3xl md:text-4xl font-medium leading-tight tracking-tight";

function Ficha({ id, className = "" }: { id: string; className?: string }) {
  return (
    <span className={`grid place-items-center size-16 rounded-xl bg-white text-3xl ${className}`}>
      {V2_ACTIVO
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`/icons/v2/sin/${id}.png`} alt="" className="size-[84%] object-contain" />
        : EMOJI[id]}
    </span>
  );
}

function Fila({ dia, color, ids, hoy = false }: { dia: string; color: string; ids: string[]; hoy?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 rounded-xl pr-2" style={{ backgroundColor: `color-mix(in srgb, ${color} 35%, white)` }}>
      <span className="flex flex-col items-center justify-center gap-0.5 w-20 h-[4.5rem] rounded-xl text-sm font-semibold" style={{ backgroundColor: color }}>
        {dia}
        {hoy ? <FlechaHoy className="w-16" /> : <span className="size-5 rounded-full bg-white" />}
      </span>
      {ids.map((id) => <Ficha key={id} id={id} className="size-14" />)}
    </span>
  );
}

export default function SemanaExplicacion({ incluye, fondo }: { incluye: string[]; fondo: string }) {
  const semana = COLORES_SEMANA[0].hex;
  return (
    <section className="max-w-5xl mx-auto px-3 md:px-6 pt-3 pb-16 md:pb-24 grid gap-3 md:gap-5">
      <div className="rounded-[2.25rem] bg-white px-6 py-8 md:p-10">
        <h2 className={TITULO}>Cómo funciona</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-6">
          <Paso titulo="Elegís sus actividades" texto="Cole, fútbol, abuelos… lo que haga en la semana.">
            <span className="grid grid-cols-3 gap-2 p-3 rounded-2xl" style={{ backgroundColor: "#f5d78e" }}>
              {["cole", "futbol", "abuelos", "arte", "plaza", "primos"].map((id) => <Ficha key={id} id={id} />)}
            </span>
          </Paso>
          <Paso titulo="Arman la semana juntos" texto="Las fichas se pegan con velcro y se cambian cuando quieran.">
            <span className="grid gap-2">
              <Fila dia="Viernes" color={semana} ids={["cole", "arte"]} />
              <Fila dia="Sábado" color={COLOR_FINDE} ids={["plaza", "primos"]} />
            </span>
          </Paso>
          <Paso titulo="Cada mañana, la flecha HOY" texto="La mueve al día que toca y ya sabe qué viene.">
            <Fila dia="Martes" color={semana} ids={["cole", "futbol"]} hoy />
          </Paso>
        </ol>
      </div>
      <div className="rounded-[2.25rem] px-6 py-8 md:p-10" style={{ backgroundColor: fondo }}>
        <h2 className={TITULO}>Qué incluye</h2>
        <ul className="mt-5 grid gap-3.5 md:grid-cols-2 md:gap-x-10">
          {incluye.map((item) => (
            <li key={item} className="flex items-start gap-3 text-base leading-snug">
              <Check className="mt-px size-5 shrink-0" strokeWidth={2.5} aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <p className="px-6 pt-2 text-base leading-relaxed text-center text-pretty">
        ¿Lo que cuesta es vestirse, cepillarse o ir a dormir?{" "}
        <Link href="/productos/rutinas" className="font-semibold underline underline-offset-4">Mirá el Tablero de Rutinas</Link>
      </p>
    </section>
  );
}

function Paso({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <li>
      <div className="h-44 rounded-3xl bg-[#faf6e7] flex items-center justify-center" aria-hidden>{children}</div>
      <h3 className="mt-4 text-xl font-medium tracking-tight">{titulo}</h3>
      <p className="mt-1 text-base leading-snug text-pretty">{texto}</p>
    </li>
  );
}
