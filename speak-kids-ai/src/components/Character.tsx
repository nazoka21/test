"use client";
import { motion } from "framer-motion";

export type CharacterMood = "idle" | "talking" | "listening" | "happy" | "thinking";

export function Character({ emoji, name, mood }: { emoji: string; name: string; mood: CharacterMood }) {
  const anim = {
    idle: { y: [0, -6, 0], rotate: 0, scale: 1, transition: { repeat: Infinity, duration: 2.4 } },
    talking: { scale: [1, 1.08, 1], rotate: [0, -3, 3, 0], transition: { repeat: Infinity, duration: 0.5 } },
    listening: { rotate: [0, 8, 8, 0], scale: 1, transition: { repeat: Infinity, duration: 1.8 } },
    happy: { y: [0, -24, 0], rotate: [0, -10, 10, 0], scale: 1, transition: { repeat: 2, duration: 0.6 } },
    thinking: { rotate: [0, -6, 0], scale: 1, transition: { repeat: Infinity, duration: 1.2 } },
  }[mood];

  return (
    <div className="flex flex-col items-center" aria-label={name}>
      <motion.div animate={anim} className="select-none text-[96px] leading-none drop-shadow-xl sm:text-[120px]">
        {emoji}
      </motion.div>
      <div className="mt-1 rounded-full bg-white/90 px-4 py-1 text-base font-extrabold text-slate-700 shadow">
        {name} {mood === "listening" ? "👂" : mood === "thinking" ? "🤔" : mood === "happy" ? "🎉" : ""}
      </div>
    </div>
  );
}
