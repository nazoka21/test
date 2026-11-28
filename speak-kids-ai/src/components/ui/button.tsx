"use client";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/sfx";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-95 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300",
  {
    variants: {
      variant: {
        primary: "bg-sky-500 text-white shadow-[0_5px_0_0_#0369a1] hover:bg-sky-400",
        success: "bg-lime-500 text-white shadow-[0_5px_0_0_#4d7c0f] hover:bg-lime-400",
        warm: "bg-amber-400 text-amber-950 shadow-[0_5px_0_0_#b45309] hover:bg-amber-300",
        ghost: "bg-white/80 text-slate-700 shadow-[0_4px_0_0_#cbd5e1] hover:bg-white",
      },
      size: {
        md: "min-h-[52px] px-5 text-lg",
        lg: "min-h-[60px] px-7 text-xl",
        icon: "h-14 w-14 text-2xl",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, onPointerDown, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(buttonVariants({ variant, size }), className)}
    onPointerDown={(e) => { sfx.tap(); onPointerDown?.(e); }}
    {...props}
  />
));
Button.displayName = "Button";
