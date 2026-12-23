// Datos para buscadores y asistentes de IA (schema.org). No se ve en pantalla.
export default function DatosEstructurados({ datos }: { datos: object | null }) {
  if (!datos) return null;
  // "<" escapado: un texto con "</script>" no puede cerrar la etiqueta.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
