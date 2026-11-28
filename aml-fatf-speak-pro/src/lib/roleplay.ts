/**
 * Counterpart engine (Stage 1: scripted persona with adaptive probing).
 * Stage 2: /api/roleplay streams replies from an LLM using the PERSONA prompt
 * (see CLAUDE.md) with the scenario turn as hidden agenda; this module stays as offline fallback.
 */
import type { Scenario } from "@/data/types";
import { keywordHits } from "./scoring";
import type { Difficulty } from "./types";

export interface CounterpartReply {
  text: string;
  kind: "prompt" | "probe" | "closing";
  turnIndex: number;
  done: boolean;
}

const ACK = {
  standard: { good: ["Thank you, that's clear.", "That's helpful, thanks.", "Good, that covers it."], weak: ["I see.", "Okay, noted.", "Understood."] },
  strict: { good: ["Fine.", "Noted.", "That's acceptable."], weak: ["That's not convincing.", "I'll note that as a gap.", "Hmm. Let's move on, but I'm not satisfied."] },
};

export function openingLine(s: Scenario, d: Difficulty): CounterpartReply {
  return { text: s.turns[0][d], kind: "prompt", turnIndex: 0, done: false };
}

export function coverage(s: Scenario, turnIndex: number, answer: string): number {
  const concepts = s.turns[turnIndex].concepts;
  return concepts.filter((c) => keywordHits(answer, c.keywords).length > 0).length / concepts.length;
}

/**
 * @param answerSoFar all user text for the current turn (accumulated across a probe)
 * @param probed whether the counterpart already probed on this turn
 */
export function nextReply(s: Scenario, d: Difficulty, turnIndex: number, answerSoFar: string, probed: boolean): CounterpartReply {
  const cov = coverage(s, turnIndex, answerSoFar);
  const probeThreshold = d === "strict" ? 0.67 : 0.34;
  if (!probed && cov < probeThreshold) {
    return { text: s.turns[turnIndex].probe, kind: "probe", turnIndex, done: false };
  }
  const pool = ACK[d][cov >= 0.67 ? "good" : "weak"];
  const ack = pool[turnIndex % pool.length];
  const next = turnIndex + 1;
  if (next >= s.turns.length) {
    return { text: `${ack} ${s.closing[d]}`, kind: "closing", turnIndex, done: true };
  }
  return { text: `${ack} ${s.turns[next][d]}`, kind: "prompt", turnIndex: next, done: false };
}
