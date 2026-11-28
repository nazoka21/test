"use client";
import { motion } from "framer-motion";
import { Mic, Square } from "lucide-react";
import { useAudioLevel } from "@/lib/useAudioLevel";
import { sfx } from "@/lib/sfx";
import { cn } from "@/lib/utils";

export function MicButton({ listening, onClick, disabled }: { listening: boolean; onClick: () => void; disabled?: boolean }) {
  const levels = useAudioLevel(listening);
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        onClick={() => { if (listening) sfx.micOff(); else sfx.micOn(); onClick(); }}
        disabled={disabled}
        whileTap={{ scale: 0.9 }}
        animate={listening ? { boxShadow: ["0 0 0 0 rgba(239,68,68,.6)", "0 0 0 22px rgba(239,68,68,0)"] } : {}}
        transition={listening ? { repeat: Infinity, duration: 1.2 } : {}}
        className={cn(
          "flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl transition disabled:opacity-40",
          listening ? "bg-red-500" : "bg-sky-500 hover:bg-sky-400",
        )}
        aria-label={listening ? "Stop" : "Speak"}
      >
        {listening ? <Square className="h-10 w-10" fill="currentColor" /> : <Mic className="h-12 w-12" />}
      </motion.button>
      <div className="flex h-10 items-end gap-1.5" aria-hidden>
        {levels.map((l, i) => (
          <motion.span
            key={i}
            animate={{ height: `${Math.round(l * 40)}px` }}
            transition={{ duration: 0.08 }}
            className={cn("w-2.5 rounded-full", listening ? "bg-red-400" : "bg-white/60")}
          />
        ))}
      </div>
    </div>
  );
}
