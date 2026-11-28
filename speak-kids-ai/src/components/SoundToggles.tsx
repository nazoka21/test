"use client";
import { Music, Volume2, VolumeX } from "lucide-react";
import { toggleMusic, toggleSfx, useSoundSettings, sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

/** Two big toggles: background music and sound effects. Icons only (Zero-Russian policy). */
export function SoundToggles() {
  const s = useSoundSettings();
  const base = "relative flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-white/90 text-slate-700 shadow-[0_4px_0_0_#cbd5e1] transition active:scale-95";
  return (
    <>
      <button type="button" aria-label={s.music ? "Music off" : "Music on"} aria-pressed={s.music} onClick={toggleMusic} className={cn(base, !s.music && "opacity-50")}>
        <Music className="h-6 w-6" />
        {!s.music && <span className="absolute h-8 w-0.5 rotate-45 rounded bg-red-500" />}
      </button>
      <button type="button" aria-label={s.sfx ? "Sounds off" : "Sounds on"} aria-pressed={s.sfx} onClick={() => { toggleSfx(); sfx.pop(); }} className={cn(base, !s.sfx && "opacity-50")}>
        {s.sfx ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
      </button>
    </>
  );
}
