"use client";
import { V2_ACTIVO } from "@/lib/iconAssets";
import CaminoMini from "@/components/customizer/CaminoMini";
import PersonajePicker, { TITULO_PERSONAJE } from "@/components/customizer/PersonajePicker";
import { usePartesPersonaje } from "@/lib/usePartesPersonaje";
import { leerPersonaje, personajeInicial, type Personaje } from "@/lib/personaje";
import { useIlustracionesV2 } from "@/lib/useIlustracionesV2";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import WizardShell, { Armando } from "@/components/customizer/WizardShell";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";
import GenderPicker, { type Genero } from "@/components/customizer/GenderPicker";
import { track } from "@/lib/tracking";
import { metaTrack } from "@/lib/meta-pixel";
import { useCarrito } from "@/lib/carrito";
import { useWizardPersist } from "@/lib/useWizardPersist";
import { getCustomizerDict } from "@/lib/i18n/compra";
import { prefijo, type Locale } from "@/lib/i18n";

// react-pdf needs DOM APIs at module load — client-only.
const PdfPagesPreview = dynamic(
  () => import("@/components/customizer/PdfPagesPreview"),
  { ssr: false },
);

// Se sirve en /personalizar/recompensas (español) y en /en|/pt/… (ver
// app/[locale]/personalizar/recompensas). PASOS en español es para el tracking.
const PASOS = ["Nombre", "Cantidad", "Sticker", "Vista previa"];
const OPCIONES: (5 | 10)[] = [5, 10];

type StickerId = "estrella" | "check" | "corazon" | "brillante";
const STICKERS: { id: StickerId; emoji: string }[] = [
  { id: "estrella",  emoji: "⭐" },
  { id: "check",     emoji: "✅" },
  { id: "corazon",   emoji: "❤️" },
  { id: "brillante", emoji: "🌟" },
];

const OPCION = cn(s.tocable, "h-auto flex-col rounded-3xl bg-white hover:bg-white dark:hover:bg-white whitespace-normal border-4");

export default function RecompensasWizard({ idioma = "es", logo }: { idioma?: Locale; logo: React.ReactNode }) {
  const t = getCustomizerDict(idioma);
  // Per-step action title + subhead. Same pattern as the Rutinas wizard.
  const STEPS_META = t.recompensas.meta;
  const router = useRouter();
  const { addItem } = useCarrito();
  const [step, setStep] = useState(0);
  const [nombre, setNombre] = useState("");
  const [genero, setGenero] = useState<Genero | null>(null);
  useIlustracionesV2(); // redibuja cuando llega la lista de ilustraciones nuevas
  // Cómo es el nene o la nena que festeja en la meta. Solo con el set nuevo de ilustraciones.
  const [personaje, setPersonaje] = useState<Personaje>(personajeInicial(null));
  // Después del nombre y el género: el personaje, de a una cosa por vez.
  const partes = usePartesPersonaje(V2_ACTIVO && !!genero);
  const [pideNombre, setPideNombre] = useState(false);
  const elegirGenero = (g: Genero) => {
    // Primero el nombre: con los dos listos, la pantalla avanza sola.
    if (V2_ACTIVO && !nombre.trim()) { setPideNombre(true); document.getElementById("nombre-nino")?.focus(); return; }
    if (g !== genero) setPersonaje((p) => ({ ...p, ropa: personajeInicial(g).ropa }));
    setGenero(g);
    if (V2_ACTIVO) partes.enUnMomento(() => partes.ir(0), 450);
  };
  const personajeElegido = V2_ACTIVO && genero ? personaje : undefined;
  const [cantidad, setCantidad] = useState<5 | 10>(10);
  const [sticker, setSticker] = useState<StickerId>("estrella");

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const generatedRef = useRef(false);

  // Survive browser back / refresh: restore the draft when the page remounts.
  const persist = useWizardPersist(
    "wizard:recompensas",
    { step, nombre, genero, cantidad, sticker, personaje, parte: partes.parte },
    (s) => {
      partes.restaurar(s.parte, !!s.nombre?.trim() && !!s.genero);
      if (typeof s.nombre === "string") setNombre(s.nombre);
      if (s.genero === "nino" || s.genero === "nina") setGenero(s.genero);
      if (s.personaje) setPersonaje(leerPersonaje(s.personaje, s.genero === "nina" ? "nina" : "nino"));
      if (s.cantidad === 5 || s.cantidad === 10) setCantidad(s.cantidad);
      if (s.sticker && STICKERS.some((st) => st.id === s.sticker)) setSticker(s.sticker);
      if (typeof s.step === "number") setStep(Math.min(Math.max(s.step, 0), PASOS.length - 1));
    },
  );

  // Funnel: customizer entered (fires once on mount).
  useEffect(() => {
    track({ evento: "customizer_started", producto: "recompensas" });
  }, []);

  // Auto-generate PDF when entering preview step
  useEffect(() => {
    if (step === PASOS.length - 1 && !generatedRef.current) {
      generatedRef.current = true;
      generarPDF();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const next = () => {
    if (step === 0 && partes.avanzar()) return;
    track({
      evento:   "step_completed",
      producto: "recompensas",
      paso:     PASOS[step],
    });
    // Meta: the name step is the first real commitment — remarketing
    // audience for people who started customizing but didn't buy.
    if (step === 0) {
      metaTrack("CustomizeProduct", { content_name: "recompensas", content_ids: ["recompensas"], content_type: "product" });
    }
    setStep((s) => Math.min(s + 1, PASOS.length - 1));
  };
  const back = () => {
    if (step === 0) { partes.retroceder(); return; }
    if (step === PASOS.length - 1) {
      setPdfUrl(null);
      generatedRef.current = false;
    }
    setStep((s) => Math.max(s - 1, 0));
  };

  const generarPDF = async () => {
    setPdfLoading(true);
    setPdfError(null);
    setPdfUrl(null);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preview:    true,
          producto:   "recompensas",
          nombreNino: nombre,
          genero,
          cantidad,
          idioma,
          personaje: personajeElegido,
        }),
      });
      if (!res.ok) throw new Error(t.errorPdf);
      const blob = await res.blob();
      setPdfUrl(URL.createObjectURL(blob));
      track({ evento: "preview_generated", producto: "recompensas" });
    } catch (e: unknown) {
      setPdfError(e instanceof Error ? e.message : t.errorDesconocido);
      generatedRef.current = false;
    } finally {
      setPdfLoading(false);
    }
  };

  const continuar = () => {
    // Color de acento se decide por género — guardamos el del género para compat.
    const colorAcento = genero === "nina" ? "#B86F60" : "#3D5C7E";
    const item = addItem({
      producto:        "recompensas",
      nombre_nino:     nombre,
      color_acento:    colorAcento,
      genero,
      // El idioma viaja con el tablero: con él se arma el PDF y el email.
      personalizacion: { cantidad, genero, sticker, idioma, ...(personajeElegido ? { personaje: personajeElegido } : {}) },
    });
    track({
      evento:   "checkout_started",
      producto: "recompensas",
      data:     { cart_item_id: item.id, formato: item.formato, cantidad },
    });
    // The tablero is in the cart now — next visit starts a fresh wizard.
    persist.clear();
    router.push(`${prefijo(idioma)}/checkout`);
  };

  const emojiSticker = STICKERS.find((x) => x.id === sticker)!.emoji;
  const ultimo = step === PASOS.length - 1;
  const panel: { fondo: string; oscuro?: boolean; adorno?: React.ReactNode } = [
    { fondo: "#f5d78e" },
    { fondo: "#a8c5a0" },
    { fondo: "#9cc3f5" },
    { fondo: "#336aea", oscuro: true },
  ][step]!;

  const enPersonaje = step === 0 && partes.parte !== null;

  return (
    <WizardShell
      idioma={idioma}
      logo={logo}
      tablero={t.recompensas.tituloTablero(nombre)}
      paso={step}
      total={PASOS.length}
      pasoDe={t.pasoDe}
      pantalla={enPersonaje ? 1 : 0}
      titulo={enPersonaje ? TITULO_PERSONAJE[idioma].titulo(nombre.trim()) : STEPS_META[step]!.title}
      bajada={enPersonaje ? TITULO_PERSONAJE[idioma].bajada : STEPS_META[step]!.sub(nombre)}
      fondo={panel.fondo}
      oscuro={panel.oscuro}
      adorno={panel.adorno}
      atras={t.atras}
      onAtras={back}
      sinSiguiente={V2_ACTIVO && step === 0 && partes.parte === null && !partes.volvio}
      siguiente={ultimo ? t.continuarPago : t.siguiente}
      onSiguiente={ultimo ? continuar : next}
      siguienteDisabled={ultimo ? pdfLoading : step === 0 && (!nombre.trim() || !genero)}
    >
          {step === 0 && partes.parte !== null && genero && (
            <PersonajePicker
              genero={genero}
              value={personaje}
              onChange={setPersonaje}
              parte={partes.parte}
              onParte={partes.ir}
              onElegido={() => partes.enUnMomento(partes.avanzar, 700)}
              idioma={idioma}
            />
          )}
          {step === 0 && partes.parte === null && (
            <div>
              <Input
                placeholder={t.placeholderNombre}
                value={nombre}
                id="nombre-nino"
                onChange={(e) => { setNombre(e.target.value); setPideNombre(false); }}
                aria-invalid={pideNombre}
                className="h-14 px-5 rounded-2xl border-0 bg-white dark:bg-white text-lg md:text-lg mb-6 focus-visible:ring-[#22244e]"
                aria-label={t.placeholderNombre}
                autoFocus
              />
              {pideNombre && <p role="alert" className="-mt-4 mb-4 px-2 text-sm font-semibold text-[#a3281f]">{t.primeroNombre}</p>}
              <h2 className="px-2 mb-3 text-xl font-medium tracking-tight">
                {t.esNinoONina}
              </h2>
              <GenderPicker
                value={genero}
                onChange={elegirGenero}
                idioma={idioma}
                etiquetas={{ nino: t.nino, nina: t.nina }}
              />
            </div>
          )}

          {/* Paso 1: Cantidad de círculos */}
          {step === 1 && (
            <div>
              <div className="grid grid-cols-2 gap-3">
                {OPCIONES.map((n) => (
                  <Button
                    key={n}
                    type="button"
                    variant="ghost"
                    aria-pressed={cantidad === n}
                    onClick={() => { setCantidad(n); partes.enUnMomento(next, 450); }}
                    className={cn(OPCION, "p-3 pb-5 md:p-6 gap-0 justify-start", cantidad === n ? "border-[#22244e]" : "border-transparent")}
                  >
                    <CaminoMini cantidad={n} className="size-auto w-full max-w-52" />
                    <span className="mt-2 font-display text-3xl md:text-4xl font-medium leading-none">
                      {n} <span className="text-base font-sans">{t.recompensas.pasosUnidad}</span>
                    </span>
                    <span className="mt-2 text-base font-semibold">{t.recompensas.largos[n].titulo}</span>
                    <span className="mt-1 text-sm font-normal leading-snug text-pretty">{t.recompensas.largos[n].texto}</span>
                    <span className="mt-3 px-3 py-1 rounded-full bg-[#f5d78e] text-xs font-semibold">{t.recompensas.largos[n].edad}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Paso 2: Sticker */}
          {step === 2 && (
            <div>
              {/* El camino con el sticker elegido ya pegado. */}
              <div className="mb-5 flex justify-center gap-2.5" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="grid place-items-center size-13 md:size-20 rounded-full bg-white/60">
                    {i < 3 && (
                      <span key={sticker} className={cn(s.salta, "block size-10 md:size-15")} style={{ animationDelay: `${i * 70}ms` }}>
                        <StickerImage id={sticker} emoji={emojiSticker} />
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {STICKERS.map((op) => (
                  <Button
                    key={op.id}
                    type="button"
                    variant="ghost"
                    aria-pressed={sticker === op.id}
                    onClick={() => setSticker(op.id)}
                    className={cn(OPCION, "py-5 gap-3", sticker === op.id ? "border-[#22244e]" : "border-transparent")}
                  >
                    <span className="block size-20"><StickerImage id={op.id} emoji={op.emoji} /></span>
                    <span className="text-base font-semibold">{t.recompensas.stickers[op.id]}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Paso 3: Vista previa */}
          {step === 3 && (
            <div>

              {pdfLoading && (
                <Armando texto={t.generando}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <StickerImage key={i} id={sticker} emoji={emojiSticker} />
                  ))}
                </Armando>
              )}

              {pdfError && (
                <div className="text-center py-8" role="alert">
                  <p className="text-base mb-4">{pdfError}</p>
                  <Button
                    onClick={() => { generatedRef.current = false; generarPDF(); }}
                    className="bg-[#faf6e7] text-[#22244e] hover:bg-white rounded-full h-14 px-7 text-base font-semibold"
                  >
                    {t.reintentar}
                  </Button>
                </div>
              )}

              {pdfUrl && (
                <div className="space-y-3">
                  <PdfPagesPreview url={pdfUrl} cargando={t.cargandoPreview} />
                  <p className="text-center text-sm">
                    {t.marcaDeAgua}
                  </p>
                </div>
              )}
            </div>
          )}
    </WizardShell>
  );
}

// Renders the sticker illustration from /public/recompensas/stickers/{id}.png.
// Falls back to the emoji while the PNG hasn't been uploaded yet so the
// picker keeps working during the asset migration.
function StickerImage({ id, emoji }: { id: string; emoji: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="text-5xl leading-none">{emoji}</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={V2_ACTIVO ? `/icons/v2/sin/${id}.png` : `/recompensas/stickers/${id}.png`}
      alt=""
      className="w-full h-full object-contain"
      onError={() => setFailed(true)}
    />
  );
}
