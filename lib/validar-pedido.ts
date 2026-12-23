// Revisa lo que manda el navegador antes de guardarlo o de armar un PDF.
// Devuelve datos limpios, o null si no es algo que el sitio pueda haber mandado.
import { leerPersonaje } from "@/lib/personaje";
import { MAX_FICHAS } from "@/lib/semana";
import type { FichaSemana, ProductoTipo } from "@/types/pedido";

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID_ICONO = /^[a-zA-Z0-9_ñáéíóúü-]{1,80}$/;
const COLOR = /^#[0-9a-f]{3,8}$/i;
const MAX_ACTIVIDADES = 20;

/** Texto recortado y sin saltos ni caracteres de control. */
export function texto(v: unknown, max: number): string {
  // eslint-disable-next-line no-control-regex
  return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";
}

function iconos(v: unknown): string[] | null {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > MAX_ACTIVIDADES) return null;
  return v.every((x) => typeof x === "string" && ID_ICONO.test(x)) ? (v as string[]) : null;
}

const GRUPOS = ["fijas", "extras", "familia", "ocasionales"];
function leerFichas(v: unknown): FichaSemana[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_FICHAS) return null;
  const fichas: FichaSemana[] = [];
  let total = 0;
  for (const f of v as Record<string, unknown>[]) {
    if (!f || typeof f !== "object" || typeof f.id !== "string" || !ID_ICONO.test(f.id)) return null;
    const cantidad = Number(f.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_FICHAS || !GRUPOS.includes(f.grupo as string)) return null;
    total += cantidad;
    const dias = Array.isArray(f.dias) ? f.dias.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6).slice(0, 7) : [];
    fichas.push({
      id: f.id, nombre: texto(f.nombre, 60), emoji: texto(f.emoji, 16),
      grupo: f.grupo as FichaSemana["grupo"], dias, cantidad, ...(f.creada === true ? { creada: true } : {}),
    });
  }
  return total <= MAX_FICHAS ? fichas : null;
}

export interface TableroLimpio {
  producto:        ProductoTipo;
  nombre_nino:     string;
  color_acento:    string;
  personalizacion: Record<string, unknown>;
}

export function limpiarTablero(v: { producto?: unknown; nombre_nino?: unknown; color_acento?: unknown; personalizacion?: unknown }): TableroLimpio | null {
  const { producto } = v;
  if (producto !== "rutinas" && producto !== "recompensas" && producto !== "semana") return null;
  const nombre_nino = texto(v.nombre_nino, 60);
  if (!nombre_nino) return null;
  const color_acento = typeof v.color_acento === "string" && COLOR.test(v.color_acento) ? v.color_acento : "#a8c5a0";
  const p = (v.personalizacion && typeof v.personalizacion === "object" ? v.personalizacion : {}) as Record<string, unknown>;
  const genero = p.genero === "nino" || p.genero === "nina" ? p.genero : null;
  const comun = {
    ...(genero ? { genero } : {}),
    ...(p.personaje ? { personaje: leerPersonaje(p.personaje, genero) } : {}),
  };

  if (producto === "rutinas") {
    const manana = iconos(p.manana), siesta = iconos(p.siesta), noche = iconos(p.noche);
    if (!manana || !siesta || !noche || manana.length + noche.length === 0) return null;
    return { producto, nombre_nino, color_acento, personalizacion: { ...comun, manana, siesta, noche } };
  }
  if (producto === "recompensas") {
    const cantidad = p.cantidad ?? 10;
    if (cantidad !== 5 && cantidad !== 10 && cantidad !== 20) return null;
    const sticker = typeof p.sticker === "string" && ID_ICONO.test(p.sticker) ? { sticker: p.sticker } : {};
    return { producto, nombre_nino, color_acento, personalizacion: { ...comun, cantidad, ...sticker } };
  }
  const fichas = leerFichas(p.fichas);
  if (!fichas) return null;
  return { producto, nombre_nino, color_acento, personalizacion: { ...comun, fichas } };
}
