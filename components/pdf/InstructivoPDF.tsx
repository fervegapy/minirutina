// Instructivo de armado: una hoja A4 que va adjunta (o como botón de
// descarga) con cada compra digital. Cuatro pasos y tres consejos de uso.
//
// Tiene que entenderse de un vistazo: un número grande, un dibujo y una o
// dos líneas por paso. Mismo lenguaje visual que el sitio: fondo crema,
// azul Minirutina, tarjetas blancas con borde y sin sombras.
//
// Los textos van en objetos aparte (TEXTOS_ES/EN/PT), elegidos por el idioma
// de la compra con textosInstructivo().
import React from "react";
import { Document, Page, View, Text, Image, Svg, Rect, Circle, Line, Path, StyleSheet } from "@react-pdf/renderer";

const CREMA = "#faf6e7";
const NAVY = "#22244e";
const AZUL = "#336aea";
const BORDE = "#e5e7eb";
// Tintes de azul en hex sólido: react-pdf no entiende el alfa en "#rrggbbaa"
// (lo pintaba amarillo), así que van ya mezclados con blanco.
const AZUL_SUAVE = "#dfe8fc";
const AZUL_FONDO = "#e8eefb";

export interface TextosInstructivo {
  titulo: string;
  bajada: string;
  pasos: { titulo: string; texto: string }[];
  consejosTitulo: string;
  consejos: string[];
  pie: string;
}

export const TEXTOS_ES: TextosInstructivo = {
  titulo: "Cómo armar tu tablero",
  bajada: "Cuatro pasos y está listo para colgar.",
  pasos: [
    {
      titulo: "Imprimí",
      texto:
        "En hoja A4, idealmente cartulina de 300 g. El de rutinas va a doble faz: atrás quedan las fichas de «Listo».",
    },
    {
      titulo: "Plastificá",
      texto:
        "Pedí plastificado Prolam o similar en tu librería o imprenta. Así aguanta las manitos de todos los días.",
    },
    {
      titulo: "Recortá",
      texto: "Por la línea punteada del contorno, que ya trae las esquinas redondeadas.",
    },
    {
      titulo: "Pegá el velcro",
      texto: "Puntos de velcro adhesivo de 1 cm sobre los círculos marcados. ¡Y listo!",
    },
  ],
  consejosTitulo: "Para que funcione",
  consejos: [
    "Colgalo a la altura de los ojos de tu hijo, no a la tuya.",
    "La primera semana acompañalo cada vez. Después empieza a ir solo.",
    "Que lo marque él, no vos: ese gesto es lo que engancha.",
  ],
  pie: "minirutina.com",
};

export const TEXTOS_EN: TextosInstructivo = {
  titulo: "How to assemble your chart",
  bajada: "Four steps and it's ready to hang.",
  pasos: [
    {
      titulo: "Print",
      texto:
        "On A4 paper, ideally 300\u00a0g cardstock. The routine chart is double-sided: the «Done» cards go on the back.",
    },
    {
      titulo: "Laminate",
      texto:
        "Ask for Prolam or similar lamination at your stationery or print shop. That way it survives little hands every day.",
    },
    {
      titulo: "Cut out",
      texto: "Along the dotted outline, which already has rounded corners.",
    },
    {
      titulo: "Stick on the velcro",
      texto: "1\u00a0cm adhesive velcro dots on the marked circles. And that's it!",
    },
  ],
  consejosTitulo: "To make it work",
  consejos: [
    "Hang it at your child's eye level, not yours.",
    "The first week, go through it together every time. Then they start doing it on their own.",
    "Let them do the marking, not you: that's what gets them hooked.",
  ],
  pie: "minirutina.com",
};

export const TEXTOS_PT: TextosInstructivo = {
  titulo: "Como montar seu quadro",
  bajada: "Quatro passos e ele está pronto para pendurar.",
  pasos: [
    {
      titulo: "Imprima",
      texto:
        "Em folha A4, de preferência cartolina de 300\u00a0g. O de rotinas é frente e verso: atrás ficam as fichas de «Pronto».",
    },
    {
      titulo: "Plastifique",
      texto:
        "Peça plastificação Prolam ou similar na papelaria ou gráfica. Assim ele aguenta as mãozinhas de todos os dias.",
    },
    {
      titulo: "Recorte",
      texto: "Pela linha pontilhada do contorno, que já vem com os cantos arredondados.",
    },
    {
      titulo: "Cole o velcro",
      texto: "Pontos de velcro adesivo de 1\u00a0cm sobre os círculos marcados. E pronto!",
    },
  ],
  consejosTitulo: "Para funcionar",
  consejos: [
    "Pendure na altura dos olhos do seu filho, não dos seus.",
    "Na primeira semana, acompanhe todas as vezes. Depois ele começa a fazer sozinho.",
    "Deixe que ele marque, não você: é esse gesto que engaja.",
  ],
  pie: "minirutina.com",
};

// El Semanal se arma distinto: el tablero es A3 y las fichas van sueltas.
const SEMANA_ES: TextosInstructivo = {
  titulo: "Cómo armar tu Tablero Semanal",
  bajada: "Cuatro pasos y ya pueden armar la semana.",
  pasos: [
    {
      titulo: "Imprimí",
      texto:
        "En una imprenta: la página 1, en hoja A3. En casa: las páginas 2 y 3, en A4. En los dos casos sumá la página 4, con las fichas. Todo en cartulina y con la misma escala.",
    },
    {
      titulo: "Uní y plastificá",
      texto: "Si lo imprimiste en casa, cortá por la línea punteada y uní las dos hojas por detrás. Después plastificá el tablero y las fichas.",
    },
    { titulo: "Recortá las fichas", texto: "Por la línea gris de cada una. Recortá también la flecha HOY." },
    { titulo: "Pegá el velcro", texto: "Una parte en cada círculo del tablero y la otra detrás de cada ficha y de la flecha." },
  ],
  consejosTitulo: "Para que funcione",
  consejos: [
    "Armen la semana juntos el domingo: es un buen momento para hablar de lo que viene.",
    "Cada mañana, que mueva la flecha HOY al día que toca.",
    "Guardá las fichas que no usan en un sobre, cerca del tablero.",
  ],
  pie: "minirutina.com",
};

const SEMANA_EN: TextosInstructivo = {
  titulo: "How to assemble your Weekly Chart",
  bajada: "Four steps and you can set up the week.",
  pasos: [
    {
      titulo: "Print",
      texto:
        "At a print shop: page 1, on A3 or Tabloid. At home: pages 2 and 3, on A4 or Letter. Either way, add page 4 with the cards. Use cardstock and the same scale for every page.",
    },
    {
      titulo: "Join and laminate",
      texto: "If you printed at home, cut along the dotted line and join both sheets from behind. Then laminate the chart and the cards.",
    },
    { titulo: "Cut out the cards", texto: "Along the gray line of each one. Cut out the TODAY arrow too." },
    { titulo: "Stick on the velcro", texto: "One side on each circle of the chart, the other on the back of each card and the arrow." },
  ],
  consejosTitulo: "To make it work",
  consejos: [
    "Set up the week together on Sunday: it's a good moment to talk about what's coming.",
    "Every morning, let your child move the TODAY arrow to the right day.",
    "Keep the cards you aren't using in an envelope near the chart.",
  ],
  pie: "minirutina.com",
};

const SEMANA_PT: TextosInstructivo = {
  titulo: "Como montar seu Quadro Semanal",
  bajada: "Quatro passos e vocês já podem montar a semana.",
  pasos: [
    {
      titulo: "Imprima",
      texto:
        "Na gráfica: a página 1, em folha A3. Em casa: as páginas 2 e 3, em A4. Nos dois casos, inclua a página 4, com as fichas. Tudo em cartolina e com a mesma escala.",
    },
    {
      titulo: "Una e plastifique",
      texto: "Se você imprimiu em casa, corte na linha pontilhada e una as duas folhas por trás. Depois plastifique o quadro e as fichas.",
    },
    { titulo: "Recorte as fichas", texto: "Pela linha cinza de cada uma. Recorte também a seta HOJE." },
    { titulo: "Cole o velcro", texto: "Um lado em cada círculo do quadro e o outro atrás de cada ficha e da seta." },
  ],
  consejosTitulo: "Para funcionar",
  consejos: [
    "Montem a semana juntos no domingo: é um bom momento para conversar sobre o que vem.",
    "Toda manhã, deixe a criança mover a seta HOJE para o dia certo.",
    "Guarde as fichas que não estão em uso em um envelope, perto do quadro.",
  ],
  pie: "minirutina.com",
};

/** Textos del idioma de la compra; español si no es en ni pt. */
export function textosInstructivo(idioma?: string | null, producto?: string | null): TextosInstructivo {
  if (producto === "semana") return idioma === "en" ? SEMANA_EN : idioma === "pt" ? SEMANA_PT : SEMANA_ES;
  return idioma === "en" ? TEXTOS_EN : idioma === "pt" ? TEXTOS_PT : TEXTOS_ES;
}

/** Qué instructivos lleva un pedido: el del Semanal, el de los demás, o los dos. */
export function instructivosDe(items: { producto: string }[]): ("semana" | null)[] {
  const semana = items.some((i) => i.producto === "semana");
  const otros = items.some((i) => i.producto !== "semana");
  return [...(otros ? [null] : []), ...(semana ? ["semana" as const] : [])];
}

/** Nombre del archivo descargado/adjunto. */
export function archivoInstructivo(idioma?: string | null, producto?: string | null): string {
  if (producto === "semana") {
    return idioma === "en" ? "how-to-assemble-your-weekly-chart.pdf" : idioma === "pt" ? "como-montar-seu-quadro-semanal.pdf" : "como-armar-tu-tablero-semanal.pdf";
  }
  return idioma === "en"
    ? "how-to-assemble-your-chart.pdf"
    : idioma === "pt"
      ? "como-montar-seu-quadro.pdf"
      : "como-armar-tu-tablero.pdf";
}

const s = StyleSheet.create({
  page: {
    backgroundColor: CREMA,
    paddingHorizontal: 40,
    paddingTop: 36,
    paddingBottom: 32,
    fontFamily: "Nunito",
    color: NAVY,
  },
  logo: { width: 120, height: 30, objectFit: "contain", marginBottom: 22 },
  titulo: { fontFamily: "Figtree", fontWeight: 700, fontSize: 30, lineHeight: 1.1 },
  bajada: { fontSize: 13, color: NAVY, opacity: 0.7, marginTop: 6, marginBottom: 22 },
  grilla: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  paso: {
    width: "48.5%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: BORDE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  pasoCabeza: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  numero: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: AZUL,
    color: "#ffffff",
    fontFamily: "Figtree",
    fontWeight: 700,
    fontSize: 15,
    textAlign: "center",
    paddingTop: 6,
  },
  pasoTitulo: { fontFamily: "Figtree", fontWeight: 700, fontSize: 16, marginBottom: 4 },
  pasoTexto: { fontSize: 10.5, lineHeight: 1.45, opacity: 0.75 },
  consejos: {
    marginTop: 10,
    borderRadius: 12,
    backgroundColor: AZUL_FONDO,
    padding: 18,
  },
  consejosTitulo: {
    fontSize: 9,
    fontWeight: 800,
    color: AZUL,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  consejo: { flexDirection: "row", marginBottom: 6 },
  punto: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: AZUL, marginTop: 5, marginRight: 8 },
  consejoTexto: { fontSize: 11, lineHeight: 1.4, flex: 1 },
  pie: {
    position: "absolute",
    bottom: 22,
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 8,
    letterSpacing: 3,
    opacity: 0.35,
    textTransform: "uppercase",
  },
});

// ─── Pictogramas (trazo azul, 44×44) ─────────────────────────────────────────
// Dibujos de línea simples en vez de íconos de una librería: react-pdf no
// renderiza los componentes SVG de la web, y así no dependen de nada.
const T = { stroke: AZUL, strokeWidth: 2, fill: "none" } as const;

function Impresora() {
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      <Rect x={13} y={6} width={18} height={10} rx={1.5} {...T} />
      <Rect x={6} y={16} width={32} height={15} rx={3} {...T} />
      <Rect x={13} y={25} width={18} height={13} rx={1.5} fill="#ffffff" stroke={AZUL} strokeWidth={2} />
      <Line x1={17} y1={30} x2={27} y2={30} {...T} />
      <Line x1={17} y1={34} x2={24} y2={34} {...T} />
      <Circle cx={32} cy={21} r={1.5} fill={AZUL} />
    </Svg>
  );
}

function Plastificado() {
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      <Rect x={9} y={8} width={26} height={30} rx={3} fill={AZUL_SUAVE} stroke={AZUL} strokeWidth={2} />
      <Rect x={13} y={12} width={18} height={22} rx={1.5} {...T} />
      <Line x1={26} y1={15} x2={20} y2={23} stroke={AZUL} strokeWidth={1.5} />
      <Line x1={28} y1={19} x2={24} y2={25} stroke={AZUL} strokeWidth={1.5} />
    </Svg>
  );
}

function Tijera() {
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      <Circle cx={11} cy={31} r={5} {...T} />
      <Circle cx={11} cy={14} r={5} {...T} />
      <Line x1={15} y1={28} x2={36} y2={12} {...T} />
      <Line x1={15} y1={17} x2={36} y2={33} {...T} />
      <Path d="M 22 40 H 26 M 30 40 H 34 M 38 40 H 42" stroke={AZUL} strokeWidth={1.5} />
    </Svg>
  );
}

function Velcro() {
  return (
    <Svg width={44} height={44} viewBox="0 0 44 44">
      <Circle cx={22} cy={22} r={13} fill={AZUL_SUAVE} stroke={AZUL} strokeWidth={2} />
      <Circle cx={17} cy={18} r={1.6} fill={AZUL} />
      <Circle cx={24} cy={16} r={1.6} fill={AZUL} />
      <Circle cx={27} cy={23} r={1.6} fill={AZUL} />
      <Circle cx={20} cy={25} r={1.6} fill={AZUL} />
      <Circle cx={24} cy={29} r={1.6} fill={AZUL} />
      <Circle cx={15} cy={26} r={1.6} fill={AZUL} />
    </Svg>
  );
}

const PICTOGRAMAS = [Impresora, Plastificado, Tijera, Velcro];

export default function InstructivoPDF({
  textos = TEXTOS_ES,
  logoSrc,
}: {
  textos?: TextosInstructivo;
  logoSrc?: string | null;
}) {
  return (
    <Document title={textos.titulo} author="Minirutina">
      <Page size="A4" style={s.page}>
        {logoSrc ? <Image src={logoSrc} style={s.logo} /> : null}
        <Text style={s.titulo}>{textos.titulo}</Text>
        <Text style={s.bajada}>{textos.bajada}</Text>

        <View style={s.grilla}>
          {textos.pasos.map((p, i) => {
            const Pictograma = PICTOGRAMAS[i] ?? Impresora;
            return (
              <View key={p.titulo} style={s.paso} wrap={false}>
                <View style={s.pasoCabeza}>
                  <Text style={s.numero}>{i + 1}</Text>
                  <Pictograma />
                </View>
                <Text style={s.pasoTitulo}>{p.titulo}</Text>
                <Text style={s.pasoTexto}>{p.texto}</Text>
              </View>
            );
          })}
        </View>

        <View style={s.consejos} wrap={false}>
          <Text style={s.consejosTitulo}>{textos.consejosTitulo}</Text>
          {textos.consejos.map((c) => (
            <View key={c} style={s.consejo}>
              <View style={s.punto} />
              <Text style={s.consejoTexto}>{c}</Text>
            </View>
          ))}
        </View>

        <Text style={s.pie} fixed>{textos.pie}</Text>
      </Page>
    </Document>
  );
}
