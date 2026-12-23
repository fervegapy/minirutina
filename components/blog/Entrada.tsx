import Image from "next/image";
import Link from "next/link";
import { fechaLarga, minutosDeLectura, rutaBlog, UI, type Articulo } from "@/lib/blog";
import { cn } from "@/lib/utils";

/** Un artículo en una lista del blog. `destacada`: el primero, a todo el ancho. */
export default function Entrada({ a, destacada = false, nivel: Titulo = "h2" }: { a: Articulo; destacada?: boolean; nivel?: "h2" | "h3" }) {
  return (
    <Link
      href={rutaBlog(a.locale, a.id)}
      className={cn(
        "group block rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#22244e]",
        destacada && "md:grid md:grid-cols-[1.35fr_1fr] md:items-center md:gap-10",
      )}
    >
      <Image
        src={`/blog/${a.id}.webp`}
        alt=""
        width={1600}
        height={900}
        priority={destacada && Titulo === "h2"}
        sizes={destacada ? "(min-width: 768px) 560px, 100vw" : "(min-width: 640px) 480px, 100vw"}
        className="w-full aspect-video object-cover rounded-xl"
      />
      <div className={cn("mt-4", destacada && "md:mt-0")}>
        <p className="text-sm font-medium">{a.tema}</p>
        <Titulo className={cn("mt-1.5 font-medium tracking-tight text-balance group-hover:underline underline-offset-4 decoration-2", destacada ? "text-[1.7rem] md:text-4xl" : "text-[1.4rem] md:text-2xl", "leading-[1.2] md:leading-[1.15]")}>
          {a.titulo}
        </Titulo>
        <p className="mt-2 text-base leading-relaxed text-pretty">{a.descripcion}</p>
        <p className="mt-3 text-sm text-[#22244e]/75">{fechaLarga(a)} · {minutosDeLectura(a)} {UI[a.locale].lectura}</p>
      </div>
    </Link>
  );
}
