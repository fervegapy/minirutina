import { PELOS, ROPAS, type Personaje } from "@/lib/personaje";
import type { Genero } from "@/lib/iconAssets";

// Dibujo provisional del personaje para el selector, mientras no esté publicada
// la ilustración de la cabeza del nene o la nena (ver ilustraciones/publicar.py).
// Plano, con los mismos colores que las capas: así el selector se entiende
// aunque todavía no haya ninguna ilustración nueva cargada.
const PIEL = "#f2c09b";
const LINEA = "#22244e";

export default function PersonajeBoceto({
  genero,
  personaje,
  className,
}: {
  genero: Genero;
  personaje: Personaje;
  className?: string;
}) {
  const pelo = PELOS.find((p) => p.id === personaje.pelo)?.hex ?? PELOS[0].hex;
  const ropa = ROPAS.find((r) => r.id === personaje.ropa)?.hex ?? ROPAS[0].hex;
  const nina = genero === "nina";
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Vista previa del personaje">
      {/* Remera */}
      <path d="M30 160 C30 128 50 116 80 116 C110 116 130 128 130 160 Z" fill={ropa} />
      <path d="M68 116 Q80 128 92 116" fill="none" stroke={LINEA} strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />
      {/* Cuello */}
      <rect x="71" y="100" width="18" height="18" rx="6" fill={PIEL} />
      {/* Colitas (detrás de la cabeza) */}
      {nina && (
        <>
          <circle cx="34" cy="74" r="15" fill={pelo} />
          <circle cx="126" cy="74" r="15" fill={pelo} />
          <circle cx="44" cy="68" r="5" fill="#f8d078" />
          <circle cx="116" cy="68" r="5" fill="#f8d078" />
        </>
      )}
      {/* Cabeza y orejas */}
      <circle cx="46" cy="74" r="8" fill={PIEL} />
      <circle cx="114" cy="74" r="8" fill={PIEL} />
      <circle cx="80" cy="70" r="34" fill={PIEL} />
      {/* Pelo */}
      {nina ? (
        <path d="M46 70 C44 40 62 30 80 30 C98 30 116 40 114 70 C108 56 96 48 80 50 C66 48 52 56 46 70 Z" fill={pelo} />
      ) : (
        <path d="M46 66 C44 38 62 30 80 30 C100 30 118 40 114 66 C106 54 98 50 88 52 C84 46 74 46 66 52 C58 54 50 58 46 66 Z" fill={pelo} />
      )}
      {/* Cara */}
      <circle cx="68" cy="72" r="3.5" fill={LINEA} />
      <circle cx="92" cy="72" r="3.5" fill={LINEA} />
      <circle cx="61" cy="83" r="5" fill="#f2805c" fillOpacity={0.35} />
      <circle cx="99" cy="83" r="5" fill="#f2805c" fillOpacity={0.35} />
      <path d="M72 86 Q80 93 88 86" fill="none" stroke={LINEA} strokeWidth={3} strokeLinecap="round" />
      {/* Anteojos */}
      {personaje.anteojos && (
        <g fill="none" stroke={LINEA} strokeWidth={2.5}>
          <circle cx="68" cy="72" r="9" />
          <circle cx="92" cy="72" r="9" />
          <path d="M77 72 H83 M59 70 L48 68 M101 70 L112 68" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
