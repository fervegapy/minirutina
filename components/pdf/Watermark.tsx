import { Text, View } from "@react-pdf/renderer";

/**
 * Marca de agua de la vista previa (protege la descarga antes del pago).
 * Cruza toda la hoja, también por encima de los dibujos, pero sin velo gris:
 * es el momento en que la persona ve su tablero y tiene que verse lindo.
 */
export default function Watermark({ texto }: { texto: string }) {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((fila) => (
        <View key={fila} style={{ position: "absolute", top: `${fila * 18}%`, left: "-15%", width: "130%" }}>
          <Text
            hyphenationCallback={(p) => [p]}
            style={{
              fontFamily: "Figtree", fontWeight: 700, fontSize: 46, letterSpacing: 5,
              color: "#22244e", opacity: 0.26, textAlign: "center",
              maxLines: 1, transform: "rotate(-16deg)",
            }}
          >
            {`${texto}   ${texto}   ${texto}`}
          </Text>
        </View>
      ))}
    </>
  );
}
