"use client";

// Compartir un artículo. Son links comunes, sin los scripts de cada red (que
// pesan y siguen a la gente). El utm deja ver en el admin las ventas que llegan así.
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOTON = "h-11 gap-2 rounded-full border-[#22244e]/20 bg-white px-4 text-sm font-semibold text-[#22244e] hover:bg-[#22244e]/5 dark:border-[#22244e]/20 dark:bg-white dark:hover:bg-[#22244e]/5";

export default function Compartir({ url, titulo, t }: { url: string; titulo: string; t: { compartir: string; copiar: string; copiado: string } }) {
  const [copiado, setCopiado] = useState(false);
  const con = (origen: string) => `${url}?utm_source=${origen}&utm_medium=blog`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt(t.copiar, url); // navegador que no deja copiar solo
    }
  };
  const clase = cn(buttonVariants({ variant: "outline" }), BOTON);
  return (
    <div role="group" aria-label={t.compartir}>
      <p className="text-base font-semibold">{t.compartir}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(`${titulo} ${con("whatsapp")}`)}`} target="_blank" rel="noopener noreferrer" className={clase}>
          <svg viewBox="0 0 24 24" fill="#25D366" className="size-5" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.121 1.533 5.854L.057 23.428a.75.75 0 0 0 .916.916l5.616-1.474A11.955 11.955 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.847 0-3.587-.49-5.092-1.346l-.364-.212-3.776.99.999-3.696-.228-.376A9.96 9.96 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
          </svg>
          WhatsApp
        </a>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(con("facebook"))}`} target="_blank" rel="noopener noreferrer" className={clase}>
          <svg viewBox="0 0 24 24" fill="#1877F2" className="size-5" aria-hidden>
            <path d="M13.5 22v-9h3l.45-3.5H13.5V7.3c0-1 .28-1.7 1.73-1.7H17V2.5a24 24 0 0 0-2.6-.2c-2.6 0-4.4 1.6-4.4 4.5v2.7H7V13h3v9z" />
          </svg>
          Facebook
        </a>
        <Button type="button" variant="outline" onClick={copiar} className={BOTON}>
          {copiado ? <Check aria-hidden /> : <Link2 aria-hidden />}
          <span aria-live="polite">{copiado ? t.copiado : t.copiar}</span>
        </Button>
      </div>
    </div>
  );
}
