import type { Scene, SceneOption } from "@/data/types";
import { keywordHits, scorePhrase, similarity, normalize, type PhraseScore } from "./scoring";

/**
 * Kids dialogue engine (Stage 1: deterministic, scripted branches).
 * Stage 2: `respond` can call /api/kids/dialogue (LLM with age-appropriate system prompt,
 * see CLAUDE.md) while keeping the same return shape so UI does not change.
 */
export interface TurnResult {
  option: SceneOption | null; // null → not understood, ask again
  score: PhraseScore | null;
}

export function matchOption(scene: Scene, transcript: string): SceneOption | null {
  let best: SceneOption | null = null;
  let bestVal = 0;
  for (const opt of scene.options) {
    const hits = keywordHits(transcript, opt.keywords).length / opt.keywords.length;
    const sim = similarity(normalize(opt.say), normalize(transcript));
    const val = hits * 0.7 + sim * 0.3;
    if (val > bestVal) { bestVal = val; best = opt; }
  }
  return bestVal >= 0.25 ? best : null;
}

export function evaluateTurn(scene: Scene, transcript: string, confidence: number): TurnResult {
  const option = matchOption(scene, transcript);
  if (!option) return { option: null, score: null };
  return { option, score: scorePhrase(option.say, transcript, confidence) };
}

export const RETRY_LINES = [
  "Hmm, I did not hear that. Try again!",
  "Say it one more time, please!",
  "Oops! Look at the pictures and say one!",
];
