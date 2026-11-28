"use client";
import { motion } from "framer-motion";
import { TopBar } from "@/components/TopBar";
import { WORLDS } from "@/data/worlds";
import { SOUNDS } from "@/data/sounds";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

const ALL = [...WORLDS.map((w) => ({ ...w.sticker, from: w.emoji })), ...SOUNDS.map((s) => ({ ...s.sticker, from: "🧪" }))];

export default function StickersPage() {
  const p = useProgress();
  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-300 to-orange-400">
      <div className="mx-auto max-w-3xl pb-10">
        <TopBar />
        <h1 className="text-center text-4xl font-black text-white drop-shadow">🎁 My Stickers</h1>
        <p className="mt-1 text-center text-2xl font-black text-white/90">{p.stickers.length} / {ALL.length}</p>
        <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-4">
          {ALL.map((s, i) => {
            const got = p.stickers.includes(s.id);
            return (
              <motion.div
                key={s.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={cn("flex aspect-square flex-col items-center justify-center rounded-3xl p-3 shadow-lg", got ? "bg-white" : "bg-white/30")}
              >
                <span className={cn("text-6xl", !got && "opacity-30 grayscale")}>{got ? s.emoji : "❔"}</span>
                <span className="mt-2 text-center text-base font-extrabold text-slate-700">{got ? s.name : s.from}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
