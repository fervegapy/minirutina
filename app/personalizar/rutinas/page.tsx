import Logo from "@/components/landing/Logo";
import RutinasWizard from "@/components/customizer/RutinasWizard";

// Versión en español. En inglés y portugués: app/[locale]/personalizar/rutinas.
export default function Page() {
  return <RutinasWizard logo={<Logo priority />} />;
}
