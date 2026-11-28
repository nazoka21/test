"use client";
import { motion } from "framer-motion";

export function Stars({ value, max = 5, size = "text-3xl", animate = true }: { value: number; max?: number; size?: string; animate?: boolean }) {
  return (
    <div className={`flex gap-1 ${size}`} aria-label={`${value} of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <motion.span
          key={i}
          initial={animate ? { scale: 0, rotate: -90 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: animate ? i * 0.12 : 0, type: "spring" }}
          className={i < value ? "" : "opacity-25 grayscale"}
        >
          ⭐
        </motion.span>
      ))}
    </div>
  );
}
