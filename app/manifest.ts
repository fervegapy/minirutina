import type { MetadataRoute } from "next";

// Nombre e ícono al agregar el sitio a la pantalla de inicio del celular.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Minirutina",
    short_name: "Minirutina",
    start_url: "/",
    display: "browser",
    background_color: "#faf6e7",
    theme_color: "#336aea",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
