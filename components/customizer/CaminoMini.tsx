import { RECORRIDOS, curva } from "@/lib/recorridos";

/** El camino real de 5 o 10 pasos, en miniatura, con la meta al final. */
export default function CaminoMini({ cantidad, className }: { cantidad: 5 | 10; className?: string }) {
  const { d, pasos, camino, meta } = RECORRIDOS[cantidad];
  const linea = curva([...(camino ?? pasos), [meta.x, meta.y]]);
  const estrella = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, r = i % 2 ? 12 : 24;
    return `${meta.x + r * Math.cos(a)},${meta.y + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg viewBox="8 48 194 200" className={className} aria-hidden>
      <path d={linea} fill="none" stroke="#dcebf8" strokeWidth={d * 0.42} strokeLinecap="round" strokeLinejoin="round" />
      {pasos.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={d / 2} fill="#2f6fa8" stroke="#ffffff" strokeWidth={3} />)}
      <circle cx={meta.x} cy={meta.y} r={36} fill="#dcebf8" />
      <polygon points={estrella} fill="#f2b53a" stroke="#f2b53a" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
}
