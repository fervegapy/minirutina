"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import WizardShell, { Armando } from "@/components/customizer/WizardShell";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";
import ColorPicker from "@/components/customizer/ColorPicker";
import IconPicker, {
  BandejaActividades,
  IconImage,
  ICONOS_MANANA,
  ICONOS_NOCHE,
} from "@/components/customizer/IconPicker";
import GenderPicker, { type Genero } from "@/components/customizer/GenderPicker";
import PersonajePicker, { TITULO_PERSONAJE } from "@/components/customizer/PersonajePicker";
import { usePartesPersonaje } from "@/lib/usePartesPersonaje";
import { V2_ACTIVO } from "@/lib/iconAssets";
import { leerPersonaje, personajeInicial, type Personaje } from "@/lib/personaje";
import { useIlustracionesV2 } from "@/lib/useIlustracionesV2";
import { track } from "@/lib/tracking";
import { metaTrack } from "@/lib/meta-pixel";
import { useCarrito } from "@/lib/carrito";
import { useWizardPersist } from "@/lib/useWizardPersist";
import { getCustomizerDict } from "@/lib/i18n/compra";
import { prefijo, type Locale } from "@/lib/i18n";

// react-pdf depends on browser DOM APIs (DOMMatrix, etc.) — load it client-only
// to avoid breaking the static prerender.
const PdfPagesPreview = dynamic(
  () => import("@/components/customizer/PdfPagesPreview"),
  { ssr: false },
);

// Se sirve en /personalizar/rutinas (español) y /en|/pt/personalizar/rutinas
// (app/[locale]/personalizar/rutinas). Los nombres de paso en español siguen
// yendo al tracking para que el embudo no se parta por idioma.
const PASOS = ["Nombre", "Color", "Mañana", "Noche", "Vista previa"];
const REQUIRED_ICONS = 7;

export default function RutinasWizard({ idioma = "es", logo }: { idioma?: Locale; logo: React.ReactNode }) {
  const t = getCustomizerDict(idioma);
  // Per-step action title + supporting subhead. These promote the call to
  // action above the product name + progress bar so the user always sees
  // what to do next.
  const STEPS_META = t.rutinas.meta(REQUIRED_ICONS);
  const router = useRouter();
  const { addItem } = useCarrito();
  useIlustracionesV2(); // redibuja cuando llega la lista de ilustraciones nuevas
  const [step, setStep] = useState(0);
  const [nombre, setNombre] = useState("");
  const [genero, setGenero] = useState<Genero | null>(null);
  // Pelo, ropa y accesorios del personaje. Solo con el set nuevo de ilustraciones.
  const [personaje, setPersonaje] = useState<Personaje>(personajeInicial(null));
  // Después del nombre y el género: el personaje, de a una cosa por vez.
  const partes = usePartesPersonaje(V2_ACTIVO && !!genero);
  const [pideNombre, setPideNombre] = useState(false);
  const elegirGenero = (g: Genero) => {
    // Primero el nombre: con los dos listos, la pantalla avanza sola.
    if (V2_ACTIVO && !nombre.trim()) { setPideNombre(true); document.getElementById("nombre-nino")?.focus(); return; }
    // Al cambiar de nene a nena (o al revés) la ropa vuelve a la del dibujo; el pelo y los accesorios se conservan.
    if (g !== genero) setPersonaje((p) => ({ ...p, ropa: personajeInicial(g).ropa }));
    setGenero(g);
    if (V2_ACTIVO) partes.enUnMomento(() => partes.ir(0), 450);
  };
  const personajeElegido = V2_ACTIVO && genero ? personaje : undefined;
  const [color, setColor] = useState("#a8c5a0");
  const [manana, setManana] = useState<string[]>([]);
  const [noche, setNoche] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const generatedRef = useRef(false);

  // Survive browser back / refresh: restore the draft when the page remounts.
  // (The PDF preview regenerates itself via the step effect below.)
  const persist = useWizardPersist(
    "wizard:rutinas",
    { step, nombre, genero, color, manana, noche, personaje, parte: partes.parte },
    (s) => {
      partes.restaurar(s.parte, !!s.nombre?.trim() && !!s.genero);
      if (typeof s.nombre === "string") setNombre(s.nombre);
      if (s.genero === "nino" || s.genero === "nina") setGenero(s.genero);
      if (s.personaje) setPersonaje(leerPersonaje(s.personaje, s.genero === "nina" ? "nina" : "nino"));
      if (typeof s.color === "string") setColor(s.color);
      if (Array.isArray(s.manana)) setManana(s.manana);
      if (Array.isArray(s.noche)) setNoche(s.noche);
      if (typeof s.step === "number") setStep(Math.min(Math.max(s.step, 0), PASOS.length - 1));
    },
  );

  // Clear inline error when the user fixes the count
  useEffect(() => {
    if (step === 2 && manana.length === REQUIRED_ICONS) setValidationError(null);
    if (step === 3 && noche.length === REQUIRED_ICONS) setValidationError(null);
  }, [manana, noche, step]);

  // Funnel: customizer entered (fires once on mount).
  useEffect(() => {
    track({ evento: "customizer_started", producto: "rutinas" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => {
    if (step === 0 && partes.avanzar()) return;
    // Validation: mañana + noche must have exactly 7 icons
    if (step === 2 && manana.length !== REQUIRED_ICONS) {
      setValidationError(
        t.rutinas.faltan(REQUIRED_ICONS, manana.length)
      );
      return;
    }
    if (step === 3 && noche.length !== REQUIRED_ICONS) {
      setValidationError(
        t.rutinas.faltan(REQUIRED_ICONS, noche.length)
      );
      return;
    }
    setValidationError(null);
    // Track step completion (uses the current step's PASO label so we can
    // see which step the user finished, not which one they entered).
    track({
      evento: "step_completed",
      producto: "rutinas",
      paso: PASOS[step],
    });
    // Meta: the name step is the first real commitment — remarketing
    // audience for people who started customizing but didn't buy.
    if (step === 0) {
      metaTrack("CustomizeProduct", { content_name: "rutinas", content_ids: ["rutinas"], content_type: "product" });
    }
    setStep((s) => Math.min(s + 1, PASOS.length - 1));
  };

  const back = () => {
    if (step === 0) { partes.retroceder(); return; }
    if (step === PASOS.length - 1) {
      setPdfUrl(null);
      generatedRef.current = false;
    }
    setValidationError(null);
    setStep((s) => Math.max(s - 1, 0));
  };

  useEffect(() => {
    if (step === PASOS.length - 1 && !generatedRef.current) {
      generatedRef.current = true;
      generarPDF();
    }
  }, [step]);

  const generarPDF = async () => {
    setPdfLoading(true);
    setPdfError(null);
    setPdfUrl(null);
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preview: true,
          nombreNino: nombre,
          colorAcento: color,
          manana,
          noche,
          genero,
          idioma,
          personaje: personajeElegido,
        }),
      });
      if (!res.ok) throw new Error(t.errorPdf);
      const blob = await res.blob();
      setPdfUrl(URL.createObjectURL(blob));
      track({ evento: "preview_generated", producto: "rutinas" });
    } catch (e: unknown) {
      setPdfError(e instanceof Error ? e.message : t.errorDesconocido);
      generatedRef.current = false;
    } finally {
      setPdfLoading(false);
    }
  };

  const continuar = () => {
    // Add the personalised tablero to the cart. Format defaults to
    // 'fisico'; the customer can flip to digital per-item in /checkout.
    const item = addItem({
      producto:        "rutinas",
      nombre_nino:     nombre,
      color_acento:    color,
      genero,
      // El idioma viaja con el tablero: con él se arma el PDF y el email.
      personalizacion: { manana, noche, genero, idioma, ...(personajeElegido ? { personaje: personajeElegido } : {}) },
    });
    track({
      evento:   "checkout_started",
      producto: "rutinas",
      data:     { cart_item_id: item.id, formato: item.formato },
    });
    // The tablero is in the cart now — next visit starts a fresh wizard.
    persist.clear();
    router.push(`${prefijo(idioma)}/checkout`);
  };

  const ultimo = step === PASOS.length - 1;
  // Un color por paso: de día, amarillo con sol; de noche, azul oscuro con luna.
  const panel: { fondo: string; oscuro?: boolean; adorno?: React.ReactNode } = [
    { fondo: "#a8c5a0" },
    { fondo: color },
    { fondo: "#f5d78e", adorno: <Cielo src="sol" /> },
    { fondo: "#22244e", oscuro: true, adorno: <Cielo src="luna" /> },
    { fondo: "#336aea", oscuro: true },
  ][step]!;
  const elegidas = step === 2 ? manana : step === 3 ? noche : null;

  const enPersonaje = step === 0 && partes.parte !== null;

  return (
    <WizardShell
      idioma={idioma}
      logo={logo}
      tablero={t.rutinas.tituloTablero(nombre)}
      paso={step}
      total={PASOS.length}
      pasoDe={t.pasoDe}
      pantalla={enPersonaje ? 1 : 0}
      titulo={enPersonaje ? TITULO_PERSONAJE[idioma].titulo(nombre.trim()) : STEPS_META[step]!.title}
      bajada={enPersonaje ? TITULO_PERSONAJE[idioma].bajada : STEPS_META[step]!.sub(nombre)}
      fondo={panel.fondo}
      oscuro={panel.oscuro}
      adorno={panel.adorno}
      aviso={validationError}
      bandeja={elegidas && (
        <BandejaActividades selected={elegidas} total={REQUIRED_ICONS} genero={genero} idioma={idioma} personaje={personajeElegido} />
      )}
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

          {step === 1 && (
            <div className="rounded-3xl bg-white p-4 md:p-6">
              <TableroMini nombre={nombre} color={color} />
              <ColorPicker value={color} onChange={setColor} nombres={t.colores} />
            </div>
          )}

          {step === 2 && (
            <div>
              <IconPicker
                iconos={ICONOS_MANANA}
                selected={manana}
                onChange={setManana}
                max={REQUIRED_ICONS}
                genero={genero}
                idioma={idioma}
                personaje={personajeElegido}
              />
            </div>
          )}

          {step === 3 && (
            <div>
              <IconPicker
                iconos={ICONOS_NOCHE}
                oscuro
                selected={noche}
                onChange={setNoche}
                max={REQUIRED_ICONS}
                genero={genero}
                idioma={idioma}
                personaje={personajeElegido}
              />
            </div>
          )}

          {step === 4 && (
            <div>
              {pdfLoading && (
                <Armando texto={t.generando}>
                  {manana.map((id) => (
                    <span key={id} className="absolute inset-0 rounded-xl overflow-hidden bg-white">
                      <IconImage id={id} label="" genero={genero} idioma={idioma} personaje={personajeElegido ?? null} />
                    </span>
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
                  {/* Renders pages as canvas via pdf.js — works on iOS Safari
                      and scales to the container width on mobile. The PDF
                      itself carries the watermark (real protection). */}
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

/** Sol o luna en su pastilla de cielo, como en la landing. */
function Cielo({ src }: { src: "sol" | "luna" }) {
  return (
    <span key={src} className={cn(s.salta, "shrink-0 grid place-items-center w-20 h-12 md:w-28 md:h-16 rounded-full bg-[#336aea]")} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/home/2b/${src}.webp`} alt="" className="h-9 md:h-12 w-auto" />
    </span>
  );
}

/** Muestra dónde va el color elegido: la banda del tablero. Es un esquema; el real sale en la vista previa. */
function TableroMini({ nombre, color }: { nombre: string; color: string }) {
  return (
    <div className="mb-5 mx-auto max-w-md rounded-2xl border-2 border-[#22244e]/15 overflow-hidden text-[#22244e]" aria-hidden>
      <p className="px-4 py-5 text-center font-display text-3xl font-medium truncate">{nombre}</p>
      <div className="px-3 pt-3 pb-4 transition-colors duration-500" style={{ backgroundColor: color }}>
        <div className="flex gap-1.5">
          {Array.from({ length: REQUIRED_ICONS }, (_, i) => (
            <span key={i} className="flex-1 grid justify-items-center gap-2">
              <span className="size-3 rounded-full bg-white" />
              <span className="w-full aspect-[4/5] rounded-md bg-white" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
