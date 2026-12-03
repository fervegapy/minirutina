"use client";
import { Button } from "@/components/ui/button";
import Ilustracion from "@/components/customizer/Ilustracion";
import PersonajeBoceto from "@/components/customizer/PersonajeBoceto";
import { muestraPersonajeV2, type Genero } from "@/lib/iconAssets";
import { ACCESORIOS, PELOS, ROPAS, nombreColor, type Personaje } from "@/lib/personaje";

type Idioma = "es" | "en" | "pt";
const T = {
  es: { titulo: (g: Genero) => `¿Cómo es ${g === "nina" ? "ella" : "él"}?`, sub: "Así va a aparecer en los dibujos del tablero.",
        pelo: "Pelo", ropa: "Ropa", acc: "Accesorios", accSub: "Opcional. Podés elegir más de uno.",
        whatsapp: "Antes de imprimir te mandamos los dibujos por WhatsApp para que los confirmes." },
  en: { titulo: (g: Genero) => `What does ${g === "nina" ? "she" : "he"} look like?`, sub: "This is how they'll appear in the chart's drawings.",
        pelo: "Hair", ropa: "Clothes", acc: "Accessories", accSub: "Optional. You can pick more than one.",
        whatsapp: "Before printing we'll send you the drawings on WhatsApp to confirm." },
  pt: { titulo: (g: Genero) => `Como ${g === "nina" ? "ela" : "ele"} é?`, sub: "É assim que vai aparecer nos desenhos do quadro.",
        pelo: "Cabelo", ropa: "Roupa", acc: "Acessórios", accSub: "Opcional. Pode escolher mais de um.",
        whatsapp: "Antes de imprimir enviamos os desenhos pelo WhatsApp para você confirmar." },
};

interface Props {
  genero: Genero;
  value: Personaje;
  onChange: (p: Personaje) => void;
  idioma?: Idioma;
}

/** Pelo, ropa y accesorios del nene o la nena que aparece en las ilustraciones. */
export default function PersonajePicker({ genero, value, onChange, idioma = "es" }: Props) {
  const t = T[idioma];
  // La ilustración real si ya hay una publicada; si no, un dibujo provisional.
  const muestra = muestraPersonajeV2(genero, value);
  return (
    <div className="rounded-xl border border-[#e5e7eb] bg-white p-4">
      <h3 className="font-bold text-sm text-[#22244e]">{t.titulo(genero)}</h3>
      <p className="text-[13px] text-[#22244e]/60 leading-relaxed mt-0.5 mb-3">{t.sub}</p>

      {muestra ? (
        <Ilustracion il={muestra} alt={t.titulo(genero)} className="w-40 h-40 mx-auto mb-3" />
      ) : (
        <PersonajeBoceto genero={genero} personaje={value} className="w-40 h-40 mx-auto mb-3" />
      )}

      <Fila titulo={t.pelo}>
        {PELOS.map((p) => (
          <Muestra
            key={p.id}
            label={nombreColor(p, idioma)}
            hex={p.hex}
            activo={value.pelo === p.id}
            onClick={() => onChange({ ...value, pelo: p.id })}
          />
        ))}
      </Fila>

      <Fila titulo={t.ropa}>
        {ROPAS.map((r) => (
          <Muestra
            key={r.id}
            label={nombreColor(r, idioma)}
            hex={r.hex}
            activo={value.ropa === r.id}
            onClick={() => onChange({ ...value, ropa: r.id })}
          />
        ))}
      </Fila>

      <Fila titulo={t.acc} sub={t.accSub}>
        {ACCESORIOS.map((acc) => {
          const activo = value.accesorios.includes(acc.id);
          return (
            <Button
              key={acc.id}
              type="button"
              variant="outline"
              aria-pressed={activo}
              onClick={() =>
                onChange({
                  ...value,
                  accesorios: activo ? value.accesorios.filter((x) => x !== acc.id) : [...value.accesorios, acc.id],
                })
              }
              className={`h-11 px-3 rounded-lg text-sm border-2 gap-1.5 ${activo ? "font-semibold text-[#22244e]" : "text-[#22244e]/70"}`}
              style={{ borderColor: activo ? "#22244e" : "#e5e7eb", backgroundColor: activo ? "#22244e0d" : "#ffffff" }}
            >
              <span aria-hidden className="text-base leading-none">{acc.emoji}</span>
              {nombreColor(acc, idioma)}
            </Button>
          );
        })}
      </Fila>
      {ACCESORIOS.some((a) => a.tipo === "variante" && value.accesorios.includes(a.id)) && (
        <p className="mt-2 text-[13px] leading-relaxed text-[#22244e]/70">{t.whatsapp}</p>
      )}
    </div>
  );
}

function Fila({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#22244e]/50 mb-1.5">
        {titulo}
        {sub && <span className="ml-1.5 normal-case tracking-normal font-normal">{sub}</span>}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Muestra({ label, hex, activo, onClick }: { label: string; hex: string; activo: boolean; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-label={label}
      aria-pressed={activo}
      title={label}
      onClick={onClick}
      className={`h-11 w-11 p-0 rounded-full border-4 ${activo ? "" : "ring-1 ring-[#e5e7eb]"}`}
      style={{ backgroundColor: hex, borderColor: activo ? "#22244e" : "#ffffff" }}
    />
  );
}
