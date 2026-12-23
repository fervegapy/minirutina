// El camino del Tablero de Recompensas, en mm sobre una A4. Lo usan el PDF y la
// miniatura del personalizador, así lo que se elige es lo que se imprime.
// ─── Recorridos (centros en mm) ───────────────────────────────────────────────
interface Meta { x: number; y: number; alto: number }
export interface Recorrido {
  d: number;
  pasos: [number, number][];
  /** Los pasos más los puntos que redondean las vueltas. Sin esto, el camino une los pasos. */
  camino?: [number, number][];
  meta: Meta;
  /** Centro del «¡Lo lograste!»: siempre después del dibujo, antes de la recompensa. */
  rotulo: [number, number];
}

export const RECORRIDOS: Record<5 | 10 | 20, Recorrido> = {
  5: {
    d: 47,
    // Todos a la misma distancia (23 mm de borde a borde), también del último a la meta.
    pasos: [[42, 88], [111, 77], [165, 121], [97, 138], [45, 185]],
    camino: [[42, 88], [111, 77], [165, 121], [138, 137], [97, 138], [63, 150], [45, 185], [76, 212]],
    meta: { x: 125, y: 202, alto: 70 }, rotulo: [125, 254],
  },
  10: {
    d: 37,
    pasos: [[35, 80], [82, 74], [129, 80], [174, 96], [150, 137], [103, 131], [56, 137], [33, 180], [57, 221], [102, 222]],
    meta: { x: 160, y: 198, alto: 70 }, rotulo: [160, 252.5],
  },
  20: {
    d: 25,
    pasos: [
      [30, 72], [66, 68], [102, 72], [138, 68], [174, 74],
      [184, 106], [150, 113], [114, 108], [78, 113], [42, 108],
      [22, 138], [52, 154], [88, 149], [124, 154], [160, 149],
      [184, 172], [156, 191], [120, 187], [84, 192], [50, 200],
    ],
    meta: { x: 44, y: 236, alto: 44 }, rotulo: [116, 232],
  },
};

/** Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier). */
export function curva(p: [number, number][]): string {
  let d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i]!, p[i]!, p[i + 1]!, p[i + 2] ?? p[i + 1]!];
    d += ` C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}
