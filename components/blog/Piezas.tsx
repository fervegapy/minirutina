// Las piezas con que se arma un artículo: pasos, ejemplos, consejos, tablas…
// Planas: color, borde y tamaño, sin sombras ni degradados.
import { Check, Lightbulb, Stethoscope, X } from "lucide-react";
import type { Pieza } from "@/lib/blog";
import { cn } from "@/lib/utils";
import IconoBlog from "./iconos";

const TARJETA = "rounded-xl border border-[#e5e7eb] bg-white";
const CHICO = "text-base leading-relaxed";

export function Destacado({ icono, titulo, color, children }: { icono: React.ReactNode; titulo?: string; color?: string; children: React.ReactNode }) {
  return (
    <aside className={cn("flex gap-3.5 rounded-xl p-5 md:gap-4 md:p-6", !color && "border border-[#22244e]/25")} style={{ backgroundColor: color }}>
      <span className="mt-0.5 shrink-0 [&_svg]:size-6">{icono}</span>
      <div className={CHICO}>
        {titulo && <p className="font-semibold">{titulo}</p>}
        <p className="text-pretty">{children}</p>
      </div>
    </aside>
  );
}

export default function PiezaBlog({ p, color }: { p: Pieza; color: string }) {
  if (typeof p === "string") return <p className="text-pretty">{p}</p>;

  if ("pasos" in p) return (
    <ol className="space-y-5">
      {p.pasos.map(([titulo, texto], i) => (
        <li key={titulo} className="flex gap-4">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-medium" style={{ backgroundColor: color }}>{i + 1}</span>
          <div className="pt-1.5 leading-relaxed">
            <h3 className="font-sans font-semibold">{titulo}</h3>
            <p className="text-pretty">{texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );

  if ("puntos" in p) return (
    <ul className="space-y-3 leading-relaxed">
      {p.puntos.map((x) => (
        <li key={x} className="flex gap-3">
          <span aria-hidden className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: color }}><Check className="size-3.5" strokeWidth={3} /></span>
          <span className="text-pretty">{x}</span>
        </li>
      ))}
    </ul>
  );

  if ("errores" in p) return (
    <ul className={cn(TARJETA, "divide-y divide-[#e5e7eb] px-5 md:px-6")}>
      {p.errores.map(([titulo, texto]) => (
        <li key={titulo} className={cn("flex gap-3.5 py-4", CHICO)}>
          <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f6cfc5]"><X className="size-3.5" strokeWidth={3} /></span>
          <div>
            <h3 className="font-sans font-semibold">{titulo}</h3>
            <p className="text-pretty">{texto}</p>
          </div>
        </li>
      ))}
    </ul>
  );

  if ("secuencia" in p) return (
    <figure className={cn(TARJETA, "p-5 md:p-6")}>
      <figcaption className="text-base font-semibold">{p.secuencia.titulo}</figcaption>
      <ol className="mt-4 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-6">
        {p.secuencia.items.map(([icono, texto], i) => (
          <li key={texto} className="text-center text-sm font-medium leading-snug">
            <span className="mx-auto mb-2 flex size-16 items-center justify-center rounded-full" style={{ backgroundColor: color }}><IconoBlog id={icono} className="size-7" /></span>
            {i + 1}. {texto}
          </li>
        ))}
      </ol>
    </figure>
  );

  if ("frases" in p) return (
    <div className={cn(TARJETA, "overflow-hidden")}>
      <table className="w-full table-fixed text-left text-[0.9375rem] leading-normal md:text-base">
        <thead>
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold md:px-6">{p.frases.antes}</th>
            <th scope="col" className="px-4 py-3 font-semibold md:px-6" style={{ backgroundColor: color }}>{p.frases.despues}</th>
          </tr>
        </thead>
        <tbody>
          {p.frases.filas.map(([antes, despues]) => (
            <tr key={antes} className="border-t border-[#22244e]/10 align-top">
              <td className="px-4 py-4 text-[#22244e]/75 md:px-6">{antes}</td>
              <td className="px-4 py-4 font-medium md:px-6" style={{ backgroundColor: color }}>{despues}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if ("consejo" in p) return <Destacado icono={<Lightbulb aria-hidden />} titulo={p.consejo.titulo} color={color}>{p.consejo.texto}</Destacado>;
  if ("consulta" in p) return <Destacado icono={<Stethoscope aria-hidden />}>{p.consulta}</Destacado>;

  if ("opciones" in p) return (
    <div className="grid gap-4 sm:grid-cols-2">
      {p.opciones.map(([numero, titulo, texto]) => (
        <div key={numero} className={cn(TARJETA, "p-5 md:p-6", CHICO)}>
          <p aria-hidden className="font-display text-6xl font-medium leading-none">{numero}</p>
          <h3 className="mt-4 font-sans font-semibold"><span className="sr-only">{numero}: </span>{titulo}</h3>
          <p className="text-pretty">{texto}</p>
        </div>
      ))}
    </div>
  );

  if ("ideas" in p) return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {p.ideas.map(([icono, texto]) => (
        <li key={texto} className="rounded-xl p-4 text-base font-medium leading-snug md:p-5" style={{ backgroundColor: color }}>
          <IconoBlog id={icono} className="mb-5 size-7" />
          {texto}
        </li>
      ))}
    </ul>
  );

  if ("semana" in p) return (
    <figure className={cn(TARJETA, "overflow-hidden text-sm md:text-base")}>
      <figcaption className="px-4 py-3.5 text-base font-semibold md:px-6">{p.semana.titulo}</figcaption>
      <ul>
        {p.semana.dias.map(([dia, cosas], i) => (
          // El finde va en verde, igual que en el Tablero Semanal.
          <li key={dia} className={cn("grid grid-cols-[5.25rem_1fr_1fr] items-center gap-2 border-t border-[#22244e]/10 px-4 py-2.5 md:grid-cols-[8rem_1fr_1fr] md:px-6", i > 4 && "bg-[#c6dbc0]")}>
            <span className="font-semibold">{dia}</span>
            {cosas.map(([icono, texto]) => (
              <span key={texto} className="flex min-w-0 items-center gap-2"><IconoBlog id={icono} className="size-5 shrink-0" />{texto}</span>
            ))}
          </li>
        ))}
      </ul>
    </figure>
  );

  const { columnas, filas } = p.tabla;
  return (
    <>
      {/* En el celular cada opción es una tarjeta: cuatro columnas no entran en 375 px. */}
      <div className="space-y-4 md:hidden">
        {filas.map(([opcion, ...celdas]) => (
          <div key={opcion} className={cn(TARJETA, "p-5", CHICO)}>
            <h3 className="text-lg font-medium">{opcion}</h3>
            <dl className="mt-3 space-y-2.5">
              {celdas.map((c, i) => <div key={c}><dt className="text-sm font-semibold">{columnas[i + 1]}</dt><dd>{c}</dd></div>)}
            </dl>
          </div>
        ))}
      </div>
      <div className={cn(TARJETA, "hidden overflow-hidden md:block")}>
        <table className="w-full text-left text-base leading-normal">
          <thead style={{ backgroundColor: color }}><tr>{columnas.map((c) => <th key={c} scope="col" className="px-5 py-3.5 font-semibold">{c}</th>)}</tr></thead>
          <tbody>
            {filas.map(([opcion, ...celdas]) => (
              <tr key={opcion} className="align-top not-first:border-t border-[#e5e7eb]">
                <th scope="row" className="px-5 py-4 font-semibold">{opcion}</th>
                {celdas.map((c) => <td key={c} className="px-5 py-4">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
