import React from "react";
import { Path, Svg, Text, View } from "@react-pdf/renderer";

const pt = (mm: number) => mm * 2.83465;

/** Firma de Minirutina: el ícono y el nombre, chicos y de un solo color. Vectorial. */
export default function Marca({ color, alto = 3.2 }: {
  /** Ya mezclado con el fondo: react-pdf no aplica la opacidad del View al Svg. */
  color: string;
  /** Alto del ícono en mm. */
  alto?: number;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Svg viewBox="0 0 24 24" style={{ width: pt(alto), height: pt(alto) }}>
        <Path
          d="M3.5 12 A8.5 8.5 0 1 1 8.2 19.6 L3.6 15.4 M3.6 21 V15.4 H9.4"
          stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none"
        />
      </Svg>
      <Text style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: pt(alto) * 0.82, color, marginLeft: pt(alto) * 0.32 }}>
          mini rutina
      </Text>
    </View>
  );
}
