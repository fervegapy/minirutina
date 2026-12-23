"use client";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Check, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import WizardShell, { Armando } from "@/components/customizer/WizardShell";
import GenderPicker, { type Genero } from "@/components/customizer/GenderPicker";
import PersonajePicker, { TITULO_PERSONAJE } from "@/components/customizer/PersonajePicker";
import FlechaHoy from "@/components/customizer/FlechaHoy";
import Ilustracion from "@/components/customizer/Ilustracion";
import TableroSemanaPreview from "@/components/customizer/TableroSemanaPreview";
import { usePartesPersonaje } from "@/lib/usePartesPersonaje";
import { V2_ACTIVO, ilustracionV2 } from "@/lib/iconAssets";
import { leerPersonaje, personajeInicial, type Personaje } from "@/lib/personaje";
import { useIlustracionesV2 } from "@/lib/useIlustracionesV2";
import { track } from "@/lib/tracking";
import { metaTrack } from "@/lib/meta-pixel";
import { useCarrito } from "@/lib/carrito";
import { supabase } from "@/lib/supabase";
import { formatPrecio, precioEn, type PreciosProducto } from "@/lib/mercado";
import { useWizardPersist } from "@/lib/useWizardPersist";
import { getCustomizerDict } from "@/lib/i18n/compra";
import { cn } from "@/lib/utils";
import s from "./wizard.module.css";
import {
  COLOR_FINDE, COLORES_SEMANA, DIAS_CORTOS, DIAS_LARGOS, EMOJIS_NUEVA, FILTROS, GRUPOS, LUGARES_POR_DIA, LUNES_A_VIERNES,
  MAX_FICHAS, MAX_POR_ACTIVIDAD, MIN_FICHAS, PLANTILLAS, VISIBLES_POR_GRUPO,
  colorDeRopa, diasDe, diasVacios, ejemploArmado, esFinde, fichasDePlantillas, grupo, normalizar, pasaFiltro, textoDias, textoDiasVacios, totalFichas,
  type ActividadCatalogo, type FiltroSemana,
} from "@/lib/semana";
import type { FichaSemana, GrupoSemana } from "@/types/pedido";

// react-pdf necesita el DOM al cargar: solo en el navegador.
const PdfPagesPreview = dynamic(() => import("@/components/customizer/PdfPagesPreview"), { ssr: false });

// Por ahora solo en español: no hay ruta /en ni /pt para este producto.
// PASOS también es lo que va al tracking.
const PASOS = ["Nombre", "Actividades", "Tu pedido"];
const COLUMNAS = 3; // de la grilla de actividades: el panel de días se abre debajo de la fila tocada

const clave = (g: GrupoSemana, id: string) => `${g}:${id}`;
/** Las que agrega la familia. */
const esCreada = (id: string) => id.startsWith("mia-");
const TARJETA = cn(s.tocable, "h-auto flex-col rounded-3xl bg-white hover:bg-white dark:hover:bg-white aria-expanded:bg-white whitespace-normal border-4 text-[#22244e] hover:text-[#22244e]");

export default function SemanaWizard({ logo }: { logo: ReactNode }) {
  const t = getCustomizerDict("es");
  const router = useRouter();
  const { addItem } = useCarrito();
  useIlustracionesV2(); // redibuja cuando llega la lista de ilustraciones nuevas
  const [step, setStep] = useState(0);
  const [nombre, setNombre] = useState("");
  const [genero, setGenero] = useState<Genero | null>(null);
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

  // La semana va del color de la ropa, salvo que elijan otro en la pantalla final.
  const [colorElegido, setColorElegido] = useState<string | null>(null);
  const color = colorElegido ?? colorDeRopa(personaje.ropa);

  // Dibujo de una actividad: la ilustración nueva si ya está publicada; si no, el emoji.
  const icono = (id: string, emoji: string, lado: string) => {
    const il = ilustracionV2(id, genero, personajeElegido, false);
    return il ? <Ilustracion il={il} alt="" className={lado} /> : emoji;
  };
  const carita = V2_ACTIVO && genero ? icono(genero, "", "w-full h-full") || undefined : undefined;
  const dibujo = (id: string) => icono(id, "", "w-[88%] h-[88%]") || null;

  const [fichas, setFichas] = useState<FichaSemana[]>([]);
  // Puntos de partida ("Va al cole", "Hace fútbol"…). Con `empezo` ya se pasó esa pantalla.
  const [partida, setPartida] = useState<string[]>([]);
  const [empezo, setEmpezo] = useState(false);
  // Actividades que la familia agregó, por grupo (para que aparezcan en la grilla).
  const [creadas, setCreadas] = useState<Record<string, ActividadCatalogo[]>>({});
  const [filtro, setFiltro] = useState<FiltroSemana>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [completos, setCompletos] = useState<GrupoSemana[]>([]);
  // La actividad que tiene abierto el panel de días (clave grupo:id).
  const [abierta, setAbierta] = useState<string | null>(null);
  const [creando, setCreando] = useState<GrupoSemana | null>(null);
  const [verGrande, setVerGrande] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const espera = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(espera);
  }, [aviso]);

  const [precio, setPrecio] = useState<string | null>(null);
  useEffect(() => {
    supabase.from("precios").select("*").eq("producto", "semana").maybeSingle().then(({ data }) => {
      const v = precioEn(data as PreciosProducto | null, "PYG", "fisico");
      if (v !== null) setPrecio(formatPrecio(v, "PYG"));
    });
  }, []);

  // Evita el doble toque: el botón de abajo cambia de "Ver mi tablero" a
  // "Continuar al pago" en el mismo lugar, y un segundo toque rápido lo apretaba.
  const bloqueo = useRef(0);
  const unaVez = (fn: () => void) => () => {
    if (Date.now() < bloqueo.current) return;
    bloqueo.current = Date.now() + 600;
    fn();
  };

  const persist = useWizardPersist(
    "wizard:semana-2",
    { step, nombre, genero, colorElegido, fichas, creadas, personaje, partida, empezo, parte: partes.parte },
    (d) => {
      partes.restaurar(d.parte, !!d.nombre?.trim() && !!d.genero);
      if (typeof d.nombre === "string") setNombre(d.nombre);
      if (d.genero === "nino" || d.genero === "nina") setGenero(d.genero);
      if (COLORES_SEMANA.some((c) => c.hex === d.colorElegido)) setColorElegido(d.colorElegido ?? null);
      if (Array.isArray(d.fichas)) setFichas(d.fichas);
      if (Array.isArray(d.partida)) setPartida(d.partida);
      if (d.empezo === true) setEmpezo(true);
      if (d.personaje) setPersonaje(leerPersonaje(d.personaje, d.genero === "nina" ? "nina" : "nino"));
      if (d.creadas && typeof d.creadas === "object") setCreadas(d.creadas);
      if (typeof d.step === "number") setStep(Math.min(Math.max(d.step, 0), PASOS.length - 1));
    },
  );

  useEffect(() => { track({ evento: "customizer_started", producto: "semana" }); }, []);

  // ─── Fichas ────────────────────────────────────────────────────────────────
  const total = totalFichas(fichas);
  const filas = useMemo(() => ejemploArmado(fichas), [fichas]);
  const fichaDe = (g: GrupoSemana, id: string) => fichas.find((f) => clave(f.grupo, f.id) === clave(g, id));
  const enElDia = (d: number) => fichas.filter((f) => diasDe(f).includes(d)).length;

  const quitar = (g: GrupoSemana, id: string) =>
    setFichas((fs) => fs.filter((f) => clave(f.grupo, f.id) !== clave(g, id)));

  /** Deja la actividad en esos días (o con esa cantidad, si es ocasional). Sin días, la saca. */
  const poner = (g: GrupoSemana, act: ActividadCatalogo, dias: number[], cantidad?: number) => {
    const actual = fichaDe(g, act.id);
    const previos = actual ? diasDe(actual) : [];
    const n0 = cantidad ?? dias.length;
    if (n0 < 1) return quitar(g, act.id);
    // Un día lleno no recibe más: en el tablero entran 6.
    const llenos = dias.filter((d) => !previos.includes(d) && enElDia(d) >= LUGARES_POR_DIA);
    const entran = dias.filter((d) => !llenos.includes(d));
    if (llenos.length) setAviso(`${llenos.length > 1 ? textoDias(llenos) : DIAS_LARGOS[llenos[0]!]} ya ${llenos.length > 1 ? "tienen" : "tiene"} ${LUGARES_POR_DIA} fichas, que es lo que entra.`);
    if (cantidad === undefined && !entran.length) return;
    const n = cantidad ?? entran.length;
    if (total - (actual?.cantidad ?? 0) + n > MAX_FICHAS) { setAviso(`Llegaste a ${MAX_FICHAS} fichas, una por cada lugar del tablero. Sacá alguna para sumar otra.`); return; }
    const nueva: FichaSemana = {
      id: act.id, nombre: act.nombre, emoji: act.emoji, grupo: g,
      dias: [...entran].sort((a, b) => a - b), cantidad: n, ...(esCreada(act.id) ? { creada: true } : {}),
    };
    setFichas((fs) => {
      const i = fs.findIndex((f) => clave(f.grupo, f.id) === clave(g, act.id));
      return i < 0 ? [...fs, nueva] : fs.map((f, j) => (j === i ? nueva : f)); // al editar queda en su lugar
    });
  };

  // Un toque suma la actividad y abre sus días; otro toque los cierra.
  const tocar = (g: GrupoSemana, act: ActividadCatalogo) => {
    const k = clave(g, act.id);
    if (abierta === k) { setAbierta(null); return; }
    setAbierta(k);
    if (fichaDe(g, act.id)) return;
    const modo = grupo(g).modo;
    if (modo === "una") poner(g, act, [], 1);
    else if (modo === "lv") poner(g, act, LUNES_A_VIERNES);
  };

  // ─── Navegación ────────────────────────────────────────────────────────────
  const enPersonaje = step === 0 && partes.parte !== null;
  const enPartida = step === 1 && !empezo;
  const ultimo = step === PASOS.length - 1;

  const next = () => {
    if (step === 0 && partes.avanzar()) return;
    if (enPartida) { setFichas(fichasDePlantillas(partida)); setEmpezo(true); return; }
    track({ evento: "step_completed", producto: "semana", paso: PASOS[step] });
    if (step === 0) metaTrack("CustomizeProduct", { content_name: "semana", content_ids: ["semana"], content_type: "product" });
    setAbierta(null);
    setStep((n) => Math.min(n + 1, PASOS.length - 1));
  };
  const back = () => {
    if (step === 0) { partes.retroceder(); return; }
    setAbierta(null);
    setStep((n) => n - 1);
  };

  const enviado = useRef(false);
  const continuar = () => {
    if (enviado.current) return; // un solo ítem al carrito aunque toquen dos veces
    enviado.current = true;
    const item = addItem({
      producto:        "semana",
      nombre_nino:     nombre.trim(),
      color_acento:    color,
      genero,
      personalizacion: { genero: genero ?? undefined, fichas, idioma: "es", ...(personajeElegido ? { personaje: personajeElegido } : {}) },
    });
    track({ evento: "checkout_started", producto: "semana", data: { cart_item_id: item.id, formato: item.formato, fichas: total } });
    persist.clear();
    router.push("/checkout");
  };

  // ─── Vista previa: el PDF con marca de agua y dibujos degradados ───────────
  const [pdf, setPdf] = useState<{ color: string; url: string } | null>(null);
  const [pdfError, setPdfError] = useState(false);
  const listos = useRef(new Map<string, string>());
  const pedido = useRef(0);
  const generar = useCallback(async (c: string) => {
    const n = ++pedido.current;
    setPdfError(false);
    const hecho = listos.current.get(c);
    if (hecho) { setPdf({ color: c, url: hecho }); return; }
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preview: true, producto: "semana", nombreNino: nombre.trim(), colorAcento: c, genero, fichas, personaje: personajeElegido }),
      });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      if (n !== pedido.current) { URL.revokeObjectURL(url); return; }
      listos.current.set(c, url);
      setPdf({ color: c, url });
      track({ evento: "preview_generated", producto: "semana" });
    } catch {
      if (n === pedido.current) setPdfError(true);
    }
  }, [nombre, genero, fichas, personajeElegido]);
  // Se arma al entrar y al cambiar de color. Los datos no cambian dentro de esta pantalla.
  useEffect(() => {
    if (!ultimo) return;
    generar(color);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ultimo, color]);
  // Al salir se descarta todo: si cambian las fichas, el tablero es otro.
  useEffect(() => {
    if (!ultimo) return;
    const cache = listos.current;
    return () => { pedido.current++; cache.forEach((u) => URL.revokeObjectURL(u)); cache.clear(); setPdf(null); };
  }, [ultimo]);

  // ─── Lo que se ve en el paso de actividades ────────────────────────────────
  // En "Todas" van las más comunes de cada grupo (más las elegidas) y un botón para ver el resto.
  const q = normalizar(busqueda);
  const secciones = GRUPOS.map((g) => {
    const todas = [...g.actividades, ...(creadas[g.id] ?? [])].filter(
      (x) => pasaFiltro(q ? "todas" : filtro, g.id, x.id) && (!q || normalizar(x.nombre).includes(q)),
    );
    const corta = !q && filtro === "todas" && !completos.includes(g.id);
    const acts = corta ? todas.filter((x, i) => i < VISIBLES_POR_GRUPO || !!fichaDe(g.id, x.id)) : todas;
    return { g, acts, ocultas: todas.length - acts.length };
  }).filter((x) => x.acts.length > 0);

  const vacios = diasVacios(fichas);
  const n = nombre.trim();
  const pantalla = [
    { titulo: t.recompensas.meta[0]!.title, bajada: "Va grande arriba del tablero: “La semana de…”.", fondo: "#f5d78e" },
    enPartida
      ? { titulo: `¿Cómo es la semana de ${n}?`, bajada: "Tocá lo que haga y te la dejamos armada. Después la ajustás.", fondo: "#a8c5a0" }
      : { titulo: "Ajustá su semana", bajada: "Tocá una actividad para sumarla y elegir sus días.", fondo: "#9cc3f5" },
    { titulo: `La semana de ${n}`, bajada: "Un ejemplo con sus fichas. En casa las pegan donde quieran.", fondo: "#336aea", oscuro: true },
  ][step]!;

  const resumen = (
    <p className="mb-2 px-1 flex items-baseline justify-between gap-3 text-sm" role="status">
      <span className="leading-snug">
        {total < MIN_FICHAS ? `Elegí al menos ${MIN_FICHAS} fichas: ${MIN_FICHAS - total === 1 ? "te falta 1" : `te faltan ${MIN_FICHAS - total}`}.`
          : !ultimo && vacios.length ? `Falta llenar ${textoDiasVacios(vacios)}.`
          : `Tablero A3 y ${total} fichas`}
      </span>
      <span className="font-semibold whitespace-nowrap">{precio ?? "…"}</span>
    </p>
  );

  return (
    <WizardShell
      idioma="es"
      logo={logo}
      tablero={n ? `La semana de ${n}` : "Tablero semanal"}
      paso={step}
      pantalla={enPersonaje || (step === 1 && empezo) ? 1 : 0}
      total={PASOS.length}
      pasoDe={t.pasoDe}
      titulo={enPersonaje ? TITULO_PERSONAJE.es.titulo(n) : pantalla.titulo}
      bajada={enPersonaje ? TITULO_PERSONAJE.es.bajada : pantalla.bajada}
      fondo={pantalla.fondo}
      oscuro={"oscuro" in pantalla && pantalla.oscuro}
      aviso={aviso}
      bandeja={step === 0 || enPartida ? undefined : (
        <>
          {step === 1 && <SemanaMini filas={filas} color={color} dibujo={dibujo} onVer={() => setVerGrande(true)} />}
          {resumen}
        </>
      )}
      atras={t.atras}
      onAtras={back}
      sinSiguiente={V2_ACTIVO && step === 0 && partes.parte === null && !partes.volvio}
      siguiente={ultimo ? t.continuarPago : enPartida ? (partida.length ? "Armar su semana" : "Empezar de cero") : step === 1 ? "Ver mi tablero" : t.siguiente}
      onSiguiente={unaVez(ultimo ? continuar : next)}
      siguienteDisabled={step === 0 ? !n || !genero : step === 1 ? empezo && total < MIN_FICHAS : total < MIN_FICHAS}
    >
      {/* Paso 0: nombre, género y personaje */}
      {enPersonaje && genero && (
        <PersonajePicker
          genero={genero}
          value={personaje}
          onChange={setPersonaje}
          parte={partes.parte!}
          onParte={partes.ir}
          onElegido={() => partes.enUnMomento(partes.avanzar, 700)}
        />
      )}
      {step === 0 && !enPersonaje && (
        <div>
          <Input
            id="nombre-nino"
            placeholder={t.placeholderNombre}
            aria-label={t.placeholderNombre}
            value={nombre}
            maxLength={12}
            onChange={(e) => { setNombre(e.target.value); setPideNombre(false); }}
            aria-invalid={pideNombre}
            className="h-14 px-5 rounded-2xl border-0 bg-white dark:bg-white text-lg md:text-lg mb-6 focus-visible:ring-[#22244e]"
            autoFocus
          />
          {pideNombre && <p role="alert" className="-mt-4 mb-4 px-2 text-sm font-semibold text-[#a3281f]">{t.primeroNombre}</p>}
          <h2 className="px-2 mb-3 text-xl font-medium tracking-tight">{t.esNinoONina}</h2>
          <GenderPicker value={genero} onChange={elegirGenero} idioma="es" etiquetas={{ nino: t.nino, nina: t.nina }} />
        </div>
      )}

      {/* Paso 1, primera pantalla: con qué arranca la semana */}
      {enPartida && (
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          {PLANTILLAS.map((p) => {
            const on = partida.includes(p.id);
            return (
              <Button
                key={p.id}
                type="button"
                variant="ghost"
                aria-pressed={on}
                onClick={() => setPartida((ids) => (on ? ids.filter((x) => x !== p.id) : [...ids.filter((x) => x !== p.excluye), p.id]))}
                className={cn(TARJETA, "relative justify-start px-1 pt-3 pb-3.5 gap-1.5", on ? "border-[#22244e]" : "border-transparent")}
              >
                {on && <span className="absolute top-1.5 right-1.5 grid place-items-center size-6 rounded-full bg-[#22244e] text-white"><Check className="size-4" aria-hidden /></span>}
                <span className="grid place-items-center size-18 md:size-24 text-4xl">{icono(p.dibujo, "⭐", "size-full")}</span>
                <span className="text-sm font-semibold leading-tight text-balance">{p.label}</span>
              </Button>
            );
          })}
        </div>
      )}

      {/* Paso 1: ajustar las actividades, con el tablero a la vista */}
      {step === 1 && empezo && (
        <div className="md:grid md:grid-cols-[1fr_290px] md:gap-8 md:items-start">
          <div className="min-w-0">
            <Input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar una actividad"
              aria-label="Buscar una actividad"
              className="h-12 px-5 rounded-2xl border-0 bg-white dark:bg-white text-base md:text-base focus-visible:ring-[#22244e]"
            />
            <div className="sticky top-0 z-10 -mx-4 px-4 md:mx-0 md:px-0 py-2.5 flex gap-2 overflow-x-auto [scrollbar-width:none]" style={{ backgroundColor: pantalla.fondo }} role="group" aria-label="Filtrar actividades">
              {FILTROS.map((o) => {
                const activo = filtro === o.id;
                return (
                  <Button
                    key={o.id}
                    type="button"
                    variant="ghost"
                    aria-pressed={activo}
                    onClick={() => { setFiltro(o.id); setAbierta(null); }}
                    className="h-10 px-4 rounded-full shrink-0 text-sm font-semibold"
                    // Por style: en modo oscuro las clases dark: del botón le ganan al fondo.
                    style={activo ? { backgroundColor: "#22244e", color: "#ffffff" } : { backgroundColor: "#ffffff", color: "#22244e" }}
                  >
                    {o.label}
                  </Button>
                );
              })}
            </div>

            {secciones.map(({ g, acts, ocultas }) => {
              const conOtra = !q && filtro !== "vacaciones" && !ocultas;
              const cuantas = acts.length + (conOtra ? 1 : 0);
              const i = acts.findIndex((x) => clave(g.id, x.id) === abierta);
              // El panel va al final de la fila de la tarjeta tocada: las tarjetas no se mueven.
              const finDeFila = i < 0 ? -1 : Math.min(Math.floor(i / COLUMNAS) * COLUMNAS + COLUMNAS - 1, cuantas - 1);
              const panel = i >= 0 && (
                <PanelDias
                  key={acts[i]!.id}
                  columna={i % COLUMNAS}
                  act={acts[i]!}
                  ficha={fichaDe(g.id, acts[i]!.id)}
                  porCantidad={g.modo === "una"}
                  onDias={(dias) => poner(g.id, acts[i]!, dias)}
                  onCantidad={(c) => poner(g.id, acts[i]!, [], c)}
                  onQuitar={() => { quitar(g.id, acts[i]!.id); setAbierta(null); }}
                />
              );
              return (
                <section key={g.id} className="mt-4">
                  <h2 className="px-1 mb-2.5 text-xl font-medium tracking-tight">{g.titulo}</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {acts.map((act, j) => {
                      const f = fichaDe(g.id, act.id);
                      const k = clave(g.id, act.id);
                      return (
                        <Fragment key={act.id}>
                          <Button
                            type="button"
                            variant="ghost"
                            aria-pressed={!!f}
                            aria-expanded={abierta === k}
                            onClick={() => tocar(g.id, act)}
                            className={cn(TARJETA, "relative justify-start px-1 pt-2.5 pb-3 gap-1 min-h-32", f || abierta === k ? "border-[#22244e]" : "border-transparent")}
                          >
                            {f && <span className="absolute top-1.5 right-1.5 min-w-6 h-6 px-1.5 grid place-items-center rounded-full bg-[#22244e] text-white text-xs font-semibold tabular-nums">{f.cantidad}</span>}
                            <span className="grid place-items-center size-16 text-4xl">{icono(act.id, act.emoji, "size-full")}</span>
                            <span className="text-xs font-semibold leading-tight text-balance">{act.nombre}</span>
                            {f && g.modo !== "una" && <span className="text-xs font-normal leading-tight">{textoDias(diasDe(f))}</span>}
                          </Button>
                          {j === finDeFila && panel}
                        </Fragment>
                      );
                    })}
                    {conOtra && (
                      <Button type="button" variant="ghost" onClick={() => setCreando(g.id)} className={cn(s.tocable, "h-auto min-h-32 flex-col gap-1.5 rounded-3xl border-2 border-dashed border-[#22244e]/50 hover:bg-white/30 dark:hover:bg-white/30 text-[#22244e] hover:text-[#22244e] font-semibold text-xs")}>
                        <Plus className="size-6" aria-hidden />
                        Otra
                      </Button>
                    )}
                    {finDeFila >= acts.length && panel}
                  </div>
                  {ocultas > 0 && (
                    <Button variant="ghost" onClick={() => setCompletos((c) => [...c, g.id])} className="w-full h-11 mt-2 rounded-full bg-white/50 hover:bg-white dark:hover:bg-white text-[#22244e] hover:text-[#22244e] font-semibold">
                      Ver {ocultas} más
                    </Button>
                  )}
                </section>
              );
            })}
            {secciones.length === 0 && (
              <div className="text-center py-8">
                <p className="text-base leading-snug mb-4">No encontramos “{busqueda.trim()}”. Agregala y te confirmamos el dibujo por WhatsApp.</p>
                <Button onClick={() => setCreando(filtro === "todas" || filtro === "vacaciones" ? "extras" : filtro)} className="h-12 px-6 rounded-full bg-[#22244e] hover:bg-[#22244e] text-white font-semibold">
                  Agregar una actividad
                </Button>
              </div>
            )}
          </div>
          <div className="hidden md:block sticky top-6">
            <TableroSemanaPreview nombre={nombre} color={color} carita={carita} filas={filas} dibujo={dibujo} ancho={290} animado marca />
          </div>
        </div>
      )}

      {/* Paso 2: el tablero terminado */}
      {ultimo && (
        <div>
          <div className="max-w-lg mx-auto">
            {pdfError ? (
              <div className="text-center py-8" role="alert">
                <p className="text-base mb-4">{t.errorPdf}</p>
                <Button onClick={() => generar(color)} className="bg-[#faf6e7] text-[#22244e] hover:bg-white rounded-full h-14 px-7 text-base font-semibold">{t.reintentar}</Button>
              </div>
            ) : !pdf ? (
              <Armando texto={t.generando}>
                {fichas.slice(0, 5).map((f) => (
                  <span key={f.id} className="grid place-items-center size-full rounded-xl bg-white text-2xl">{icono(f.id, f.emoji, "w-[86%] h-[86%]")}</span>
                ))}
              </Armando>
            ) : (
              <>
                <div className={cn("transition-opacity duration-300", pdf.color !== color && "opacity-50")} aria-busy={pdf.color !== color}>
                  <PdfPagesPreview url={pdf.url} cargando={t.cargandoPreview} />
                </div>
                <p className="text-center text-sm">{t.marcaDeAgua}</p>
              </>
            )}
            <div className="mt-5 flex items-center justify-center gap-3" role="group" aria-label="Color de lunes a viernes">
              <span className="text-sm font-medium">Color de la semana</span>
              {COLORES_SEMANA.map((c) => (
                <Button
                  key={c.id}
                  type="button"
                  variant="ghost"
                  aria-label={c.label}
                  aria-pressed={color === c.hex}
                  onClick={() => setColorElegido(c.hex)}
                  className={cn(s.tocable, "size-11 p-0 rounded-full border-4 text-[#22244e] hover:text-[#22244e]", color === c.hex ? "border-white" : "border-transparent")}
                  style={{ backgroundColor: c.hex }}
                >
                  {color === c.hex && <Check className="size-5" aria-hidden />}
                </Button>
              ))}
            </div>
          </div>

          <h2 className="mt-10 mb-3 px-2 text-2xl font-medium tracking-tight">Lo arman juntos</h2>
          <ol className="grid md:grid-cols-3 gap-3 text-[#22244e]">
            <Paso texto="Te llegan el tablero, las fichas y la flecha HOY, con su velcro y una bolsita para guardarlas.">
              <TableroSemanaPreview nombre={nombre} color={color} carita={carita} ancho={62} />
              <FlechaHoy className="w-14" />
            </Paso>
            <Paso texto="El domingo pegan las fichas de cada día.">
              <span className="flex gap-1.5 p-1.5 rounded-xl" style={{ backgroundColor: `color-mix(in srgb, ${color} 40%, white)` }}>
                {fichas.slice(0, 2).map((f) => <span key={clave(f.grupo, f.id)} className="grid place-items-center size-12 rounded-lg bg-white text-2xl">{icono(f.id, f.emoji, "size-10")}</span>)}
              </span>
            </Paso>
            <Paso texto="Cada mañana mueven la flecha al día que toca."><FlechaHoy className="w-28" /></Paso>
          </ol>

          <h2 className="mt-10 mb-3 px-2 text-2xl font-medium tracking-tight">Sus {total} fichas</h2>
          <ul className="grid grid-cols-3 md:grid-cols-6 gap-2 text-[#22244e]">
            {GRUPOS.flatMap((g) => fichas.filter((f) => f.grupo === g.id)).map((f) => (
              <li key={clave(f.grupo, f.id)} className="relative flex flex-col items-center gap-1 rounded-2xl bg-white px-1 pt-2.5 pb-3 text-center">
                <span className="absolute top-1.5 right-1.5 min-w-6 h-6 px-1 grid place-items-center rounded-full bg-[#22244e] text-white text-xs font-semibold">×{f.cantidad}</span>
                <span className="grid place-items-center size-14 text-3xl">{icono(f.id, f.emoji, "size-full")}</span>
                <span className="text-xs font-semibold leading-tight">{f.nombre}</span>
                <span className="text-xs leading-tight">{f.creada ? "Dibujo a confirmar" : f.grupo === "ocasionales" ? "Para cuando toque" : textoDias(diasDe(f))}</span>
              </li>
            ))}
          </ul>
          {fichas.some((f) => f.creada) && <p className="mt-3 px-2 text-sm">Antes de imprimir te escribimos por WhatsApp para confirmar los dibujos que agregaste.</p>}
        </div>
      )}

      <CrearActividad
        grupoId={creando}
        onCerrar={() => setCreando(null)}
        onCrear={(g, act) => {
          setCreadas((c) => ({ ...c, [g]: [...(c[g] ?? []), act] }));
          setCompletos((c) => [...c, g]);
          setBusqueda("");
          setCreando(null);
          tocar(g, act);
        }}
      />

      {/* El tablero en grande, desde la miniatura del celular */}
      <Dialog open={verGrande} onOpenChange={setVerGrande}>
        <DialogContent>
          <DialogTitle className="text-lg font-medium pr-8">Así va su semana</DialogTitle>
          <DialogDescription className="text-sm text-[#22244e]/75">Es un ejemplo: las fichas se despegan y se cambian cuando quieran.</DialogDescription>
          <div className="flex justify-center">
            <TableroSemanaPreview nombre={nombre} color={color} carita={carita} filas={filas} dibujo={dibujo} ancho={290} marca />
          </div>
        </DialogContent>
      </Dialog>
    </WizardShell>
  );
}

// ─── Piezas ───────────────────────────────────────────────────────────────────

/** La semana en miniatura, siempre a la vista en el celular: cada ficha cae en su día. */
function SemanaMini({ filas, color, dibujo, onVer }: {
  filas: { id: string; emoji: string }[][];
  color: string;
  dibujo: (id: string) => ReactNode;
  onVer: () => void;
}) {
  return (
    <Button type="button" variant="ghost" onClick={onVer} aria-label="Ver el tablero en grande" className="md:hidden w-full h-auto p-0 mb-2 grid grid-cols-7 gap-1 hover:bg-transparent dark:hover:bg-transparent text-[#22244e] hover:text-[#22244e]">
      {DIAS_CORTOS.map((d, i) => {
        const tono = esFinde(i) ? COLOR_FINDE : color;
        return (
          <span key={d} className="block rounded-xl pb-1" style={{ backgroundColor: `color-mix(in srgb, ${tono} 45%, white)` }}>
            <span className="block rounded-xl py-0.5 text-xs font-semibold" style={{ backgroundColor: tono }}>{d}</span>
            <span className="mt-1 mx-auto grid grid-cols-2 gap-0.5 w-fit">
              {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
                const f = filas[i]?.[j];
                return (
                  <span key={f ? f.id : j} className={cn("grid place-items-center size-[19px] text-[13px] leading-none", f && `${s.salta} rounded-[5px] bg-white`)}>
                    {f ? dibujo(f.id) ?? f.emoji : <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                );
              })}
            </span>
          </span>
        );
      })}
    </Button>
  );
}

/** Se abre debajo de la actividad tocada: los días en que pasa, o cuántas fichas si es ocasional. */
function PanelDias({ columna, act, ficha, porCantidad, onDias, onCantidad, onQuitar }: {
  columna: number;
  act: ActividadCatalogo;
  ficha?: FichaSemana;
  porCantidad: boolean;
  onDias: (dias: number[]) => void;
  onCantidad: (n: number) => void;
  onQuitar: () => void;
}) {
  const dias = ficha ? diasDe(ficha) : [];
  const n = ficha?.cantidad ?? 0;
  // Que no quede tapado por la miniatura y los botones de abajo.
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { caja.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, []);
  return (
    <div ref={caja} className="scroll-mb-68 md:scroll-mb-32 relative col-span-3 rounded-3xl bg-[#22244e] text-white p-3 mt-1" role="group" aria-label={act.nombre}>
      <span aria-hidden className="absolute -top-1.5 size-4 rotate-45 rounded-[3px] bg-[#22244e]" style={{ left: `calc(${((columna + 0.5) * 100) / COLUMNAS}% - 8px)` }} />
      <div className="relative flex items-center justify-between gap-2 pl-1 min-h-10">
        <p className="text-base font-medium leading-tight">{porCantidad ? "¿Cuántas fichas?" : `¿Qué días? · ${act.nombre}`}</p>
        {ficha && <Button type="button" variant="ghost" onClick={onQuitar} className="h-10 px-3 rounded-full text-sm font-semibold text-white hover:text-white hover:bg-white/15 dark:hover:bg-white/15">Quitar</Button>}
      </div>
      {porCantidad ? (
        <div className="flex items-center gap-4 pl-1 pt-1">
          <Button type="button" variant="ghost" aria-label="Una ficha menos" disabled={n <= 1} onClick={() => onCantidad(n - 1)} className="size-11 p-0 rounded-full bg-white text-[#22244e] hover:bg-white dark:hover:bg-white hover:text-[#22244e]"><Minus className="size-5" /></Button>
          <span className="w-6 text-center text-xl font-semibold tabular-nums" aria-live="polite">{n}</span>
          <Button type="button" variant="ghost" aria-label="Una ficha más" disabled={n >= MAX_POR_ACTIVIDAD} onClick={() => onCantidad(n + 1)} className="size-11 p-0 rounded-full bg-white text-[#22244e] hover:bg-white dark:hover:bg-white hover:text-[#22244e]"><Plus className="size-5" /></Button>
          <span className="text-sm leading-snug">La pegan cuando toque.</span>
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1 pt-1">
          {DIAS_CORTOS.map((d, i) => {
            const on = dias.includes(i);
            return (
              <Button
                key={d}
                type="button"
                variant="ghost"
                aria-pressed={on}
                aria-label={DIAS_LARGOS[i]}
                onClick={() => onDias(on ? dias.filter((x) => x !== i) : [...dias, i])}
                className={cn(s.tocable, "h-12 p-0 rounded-xl text-sm font-semibold")}
                style={on ? { backgroundColor: "#ffffff", color: "#22244e" } : { backgroundColor: "rgb(255 255 255 / 0.16)", color: "#ffffff" }}
              >
                {d}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Paso({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <li className="flex md:flex-col items-center gap-4 rounded-3xl bg-white p-4">
      <span className="shrink-0 w-32 h-24 flex items-center justify-center gap-2">{children}</span>
      <span className="text-base font-medium leading-snug text-pretty md:text-center">{texto}</span>
    </li>
  );
}

function CrearActividad({
  grupoId,
  onCerrar,
  onCrear,
}: {
  grupoId: GrupoSemana | null;
  onCerrar: () => void;
  onCrear: (g: GrupoSemana, act: ActividadCatalogo) => void;
}) {
  const [nombre, setNombre] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS_NUEVA[0]!);
  // Un solo envío por apertura: un doble toque en "Agregar" creaba dos fichas.
  const creada = useRef(false);
  useEffect(() => { if (grupoId) { setNombre(""); setEmoji(EMOJIS_NUEVA[0]!); creada.current = false; } }, [grupoId]);

  return (
    <Dialog open={!!grupoId} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-lg font-bold pr-8">Agregar otra actividad</DialogTitle>
        <DialogDescription className="sr-only">Nombre y dibujo de la actividad</DialogDescription>
        <div>
          <label htmlFor="nueva-act" className="block text-sm font-semibold mb-1.5">Nombre</label>
          <Input id="nueva-act" value={nombre} maxLength={20} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Inglés con Ana" className="text-base" />
          <p className="text-xs text-[#22244e]/50 mt-1">Corto y claro, como lo dirían en casa.</p>
        </div>
        <div>
          <p className="text-sm font-semibold mb-1.5">Dibujo de referencia</p>
          <div className="grid grid-cols-6 gap-1.5">
            {EMOJIS_NUEVA.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`h-11 min-w-11 rounded-lg border-[1.5px] text-[22px] ${e === emoji ? "border-[#336aea] bg-[#336aea]/10" : "border-[#e5e7eb]"}`}
              >
                {e}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#22244e]/50 mt-1.5">Es solo una referencia. Antes de imprimir te escribimos por WhatsApp para confirmar la ilustración.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 h-12 rounded-full border-[#e5e7eb] text-[#22244e]" onClick={onCerrar}>Cancelar</Button>
          <Button
            className={"flex-1 h-12 rounded-full bg-[#336aea] hover:bg-[#2856c7] text-white font-semibold"}
            disabled={!nombre.trim()}
            onClick={() => {
              if (!grupoId || creada.current) return;
              creada.current = true;
              onCrear(grupoId, { id: `mia-${Date.now()}`, nombre: nombre.trim(), emoji });
            }}
          >
            Agregar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
