// Nombre de cada actividad tal como va escrito en la ficha del tablero de Rutinas.
// Con el set nuevo de ilustraciones el texto lo escribe el PDF (tipografía real,
// nítida al imprimir) en lugar de venir dibujado en la imagen.
import { ACTIVIDADES } from "@/lib/i18n/compra";
import type { Locale } from "@/lib/i18n";

const ES: Record<string, string> = {
  "levantarse": "Levantarse",
  "cama": "Hacer la cama",
  "ir_bano": "Ir al baño",
  "bano": "Bañarse",
  "cepillarse": "Cepillarse",
  "peinarse": "Peinarse",
  "vestirse": "Vestirse",
  "zapatos": "Ponerse los zapatos",
  "desayunar": "Desayunar",
  "manos": "Lavarse las manos",
  "agua": "Tomar agua",
  "remedios": "Tomar remedios",
  "ordenar": "Ordenar las cosas",
  "calendario": "Revisar calendario",
  "mochila": "Preparar mochila",
  "leer": "Leer",
  "orar": "Orar",
  "guarde": "Ir a la guarde",
  "cole": "Ir al cole",
  "mamallega": "Mamá llega a casa",
  "papallega": "Papá llega a casa",
  "papamamallegan": "Llegan papá y mamá",
  "cena": "Cena",
  "cara": "Lavarse la cara",
  "pijama": "Poner pijama",
  "leche": "Tomar leche",
  "calma": "Relajarse y respirar",
  "cuento": "Leer un cuento",
  "cancion": "Cantar una canción",
  "charla": "Conversar",
  "preparar": "Preparar mis cosas",
  "luces": "Apagamos las luces",
  "dormir": "Dormir",
  "cepillo": "Cepillarse"
};

export function etiquetaFicha(id: string, idioma: Locale): string | undefined {
  return (idioma === "es" ? undefined : ACTIVIDADES[idioma]?.[id]) ?? ES[id];
}
