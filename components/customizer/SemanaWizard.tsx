"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import StepIndicator from "@/components/customizer/StepIndicator";
import GenderPicker, { type Genero } from "@/components/customizer/GenderPicker";
import PersonajePicker from "@/components/customizer/PersonajePicker";
import Ilustracion from "@/components/customizer/Ilustracion";
import { V2_ACTIVO, ilustracionV2 } from "@/lib/iconAssets";
import { leerPersonaje, personajeInicial, type Personaje } from "@/lib/personaje";
import { useIlustracionesV2 } from "@/lib/useIlustracionesV2";
import ColorPicker, { COLORES } from "@/components/customizer/ColorPicker";
import TableroSemanaPreview from "@/components/customizer/TableroSemanaPreview";
import { track } from "@/lib/tracking";
import { metaTrack } from "@/lib/meta-pixel";
import { useCarrito } from "@/lib/carrito";
import { supabase } from "@/lib/supabase";
import { formatPrecio, precioEn, type PreciosProducto } from "@/lib/mercado";
import { useWizardPersist } from "@/lib/useWizardPersist";
import {
  DIAS_CORTOS, EMOJIS_NUEVA, GRUPOS, LUNES_A_VIERNES, MAX_FICHAS, MIN_FICHAS, VISIBLES_POR_GRUPO,
  cantidadFichas, diasDe, diasVacios, ejemploArmado, grupo, normalizar, textoDias, textoDiasVacios, totalFichas,
  type ActividadCatalogo,
} from "@/lib/semana";
import type { FichaSemana, GrupoSemana } from "@/types/pedido";

// Por ahora solo en español: no hay ruta /en ni /pt para este producto.
// PASOS en español también es lo que va al tracking.
const PASOS = ["Nombre", "Color", "Actividades", "Tu pedido"];

const META: { titulo: string; sub: (n: string) => string }[] = [
  { titulo: "¿Para quién es el tablero?", sub: () => "Va impreso grande arriba: “La semana de…”." },
  { titulo: "Elegí el color", sub: () => "Es el color de las filas de cada día." },
  { titulo: "¿Qué hace en la semana?", sub: (n) => `Elegí las actividades de ${n || "tu hijo"} y te mandamos una ficha por cada vez. Son sueltas con velcro: después las pegan donde quieran.` },
  { titulo: "Tu pedido", sub: () => "Llega vacío, con un velcro en cada lugar, y las fichas aparte para que lo armen juntos." },
];

const clave = (g: GrupoSemana, id: string) => `${g}:${id}`;

// Lo que se está editando en el diálogo: días (extras, familia) o cantidad (fijas).
interface Edicion { grupo: GrupoSemana; act: ActividadCatalogo; dias: number[]; cantidad: number; existe: boolean; creada: boolean }

/** Texto corto de cuándo va una ficha: siempre los días ("Lun a Vie", "Mar · Jue"). */
const cuando = (f: FichaSemana) => textoDias(diasDe(f));

export default function SemanaWizard() {
  const router = useRouter();
  const { addItem } = useCarrito();
  useIlustracionesV2(); // redibuja cuando llega la lista de ilustraciones nuevas
  const [step, setStep] = useState(0);
  const [nombre, setNombre] = useState("");
  const [genero, setGenero] = useState<Genero | null>(null);
  // Pelo, ropa y accesorios del personaje. Solo con el set nuevo de ilustraciones.
  const [personaje, setPersonaje] = useState<Personaje>(personajeInicial(null));
  const elegirGenero = (g: Genero) => {
    if (g !== genero) setPersonaje((p) => ({ ...p, ropa: personajeInicial(g).ropa }));
    setGenero(g);
  };
  const personajeElegido = V2_ACTIVO && genero ? personaje : undefined;
  // Dibujo de una actividad: la ilustración nueva si ya está publicada; si no, el emoji.
  const icono = (id: string, emoji: string, lado: string) => {
    const il = ilustracionV2(id, genero, personajeElegido, false);
    return il ? <Ilustracion il={il} alt="" className={lado} /> : emoji;
  };
  const dibujo = (id: string) => icono(id, "", "w-[92%] h-[92%]") || null;
  const [color, setColor] = useState<string>(COLORES[2].value);
  const [fichas, setFichas] = useState<FichaSemana[]>([]);
  // Actividades que la familia agregó, por grupo (para que aparezcan en la grilla).
  const [creadas, setCreadas] = useState<Record<string, ActividadCatalogo[]>>({});
  const [abierto, setAbierto] = useState<GrupoSemana | null>("fijas");
  const [revisados, setRevisados] = useState<GrupoSemana[]>([]);
  // "Ver más": grupos con la lista completa a la vista, y lo que se busca en el grupo abierto.
  const [completos, setCompletos] = useState<GrupoSemana[]>([]);
  const [busqueda, setBusqueda] = useState("");
  useEffect(() => { setBusqueda(""); }, [abierto]);

  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [creando, setCreando] = useState<GrupoSemana | null>(null);
  const [verEjemplo, setVerEjemplo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [verGrande, setVerGrande] = useState(false);
  // Vista previa del paso 4: como llega (vacío) o un ejemplo armado con sus fichas.
  const [armado, setArmado] = useState(true);
  // Precio del tablero, para tenerlo a la vista en todos los pasos.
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
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const persist = useWizardPersist(
    "wizard:semana",
    { step, nombre, genero, color, fichas, creadas, revisados, personaje },
    (s) => {
      if (typeof s.nombre === "string") setNombre(s.nombre);
      if (s.genero === "nino" || s.genero === "nina") setGenero(s.genero);
      if (typeof s.color === "string") setColor(s.color);
      if (Array.isArray(s.fichas)) setFichas(s.fichas);
      if (s.personaje) setPersonaje(leerPersonaje(s.personaje, s.genero === "nina" ? "nina" : "nino"));
      if (s.creadas && typeof s.creadas === "object") setCreadas(s.creadas);
      if (Array.isArray(s.revisados)) setRevisados(s.revisados);
      if (typeof s.step === "number") setStep(Math.min(Math.max(s.step, 0), PASOS.length - 1));
    },
  );

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => { track({ evento: "customizer_started", producto: "semana" }); }, []);

  const total = totalFichas(fichas);
  const fichaDe = (g: GrupoSemana, id: string) => fichas.find((f) => clave(f.grupo, f.id) === clave(g, id));

  // Cuántas fichas puede llevar esta actividad sin pasar el tope del pedido.
  const lugarPara = (g: GrupoSemana, id: string) => MAX_FICHAS - total + (fichaDe(g, id)?.cantidad ?? 0);
  const AVISO_TOPE = `Llegaste a ${MAX_FICHAS} fichas, una por cada lugar del tablero. Sacá alguna para sumar otra.`;

  const guardar = (g: GrupoSemana, act: ActividadCatalogo, dias: number[], creada: boolean, cantidad?: number) => {
    const n = cantidad ?? cantidadFichas(dias);
    if (n > lugarPara(g, act.id)) { setAviso(AVISO_TOPE); return; }
    const nueva: FichaSemana = {
      id: act.id, nombre: act.nombre, emoji: act.emoji, grupo: g,
      dias: [...dias].sort(), cantidad: n, ...(creada ? { creada: true } : {}),
    };
    setFichas((fs) => {
      const i = fs.findIndex((f) => clave(f.grupo, f.id) === clave(g, act.id));
      if (i < 0) return [...fs, nueva];
      return fs.map((f, j) => (j === i ? nueva : f)); // al editar queda en su lugar
    });
  };
  const quitar = (g: GrupoSemana, id: string) =>
    setFichas((fs) => fs.filter((f) => clave(f.grupo, f.id) !== clave(g, id)));

  const tocar = (g: GrupoSemana, act: ActividadCatalogo, creada = false) => {
    const modo = grupo(g).modo;
    const actual = fichaDe(g, act.id);
    if (modo === "una") {
      if (actual) quitar(g, act.id); else guardar(g, act, [], creada);
    } else if (modo === "lv" && !actual && !creada) {
      guardar(g, act, LUNES_A_VIERNES, creada);
    } else {
      // Fijas: arranca de lunes a viernes. Las que agrega la familia preguntan los días como las extras.
      const dias = actual ? diasDe(actual) : modo === "lv" ? LUNES_A_VIERNES : [];
      setEdicion({
        grupo: g, act, dias: [...dias], cantidad: actual?.cantidad ?? dias.length,
        existe: !!actual, creada: creada || !!actual?.creada,
      });
    }
  };

  const listoGrupo = (g: GrupoSemana) => {
    const rev = revisados.includes(g) ? revisados : [...revisados, g];
    setRevisados(rev);
    const sig = GRUPOS.find((x) => !rev.includes(x.id) && !fichas.some((f) => f.grupo === x.id));
    setAbierto(sig ? sig.id : null);
  };

  const next = () => {
    track({ evento: "step_completed", producto: "semana", paso: PASOS[step] });
    if (step === 0) metaTrack("CustomizeProduct", { content_name: "semana", content_ids: ["semana"], content_type: "product" });
    setStep((s) => Math.min(s + 1, PASOS.length - 1));
  };
  const back = () => (step === 0 ? router.push("/productos/semana") : setStep((s) => s - 1));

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

  const puedeSeguir =
    step === 0 ? !!nombre.trim() && !!genero :
    step === 2 ? total >= MIN_FICHAS :
    true;

  return (
    <main className="min-h-screen bg-[#faf6e7] px-4 py-10 pb-32 md:pb-10">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-5">
          <p className="text-base font-medium text-[#22244e]/70 mb-3">
            {nombre.trim() ? `La semana de ${nombre.trim()}` : "Tablero semanal"}
          </p>
          <StepIndicator steps={PASOS} current={step} />
        </div>

        <div className="bg-white border border-[#e5e7eb] rounded-2xl p-4 md:p-6 mb-6">
          <div className="mb-5">
            <h2 className="text-xl md:text-2xl font-bold text-[#22244e] mb-1">
              {step === 3 && nombre.trim() ? `El tablero de ${nombre.trim()}` : META[step]!.titulo}
            </h2>
            <p className="text-sm text-[#22244e]/60 leading-relaxed">{META[step]!.sub(nombre.trim())}</p>
          </div>

          {/* Paso 0: nombre + género */}
          {step === 0 && (
            <div>
              <Input
                placeholder="Nombre"
                value={nombre}
                maxLength={12}
                onChange={(e) => setNombre(e.target.value)}
                className="text-base mb-2"
                autoFocus
              />
              <p className="text-xs text-[#22244e]/50 mb-6">Hasta 12 letras. Como le dicen en casa.</p>
              <h3 className="font-bold text-sm mb-3 text-[#22244e]">¿Es niño o niña?</h3>
              <GenderPicker value={genero} onChange={elegirGenero} />
              {V2_ACTIVO && genero && (
                <div className="mt-5">
                  <PersonajePicker genero={genero} value={personaje} onChange={setPersonaje} />
                </div>
              )}
            </div>
          )}

          {/* Paso 1: color */}
          {step === 1 && (
            <div>
              <ColorPicker value={color} onChange={setColor} />
              <div className="flex justify-center mt-6">
                <TableroSemanaPreview nombre={nombre} color={color} ancho={288} />
              </div>
            </div>
          )}

          {/* Paso 2: actividades en grupos plegables */}
          {step === 2 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-[#22244e]">
                  <span className="font-bold">Sus fichas</span> · {total}
                  <span className="text-[#22244e]/40"> de {MAX_FICHAS}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setVerEjemplo(true)}
                  className="h-11 px-2 text-sm font-semibold text-[#336aea]"
                >
                  Ver un ejemplo armado
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pt-2 pb-3 pr-2 mb-4 min-h-[60px] items-center [scrollbar-width:none]">
                {fichas.length === 0 && <span className="text-sm text-[#22244e]/50">Todavía no elegiste ninguna.</span>}
                {GRUPOS.flatMap((g) => fichas.filter((f) => f.grupo === g.id)).map((f) => (
                  <span
                    key={clave(f.grupo, f.id)}
                    title={f.nombre}
                    className="relative shrink-0 w-11 h-11 rounded-lg bg-white border border-[#ddd] flex items-center justify-center text-[22px]"
                  >
                    {f.cantidad > 1 && (
                      <span aria-hidden className="absolute inset-0 -z-0 translate-x-1 -translate-y-1 rounded-lg bg-white border border-[#ddd]" />
                    )}
                    <span className="relative flex items-center justify-center">{icono(f.id, f.emoji, "w-9 h-9")}</span>
                    {f.cantidad > 1 && (
                      <span className="absolute -bottom-1.5 -right-2 min-w-[22px] h-[18px] px-1 rounded-full bg-[#22244e] text-white text-[11px] font-semibold flex items-center justify-center">
                        ×{f.cantidad}
                      </span>
                    )}
                  </span>
                ))}
              </div>



              <div className="flex flex-col gap-2">
                {GRUPOS.map((g) => {
                  const elegidas = fichas.filter((f) => f.grupo === g.id);
                  const estaAbierto = abierto === g.id;
                  const propias = creadas[g.id] ?? [];
                  const completo = completos.includes(g.id);
                  const q = normalizar(busqueda);
                  // Sin "Ver más": las más comunes + las ya elegidas (para no esconder lo que marcó).
                  const delCatalogo = completo
                    ? g.actividades.filter((x) => !q || normalizar(x.nombre).includes(q))
                    : g.actividades.filter((x, i) => i < VISIBLES_POR_GRUPO || !!fichaDe(g.id, x.id));
                  const acts = [...delCatalogo, ...(completo && q ? propias.filter((x) => normalizar(x.nombre).includes(q)) : propias)];
                  const ocultas = g.actividades.length - delCatalogo.length;
                  return (
                    <div key={g.id} className={`rounded-xl border ${estaAbierto ? "border-[#22244e]" : "border-[#e5e7eb]"} bg-white`}>
                      <button
                        type="button"
                        aria-expanded={estaAbierto}
                        onClick={() => setAbierto(estaAbierto ? null : g.id)}
                        className="w-full min-h-[60px] flex items-center gap-3 px-3 py-2 text-left"
                      >
                        <span className="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0" style={{ backgroundColor: color + "4d" }}>
                          {g.icono}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-bold text-[15px] text-[#22244e]">{g.titulo}</span>
                          {elegidas.length > 0 ? (
                            <span className="block text-xs font-semibold text-[#3f8f5a] truncate">
                              ✓ {elegidas.map((f) => `${f.emoji} ${f.nombre}`).join(", ")}
                            </span>
                          ) : (
                            <span className="block text-xs text-[#22244e]/50">
                              {revisados.includes(g.id) ? "Nada elegido" : "Sin revisar"}
                            </span>
                          )}
                        </span>
                        <span className={`text-[#22244e]/50 text-sm transition-transform ${estaAbierto ? "rotate-180" : ""}`}>▾</span>
                      </button>

                      {estaAbierto && (
                        <div className="px-3 pb-3">
                          <p className="text-[13px] text-[#22244e]/60 leading-relaxed mb-3">{g.ayuda}</p>
                          {completo && (
                            <Input
                              type="search"
                              value={busqueda}
                              onChange={(e) => setBusqueda(e.target.value)}
                              placeholder={`Buscar entre ${g.actividades.length} actividades`}
                              aria-label={`Buscar en ${g.titulo}`}
                              className="h-10 text-base mb-3"
                            />
                          )}
                          <div className="grid grid-cols-3 gap-2">
                            {acts.map((act) => {
                              const f = fichaDe(g.id, act.id);
                              const creada = !g.actividades.includes(act);
                              return (
                                <button
                                  key={act.id}
                                  type="button"
                                  onClick={() => tocar(g.id, act, creada)}
                                  className={`relative aspect-square rounded-xl border-2 p-1.5 flex flex-col items-center justify-center transition-colors ${
                                    f ? "border-[#336aea] bg-[#336aea]/5" : "border-[#e5e7eb] hover:border-[#22244e]/40"
                                  }`}
                                >
                                  {creada && (
                                    <span className="absolute top-1.5 left-1.5 text-[9px] font-bold uppercase bg-[#ecbc5d] text-white rounded px-1">Nueva</span>
                                  )}
                                  <span className={`absolute top-1.5 right-1.5 min-w-[22px] h-[22px] rounded-full text-xs font-semibold flex items-center justify-center ${
                                    f ? "bg-[#336aea] text-white px-1.5" : "border-[1.5px] border-[#e5e7eb] text-[#22244e]/50"
                                  }`}>
                                    {f ? (g.modo === "una" ? "✓" : `×${f.cantidad}`) : "+"}
                                  </span>
                                  <span className="text-[32px] leading-none">{icono(act.id, act.emoji, "w-14 h-14")}</span>
                                  <span className="text-[11.5px] font-semibold text-center leading-tight mt-1.5 text-[#22244e]">{act.nombre}</span>
                                  {f && g.modo !== "una" && (
                                    <span className="text-[10px] font-semibold text-[#336aea] mt-0.5">{cuando(f)}</span>
                                  )}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => setCreando(g.id)}
                              className="aspect-square rounded-xl border-2 border-dashed border-[#9fa3c2] text-[#336aea] flex flex-col items-center justify-center"
                            >
                              <span className="text-2xl leading-none">＋</span>
                              <span className="text-[11.5px] font-semibold mt-1.5">Otra</span>
                            </button>
                          </div>
                          {completo && q && acts.length === 0 && (
                            <p className="text-[13px] text-[#22244e]/60 leading-relaxed mt-3">
                              No encontramos “{busqueda.trim()}”. Tocá <strong>＋ Otra</strong> para agregarla: te confirmamos la ilustración por WhatsApp.
                            </p>
                          )}
                          {g.actividades.length > VISIBLES_POR_GRUPO && (
                            <Button
                              variant="ghost"
                              onClick={() => { setBusqueda(""); setCompletos((c) => (completo ? c.filter((x) => x !== g.id) : [...c, g.id])); }}
                              className="w-full h-10 mt-2 text-[#336aea] font-semibold rounded-lg"
                            >
                              {completo ? "Ver menos" : `Ver más (${ocultas})`}
                            </Button>
                          )}
                          <Button variant="outline" onClick={() => listoGrupo(g.id)} className="w-full h-10 mt-3 border-[#e5e7eb] text-[#22244e] rounded-lg">
                            Listo
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Paso 3: tu pedido */}
          {step === 3 && (
            <div>
              <div className="flex justify-center gap-2 mb-3" role="group" aria-label="Vista previa">
                {[{ v: true, t: "Ejemplo armado" }, { v: false, t: "Así llega" }].map((o) => (
                  <Button
                    key={o.t}
                    type="button"
                    variant="outline"
                    aria-pressed={armado === o.v}
                    onClick={() => setArmado(o.v)}
                    className="h-11 px-4 rounded-lg border-2 text-sm"
                    style={{ borderColor: armado === o.v ? "#22244e" : "#e5e7eb", fontWeight: armado === o.v ? 700 : 400 }}
                  >
                    {o.t}
                  </Button>
                ))}
              </div>
              <button type="button" onClick={() => setVerGrande(true)} className="block mx-auto" aria-label="Ver el tablero en grande">
                <TableroSemanaPreview nombre={nombre} color={color} ancho={288} filas={armado ? ejemploArmado(fichas) : undefined} dibujo={dibujo} />
              </button>
              <p className="text-center text-xs text-[#22244e]/60 mt-2 mb-6 leading-relaxed">
                {armado ? "Es un ejemplo con tus fichas: después las pegan donde quieran." : "Tablero A3 · 7 días × 8 lugares, vacío con velcro."}
                <br />Tocalo para verlo en grande.
              </p>

              <div className="rounded-xl border border-[#e5e7eb] p-4 mb-4">
                <div className="flex items-baseline justify-between mb-1">
                  <h3 className="font-bold text-base text-[#22244e]">Tus fichas</h3>
                  <button type="button" onClick={() => setStep(2)} className="h-11 px-2 text-sm font-semibold text-[#336aea]">Editar</button>
                </div>
                {GRUPOS.map((g) => {
                  const fs = fichas.filter((f) => f.grupo === g.id);
                  if (!fs.length) return null;
                  return (
                    <div key={g.id}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#22244e]/50 mt-3 mb-1">{g.titulo}</p>
                      {fs.map((f) => (
                        <div key={f.id} className="flex items-center gap-3 py-1.5 text-sm">
                          <span className="w-9 h-9 rounded-md border border-[#ddd] flex items-center justify-center text-lg shrink-0">{icono(f.id, f.emoji, "w-8 h-8")}</span>
                          <span className="flex-1 text-[#22244e]">
                            {f.nombre}
                            <span className="block text-xs text-[#22244e]/50">
                              {f.grupo === "ocasionales" ? "Para cuando toque" : cuando(f)}
                            </span>
                            {f.creada && (
                              <span className="block text-xs font-semibold text-[#6b4a00]">Te confirmamos la ilustración por WhatsApp</span>
                            )}
                          </span>
                          <span className="font-semibold text-[#22244e]">×{f.cantidad}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
                <div className="flex justify-between border-t border-[#e5e7eb] mt-3 pt-3 font-bold text-[#22244e]">
                  <span>Total</span><span>{total} fichas</span>
                </div>
              </div>

              <div className="rounded-xl border border-[#e5e7eb] p-4 mb-4 text-sm text-[#22244e] space-y-2">
                <h3 className="font-bold text-base mb-1">También incluye</h3>
                <p>☀️ Cartel HOY para marcar el día</p>
                <p>👝 Bolsita para guardar las fichas que no usan</p>
                <p>🧲 Velcro en el tablero y en cada ficha</p>
              </div>

              <div className="rounded-xl p-4 text-[13px] leading-relaxed text-[#22244e] flex gap-3" style={{ backgroundColor: "#ecbc5d2e" }}>
                <span>🗓️</span>
                <span><b>¿Y después?</b> Cuando llegue, arman la semana juntos: pegan las fichas donde quieran y cada mañana mueven el cartel HOY. La semana siguiente la cambian como quieran.</span>
              </div>
            </div>
          )}
        </div>

        <BarraInferior
          info={(() => {
            const vacios = diasVacios(fichas);
            if (aviso) return { texto: aviso, tipo: "alerta" as const };
            if (step === 0 && !nombre.trim()) return { texto: "Escribí el nombre para seguir.", tipo: "info" as const };
            if (step === 0 && !genero) return { texto: "Elegí niño o niña para seguir.", tipo: "info" as const };
            if (step === 2 && total < MIN_FICHAS) {
              return { texto: `Elegí al menos ${MIN_FICHAS} fichas, una por día. ${total ? `Te faltan ${MIN_FICHAS - total}.` : ""}`, tipo: "info" as const };
            }
            if (step === 2 && vacios.length) {
              return { texto: `Sugerencia: no hay nada para ${textoDiasVacios(vacios)}. ¿Qué suele hacer esos días?`, tipo: "sugerencia" as const };
            }
            return null;
          })()}
          resumen={
            <>
              {step >= 2 && <span>{total} {total === 1 ? "ficha" : "fichas"} · </span>}
              <span className="font-bold">{precio ?? "…"}</span>
              <span className="text-[#22244e]/60"> · tablero + fichas, impreso</span>
            </>
          }
        >
          <Button variant="outline" onClick={back} className="border-[#22244e] text-[#22244e] rounded-lg h-12 px-5">
            Atrás
          </Button>
          {step < PASOS.length - 1 ? (
            <Button onClick={unaVez(next)} disabled={!puedeSeguir} className={BTN_PRIMARIO}>
              {step === 2 ? "Ver mi tablero" : "Siguiente"}
            </Button>
          ) : (
            <Button onClick={unaVez(continuar)} disabled={total < MIN_FICHAS} className={BTN_PRIMARIO}>
              Continuar al pago
            </Button>
          )}
        </BarraInferior>
      </div>

      {/* Diálogo: cuántas veces por semana */}
      <Dialog open={!!edicion} onOpenChange={(o) => !o && setEdicion(null)}>
        <DialogContent>
          {edicion && (
            <>
              <div className="flex items-center gap-3 pr-8">
                <span className="w-14 h-14 rounded-xl border border-[#e5e7eb] flex items-center justify-center text-3xl shrink-0">{icono(edicion.act.id, edicion.act.emoji, "w-12 h-12")}</span>
                <div>
                  <DialogTitle className="text-lg font-bold">{edicion.act.nombre}</DialogTitle>
                  <DialogDescription className="text-sm text-[#22244e]/60">¿Qué días?</DialogDescription>
                </div>
              </div>
              {(

                <>
                  <p className="text-[13px] text-[#22244e]/60 leading-relaxed">
                    Marcá los días en que suele pasar. Es para saber cuántas fichas mandarte: después las pegan donde quieran.
                  </p>
                  <div className="grid grid-cols-7 gap-1">
                    {DIAS_CORTOS.map((d, i) => {
                      const on = edicion.dias.includes(i);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setEdicion((e) => e && { ...e, dias: e.dias.includes(i) ? e.dias.filter((x) => x !== i) : [...e.dias, i] })}
                          className={`h-12 rounded-lg border-[1.5px] text-sm font-semibold ${on ? "bg-[#336aea] border-[#336aea] text-white" : "border-[#e5e7eb] text-[#22244e]"}`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-center text-sm text-[#22244e]">
                    {edicion.dias.length > lugarPara(edicion.grupo, edicion.act.id)
                      ? `Solo entran ${lugarPara(edicion.grupo, edicion.act.id)} más: el tablero tiene ${MAX_FICHAS} lugares.`
                      : edicion.dias.length ? <><b>{edicion.dias.length}</b> {edicion.dias.length === 1 ? "ficha" : "fichas"}</> : "Marcá al menos un día"}
                  </p>
                </>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className={`flex-1 h-12 rounded-lg ${edicion.existe ? "text-[#c0392b] border-[#e5e7eb]" : "border-[#e5e7eb] text-[#22244e]"}`}
                  onClick={() => { if (edicion.existe) quitar(edicion.grupo, edicion.act.id); setEdicion(null); }}
                >
                  {edicion.existe ? "Quitar" : "Cancelar"}
                </Button>
                <Button
                  className={`flex-1 ${BTN_PRIMARIO}`}
                  disabled={!edicion.dias.length || edicion.dias.length > lugarPara(edicion.grupo, edicion.act.id)}
                  onClick={() => {
                    guardar(edicion.grupo, edicion.act, edicion.dias, edicion.creada);
                    setEdicion(null);
                  }}
                >
                  Listo
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Diálogo: agregar otra actividad */}
      <CrearActividad
        grupoId={creando}
        onCerrar={() => setCreando(null)}
        onCrear={(g, act) => {
          setCreadas((c) => ({ ...c, [g]: [...(c[g] ?? []), act] }));
          setCreando(null);
          tocar(g, act, true);
        }}
      />

      {/* Diálogo: el tablero en grande (se puede deslizar) */}
      <Dialog open={verGrande} onOpenChange={setVerGrande}>
        <DialogContent className="max-w-[calc(100vw-1rem)] w-[calc(100vw-1rem)] sm:max-w-2xl p-3 sm:p-6">
          <DialogTitle className="text-lg font-bold pr-12">{armado ? "Ejemplo armado" : "Así llega el tablero"}</DialogTitle>
          <DialogDescription className="text-xs text-[#22244e]/60 sm:sr-only">Deslizá para ver todo el tablero.</DialogDescription>
          <div className="overflow-auto max-h-[75vh] -mx-1 px-1">
            <TableroSemanaPreview nombre={nombre} color={color} ancho={560} filas={armado ? ejemploArmado(fichas) : undefined} dibujo={dibujo} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo: ejemplo armado */}
      <Dialog open={verEjemplo} onOpenChange={setVerEjemplo}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold pr-8">Así podría quedar una semana</DialogTitle>
          <DialogDescription className="rounded-lg p-3 text-[13px] leading-relaxed text-[#22244e]" style={{ backgroundColor: "#ecbc5d2e" }}>
            🧲 Es solo un ejemplo. Cada ficha se pega y se despega con velcro: la acomodan como quieran y la cambian cada semana.
          </DialogDescription>
          <div className="flex justify-center">
            <TableroSemanaPreview nombre={nombre} color={color} filas={ejemploArmado(fichas)} dibujo={dibujo} ancho={280} />
          </div>
          <Button onClick={() => setVerEjemplo(false)} className={BTN_PRIMARIO}>Entendido</Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}

// ─── Piezas ───────────────────────────────────────────────────────────────────

const BTN_PRIMARIO = "bg-[#336aea] hover:bg-[#2856c7] text-white font-bold rounded-lg shadow-none border-0 h-12 px-6";

const ESTILO_INFO = {
  info:       { bg: "#336aea14", icono: "ℹ️" },
  sugerencia: { bg: "#336aea14", icono: "💡" },
  alerta:     { bg: "#ecbc5d40", icono: "⚠️" },
};

// Fija abajo en mobile. Los avisos van acá y no arriba de la grilla, para que
// al aparecer no la corran y el próximo toque no caiga en otra ficha.
function BarraInferior({
  children,
  resumen,
  info,
}: {
  children: React.ReactNode;
  resumen: React.ReactNode;
  info: { texto: string; tipo: keyof typeof ESTILO_INFO } | null;
}) {
  return (
    <div className="
      fixed bottom-0 left-0 right-0 z-30 px-4 pt-2 pb-3
      bg-[#faf6e7]/95 backdrop-blur-sm border-t border-[#e5e7eb]
      md:relative md:bottom-auto md:left-auto md:right-auto md:px-0 md:py-0
      md:bg-transparent md:backdrop-blur-none md:border-0
    ">
      <div className="max-w-lg mx-auto">
        {info && (
          <p role="status" className="mb-2 rounded-lg px-3 py-2 text-[13px] leading-snug text-[#22244e] flex gap-2" style={{ backgroundColor: ESTILO_INFO[info.tipo].bg }}>
            <span aria-hidden>{ESTILO_INFO[info.tipo].icono}</span>
            <span>{info.texto}</span>
          </p>
        )}
        <p className="text-sm text-[#22244e] mb-2 text-center md:text-left">{resumen}</p>
        <div className="flex gap-3 justify-between">{children}</div>
      </div>
    </div>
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
          <Button variant="outline" className="flex-1 h-12 rounded-lg border-[#e5e7eb] text-[#22244e]" onClick={onCerrar}>Cancelar</Button>
          <Button
            className={`flex-1 ${BTN_PRIMARIO}`}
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
