/** Manda un comentario o una calificación. No incluye datos personales: solo en qué pantalla estaba. */
export async function enviarFeedback(f: {
  tipo: "comentario" | "calificacion"; motivo?: string; puntaje?: number; texto?: string; idioma?: string; pedidoId?: string | null;
}): Promise<boolean> {
  try {
    const r = await fetch("/api/feedback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, pantalla: window.location.pathname }),
    });
    return r.ok;
  } catch { return false; }
}
