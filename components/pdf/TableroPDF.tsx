import Watermark from "./Watermark";
import Marca from "./Marca";
import { mezclar } from "./color";
import React from "react";
import { Document, Image, Page, Rect, Svg, Text, View } from "@react-pdf/renderer";
import { getPdfTextos, type PdfTextos } from "@/lib/i18n/compra";

export interface TableroPDFProps {
  nombreNino: string;
  colorAcento: string;
  manana: string[];
  noche: string[];
  images: Record<string, string>;
  subtitleFont?: string;
  watermark?: boolean;
  /** Textos del idioma del pedido (español si no se pasa). */
  textos?: PdfTextos;
  /** Nombre de cada actividad, para las ilustraciones que vienen sin texto. */
  etiqueta?: (id: string) => string | undefined;
}

const pt = (mm: number) => mm * 2.83465;

const NAVY  = "#22244e";

// ─── Medidas físicas (mm) ─────────────────────────────────────────────────────
// Definen por dónde se dobla, se corta y se pega el velcro: la imprenta y el
// instructivo dependen de ellas. El diseño cambia alrededor, estas no.
const PAGE_W_MM   = 297;
const PAGE_H_MM   = 210;
const N_CARDS     = 7;
const CARD_W_MM   = 39.6;
const CARD_H_MM   = 39.9;
const GAP_MM      = (PAGE_W_MM - N_CARDS * CARD_W_MM) / 8;   // 2.475 en los 8 espacios
const CARD_Y_MM   = 98.2;
const BAND_Y_MM   = 70.3;
const LOWER_Y_MM  = 140.5;
const LOWER_H_MM  = 69.5;
const VELCRO_D_MM = 11.5;
// La solapa levantada llega hasta 71 mm: el color empieza un pelo más abajo, para
// que no asome una línea por encima.
const FRANJA_Y_MM = LOWER_Y_MM - LOWER_H_MM + 0.6;
const COL_MM      = PAGE_W_MM / N_CARDS;
const BAND_DOT_TOP_MM  = BAND_Y_MM + (CARD_Y_MM - BAND_Y_MM) / 2 - VELCRO_D_MM / 2;
const LOWER_DOT_TOP_MM = LOWER_Y_MM + LOWER_H_MM - VELCRO_D_MM - 4;

type Momento = "manana" | "noche";

// ─── Encabezado ───────────────────────────────────────────────────────────────

// Fondo blanco, para que resalte la franja del color elegido. El dibujo (un sol
// o una luna) y el nombre van juntos y centrados, sea largo o corto.
const DIBUJO_MM = 58;

function Encabezado({ nombre, subtitulo, dibujo, fuente, color }: {
  nombre: string; subtitulo: string; dibujo?: string; fuente: string; color: string;
}) {
  // El ancho libre es fijo: un nombre largo se achica.
  const cuerpo = Math.min(92, (pt(186) / Math.max(nombre.length, 1)) * 1.74);
  return (
    <View style={{ position: "absolute", top: pt(3), left: 0, width: pt(PAGE_W_MM), height: pt(BAND_Y_MM - 5), flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
      {dibujo && <Image src={dibujo} style={{ width: pt(DIBUJO_MM), height: pt(DIBUJO_MM), objectFit: "contain", marginRight: pt(8) }} />}
      <View>
        <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: cuerpo, lineHeight: 1.04, letterSpacing: -cuerpo * 0.02, color: NAVY }}>{nombre}</Text>
        <Text style={{ fontFamily: fuente, fontSize: 38, lineHeight: 1.1, color }}>{subtitulo}</Text>
      </View>
    </View>
  );
}

// ─── Fichas ───────────────────────────────────────────────────────────────────

function Ficha({ id, images, nombre }: { id?: string; images: Record<string, string>; nombre?: string }) {
  const src  = id ? images[id] : undefined;
  const sola = id ? !!images[`${id}@sola`] : false;
  const caja = { width: pt(CARD_W_MM), height: pt(CARD_H_MM), borderRadius: pt(4.2), backgroundColor: "#ffffff", overflow: "hidden" as const, alignItems: "center" as const };
  if (!src) return <View style={caja} />;
  // Ilustración con el nombre ya dibujado (set anterior): ocupa toda la ficha.
  if (!sola) return <View style={caja}><Image src={src} style={{ width: pt(CARD_W_MM), height: pt(CARD_H_MM), objectFit: "cover" }} /></View>;
  const lado = pt(28.6);
  const largo = (nombre ?? "").length > 17;
  return (
    <View style={caja}>
      <View style={{ width: lado, height: lado, marginTop: pt(1.9) }}>
        <Image src={src} style={{ width: lado, height: lado, objectFit: "contain" }} />
        {/* Capas del personaje (pelo, ropa, accesorios): mismas medidas, apiladas. Ver lib/pdfImages.ts. */}
        {[1, 2, 3, 4, 5, 6].map((n) => {
          const capa = images[`${id}#${n}`];
          return capa ? <Image key={n} src={capa} style={{ position: "absolute", top: 0, left: 0, width: lado, height: lado, objectFit: "contain" }} /> : null;
        })}
      </View>
      <View style={{ flexGrow: 1, width: "100%", paddingHorizontal: pt(1.5), justifyContent: "center", paddingBottom: pt(1) }}>
        <Text hyphenationCallback={(p) => [p]} style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: largo ? 8.6 : 10.4, lineHeight: 1.08, textAlign: "center", color: NAVY }}>
          {nombre}
        </Text>
      </View>
    </View>
  );
}

const Fila = ({ top, children }: { top: number; children: React.ReactNode }) => (
  <View style={{ position: "absolute", top: pt(top), left: 0, width: pt(PAGE_W_MM), flexDirection: "row" }}>{children}</View>
);

const Velcro = ({ fondo, borde }: { fondo: string; borde?: string }) => (
  <View style={{ width: pt(COL_MM), alignItems: "center" }}>
    <View style={{ width: pt(VELCRO_D_MM), height: pt(VELCRO_D_MM), borderRadius: pt(VELCRO_D_MM / 2), backgroundColor: fondo, ...(borde ? { borderWidth: 1.2, borderColor: borde } : {}) }} />
  </View>
);

// ─── Página ───────────────────────────────────────────────────────────────────

export interface FranjaPageProps {
  nombreNino:   string;
  colorAcento:  string;
  subtitle:     string;
  momento:      Momento;
  iconIds:      string[];
  images:       Record<string, string>;
  subtitleFont: string;
  watermark:    boolean;
  vistaPrevia?: string;
  etiqueta?:    (id: string) => string | undefined;
}

export function FranjaPage({
  nombreNino, colorAcento, subtitle, momento, iconIds, images, subtitleFont, watermark, vistaPrevia = "VISTA PREVIA", etiqueta,
}: FranjaPageProps) {
  const siete = Array.from({ length: N_CARDS }, (_, i) => i);
  const solapa = mezclar(colorAcento, "#ffffff", 0.3);
  const borde  = mezclar(colorAcento, "#ffffff", 0.72);
  return (
    <Page size={[pt(PAGE_W_MM), pt(PAGE_H_MM)]} style={{ backgroundColor: "#ffffff" }}>
      <Encabezado
        nombre={nombreNino}
        subtitulo={subtitle}
        dibujo={images[`deco:${momento}`] ?? images[`deco:${momento}-left`]}
        fuente={subtitleFont}
        color={mezclar(colorAcento, "#000000", 0.62)}
      />

      {/* Franja: velcro arriba, fichas abajo */}
      <View style={{ position: "absolute", top: pt(FRANJA_Y_MM), left: 0, width: pt(PAGE_W_MM), height: pt(LOWER_Y_MM - FRANJA_Y_MM + 0.5), backgroundColor: colorAcento }} />
      <Fila top={BAND_DOT_TOP_MM}>{siete.map((i) => <Velcro key={i} fondo="#ffffff" />)}</Fila>
      <View style={{ position: "absolute", top: pt(CARD_Y_MM), left: 0, width: pt(PAGE_W_MM), flexDirection: "row", justifyContent: "space-between", paddingHorizontal: pt(GAP_MM) }}>
        {siete.map((i) => <Ficha key={i} id={iconIds[i]} images={images} nombre={iconIds[i] ? etiqueta?.(iconIds[i]!) : undefined} />)}
      </View>

      {/* Solapas: se cortan entre columnas y se levantan al cumplir cada paso */}
      <View style={{ position: "absolute", top: pt(LOWER_Y_MM), left: 0, width: pt(PAGE_W_MM), height: pt(LOWER_H_MM), backgroundColor: solapa }} />
      <Svg viewBox={`0 0 ${PAGE_W_MM} ${LOWER_H_MM}`} style={{ position: "absolute", top: pt(LOWER_Y_MM), left: 0, width: pt(PAGE_W_MM), height: pt(LOWER_H_MM) }}>
        {siete.slice(1).map((i) => <Rect key={i} x={COL_MM * i - 0.35} y={0} width={0.7} height={LOWER_H_MM} fill="#ffffff" />)}
      </Svg>
      <Fila top={LOWER_DOT_TOP_MM}>{siete.map((i) => <Velcro key={i} fondo="#ffffff" borde={borde} />)}</Fila>

      {/* Firma */}
      <View style={{ position: "absolute", top: pt(7), right: pt(8) }}>
        <Marca color={mezclar(NAVY, "#ffffff", 0.38)} alto={3} />
      </View>

      {/* Solo en la vista previa: va última para quedar por encima de todo */}
      {watermark && <Watermark texto={vistaPrevia} />}
    </Page>
  );
}

// ─── Documento ────────────────────────────────────────────────────────────────

export default function TableroPDF({
  nombreNino, colorAcento, manana, noche, images, subtitleFont = "Nunito", watermark = false, textos = getPdfTextos("es"), etiqueta,
}: TableroPDFProps) {
  const comun = { nombreNino, colorAcento, images, subtitleFont, watermark, vistaPrevia: textos.vistaPrevia, etiqueta };
  return (
    <Document>
      <FranjaPage {...comun} subtitle={textos.manana} momento="manana" iconIds={manana} />
      <FranjaPage {...comun} subtitle={textos.noche} momento="noche" iconIds={noche} />
    </Document>
  );
}
