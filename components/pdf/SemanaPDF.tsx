// Tablero Semanal ("La semana de…").
//   Página 1: el tablero, A3 vertical. Va vacío: cada lugar es un punto de velcro.
//   Página 2 (solo imprenta): las fichas sueltas y la flecha HOY, en una plancha A4.
import React from "react";
import { Document, Image, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import type { FichaSemana } from "@/types/pedido";
import { COLOR_FINDE, DIAS_LARGOS, FLECHA_HOY, LUGARES_POR_DIA, ROJO_HOY, esFinde } from "@/lib/semana";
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
const Hoy = ({ corte = false }: { corte?: boolean }) => (
  <View style={{ width: pt(FLECHA_W_MM), height: pt(FLECHA_H_MM) }}>
    <Svg viewBox="0 0 330 160" style={{ position: "absolute", top: 0, left: 0, width: pt(FLECHA_W_MM), height: pt(FLECHA_H_MM) }}>
      {corte && <Path d={FLECHA_HOY} fill="#ffffff" stroke="#c3c5cf" strokeWidth={13} strokeLinejoin="round" />}
      <Path d={FLECHA_HOY} fill={ROJO_HOY} stroke="#ffffff" strokeWidth={10} strokeLinejoin="round" />
    </Svg>
    <Text style={{ position: "absolute", top: pt(FLECHA_H_MM / 2 - 3.9), left: pt(3.6), width: pt(22.5), textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: pt(7.6), lineHeight: 1, color: "#ffffff" }}>HOY</Text>
  </View>
);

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
  /** Fichas ya puestas, por día: para mostrar un ejemplo armado. */
  armado?: Pick<FichaSemana, "id" | "nombre">[][];
}

function Tablero({ nombreNino, colorAcento, genero, images, subtitleFont = "Nunito", watermark, armado }: SemanaPDFProps) {
  const cuerpo = Math.min(92, (pt(180) / Math.max(nombreNino.length, 1)) * 1.74);
  return (
    <Page size={[pt(A3.w), pt(A3.h)]} style={{ backgroundColor: "#ffffff" }}>
      <View style={{ position: "absolute", top: pt(4), left: 0, width: pt(A3.w), height: pt(ENCABEZADO_MM - 8), flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
        {images[`${genero}@sola`] && <View style={{ marginRight: pt(9) }}><Dibujo id={genero} images={images} lado={56} /></View>}
        <View>
          <Text style={{ fontFamily: subtitleFont, fontSize: 38, lineHeight: 1.1, color: mezclar(colorAcento, "#000000", 0.62) }}>La semana de</Text>
          <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: cuerpo, lineHeight: 1.04, letterSpacing: -cuerpo * 0.02, color: NAVY }}>{nombreNino}</Text>
        </View>
      </View>
      <View style={{ position: "absolute", top: pt(8), right: pt(MARGEN_MM) }}>
        <Marca color={mezclar(NAVY, "#ffffff", 0.38)} alto={3.2} />
      </View>

      {DIAS_LARGOS.map((dia, i) => (
        <View key={dia} style={{
          position: "absolute", top: pt(ENCABEZADO_MM + i * (FILA_H_MM + SEPARACION_MM)), left: pt(MARGEN_MM), width: pt(ANCHO_MM), height: pt(FILA_H_MM),
          borderRadius: pt(8), backgroundColor: mezclar(esFinde(i) ? COLOR_FINDE : colorAcento, "#ffffff", 0.3), flexDirection: "row", alignItems: "center", overflow: "hidden",
        }}>
          {/* El día, y debajo el velcro de la flecha HOY */}
          <View style={{ width: pt(DIA_W_MM), height: pt(FILA_H_MM), borderRadius: pt(8), backgroundColor: esFinde(i) ? COLOR_FINDE : colorAcento, alignItems: "center" }}>
            <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 19, lineHeight: 1.1, color: NAVY, marginTop: pt(7.5) }}>{dia}</Text>
            <View style={{ position: "absolute", top: pt(VELCRO_HOY_TOP_MM), left: pt((DIA_W_MM - VELCRO_D_MM) / 2), width: pt(VELCRO_D_MM), height: pt(VELCRO_D_MM), borderRadius: pt(VELCRO_D_MM / 2), backgroundColor: "#ffffff" }} />
            {armado && i === 1 && (
              <View style={{ position: "absolute", left: pt((DIA_W_MM - FLECHA_W_MM) / 2), top: pt(VELCRO_HOY_TOP_MM + (VELCRO_D_MM - FLECHA_H_MM) / 2) }}><Hoy /></View>
            )}
          </View>
          {Array.from({ length: LUGARES_POR_DIA }, (_, j) => {
            const f = armado?.[i]?.[j];
            return (
              <View key={j} style={{ marginLeft: pt(HUECO_MM), width: pt(FICHA_MM), height: pt(FICHA_MM), alignItems: "center", justifyContent: "center", ...(f ? { backgroundColor: "#ffffff", borderRadius: pt(RADIO_MM) } : {}) }}>
                {f ? <Ficha ficha={f} images={images} /> : <View style={{ width: pt(VELCRO_D_MM), height: pt(VELCRO_D_MM), borderRadius: pt(VELCRO_D_MM / 2), backgroundColor: "#ffffff" }} />}
              </View>
            );
          })}
        </View>
      ))}
      {watermark && <Watermark texto="VISTA PREVIA" />}
    </Page>
  );
}

function Plancha({ nombreNino, fichas, images }: SemanaPDFProps) {
  const sueltas = fichas.flatMap((f) => Array.from({ length: f.cantidad }, () => f));
  const x0 = (A4.w - COLS_FICHAS * FICHA_MM) / 2, y0 = 17;
  const CORTE = { borderWidth: 0.4, borderColor: "#c3c5cf", borderRadius: pt(RADIO_MM) };
  const lugar = (k: number) => ({ position: "absolute" as const, left: pt(x0 + (k % COLS_FICHAS) * FICHA_MM), top: pt(y0 + Math.floor(k / COLS_FICHAS) * FICHA_MM), width: pt(FICHA_MM), height: pt(FICHA_MM) });
  return (
    <Page size={[pt(A4.w), pt(A4.h)]} style={{ backgroundColor: "#ffffff" }}>
      <View style={{ position: "absolute", top: pt(7.5), left: pt(x0), right: pt(x0), flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 11, color: NAVY }}>{`Fichas de ${nombreNino} · ${sueltas.length} + flecha HOY · 33 mm`}</Text>
        <Marca color={mezclar(NAVY, "#ffffff", 0.38)} alto={3} />
      </View>
      {sueltas.map((f, k) => <View key={k} style={{ ...lugar(k), ...CORTE }}><Ficha ficha={f} images={images} /></View>)}
      {/* La flecha va en su propia fila, debajo de la última */}
      <View style={{ position: "absolute", left: pt(x0), top: pt(y0 + Math.ceil(sueltas.length / COLS_FICHAS) * FICHA_MM + 4) }}><Hoy corte /></View>
    </Page>
  );
}

export default function SemanaPDF(props: SemanaPDFProps) {
  return (
    <Document>
      <Tablero {...props} />
      {props.imprenta && <Plancha {...props} />}
    </Document>
  );
}
