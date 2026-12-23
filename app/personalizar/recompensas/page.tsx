import Logo from "@/components/landing/Logo";
import RecompensasWizard from "@/components/customizer/RecompensasWizard";

// Versión en español. En inglés y portugués: app/[locale]/personalizar/recompensas.
export default function Page() {
  return <RecompensasWizard logo={<Logo priority />} />;
}
