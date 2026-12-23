import { notFound } from "next/navigation";
import { SEMANA_VISIBLE } from "@/lib/productos";
import Logo from "@/components/landing/Logo";
import SemanaWizard from "@/components/customizer/SemanaWizard";
import type { Locale } from "@/lib/i18n";

export default function Page({ params }: { params: { locale: Locale } }) {
  if (!SEMANA_VISIBLE) notFound();
  return <SemanaWizard logo={<Logo priority />} idioma={params.locale} />;
}
