"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** El personaje se arma de izquierda a derecha, una cosa por vez. */
export const PARTES = ["piel", "pelo", "ropa", "accesorios"] as const;
const ULTIMA = PARTES.length - 1;

/**
 * Pantalla del personaje, dentro del primer paso de los personalizadores.
 * `parte` null = nombre y género; 0 a 3 = lo que se está eligiendo.
 * avanzar() y retroceder() devuelven false cuando ya no hay nada más de este
 * lado: ahí el personalizador cambia de paso.
 */
export function usePartesPersonaje(activo: boolean) {
  const [parte, setParte] = useState<number | null>(null);
  // Volvió a la primera pantalla con todo elegido: ahí sí hace falta un botón para seguir.
  const [volvio, setVolvio] = useState(false);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelar = useCallback(() => { if (espera.current) clearTimeout(espera.current); espera.current = null; }, []);
  useEffect(() => cancelar, [cancelar]);

  /** Hace algo solo, después de un momento para que se vea lo elegido. Otro toque vuelve a contar. */
  const enUnMomento = useCallback((fn: () => void, ms: number) => {
    cancelar();
    espera.current = setTimeout(fn, ms);
  }, [cancelar]);

  const ir = useCallback((p: number | null) => { cancelar(); setParte(p); }, [cancelar]);
  const avanzar = () => {
    cancelar();
    if (!activo || parte === ULTIMA) return false;
    setParte(parte === null ? 0 : parte + 1);
    setVolvio(false);
    return true;
  };
  const retroceder = () => {
    cancelar();
    if (!activo || parte === null) return false;
    setParte(parte === 0 ? null : parte - 1);
    if (parte === 0) setVolvio(true);
    return true;
  };
  /** Borrador guardado: `completo` = ya tenía nombre y género. */
  const restaurar = (v: unknown, completo: boolean) => {
    setParte(completo && typeof v === "number" && v >= 0 && v <= ULTIMA ? v : null);
    setVolvio(completo);
  };

  return { parte: activo ? parte : null, ir, volvio, avanzar, retroceder, restaurar, enUnMomento };
}
