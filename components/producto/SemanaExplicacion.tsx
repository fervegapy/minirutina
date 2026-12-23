import type { ReactNode } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { V2_ACTIVO } from "@/lib/iconAssets";
import { COLOR_FINDE, COLORES_SEMANA } from "@/lib/semana";
import { prefijo, type Locale } from "@/lib/i18n";
import { getSemanaDict } from "@/lib/i18n/semana";
import FlechaHoy from "@/components/customizer/FlechaHoy";

// Cómo funciona el Tablero Semanal, en tres pasos con dibujos, y qué incluye.
// Reemplaza al "Qué es" de los otros productos: acá la foto ya lo muestra.
const EMOJI: Record<string, string> = { cole: "🏫", futbol: "⚽", abuelos: "👵", arte: "🎨", plaza: "🛝", primos: "👧" };
type Texto = { titulo: string; texto: string };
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

function Fila({ idioma, dia, color, ids, hoy = false }: { idioma: Locale; dia: string; color: string; ids: string[]; hoy?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 rounded-xl pr-2" style={{ backgroundColor: `color-mix(in srgb, ${color} 35%, white)` }}>
      <span className="flex flex-col items-center justify-center gap-0.5 w-20 h-[4.5rem] rounded-xl text-sm tracking-tight font-semibold" style={{ backgroundColor: color }}>
        {dia}
        {hoy ? <FlechaHoy idioma={idioma} className="w-16" /> : <span className="size-5 rounded-full bg-white" />}
      </span>
      {ids.map((id) => <Ficha key={id} id={id} className="size-14" />)}
    </span>
  );
}

export default function SemanaExplicacion({ incluye, fondo, idioma, digital }: { incluye: string[]; fondo: string; idioma: Locale; digital: boolean }) {
  const t = getSemanaDict(idioma);
  const [elegir, armar, hoy] = t.comoPasos as [Texto, Texto, Texto];
  const segundo = digital ? t.comoDigital : armar;
  const semana = COLORES_SEMANA[0].hex;
  return (
    <section className="max-w-5xl mx-auto px-3 md:px-6 pt-3 pb-16 md:pb-24 grid gap-3 md:gap-5">
      <div className="rounded-[2.25rem] bg-white px-6 py-8 md:p-10">
        <h2 className={TITULO}>{t.como}</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-6">
          <Paso {...elegir}>
            <span className="grid grid-cols-3 gap-2 p-3 rounded-2xl" style={{ backgroundColor: "#f5d78e" }}>
              {["cole", "futbol", "abuelos", "arte", "plaza", "primos"].map((id) => <Ficha key={id} id={id} />)}
            </span>
          </Paso>
          <Paso {...segundo}>
            <span className="grid gap-2">
              <Fila idioma={idioma} dia={t.diasLargos[4]!} color={semana} ids={["cole", "arte"]} />
              <Fila idioma={idioma} dia={t.diasLargos[5]!} color={COLOR_FINDE} ids={["plaza", "primos"]} />
            </span>
          </Paso>
          <Paso {...hoy}>
            <Fila idioma={idioma} dia={t.diasLargos[1]!} color={semana} ids={["cole", "futbol"]} hoy />
          </Paso>
        </ol>
      </div>
      <div className="rounded-[2.25rem] px-6 py-8 md:p-10" style={{ backgroundColor: fondo }}>
        <h2 className={TITULO}>{t.incluye}</h2>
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
        {t.otroProducto}{" "}
        <Link href={`${prefijo(idioma)}/productos/rutinas`} className="font-semibold underline underline-offset-4">{t.otroProductoLink}</Link>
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
