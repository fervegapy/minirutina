import Logo from "@/components/landing/Logo";
import CheckoutView from "@/components/checkout/CheckoutView";
import type { Locale } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  return <CheckoutView logo={<Logo priority />} idioma={(await params).locale} />;
}
