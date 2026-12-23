"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getFeedbackDict } from "@/lib/i18n/feedback";
import { enviarFeedback } from "@/lib/feedback";
import type { Locale } from "@/lib/i18n";

/** Al terminar el pedido: una pregunta, un toque y, si quiere, un comentario. Una sola vez por pedido. */
export default function CalificarPedido({ idioma = "es", pedidoId }: { idioma?: Locale; pedidoId?: string | null }) {
  const t = getFeedbackDict(idioma);
  const clave = `mr_calificado:${pedidoId ?? "sin-pedido"}`;
  const [puntaje, setPuntaje] = useState(0);
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "listo" | "error">("");
  useEffect(() => {
    try { if (pedidoId && localStorage.getItem(clave)) setEstado("listo"); } catch {}
  }, [clave, pedidoId]);

  const mandar = async () => {
    setEstado("enviando");
    const ok = await enviarFeedback({ tipo: "calificacion", puntaje, texto, idioma, pedidoId });
    setEstado(ok ? "listo" : "error");
    if (ok && pedidoId) try { localStorage.setItem(clave, "1"); } catch {}
  };

  return (
    <section className="mt-8 w-full max-w-md rounded-3xl bg-white p-5 md:p-6 text-[#22244e]" aria-label={t.pregunta}>
      {estado === "listo" ? (
        <p role="status" className="py-2 text-base font-semibold">{t.listo}</p>
      ) : (
        <>
          <h2 className="text-lg font-semibold text-balance">{t.pregunta}</h2>
          <div className="mt-3 flex justify-center gap-1" role="radiogroup" aria-label={t.pregunta}>
            {t.puntajes.map((nombre, i) => {
              const lleno = i < puntaje;
              return (
                <Button key={nombre} type="button" variant="ghost" role="radio" aria-checked={puntaje === i + 1} aria-label={nombre} onClick={() => setPuntaje(i + 1)} className="size-12 p-0 rounded-full">
                  <Star className="size-8" strokeWidth={1.75} style={{ color: lleno ? "#e0a020" : "#22244e80", fill: lleno ? "#f2b53a" : "transparent" }} aria-hidden />
                </Button>
              );
            })}
          </div>
          <p className="h-5 text-sm font-medium" aria-live="polite">{puntaje ? t.puntajes[puntaje - 1] : ""}</p>
          {puntaje > 0 && (
            <div className="mt-3 flex flex-col gap-3">
              <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1000} className="min-h-20" aria-label={puntaje >= 4 ? t.bien : t.mal} placeholder={puntaje >= 4 ? t.bien : t.mal} />
              {estado === "error" && <p role="alert" className="text-sm font-medium text-[#a3281f]">{t.error}</p>}
              <Button type="button" onClick={mandar} disabled={estado === "enviando"} className="h-12 rounded-full text-base font-semibold bg-[#336aea] hover:bg-[#2856c7] text-white">
                {estado === "enviando" ? t.enviando : t.enviar}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
