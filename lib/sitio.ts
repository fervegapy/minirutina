// Dirección del sitio para enlaces de emails, vueltas del pago y avisos de
// dLocal. Nunca sale del encabezado Origin: lo escribe quien llama y podría
// apuntar los botones de un email nuestro a otro sitio.
export const SITIO = process.env.NODE_ENV === "development"
  ? `http://localhost:${process.env.PORT ?? 3000}`
  : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.minirutina.com").replace(/\/$/, "");
