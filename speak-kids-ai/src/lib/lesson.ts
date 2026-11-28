/**
 * Lesson-loop helpers (Stage 1, deterministic):
 *  - rhythm check for shadowing
 *  - which words carry the focus sound (to suggest Sound Lab)
 *  - free mini-scene replies with recasting (no explicit correction)
 * Stage 2: free talk goes to /api/kids/dialogue (LLM, see CLAUDE.md); keep these as fallback.
 */
import type { FreeQuestion, SoundId } from "@/data/types";
import { normalize, tokens, type WordScore } from "./scoring";

/* ---------- rhythm ---------- */
export type Rhythm = "fast" | "good" | "slow";

export function syllables(text: string): number {
  return tokens(text).reduce((n, w) => n + Math.max(1, (w.match(/[aeiouy]+/g) ?? []).length - (/[^aeiou]e$/.test(w) && w.length > 3 ? 1 : 0)), 0);
}

/** Compares speaking time with a comfortable kid pace (~3.3 syllables/s + recognizer tail). */
export function rhythmOf(phrase: string, durationMs: number): Rhythm {
  const expected = syllables(phrase) * 300 + 1100;
  const ratio = durationMs / expected;
  if (ratio < 0.5) return "fast";
  if (ratio > 2.2) return "slow";
  return "good";
}

export const RHYTHM_LABEL: Record<Rhythm, { emoji: string; text: string }> = {
  fast: { emoji: "🐇", text: "A little slower!" },
  good: { emoji: "🎵", text: "Great rhythm!" },
  slow: { emoji: "🐢", text: "A little faster!" },
};

/* ---------- focus sound ---------- */
const VOICED_TH = new Set(["the", "this", "that", "these", "those", "them", "they", "there", "then", "with", "mother", "father", "brother"]);

export function hasSound(word: string, sound: SoundId): boolean {
  const w = normalize(word);
  switch (sound) {
    case "th-voiced": return VOICED_TH.has(w);
    case "th-voiceless": return w.includes("th") && !VOICED_TH.has(w);
    case "r": return /r/.test(w) && !/r$/.test(w); // pronounced r (not final, non-rhotic-neutral)
    case "w": return /^w|wh/.test(w) && !/^wr/.test(w);
    case "ae": return /^(can|have|cat|apple|happy|black|rabbit|hat|bag)$/.test(w) || /[^aeiou]a[^aeiouy]{1,2}($|[^e])/.test(w) && !/al|ar/.test(w);
  }
}

/** True when a word with the focus sound was not clear. */
export function focusIsWeak(words: WordScore[], sound?: SoundId): boolean {
  if (!sound) return false;
  return words.some((w) => w.status !== "good" && hasSound(w.word, sound));
}

/* ---------- free mini-scene ---------- */
export interface FreeReply {
  reply: string;
  recast?: string; // correct full phrase, said by the character (no explicit correction)
  stars: number;
}

const clean = (s: string) => s.replace(/[.!?,]+$/g, "").split(" ").slice(0, 4).join(" ");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function respondFree(q: FreeQuestion, answer: string): FreeReply | null {
  const t = normalize(answer);
  const words = tokens(answer);
  if (!words.length) return null;
  let m: RegExpMatchArray | null;
  if ((m = t.match(/\bi (?:really )?(?:like|love) (.+)/))) return { reply: `You like ${clean(m[1])}! Me too!`, stars: 3 };
  if ((m = t.match(/\bi have (?:a |an )?(.+)/))) return { reply: `You have ${clean(m[1])}! How lovely!`, stars: 3 };
  if ((m = t.match(/\bmy (\w+) is (.+)/))) return { reply: `Your ${m[1]} is ${clean(m[2])}! Super!`, stars: 3 };
  if ((m = t.match(/\b(?:it|the \w+) is (in|on|under|in the|on the) (.+)/))) return { reply: `Yes! It is ${m[1]} ${clean(m[2])}! Well done!`, stars: 3 };
  if ((m = t.match(/\bit (?:is|eats) (.+)/))) return { reply: `${cap(clean(m[1]))}! Great answer!`, stars: 3 };
  // Short answer → praise + recast into the full chunk (implicit correction)
  if (words.length <= 2) {
    const recast = q.hint.replace("…", clean(answer)).replace(/\s+/g, " ").trim() + "!";
    return { reply: `${cap(clean(answer))}! Great! Say it like this:`, recast, stars: 2 };
  }
  return { reply: "Wow, what a great answer!", stars: 3 };
}
