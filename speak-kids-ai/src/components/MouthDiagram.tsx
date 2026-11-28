"use client";
import { motion } from "framer-motion";
import type { SoundId } from "@/data/types";

/**
 * Simple front-view mouth pictures: where the lips, teeth and tongue go.
 * Kids see the difference between sounds instead of reading rules.
 */
const LIP = "#f0727f";
const MOUTH = "#5a1828";
const TEETH = "#ffffff";
const TONGUE = "#ff9fb0";
const AIR = "#38bdf8";

export function MouthDiagram({ sound, size = 150 }: { sound: SoundId; size?: number }) {
  return (
    <svg viewBox="0 0 160 110" width={size} height={(size * 110) / 160} role="img" aria-label={`Mouth for ${sound}`}>
      <rect x="0" y="0" width="160" height="110" rx="20" fill="#ffe4d1" />
      {sound === "th-voiceless" || sound === "th-voiced" ? (
        <g>
          <ellipse cx="70" cy="56" rx="42" ry="24" fill={LIP} />
          <ellipse cx="70" cy="56" rx="34" ry="16" fill={MOUTH} />
          <rect x="44" y="40" width="52" height="9" rx="3" fill={TEETH} />
          <rect x="46" y="63" width="48" height="8" rx="3" fill={TEETH} />
          {/* tongue tip peeks out between the teeth */}
          <motion.ellipse cx="70" cy="57" rx="22" ry="7" fill={TONGUE} animate={{ cx: [70, 74, 70] }} transition={{ repeat: Infinity, duration: 1.6 }} />
          {sound === "th-voiceless" ? (
            <motion.g stroke={AIR} strokeWidth="3" strokeLinecap="round" fill="none" animate={{ x: [0, 8, 0], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2 }}>
              <path d="M118 46 q6 -4 12 0 t12 0" />
              <path d="M118 57 q6 -4 12 0 t12 0" />
              <path d="M118 68 q6 -4 12 0 t12 0" />
            </motion.g>
          ) : (
            <motion.g stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" fill="none" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.5 }}>
              <path d="M120 45 l5 6 l5 -6 l5 6 l5 -6" />
              <path d="M120 60 l5 6 l5 -6 l5 6 l5 -6" />
            </motion.g>
          )}
        </g>
      ) : sound === "w" ? (
        <motion.g animate={{ scale: [1, 1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 2, times: [0, 0.5, 0.75, 1] }} style={{ transformOrigin: "80px 55px" }}>
          <circle cx="80" cy="55" r="20" fill={LIP} />
          <circle cx="80" cy="55" r="9" fill={MOUTH} />
        </motion.g>
      ) : sound === "r" ? (
        <g>
          <ellipse cx="80" cy="56" rx="28" ry="24" fill={LIP} />
          <ellipse cx="80" cy="56" rx="20" ry="16" fill={MOUTH} />
          <rect x="64" y="40" width="32" height="6" rx="2" fill={TEETH} />
          {/* tongue curls back and does NOT touch the top */}
          <motion.path d="M64 70 Q80 58 92 52 Q96 50 94 56" stroke={TONGUE} strokeWidth="7" strokeLinecap="round" fill="none" animate={{ d: ["M64 70 Q80 58 92 52 Q96 50 94 56", "M64 70 Q80 60 90 55 Q94 53 92 58", "M64 70 Q80 58 92 52 Q96 50 94 56"] }} transition={{ repeat: Infinity, duration: 1.4 }} />
          <text x="122" y="44" fontSize="18" textAnchor="middle">🚫</text>
          <text x="122" y="70" fontSize="18" textAnchor="middle">🐯</text>
        </g>
      ) : (
        <g>
          {/* æ: wide open smile, tongue low and flat */}
          <path d="M28 42 Q80 30 132 42 Q124 92 80 92 Q36 92 28 42 Z" fill={LIP} />
          <path d="M38 46 Q80 38 122 46 Q114 84 80 84 Q46 84 38 46 Z" fill={MOUTH} />
          <rect x="46" y="44" width="68" height="8" rx="3" fill={TEETH} />
          <ellipse cx="80" cy="77" rx="28" ry="6" fill={TONGUE} />
        </g>
      )}
    </svg>
  );
}
