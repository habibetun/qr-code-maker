import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-[10.4px] border border-[#E3E5E7] bg-white px-3.5 py-2 text-sm text-[#191A1E] placeholder:text-[#55585F]/65 shadow-2xs transition-[color,box-shadow,border-color] outline-none focus-visible:border-[#FF458D] focus-visible:ring-[3px] focus-visible:ring-[#FF458D]/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
