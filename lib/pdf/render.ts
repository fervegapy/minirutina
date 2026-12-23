// Server-side PDF rendering for tableros. Extracted from the generate-pdf
// route so it can be reused both by that route (admin download / preview)
// and by the post-payment flow (auto-generate + attach to confirmation email).
//
// Font registration runs once on module import. `generateBuffer` returns a
// print-ready PDF Buffer for a given producto + personalization data.
import { renderToBuffer, Font } from "@react-pdf/renderer";
import React from "react";
import path from "path";
import fs from "fs";
import { loadImages, loadRecompensaImages, loadStickerImage } from "@/lib/pdfImages";
import type { Genero } from "@/lib/iconAssets";
import { leerPersonaje, type Personaje } from "@/lib/personaje";
import { isLocale, type Locale } from "@/lib/i18n";
import { getPdfTextos } from "@/lib/i18n/compra";
import TableroPDF from "@/components/pdf/TableroPDF";
import RecompensaPDF from "@/components/pdf/RecompensaPDF";
import ImprentaRutinasPDF from "@/components/pdf/ImprentaRutinasPDF";
import ImprentaRecompensasPDF from "@/components/pdf/ImprentaRecompensasPDF";
import SemanaPDF from "@/components/pdf/SemanaPDF";
import { ejemploArmado } from "@/lib/semana";
import type { FichaSemana } from "@/types/pedido";
import InstructivoPDF, { textosInstructivo } from "@/components/pdf/InstructivoPDF";
import { degradar } from "@/lib/pdf/vistaPrevia";
import { etiquetaFicha } from "@/lib/pdf/etiquetas";
import { agregarLineaDeCorte } from "@/lib/pdf/corte";

const fontsDir = path.join(process.cwd(), "public", "fonts");

Font.register({ family: "Figtree", src: `${fontsDir}/Figtree-Bold.woff`, fontWeight: 700 });
Font.register({ family: "Nunito", fonts: [
  { src: `${fontsDir}/Nunito-Regular.woff`,   fontWeight: 400 },
  { src: `${fontsDir}/Nunito-Bold.woff`,      fontWeight: 700 },
  { src: `${fontsDir}/Nunito-ExtraBold.woff`, fontWeight: 800 },
]});

// KG Primary Penmanship: place KGPrimaryPenmanship.ttf in public/fonts/ to activate
const kgPath = `${fontsDir}/KGPrimaryPenmanship.ttf`;
const KG_AVAILABLE = fs.existsSync(kgPath);
if (KG_AVAILABLE) {
  Font.register({ family: "KGPrimaryPenmanship", src: kgPath });
}
const SUBTITLE_FONT = KG_AVAILABLE ? "KGPrimaryPenmanship" : "Nunito";

// ─── Builders ────────────────────────────────────────────────────────────────

async function buildRutinasBuffer(
  nombreNino: string,
  colorAcento: string,
  manana: string[],
  noche: string[],
  watermark: boolean,
  genero: Genero | null,
  idioma: Locale,
  personaje?: Personaje | null,
) {
  const allIconIds = [...manana, ...noche];
  const originales = loadImages(allIconIds, genero, idioma, personaje);
  const images = watermark ? await degradar(originales) : originales;
  const element = React.createElement(TableroPDF, {
    nombreNino, colorAcento, manana, noche, images,
    etiqueta: (id: string) => etiquetaFicha(id, idioma),
    subtitleFont: SUBTITLE_FONT,
    watermark,
    textos: getPdfTextos(idioma),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(element as any);
}

async function buildRecompensasBuffer(
  nombreNino: string,
  genero: Genero,
  cantidad: 5 | 10 | 20,
  watermark: boolean,
  idioma: Locale,
  personaje?: Personaje | null,
) {
  const originales = loadRecompensaImages(idioma, personaje);
  const images = watermark ? await degradar(originales) : originales;
  const element = React.createElement(RecompensaPDF, {
    nombreNino, genero, cantidad, images,
    subtitleFont: SUBTITLE_FONT,
    watermark,
    textos: getPdfTextos(idioma),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(element as any);
}

// ─── Imprenta builders (no watermark, tableros + fichas) ─────────────────────

async function buildImprentaRutinasBuffer(
  nombreNino: string,
  colorAcento: string,
  manana: string[],
  noche: string[],
  genero: Genero | null,
  idioma: Locale,
  personaje?: Personaje | null,
) {
  const allIconIds = [...manana, ...noche];
  const images = loadImages(allIconIds, genero, idioma, personaje);
  const element = React.createElement(ImprentaRutinasPDF, {
    nombreNino, colorAcento, manana, noche, images,
    etiqueta: (id: string) => etiquetaFicha(id, idioma),
    subtitleFont: SUBTITLE_FONT,
    textos: getPdfTextos(idioma),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(element as any);
}

async function buildImprentaRecompensasBuffer(
  nombreNino: string,
  genero: Genero,
  cantidad: 5 | 10 | 20,
  stickerId: string,
  idioma: Locale,
  personaje?: Personaje | null,
) {
  const images = loadRecompensaImages(idioma, personaje);
  const stickerSrc = loadStickerImage(stickerId);
  const element = React.createElement(ImprentaRecompensasPDF, {
    nombreNino, genero, cantidad, images,
    stickerSrc, stickerId,
    subtitleFont: SUBTITLE_FONT,
    textos: getPdfTextos(idioma),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(element as any);
}

/** "casa": solo el Semanal, que en el digital suma el tablero en dos hojas A4. */
export type PdfMode = "cliente" | "imprenta" | "casa";

export interface PdfData {
  nombreNino: string;
  colorAcento?: string;
  manana?: string[];
  noche?: string[];
  genero?: Genero | null;
  cantidad?: 5 | 10 | 20;
  sticker?: string;
  /** Idioma del pedido (personalizacion.idioma). Español si falta. */
  idioma?: string | null;
  /** Pelo, ropa y accesorios del personaje (personalizacion.personaje). */
  personaje?: unknown;
  /** Tablero Semanal: las fichas elegidas. */
  fichas?: FichaSemana[];
  /** Tablero Semanal: muestra un ejemplo con las fichas puestas. */
  armado?: boolean;
}

// Generate the right buffer from inline preview data or DB pedido data.
export async function generateBuffer(
  producto: string,
  data: PdfData,
  watermark: boolean,
  mode: PdfMode = "cliente",
): Promise<Buffer> {
  // También la imprenta: es la que recibe quien compra el digital.
  const idioma: Locale = isLocale(data.idioma) ? data.idioma : "es";
  if (producto === "recompensas") {
    const genero = (data.genero ?? "nino") as Genero;
    const quien = data.personaje ? leerPersonaje(data.personaje, genero) : null;
    const cantidad = (data.cantidad ?? 10) as 5 | 10 | 20;
    if (mode === "imprenta") {
      return buildImprentaRecompensasBuffer(
        data.nombreNino, genero, cantidad, data.sticker ?? "estrella", idioma, quien,
      );
    }
    return buildRecompensasBuffer(data.nombreNino, genero, cantidad, watermark, idioma, quien);
  }
  if (producto === "semana") {
    const genero = (data.genero ?? "nino") as Genero;
    const fichas = data.fichas ?? [];
    const quien = data.personaje ? leerPersonaje(data.personaje, genero) : null;
    const nombres = new Map(fichas.map((f) => [f.id, f.nombre]));
    const estrella = loadStickerImage("estrella");
    const originales = { ...loadImages([genero, ...fichas.map((f) => f.id)], genero, null, quien), ...(estrella ? { estrella } : {}) };
    const element = React.createElement(SemanaPDF, {
      nombreNino: data.nombreNino, colorAcento: data.colorAcento ?? "#a8c8e8", genero, fichas,
      images: watermark ? await degradar(originales) : originales,
      subtitleFont: SUBTITLE_FONT, watermark, imprenta: mode === "imprenta", casa: mode === "casa", idioma,
      armado: data.armado ? ejemploArmado(fichas).map((dia) => dia.map((f) => ({ id: f.id, nombre: nombres.get(f.id) ?? "" }))) : undefined,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return renderToBuffer(element as any);
  }
  // default → rutinas
  const personaje = data.personaje ? leerPersonaje(data.personaje, data.genero) : null;
  if (mode === "imprenta") {
    return buildImprentaRutinasBuffer(
      data.nombreNino,
      data.colorAcento ?? "#a8c5a0",
      data.manana ?? [],
      data.noche ?? [],
      data.genero ?? null,
      idioma,
      personaje,
    );
  }
  return buildRutinasBuffer(
    data.nombreNino,
    data.colorAcento ?? "#a8c5a0",
    data.manana ?? [],
    data.noche ?? [],
    watermark,
    data.genero ?? null,
    idioma,
    personaje,
  );
}

// ─── Lo que recibe quien compra el digital ───────────────────────────────────

/**
 * PDF para el cliente que imprime en casa o en una imprenta: la versión
 * imprenta (frente y dorso) con línea de corte redondeada alrededor de cada
 * tablero. En recompensas solo el tablero lleva contorno: la hoja de fichas
 * ya trae su propia línea de corte en cada círculo.
 *
 * El semanal trae: 1) el tablero en A3, para una imprenta; 2 y 3) el mismo
 * tablero en dos hojas A4, para la impresora de casa; 4) las fichas en A4. Solo
 * se le agrega contorno a la primera: las demás ya traen su corte, y achicar las
 * fichas las dejaría de otro tamaño que sus lugares.
 */
export async function generateDigitalBuffer(producto: string, data: PdfData): Promise<Buffer> {
  const original = await generateBuffer(producto, data, false, producto === "semana" ? "casa" : "imprenta");
  return agregarLineaDeCorte(original, producto === "rutinas" ? undefined : [0]);
}

/** Instructivo de armado (una hoja A4). El Semanal tiene el suyo; los demás comparten uno.
 *  En el idioma de la compra; español si no es en ni pt. */
export async function generateInstructivoBuffer(idioma?: string | null, producto?: string | null): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), "public", "logo.png");
  const element = React.createElement(InstructivoPDF, {
    logoSrc: fs.existsSync(logoPath) ? logoPath : null,
    textos: textosInstructivo(idioma, producto),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(element as any);
}
