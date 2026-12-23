"use client";

// Precio del detalle de producto en la moneda del visitante.
//
// La página es estática (una por variante), así que el servidor no sabe en
// qué moneda mirar: manda todas las columnas de `precios` y acá se elige con
// la cookie que pone el middleware. Hasta montar no se muestra nada, para no
// pintar Gs. a un visitante de Brasil y cambiarlo un instante después.
import { useEffect, useState } from "react";
import {
  formatPrecio,
  getMonedaClient,
  precioEn,
  vendeImpreso,
  type Moneda,
  type PreciosProducto,
  type Tasas,
} from "@/lib/mercado";
import { cn } from "@/lib/utils";

// Se usa en /es, /en y /pt. Afuera de Paraguay se vende solo el digital; a quien
// está en Paraguay y lee en otro idioma le mostramos los dos, igual que el checkout.
export default function PrecioProducto({
  precios,
  tasas = {},
  t,
  barra = false,
}: {
  precios: PreciosProducto | null;
  // Tipo de cambio del día para calcular ARS/BRL desde el USD.
  tasas?: Tasas;
  t: { etiquetaPrecio: string; impreso: string; digital: string };
  /** La barra de abajo del celular: más chico y con la etiqueta siempre. */
  barra?: boolean;
}) {
  const [moneda, setMoneda] = useState<Moneda | null>(null);
  useEffect(() => setMoneda(getMonedaClient()), []);
  const de = (tipo: "fisico" | "digital") => {
    const v = moneda && precioEn(precios, moneda, tipo, false, tasas);
    return moneda && v ? formatPrecio(v, moneda) : null;
  };
  const NUMERO = "font-display font-medium tabular-nums whitespace-nowrap";
  const digital = de("digital");
  const impreso = moneda && vendeImpreso(moneda) ? de("fisico") : null;

  if (impreso && digital) {
    return (
      <dl className={cn("grid grid-cols-[auto_auto] items-baseline justify-start", barra ? "gap-x-2 gap-y-1" : "gap-x-4 gap-y-1.5")}>
        {[[t.impreso, impreso], [t.digital, digital]].map(([rotulo, precio]) => (
          <div key={rotulo} className="contents">
            <dt className={barra ? "text-sm" : "text-base"}>{rotulo}</dt>
            <dd className={cn(NUMERO, barra ? "text-base" : "text-3xl tracking-tight")}>{precio}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <p aria-busy={!moneda}>
      {barra && <span className="block text-sm">{t.etiquetaPrecio}</span>}
      <span className={cn(NUMERO, "block", barra ? "text-xl" : "text-4xl tracking-tight")}>{digital ?? "\u00a0"}</span>
    </p>
  );
}

/** La nota bajo el botón: "te llega por email" vale solo para el digital. */
export function NotaEntrega({ t }: { t: { bajoCta: string; bajoCtaPy: string } }) {
  const [py, setPy] = useState(false);
  useEffect(() => setPy(vendeImpreso(getMonedaClient())), []);
  return <>{py ? t.bajoCtaPy : t.bajoCta}</>;
}
