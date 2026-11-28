import { cn } from "@/lib/utils";

export function Progress({ value, className, tone = "navy" }: { value: number; className?: string; tone?: "navy" | "auto" }) {
  const v = Math.max(0, Math.min(100, value));
  const color = tone === "auto" ? (v >= 75 ? "bg-emerald-600" : v >= 50 ? "bg-amber-500" : "bg-red-500") : "bg-navy-600";
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-200", className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${v}%` }} />
    </div>
  );
}
