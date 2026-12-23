import React from "react";
import { Text, View } from "@react-pdf/renderer";

/**
 * Marca de agua de la vista previa. Dos tramas cruzadas, una oscura y una clara,
 * que pasan por encima de todo: no queda ningún dibujo ni texto libre.
 *
 * Ninguna marca de agua es a prueba de una IA. Lo que de verdad protege el
 * archivo es que la vista previa lleva los dibujos en baja resolución y con la
 * trama grabada adentro (ver degradar() en lib/pdf/vistaPrevia.ts).
 */
export default function Watermark({ texto }: { texto: string }) {
  const renglon = `${texto} · mini rutina · `.repeat(5);
  const trama = (color: string, opacity: number, giro: number, filas: number, tamano: number, corrimiento: number) =>
    Array.from({ length: filas }, (_, i) => (
      <View key={`${giro}-${i}`} style={{ position: "absolute", top: `${corrimiento + (i * 112) / filas - 6}%`, left: "-45%", width: "190%" }}>
        <Text
          hyphenationCallback={(p) => [p]}
          style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: tamano, letterSpacing: 2, color, opacity, textAlign: "center", maxLines: 1, transform: `rotate(${giro}deg)` }}
        >
          {renglon}
        </Text>
      </View>
    ));
  return (
    <>
      {trama("#22244e", 0.27, -18, 11, 25, 0)}
      {trama("#ffffff", 0.5, 14, 9, 21, 5)}
    </>
  );
}
