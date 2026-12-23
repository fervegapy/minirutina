import Logo from "@/components/landing/Logo";
import RecompensasWizard from "@/components/customizer/RecompensasWizard";
import type { Locale } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  return <RecompensasWizard logo={<Logo priority />} idioma={(await params).locale} />;
}
