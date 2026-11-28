/**
 * Lightweight, deterministic pronunciation/accuracy scoring used in Stage 1.
 * Compares what the recognizer heard with the target phrase word-by-word.
 * Stage 2: replaced by Azure Pronunciation Assessment (phoneme-level) via /api/assess,
 * keeping the same WordScore / PhraseScore shape.
 */

export type WordStatus = "good" | "close" | "missed";

export interface WordScore {
  word: string; // as displayed in the target phrase
  status: WordStatus;
  heard?: string;
}

export interface PhraseScore {
  words: WordScore[];
  accuracy: number; // 0..100
  stars: number; // 1..5
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  const n = normalize(text);
  return n ? n.split(" ") : [];
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

/**
 * Greedy in-order alignment: each target word looks for the best match among the
 * next few spoken words. Exact/near-exact → good, partial → close, else missed.
 */
export function scorePhrase(target: string, spoken: string, confidence = 0.85): PhraseScore {
  const displayWords = target.split(/\s+/).filter(Boolean);
  const heard = tokens(spoken);
  let cursor = 0;
  const words: WordScore[] = displayWords.map((dw) => {
    const t = normalize(dw);
    if (!t) return { word: dw, status: "good" };
    let best = -1;
    let bestSim = 0;
    for (let k = cursor; k < Math.min(heard.length, cursor + 4); k++) {
      const s = similarity(t, heard[k]);
      if (s > bestSim) { bestSim = s; best = k; }
    }
    if (best >= 0 && bestSim >= 0.85) { cursor = best + 1; return { word: dw, status: "good", heard: heard[best] }; }
    if (best >= 0 && bestSim >= 0.5) { cursor = best + 1; return { word: dw, status: "close", heard: heard[best] }; }
    return { word: dw, status: "missed" };
  });

  const pts = words.reduce((acc, w) => acc + (w.status === "good" ? 1 : w.status === "close" ? 0.5 : 0), 0);
  const ratio = words.length ? pts / words.length : 0;
  // Confidence nudges the score: low recognizer confidence ≈ unclear articulation.
  const conf = Math.min(1, Math.max(0.4, confidence));
  const accuracy = Math.round(ratio * (0.75 + 0.25 * conf) * 100);
  const stars = accuracy >= 90 ? 5 : accuracy >= 75 ? 4 : accuracy >= 55 ? 3 : accuracy >= 35 ? 2 : 1;
  return { words, accuracy, stars };
}

/** Fraction of keywords (each may be a multi-word phrase) present in text. */
export function keywordHits(text: string, keywords: string[]): string[] {
  const n = " " + normalize(text) + " ";
  return keywords.filter((k) => n.includes(" " + normalize(k) + " "));
}
