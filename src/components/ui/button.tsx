import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10.4px] text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/30 focus-visible:ring-[3px] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#FF458D] text-white shadow-sm hover:bg-[#FF458D]/85",
        destructive:
          "bg-[#CB001F] text-white shadow-xs hover:bg-[#CB001F]/90",
        outline:
          "border border-[#E3E5E7] bg-white text-[#313337] shadow-2xs hover:bg-[#F4F5F6] hover:text-[#191A1E]",
        secondary:
          "bg-[#F3F3F5] text-[#313337] hover:bg-[#E9EAEE]",
        ghost: "text-[#55585F] hover:bg-[#F4F5F6] hover:text-[#191A1E]",
        link: "text-[#FF458D] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-[10.4px] gap-1.5 px-3 text-xs",
        lg: "h-11 rounded-[10.4px] px-6",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
