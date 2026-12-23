"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";
import { V2_ACTIVO, iconDir, type Genero } from "@/lib/iconAssets";

export type { Genero };

const OPCIONES: { id: Genero; label: string; emoji: string }[] = [
  { id: "nino", label: "Niño", emoji: "👦" },
  { id: "nina", label: "Niña", emoji: "👧" },
];

interface GenderPickerProps {
  value: Genero | null;
  onChange: (g: Genero) => void;
  /** Idioma de la imagen (la etiqueta NIÑO/NIÑA está dibujada) y del texto. */
  idioma?: string;
  etiquetas?: { nino: string; nina: string };
}

export default function GenderPicker({
  value,
  onChange,
  idioma,
  etiquetas,
}: GenderPickerProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {OPCIONES.map((op) => {
        const isSelected = value === op.id;
        return (
          <Button
            key={op.id}
            type="button"
            variant="ghost"
            aria-pressed={isSelected}
            onClick={() => onChange(op.id)}
            className={cn(
              s.tocable,
              "relative w-full max-w-60 h-auto aspect-square mx-auto p-0 rounded-3xl overflow-hidden bg-white hover:bg-white dark:hover:bg-white border-4",
              isSelected ? "border-[#22244e]" : "border-transparent",
            )}
          >
            <GenderImage
              id={op.id}
              label={etiquetas?.[op.id] ?? op.label}
              emoji={op.emoji}
              dir={iconDir(idioma)}
            />
          </Button>
        );
      })}
    </div>
  );
}

// Renders the PNG at /public/icons/{id}.png; falls back to emoji + label if missing.
function GenderImage({
  id,
  label,
  emoji,
  dir,
}: {
  id: Genero;
  label: string;
  emoji: string;
  dir: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2">
        <span className="text-7xl leading-none">{emoji}</span>
        <span className="text-sm font-semibold text-[#22244e]">{label}</span>
      </span>
    );
  }
  // Set nuevo: el dibujo va sin etiqueta y el texto lo pone la página, en cualquier idioma.
  if (V2_ACTIVO) {
    return (
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/icons/v2/sin/${id}.png`} alt="" className="min-h-0 flex-1 object-contain" onError={() => setFailed(true)} />
        <span className="text-base font-semibold text-[#22244e]">{label}</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/icons/${dir}${id}.png`}
      alt={label}
      className="absolute inset-0 w-full h-full object-contain p-2"
      onError={() => setFailed(true)}
    />
  );
}
