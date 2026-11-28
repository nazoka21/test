/**
 * Post-call analytics (Stage 1: deterministic rules). This module is deliberately
 * separate from the roleplay engine — the evaluator never shares a prompt with the
 * counterpart persona. Stage 2: /api/analyze calls an LLM evaluator with the
 * EVALUATOR prompt in CLAUDE.md, then merges with these rule-based results.
 */
import { GLOSSARY } from "@/data/glossary";
import { FILLERS, PHRASE_RULES } from "@/data/phrasebook";
import type { Scenario } from "@/data/types";
import { keywordHits, normalize, tokens } from "./scoring";
import type { Correction, Session, SessionAnalysis, TurnAnalysis } from "./types";

export function findCorrections(text: string): Correction[] {
  const out: Correction[] = [];
  for (const r of PHRASE_RULES) {
    const m = text.match(r.pattern);
    if (m) out.push({ original: m[0], suggestion: r.suggestion, kind: r.kind, note: r.note });
  }
  return out;
}

export function countFillers(text: string): number {
  const n = " " + normalize(text) + " ";
  return FILLERS.reduce((acc, f) => acc + (n.split(" " + f + " ").length - 1), 0);
}

export function glossaryTermsUsed(text: string): string[] {
  return GLOSSARY.filter((g) => {
    const variants = [g.term, ...(g.abbr ? [g.abbr] : [])];
    return keywordHits(text, variants).length > 0;
  }).map((g) => g.id);
}

export function analyzeSession(session: Session, scenario: Scenario): SessionAnalysis {
  const turns: TurnAnalysis[] = scenario.turns.map((turn, i) => {
    const userMsgs = session.messages.filter((m) => m.role === "user" && m.turnIndex === i);
    const question = session.messages.find((m) => m.role === "counterpart" && m.turnIndex === i && m.kind === "prompt")?.text ?? turn.standard;
    const answer = userMsgs.map((m) => m.text).join(" ");
    const covered = turn.concepts.filter((c) => keywordHits(answer, c.keywords).length > 0);
    const missed = turn.concepts.filter((c) => !covered.includes(c));
    const words = tokens(answer).length;
    const voiceMs = userMsgs.reduce((a, m) => a + (m.viaVoice && m.durationMs ? m.durationMs : 0), 0);
    const voiceWords = userMsgs.filter((m) => m.viaVoice).reduce((a, m) => a + tokens(m.text).length, 0);
    return {
      turnIndex: i,
      question,
      answer,
      covered: covered.map(({ id, label, rec }) => ({ id, label, rec })),
      missed: missed.map(({ id, label, rec, rationale }) => ({ id, label, rec, rationale })),
      corrections: findCorrections(answer),
      fillers: countFillers(answer),
      words,
      wpm: voiceMs > 3000 ? Math.round(voiceWords / (voiceMs / 60000)) : undefined,
    };
  });

  const answered = turns.filter((t) => t.words > 0);
  const totalConcepts = scenario.turns.reduce((a, t) => a + t.concepts.length, 0);
  const coveredConcepts = turns.reduce((a, t) => a + t.covered.length, 0);
  const terminology = Math.round((coveredConcepts / Math.max(1, totalConcepts)) * 100);

  // Fluency: elaboration (≈25–80 words per answer is ideal), speaking rate (110–160 wpm), fillers.
  const fluencyParts = answered.map((t) => {
    const elaboration = Math.min(1, t.words / 25);
    const rate = t.wpm === undefined ? 0.85 : t.wpm >= 100 && t.wpm <= 170 ? 1 : t.wpm >= 70 ? 0.75 : 0.5;
    const fillerPenalty = Math.min(0.4, (t.fillers / Math.max(1, t.words)) * 4);
    return Math.max(0, elaboration * 0.5 + rate * 0.5 - fillerPenalty);
  });
  const fluency = answered.length ? Math.round((fluencyParts.reduce((a, b) => a + b, 0) / scenario.turns.length) * 100) : 0;

  const corrections = turns.reduce((a, t) => a + t.corrections.length, 0);
  const register = answered.length ? Math.max(0, 100 - corrections * 8 - Math.max(0, session.hintsUsed - 2) * 3) : 0;

  const recCoverage: SessionAnalysis["recCoverage"] = {};
  scenario.turns.forEach((t, i) => {
    t.concepts.forEach((c) => {
      const rc = (recCoverage[c.rec] ??= { covered: 0, total: 0 });
      rc.total++;
      if (turns[i].covered.some((x) => x.id === c.id)) rc.covered++;
    });
  });

  const allText = answered.map((t) => t.answer).join(" ");
  return {
    turns,
    scores: { fluency, terminology, register, overall: Math.round(terminology * 0.45 + fluency * 0.3 + register * 0.25) },
    recCoverage,
    termsUsed: glossaryTermsUsed(allText),
  };
}
