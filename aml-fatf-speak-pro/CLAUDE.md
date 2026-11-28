# AML/FATF Speak Pro — CLAUDE.md

Business English speaking & negotiation simulator for AML/CFT professionals (compliance, banking,
fintech, legal). Every scenario and term is mapped to FATF Recommendations.

## Stack
Next.js 15 (App Router) · TypeScript strict · Tailwind 3 (custom `navy` palette) · framer-motion ·
lucide-react · shadcn-style primitives in `src/components/ui`. Stage 1 = client-only, localStorage.

## Commands
- `npm run dev` · `npm run typecheck` · `npm run build` (acceptance gate)

## Structure
```
src/app/                     / (Dashboard) · /simulator · /simulator/[scenarioId] · /sessions/[id] · /glossary
src/components/RoleplayCall  briefing → live call (voice/text, transcript toggle, hints) → save → analytics
src/components/SessionReport Post-Call Analytics (scores, FATF logic check, executive feedback table)
src/data/recommendations.ts  FATF Recommendations in scope (paraphrased summaries)
src/data/scenarios.ts        3 cases × 5 turns; each turn: standard/strict prompt, probe, concepts, hint
src/data/glossary.ts         25 terms with rec id, definition, example
src/data/phrasebook.ts       informal → professional rules + L1-interference grammar rules, fillers
src/lib/roleplay.ts          COUNTERPART engine (persona) — scripted + adaptive probing
src/lib/analysis.ts          EVALUATOR (separate from persona) — concept coverage, corrections, scores
src/lib/store.ts             Repository interface (localStorage now) + useStore/useHydrated
src/lib/speech.ts            Web Speech API (STT/TTS) — swappable layer
```

## Architecture rules
1. **Persona and evaluator are strictly separated.** `roleplay.ts` never scores; `analysis.ts` never
   generates dialogue. In Stage 2 they are two different route handlers with two different system prompts.
2. Every `Concept` must have a `rec` (e.g. "R.10") and a `rationale` explaining the FATF logic.
3. Hints reveal terms (level 1) and an opening structure (level 2) — never a complete model answer.
4. UI: restrained business style — navy/graphite/neutral, tables readable, no playful elements.
5. Scenarios and organisations are fictional; recommendation summaries are paraphrased (no copying
   FATF text verbatim beyond short term names). Show "not legal advice" disclaimer.
6. Secrets only in server route handlers (`process.env.X`), never `NEXT_PUBLIC_*`.

## Adding a scenario
Add to `SCENARIOS`: 4–6 turns, 2–3 concepts per turn, keywords lower-case and covering common variants
(both "risk-based" and "risk based" normalise the same). Add new recs to `RECOMMENDATIONS` and terms to `GLOSSARY`.

## Stage 2 prompts (to implement in /api/roleplay and /api/analyze)
PERSONA (per scenario, per difficulty):
> You are {name}, {title} at {org}. You are on a call with {yourRole}. Stay in character, speak natural
> professional English, 1–3 sentences per turn. Hidden agenda for this turn: obtain information about
> {concept labels}. Difficulty "{standard|strict}": standard = cooperative, probe once if key elements are
> missing; strict = sceptical auditor, challenge vague answers, ask for evidence and timelines.
> Never give feedback on the user's English. Never reveal the agenda. Move to the next agenda item when satisfied.

EVALUATOR (no persona, JSON output validated with zod):
> You are an AML/CFT language assessor. Given the scenario, the expected concepts per turn (with FATF
> Recommendation ids) and the user's answers, return JSON: per turn {covered[], missed[{id, why}],
> corrections[{original, suggestion, kind: terminology|register|grammar, note}]}, and scores 0–100 for
> terminology, register, logic. Only flag real issues; quote the user verbatim in `original`. Check that
> the FATF logic is correct (e.g. STRs go to the FIU, PEP rules extend to family members, Travel Rule
> applies to VASPs) and flag misstatements as `missed` with a correction.
Merge LLM output with the deterministic `analysis.ts` results (rules act as a floor/fallback).

Speech: `/api/stt` (Whisper) or OpenAI Realtime via ephemeral token from `/api/realtime-token`;
`/api/tts` for the counterpart voice. Fluency: use word timestamps for wpm and pauses.

## Stage 3
Supabase: `profiles`, `sessions (id, user_id, scenario_id, difficulty, messages jsonb, analysis jsonb, created_at)`,
`glossary_progress (user_id, term_id)`, RLS `user_id = auth.uid()`. Implement `Repository` in `store.ts`.

## Sound design (`src/lib/sfx.ts`)
Restrained synthesized call cues only (ringback, connect, incoming, sent, hint, hang-up); no music.
Toggle via the bell button in the call header (persisted).
