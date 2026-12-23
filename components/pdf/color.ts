// react-pdf no entiende color-mix ni el alfa en "#rrggbbaa": los tintes se calculan acá.
const canales = (hex: string) => {
  const h = hex.replace("#", "");
  const l = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(l.slice(i, i + 2), 16) || 0);
};

/** Mezcla `a` con `b`: parte = 1 es todo `a`, 0 es todo `b`. */
export function mezclar(a: string, b: string, parte: number): string {
  const [x, y] = [canales(a), canales(b)];
  return "#" + x.map((v, i) => Math.round(v * parte + y[i]! * (1 - parte)).toString(16).padStart(2, "0")).join("");
}
