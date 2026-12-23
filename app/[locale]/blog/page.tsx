import PaginaBlog, { metaBlog } from "@/components/blog/PaginaBlog";
import type { Locale } from "@/lib/i18n";

// /en/blog y /pt/blog. El español está en app/blog.
type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => metaBlog((await params).locale as Locale);

export default async function Page({ params }: Props) {
  return <PaginaBlog locale={(await params).locale as Locale} />;
}
