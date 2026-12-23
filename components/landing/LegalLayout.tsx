import SiteHeader from "@/components/landing/SiteHeader";
import Footer from "@/components/landing/Footer";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";

/**
 * Shared shell for the static legal / informational pages
 * (/terminos, /envios-y-devoluciones, /contacto). Keeps the same
 * Header / Footer chrome as the rest of the site and applies a single
 * column of readable width with sensible typography defaults.
 */
export default function LegalLayout({
  title,
  subtitle,
  children,
}: {
  title:     string;
  subtitle?: string;
  children:  React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#faf6e7]">
      <SiteHeader />
      <main className="px-5 md:px-6 pt-8 pb-16 md:py-20">
        <div className="max-w-2xl mx-auto">
          <header className="mb-10">
            <h1 className={cn(s.titular, "text-[2.5rem] md:text-6xl text-[#22244e] mb-4")}>
              {title}
            </h1>
            {subtitle && (
              <p className="text-[#22244e] text-base md:text-lg leading-relaxed text-pretty">
                {subtitle}
              </p>
            )}
          </header>
          <div
            className="
              text-[#22244e]/90 leading-relaxed text-base space-y-5
              [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-[#22244e]
              [&_h2]:mt-10 [&_h2]:mb-3
              [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-[#22244e]
              [&_h3]:mt-6 [&_h3]:mb-2
              [&_p]:leading-relaxed
              [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5
              [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5
              [&_a]:text-[#336aea] [&_a]:underline [&_a]:underline-offset-2
              [&_strong]:text-[#22244e]
            "
          >
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
