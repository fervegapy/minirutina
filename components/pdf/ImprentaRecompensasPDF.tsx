// Imprenta-bound PDF for the Recompensas product.
// 2 pages: tablero (reused from the customer file) + a sheet with N copies
// of the chosen sticker laid out as cut-out fichas.
import React from "react";
import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";
import { RecompensaPage, type Genero } from "./RecompensaPDF";
import Marca from "./Marca";
import { getPdfTextos, type PdfTextos } from "@/lib/i18n/compra";

const pt = (mm: number) => mm * 2.83465;

const PAGE_W_MM = 210;
const PAGE_H_MM = 297;

export interface ImprentaRecompensasPDFProps {
  nombreNino: string;
  genero: Genero;
  cantidad: 5 | 10 | 20;
  /** PNG dict already loaded server-side (circulo-{genero}, comienza-aqui, etc.) */
  images: Record<string, string>;
  /** Sticker PNG (data URL) — null if the customer's chosen sticker isn't uploaded yet */
  stickerSrc: string | null;
  /** Sticker id the customer chose — used as a fallback label */
  stickerId: string;
  subtitleFont?: string;
  /** Textos del idioma del pedido (español si no se pasa). Las imágenes con
   *  texto dibujado ya vienen del idioma en `images`. */
  textos?: PdfTextos;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    position:        "relative",
    padding:         0,
    margin:          0,
  },
  pageHeader: {
    position:  "absolute",
    top:       pt(15),
    left:      0,
    right:     0,
    textAlign: "center",
  },
  pageHeaderTitle: {
    fontFamily: "Figtree",
    fontWeight: 700,
    fontSize:   16,
    color:      "#22244e",
  },
  pageHeaderSub: {
    fontFamily: "Nunito",
    fontWeight: 400,
    fontSize:   9,
    color:      "#6b6e8f",
    marginTop:  2,
  },
});

// Cut line: subtle 0.5pt gray stroke around each sticker.
const CUT_LINE_WIDTH = 0.5;
const CUT_LINE_COLOR = "#B0B0B0";

/**
 * Layout for the sticker sheet — sticker size = cut-circle diameter:
 * - 5 cantidad: 5.0 cm circles. 2 cols × 3 rows.
 * - 10 cantidad: 4.0 cm circles. 3 cols × 4 rows.
 * - 20 cantidad: 2.6 cm circles. 4 cols × 5 rows.
 */
function stickerGrid(cantidad: 5 | 10 | 20) {
  if (cantidad === 5) return { COLS: 2, ROWS: 3, CELL: 66, STICKER: 50 };
  if (cantidad === 10) {
    return { COLS: 3, ROWS: 4, CELL: 50, STICKER: 40 };
  }
  return   { COLS: 4, ROWS: 5, CELL: 36, STICKER: 26 };
}

function FichasStickersPage({
  nombreNino,
  cantidad,
  stickerSrc,
  stickerId,
  textos,
}: {
  nombreNino: string;
  cantidad: 5 | 10 | 20;
  stickerSrc: string | null;
  stickerId: string;
  textos: PdfTextos;
}) {
  const { COLS, ROWS, CELL, STICKER } = stickerGrid(cantidad);
  const GRID_W = COLS * CELL;
  const GRID_H = ROWS * CELL;
  const GRID_LEFT = (PAGE_W_MM - GRID_W) / 2;
  const GRID_TOP  = 38;
  void GRID_H;

  return (
    <Page size={[pt(PAGE_W_MM), pt(PAGE_H_MM)]} style={styles.page}>
      <View style={styles.pageHeader}>
        <Text style={styles.pageHeaderTitle}>
          {textos.fichasTitulo(nombreNino)}
        </Text>
        <Text style={styles.pageHeaderSub}>
          {textos.fichasSub(cantidad, `${STICKER / 10} cm`)}
        </Text>
      </View>

      {Array.from({ length: cantidad }).map((_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const left = GRID_LEFT + col * CELL + (CELL - STICKER) / 2;
        const top  = GRID_TOP  + row * CELL + (CELL - STICKER) / 2;

        // Circular cut-line frame — same diameter as the sticker.
        return (
          <View
            key={i}
            style={{
              position:        "absolute",
              top:             pt(top),
              left:            pt(left),
              width:           pt(STICKER),
              height:          pt(STICKER),
              borderRadius:    pt(STICKER / 2),
              borderWidth:     CUT_LINE_WIDTH,
              borderColor:     CUT_LINE_COLOR,
              backgroundColor: stickerSrc ? "transparent" : "#F4F4F4",
              alignItems:      "center",
              justifyContent:  "center",
              overflow:        "hidden",
            }}
          >
            {stickerSrc ? (
              <Image
                src={stickerSrc}
                style={{
                  width:     pt(STICKER),
                  height:    pt(STICKER),
                  objectFit: "contain",
                }}
              />
            ) : (
              <Text style={{ fontFamily: "Nunito", fontSize: 7, color: "#999" }}>
                {stickerId}
              </Text>
            )}
          </View>
        );
      })}
      <View style={{ position: "absolute", bottom: pt(9), left: 0, width: pt(PAGE_W_MM), alignItems: "center" }}>
        <Marca color="#b4b5c6" alto={3} />
      </View>
    </Page>
  );
}

export default function ImprentaRecompensasPDF({
  nombreNino,
  genero,
  cantidad,
  images,
  stickerSrc,
  stickerId,
  subtitleFont = "Nunito",
  textos = getPdfTextos("es"),
}: ImprentaRecompensasPDFProps) {
  return (
    <Document>
      <RecompensaPage
        nombreNino={nombreNino}
        genero={genero}
        cantidad={cantidad}
        images={images}
        watermark={false}
        subtitleFont={subtitleFont}
        textos={textos}
      />
      <FichasStickersPage
        nombreNino={nombreNino}
        cantidad={cantidad}
        stickerSrc={stickerSrc}
        stickerId={stickerId}
        textos={textos}
      />
    </Document>
  );
}
