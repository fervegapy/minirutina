"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";
import { iconUrl, ilustracionV2, type Genero } from "@/lib/iconAssets";
import type { Personaje } from "@/lib/personaje";
import Ilustracion from "@/components/customizer/Ilustracion";
import { ACTIVIDADES } from "@/lib/i18n/compra";
import type { Locale } from "@/lib/i18n";

export const ICONOS_MANANA = [
  { id: "levantarse", label: "Levantarse" },
  { id: "cama",       label: "Hacer cama" },
  { id: "ir_bano",    label: "Ir al baño" },
  { id: "bano",       label: "Bañarse" },
  { id: "cepillo",    label: "Cepillarse" },
  { id: "peinarse",   label: "Peinarse" },
  { id: "vestirse",   label: "Vestirse" },
  { id: "zapatos",    label: "Ponerse los zapatos" },
  { id: "desayunar",  label: "Desayunar" },
  { id: "manos",      label: "Lavarse las manos" },
  { id: "agua",       label: "Tomar agua" },
  { id: "remedios",   label: "Remedios" },
  { id: "ordenar",    label: "Ordenar" },
  { id: "calendario", label: "Calendario" },
  { id: "mochila",    label: "Mochila" },
  { id: "leer",       label: "Leer" },
  { id: "orar",       label: "Orar" },
  { id: "guarde",     label: "Ir a la guarde" },
  { id: "cole",       label: "Ir al cole" },
];

export const ICONOS_SIESTA = [
  { id: "almuerzo", label: "Almuerzo" },
  { id: "siesta", label: "Siesta" },
  { id: "lectura", label: "Leer" },
  { id: "juego", label: "Jugar" },
  { id: "tarea", label: "Tarea" },
  { id: "merienda", label: "Merienda" },
  { id: "tv", label: "TV" },
  { id: "dibujo", label: "Dibujar" },
];

export const ICONOS_NOCHE = [
  { id: "mamallega",      label: "Mamá llega" },
  { id: "papallega",      label: "Papá llega" },
  { id: "papamamallegan", label: "Papá y mamá llegan" },
  { id: "manos",          label: "Lavarse las manos" },
  { id: "ordenar",        label: "Guardar juguetes" },
  { id: "cena",           label: "Cena" },
  { id: "bano",           label: "Bañarse" },
  { id: "cara",           label: "Lavarse la cara" },
  { id: "pijama",         label: "Pijama" },
  { id: "cepillarse",     label: "Cepillarse" },
  { id: "ir_bano",        label: "Ir al baño" },
  { id: "leche",          label: "Leche" },
  { id: "remedios",       label: "Remedios" },
  { id: "calma",          label: "Tiempo de calma" },
  { id: "cuento",         label: "Cuento" },
  { id: "cancion",        label: "Canción" },
  { id: "charla",         label: "Charla del día" },
  { id: "preparar",       label: "Preparar para mañana" },
  { id: "orar",           label: "Orar" },
  { id: "luces",          label: "Apagar luces" },
  { id: "dormir",         label: "Dormir" },
];

interface IconPickerProps {
  iconos: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  max?: number;
  /** Sobre un panel oscuro el borde y el número van en amarillo. */
  oscuro?: boolean;
  genero?: Genero | null;
  idioma?: Locale;
  /** Pelo, ropa y accesorios del personaje (set nuevo de ilustraciones). */
  personaje?: Personaje | null;
}

export default function IconPicker({
  iconos,
  selected,
  onChange,
  max = 6,
  oscuro = false,
  genero = null,
  idioma = "es",
  personaje = null,
}: IconPickerProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else if (selected.length < max) {
      onChange([...selected, id]);
    }
  };

  const completo = selected.length >= max;

  return (
    <div>
      {/* 2 cols en mobile (cards más legibles), 4 en desktop */}
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-4 gap-2.5 md:gap-3">
        {iconos.map((icono) => {
          const isSelected = selected.includes(icono.id);
          const order = isSelected ? selected.indexOf(icono.id) + 1 : null;
          return (
            <Button
              key={icono.id}
              type="button"
              variant="ghost"
              aria-pressed={isSelected}
              aria-disabled={completo && !isSelected}
              onClick={() => toggle(icono.id)}
              className={cn(
                s.tocable,
                "relative w-full h-auto aspect-square p-0 rounded-3xl overflow-hidden bg-white hover:bg-white dark:hover:bg-white",
                completo && !isSelected && "opacity-45",
              )}
            >
              {order !== null && (
                <>
                  <span className={cn("absolute inset-0 z-10 rounded-3xl border-4", oscuro ? "border-[#f5d78e]" : "border-[#22244e]")} />
                  <span className={cn(s.salta, "absolute top-2 right-2 z-10 w-10 h-8 rounded-[50%] grid place-items-center font-display text-lg font-medium leading-none", oscuro ? "bg-[#f5d78e] text-[#22244e]" : "bg-[#22244e] text-white")}>
                    {order}
                  </span>
                </>
              )}
              <IconImage
                id={icono.id}
                label={idioma === "es" ? icono.label : ACTIVIDADES[idioma][icono.id] ?? icono.label}
                genero={genero}
                idioma={idioma}
                personaje={personaje}
              />
            </Button>
          );
        })}
      </div>
    </div>
  );
}

/** Los lugares del tablero: cada actividad elegida cae en el siguiente. */
export function BandejaActividades({
  selected, total, genero = null, idioma = "es", personaje = null,
}: Pick<IconPickerProps, "selected" | "genero" | "idioma" | "personaje"> & { total: number }) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5 md:gap-2">
      {Array.from({ length: total }, (_, i) => {
        const id = selected[i];
        return (
          <span key={i} aria-hidden className="relative flex-1 max-w-16 aspect-square rounded-xl bg-[#22244e]/10">
            {id && (
              <span key={id} className={cn(s.salta, "absolute inset-0 rounded-xl overflow-hidden bg-white border-2 border-[#22244e]")}>
                <IconImage id={id} label="" genero={genero} idioma={idioma} personaje={personaje} />
              </span>
            )}
          </span>
        );
      })}
      <span role="status" className="shrink-0 pl-1 text-sm font-semibold tabular-nums">{selected.length}/{total}</span>
    </div>
  );
}

// Renders the PNG illustration at /public/icons/{id}.png; falls back to emoji
// if the file doesn't exist yet (so the picker keeps working while you upload).
export function IconImage({
  id,
  label,
  genero,
  idioma,
  personaje,
}: {
  id: string;
  label: string;
  genero: Genero | null;
  idioma: Locale;
  personaje: Personaje | null;
}) {
  // Set nuevo: ficha con la etiqueta en el idioma de la compra (si ya está publicada).
  const v2 = ilustracionV2(id, genero, personaje, true, idioma);
  // Re-key on (id, genero) so changing gender re-mounts and clears the failed state
  const src = iconUrl(id, genero, idioma);
  const [failed, setFailed] = useState(false);
  if (v2) return <Ilustracion il={v2} alt={label} fit="cover" className="absolute inset-0 w-full h-full" />;
  if (failed) {
    return (
      <span className="w-full h-full flex items-center justify-center text-7xl leading-none">
        {getIconEmoji(id)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt={label}
      className="absolute inset-0 w-full h-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export function getIconEmoji(id: string): string {
  const map: Record<string, string> = {
    levantarse: "☀️",
    cama: "🛏️",
    bano: "🛁",
    cepillo: "🦷",
    peinarse: "💇",
    vestirse: "👕",
    desayunar: "🥣",
    agua: "💧",
    remedios: "💊",
    mochila: "🎒",
    leer: "📖",
    orar: "🙏",
    guarde: "🧸",
    cole: "🏫",
    almuerzo: "🍽️",
    siesta: "😴",
    lectura: "📖",
    juego: "🎮",
    tarea: "✏️",
    merienda: "🍎",
    tv: "📺",
    dibujo: "🎨",
    ir_bano:   "🚽",
    zapatos:   "👟",
    manos:     "🤲",
    ordenar:   "🧹",
    calendario:"📅",
    cara:      "🫧",
    calma:     "🧘",
    charla:    "💬",
    preparar:  "🎒",
    mamallega: "👩",
    papallega: "👨",
    papamamallegan: "👨‍👩‍👧",
    cena: "🍜",
    pijama: "🌙",
    cepillarse: "🪥",
    leche: "🥛",
    cuento: "📚",
    cancion: "🎵",
    luces: "💡",
    dormir: "💤",
  };
  return map[id] ?? "⭐";
}
