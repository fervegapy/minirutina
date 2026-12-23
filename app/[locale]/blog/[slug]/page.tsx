import PaginaArticulo, { metaArticulo } from "@/components/blog/PaginaArticulo";
import { articulos } from "@/lib/blog";
import type { Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = ({ params }: { params: { locale: string } }) => articulos(params.locale as Locale).map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: Props) => {
  const { locale, slug } = await params;
  return metaArticulo(locale as Locale, slug);
};

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  return <PaginaArticulo locale={locale as Locale} slug={slug} />;
}
