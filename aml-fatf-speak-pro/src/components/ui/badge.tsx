import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva("inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "bg-navy-100 text-navy-700",
      rec: "bg-navy-800 font-mono text-white",
      success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      danger: "bg-red-50 text-red-700 ring-1 ring-red-200",
      outline: "text-slate-600 ring-1 ring-slate-300",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ variant }), className)} {...p} />;
}
