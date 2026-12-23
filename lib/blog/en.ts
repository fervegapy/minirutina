import type { IdArticulo } from "./slugs";
import type { Texto } from "./tipos";

const AAP = "American Academy of Pediatrics (HealthyChildren.org)";
const RUTINAS = { nombre: `The Importance of Family Routines, ${AAP}`, url: "https://www.healthychildren.org/English/family-life/family-dynamics/Pages/The-Importance-of-Family-Routines.aspx" };
const VISUAL = "https://challengingbehavior.org/docs/backpack/BackpackConnection_routines_bedtime.pdf";

const en: Record<IdArticulo, Texto> = {
  vestirse: {
    titulo: "My child won't get dressed in the morning: what to do",
    descripcion: "What to set up the night before, how to offer choices without negotiating, and how to stop repeating yourself every school morning.",
    tema: "Mornings",
    portadaAlt: "A dad buttons his son's shirt in the living room.",
    respuesta: "Pick the clothes the night before, offer two choices instead of an order, and always do the same steps in the same order. If the steps are drawn where your child can see them, they can check what's next and you can stop repeating it.",
    secciones: [
      { titulo: "Why they push back", piezas: [
        "Around age 3, many kids start saying no to everything, and clothes are one of the most common battles. It's a stage when they're trying to be their own person.",
        "Then there's the rush. A child that age can't read a clock yet: the one who knows it's 7:40 is you.",
      ] },
      { titulo: "What to try tomorrow", piezas: [
        { pasos: [
          ["Decide the night before", "Choose the clothes together and pack the backpack. The morning starts with both arguments already settled."],
          ["Lay the clothes out in order", "The way they go on: underwear, shirt, pants, jacket."],
          ["Give two choices", "Both should work for you. The question is no longer whether to get dressed, but in what."],
          ["Away from the TV", "With a screen on, it takes much longer."],
          ["Something nice at the end", "Breakfast with you, or five minutes of play."],
        ] },
      ] },
      { titulo: "How to say it", piezas: [
        { frases: { antes: "Instead of", despues: "Try", filas: [
          ["“Get dressed already.”", "“The blue jacket or the red one?”"],
          ["“You always take forever!”", "“What comes after socks?”"],
          ["“Never mind, I'll do it.”", "“You do the pants, I'll help with the buttons.”"],
        ] } },
      ] },
      { titulo: "If they want to do it alone and it takes ages", piezas: [
        "Finishing for them is the fastest option today and the slowest in the long run. Start with the easy things, like socks or elastic-waist pants, and leave buttons, laces and zippers for later.",
        { consejo: { titulo: "Practice when there's no rush", texto: "Weekends are best. If weekdays are too tight, waking them ten minutes earlier usually costs less than the fight." } },
      ] },
      { titulo: "Building the morning routine", piezas: [
        "A list with pictures works better for a child who can't read yet. Keep it short, always in the same order, and at their eye level.",
        { secuencia: { titulo: "An example", items: [["amanecer", "Wake up"], ["bano", "Bathroom"], ["ropa", "Get dressed"], ["desayuno", "Breakfast"], ["dientes", "Teeth"], ["mochila", "Backpack"]] } },
        "Let them mark each step when it's done. You can make one at home with paper, drawings and tape.",
        { consulta: "If the battles happen all day and not just over clothes, or if what they don't want is to go to school, talk to their teacher and their pediatrician." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "If you'd rather not draw it, we make", enlace: "routine charts with each child's name" },
    fuentes: [
      RUTINAS,
      { nombre: "Tantrums over getting dressed, Guiainfantil (in Spanish)", url: "https://www.guiainfantil.com/educacion/conducta/los-desesperantes-berrinches-de-los-ninos-porque-no-quieren-vestirse/" },
      { nombre: "Three steps for kids to dress themselves, Eroski Consumer (in Spanish)", url: "https://www.consumer.es/bebe/ninos-y-ropa-tres-pasos-para-que-se-vistan-solos.html" },
      { nombre: "10 ideas for a calm morning routine, PBS for parents (in Spanish)", url: "https://www.pbs.org/es/parents/prospera/10-ideas-para-una-rutina-matutina-tranquila" },
    ],
  },
  dormir: {
    titulo: "How to build a bedtime routine without battles",
    descripcion: "A short bedtime routine for kids, step by step: when to turn off screens, what to do about “one more thing”, and an example to copy.",
    tema: "Bedtime",
    portadaAlt: "A mom and her daughter read a story in bed.",
    respuesta: "Choose four or five calm steps, do them every night in the same order and at the same time, and turn screens off at least an hour before. What helps most is that your child knows what comes next.",
    secciones: [
      { titulo: "An example to copy", piezas: [
        { secuencia: { titulo: "Every night, in this order", items: [["banera", "Bath"], ["ropa", "Pajamas"], ["dientes", "Teeth"], ["libro", "A story"], ["abrazo", "Hug"], ["luna", "Sleep"]] } },
        "The order is up to you. The American Academy of Pediatrics sums it up in three steps: brush, book and bed, at the same time every night.",
      ] },
      { titulo: "What to watch for", piezas: [
        { puntos: [
          "Screens off at least an hour before sleep, and out of the bedroom.",
          "No active play at that time. Stories, talking or songs work better.",
          "Dim lights from the start of the routine.",
          "Falling asleep in their own bed, with their stuffed animal or blanket. A night light helps if they're afraid of the dark.",
        ] },
      ] },
      { titulo: "Water, one more story, one more hug", piezas: [
        "Put it in the routine. If they always ask for water, the glass of water becomes a step, before the story. What's already on the list doesn't need to be argued about after lights out.",
        { frases: { antes: "Instead of", despues: "Try", filas: [
          ["“Fine, just one more.”", "“Tonight it's two stories. Which goes first?”"],
          ["“Bed, now!”", "“What's left on the list?”"],
          ["“Are you up again?”", "“It's time to sleep,” and back to bed."],
        ] } },
      ] },
      { titulo: "Why pictures help", piezas: [
        "A schedule with drawings or photos shows the steps and what's expected, even if they can't read.",
        { consejo: { titulo: "Tell them about tomorrow", texto: "Sometimes they resist because the day is ending and they feel they'll miss out. Add a picture of what's coming at the end, like school or the park." } },
        { consulta: "Not wanting to go to bed, or waking at night, is common at this age. If you're worried about how or how much your child sleeps, talk to their pediatrician." },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "If you'd like it ready-made, we make", enlace: "charts with the bedtime and morning routines" },
    fuentes: [
      { nombre: `Brush, Book, Bed, ${AAP}`, url: "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/Brush-Book-Bed.aspx" },
      { nombre: `Healthy Sleep Habits, ${AAP}`, url: "https://www.healthychildren.org/English/healthy-living/sleep/Pages/healthy-sleep-habits-how-many-hours-does-your-child-need.aspx" },
      { nombre: "Sleep and Your Preschooler, Nemours KidsHealth", url: "https://www.nemours.org/kidshealth/parents/articles/sleep-preschool.html" },
      { nombre: "Bedtime routines, ChallengingBehavior.org (PDF)", url: VISUAL },
    ],
  },
  recompensas: {
    titulo: "Reward charts: how to make one actually work",
    descripcion: "How to choose the habit, how many steps to use, rewards that don't cost money, and when to stop using a reward chart.",
    tema: "Habits",
    portadaAlt: "A boy sorts his toys on a table in a tidy room.",
    respuesta: "Choose one habit, describe it clearly, agree together on the reward and how many steps it takes, and add the sticker as soon as it's done. Never take back one they've earned. When they stop asking for stickers, the chart has done its job.",
    secciones: [
      { titulo: "How to start", piezas: [
        { pasos: [
          ["One habit at a time", "The one that's hardest right now. The others can wait."],
          ["Choose the reward together", "It has to matter to them, not to you."],
          ["Show how far there is to go", "Be clear about how many stickers it takes, so they can count them."],
          ["Keep it in sight", "Hang it where they'll see it every day."],
          ["Right away", "Add the sticker as soon as it's done, and say what they did well."],
        ] },
      ] },
      { titulo: "Be specific", piezas: [
        { frases: { antes: "Too vague", despues: "Clear", filas: [
          ["“Be good.”", "“Put your toys away before dinner.”"],
          ["“Listen to me.”", "“When I call you to eat, come to the table.”"],
          ["“Be tidier.”", "“Dirty clothes go in the basket.”"],
        ] } },
      ] },
      { titulo: "5 steps or 10?", piezas: [
        { opciones: [
          ["5", "To get started", "Or for kids under 5. The reward comes soon and they see how it works."],
          ["10", "For older kids", "Or if they've used one before and got the hang of it."],
        ] },
        "A step doesn't have to be a day. If it happens twice a day, like brushing teeth, they can earn two.",
      ] },
      { titulo: "Rewards that don't cost money", piezas: [
        { ideas: [["cena", "Choosing dinner"], ["plaza", "Going to their favorite park"], ["peli", "Movie night with popcorn"], ["abrazo", "Time alone with mom or dad"], ["carpa", "Sleeping in a tent in their room"], ["bici", "A bike ride together"]] },
      ] },
      { titulo: "The most common mistakes", piezas: [
        { errores: [
          ["Taking stickers away as punishment", "It can shame them and kill the motivation. If today didn't work out, there's no sticker today and you carry on tomorrow."],
          ["Five habits at once", "None of them sticks."],
          ["Changing the rules halfway", "Keep what you agreed on."],
          ["A reward that takes too long", "If it feels impossible, they stop trying."],
        ] },
      ] },
      { titulo: "Won't they get hooked on rewards?", piezas: [
        "It's a fair question, and it's why the chart is only for a while.",
        { consejo: { titulo: "The sign it's time to stop", texto: "When they lose interest or forget to ask for the sticker, it's usually because they already do it on their own. That's when you can phase it out little by little." } },
      ] },
    ],
    cierre: { producto: "recompensas", texto: "You can draw one on a sheet of paper. If you want one with your child's name, we make", enlace: "this reward chart" },
    fuentes: [
      { nombre: `Positive Reinforcement Through Rewards, ${AAP}`, url: "https://www.healthychildren.org/English/family-life/family-dynamics/Pages/Positive-Reinforcement-Through-Rewards.aspx" },
    ],
  },
  semana: {
    titulo: "“What are we doing today?” A weekly calendar for kids",
    descripcion: "How to show the week to a child who can't read yet: what to put on the calendar, how to make it at home and how to use it each morning.",
    tema: "Planning",
    portadaAlt: "In the kitchen, a mom hands a lunch box to her son, who already has his backpack on.",
    respuesta: "“Tomorrow” and “Thursday” are hard for a child to grasp. Put the week on the wall with one row per day and one picture per activity, and mark together each morning what day it is. That way they can check on their own whether today is school, soccer or grandparents.",
    secciones: [
      { titulo: "What to include", piezas: [
        "What changes from day to day. What happens every day, like bath or dinner, works better in a separate routine.",
        { puntos: [
          "School days and days at home.",
          "Sports, languages, music, therapies.",
          "Who picks them up: mom, dad, grandparents.",
          "Which home they sleep in, if they have two.",
          "Special things: a birthday, the dentist, a vaccine.",
        ] },
      ] },
      { titulo: "What a week looks like", piezas: [
        { semana: { titulo: "An example", dias: [
          ["Monday", [["cole", "School"], ["pelota", "Sports"]]], ["Tuesday", [["cole", "School"], ["abuelos", "Grandparents"]]], ["Wednesday", [["cole", "School"], ["musica", "Music"]]],
          ["Thursday", [["cole", "School"], ["pelota", "Sports"]]], ["Friday", [["cole", "School"], ["pintura", "Art"]]], ["Saturday", [["cumple", "Birthday"], ["plaza", "Park"]]], ["Sunday", [["casa", "Home"], ["bici", "Bike"]]],
        ] } },
      ] },
      { titulo: "How to make it at home", piezas: [
        { pasos: [
          ["Seven rows on a poster board", "One per day. Color Saturday and Sunday differently so they stand out."],
          ["A small card per activity", "With a drawing or a photo."],
          ["Make them removable", "With velcro or tape, so you can move them around next week."],
          ["An arrow for today", "A clothespin works too."],
        ] },
      ] },
      { titulo: "How to use it", piezas: [
        "On Sunday, set up the coming week together. It's a good time to talk about anything unusual. And every morning, let your child move the arrow.",
        { consejo: { titulo: "When they ask “what are we doing today?”", texto: "Answer: “Check your calendar.” At first you go together; later they go alone." } },
        "If something gets canceled, change the picture together. Seeing it come off the calendar helps explain it.",
      ] },
      { titulo: "If they have two homes", piezas: [
        "Showing which days they spend in each home saves them from having to ask. If you can, keep the same calendar in both.",
      ] },
    ],
    cierre: { producto: "semana", texto: "If you'd rather start from a ready design, we make", enlace: "a printable weekly chart with your child's name" },
    fuentes: [RUTINAS, { nombre: "Bedtime routines, on visual schedules, ChallengingBehavior.org (PDF)", url: VISUAL }],
  },
  opciones: {
    titulo: "Routine charts: homemade, printable or personalized?",
    descripcion: "The differences between making a routine chart at home, printing a free one, buying a magnetic one or ordering one with your child's name.",
    tema: "Ideas for home",
    portadaAlt: "A child draws with crayons on a sheet of paper.",
    respuesta: "If you want to see whether it helps your child, make one at home or print a free one. If you already know you'll use it every day, go for a sturdy one. Full disclosure: we sell charts, so keep that in mind as you read.",
    secciones: [
      { titulo: "The four options", piezas: [
        { tabla: { columnas: ["", "Pros", "Cons", "Who it's for"], filas: [
          ["Homemade", "Almost free, and you make it together", "Takes time and paper wears out", "Anyone who wants to test it"],
          ["Free printable", "You have it today", "Usually no name and fixed activities", "Anyone who needs something now"],
          ["Magnetic", "Reusable and easy to change", "Small parts, and only the activities it comes with", "Older kids"],
          ["Personalized", "Their name and their activities", "Costs more, and you print it if it's a PDF", "Anyone who'll use it every day"],
        ] } },
      ] },
      { titulo: "What to look for, wherever you buy", piezas: [
        { puntos: [
          "Activities that match your home. If it says “walk the dog” and you don't have a dog, it loses its point.",
          "It makes sense without reading.",
          "Your child can mark what's done: velcro, magnet, sticker or pencil.",
          "It has few steps.",
          "It can handle wet hands if it's near the bathroom.",
        ] },
        { consulta: "For children under 3, avoid magnets or loose parts they could put in their mouth." },
      ] },
      { titulo: "If you make it at home", piezas: [
        { pasos: [
          ["Pick 4 to 6 activities", "The ones you already do, in the order you do them."],
          ["Draw them or use photos", "If your child draws it, they'll look at it more."],
          ["Hang it at their height", "Where the routine happens: the bedroom, the bathroom or the door."],
        ] },
      ] },
      { titulo: "If you print it yourself", piezas: [
        { consejo: { titulo: "Ask for thick paper and matte lamination", texto: "Glossy lamination reflects light and is harder to see. Plain paper is fine for trying it out for a few days." } },
      ] },
    ],
    cierre: { producto: "rutinas", texto: "Ours are in the last row: personalized PDFs you print at home or at a print shop. You can see", enlace: "what the routine charts look like" },
    fuentes: [],
  },
};
export default en;
