// Tablero Semanal ("La semana de…").
//   Página 1: el tablero, A3 vertical. Va vacío: cada lugar es un punto de velcro.
//   Última página (imprenta y digital): las fichas sueltas y la flecha HOY, en una plancha A4.
//   En el digital, además, el tablero en dos hojas A4 apaisadas, porque en casa
//   no hay impresora A3. Se cortan por la línea punteada y se unen: los lugares
//   quedan del mismo tamaño que las fichas.
import React from "react";
import { Document, Image, Line, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import type { FichaSemana } from "@/types/pedido";
import { COLOR_FINDE, DIAS, FLECHA_HOY, LUGARES_POR_DIA, ROJO_HOY, esFinde } from "@/lib/semana";
import type { Locale } from "@/lib/i18n";
import { getPdfTextos } from "@/lib/i18n/compra";
import { getSemanaDict } from "@/lib/i18n/semana";
import Marca from "./Marca";
import Watermark from "./Watermark";
import { mezclar } from "./color";

const pt = (mm: number) => mm * 2.83465;
const NAVY = "#22244e";

// ─── Medidas (mm) ─────────────────────────────────────────────────────────────
const A3 = { w: 297, h: 420 };
const A4 = { w: 210, h: 297 };
const FICHA_MM    = 33;
const RADIO_MM    = 5;
const FLECHA_W_MM = 36;
const FLECHA_H_MM = 17.5;
const VELCRO_D_MM = 11.5;
const MARGEN_MM   = 9;
const ENCABEZADO_MM = 84;
const SEPARACION_MM = 3.2;
const DIA_W_MM    = 44;
const VELCRO_HOY_TOP_MM = 21.5;
const FILA_H_MM   = (A3.h - ENCABEZADO_MM - MARGEN_MM - 6 * SEPARACION_MM) / 7;
const ANCHO_MM    = A3.w - 2 * MARGEN_MM;
const HUECO_MM    = (ANCHO_MM - DIA_W_MM - LUGARES_POR_DIA * FICHA_MM) / (LUGARES_POR_DIA + 1);
const COLS_FICHAS = 6;   // 6 × 33 mm: 7 filas (42 fichas) y la flecha, en una sola A4

const CAPAS = [1, 2, 3, 4, 5, 6];

function Dibujo({ id, images, lado }: { id: string; images: Record<string, string>; lado: number }) {
  const src = images[id];
  if (!src) return null;
  const caja = { width: pt(lado), height: pt(lado), objectFit: "contain" as const };
  return (
    <View style={{ width: pt(lado), height: pt(lado) }}>
      <Image src={src} style={caja} />
      {/* pelo, ropa y accesorios del personaje: ver lib/pdfImages.ts */}
      {CAPAS.map((n) => images[`${id}#${n}`] ? <Image key={n} src={images[`${id}#${n}`]} style={{ ...caja, position: "absolute", top: 0, left: 0 }} /> : null)}
    </View>
  );
}

/** Una ficha de 33 mm: dibujo y nombre. `propia` = la creó la familia y no tiene dibujo: lleva una estrella. */
function Ficha({ ficha, images }: { ficha: Pick<FichaSemana, "id" | "nombre">; images: Record<string, string> }) {
  const id = images[ficha.id] ? ficha.id : "estrella";
  const palabra = Math.max(...ficha.nombre.split(" ").map((p) => p.length));
  const cuerpo = palabra > 13 ? 7.3 : ficha.nombre.length > 14 ? 8.1 : 9.3;
  return (
    <View style={{ width: pt(FICHA_MM), height: pt(FICHA_MM), alignItems: "center", paddingTop: pt(2) }}>
      <Dibujo id={id} images={images} lado={22.4} />
      <View style={{ flexGrow: 1, width: "100%", justifyContent: "center", paddingHorizontal: pt(1), paddingBottom: pt(0.8) }}>
        <Text hyphenationCallback={(p) => [p]} style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: cuerpo, lineHeight: 1.05, textAlign: "center", color: NAVY }}>{ficha.nombre}</Text>
      </View>
    </View>
  );
}

/** La flecha HOY: tapa el velcro del día, deja ver el nombre y apunta a las fichas. */
const Hoy = ({ texto, corte = false }: { texto: string; corte?: boolean }) => {
  const cuerpo = texto.length > 4 ? 5.7 : texto.length > 3 ? 6.8 : 7.6; // mm; HOY, HOJE, TODAY
  return (
  <View style={{ width: pt(FLECHA_W_MM), height: pt(FLECHA_H_MM) }}>
    <Svg viewBox="0 0 330 160" style={{ position: "absolute", top: 0, left: 0, width: pt(FLECHA_W_MM), height: pt(FLECHA_H_MM) }}>
      {corte && <Path d={FLECHA_HOY} fill="#ffffff" stroke="#c3c5cf" strokeWidth={13} strokeLinejoin="round" />}
      <Path d={FLECHA_HOY} fill={ROJO_HOY} stroke="#ffffff" strokeWidth={10} strokeLinejoin="round" />
    </Svg>
    <Text style={{ position: "absolute", top: pt(FLECHA_H_MM / 2 - cuerpo * 0.513), left: pt(3.6), width: pt(22.5), textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: pt(cuerpo), lineHeight: 1, color: "#ffffff" }}>{texto}</Text>
  </View>
  );
};

export interface SemanaPDFProps {
  nombreNino: string;
  colorAcento: string;
  genero: "nino" | "nina";
  fichas: FichaSemana[];
  images: Record<string, string>;
  subtitleFont?: string;
  watermark?: boolean;
  /** Suma la plancha de fichas. */
  imprenta?: boolean;
  /** Suma el tablero en dos hojas A4 y la plancha de fichas: es lo que recibe quien compra el digital. */
  casa?: boolean;
  idioma?: Locale;
  /** Fichas ya puestas, por día: para mostrar un ejemplo armado. */
  armado?: Pick<FichaSemana, "id" | "nombre">[][];
}

/** Una fila del tablero: el día con su velcro para la flecha, y los 6 lugares. */
function Fila({ dia, top, colorAcento, images, armado, idioma }: Pick<SemanaPDFProps, "colorAcento" | "images" | "armado" | "idioma"> & { dia: number; top: number }) {
  const t = getSemanaDict(idioma);
  const color = esFinde(dia) ? COLOR_FINDE : colorAcento;
  return (
    <View style={{
      position: "absolute", top: pt(top), left: pt(MARGEN_MM), width: pt(ANCHO_MM), height: pt(FILA_H_MM),
      borderRadius: pt(8), backgroundColor: mezclar(color, "#ffffff", 0.3), flexDirection: "row", alignItems: "center", overflow: "hidden",
    }}>
      <View style={{ width: pt(DIA_W_MM), height: pt(FILA_H_MM), borderRadius: pt(8), backgroundColor: color, alignItems: "center" }}>
        <Text hyphenationCallback={(p) => [p]} style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 19, lineHeight: 1.1, color: NAVY, marginTop: pt(7.5) }}>{t.diasLargos[dia]}</Text>
        <View style={{ position: "absolute", top: pt(VELCRO_HOY_TOP_MM), left: pt((DIA_W_MM - VELCRO_D_MM) / 2), width: pt(VELCRO_D_MM), height: pt(VELCRO_D_MM), borderRadius: pt(VELCRO_D_MM / 2), backgroundColor: "#ffffff" }} />
        {armado && dia === 1 && (
          <View style={{ position: "absolute", left: pt((DIA_W_MM - FLECHA_W_MM) / 2), top: pt(VELCRO_HOY_TOP_MM + (VELCRO_D_MM - FLECHA_H_MM) / 2) }}><Hoy texto={t.hoy} /></View>
        )}
      </View>
      {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
        const f = armado?.[dia]?.[j];
        return (
          <View key={j} style={{ marginLeft: pt(HUECO_MM), width: pt(FICHA_MM), height: pt(FICHA_MM), alignItems: "center", justifyContent: "center", ...(f ? { backgroundColor: "#ffffff", borderRadius: pt(RADIO_MM) } : {}) }}>
            {f ? <Ficha ficha={f} images={images} /> : <View style={{ width: pt(VELCRO_D_MM), height: pt(VELCRO_D_MM), borderRadius: pt(VELCRO_D_MM / 2), backgroundColor: "#ffffff" }} />}
          </View>
        );
      })}
    </View>
  );
}

/** La carita, "La semana de" y el nombre, en `alto` mm. `escala` 1 = la del A3. */
function Encabezado({ nombreNino, colorAcento, genero, images, subtitleFont = "Nunito", idioma, top, alto, escala = 1 }: SemanaPDFProps & { top: number; alto: number; escala?: number }) {
  const cuerpo = Math.min(92, (pt(180) / Math.max(nombreNino.length, 1)) * 1.74) * escala;
  return (
    <>
      <View style={{ position: "absolute", top: pt(top), left: 0, width: pt(A3.w), height: pt(alto), flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
        {images[`${genero}@sola`] && <View style={{ marginRight: pt(9 * escala) }}><Dibujo id={genero} images={images} lado={56 * escala} /></View>}
        <View>
          <Text style={{ fontFamily: subtitleFont, fontSize: 38 * escala, lineHeight: 1.1, color: mezclar(colorAcento, "#000000", 0.62) }}>{getSemanaDict(idioma).semanaDe}</Text>
          <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: cuerpo, lineHeight: 1.04, letterSpacing: -cuerpo * 0.02, color: NAVY }}>{nombreNino}</Text>
        </View>
      </View>
      <View style={{ position: "absolute", top: pt(8), right: pt(MARGEN_MM) }}>
        <Marca color={mezclar(NAVY, "#ffffff", 0.38)} alto={3.2} />
      </View>
    </>
  );
}

const PASO_MM = FILA_H_MM + SEPARACION_MM;

function Tablero(props: SemanaPDFProps) {
  return (
    <Page size={[pt(A3.w), pt(A3.h)]} style={{ backgroundColor: "#ffffff" }}>
      <Encabezado {...props} top={4} alto={ENCABEZADO_MM - 8} />
      {DIAS.map((i) => <Fila key={i} dia={i} top={ENCABEZADO_MM + i * PASO_MM} {...props} />)}
      {props.watermark && <Watermark texto={getPdfTextos(props.idioma).vistaPrevia} />}
    </Page>
  );
}

// ─── En casa: el mismo tablero en dos hojas A4 apaisadas ─────────────────────
// Arriba el nombre y tres días; abajo los otros cuatro. La línea de corte cae en
// la mitad del espacio entre filas: al unir las hojas, la separación es la misma.
const HOJA1_FILAS_MM = 50;
const HOJA2_FILAS_MM = 13.5;
const NOTA = { fontFamily: "Nunito", fontSize: 9, color: "#6b6d85" } as const;

function CorteYNota({ y, notaY, nota }: { y: number; notaY: number; nota: string }) {
  return (
    <>
      <Svg style={{ position: "absolute", left: pt(MARGEN_MM), top: pt(y) - 0.5, width: pt(ANCHO_MM), height: 1 }}>
        <Line x1={0} y1={0.5} x2={pt(ANCHO_MM)} y2={0.5} stroke="#8c919e" strokeWidth={0.75} strokeDasharray="4 3" />
      </Svg>
      <Text style={{ ...NOTA, position: "absolute", left: pt(MARGEN_MM), width: pt(ANCHO_MM), top: pt(notaY), textAlign: "center" }}>{nota}</Text>
    </>
  );
}

function EnCasa(props: SemanaPDFProps) {
  const t = getSemanaDict(props.idioma);
  const hoja = { size: [pt(A4.h), pt(A4.w)] as [number, number], style: { backgroundColor: "#ffffff" } };
  const corte1 = HOJA1_FILAS_MM + 3 * PASO_MM - SEPARACION_MM / 2;
  return (
    <>
      <Page {...hoja}>
        <Encabezado {...props} top={5} alto={HOJA1_FILAS_MM - 8} escala={0.62} />
        {[0, 1, 2].map((d) => <Fila key={d} dia={d} top={HOJA1_FILAS_MM + d * PASO_MM} {...props} />)}
        <CorteYNota y={corte1} notaY={corte1 + 3} nota={t.parte(1)} />
      </Page>
      <Page {...hoja}>
        <CorteYNota y={HOJA2_FILAS_MM - SEPARACION_MM / 2} notaY={6.5} nota={t.parte(2)} />
        {[3, 4, 5, 6].map((d) => <Fila key={d} dia={d} top={HOJA2_FILAS_MM + (d - 3) * PASO_MM} {...props} />)}
      </Page>
    </>
  );
}

function Plancha({ nombreNino, fichas, images, idioma }: SemanaPDFProps) {
  const t = getSemanaDict(idioma);
  const sueltas = fichas.flatMap((f) => Array.from({ length: f.cantidad }, () => f));
  const x0 = (A4.w - COLS_FICHAS * FICHA_MM) / 2, y0 = 17;
  const CORTE = { borderWidth: 0.4, borderColor: "#c3c5cf", borderRadius: pt(RADIO_MM) };
  const lugar = (k: number) => ({ position: "absolute" as const, left: pt(x0 + (k % COLS_FICHAS) * FICHA_MM), top: pt(y0 + Math.floor(k / COLS_FICHAS) * FICHA_MM), width: pt(FICHA_MM), height: pt(FICHA_MM) });
  return (
    <Page size={[pt(A4.w), pt(A4.h)]} style={{ backgroundColor: "#ffffff" }}>
      <View style={{ position: "absolute", top: pt(7.5), left: pt(x0), right: pt(x0), flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 11, color: NAVY }}>{t.fichasDe(nombreNino, sueltas.length)}</Text>
        <Marca color={mezclar(NAVY, "#ffffff", 0.38)} alto={3} />
      </View>
      {sueltas.map((f, k) => <View key={k} style={{ ...lugar(k), ...CORTE }}><Ficha ficha={f} images={images} /></View>)}
      {/* La flecha va en su propia fila, debajo de la última */}
      <View style={{ position: "absolute", left: pt(x0), top: pt(y0 + Math.ceil(sueltas.length / COLS_FICHAS) * FICHA_MM + 4) }}><Hoy texto={t.hoy} corte /></View>
    </Page>
  );
}

export default function SemanaPDF(props: SemanaPDFProps) {
  return (
    <Document>
      <Tablero {...props} />
      {props.casa && <EnCasa {...props} />}
      {(props.imprenta || props.casa) && <Plancha {...props} />}
    </Document>
  );
}
