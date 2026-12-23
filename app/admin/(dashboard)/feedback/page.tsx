import { createSupabaseServerClient } from "@/lib/supabase-server";
import FeedbackView, { type FilaFeedback } from "@/components/admin/FeedbackView";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const { data, error } = await (await createSupabaseServerClient())
    .from("feedback")
    .select("id, created_at, tipo, motivo, puntaje, texto, pantalla, pedido_id")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <div className="max-w-4xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Feedback</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Los comentarios del botón de los personalizadores y la calificación al terminar un pedido.
        </p>
      </header>
      {error
        ? <p className="text-sm text-zinc-700">Falta crear la tabla de feedback en Supabase (supabase/feedback.sql). Mientras tanto, lo que llega se guarda en Mensajes.</p>
        : <FeedbackView filas={(data ?? []) as FilaFeedback[]} />}
    </div>
  );
}
