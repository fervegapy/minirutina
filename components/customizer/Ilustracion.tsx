import type { IlustracionV2 } from "@/lib/iconAssets";

/**
 * Ilustración del set nuevo: la imagen base y, encima, las capas del
 * personaje (pelo, ropa, accesorios). Todas tienen el mismo tamaño, así que
 * apilarlas alcanza: no se recolorea nada en el navegador.
 */
export default function Ilustracion({
  il,
  alt,
  className = "",
  fit = "contain",
}: {
  il: IlustracionV2;
  alt: string;
  className?: string;
  fit?: "contain" | "cover";
}) {
  const img = `absolute inset-0 w-full h-full ${fit === "cover" ? "object-cover" : "object-contain"}`;
  return (
    <span className={`relative block ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={il.src} alt={alt} className={img} />
      {il.capas.map((c) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={c} src={c} alt="" aria-hidden className={img} />
      ))}
    </span>
  );
}
