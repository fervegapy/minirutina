import Logo from "@/components/landing/Logo";
import CheckoutView from "@/components/checkout/CheckoutView";
import type { Locale } from "@/lib/i18n";

export default function Page({ params }: { params: { locale: Locale } }) {
  return <CheckoutView logo={<Logo priority />} idioma={params.locale} />;
}
