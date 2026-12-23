import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Campo con su etiqueta siempre visible (el placeholder solo desaparece al escribir). */
export default function Campo({ etiqueta, className, ...props }: { etiqueta: string } & React.ComponentProps<"input">) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="block mb-1 px-1 text-sm font-semibold">{etiqueta}</span>
      <Input {...props} className="h-13 px-4 rounded-2xl border-2 border-[#22244e]/15 bg-[#faf6e7] dark:bg-[#faf6e7] text-[#22244e] text-base md:text-base focus-visible:ring-[#22244e]" />
    </label>
  );
}
