// PDF de imprenta de Rutinas. Cuatro páginas, frente y dorso intercalados:
//   1. Rutina al despertar     2. Su dorso
//   3. Rutina nocturna         4. Su dorso
// El dorso lleva, en la zona de abajo, siete «Listo» girados 180°: al levantar
// cada solapa por detrás quedan al derecho.
import React from "react";
import { Document, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import { FranjaPage } from "./TableroPDF";
import Marca from "./Marca";
import { mezclar } from "./color";
import { getPdfTextos, type PdfTextos } from "@/lib/i18n/compra";

const pt = (mm: number) => mm * 2.83465;

const NAVY = "#22244e";
const VERDE = "#4e9a7e";
// Mismas medidas que TableroPDF.
const PAGE_W_MM  = 297;
const PAGE_H_MM  = 210;
const N_CARDS    = 7;
const LOWER_Y_MM = 140.5;
const LOWER_H_MM = 69.5;

export interface ImprentaRutinasPDFProps {
  nombreNino: string;
  colorAcento: string;
  manana: string[];
  noche: string[];
  images: Record<string, string>;
  subtitleFont?: string;
  /** Textos del idioma del pedido (español si no se pasa). */
  textos?: PdfTextos;
  etiqueta?: (id: string) => string | undefined;
}

/** Tilde dibujado: trazo grueso y redondo, nítido a cualquier tamaño. */
function Tilde({ ancho, color }: { ancho: number; color: string }) {
  return (
    <Svg viewBox="0 0 48 38" style={{ width: pt(ancho), height: pt(ancho * 38 / 48) }}>
      <Path d="M5.5 20.5 C9.5 23.2 13.8 27.6 17.2 32.5 C23.5 21 31.5 12 42.5 5.5" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

// Blanco, sin fondo: al levantar la solapa el paso hecho se distingue de los que
// faltan, y no importa si el frente y el dorso salen apenas corridos.
function Dorso({ listo, fuente }: { listo: string; fuente: string }) {
  return (
    <Page size={[pt(PAGE_W_MM), pt(PAGE_H_MM)]} style={{ backgroundColor: "#ffffff" }}>
      <View style={{ position: "absolute", top: pt(64), left: 0, width: pt(PAGE_W_MM), alignItems: "center" }}>
        <Marca color={mezclar(NAVY, "#ffffff", 0.28)} alto={5} />
      </View>
      <View style={{ position: "absolute", top: pt(LOWER_Y_MM), left: 0, width: pt(PAGE_W_MM), flexDirection: "row" }}>
        {Array.from({ length: N_CARDS }).map((_, i) => (
          <View key={i} style={{ width: pt(PAGE_W_MM / N_CARDS), height: pt(LOWER_H_MM), alignItems: "center", justifyContent: "center", transform: "rotate(180deg)" }}>
            <Tilde ancho={24} color={VERDE} />
            <Text style={{ fontFamily: fuente, fontSize: 27, lineHeight: 1, color: NAVY, marginTop: pt(4) }}>{listo.toLowerCase()}</Text>
          </View>
        ))}
      </View>
    </Page>
  );
}

export default function ImprentaRutinasPDF({
  nombreNino, colorAcento, manana, noche, images, subtitleFont = "Nunito", textos = getPdfTextos("es"), etiqueta,
}: ImprentaRutinasPDFProps) {
  const comun = { nombreNino, colorAcento, images, subtitleFont, watermark: false, etiqueta };
  const dorso = <Dorso listo={textos.listo} fuente={subtitleFont} />;
  return (
    <Document>
      <FranjaPage {...comun} subtitle={textos.manana} momento="manana" iconIds={manana} />
      {dorso}
      <FranjaPage {...comun} subtitle={textos.noche} momento="noche" iconIds={noche} />
      {dorso}
    </Document>
  );
}
