import type { Locale } from "@/lib/i18n";

interface TextosFeedback {
  boton: string; titulo: string; bajada: string;
  motivos: Record<"idea" | "error" | "otro", string>;
  ayuda: string; ayudaError: string; enviar: string; enviando: string; gracias: string; graciasBajada: string; error: string;
  pregunta: string; puntajes: [string, string, string, string, string]; bien: string; mal: string; listo: string;
}

const T: Record<Locale, TextosFeedback> = {
  es: {
    boton: "Dejar una sugerencia", titulo: "¿Qué nos querés contar?", bajada: "Nos ayuda a mejorar. Lo leemos todo.",
    motivos: { idea: "Una idea", error: "Algo no anda", otro: "Otra cosa" },
    ayuda: "Escribí lo que quieras", ayudaError: "Qué estabas haciendo y qué pasó",
    enviar: "Enviar", enviando: "Enviando…", gracias: "¡Gracias por contarnos!", graciasBajada: "Podés seguir donde estabas.", error: "No se pudo enviar. Probá de nuevo.",
    pregunta: "¿Qué tan fácil fue armar tu tablero?", puntajes: ["Muy difícil", "Difícil", "Normal", "Fácil", "Muy fácil"],
    bien: "¿Qué fue lo que más te gustó? (opcional)", mal: "¿Qué te costó? (opcional)", listo: "¡Gracias! Nos ayuda un montón.",
  },
  en: {
    boton: "Leave a suggestion", titulo: "What would you like to tell us?", bajada: "It helps us improve. We read everything.",
    motivos: { idea: "An idea", error: "Something's not working", otro: "Something else" },
    ayuda: "Write whatever you like", ayudaError: "What you were doing and what happened",
    enviar: "Send", enviando: "Sending…", gracias: "Thanks for telling us!", graciasBajada: "You can pick up where you left off.", error: "We couldn't send it. Please try again.",
    pregunta: "How easy was it to make your chart?", puntajes: ["Very hard", "Hard", "OK", "Easy", "Very easy"],
    bien: "What did you like most? (optional)", mal: "What was hard? (optional)", listo: "Thank you! This helps a lot.",
  },
  pt: {
    boton: "Deixar uma sugestão", titulo: "O que você quer nos contar?", bajada: "Ajuda a melhorar. Lemos tudo.",
    motivos: { idea: "Uma ideia", error: "Algo não funciona", otro: "Outra coisa" },
    ayuda: "Escreva o que quiser", ayudaError: "O que você estava fazendo e o que aconteceu",
    enviar: "Enviar", enviando: "Enviando…", gracias: "Obrigado por nos contar!", graciasBajada: "Pode continuar de onde parou.", error: "Não foi possível enviar. Tente de novo.",
    pregunta: "Foi fácil montar seu quadro?", puntajes: ["Muito difícil", "Difícil", "Normal", "Fácil", "Muito fácil"],
    bien: "Do que você mais gostou? (opcional)", mal: "O que foi difícil? (opcional)", listo: "Obrigado! Isso ajuda muito.",
  },
};

export const getFeedbackDict = (idioma: Locale = "es") => T[idioma] ?? T.es;
