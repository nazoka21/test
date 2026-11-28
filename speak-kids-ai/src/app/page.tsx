"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { TopBar } from "@/components/TopBar";
import { Stars } from "@/components/Stars";
import { WORLDS, maxScenes } from "@/data/worlds";
import { streak, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/sfx";

export default function HomePage() {
  const p = useProgress();
  return (
    <main className="mx-auto min-h-screen max-w-5xl bg-gradient-to-b from-sky-400 to-sky-300 pb-10">
      <TopBar back={false} />
      <h1 className="px-4 text-center text-4xl font-black text-white drop-shadow sm:text-5xl">Choose your quest!</h1>
      <div className="mt-3 flex flex-wrap justify-center gap-2 px-4 text-lg font-black">
        <span className="rounded-full bg-white/90 px-4 py-1.5 text-orange-600 shadow">🔥 {streak(p.lessonDays)} day{streak(p.lessonDays) === 1 ? "" : "s"}</span>
        <span className="rounded-full bg-white/90 px-4 py-1.5 text-sky-700 shadow">🧩 {p.chunks.length} phrases</span>
        <span className="rounded-full bg-white/90 px-4 py-1.5 text-slate-600 shadow">⏱️ 5 min a day</span>
      </div>
      <div className="grid gap-5 p-4 sm:grid-cols-3">
        {WORLDS.map((w, i) => {
          const best = p.worldBest[w.id] ?? 0;
          const trophy = best ? Math.max(1, Math.round((best / (maxScenes(w) * 5)) * 3)) : 0;
          const unlocked = p.stickers.includes(w.sticker.id);
          return (
            <motion.div key={w.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}>
              <Link
                href={`/world/${w.id}`}
                onClick={() => sfx.whoosh()}
                className={cn("flex h-full flex-col items-center gap-3 rounded-[2rem] bg-gradient-to-br p-6 text-white shadow-xl transition hover:-translate-y-1", w.theme.from, w.theme.to)}
              >
                <span className="text-7xl">{w.emoji}</span>
                <span className="text-center text-2xl font-black">{w.title}</span>
                <span className="text-5xl">{w.character.emoji}</span>
                <Stars value={trophy} max={3} animate={false} />
                <span className={cn("rounded-full px-3 py-1 text-lg font-bold", unlocked ? "bg-white/90 text-slate-700" : "bg-black/20")}>
                  {unlocked ? `${w.sticker.emoji} got it!` : "🎁 ?"}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
      <div className="px-4">
        <Link href="/sound-lab" onClick={() => sfx.whoosh()} className="flex items-center justify-center gap-4 rounded-[2rem] bg-gradient-to-r from-pink-500 to-fuchsia-600 p-6 text-white shadow-xl transition hover:-translate-y-1">
          <span className="text-6xl">🧪</span>
          <span className="text-3xl font-black">Sound Lab</span>
          <span className="text-4xl">👅🎵</span>
        </Link>
      </div>
    </main>
  );
}
