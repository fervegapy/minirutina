import type { Metadata, Viewport } from "next";
import { Rubik, Inter } from "next/font/google";
import "./globals.css";
import { getSiteConfig } from "@/lib/site-config";
import { compartirInicio, SITIO } from "@/lib/compartir";
import PostHogProvider from "@/components/PostHogProvider";
import MetaPixel from "@/components/meta/MetaPixel";
import AtribucionScript from "@/components/AtribucionScript";

// Ojo: no poner `dynamic = "force-dynamic"` acá. Puesto en el layout raíz
// aplica a TODAS las rutas, así que ninguna página se podía servir desde el
// CDN y cada visita esperaba a que un servidor armara el HTML. Lo que se
// quería proteger —que los cambios de logo/título del admin salgan sin
// redeploy— ya lo cubre getSiteConfig(), que se cachea bajo un tag que las
// acciones de /admin/branding invalidan al guardar.
// Las rutas que sí necesitan render por request (pedido puntual, sesión de
// admin) lo declaran ellas mismas.

// Inter = body / subtítulos. Rubik = títulos (h1–h6).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  variable: "--font-rubik",
  weight: ["400", "500", "700"],
  display: "swap",
});

// Pulls site name / description / OG image from site_config so
// admin edits surface in the browser tab + social previews without a redeploy.
export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  const title = `${cfg.site_name} — Tableros personalizados para niños`;
  return {
    metadataBase: new URL(SITIO),
    title:       { default: title, template: `%s · ${cfg.site_name}` },
    description: cfg.site_description,
    // Íconos: app/favicon.ico, icon.svg y apple-icon.png (elegidos el
    // 2026-12-23). El favicon subido en /admin/branding ya no se usa.
    ...compartirInicio("es-py", cfg.og_image_url),
  };
}

export async function generateViewport(): Promise<Viewport> {
  const cfg = await getSiteConfig();
  return { themeColor: cfg.theme_color };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: /en y /pt corrigen `lang` en el cliente antes
    // de hidratar (ver app/v/[variante]/page.tsx), y React avisaría del cambio.
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${rubik.variable}`}>
      <body className="antialiased">
        <AtribucionScript />
        <MetaPixel />
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
