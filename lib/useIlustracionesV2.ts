"use client";
import { useEffect, useState } from "react";
import { V2_ACTIVO, setManifiestoV2 } from "@/lib/iconAssets";

// Una sola descarga por carga de página, compartida entre componentes.
let descarga: Promise<void> | null = null;

/**
 * Carga la lista de ilustraciones nuevas publicadas (public/icons/v2/manifiesto.json)
 * y vuelve a dibujar el componente cuando llega. Hasta entonces, y si el set
 * nuevo está apagado, el sitio muestra las ilustraciones actuales.
 */
export function useIlustracionesV2(): boolean {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (!V2_ACTIVO) return;
    descarga ??= fetch("/icons/v2/manifiesto.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then(setManifiestoV2)
      .catch(() => setManifiestoV2({}));
    let vivo = true;
    descarga.then(() => { if (vivo) setLista(true); });
    return () => { vivo = false; };
  }, []);
  return lista;
}
