import type { WordScore } from "@/lib/scoring";
import { cn } from "@/lib/utils";

/** Green = clear, orange = say again, red-ish dashed = not heard. */
export function WordFeedback({ words }: { words: WordScore[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {words.map((w, i) => (
        <span
          key={i}
          className={cn(
            "rounded-xl px-3 py-1.5 text-2xl font-extrabold",
            w.status === "good" && "bg-lime-100 text-lime-700",
            w.status === "close" && "bg-amber-100 text-amber-700",
            w.status === "missed" && "border-2 border-dashed border-orange-400 bg-orange-50 text-orange-600",
          )}
        >
          {w.word}
        </span>
      ))}
    </div>
  );
}
