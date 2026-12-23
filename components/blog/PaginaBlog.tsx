import type { Metadata } from "next";
import Entrada from "@/components/blog/Entrada";
import MarcoBlog from "@/components/blog/MarcoBlog";
import { articulos, hreflangBlog, rutaBlog, UI } from "@/lib/blog";
import { compartirBlog } from "@/lib/compartir";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";

/** La portada del blog, en los tres idiomas. */
export function metaBlog(locale: Locale): Metadata {
  const { tituloSeo, bajada } = UI[locale];
  return {
    title: { absolute: `${tituloSeo} · Minirutina` },
    description: bajada,
    alternates: { canonical: rutaBlog(locale), languages: hreflangBlog() },
    ...compartirBlog(locale, tituloSeo, bajada),
  };
}

export default function PaginaBlog({ locale }: { locale: Locale }) {
  const [primero, ...resto] = articulos(locale);
  return (
    <MarcoBlog locale={locale}>
      <main className="max-w-5xl mx-auto px-5 md:px-6 pt-6 pb-20 md:pt-12 md:pb-28">
        <h1 className={cn(s.titular, "text-[2.5rem] md:text-6xl")}>Blog</h1>
        <p className="mt-3 text-base md:text-lg leading-relaxed text-pretty">{UI[locale].bajada}</p>
        <div className="mt-8 md:mt-12"><Entrada a={primero!} destacada /></div>
        <ul className="mt-12 pt-12 md:mt-16 md:pt-16 border-t border-[#22244e]/15 grid gap-12 sm:grid-cols-2 sm:gap-x-8 md:gap-y-16">
          {resto.map((a) => <li key={a.slug}><Entrada a={a} /></li>)}
        </ul>
      </main>
    </MarcoBlog>
  );
}
