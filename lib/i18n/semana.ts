// Textos del Tablero Semanal por idioma: actividades, personalizador, detalle
// de producto y PDF. La lógica (días, fichas, límites) vive en lib/semana.ts.
//
// Las ilustraciones no llevan texto: el nombre de cada ficha lo escriben la web
// y el PDF, así que para sumar un idioma alcanza con traducir este archivo.
import type { Locale } from "@/lib/i18n";
import type { FichaSemana, GrupoSemana } from "@/types/pedido";
import type { FiltroSemana } from "@/lib/semana";

// ─── Actividades ──────────────────────────────────────────────────────────────
// En español el nombre está en el catálogo (GRUPOS, en lib/semana.ts).
const ACTIVIDADES: Record<Exclude<Locale, "es">, Record<string, string>> = {
  en: {
    cole: "School", guarde: "Daycare", jardin: "Preschool", "almuerzo-cole": "Lunch at school", "almuerzo-casa": "Lunch at home",
    transporte: "School bus", tarea: "Homework", siesta: "Nap", ninera: "Babysitter", "busca-mama": "Mom picks me up",
    "busca-papa": "Dad picks me up", "busca-abuelos": "Grandparent pickup", "turno-tarde": "Afternoon school", "ed-fisica": "PE class",
    biblioteca: "Library", apoyo: "Tutoring", extension: "After-school care", "juego-libre": "Free play",
    futbol: "Soccer", natacion: "Swimming", danza: "Dance", ingles: "Language class", musica: "Music", arte: "Art", gimnasia: "Gymnastics",
    karate: "Karate", basquet: "Basketball", tenis: "Tennis", particular: "Private lesson", terapia: "Therapy", voley: "Volleyball",
    handball: "Handball", hockey: "Field hockey", rugby: "Rugby", padel: "Padel", patin: "Skating", taekwondo: "Taekwondo", judo: "Judo",
    atletismo: "Track", equitacion: "Horse riding", yoga: "Yoga", ajedrez: "Chess", robotica: "Robotics", computacion: "Computer class",
    teatro: "Drama", coro: "Choir", piano: "Piano", guitarra: "Guitar", violin: "Violin", bateria: "Drums", cocina: "Cooking class",
    scouts: "Scouts", fono: "Speech therapy", psicopedagogia: "Learning support", "terapia-ocupacional": "Occupational therapy",
    kinesiologia: "Physical therapy", psicologia: "Counseling",
    abuelos: "Grandparents", "casa-papa": "Dad's house", "casa-mama": "Mom's house", primos: "Cousins", iglesia: "Church", asado: "Barbecue",
    plaza: "Playground", paseo: "Family outing", "comer-afuera": "Eating out", peli: "Movie at home", "dia-casa": "Day at home",
    "almuerzo-familiar": "Family lunch", tios: "Aunt and uncle", padrinos: "Godparents", quinta: "Country house", campo: "Farm",
    pileta: "Pool", parque: "Park", shopping: "Shopping", feria: "Farmers market", heladeria: "Ice cream", bici: "Bike ride",
    pesca: "Fishing", "cocinar-juntos": "Cooking together", "juegos-mesa": "Board games", "noche-pizza": "Pizza night",
    mascota: "Walk the dog", "ordenar-casa": "Tidy the house",
    cumple: "Birthday", doctor: "Doctor", dentista: "Dentist", "sin-clases": "No school", feriado: "Holiday", amigos: "Playdate",
    visita: "Visitors", excursion: "Field trip", cine: "Movies", viaje: "Trip", super: "Groceries", vacuna: "Vaccine",
    oculista: "Eye doctor", analisis: "Lab test", peluqueria: "Haircut", veterinario: "Vet", acto: "School event", examen: "Test",
    torneo: "Game or match", festival: "Show or recital", disfraz: "Costume day", pijamada: "Sleepover", campamento: "Camping",
    vacaciones: "Vacation", playa: "Beach", zoo: "Zoo", museo: "Museum", obra: "Puppet show", circo: "Circus",
    "parque-diversiones": "Amusement park", fiesta: "Party", casamiento: "Wedding", navidad: "Christmas", "ano-nuevo": "New Year",
    reyes: "Three Kings Day", "dia-nino": "Children's Day", pascua: "Easter", "mama-viaja": "Mom travels", "papa-viaja": "Dad travels",
  },
  pt: {
    cole: "Escola", guarde: "Creche", jardin: "Educação infantil", "almuerzo-cole": "Almoço na escola", "almuerzo-casa": "Almoço em casa",
    transporte: "Transporte escolar", tarea: "Lição de casa", siesta: "Soneca", ninera: "Babá", "busca-mama": "Mamãe me busca",
    "busca-papa": "Papai me busca", "busca-abuelos": "Meus avós me buscam", "turno-tarde": "Turno da tarde", "ed-fisica": "Educação física",
    biblioteca: "Biblioteca", apoyo: "Reforço escolar", extension: "Período integral", "juego-libre": "Brincadeira livre",
    futbol: "Futebol", natacion: "Natação", danza: "Dança", ingles: "Inglês", musica: "Música", arte: "Arte", gimnasia: "Ginástica",
    karate: "Caratê", basquet: "Basquete", tenis: "Tênis", particular: "Aula particular", terapia: "Terapia", voley: "Vôlei",
    handball: "Handebol", hockey: "Hóquei", rugby: "Rúgbi", padel: "Padel", patin: "Patinação", taekwondo: "Taekwondo", judo: "Judô",
    atletismo: "Atletismo", equitacion: "Equitação", yoga: "Ioga", ajedrez: "Xadrez", robotica: "Robótica", computacion: "Informática",
    teatro: "Teatro", coro: "Coral", piano: "Piano", guitarra: "Violão", violin: "Violino", bateria: "Bateria", cocina: "Culinária",
    scouts: "Escoteiros", fono: "Fonoaudiologia", psicopedagogia: "Psicopedagogia", "terapia-ocupacional": "Terapia ocupacional",
    kinesiologia: "Fisioterapia", psicologia: "Psicologia",
    abuelos: "Avós", "casa-papa": "Casa do papai", "casa-mama": "Casa da mamãe", primos: "Primos", iglesia: "Igreja", asado: "Churrasco",
    plaza: "Parquinho", paseo: "Passeio", "comer-afuera": "Comer fora", peli: "Filme em casa", "dia-casa": "Dia em casa",
    "almuerzo-familiar": "Almoço em família", tios: "Tios", padrinos: "Padrinhos", quinta: "Chácara", campo: "Sítio", pileta: "Piscina",
    parque: "Parque", shopping: "Shopping", feria: "Feira", heladeria: "Sorveteria", bici: "Andar de bicicleta", pesca: "Pesca",
    "cocinar-juntos": "Cozinhar juntos", "juegos-mesa": "Jogos de tabuleiro", "noche-pizza": "Noite da pizza",
    mascota: "Passear com o cachorro", "ordenar-casa": "Arrumar a casa",
    cumple: "Aniversário", doctor: "Médico", dentista: "Dentista", "sin-clases": "Sem aula", feriado: "Feriado", amigos: "Brincar com amigos",
    visita: "Visita em casa", excursion: "Excursão", cine: "Cinema", viaje: "Viagem", super: "Supermercado", vacuna: "Vacina",
    oculista: "Oculista", analisis: "Exame de sangue", peluqueria: "Cabeleireiro", veterinario: "Veterinário", acto: "Evento da escola", examen: "Prova",
    torneo: "Torneio ou jogo", festival: "Apresentação", disfraz: "Dia da fantasia", pijamada: "Festa do pijama", campamento: "Acampamento",
    vacaciones: "Férias", playa: "Praia", zoo: "Zoológico", museo: "Museu", obra: "Teatro infantil", circo: "Circo",
    "parque-diversiones": "Parque de diversões", fiesta: "Festa", casamiento: "Casamento", navidad: "Natal", "ano-nuevo": "Ano Novo",
    reyes: "Dia de Reis", "dia-nino": "Dia das Crianças", pascua: "Páscoa", "mama-viaja": "Mamãe viaja", "papa-viaja": "Papai viaja",
  },
};

/** Nombre de la ficha en ese idioma. `nombre` es el del catálogo, en español. */
export function nombreActividad(act: { id: string; nombre: string }, idioma: Locale = "es"): string {
  return idioma === "es" ? act.nombre : ACTIVIDADES[idioma][act.id] ?? act.nombre;
}

// ─── Textos ───────────────────────────────────────────────────────────────────
interface Pantalla { titulo: string; bajada: string }

export interface SemanaDict {
  /** Lunes a domingo. */
  diasCortos: string[];
  diasLargos: string[];
  todosLosDias: string;
  rango: (desde: string, hasta: string) => string;
  elFinde: string;
  elDia: (dia: string) => string;
  colores: Record<string, string>;
  grupos: Record<GrupoSemana, string>;
  filtros: Record<FiltroSemana, string>;
  plantillas: Record<string, string>;
  /** Título de la web: "La semana de Sofía". */
  tituloTablero: (nombre: string) => string;
  // PDF
  semanaDe: string;       // renglón chico, arriba del nombre
  hoy: string;            // la flecha
  fichasDe: (nombre: string, total: number) => string;
  /** Nota al pie de cada mitad del tablero, en la versión para imprimir en casa. */
  parte: (n: number) => string;
  // Personalizador
  nombre: Pantalla;
  partida: (nombre: string) => Pantalla;
  ajustar: Pantalla;
  finalBajada: string;
  diasLlenos: (dias: string, varios: boolean, lugares: number) => string;
  tope: (max: number) => string;
  faltanFichas: (min: number, faltan: number) => string;
  faltaLlenar: (dias: string) => string;
  resumen: (fichas: number) => string;
  armarSemana: string;
  desdeCero: string;
  verTablero: string;
  buscar: string;
  filtrar: string;
  verMas: (n: number) => string;
  noEncontramos: (q: string) => string;
  faltaActividad: string;
  escribinos: string;
  mensajeWhatsapp: string;
  colorSemana: string;
  colorSemanaAria: string;
  loArman: string;
  /** Qué hace la familia: 1 según el formato, 2 y 3 iguales. */
  armarImpreso: string;
  armarDigital: string;
  armarDomingo: string;
  armarManana: string;
  susFichas: (n: number) => string;
  paraCuandoToque: string;
  asiVa: string;
  asiVaBajada: string;
  verGrande: string;
  cuantas: string;
  queDias: (actividad: string) => string;
  quitar: string;
  unaMenos: string;
  unaMas: string;
  laPegan: string;
  // Carrito
  corto: string;
  cortoSub: string;
  // Detalle de producto
  como: string;
  comoPasos: { titulo: string; texto: string }[];
  comoDigital: { titulo: string; texto: string };
  incluye: string;
  otroProducto: string;
  otroProductoLink: string;
}

const DICT: Record<Locale, SemanaDict> = {
  es: {
    diasCortos: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    diasLargos: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
    todosLosDias: "Todos los días",
    rango: (a, b) => `${a} a ${b}`,
    elFinde: "el fin de semana",
    elDia: (d) => `el ${d.toLowerCase()}`,
    colores: { celeste: "Celeste", rosa: "Rosa", amarillo: "Amarillo", lila: "Lila" },
    grupos: { fijas: "Colegio y actividades fijas", extras: "Actividades extras", familia: "Actividades familiares", ocasionales: "Ocasionales" },
    filtros: { todas: "Todas", fijas: "Colegio", extras: "Deportes y clases", familia: "Familia", ocasionales: "Ocasionales", vacaciones: "Vacaciones" },
    plantillas: {
      cole: "Va al cole", guarde: "Va a la guardería", abuelos: "Visita a los abuelos", futbol: "Hace fútbol", natacion: "Hace natación",
      danza: "Hace danza", ingles: "Estudia inglés", casas: "Vive en dos casas", finde: "Finde en familia",
    },
    tituloTablero: (n) => (n ? `La semana de ${n}` : "Tablero semanal"),
    semanaDe: "La semana de",
    hoy: "HOY",
    fichasDe: (n, t) => `Fichas de ${n} · ${t} + flecha HOY · 33 mm`,
    parte: (n) => `Hoja ${n} de 2 · Cortá por la línea punteada y uní las dos hojas por detrás`,
    nombre: { titulo: "Contanos el nombre", bajada: "Va grande arriba del tablero: “La semana de…”." },
    partida: (n) => ({ titulo: `¿Cómo es la semana de ${n}?`, bajada: "Tocá lo que haga y te la dejamos armada. Después la ajustás." }),
    ajustar: { titulo: "Ajustá su semana", bajada: "Tocá una actividad para sumarla y elegir sus días." },
    finalBajada: "Un ejemplo con sus fichas. En casa las pegan donde quieran.",
    diasLlenos: (d, v, l) => `${d} ya ${v ? "tienen" : "tiene"} ${l} fichas, que es lo que entra.`,
    tope: (m) => `Llegaste a ${m} fichas, una por cada lugar del tablero. Sacá alguna para sumar otra.`,
    faltanFichas: (m, f) => `Elegí al menos ${m} fichas: ${f === 1 ? "te falta 1" : `te faltan ${f}`}.`,
    faltaLlenar: (d) => `Falta llenar ${d}.`,
    resumen: (n) => `Tablero A3 y ${n} fichas`,
    armarSemana: "Armar su semana",
    desdeCero: "Empezar de cero",
    verTablero: "Ver mi tablero",
    buscar: "Buscar una actividad",
    filtrar: "Filtrar actividades",
    verMas: (n) => `Ver ${n} más`,
    noEncontramos: (q) => `No encontramos “${q}”.`,
    faltaActividad: "¿Falta alguna actividad?",
    escribinos: "Escribinos por WhatsApp",
    mensajeWhatsapp: "¡Hola! Estoy armando el Tablero Semanal y me falta una actividad: ",
    colorSemana: "Color de la semana",
    colorSemanaAria: "Color de lunes a viernes",
    loArman: "Lo arman juntos",
    armarImpreso: "Te llegan el tablero, las fichas y la flecha HOY, con su velcro y una bolsita para guardarlas.",
    armarDigital: "Imprimís el tablero, las fichas y la flecha HOY, y les ponés velcro.",
    armarDomingo: "El domingo pegan las fichas de cada día.",
    armarManana: "Cada mañana mueven la flecha al día que toca.",
    susFichas: (n) => `Sus ${n} fichas`,
    paraCuandoToque: "Para cuando toque",
    asiVa: "Así va su semana",
    asiVaBajada: "Es un ejemplo: las fichas se despegan y se cambian cuando quieran.",
    verGrande: "Ver el tablero en grande",
    cuantas: "¿Cuántas fichas?",
    queDias: (a) => `¿Qué días? · ${a}`,
    quitar: "Quitar",
    unaMenos: "Una ficha menos",
    unaMas: "Una ficha más",
    laPegan: "La pegan cuando toque.",
    corto: "Semanal",
    cortoSub: "Su semana en fichas con velcro",
    como: "Cómo funciona",
    comoPasos: [
      { titulo: "Elegís sus actividades", texto: "Cole, fútbol, abuelos… lo que haga en la semana." },
      { titulo: "Arman la semana juntos", texto: "Las fichas se pegan con velcro y se cambian cuando quieran." },
      { titulo: "Cada mañana, la flecha HOY", texto: "La mueve al día que toca y ya sabe qué viene." },
    ],
    comoDigital: { titulo: "Lo imprimís y arman la semana", texto: "Les ponés velcro a las fichas y las cambian cuando quieran." },
    incluye: "Qué incluye",
    otroProducto: "¿Lo que cuesta es vestirse, cepillarse o ir a dormir?",
    otroProductoLink: "Mirá el Tablero de Rutinas",
  },
  en: {
    diasCortos: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    diasLargos: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    todosLosDias: "Every day",
    rango: (a, b) => `${a} to ${b}`,
    elFinde: "the weekend",
    elDia: (d) => d,
    colores: { celeste: "Light blue", rosa: "Pink", amarillo: "Yellow", lila: "Lilac" },
    grupos: { fijas: "School and everyday activities", extras: "Sports and classes", familia: "Family time", ocasionales: "Now and then" },
    filtros: { todas: "All", fijas: "School", extras: "Sports and classes", familia: "Family", ocasionales: "Now and then", vacaciones: "Vacation" },
    plantillas: {
      cole: "Goes to school", guarde: "Goes to daycare", abuelos: "Grandma and grandpa", futbol: "Plays soccer", natacion: "Goes swimming",
      danza: "Takes dance", ingles: "Learns a language", casas: "Lives in two homes", finde: "Family weekend",
    },
    tituloTablero: (n) => (n ? `${n}'s week` : "Weekly chart"),
    semanaDe: "My week",
    hoy: "TODAY",
    fichasDe: (n, t) => `${n}'s cards · ${t} + TODAY arrow · 33 mm`,
    parte: (n) => `Sheet ${n} of 2 · Cut along the dotted line and join both sheets from behind`,
    nombre: { titulo: "Tell us their name", bajada: "It goes in big letters at the top of the chart." },
    partida: (n) => ({ titulo: `What is ${n}'s week like?`, bajada: "Tap what they do and we'll set it up for you. You can adjust it next." }),
    ajustar: { titulo: "Adjust their week", bajada: "Tap an activity to add it and choose its days." },
    finalBajada: "An example with their cards. At home, you stick them wherever you like.",
    diasLlenos: (d, v, l) => `${d} already ${v ? "have" : "has"} ${l} cards, which is all that fits.`,
    tope: (m) => `You've reached ${m} cards, one for every spot on the chart. Remove one to add another.`,
    faltanFichas: (m, f) => `Pick at least ${m} cards: ${f} to go.`,
    faltaLlenar: (d) => `Still empty: ${d}.`,
    resumen: (n) => `A3 chart and ${n} cards`,
    armarSemana: "Set up their week",
    desdeCero: "Start from scratch",
    verTablero: "See my chart",
    buscar: "Search activities",
    filtrar: "Filter activities",
    verMas: (n) => `See ${n} more`,
    noEncontramos: (q) => `We couldn't find “${q}”.`,
    faltaActividad: "Is an activity missing?",
    escribinos: "Message us on WhatsApp",
    mensajeWhatsapp: "Hi! I'm making the Weekly Chart and an activity is missing: ",
    colorSemana: "Weekday color",
    colorSemanaAria: "Monday to Friday color",
    loArman: "Set it up together",
    armarImpreso: "You get the chart, the cards and the TODAY arrow, with velcro and a little bag to keep them in.",
    armarDigital: "Print the chart, the cards and the TODAY arrow, and add velcro.",
    armarDomingo: "On Sunday, stick on the cards for each day.",
    armarManana: "Every morning, move the arrow to the right day.",
    susFichas: (n) => `Their ${n} cards`,
    paraCuandoToque: "For when it comes up",
    asiVa: "Their week so far",
    asiVaBajada: "This is an example: the cards come off and can be changed anytime.",
    verGrande: "See the chart full size",
    cuantas: "How many cards?",
    queDias: (a) => `Which days? · ${a}`,
    quitar: "Remove",
    unaMenos: "One card less",
    unaMas: "One card more",
    laPegan: "Stick it on when it comes up.",
    corto: "Weekly",
    cortoSub: "Their week in cards you stick on",
    como: "How it works",
    comoPasos: [
      { titulo: "Pick their activities", texto: "School, soccer, grandparents… whatever their week looks like." },
      { titulo: "Set up the week together", texto: "The cards stick on with velcro and can be changed anytime." },
      { titulo: "Every morning, the TODAY arrow", texto: "They move it to the right day and know what's coming." },
    ],
    comoDigital: { titulo: "Print it and set up the week", texto: "Add velcro to the cards and change them anytime." },
    incluye: "What's included",
    otroProducto: "Are getting dressed, brushing teeth or bedtime the hard part?",
    otroProductoLink: "See the Routine Chart",
  },
  pt: {
    diasCortos: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    diasLargos: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"],
    todosLosDias: "Todos os dias",
    rango: (a, b) => `${a} a ${b}`,
    elFinde: "o fim de semana",
    elDia: (d) => d.toLowerCase(),
    colores: { celeste: "Azul-claro", rosa: "Rosa", amarillo: "Amarelo", lila: "Lilás" },
    grupos: { fijas: "Escola e atividades fixas", extras: "Esportes e aulas", familia: "Em família", ocasionales: "De vez em quando" },
    filtros: { todas: "Todas", fijas: "Escola", extras: "Esportes e aulas", familia: "Família", ocasionales: "De vez em quando", vacaciones: "Férias" },
    plantillas: {
      cole: "Vai à escola", guarde: "Vai à creche", abuelos: "Visita os avós", futbol: "Joga futebol", natacion: "Faz natação",
      danza: "Faz dança", ingles: "Estuda inglês", casas: "Mora em duas casas", finde: "Fim de semana em família",
    },
    tituloTablero: (n) => (n ? `A semana de ${n}` : "Quadro semanal"),
    semanaDe: "A semana de",
    hoy: "HOJE",
    fichasDe: (n, t) => `Fichas de ${n} · ${t} + seta HOJE · 33 mm`,
    parte: (n) => `Folha ${n} de 2 · Corte na linha pontilhada e una as duas folhas por trás`,
    nombre: { titulo: "Conte o nome", bajada: "Vai em destaque no alto do quadro: “A semana de…”." },
    partida: (n) => ({ titulo: `Como é a semana de ${n}?`, bajada: "Toque no que faz parte dela e já deixamos montada. Depois você ajusta." }),
    ajustar: { titulo: "Ajuste a semana", bajada: "Toque em uma atividade para incluir e escolher os dias." },
    finalBajada: "Um exemplo com as fichas. Em casa, vocês colam onde quiserem.",
    diasLlenos: (d, v, l) => `${d} já ${v ? "têm" : "tem"} ${l} fichas, que é o que cabe.`,
    tope: (m) => `Você chegou a ${m} fichas, uma para cada lugar do quadro. Tire alguma para incluir outra.`,
    faltanFichas: (m, f) => `Escolha pelo menos ${m} fichas: ${f === 1 ? "falta 1" : `faltam ${f}`}.`,
    faltaLlenar: (d) => `Falta preencher: ${d}.`,
    resumen: (n) => `Quadro A3 e ${n} fichas`,
    armarSemana: "Montar a semana",
    desdeCero: "Começar do zero",
    verTablero: "Ver meu quadro",
    buscar: "Buscar uma atividade",
    filtrar: "Filtrar atividades",
    verMas: (n) => `Ver mais ${n}`,
    noEncontramos: (q) => `Não encontramos “${q}”.`,
    faltaActividad: "Falta alguma atividade?",
    escribinos: "Fale com a gente pelo WhatsApp",
    mensajeWhatsapp: "Olá! Estou montando o Quadro Semanal e falta uma atividade: ",
    colorSemana: "Cor da semana",
    colorSemanaAria: "Cor de segunda a sexta",
    loArman: "Montem juntos",
    armarImpreso: "Chegam o quadro, as fichas e a seta HOJE, com velcro e um saquinho para guardar.",
    armarDigital: "Você imprime o quadro, as fichas e a seta HOJE, e coloca velcro.",
    armarDomingo: "No domingo, vocês colam as fichas de cada dia.",
    armarManana: "Toda manhã, movem a seta para o dia certo.",
    susFichas: (n) => `As ${n} fichas`,
    paraCuandoToque: "Para quando acontecer",
    asiVa: "Assim está a semana",
    asiVaBajada: "É um exemplo: as fichas saem e podem ser trocadas quando quiserem.",
    verGrande: "Ver o quadro em tamanho maior",
    cuantas: "Quantas fichas?",
    queDias: (a) => `Quais dias? · ${a}`,
    quitar: "Tirar",
    unaMenos: "Uma ficha a menos",
    unaMas: "Uma ficha a mais",
    laPegan: "Vocês colam quando acontecer.",
    corto: "Semanal",
    cortoSub: "A semana em fichas com velcro",
    como: "Como funciona",
    comoPasos: [
      { titulo: "Escolha as atividades", texto: "Escola, futebol, avós… o que fizer parte da semana." },
      { titulo: "Montem a semana juntos", texto: "As fichas colam com velcro e podem ser trocadas quando quiserem." },
      { titulo: "Toda manhã, a seta HOJE", texto: "A criança move a seta para o dia certo e já sabe o que vem." },
    ],
    comoDigital: { titulo: "Imprima e montem a semana", texto: "Coloque velcro nas fichas e troquem quando quiserem." },
    incluye: "O que inclui",
    otroProducto: "O difícil é se vestir, escovar os dentes ou ir dormir?",
    otroProductoLink: "Veja o Quadro de Rotinas",
  },
};

export function getSemanaDict(idioma: Locale = "es"): SemanaDict {
  return DICT[idioma] ?? DICT.es;
}

// ─── Días en palabras ─────────────────────────────────────────────────────────

/** "Lun a Vie", "Todos los días" o "Mar · Jue". */
export function textoDias(dias: number[], idioma: Locale = "es"): string {
  const t = getSemanaDict(idioma);
  const d = [...dias].sort((a, b) => a - b);
  if (d.length === 7) return t.todosLosDias;
  // 3 o más días seguidos se leen como rango: "Lun a Jue".
  if (d.length >= 3 && d.every((x, i) => i === 0 || x === d[i - 1]! + 1)) {
    return t.rango(t.diasCortos[d[0]!]!, t.diasCortos[d[d.length - 1]!]!);
  }
  return d.map((x) => t.diasCortos[x]).join(" · ");
}

/** "Lun, Mar", "el fin de semana", "el domingo"… para avisar qué días quedan vacíos. */
export function textoDiasVacios(dias: number[], idioma: Locale = "es"): string {
  const t = getSemanaDict(idioma);
  if (dias.length === 2 && dias[0] === 5 && dias[1] === 6) return t.elFinde;
  if (dias.length === 1) return t.elDia(t.diasLargos[dias[0]!]!);
  return dias.map((d) => t.diasCortos[d]).join(", ");
}

/** Las mismas fichas con el nombre en otro idioma (un borrador empezado en /en y seguido en /pt). */
export function traducirFichas(fichas: FichaSemana[], catalogo: (f: FichaSemana) => { id: string; nombre: string } | undefined, idioma: Locale): FichaSemana[] {
  return fichas.map((f) => {
    const act = catalogo(f);
    return act ? { ...f, nombre: nombreActividad(act, idioma) } : f;
  });
}
