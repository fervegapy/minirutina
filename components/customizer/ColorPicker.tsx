import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";

export const COLORES = [
  { label: "Verde salvia", value: "#a8c5a0", bg: "#a8c5a0" },
  { label: "Rosa polvoso", value: "#e8b4b8", bg: "#e8b4b8" },
  { label: "Azul cielo", value: "#a8c8e8", bg: "#a8c8e8" },
  { label: "Amarillo cálido", value: "#f5d78e", bg: "#f5d78e" },
] as const;

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  /** Nombres de color por hex; si falta, el de COLORES. */
  nombres?: Record<string, string>;
}

export default function ColorPicker({ value, onChange, nombres }: ColorPickerProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
      {COLORES.map((c) => {
        const activo = value === c.value;
        return (
          <Button
            key={c.value}
            type="button"
            variant="ghost"
            aria-pressed={activo}
            onClick={() => onChange(c.value)}
            className={cn(s.tocable, "h-24 rounded-3xl p-3 items-end justify-start whitespace-normal text-left text-sm font-semibold leading-tight text-[#22244e] border-4", activo ? "border-[#22244e]" : "border-transparent")}
            style={{ backgroundColor: c.bg }}
          >
            {nombres?.[c.value] ?? c.label}
          </Button>
        );
      })}
    </div>
  );
}
