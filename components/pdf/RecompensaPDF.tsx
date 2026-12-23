import Watermark from "./Watermark";
import Marca from "./Marca";
import { mezclar } from "./color";
import React from "react";
import { Circle, Document, Image, Page, Path, Svg, Text, View } from "@react-pdf/renderer";
import { RECORRIDOS, curva } from "@/lib/recorridos";
import { getPdfTextos, type PdfTextos } from "@/lib/i18n/compra";

export type Genero = "nino" | "nina";

export interface RecompensaPDFProps {
  nombreNino: string;
  genero: Genero;
  /** 5 o 10. El 20 ya no se vende: queda para reimprimir pedidos viejos. */
  cantidad: 5 | 10 | 20;
  /** festejo-{genero}: el nene o la nena en la meta. Sin él, va una estrella. */
  images: Record<string, string>;
  watermark?: boolean;
  subtitleFont?: string;
  /** Textos del idioma del pedido (español si no se pasa). */
  textos?: PdfTextos;
}

const pt = (mm: number) => mm * 2.83465;
const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const NAVY = "#22244e";
const VELCRO_D_MM = 11.5;   // el mismo punto de velcro que Rutinas

const PALETAS: Record<Genero, { fondo: string; halo: string; camino: string; paso: string; suave: string }> = {
  nino: { fondo: "#dcebf8", halo: "#cbe0f3", camino: "#ffffff", paso: "#2f6fa8", suave: "#5b7ea3" },
  nina: { fondo: "#fde5dc", halo: "#fbd6c8", camino: "#ffffff", paso: "#d9634a", suave: "#a86c5c" },
};

function estrella5(x: number, y: number, r: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r * 0.5 : r;
    return `${i ? "L" : "M"}${x + q * Math.cos(a)} ${y + q * Math.sin(a)}`;
  }).join(" ") + " Z";
}

/** La hoja del tablero. La versión imprenta la reutiliza como página 1. */
export function RecompensaPage({
  nombreNino, genero, cantidad, images, watermark = false, subtitleFont = "Nunito", textos = getPdfTextos("es"),
}: RecompensaPDFProps) {
  const c = PALETAS[genero];
  const { d, pasos, camino, meta, rotulo } = RECORRIDOS[cantidad];
  const nombre = nombreNino || textos.ninoFallback;
  const festejo = images[`festejo-${genero}`];
  const linea = curva([...(camino ?? pasos), [meta.x, meta.y]]);
  const radioMeta = meta.alto * 0.5;
  // "comienza aquí  →" → la flecha la hace el camino.
  const comienza = textos.comienzaAqui.replace(/\s*→\s*$/, "");
  const [x0, y0] = pasos[0]!;

  return (
    <Page size={[pt(PAGE_W_MM), pt(PAGE_H_MM)]} style={{ backgroundColor: c.fondo }}>
      <Svg viewBox={`0 0 ${PAGE_W_MM} ${PAGE_H_MM}`} style={{ position: "absolute", top: 0, left: 0, width: pt(PAGE_W_MM), height: pt(PAGE_H_MM) - 1 }}>
        <Circle cx={meta.x} cy={meta.y} r={radioMeta * 1.22} fill={c.halo} />
        <Path d={linea} stroke={c.camino} strokeWidth={d * 0.42} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Path d={linea} stroke={c.halo} strokeWidth={1.1} strokeLinecap="round" strokeDasharray="3 3.6" fill="none" />
        <Circle cx={meta.x} cy={meta.y} r={radioMeta} fill="#ffffff" />
        {pasos.map(([x, y], i) => (
          <React.Fragment key={i}>
            <Circle cx={x} cy={y} r={d / 2} fill="#ffffff" />
            <Circle cx={x} cy={y} r={d / 2 - 1.5} fill={c.paso} />
            <Circle cx={x} cy={y} r={VELCRO_D_MM / 2} fill="#ffffff" />
          </React.Fragment>
        ))}
        {!festejo && <Path d={estrella5(meta.x, meta.y, radioMeta * 0.72)} fill="#f2b53a" />}
      </Svg>

      {/* Número de cada paso, arriba del punto de velcro */}
      {pasos.map(([x, y], i) => {
        const libre = d / 2 - 1.5 - VELCRO_D_MM / 2;           // corona entre el velcro y el borde
        const cuerpo = pt(Math.min(libre * 0.62, 7));
        return (
          <Text key={i} style={{ position: "absolute", left: pt(x - d / 2), width: pt(d), top: pt(y - d / 2 + 1.5 + libre / 2) - cuerpo * 0.56, textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: cuerpo, lineHeight: 1, color: "#ffffff" }}>
            {i + 1}
          </Text>
        );
      })}

      {/* Encabezado */}
      <View style={{ position: "absolute", top: pt(9), left: pt(15) }}>
        <Marca color={mezclar(NAVY, c.fondo, 0.45)} alto={3} />
      </View>
      <View style={{ position: "absolute", top: pt(16), left: pt(15), right: pt(15) }}>
        <Text style={{ fontFamily: subtitleFont, fontSize: 27, lineHeight: 1, color: c.suave }}>{textos.tableroDe}</Text>
        <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: Math.min(62, (pt(178) / nombre.length) * 1.7), lineHeight: 1.05, letterSpacing: -1.2, color: NAVY }}>{nombre}</Text>
      </View>

      {/* Comienza aquí */}
      <Text style={{ position: "absolute", left: pt(x0 - 25), width: pt(50), top: pt(y0 + d / 2 + 1.6), textAlign: "center", fontFamily: subtitleFont, fontSize: cantidad === 20 ? 11 : 17, lineHeight: 1, color: c.suave }}>
        {comienza}
      </Text>

      {/* La meta */}
      <Text hyphenationCallback={(p) => [p]} style={{ position: "absolute", left: pt(rotulo[0] - 36), width: pt(72), top: pt(rotulo[1]) - 24, textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: 25, lineHeight: 1.02, letterSpacing: -0.4, color: c.paso }}>
        {textos.loLograste}
      </Text>
      {festejo && (
        <>
          {/* el dibujo y encima sus capas: piel, pelo, ropa y accesorios */}
          {[festejo, ...[1, 2, 3, 4, 5, 6].map((n) => images[`festejo-${genero}#${n}`]).filter(Boolean)].map((src, n) => (
            <Image key={n} src={src!} style={{ position: "absolute", left: pt(meta.x - meta.alto / 2), top: pt(meta.y - meta.alto / 2 + meta.alto * 0.04), width: pt(meta.alto), height: pt(meta.alto * 0.92), objectFit: "contain" }} />
          ))}
        </>
      )}

      {/* Mi recompensa: lugar grande para escribir o pegar una foto */}
      <View style={{ position: "absolute", left: pt(15), right: pt(15), bottom: pt(11), height: pt(25), borderRadius: pt(7), backgroundColor: "#ffffff", paddingHorizontal: pt(7), paddingTop: pt(4.5) }}>
        <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 12, lineHeight: 1, color: c.paso }}>
          {textos.miRecompensa.charAt(0).toUpperCase() + textos.miRecompensa.slice(1)}
        </Text>
        <View style={{ position: "absolute", left: pt(7), right: pt(7), bottom: pt(5.5), borderBottomWidth: 1.2, borderBottomColor: c.halo, borderBottomStyle: "solid" }} />
      </View>

      {/* Solo en la vista previa: va última para quedar por encima de todo */}
      {watermark && <Watermark texto={textos.vistaPrevia} />}
    </Page>
  );
}

/** Documento de una página, el que ve el cliente. */
export default function RecompensaPDF(props: RecompensaPDFProps) {
  return (
    <Document>
      <RecompensaPage {...props} />
    </Document>
  );
}
