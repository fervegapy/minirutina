import { PELOS, PIELES, ROPAS, type Personaje } from "@/lib/personaje";
import type { Genero } from "@/lib/iconAssets";

// Dibujo provisional del personaje para el selector, mientras no esté publicada
// la ilustración del nene o la nena (ver ilustraciones/publicar.py), o cuando
// eligió un accesorio que esa ilustración todavía no muestra. Plano, con los
// mismos colores que las capas, y con cada accesorio dibujado.
const LINEA = "#22244e";
const YESO = "#f4f1ea";
const AUDIFONO = "#7fb3d5";

export default function PersonajeBoceto({
  genero,
  personaje,
  className,
}: {
  genero: Genero;
  personaje: Personaje;
  className?: string;
}) {
  const PIEL = PIELES.find((p) => p.id === personaje.piel)?.hex ?? PIELES[0].hex;
  const pelo = PELOS.find((p) => p.id === personaje.pelo)?.hex ?? PELOS[0].hex;
  const ropa = ROPAS.find((r) => r.id === personaje.ropa)?.hex ?? ROPAS[0].hex;
  const nina = genero === "nina";
  const tiene = (id: string) => personaje.accesorios.includes(id);
  return (
    <svg viewBox="0 0 160 180" className={className} role="img" aria-label="Vista previa del personaje">
      {/* Silla de ruedas: respaldo con manijas, detrás del cuerpo */}
      {tiene("silla") && (
        <g fill="none" stroke={LINEA} strokeWidth={3} strokeLinecap="round">
          <path d="M44 124 V100 M116 124 V100" />
          <path d="M40 100 H48 M112 100 H120" strokeWidth={4} />
        </g>
      )}
      {/* Remera */}
      <path d="M36 170 C36 132 54 118 80 118 C106 118 124 132 124 170 Z" fill={ropa} />
      <path d="M68 118 Q80 130 92 118" fill="none" stroke={LINEA} strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />
      {/* Brazos */}
      <path d="M44 136 Q34 152 44 166" fill="none" stroke={PIEL} strokeWidth={11} strokeLinecap="round" />
      <path d="M116 136 Q126 152 116 166" fill="none" stroke={tiene("yeso") ? YESO : PIEL} strokeWidth={tiene("yeso") ? 15 : 11} strokeLinecap="round" />
      {tiene("yeso") && (
        <path d="M116 136 Q126 152 116 166" fill="none" stroke={LINEA} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="3 5" />
      )}
      {/* Silla de ruedas: ruedas de frente, a los costados */}
      {tiene("silla") && (
        <g stroke={LINEA} strokeWidth={3}>
          <ellipse cx="28" cy="158" rx="8" ry="20" fill="#ffffff" />
          <ellipse cx="132" cy="158" rx="8" ry="20" fill="#ffffff" />
          <path d="M36 158 H44 M116 158 H124" strokeLinecap="round" />
        </g>
      )}
      {/* Cuello */}
      <rect x="71" y="100" width="18" height="20" rx="6" fill={PIEL} />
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
      {/* Audífono: detrás de la oreja izquierda */}
      {tiene("audifono") && (
        <path d="M41 64 C34 66 34 80 41 84 L44 82 C40 78 40 68 44 66 Z" fill={AUDIFONO} stroke={LINEA} strokeWidth={1.5} />
      )}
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
      {tiene("anteojos") && (
        <g fill="none" stroke={LINEA} strokeWidth={2.5}>
          <circle cx="68" cy="72" r="9" />
          <circle cx="92" cy="72" r="9" />
          <path d="M77 72 H83 M59 70 L48 68 M101 70 L112 68" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
