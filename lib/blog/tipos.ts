import type { Locale } from "@/lib/i18n";
import type { IdArticulo } from "./slugs";

/** Los dibujitos disponibles (components/blog/iconos.ts). */
export type Icono =
  | "amanecer" | "bano" | "banera" | "ropa" | "desayuno" | "dientes" | "mochila" | "libro" | "luna" | "abrazo"
  | "cole" | "musica" | "pintura" | "plaza" | "casa" | "abuelos" | "bici" | "pelota" | "cena" | "carpa" | "peli" | "cumple";

/** Las piezas con que se arma una sección, en orden. Un texto suelto es un párrafo. */
export type Pieza =
  | string
  | { pasos: [titulo: string, texto: string][] }
  | { puntos: string[] }
  | { errores: [titulo: string, texto: string][] }
  | { secuencia: { titulo: string; items: [Icono, string][] } }
  | { frases: { antes: string; despues: string; filas: [string, string][] } }
  | { consejo: { titulo: string; texto: string } }
  | { consulta: string }
  | { opciones: [numero: string, titulo: string, texto: string][] }
  | { ideas: [Icono, string][] }
  | { semana: { titulo: string; dias: [dia: string, cosas: [Icono, string][]][] } }
  | { tabla: { columnas: string[]; filas: string[][] } };

export interface Seccion { titulo: string; piezas: Pieza[] }

/** Lo que cambia con el idioma. */
export interface Texto {
  titulo: string;
  descripcion: string;
  tema: string;
  portadaAlt: string;
  respuesta: string;
  secciones: Seccion[];
  /** Mención al producto, como última línea: texto + link. */
  cierre: { producto: "rutinas" | "recompensas" | "semana"; texto: string; enlace: string };
  fuentes: { nombre: string; url: string }[];
}

export interface Articulo extends Texto {
  id: IdArticulo;
  locale: Locale;
  slug: string;
  /** Última revisión de fondo, AAAA-MM-DD. */
  fecha: string;
  /** Color de los destacados. */
  color: string;
  /** Quién sacó la portada (banco gratuito, uso comercial permitido). */
  foto: { autor: string; url: string };
}
