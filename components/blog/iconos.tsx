import {
  Backpack, Bath, Bike, BookOpen, Cake, Clapperboard, EggFried, Heart, House, Moon, Music, Palette, School, Shirt,
  Sunrise, Tent, Toilet, Trees, Users, Utensils, Volleyball, type LucideIcon,
} from "lucide-react";
import type { Icono } from "@/lib/blog";

// Lucide no tiene cepillo de dientes.
function Cepillo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="2" y="13" width="20" height="5" rx="2.5" /><path d="M11 13V6h9v7M14 6v7M17 6v7" />
    </svg>
  );
}

const ICONOS: Record<Icono, LucideIcon | typeof Cepillo> = {
  amanecer: Sunrise, bano: Toilet, banera: Bath, ropa: Shirt, desayuno: EggFried, dientes: Cepillo, mochila: Backpack,
  libro: BookOpen, luna: Moon, abrazo: Heart, cole: School, musica: Music, pintura: Palette, plaza: Trees, casa: House,
  abuelos: Users, bici: Bike, pelota: Volleyball, cena: Utensils, carpa: Tent, peli: Clapperboard, cumple: Cake,
};

export default function IconoBlog({ id, className }: { id: Icono; className?: string }) {
  const I = ICONOS[id];
  return <I className={className} aria-hidden />;
}
