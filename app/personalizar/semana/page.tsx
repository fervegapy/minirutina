import { notFound } from "next/navigation";
import { SEMANA_VISIBLE } from "@/lib/productos";
import Logo from "@/components/landing/Logo";
import SemanaWizard from "@/components/customizer/SemanaWizard";

// Solo en español por ahora: el Tablero Semanal todavía no tiene /en ni /pt.
export default function Page() {
  if (!SEMANA_VISIBLE) notFound();
  return <SemanaWizard logo={<Logo priority />} />;
}
