import PaginaArticulo, { metaArticulo } from "@/components/blog/PaginaArticulo";
import { articulos } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => articulos("es").map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: Props) => metaArticulo("es", (await params).slug);

export default async function Page({ params }: Props) {
  return <PaginaArticulo locale="es" slug={(await params).slug} />;
}
