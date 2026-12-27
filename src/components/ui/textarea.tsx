import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-24 w-full rounded-[10.4px] border border-[#E3E5E7] bg-white px-3.5 py-2.5 text-sm text-[#191A1E] placeholder:text-[#55585F]/65 shadow-2xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-[#FF458D] focus-visible:ring-[3px] focus-visible:ring-[#FF458D]/15 disabled:cursor-not-allowed disabled:opacity-50 resize-none",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
