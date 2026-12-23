import ConfirmacionPage from "@/app/confirmacion/ConfirmacionPage";
import type { Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ pedido_id?: string; pagado?: string }>;
}) {
  return <ConfirmacionPage searchParams={searchParams} idioma={(await params).locale} />;
}
