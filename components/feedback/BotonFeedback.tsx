"use client";
import { useState } from "react";
import { MessageCirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getFeedbackDict } from "@/lib/i18n/feedback";
import { enviarFeedback } from "@/lib/feedback";
import type { Locale } from "@/lib/i18n";

const MOTIVOS = ["idea", "error", "otro"] as const;

/** Botón chico para contar algo sin salir de donde se está: una idea, algo que no anda u otra cosa. */
export default function BotonFeedback({ idioma = "es", conTexto = false }: { idioma?: Locale; conTexto?: boolean }) {
  const t = getFeedbackDict(idioma);
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState<(typeof MOTIVOS)[number]>("idea");
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "listo" | "error">("");

  const mandar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado("enviando");
    const ok = await enviarFeedback({ tipo: "comentario", motivo, texto, idioma });
    setEstado(ok ? "listo" : "error");
    if (ok) setTexto("");
  };

  return (
    <>
      <Button type="button" variant="ghost" onClick={() => { setEstado(""); setAbierto(true); }} aria-label={t.boton} title={t.boton} className={conTexto ? "h-11 px-4 rounded-full text-sm font-medium text-[#22244e]/80" : "size-11 p-0 rounded-full text-[#22244e]"}>
        <MessageCirclePlus className={conTexto ? "size-5" : "size-6"} strokeWidth={1.75} aria-hidden />
        {conTexto && t.boton}
      </Button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent>
          {estado === "listo" ? (
            <div className="py-6 text-center" role="status">
              <DialogTitle className="text-xl font-bold">{t.gracias}</DialogTitle>
              <DialogDescription className="mt-1 text-base text-[#22244e]/75">{t.graciasBajada}</DialogDescription>
            </div>
          ) : (
            <form onSubmit={mandar} className="flex flex-col gap-4">
              <div className="pr-10">
                <DialogTitle className="text-xl font-bold">{t.titulo}</DialogTitle>
                <DialogDescription className="mt-1 text-sm text-[#22244e]/75">{t.bajada}</DialogDescription>
              </div>
              <div className="flex flex-wrap gap-2" role="group">
                {MOTIVOS.map((m) => (
                  <Button
                    key={m}
                    type="button"
                    variant="outline"
                    aria-pressed={motivo === m}
                    onClick={() => setMotivo(m)}
                    className="h-10 px-4 rounded-full text-sm font-medium border-2"
                    style={{ borderColor: motivo === m ? "#22244e" : "#22244e26", backgroundColor: motivo === m ? "#f5d78e" : "#ffffff", color: "#22244e" }}
                  >
                    {t.motivos[m]}
                  </Button>
                ))}
              </div>
              <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1000} aria-label={t.titulo} placeholder={motivo === "error" ? t.ayudaError : t.ayuda} />
              {estado === "error" && <p role="alert" className="text-sm font-medium text-[#a3281f]">{t.error}</p>}
              <Button type="submit" disabled={estado === "enviando" || texto.trim().length < 3} className="h-12 rounded-full text-base font-semibold bg-[#336aea] hover:bg-[#2856c7] text-white">
                {estado === "enviando" ? t.enviando : t.enviar}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
