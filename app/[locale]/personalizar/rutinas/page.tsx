import Logo from "@/components/landing/Logo";
import RutinasWizard from "@/components/customizer/RutinasWizard";
import type { Locale } from "@/lib/i18n";

export default function Page({ params }: { params: { locale: Locale } }) {
  return <RutinasWizard logo={<Logo priority />} idioma={params.locale} />;
}
