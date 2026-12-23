import Logo from "@/components/landing/Logo";
import CheckoutView from "@/components/checkout/CheckoutView";

// Versión en español. En inglés y portugués: app/[locale]/checkout.
export default function CheckoutPage() {
  return <CheckoutView logo={<Logo priority />} />;
}
