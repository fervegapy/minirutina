import { notFound } from "next/navigation";
import { SEMANA_VISIBLE } from "@/lib/productos";
import Logo from "@/components/landing/Logo";
import SemanaWizard from "@/components/customizer/SemanaWizard";

// En español. /en y /pt están en app/[locale]/personalizar/semana.
export default function Page() {
  if (!SEMANA_VISIBLE) notFound();
  return <SemanaWizard logo={<Logo priority />} />;
}
