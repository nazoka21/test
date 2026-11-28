"use client";
import Link from "next/link";
import { Home } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { SoundToggles } from "./SoundToggles";

export function TopBar({ back = true }: { back?: boolean }) {
  const p = useProgress();
  return (
    <header className="flex items-center justify-between gap-3 p-4">
      {back ? (
        <Link href="/" aria-label="Home" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow-[0_4px_0_0_#cbd5e1]">
          <Home className="h-7 w-7" />
        </Link>
      ) : (
        <span className="text-2xl font-black tracking-tight text-white drop-shadow">SpeakKids 🗣️</span>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <SoundToggles />
        <Link href="/stickers" className="flex min-h-[52px] items-center gap-1 rounded-2xl bg-white/90 px-4 text-xl font-black text-slate-700 shadow-[0_4px_0_0_#cbd5e1]">
          🎁 {p.stickers.length}
        </Link>
        <span className="flex min-h-[52px] items-center gap-1 rounded-2xl bg-white/90 px-4 text-xl font-black text-amber-600 shadow-[0_4px_0_0_#cbd5e1]">
          ⭐ {p.totalStars}
        </span>
      </div>
    </header>
  );
}
