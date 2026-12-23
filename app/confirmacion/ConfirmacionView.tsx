"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";
import CalificarPedido from "@/components/feedback/CalificarPedido";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";
import { getConfirmacionDict } from "@/lib/i18n/compra";
import { prefijo, type Locale } from "@/lib/i18n";

interface Props { idioma: Locale; soloDigital: boolean; logo: React.ReactNode }

function ConfirmacionInner({ idioma, soloDigital, logo }: Props) {
  const t = getConfirmacionDict(idioma);
  const inicio = prefijo(idioma) || "/";
  const params = useSearchParams();
  const nombreNino = params.get("nombre_nino") || null;
  const pagado     = params.get("pagado")    === "1";
  const fallback   = params.get("fallback")  === "1";

  return (
    <div className="min-h-dvh flex flex-col bg-[#faf6e7] text-[#22244e]">
      <header className="w-full max-w-3xl mx-auto px-5 h-16 flex items-center">
        <Link href={inicio} className="flex items-center h-10">{logo}</Link>
      </header>
      <main className="flex-1 flex flex-col w-full max-w-3xl mx-auto px-3 pb-3 md:px-5 md:pb-5">
        <div className="flex-1 rounded-[2.25rem] bg-[#c6dbc0] px-6 py-10 md:p-16 text-center flex flex-col items-center justify-center">
          <Image src="/home/2b/festejo.webp" alt="" width={420} height={760} sizes="200px" priority decoding="sync" className="w-32 md:w-40 h-auto" />
          {pagado && (
            <p className="mt-7 inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full bg-white text-base font-semibold">
              <Check className="size-5" strokeWidth={2.5} aria-hidden />
              {t.pagoOk}
            </p>
          )}
          <h1 className={cn(s.titular, "mt-5 text-[2.25rem] md:text-6xl max-w-full break-words")}>{t.titulo(nombreNino)}</h1>
          {fallback && (
            <p role="status" className="mt-6 max-w-md px-5 py-4 rounded-3xl bg-white text-base text-pretty">{t.fallback}</p>
          )}
          <p className="mt-5 max-w-md text-base md:text-lg leading-relaxed text-pretty">
            {soloDigital ? t.cuerpoDigital : t.cuerpo}
          </p>
          <CalificarPedido idioma={idioma} pedidoId={params.get("pedido_id")} />
          <Link href={inicio} className="mt-8 inline-flex items-center justify-center h-14 px-7 rounded-full bg-[#22244e] text-white text-base font-semibold hover:bg-[#22244e]/90">
            {t.volver}
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function ConfirmacionView(props: Props) {
  return (
    <Suspense>
      <ConfirmacionInner {...props} />
    </Suspense>
  );
}
