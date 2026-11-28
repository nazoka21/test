import { Progress } from "./ui/progress";

export function ScoreTile({ label, value, hint, suffix = "" }: { label: string; value: number | string; hint?: string; suffix?: string }) {
  const numeric = typeof value === "number";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}{suffix}</div>
      {numeric && suffix === "%" && <Progress value={value as number} tone="auto" className="mt-2" />}
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}
