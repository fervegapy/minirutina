import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircleQuestion } from "lucide-react";
import DatosEstructurados from "@/components/DatosEstructurados";
import Compartir from "@/components/blog/Compartir";
import Entrada from "@/components/blog/Entrada";
import MarcoBlog from "@/components/blog/MarcoBlog";
import PiezaBlog from "@/components/blog/Piezas";
import { articulos, fechaLarga, getArticulo, hreflangBlog, minutosDeLectura, rutaBlog, UI } from "@/lib/blog";
import { compartirBlog, SITIO } from "@/lib/compartir";
import { prefijo, type Locale } from "@/lib/i18n";
import { datosArticulo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import s from "@/components/customizer/wizard.module.css";

export function metaArticulo(locale: Locale, slug: string): Metadata {
  const a = getArticulo(locale, slug);
  if (!a) return {};
  return {
    title: { absolute: `${a.titulo} · Minirutina` },
    description: a.descripcion,
    alternates: { canonical: rutaBlog(locale, a.id), languages: hreflangBlog(a.id) },
    ...compartirBlog(locale, a.titulo, a.descripcion, a.id),
  };
}

const LINK = "underline underline-offset-4 decoration-[#22244e]/40 hover:decoration-[#22244e]";

/** Un artículo del blog, en los tres idiomas. */
export default function PaginaArticulo({ locale, slug }: { locale: Locale; slug: string }) {
  const a = getArticulo(locale, slug);
  if (!a) notFound();
  const t = UI[locale];
  // Los dos siguientes, dando la vuelta al final de la lista.
  const todos = articulos(locale);
  const i = todos.findIndex((o) => o.id === a.id);
  const siguientes = [1, 2].map((n) => todos[(i + n) % todos.length]!);

  return (
    <MarcoBlog locale={locale} id={a.id}>
      <DatosEstructurados datos={datosArticulo(a)} />
      <main className="max-w-5xl mx-auto px-5 md:px-6 pt-2 pb-20 md:pt-8 md:pb-28">
        <article>
          <header className="max-w-3xl">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Link href={rutaBlog(locale)} className={cn("inline-flex items-center h-10", LINK)}>Blog</Link>
              <span aria-hidden>/</span>
              {a.tema}
            </p>
            <h1 className={cn(s.titular, "mt-1 text-[2.3rem] md:text-[3.4rem]")}>{a.titulo}</h1>
            <p className="mt-5 text-sm text-[#22244e]/75">{t.por} Minirutina · {fechaLarga(a)} · {minutosDeLectura(a)} {t.lectura}</p>
          </header>

          <Image
            src={`/blog/${a.id}.webp`}
            alt={a.portadaAlt}
            width={1600}
            height={900}
            priority
            sizes="(min-width: 1024px) 976px, 100vw"
            className="mt-7 md:mt-10 w-full aspect-video md:aspect-[2/1] object-cover rounded-xl"
          />

          <div className="mt-8 md:mt-14 lg:grid lg:grid-cols-[13rem_minmax(0,42rem)] lg:justify-between lg:gap-12">
            <nav aria-label={t.indice} className="hidden lg:block">
              <div className="sticky top-24">
                <p className="font-semibold">{t.indice}</p>
                <ul className="mt-2 text-[0.9375rem] leading-snug">
                  {a.secciones.map((x, n) => (
                    <li key={x.titulo}><a href={`#s${n + 1}`} className="flex min-h-10 items-center py-1.5 underline-offset-4 hover:underline">{x.titulo}</a></li>
                  ))}
                </ul>
              </div>
            </nav>

            <div>
              <div className="text-[1.0625rem] md:text-lg leading-[1.75]">
                {/* La respuesta primero: es lo que busca quien llega, y lo que citan Google y las IA. */}
                <div className="rounded-xl p-5 md:p-7" style={{ backgroundColor: a.color }}>
                  <p className="flex items-center gap-2 text-base font-semibold"><MessageCircleQuestion className="size-5" aria-hidden />{t.enCorto}</p>
                  <p className="mt-2 text-lg md:text-xl leading-relaxed md:leading-relaxed text-pretty">{a.respuesta}</p>
                </div>
                {a.secciones.map((x, n) => (
                  <section key={x.titulo} id={`s${n + 1}`} className="mt-12 md:mt-14 scroll-mt-24">
                    <h2 className="text-[1.6rem] md:text-[1.9rem] font-medium leading-tight md:leading-tight tracking-tight text-balance">{x.titulo}</h2>
                    <div className="mt-5 space-y-5">{x.piezas.map((p, k) => <PiezaBlog key={k} p={p} color={a.color} />)}</div>
                  </section>
                ))}
                <p className="mt-10 text-pretty">
                  {a.cierre.texto} <Link href={`${prefijo(locale)}/productos/${a.cierre.producto}`} className={LINK}>{a.cierre.enlace}</Link>.
                </p>
              </div>

              <div className="mt-10"><Compartir url={`${SITIO}${rutaBlog(locale, a.id)}`} titulo={a.titulo} t={{ compartir: t.compartir, copiar: t.copiar, copiado: t.copiado }} /></div>

              <footer className="mt-10 pt-8 border-t border-[#22244e]/15 text-sm leading-relaxed">
                {a.fuentes.length > 0 && (
                  <>
                    <h2 className="text-base font-medium">{t.fuentes}</h2>
                    <ul className="mt-2 mb-5 space-y-2">
                      {a.fuentes.map((f) => (
                        <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer" className={LINK}>{f.nombre}</a></li>
                      ))}
                    </ul>
                  </>
                )}
                <p>{t.aviso}</p>
                <p className="mt-2">{t.foto}: <a href={a.foto.url} target="_blank" rel="noopener noreferrer" className={LINK}>{a.foto.autor}, Unsplash</a></p>
              </footer>
            </div>
          </div>
        </article>

        <section className="mt-16 md:mt-24">
          <h2 className="text-2xl md:text-3xl font-medium tracking-tight">{t.seguir}</h2>
          <ul className="mt-6 grid gap-10 sm:grid-cols-2 sm:gap-8">
            {siguientes.map((o) => <li key={o.slug}><Entrada a={o} nivel="h3" /></li>)}
          </ul>
        </section>
      </main>
    </MarcoBlog>
  );
}
