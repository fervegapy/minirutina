import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "w-full min-h-28 rounded-2xl border border-[#22244e]/20 bg-white px-4 py-3 text-base text-[#22244e] outline-none placeholder:text-[#22244e]/55 focus-visible:border-[#336aea] focus-visible:ring-3 focus-visible:ring-[#336aea]/30 disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
