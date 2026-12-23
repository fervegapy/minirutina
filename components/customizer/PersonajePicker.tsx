"use client";
import { useEffect } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Ilustracion from "@/components/customizer/Ilustracion";
import PersonajeBoceto from "@/components/customizer/PersonajeBoceto";
import { cn } from "@/lib/utils";
import { muestraPersonajeV2, type Genero } from "@/lib/iconAssets";
import { ACCESORIOS, PELOS, PIELES, ROPAS, nombreColor, type Personaje } from "@/lib/personaje";
import { PARTES } from "@/lib/usePartesPersonaje";
import s from "./wizard.module.css";

type Idioma = "es" | "en" | "pt";
const T = {
  es: { partes: ["Piel", "Pelo", "Ropa", "Accesorios"], accSub: "Opcional: podés elegir más de uno, o seguir sin ninguno.",
        whatsapp: "Antes de imprimir te mandamos los dibujos por WhatsApp para que los confirmes.", dibujo: "Así se ve en los dibujos" },
  en: { partes: ["Skin", "Hair", "Clothes", "Accessories"], accSub: "Optional: pick more than one, or continue without any.",
        whatsapp: "Before printing we'll send you the drawings on WhatsApp to confirm.", dibujo: "How they look in the drawings" },
  pt: { partes: ["Pele", "Cabelo", "Roupa", "Acessórios"], accSub: "Opcional: escolha mais de um ou continue sem nenhum.",
        whatsapp: "Antes de imprimir enviamos os desenhos pelo WhatsApp para você confirmar.", dibujo: "Como aparece nos desenhos" },
};

/** Título y bajada de esta pantalla, para el marco del personalizador. */
export const TITULO_PERSONAJE: Record<Idioma, { titulo: (nombre: string) => string; bajada: string }> = {
  es: { titulo: (n) => `¿Cómo es ${n}?`, bajada: "Así va a aparecer en los dibujos del tablero." },
  en: { titulo: (n) => `What does ${n} look like?`, bajada: "This is how they'll appear in the chart's drawings." },
  pt: { titulo: (n) => `Como é ${n}?`, bajada: "É assim que vai aparecer nos desenhos do quadro." },
};

const COLORES = { piel: PIELES, pelo: PELOS, ropa: ROPAS } as const;

interface Props {
  genero: Genero;
  value: Personaje;
  onChange: (p: Personaje) => void;
  /** 0 piel, 1 pelo, 2 ropa, 3 accesorios. */
  parte: number;
  onParte: (p: number) => void;
  /** Se eligió un color: el personalizador pasa solo a lo siguiente. */
  onElegido: () => void;
  idioma?: Idioma;
}

/** El nene o la nena en grande y, de izquierda a derecha, piel, pelo, ropa y accesorios. */
export default function PersonajePicker({ genero, value, onChange, parte, onParte, onElegido, idioma = "es" }: Props) {
  const t = T[idioma];
  const id = PARTES[parte]!;
  // La ilustración real si ya hay una publicada; si no, un dibujo provisional.
  const muestra = muestraPersonajeV2(genero, value);

  // Las capas de esta parte y la siguiente se piden antes, para que el cambio sea instantáneo.
  useEffect(() => {
    for (const p of [PARTES[parte], PARTES[parte + 1]]) {
      const pruebas = p === "accesorios" ? [{ ...value, accesorios: ["anteojos", "audifono"] }]
        : p ? COLORES[p].map((c) => ({ ...value, [p]: c.id, accesorios: [] })) : [];
      for (const x of pruebas) muestraPersonajeV2(genero, x)?.capas.forEach((src) => { new Image().src = src; });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parte, genero]);

  return (
    <div className="rounded-3xl bg-white p-4 md:p-8 text-[#22244e] md:grid md:grid-cols-2 md:items-center md:gap-8">
      {muestra ? (
        <Ilustracion il={muestra} alt={t.dibujo} className="w-[min(17rem,36dvh)] h-[min(17rem,36dvh)] md:w-full md:h-96 mx-auto" />
      ) : (
        <PersonajeBoceto genero={genero} personaje={value} className="w-[min(17rem,36dvh)] h-[min(17rem,36dvh)] md:w-full md:h-96 mx-auto" />
      )}

      <div>
        <div className="grid grid-cols-[1fr_1fr_1fr_1.45fr] gap-1 mt-4 md:mt-0 rounded-full bg-[#22244e]/6 p-1" role="tablist">
          {PARTES.map((p, i) => {
            const activa = i === parte;
            return (
              <Button
                key={p}
                type="button"
                variant="ghost"
                role="tab"
                aria-selected={activa}
                onClick={() => onParte(i)}
                className={cn("h-10 px-1 rounded-full text-sm font-semibold", !activa && "text-[#22244e]/75")}
                style={activa ? { backgroundColor: "#22244e", color: "#ffffff" } : undefined}
              >
                {t.partes[i]}
              </Button>
            );
          })}
        </div>

        <div key={id} className={cn(s.paso, "pt-5 min-h-[7.5rem]")} role="tabpanel" aria-label={t.partes[parte]}>
          {id === "accesorios" ? (
            <>
              <div className="flex flex-wrap justify-center gap-2">
                {ACCESORIOS.map((acc) => {
                  const activo = value.accesorios.includes(acc.id);
                  return (
                    <Button
                      key={acc.id}
                      type="button"
                      variant="outline"
                      aria-pressed={activo}
                      onClick={() => onChange({ ...value, accesorios: activo ? value.accesorios.filter((x) => x !== acc.id) : [...value.accesorios, acc.id] })}
                      className={cn(s.tocable, "h-11 px-4 rounded-full text-sm font-medium border-2 text-[#22244e]")}
                      style={{ borderColor: activo ? "#22244e" : "#22244e26", backgroundColor: activo ? "#f5d78e" : "#ffffff" }}
                    >
                      {activo && <Check className="size-4" aria-hidden />}
                      {nombreColor(acc, idioma)}
                    </Button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-center text-[#22244e]/75">
                {ACCESORIOS.some((a) => a.tipo === "variante" && value.accesorios.includes(a.id)) ? t.whatsapp : t.accSub}
              </p>
            </>
          ) : (
            <div className="flex justify-center gap-1.5 md:gap-3">
              {COLORES[id].map((c) => {
                const activo = value[id] === c.id;
                return (
                  <Button
                    key={c.id}
                    type="button"
                    variant="ghost"
                    aria-pressed={activo}
                    onClick={() => { onChange({ ...value, [id]: c.id }); onElegido(); }}
                    className={cn(s.tocable, "h-auto flex-col gap-1.5 p-1 rounded-2xl hover:bg-transparent dark:hover:bg-transparent")}
                  >
                    <span
                      className="grid place-items-center size-13 md:size-16 rounded-full border-4"
                      style={{ backgroundColor: c.hex, borderColor: activo ? "#22244e" : "#ffffff", boxShadow: activo ? undefined : "0 0 0 1px #e5e7eb" }}
                    />
                    <span className={cn("text-xs", activo ? "font-bold" : "font-medium text-[#22244e]/75")}>{nombreColor(c, idioma)}</span>
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
