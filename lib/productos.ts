export interface Producto {
  slug: string;
  nombre: string;
  tagline: string;
  emoji: string;
  accentColor: string;
  precioDesde: string;
  descripcion: string;
  paraQuien: string;
  incluye: string[];
  beneficios: { icono: string; titulo: string; desc: string }[];
  faqs: { q: string; a: string }[];
  customizerHref: string;
}

// El Tablero Semanal todavía no se vende: en producción sus páginas dan 404.
// Se ve en desarrollo y en el sitio de prueba (pagos bloqueados). Para
// lanzarlo, poner esto en true y sumarlo a la home.
export const SEMANA_VISIBLE =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_PAGOS_BLOQUEADOS === "1";

export const productos: Record<string, Producto> = {
  rutinas: {
    slug: "rutinas",
    nombre: "Rutina visual (día y noche)",
    tagline: "Son DOS tableros: uno para la rutina al despertarse y otro para la hora de dormir.",
    emoji: "🌅",
    accentColor: "#a8c5a0",
    precioDesde:          "Gs. 149.000",
    descripcion:
      "El producto incluye DOS tableros visuales — uno para cada momento clave del día. El primero organiza la rutina al despertarse (vestirse, lavarse los dientes, desayunar, mochila). El segundo, la rutina a la hora de dormir (baño, pijama, cuento, luz apagada). Con íconos claros y el nombre de tu hijo, los chicos saben qué viene después sin que tengas que decírselo.",
    paraQuien:
      "Ideal para niños de 2 a 8 años que están aprendiendo a ser más autónomos. Funciona especialmente bien en la mañana antes del colegio o guarde y en la rutina de antes de dormir.",
    incluye: [
      "2 tableros impresos en papel 300g (mañana + noche)",
      "Plastificado mate anti-reflejo",
      "Tamaño A4 (21 x 29 cm) cada uno",
      "Nombre de tu niño",
      "Hasta 7 actividades por tablero",
      "Velcros para marcar y desmarcar",
      "Color a elección",
      "Tiempo de entrega: 48 horas hábiles",
    ],
    beneficios: [
      {
        icono: "😌",
        titulo: "Menos conflictos",
        desc: "Cuando el niño sabe qué sigue, no hay sorpresas ni negociaciones. El tablero es la autoridad, no vos.",
      },
      {
        icono: "💪",
        titulo: "Más autonomía",
        desc: "Los chicos pueden revisar solos qué toca hacer. Se visten, se lavan los dientes y agarran la mochila sin que nadie se los pida.",
      },
      {
        icono: "😴",
        titulo: "Mejor calidad de sueño",
        desc: "Una rutina de noche visual reduce la ansiedad y acelera el proceso de ir a dormir hasta un 40%.",
      },
      {
        icono: "🎨",
        titulo: "100% personalizado",
        desc: "Su nombre, sus actividades, su color favorito. No es un tablero genérico — es el suyo.",
      },
    ],
    faqs: [
      {
        q: "¿En cuánto tiempo llega?",
        a: "En 48 horas desde que confirmamos el pago. Te mandamos el seguimiento por WhatsApp.",
      },
      {
        q: "¿Qué tamaño tiene?",
        a: "A4 (21x29cm) por defecto. Si querés A3, avisanos por WhatsApp antes de confirmar el pedido.",
      },
      {
        q: "¿Necesita marco?",
        a: "No. Viene listo para colgar con cinta doble faz o imanes de heladera. Aunque en una moldura queda muy lindo.",
      },
      {
        q: "¿Puedo pedir más de uno?",
        a: "Sí, y hacemos precio especial a partir de 2 unidades. Escribinos por WhatsApp.",
      },
    ],
    customizerHref: "/personalizar/rutinas",
  },

  recompensas: {
    slug: "recompensas",
    nombre: "Tablero de Recompensas",
    tagline: "Con este tablero, motivá a tu hijo a lograr lo que se proponga, paso a paso.",
    emoji: "⭐",
    accentColor: "#f5d78e",
    precioDesde:          "Gs. 149.000",
    descripcion:
      "Un tablero visual con 10 o 20 pasos (vos elegís cuántos), donde tu hijo va juntando figuritas hasta llegar a la recompensa que vos definís. Las figuritas vienen incluidas y elegís la ilustración al personalizar. Funciona mucho mejor que los castigos — los chicos se enganchan, quieren llenar el tablero y los hábitos se instalan solos.",
    paraQuien:
      "Para niños de 3 a 9 años. Ideal para instalar un hábito nuevo, atravesar un momento difícil (destete, mudanza, hermano nuevo) o simplemente como sistema de motivación cotidiano.",
    incluye: [
      "1 tablero impreso en papel 300g",
      "Plastificado mate anti-reflejo",
      "Tamaño A4 (21 x 29 cm)",
      "Nombre de tu niño",
      "Cantidad de pasos a elección",
      "Color a elección",
      "Stickers a elección",
      "Tiempo de entrega: 48 horas hábiles",
    ],
    beneficios: [
      {
        icono: "🌟",
        titulo: "Motivación intrínseca",
        desc: "Las estrellas hacen que el niño quiera cumplir — no porque lo obliguen, sino porque disfruta el proceso de completar.",
      },
      {
        icono: "🏆",
        titulo: "La recompensa la elegís vos",
        desc: "No tiene que ser un regalo caro. Puede ser una salida al parque, elegir la cena, o una película especial.",
      },
      {
        icono: "📈",
        titulo: "Hábitos en 3 semanas",
        desc: "Con constancia, los nuevos comportamientos se vuelven automáticos en menos de un mes.",
      },
      {
        icono: "❤️",
        titulo: "Sin culpa, sin castigos",
        desc: "El sistema es positivo por definición. Si no cumplió, simplemente no suma estrella — sin drama ni negatividad.",
      },
    ],
    faqs: [
      {
        q: "¿Cuántos pasos recomiendan?",
        a: "Para niños menores de 5 años, 10 pasos. Para mayores de 5, 20. La idea es que el premio no tarde demasiado en llegar.",
      },
      {
        q: "¿Cómo marcan los pasos?",
        a: "El tablero viene con los espacios y con las figuritas para pegar. La ilustración la elegís vos en el paso de personalización, así que son las que a tu hijo le gustan.",
      },
      {
        q: "¿Se puede usar para más de un hábito?",
        a: "El tablero está pensado para un hábito o comportamiento a la vez. Para múltiples hábitos, recomendamos el Tablero de Rutinas.",
      },
      {
        q: "¿En cuánto tiempo llega?",
        a: "En 48 horas desde que confirmamos el pago.",
      },
    ],
    customizerHref: "/personalizar/recompensas",
  },
  semana: {
    slug: "semana",
    nombre: "Tablero Semanal",
    tagline: "Para que sepa qué pasa cada día: cuándo hay cole, cuándo fútbol, cuándo va a lo de los abuelos.",
    emoji: "🗓️",
    accentColor: "#a8c8e8",
    precioDesde:          "Gs. 149.000",
    descripcion:
      "Un tablero A3 con el nombre de tu hijo y una fila para cada día de la semana. Las actividades vienen en fichas sueltas con velcro: el domingo arman la semana juntos y cada mañana mueven el cartel HOY. Muestra las actividades grandes de cada día (cole, deporte, visitas, salidas), no la rutina paso a paso: para eso está el Tablero de Rutinas.",
    paraQuien:
      "Para niños de 3 a 9 años a los que les da tranquilidad saber qué viene. Ideal si la semana cambia mucho de un día a otro, si alternan casas o si tienen varias actividades.",
    incluye: [
      "1 tablero A3 impreso en papel 300g con plastificado mate",
      "Nombre de tu niño y color a elección",
      "7 filas (lunes a domingo) con 8 lugares por día",
      "Fichas de las actividades que elijas, con velcro",
      "Cartel HOY para marcar el día",
      "Bolsita para guardar las fichas",
      "Tiempo de entrega: 48 horas hábiles",
    ],
    beneficios: [
      {
        icono: "🧭",
        titulo: "Sabe qué viene",
        desc: "Ver la semana le da previsibilidad: menos sorpresas, menos ansiedad y menos \"¿hoy qué hay?\".",
      },
      {
        icono: "🧩",
        titulo: "Se arma y se cambia",
        desc: "Las fichas se pegan y se despegan. Cada semana se arma distinta, sin imprimir nada nuevo.",
      },
      {
        icono: "🤝",
        titulo: "Un momento juntos",
        desc: "Armar la semana el domingo es un ritual corto para hablar de lo que viene.",
      },
      {
        icono: "🎨",
        titulo: "Con sus actividades",
        desc: "Elegís las actividades de tu familia y podés agregar las que no estén en la lista.",
      },
    ],
    faqs: [
      {
        q: "¿Viene con la semana armada?",
        a: "No. El tablero llega vacío, con velcro en cada lugar, y las fichas aparte. Las pegan donde quieran y las cambian cada semana.",
      },
      {
        q: "¿En qué se diferencia del Tablero de Rutinas?",
        a: "Rutinas muestra los pasos de la mañana y la noche (vestirse, cepillarse). El semanal muestra qué pasa cada día de la semana (cole, fútbol, abuelos). Se complementan.",
      },
      {
        q: "¿Cuántas fichas vienen?",
        a: "Las que elijas al personalizarlo: una por cada vez que pasa la actividad en la semana, más una de cada ocasional.",
      },
      {
        q: "¿En cuánto tiempo llega?",
        a: "En 48 horas hábiles desde que confirmamos el pago.",
      },
    ],
    customizerHref: "/personalizar/semana",
  },
};
