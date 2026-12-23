import Logo from "@/components/landing/Logo";
import RutinasWizard from "@/components/customizer/RutinasWizard";
import type { Locale } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  return <RutinasWizard logo={<Logo priority />} idioma={(await params).locale} />;
}
