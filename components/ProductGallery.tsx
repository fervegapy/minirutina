"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductGalleryProps {
  /** Image URLs in display order. */
  images: string[];
  /** Alt text base — index appended automatically. */
  alt: string;
}

/**
 * Light-weight image carousel for product detail pages. No external deps —
 * just useState + arrow buttons + thumbnail strip. Keyboard arrows work
 * when the gallery is focused.
 */
export default function ProductGallery({
  images,
  alt,
}: ProductGalleryProps) {
  const [current, setCurrent] = useState(0);
  const count = images.length;

  const go = useCallback(
    (delta: number) => {
      setCurrent((c) => (c + delta + count) % count);
    },
    [count],
  );

  // Arrow-key navigation when the gallery is the focused region.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (count === 0) return null;

  return (
    <div className="w-full">
      {/* Main image */}
      <div className="relative rounded-[2.25rem] overflow-hidden aspect-square bg-white">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${alt} — imagen ${i + 1}`}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            priority={i === 0}
            className={`object-cover transition-opacity duration-300 ${
              i === current ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />
        ))}

        {count > 1 && (
          <div className="absolute bottom-3 right-3 flex gap-2">
            {([[-1, "Imagen anterior", ChevronLeft], [1, "Imagen siguiente", ChevronRight]] as const).map(([delta, rotulo, Icono]) => (
              <Button key={delta} type="button" variant="ghost" size="icon" onClick={() => go(delta)} aria-label={rotulo} className="size-11 rounded-full bg-white hover:bg-[#faf6e7] dark:hover:bg-[#faf6e7] text-[#22244e]">
                <Icono className="size-5" />
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {count > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-3">
          {images.map((src, i) => (
            <Button
              key={src}
              type="button"
              variant="ghost"
              onClick={() => setCurrent(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-pressed={i === current}
              className={cn("relative w-full h-auto p-0 aspect-square rounded-2xl overflow-hidden border-4", i === current ? "border-[#22244e]" : "border-transparent")}
            >
              <Image
                src={src}
                alt={`${alt} — miniatura ${i + 1}`}
                fill
                sizes="(min-width: 768px) 15vw, 30vw"
                className="object-cover"
              />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
