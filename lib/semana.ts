// Catálogo y helpers del Tablero Semanal ("La semana de…").
//
// Las actividades son las GRANDES del día (cole, deporte, abuelos), no los
// pasos de una rutina: para eso está el Tablero de Rutinas. Cada actividad
// viaja como ficha suelta con velcro; los días que se eligen solo sirven para
// calcular cuántas fichas imprimir, no fijan dónde se pegan.
import type { FichaSemana, GrupoSemana } from "@/types/pedido";

export const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
export const DIAS_LARGOS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
export const LUNES_A_VIERNES = [0, 1, 2, 3, 4];

// Lugares por día en el tablero impreso.
export const LUGARES_POR_DIA = 8;

/**
 * Límites de fichas por pedido.
 * - Mínimo 7: al menos una por día, para que ningún día quede vacío.
 * - Máximo 56: una por cada lugar del tablero (7 × 8). Más fichas que lugares
 *   no se pueden usar a la vez. A 28 mm entran ~70 en una plancha A4 (con el
 *   cartel HOY y margen de corte), así que el tope garantiza que las fichas
 *   siempre salen de UNA sola plancha y que el velcro tiene techo (56 + 56).
 */
export const MIN_FICHAS = 7;
export const MAX_FICHAS = 7 * LUGARES_POR_DIA;

// Cuántas fichas se pueden pedir de una sola actividad (una por día, como mucho).
export const MAX_POR_ACTIVIDAD = 7;

/**
 * Cómo se eligen las actividades de cada grupo:
 * - "lv":   un toque y van 5 fichas (lunes a viernes); tocando de nuevo se cambian los días.
 * - "dias": se marcan los días en que suele pasar (una ficha por día).
 * - "una":  una ficha para usar cuando toque.
 */
export type ModoGrupo = "lv" | "dias" | "una";

export interface ActividadCatalogo {
  id:     string;
  nombre: string;
  emoji:  string; // provisorio hasta tener ilustración propia
}

export interface GrupoCatalogo {
  id:     GrupoSemana;
  icono:  string;
  titulo: string;
  ayuda:  string;
  modo:   ModoGrupo;
  actividades: ActividadCatalogo[];
}

const a = (id: string, nombre: string, emoji: string): ActividadCatalogo => ({ id, nombre, emoji });

// Cuántas actividades se muestran por grupo antes del "Ver más". El orden de
// cada lista importa: van primero las más comunes.
export const VISIBLES_POR_GRUPO = 12;

/** Normaliza para buscar: sin tildes ni mayúsculas ("Fútbol" → "futbol"). */
export const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const GRUPOS: GrupoCatalogo[] = [
  {
    id: "fijas", icono: "🏫", titulo: "Colegio y actividades fijas", modo: "lv",
    ayuda: "Lo que pasa casi todos los días de semana. Un toque y van 5 fichas, de lunes a viernes. Si son otros días, tocala de nuevo y cambialos.",
    actividades: [
      a("cole", "Ir al cole", "🏫"), a("guarde", "Guardería", "🧸"), a("jardin", "Jardín", "🌼"),
      a("almuerzo-cole", "Almuerzo en el cole", "🥪"), a("almuerzo-casa", "Almuerzo en casa", "🍽️"), a("transporte", "Transporte escolar", "🚌"),
      a("tarea", "Tarea", "📚"), a("siesta", "Siesta", "😴"), a("ninera", "Niñera", "🧑‍🍼"),
      a("busca-mama", "Me busca mamá", "👩"), a("busca-papa", "Me busca papá", "👨"), a("busca-abuelos", "Me buscan los abuelos", "👵"),
      // Detrás de "Ver más"
      a("turno-tarde", "Turno tarde", "🌇"), a("ed-fisica", "Educación física", "🤸"), a("biblioteca", "Biblioteca", "📖"),
      a("apoyo", "Apoyo escolar", "✏️"), a("extension", "Extensión horaria", "⏰"), a("juego-libre", "Juego libre", "🧩"),
    ],
  },
  {
    id: "extras", icono: "⚽", titulo: "Actividades extras", modo: "dias",
    ayuda: "Deportes, clases y talleres. Marcá los días que suele tener, así sabemos cuántas fichas mandarte.",
    actividades: [
      a("futbol", "Fútbol", "⚽"), a("natacion", "Natación", "🏊"), a("danza", "Danza", "🩰"),
      a("ingles", "Inglés", "🔤"), a("musica", "Música", "🎵"), a("arte", "Arte", "🎨"),
      a("gimnasia", "Gimnasia", "🤸"), a("karate", "Karate", "🥋"), a("basquet", "Básquet", "🏀"),
      a("tenis", "Tenis", "🎾"), a("particular", "Clase particular", "📖"), a("terapia", "Terapia", "💬"),
      // Detrás de "Ver más" — deportes
      a("voley", "Vóley", "🏐"), a("handball", "Handball", "🤾"), a("hockey", "Hockey", "🏑"), a("rugby", "Rugby", "🏉"),
      a("padel", "Pádel", "🎾"), a("patin", "Patín", "⛸️"), a("taekwondo", "Taekwondo", "🥋"), a("judo", "Judo", "🥋"),
      a("atletismo", "Atletismo", "🏃"), a("equitacion", "Equitación", "🐴"), a("yoga", "Yoga", "🧘"),
      // clases y talleres
      a("ajedrez", "Ajedrez", "♟️"), a("robotica", "Robótica", "🤖"), a("computacion", "Computación", "💻"), a("teatro", "Teatro", "🎭"),
      a("coro", "Coro", "🎤"), a("piano", "Piano", "🎹"), a("guitarra", "Guitarra", "🎸"), a("violin", "Violín", "🎻"),
      a("bateria", "Batería", "🥁"), a("cocina", "Cocina", "🧑‍🍳"), a("scouts", "Scouts", "🏕️"),
      // terapias
      a("fono", "Fonoaudiología", "🗣️"), a("psicopedagogia", "Psicopedagogía", "🧠"), a("terapia-ocupacional", "Terapia ocupacional", "🧩"),
      a("kinesiologia", "Kinesiología", "💪"), a("psicologia", "Psicología", "💭"),
    ],
  },
  {
    id: "familia", icono: "👨‍👩‍👧", titulo: "Actividades familiares", modo: "dias",
    ayuda: "Con quién está y qué hacen juntos. Marcá los días en que suele pasar, para calcular las fichas.",
    actividades: [
      a("abuelos", "Abuelos", "👵"), a("casa-papa", "Casa de papá", "🏡"), a("casa-mama", "Casa de mamá", "🏠"),
      a("primos", "Primos", "👧"), a("iglesia", "Iglesia", "⛪"), a("asado", "Asado", "🍖"),
      a("plaza", "Plaza", "🛝"), a("paseo", "Paseo", "🌳"), a("comer-afuera", "Comer afuera", "🍔"),
      a("peli", "Peli en casa", "🍿"), a("dia-casa", "Día en casa", "🛋️"), a("almuerzo-familiar", "Almuerzo familiar", "🍲"),
      // Detrás de "Ver más"
      a("tios", "Tíos", "🧑‍🤝‍🧑"), a("padrinos", "Padrinos", "💝"), a("quinta", "Quinta", "🏞️"), a("campo", "Campo", "🐄"),
      a("pileta", "Pileta", "🏖️"), a("parque", "Parque", "🌲"), a("shopping", "Shopping", "🛍️"), a("feria", "Feria", "🧺"),
      a("heladeria", "Heladería", "🍦"), a("bici", "Andar en bici", "🚲"), a("pesca", "Pesca", "🎣"),
      a("cocinar-juntos", "Cocinar juntos", "🥣"), a("juegos-mesa", "Juegos de mesa", "🎲"), a("noche-pizza", "Noche de pizza", "🍕"),
      a("mascota", "Pasear a la mascota", "🐶"), a("ordenar-casa", "Ordenar la casa", "🧹"),
    ],
  },
  {
    id: "ocasionales", icono: "🎂", titulo: "Ocasionales", modo: "una",
    ayuda: "Lo que pasa algunas semanas. Te mandamos una ficha de cada una para cuando toque.",
    actividades: [
      a("cumple", "Cumpleaños", "🎂"), a("doctor", "Doctor", "🩺"), a("dentista", "Dentista", "🦷"),
      a("sin-clases", "No hay clases", "🚫"), a("feriado", "Feriado", "📅"), a("amigos", "Jugar con amigos", "🤝"),
      a("visita", "Viene visita", "🚪"), a("excursion", "Excursión", "🚌"), a("cine", "Cine", "🎬"),
      a("viaje", "Viaje", "✈️"), a("super", "Súper", "🛒"), a("vacuna", "Vacuna", "💉"),
      // Detrás de "Ver más" — salud y trámites
      a("oculista", "Oculista", "👓"), a("analisis", "Análisis", "🧪"), a("peluqueria", "Peluquería", "💇"), a("veterinario", "Veterinario", "🐾"),
      // colegio
      a("acto", "Acto escolar", "🎓"), a("examen", "Examen", "📝"), a("torneo", "Torneo o partido", "🏆"),
      a("festival", "Festival o presentación", "🎤"), a("disfraz", "Día de disfraz", "🦸"),
      // salidas
      a("pijamada", "Pijamada", "🌙"), a("campamento", "Campamento", "⛺"), a("vacaciones", "Vacaciones", "🌴"), a("playa", "Playa", "🏖️"),
      a("zoo", "Zoológico", "🦁"), a("museo", "Museo", "🏛️"), a("obra", "Obra de teatro", "🎭"), a("circo", "Circo", "🎪"),
      a("parque-diversiones", "Parque de diversiones", "🎡"),
      // fechas y eventos
      a("fiesta", "Fiesta", "🎉"), a("casamiento", "Casamiento", "💒"), a("navidad", "Navidad", "🎄"), a("ano-nuevo", "Año Nuevo", "🎆"),
      a("reyes", "Reyes", "👑"), a("dia-nino", "Día del Niño", "🎈"), a("pascua", "Pascua", "🐣"),
      // familia
      a("mama-viaja", "Mamá viaja", "🧳"), a("papa-viaja", "Papá viaja", "🧳"),
    ],
  },
];

// Dibujos para las actividades que crea la familia (provisorios).
export const EMOJIS_NUEVA = [
  "⭐", "🏃", "🎹", "🥋", "🏀", "⚾", "🐴", "🧘", "🎤", "🧪", "🙏", "🐶",
  "🚗", "🏥", "🎒", "📚", "🌳", "🏕️", "🎁", "❤️", "👨‍👩‍👧", "🧑‍🏫", "🎈", "🌙",
];

export function grupo(id: GrupoSemana): GrupoCatalogo {
  return GRUPOS.find((g) => g.id === id)!;
}

export function cantidadFichas(dias: number[]): number {
  return dias.length || 1;
}

export function totalFichas(fichas: FichaSemana[]): number {
  return fichas.reduce((n, f) => n + f.cantidad, 0);
}

/** "Lun a Vie", "Todos los días" o "Mar · Jue". */
export function textoDias(dias: number[]): string {
  const d = [...dias].sort((a, b) => a - b);
  if (d.length === 7) return "Todos los días";
  // 3 o más días seguidos se leen como rango: "Lun a Jue".
  if (d.length >= 3 && d.every((x, i) => i === 0 || x === d[i - 1]! + 1)) {
    return `${DIAS_CORTOS[d[0]!]} a ${DIAS_CORTOS[d[d.length - 1]!]}`;
  }
  return d.map((x) => DIAS_CORTOS[x]).join(" · ");
}

/**
 * Días en que suele ir cada ficha. Las fijas con cantidad editada no tienen
 * días marcados: se reparten desde el lunes. Las ocasionales no tienen día.
 */
export function diasDe(f: FichaSemana): number[] {
  if (f.dias.length) return f.dias;
  if (f.grupo === "ocasionales") return [];
  return Array.from({ length: Math.min(f.cantidad, 7) }, (_, i) => i);
}

/** Días sin ninguna ficha (sin contar ocasionales, que no tienen día). */
export function diasVacios(fichas: FichaSemana[]): number[] {
  const usados = new Set(fichas.flatMap(diasDe));
  return DIAS_LARGOS.map((_, i) => i).filter((i) => !usados.has(i));
}

/** "Lun · Mar", "el fin de semana", "el domingo"… para avisar qué días quedan vacíos. */
export function textoDiasVacios(dias: number[]): string {
  if (dias.length === 2 && dias[0] === 5 && dias[1] === 6) return "el fin de semana";
  if (dias.length === 1) return `el ${DIAS_LARGOS[dias[0]!]!.toLowerCase()}`;
  return dias.map((d) => DIAS_CORTOS[d]).join(", ");
}

/** Reparte las fichas por sus días: un ejemplo de cómo podría quedar armado. */
export function ejemploArmado(fichas: FichaSemana[]): { id: string; emoji: string }[][] {
  const filas: { id: string; emoji: string }[][] = DIAS_LARGOS.map(() => []);
  for (const g of GRUPOS) {
    for (const f of fichas) {
      if (f.grupo !== g.id) continue;
      for (const d of diasDe(f)) if (filas[d]!.length < LUGARES_POR_DIA) filas[d]!.push({ id: f.id, emoji: f.emoji });
    }
  }
  return filas;
}
