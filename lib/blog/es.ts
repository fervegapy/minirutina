import type { IdArticulo } from "./slugs";
import type { Texto } from "./tipos";

const AAP = "Academia Americana de Pediatría (HealthyChildren.org)";

const es: Record<IdArticulo, Texto> = {
  vestirse: {
    titulo: "Mi hijo no se quiere vestir a la mañana: qué hacer",
    descripcion: "Qué preparar la noche anterior, cómo dar a elegir sin negociar y cómo dejar de repetir lo mismo todas las mañanas antes del cole.",
    tema: "Mañanas",
    portadaAlt: "Un papá le abrocha la camisa a su hijo en el living.",
    respuesta: "Dejá la ropa elegida la noche anterior, ofrecé dos opciones en vez de una orden y hacé siempre los mismos pasos en el mismo orden. Si los pasos están dibujados a la vista, tu hijo puede mirar qué sigue y vos dejás de repetirlo.",
    secciones: [
      { titulo: "Por qué se resiste", piezas: [
        "Alrededor de los 3 años muchos chicos empiezan a decir que no a todo, y la ropa es una de las peleas más comunes. Es una etapa en la que buscan diferenciarse de los padres.",
        "También está el apuro. Un chico de esa edad todavía no entiende el reloj: el que sabe que son las 6:40 sos vos.",
      ] },
      { titulo: "Qué probar mañana", piezas: [
        { pasos: [
          ["Decidan la noche anterior", "Elijan juntos la ropa y dejen la mochila lista. La mañana arranca con esas dos discusiones resueltas."],
          ["Dejá la ropa en orden", "Como se pone: ropa interior, remera, pantalón, abrigo."],
          ["Dale dos opciones", "Que las dos te sirvan a vos. La pregunta ya no es si se viste, sino con qué."],
          ["Lejos de la tele", "Con la pantalla prendida tarda mucho más."],
          ["Algo lindo al final", "Desayunar con vos o jugar cinco minutos."],
        ] },
      ] },
      { titulo: "Cómo decirlo", piezas: [
        { frases: { antes: "En vez de", despues: "Probá con", filas: [
          ["“Vestite de una vez.”", "“¿La campera azul o la roja?”"],
          ["“¡Siempre tardás!”", "“¿Qué sigue después de las medias?”"],
          ["“Dejá, lo hago yo.”", "“Vos el pantalón, yo te ayudo con los botones.”"],
        ] } },
      ] },
      { titulo: "Si quiere hacerlo solo y tarda", piezas: [
        "Terminar por él es lo más rápido hoy y lo más lento a la larga. Empezá por lo fácil, como las medias o un pantalón con elástico, y dejá botones, cordones y cierres para después.",
        { consejo: { titulo: "Practiquen sin apuro", texto: "El fin de semana es el mejor momento. Si entre semana no alcanza el tiempo, levantarlo diez minutos antes suele costar menos que la pelea." } },
      ] },
      { titulo: "Cómo armar la rutina de la mañana", piezas: [
        "Una lista con dibujos le sirve más a un chico que todavía no lee. Pocos pasos, siempre en el mismo orden y a la altura de sus ojos.",
        { secuencia: { titulo: "Un ejemplo", items: [["amanecer", "Levantarse"], ["bano", "Baño"], ["ropa", "Vestirse"], ["desayuno", "Desayunar"], ["dientes", "Dientes"], ["mochila", "Mochila"]] } },
        "Dejalo marcar cada paso cuando lo termina. Podés hacerla en casa con una hoja, dibujos y cinta.",
        { consulta: "Si las peleas se repiten en todo el día y no solo con la ropa, o si lo que no quiere es ir al cole, hablalo con su maestra y con su pediatra." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Si preferís no dibujarla, nosotros hacemos", enlace: "tableros de rutina con el nombre de cada chico" },
    fuentes: [
      { nombre: `La importancia de las rutinas familiares, ${AAP}`, url: "https://www.healthychildren.org/Spanish/family-life/family-dynamics/Paginas/The-Importance-of-Family-Routines.aspx" },
      { nombre: "Los berrinches de los niños porque no quieren vestirse, Guiainfantil", url: "https://www.guiainfantil.com/educacion/conducta/los-desesperantes-berrinches-de-los-ninos-porque-no-quieren-vestirse/" },
      { nombre: "Niños y ropa: tres pasos para que se vistan solos, Eroski Consumer", url: "https://www.consumer.es/bebe/ninos-y-ropa-tres-pasos-para-que-se-vistan-solos.html" },
      { nombre: "10 ideas para una rutina matutina tranquila, PBS para padres", url: "https://www.pbs.org/es/parents/prospera/10-ideas-para-una-rutina-matutina-tranquila" },
    ],
  },
  dormir: {
    titulo: "Cómo armar una rutina para dormir sin peleas",
    descripcion: "Una rutina de noche corta para niños, paso a paso: cuándo apagar las pantallas, qué hacer si pide una cosa más y un ejemplo para copiar.",
    tema: "Noches",
    portadaAlt: "Una mamá y su hija leen un cuento en la cama.",
    respuesta: "Elegí cuatro o cinco pasos tranquilos, hacelos todas las noches en el mismo orden y a la misma hora, y apagá las pantallas al menos una hora antes. Lo que más ayuda es que tu hijo sepa qué viene después.",
    secciones: [
      { titulo: "Un ejemplo para copiar", piezas: [
        { secuencia: { titulo: "Todas las noches, en este orden", items: [["banera", "Baño"], ["ropa", "Pijama"], ["dientes", "Dientes"], ["libro", "Un cuento"], ["abrazo", "Abrazo"], ["luna", "A dormir"]] } },
        "El orden lo ponen ustedes. La Academia Americana de Pediatría lo resume en tres pasos: cepillarse, libro y cama, a la misma hora cada noche.",
      ] },
      { titulo: "Lo que conviene cuidar", piezas: [
        { puntos: [
          "Pantallas apagadas al menos una hora antes de dormir, y fuera de la pieza.",
          "Nada de juegos movidos en ese rato. Mejor cuentos, charla o canciones.",
          "Luces bajas desde que empieza la rutina.",
          "Que se duerma en su cama, con su peluche o su mantita. Una luz de noche ayuda si le da miedo la oscuridad.",
        ] },
      ] },
      { titulo: "Si pide agua, otro cuento, otro abrazo", piezas: [
        "Metelo en la rutina. Si siempre pide agua, el vaso de agua pasa a ser un paso, antes del cuento. Lo que ya está en la lista no hace falta discutirlo después de apagar la luz.",
        { frases: { antes: "En vez de", despues: "Probá con", filas: [
          ["“Bueno, uno más y listo.”", "“Hoy son dos cuentos. ¿Cuál va primero?”"],
          ["“¡A la cama ya!”", "“¿Qué nos falta de la lista?”"],
          ["“¿Otra vez te levantaste?”", "“Es hora de dormir”, y de vuelta a su cama."],
        ] } },
      ] },
      { titulo: "Por qué ayuda que esté dibujada", piezas: [
        "Un horario con dibujos o fotos le muestra los pasos y qué se espera de él, aunque no sepa leer.",
        { consejo: { titulo: "Contale algo de mañana", texto: "A veces se resisten porque sienten que se termina el día y se van a perder algo. Sumá al final un dibujo de lo que viene, como el cole o la plaza." } },
        { consulta: "Que a esta edad no quieran acostarse o se despierten de noche es frecuente. Si te preocupa cómo o cuánto duerme, hablalo con su pediatra." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Si preferís tenerla lista, nosotros hacemos", enlace: "tableros con la rutina de la noche y la de la mañana" },
    fuentes: [
      { nombre: `Cepillarse, Libro, Cama, ${AAP}`, url: "https://www.healthychildren.org/Spanish/healthy-living/oral-health/Paginas/Brush-Book-Bed.aspx" },
      { nombre: `Los buenos hábitos del sueño, ${AAP}`, url: "https://www.healthychildren.org/Spanish/healthy-living/sleep/Paginas/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx" },
      { nombre: "El sueño en niños de preescolar, Nemours KidsHealth", url: "https://www.nemours.org/es/kidshealth/parents/articles/sleep-preschool.html" },
      { nombre: "Cómo ayudar a su niño a la hora de dormir con éxito, ChallengingBehavior.org (PDF)", url: "https://challengingbehavior.org/docs/backpack/BackpackConnection_routines_bedtime_SP.pdf" },
    ],
  },
  recompensas: {
    titulo: "Tablero de recompensas: cómo usarlo para que funcione",
    descripcion: "Cómo elegir el hábito, cuántos pasos poner, qué premios dar sin gastar y cuándo dejar de usar el tablero de recompensas.",
    tema: "Hábitos",
    portadaAlt: "Un chico acomoda sus juguetes sobre una mesa, en una pieza ordenada.",
    respuesta: "Elegí un solo hábito, decilo de forma concreta, acuerden juntos el premio y cuántos pasos faltan, y pegá la figurita apenas lo hace. Nunca saques una que ya ganó. Cuando deje de pedirlas, el tablero cumplió.",
    secciones: [
      { titulo: "Cómo empezar", piezas: [
        { pasos: [
          ["Un hábito por vez", "El que más les cuesta hoy. Los otros esperan."],
          ["Elijan el premio juntos", "Tiene que importarle a él, no a vos."],
          ["Que sepa cuánto falta", "Dejá claro cuántas figuritas son, y que las pueda contar."],
          ["A la vista", "Colgalo donde lo vea todos los días."],
          ["En el momento", "Pegá la figurita apenas lo hace, y decile qué hizo bien."],
        ] },
      ] },
      { titulo: "Decilo de forma concreta", piezas: [
        { frases: { antes: "Muy general", despues: "Se entiende", filas: [
          ["“Portate bien.”", "“Guardá los juguetes antes de cenar.”"],
          ["“Hacé caso.”", "“Cuando te llamo a comer, vení a la mesa.”"],
          ["“Sé más ordenado.”", "“La ropa sucia va al canasto.”"],
        ] } },
      ] },
      { titulo: "¿5 pasos o 10?", piezas: [
        { opciones: [
          ["5", "Para empezar", "O si tiene menos de 5 años. El premio llega pronto y entiende cómo funciona."],
          ["10", "Con más edad", "O si ya usó uno y le tomó la mano."],
        ] },
        "Un paso no tiene que ser un día. Si es algo que pasa dos veces por día, como cepillarse los dientes, puede ganar dos.",
      ] },
      { titulo: "Premios que no cuestan plata", piezas: [
        { ideas: [["cena", "Elegir la cena"], ["plaza", "Ir a la plaza que más le gusta"], ["peli", "Noche de película con pororó"], ["abrazo", "Un rato solo con mamá o con papá"], ["carpa", "Dormir en una carpa en la pieza"], ["bici", "Una vuelta en bici juntos"]] },
      ] },
      { titulo: "Los errores más comunes", piezas: [
        { errores: [
          ["Quitar figuritas como castigo", "Puede avergonzarlo y sacarle las ganas. Si hoy no salió, hoy no hay figurita y mañana se sigue."],
          ["Cinco hábitos a la vez", "Ninguno termina de prender."],
          ["Cambiar las reglas a mitad de camino", "Lo acordado se cumple."],
          ["Un premio que tarda demasiado", "Si parece imposible, deja de intentarlo."],
        ] },
      ] },
      { titulo: "¿No se va a acostumbrar al premio?", piezas: [
        "Es una duda razonable, y por eso el tablero es para un tiempo.",
        { consejo: { titulo: "La señal para dejarlo", texto: "Cuando pierde interés o se olvida de pedir la figurita, suele ser porque ya lo hace solo. Ahí lo podés ir dejando de a poco." } },
      ] },
    ],
    cierre: { producto: "recompensas", texto: "Podés dibujarlo en una hoja. Si querés uno con su nombre y sus figuritas, hacemos", enlace: "este tablero de recompensas" },
    fuentes: [
      { nombre: `Refuerzo positivo a través de recompensas, ${AAP}`, url: "https://www.healthychildren.org/Spanish/family-life/family-dynamics/paginas/Positive-Reinforcement-Through-Rewards.aspx" },
    ],
  },
  semana: {
    titulo: "Mi hijo pregunta todos los días qué hay hoy",
    descripcion: "Cómo mostrarle la semana a un chico que todavía no lee: qué poner en el calendario, cómo armarlo en casa y cómo usarlo cada mañana.",
    tema: "Organización",
    portadaAlt: "En la cocina, una mamá le da la vianda a su hijo, que ya tiene la mochila puesta.",
    respuesta: "“Mañana” y “el jueves” son difíciles de entender para un chico. Poné la semana en la pared con una fila por día y un dibujo por actividad, y marquen juntos cada mañana qué día es. Así puede mirar solo si hoy hay cole, fútbol o abuelos.",
    secciones: [
      { titulo: "Qué poner", piezas: [
        "Lo que cambia de un día a otro. Lo que pasa todos los días, como bañarse o cenar, va mejor en una rutina aparte.",
        { puntos: [
          "Los días de cole y los días de casa.",
          "Deportes, inglés, música, terapias.",
          "Quién lo busca: mamá, papá, los abuelos.",
          "En qué casa duerme, si tiene dos.",
          "Lo especial: un cumple, el dentista, una vacuna.",
        ] },
      ] },
      { titulo: "Cómo se ve una semana", piezas: [
        { semana: { titulo: "Un ejemplo", dias: [
          ["Lunes", [["cole", "Cole"], ["pelota", "Deporte"]]], ["Martes", [["cole", "Cole"], ["abuelos", "Abuelos"]]], ["Miércoles", [["cole", "Cole"], ["musica", "Música"]]],
          ["Jueves", [["cole", "Cole"], ["pelota", "Deporte"]]], ["Viernes", [["cole", "Cole"], ["pintura", "Arte"]]], ["Sábado", [["cumple", "Cumple"], ["plaza", "Plaza"]]], ["Domingo", [["casa", "Casa"], ["bici", "Bici"]]],
        ] } },
      ] },
      { titulo: "Cómo armarlo en casa", piezas: [
        { pasos: [
          ["Siete filas en una cartulina", "Una por día. Pintá sábado y domingo de otro color, para que se note que son distintos."],
          ["Un cartelito por actividad", "Con un dibujo o una foto."],
          ["Que se despeguen", "Con velcro o cinta, así la próxima semana los cambian de lugar."],
          ["Una flecha para hoy", "También sirve un broche de la ropa."],
        ] },
      ] },
      { titulo: "Cómo usarlo", piezas: [
        "El domingo, armen juntos la semana que viene. Es un buen momento para contarle lo que no es habitual. Y cada mañana, que él mueva la flecha.",
        { consejo: { titulo: "Cuando pregunte “¿hoy qué hay?”", texto: "Contestale: “Fijate en tu tablero”. Al principio van juntos; después va solo." } },
        "Si algo se suspende, cambien el dibujo juntos. Verlo salir del tablero ayuda a explicarlo.",
      ] },
      { titulo: "Si tiene dos casas", piezas: [
        "Poner a la vista qué días está en cada casa le evita tener que preguntarlo. Si se puede, tengan el mismo calendario en las dos.",
      ] },
    ],
    cierre: { producto: "semana", texto: "Si preferís partir de uno ya diseñado, hacemos", enlace: "un tablero semanal con su nombre" },
    fuentes: [
      { nombre: `La importancia de las rutinas familiares, ${AAP}`, url: "https://www.healthychildren.org/Spanish/family-life/family-dynamics/Paginas/The-Importance-of-Family-Routines.aspx" },
      { nombre: "Cómo ayudar a su niño a la hora de dormir con éxito, sobre los horarios visuales, ChallengingBehavior.org (PDF)", url: "https://challengingbehavior.org/docs/backpack/BackpackConnection_routines_bedtime_SP.pdf" },
    ],
  },
  opciones: {
    titulo: "Tablero de rutinas: casero, para imprimir o ya impreso",
    descripcion: "Diferencias entre hacer el tablero de rutinas en casa, imprimir un PDF, comprar uno magnético o pedirlo impreso con el nombre de tu hijo.",
    tema: "Ideas para casa",
    portadaAlt: "Un chico dibuja con crayones en una hoja.",
    respuesta: "Si querés probar si a tu hijo le sirve, hacelo en casa o imprimí uno gratis. Si ya sabés que lo van a usar todos los días, conviene uno resistente. Aclaración: nosotros vendemos tableros, así que tenelo en cuenta al leer.",
    secciones: [
      { titulo: "Las cuatro opciones", piezas: [
        { tabla: { columnas: ["", "A favor", "En contra", "Para quién"], filas: [
          ["Hecho en casa", "Casi gratis y lo arman juntos", "Lleva tiempo y el papel se gasta", "Quien quiere probar"],
          ["Imprimible gratis", "Lo tenés hoy", "Suele venir sin su nombre y con actividades fijas", "Quien necesita algo ya"],
          ["Magnético", "Se reutiliza y se cambia fácil", "Piezas chicas, y las actividades son las que trae", "Chicos más grandes"],
          ["Personalizado", "Su nombre y sus actividades", "Cuesta más y, si es impreso, hay que esperarlo", "Quien lo va a usar todos los días"],
        ] } },
      ] },
      { titulo: "En qué fijarte, compres donde compres", piezas: [
        { puntos: [
          "Que las actividades sean las de tu casa. Si dice “sacar al perro” y no tienen perro, pierde sentido.",
          "Que se entienda sin leer.",
          "Que él pueda marcar lo que hizo: velcro, imán, figurita o lápiz.",
          "Que tenga pocos pasos.",
          "Que aguante manos mojadas, si va cerca del baño.",
        ] },
        { consulta: "Con menores de 3 años, que no tenga imanes ni piezas sueltas que se pueda llevar a la boca." },
      ] },
      { titulo: "Si lo hacés en casa", piezas: [
        { pasos: [
          ["Elijan de 4 a 6 actividades", "Las que ya hacen, en el orden en que las hacen."],
          ["Dibujen o peguen fotos", "Si lo dibuja tu hijo, lo va a mirar más."],
          ["Cuélguenlo a su altura", "Donde pasa la rutina: la pieza, el baño o la puerta."],
        ] },
      ] },
      { titulo: "Si lo imprimís vos", piezas: [
        { consejo: { titulo: "Pedí papel grueso y plastificado mate", texto: "El plastificado brillante refleja la luz y se ve menos. Con papel común sirve para probar unos días." } },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Los nuestros son los de la última fila: personalizados, impresos en Paraguay y en PDF para otros países. Podés ver", enlace: "cómo son los tableros de rutinas" },
    fuentes: [],
  },
};
export default es;
