import PaginaBlog, { metaBlog } from "@/components/blog/PaginaBlog";

export const metadata = metaBlog("es");

export default function Page() {
  return <PaginaBlog locale="es" />;
}
