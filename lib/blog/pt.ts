import type { IdArticulo } from "./slugs";
import type { Texto } from "./tipos";

const AAP = "Academia Americana de Pediatria (HealthyChildren.org, em inglês)";
const RUTINAS = { nombre: `A importância das rotinas em família, ${AAP}`, url: "https://www.healthychildren.org/English/family-life/family-dynamics/Pages/The-Importance-of-Family-Routines.aspx" };
const VISUAL = "https://challengingbehavior.org/docs/backpack/BackpackConnection_routines_bedtime.pdf";

const pt: Record<IdArticulo, Texto> = {
  vestirse: {
    titulo: "Meu filho não quer se vestir de manhã: o que fazer",
    descripcion: "O que preparar na noite anterior, como dar opções sem negociar e como parar de repetir a mesma coisa toda manhã antes da escola.",
    tema: "Manhãs",
    portadaAlt: "Um pai abotoa a camisa do filho na sala.",
    respuesta: "Deixe a roupa escolhida na noite anterior, ofereça duas opções em vez de uma ordem e siga sempre os mesmos passos na mesma ordem. Se os passos estiverem desenhados à vista, seu filho pode olhar o que vem depois e você para de repetir.",
    secciones: [
      { titulo: "Por que ele resiste", piezas: [
        "Por volta dos 3 anos, muitas crianças começam a dizer não para tudo, e a roupa é uma das brigas mais comuns. É uma fase em que elas querem se afirmar.",
        "Também tem a pressa. Uma criança dessa idade ainda não entende o relógio: quem sabe que são 6h40 é você.",
      ] },
      { titulo: "O que tentar amanhã", piezas: [
        { pasos: [
          ["Decidam na noite anterior", "Escolham juntos a roupa e deixem a mochila pronta. A manhã já começa com essas duas discussões resolvidas."],
          ["Deixe a roupa em ordem", "Do jeito que se veste: roupa íntima, camiseta, calça, casaco."],
          ["Dê duas opções", "As duas precisam servir para você. A pergunta deixa de ser se ele vai se vestir e passa a ser com o quê."],
          ["Longe da TV", "Com a tela ligada, demora muito mais."],
          ["Algo gostoso no final", "Tomar café com você ou brincar cinco minutos."],
        ] },
      ] },
      { titulo: "Como falar", piezas: [
        { frases: { antes: "Em vez de", despues: "Tente", filas: [
          ["“Se veste logo.”", "“O casaco azul ou o vermelho?”"],
          ["“Você sempre demora!”", "“O que vem depois das meias?”"],
          ["“Deixa que eu faço.”", "“Você põe a calça, eu ajudo com os botões.”"],
        ] } },
      ] },
      { titulo: "Se ele quer fazer sozinho e demora", piezas: [
        "Terminar por ele é o mais rápido hoje e o mais lento a longo prazo. Comece pelo fácil, como as meias ou uma calça de elástico, e deixe botões, cadarços e zíperes para depois.",
        { consejo: { titulo: "Pratiquem sem pressa", texto: "O fim de semana é o melhor momento. Se durante a semana o tempo é curto, acordá-lo dez minutos antes costuma custar menos que a briga." } },
      ] },
      { titulo: "Como montar a rotina da manhã", piezas: [
        "Uma lista com desenhos funciona melhor para quem ainda não lê. Poucos passos, sempre na mesma ordem e na altura dos olhos da criança.",
        { secuencia: { titulo: "Um exemplo", items: [["amanecer", "Acordar"], ["bano", "Banheiro"], ["ropa", "Se vestir"], ["desayuno", "Café"], ["dientes", "Dentes"], ["mochila", "Mochila"]] } },
        "Deixe que ele marque cada passo ao terminar. Dá para fazer em casa com uma folha, desenhos e fita adesiva.",
        { consulta: "Se as brigas acontecem o dia todo e não só com a roupa, ou se o que ele não quer é ir para a escola, converse com a professora e com o pediatra." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Se preferir não desenhar, nós fazemos", enlace: "quadros de rotina com o nome de cada criança" },
    fuentes: [
      RUTINAS,
      { nombre: "Birras na hora de se vestir, Guiainfantil (em espanhol)", url: "https://www.guiainfantil.com/educacion/conducta/los-desesperantes-berrinches-de-los-ninos-porque-no-quieren-vestirse/" },
      { nombre: "Três passos para a criança se vestir sozinha, Eroski Consumer (em espanhol)", url: "https://www.consumer.es/bebe/ninos-y-ropa-tres-pasos-para-que-se-vistan-solos.html" },
      { nombre: "10 ideias para uma manhã tranquila, PBS para pais (em espanhol)", url: "https://www.pbs.org/es/parents/prospera/10-ideas-para-una-rutina-matutina-tranquila" },
    ],
  },
  dormir: {
    titulo: "Como montar uma rotina para dormir sem brigas",
    descripcion: "Uma rotina de noite curta para crianças, passo a passo: quando desligar as telas, o que fazer quando ele pede mais uma coisa e um exemplo para copiar.",
    tema: "Noites",
    portadaAlt: "Uma mãe e sua filha leem uma história na cama.",
    respuesta: "Escolha quatro ou cinco passos tranquilos, faça todas as noites na mesma ordem e no mesmo horário, e desligue as telas pelo menos uma hora antes. O que mais ajuda é seu filho saber o que vem depois.",
    secciones: [
      { titulo: "Um exemplo para copiar", piezas: [
        { secuencia: { titulo: "Todas as noites, nesta ordem", items: [["banera", "Banho"], ["ropa", "Pijama"], ["dientes", "Dentes"], ["libro", "Uma história"], ["abrazo", "Abraço"], ["luna", "Dormir"]] } },
        "A ordem são vocês que decidem. A Academia Americana de Pediatria resume em três passos: escovar os dentes, livro e cama, no mesmo horário toda noite.",
      ] },
      { titulo: "O que vale cuidar", piezas: [
        { puntos: [
          "Telas desligadas pelo menos uma hora antes de dormir, e fora do quarto.",
          "Nada de brincadeiras agitadas nesse momento. Melhor histórias, conversa ou músicas.",
          "Luz baixa desde o começo da rotina.",
          "Que ele durma na própria cama, com seu bichinho ou cobertor. Uma luz noturna ajuda se ele tem medo do escuro.",
        ] },
      ] },
      { titulo: "Se pede água, outra história, outro abraço", piezas: [
        "Coloque na rotina. Se ele sempre pede água, o copo de água vira um passo, antes da história. O que já está na lista não precisa ser discutido depois de apagar a luz.",
        { frases: { antes: "Em vez de", despues: "Tente", filas: [
          ["“Tá bom, só mais uma.”", "“Hoje são duas histórias. Qual vai primeiro?”"],
          ["“Já para a cama!”", "“O que falta na lista?”"],
          ["“Levantou de novo?”", "“É hora de dormir”, e de volta para a cama."],
        ] } },
      ] },
      { titulo: "Por que ajuda estar desenhada", piezas: [
        "Um quadro com desenhos ou fotos mostra os passos e o que se espera dele, mesmo que ainda não saiba ler.",
        { consejo: { titulo: "Conte algo sobre amanhã", texto: "Às vezes eles resistem porque sentem que o dia acabou e vão perder alguma coisa. Coloque no final um desenho do que vem, como a escola ou o parquinho." } },
        { consulta: "Não querer ir para a cama ou acordar à noite é comum nessa idade. Se você se preocupa com como ou quanto ele dorme, converse com o pediatra." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Se preferir já pronta, nós fazemos", enlace: "quadros com a rotina da noite e a da manhã" },
    fuentes: [
      { nombre: `Escovar, livro, cama, ${AAP}`, url: "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/Brush-Book-Bed.aspx" },
      { nombre: `Hábitos saudáveis de sono, ${AAP}`, url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx" },
      { nombre: "O sono na idade pré-escolar, Nemours KidsHealth (em inglês)", url: "https://www.nemours.org/kidshealth/parents/articles/sleep-preschool.html" },
      { nombre: "Rotinas para dormir, ChallengingBehavior.org (PDF, em inglês)", url: VISUAL },
    ],
  },
  recompensas: {
    titulo: "Quadro de recompensas: como usar para que funcione",
    descripcion: "Como escolher o hábito, quantos passos usar, que prêmios dar sem gastar e quando parar de usar o quadro de recompensas.",
    tema: "Hábitos",
    portadaAlt: "Um menino arruma seus brinquedos sobre uma mesa, em um quarto organizado.",
    respuesta: "Escolha um só hábito, diga de forma concreta, combinem juntos o prêmio e quantos passos faltam, e cole o adesivo assim que ele fizer. Nunca tire um que ele já ganhou. Quando ele parar de pedir os adesivos, o quadro cumpriu seu papel.",
    secciones: [
      { titulo: "Como começar", piezas: [
        { pasos: [
          ["Um hábito por vez", "O que está mais difícil hoje. Os outros esperam."],
          ["Escolham o prêmio juntos", "Tem que importar para ele, não para você."],
          ["Que ele saiba quanto falta", "Deixe claro quantos adesivos são, para ele poder contar."],
          ["À vista", "Pendure onde ele veja todos os dias."],
          ["Na hora", "Cole o adesivo assim que ele fizer, e diga o que ele fez bem."],
        ] },
      ] },
      { titulo: "Diga de forma concreta", piezas: [
        { frases: { antes: "Muito geral", despues: "Dá para entender", filas: [
          ["“Se comporte.”", "“Guarde os brinquedos antes do jantar.”"],
          ["“Me obedeça.”", "“Quando eu chamar para comer, venha para a mesa.”"],
          ["“Seja mais organizado.”", "“A roupa suja vai no cesto.”"],
        ] } },
      ] },
      { titulo: "5 passos ou 10?", piezas: [
        { opciones: [
          ["5", "Para começar", "Ou se ele tem menos de 5 anos. O prêmio chega logo e ele entende como funciona."],
          ["10", "Para os maiores", "Ou se ele já usou um e pegou o jeito."],
        ] },
        "Um passo não precisa ser um dia. Se é algo que acontece duas vezes por dia, como escovar os dentes, ele pode ganhar dois.",
      ] },
      { titulo: "Prêmios que não custam dinheiro", piezas: [
        { ideas: [["cena", "Escolher o jantar"], ["plaza", "Ir ao parquinho preferido"], ["peli", "Noite de filme com pipoca"], ["abrazo", "Um tempo só com a mãe ou o pai"], ["carpa", "Dormir em uma barraca no quarto"], ["bici", "Um passeio de bicicleta juntos"]] },
      ] },
      { titulo: "Os erros mais comuns", piezas: [
        { errores: [
          ["Tirar adesivos como castigo", "Pode envergonhar e tirar a vontade. Se hoje não deu, hoje não tem adesivo e amanhã continua."],
          ["Cinco hábitos ao mesmo tempo", "Nenhum pega de verdade."],
          ["Mudar as regras no meio do caminho", "O combinado se cumpre."],
          ["Um prêmio que demora demais", "Se parece impossível, ele para de tentar."],
        ] },
      ] },
      { titulo: "Ele não vai se acostumar com o prêmio?", piezas: [
        "É uma dúvida justa, e por isso o quadro é para um período.",
        { consejo: { titulo: "O sinal para parar", texto: "Quando ele perde o interesse ou esquece de pedir o adesivo, costuma ser porque já faz sozinho. Aí você pode ir deixando de lado aos poucos." } },
      ] },
    ],
    cierre: { producto: "recompensas", texto: "Dá para desenhar em uma folha. Se quiser um com o nome do seu filho, fazemos", enlace: "este quadro de recompensas" },
    fuentes: [
      { nombre: `Reforço positivo por meio de recompensas, ${AAP}`, url: "https://www.healthychildren.org/English/family-life/family-dynamics/Pages/Positive-Reinforcement-Through-Rewards.aspx" },
    ],
  },
  semana: {
    titulo: "Meu filho pergunta todo dia o que tem hoje",
    descripcion: "Como mostrar a semana para uma criança que ainda não lê: o que colocar no calendário, como fazer em casa e como usar toda manhã.",
    tema: "Organização",
    portadaAlt: "Na cozinha, uma mãe entrega a lancheira ao filho, que já está de mochila.",
    respuesta: "“Amanhã” e “quinta-feira” são difíceis de entender para uma criança. Coloque a semana na parede com uma linha por dia e um desenho por atividade, e marquem juntos toda manhã que dia é. Assim ela pode ver sozinha se hoje tem escola, futebol ou avós.",
    secciones: [
      { titulo: "O que colocar", piezas: [
        "O que muda de um dia para o outro. O que acontece todos os dias, como banho ou jantar, fica melhor em uma rotina separada.",
        { puntos: [
          "Os dias de escola e os dias em casa.",
          "Esportes, inglês, música, terapias.",
          "Quem busca: mãe, pai, avós.",
          "Em que casa dorme, se tem duas.",
          "O especial: um aniversário, o dentista, uma vacina.",
        ] },
      ] },
      { titulo: "Como fica uma semana", piezas: [
        { semana: { titulo: "Um exemplo", dias: [
          ["Segunda", [["cole", "Escola"], ["pelota", "Esporte"]]], ["Terça", [["cole", "Escola"], ["abuelos", "Avós"]]], ["Quarta", [["cole", "Escola"], ["musica", "Música"]]],
          ["Quinta", [["cole", "Escola"], ["pelota", "Esporte"]]], ["Sexta", [["cole", "Escola"], ["pintura", "Arte"]]], ["Sábado", [["cumple", "Festa"], ["plaza", "Parque"]]], ["Domingo", [["casa", "Casa"], ["bici", "Bicicleta"]]],
        ] } },
      ] },
      { titulo: "Como fazer em casa", piezas: [
        { pasos: [
          ["Sete linhas em uma cartolina", "Uma por dia. Pinte sábado e domingo de outra cor, para mostrar que são diferentes."],
          ["Um cartãozinho por atividade", "Com um desenho ou uma foto."],
          ["Que dê para tirar", "Com velcro ou fita, para trocar de lugar na semana seguinte."],
          ["Uma seta para hoje", "Um prendedor de roupa também serve."],
        ] },
      ] },
      { titulo: "Como usar", piezas: [
        "No domingo, montem juntos a semana que vem. É um bom momento para contar o que sai do comum. E toda manhã, deixe seu filho mover a seta.",
        { consejo: { titulo: "Quando perguntar “o que tem hoje?”", texto: "Responda: “Olhe no seu calendário”. No começo vocês vão juntos; depois ele vai sozinho." } },
        "Se algo for cancelado, troquem o desenho juntos. Ver o cartão sair do calendário ajuda a explicar.",
      ] },
      { titulo: "Se ele tem duas casas", piezas: [
        "Mostrar em que dias ele fica em cada casa evita que precise perguntar. Se possível, tenham o mesmo calendário nas duas.",
      ] },
    ],
    cierre: { producto: "semana", texto: "Se preferir partir de um já pronto, fazemos", enlace: "um quadro semanal com o nome da criança" },
    fuentes: [RUTINAS, { nombre: "Rotinas para dormir, sobre quadros visuais, ChallengingBehavior.org (PDF, em inglês)", url: VISUAL }],
  },
  opciones: {
    titulo: "Quadro de rotina: caseiro, para imprimir ou personalizado",
    descripcion: "As diferenças entre fazer o quadro de rotina em casa, imprimir um grátis, comprar um magnético ou pedir um com o nome do seu filho.",
    tema: "Ideias para casa",
    portadaAlt: "Uma criança desenha com giz de cera em uma folha.",
    respuesta: "Se você quer testar se ajuda seu filho, faça em casa ou imprima um grátis. Se já sabe que vão usar todos os dias, vale um mais resistente. Um aviso: nós vendemos quadros, então leve isso em conta ao ler.",
    secciones: [
      { titulo: "As quatro opções", piezas: [
        { tabla: { columnas: ["", "A favor", "Contra", "Para quem"], filas: [
          ["Feito em casa", "Quase de graça, e vocês montam juntos", "Leva tempo e o papel se gasta", "Quem quer testar"],
          ["Grátis para imprimir", "Você tem hoje", "Costuma vir sem o nome e com atividades fixas", "Quem precisa de algo já"],
          ["Magnético", "Reutilizável e fácil de trocar", "Peças pequenas, e só as atividades que vêm nele", "Crianças maiores"],
          ["Personalizado", "O nome e as atividades dele", "Custa mais e, se for PDF, você imprime", "Quem vai usar todos os dias"],
        ] } },
      ] },
      { titulo: "No que reparar, compre onde comprar", piezas: [
        { puntos: [
          "Que as atividades sejam as da sua casa. Se diz “passear com o cachorro” e vocês não têm cachorro, perde o sentido.",
          "Que dê para entender sem ler.",
          "Que ele possa marcar o que fez: velcro, ímã, adesivo ou lápis.",
          "Que tenha poucos passos.",
          "Que aguente mãos molhadas, se ficar perto do banheiro.",
        ] },
        { consulta: "Para menores de 3 anos, evite ímãs e peças soltas que possam ser levadas à boca." },
      ] },
      { titulo: "Se fizer em casa", piezas: [
        { pasos: [
          ["Escolham de 4 a 6 atividades", "As que vocês já fazem, na ordem em que fazem."],
          ["Desenhem ou colem fotos", "Se seu filho desenhar, vai olhar mais."],
          ["Pendurem na altura dele", "Onde a rotina acontece: o quarto, o banheiro ou a porta."],
        ] },
      ] },
      { titulo: "Se você mesmo imprimir", piezas: [
        { consejo: { titulo: "Peça papel grosso e plastificação fosca", texto: "A brilhante reflete a luz e dificulta ver. Papel comum serve para testar por alguns dias." } },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Os nossos são os da última linha: em PDF, com o nome da criança, para imprimir em casa ou em uma gráfica. Você pode ver", enlace: "como são os quadros de rotina" },
    fuentes: [],
  },
};
export default pt;
