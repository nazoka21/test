# SpeakKids AI — CLAUDE.md

Voice-first English immersion for kids 4–10 (two modes: 🐣 4–6 pre-readers, 🚀 7–10 readers): quests with a talking character, pronunciation
feedback, Sound Lab for accent-prone sounds, stars & stickers.

## Stack
Next.js 15 (App Router) · TypeScript strict · Tailwind 3 · framer-motion · lucide-react ·
shadcn-style primitives in `src/components/ui` (cva + tailwind-merge). Stage 1 = no backend.

## Commands
- `npm run dev` — local dev (mic requires `localhost` or HTTPS)
- `npm run typecheck` — must pass before commit
- `npm run build` — acceptance gate for every stage

## Structure
```
src/app/                    routes: / (age picker on first launch, quest map), /world/[worldId] (Voice Arena),
                            /sound-lab, /stickers, /parents (parental gate + parent zone, Russian)
src/data/little.ts          1–3 word phrases per scene for the 4–6 mode (same story graph)
src/components/VoiceArena   lesson state machine (see Lesson loop below)
src/components/MouthDiagram animated front-view mouth per sound (lips / teeth / tongue)
src/lib/lesson.ts           rhythm check, focus-sound detection, free-talk replies with recasting
src/components/ui           primitives (Button). Kid sizing: min-h 52–60px, text-lg+
src/data/worlds.ts          quests as scene graphs (scene → options → next | "end")
src/data/sounds.ts          Sound Lab targets (/θ/ /ð/ /r/ /w/ /æ/)
src/lib/speech.ts           Web Speech API wrappers (recognition + TTS). Swappable layer.
src/lib/scoring.ts          word-level alignment → WordScore[], accuracy %, 1–5 stars
src/lib/engine.ts           branch matching + turn evaluation (UI-independent)
src/lib/progress.ts         ProgressRepository (localStorage now) + useProgress hook
```

## Lesson loop (methodology — keep it)
One world = one 5–8 min lesson: 3–4 story steps + free mini-scene. Each step:
1. **Story** — character line + big picture, no translation.
2. **Model** — chunk phrase (3–6 words) at slow pace + `MouthDiagram` and image tip for `model.focus`.
3. **Echo (shadowing)** — `scorePhrase` + `rhythmOf` (🐇 / 🎵 / 🐢). Weak focus sound → gentle hint.
4. **Talk** — child picks a reply built on the scene `chunk`; it moves the plot. Not understood →
   `oops`: the character funnily brings the wrong thing and asks again (safe error, never a fail).
5. **Reward** — stars = avg(echo best, talk), word highlights, Sound Lab link if the focus sound was weak.
Then **Free talk**: 2 open questions; any English counts; short answers are praised and recast into
the full chunk (`respondFree`). Summary shows new chunks, sounds to practise, sticker, day streak 🔥.
Content rules: every scene needs `model`, `chunk`, `oops`; options reuse the chunk; `focus` must occur
in the model phrase (check with `hasSound`).

## Age modes (`progress.ageGroup`)
- **little (4–6)**: model/options from `LITTLE`; no text on lesson cards (picture + audio only); every
  attempt earns ≥ 3 stars; no %, rhythm or mouth diagram (image emoji only); after one `oops` the next
  attempt is accepted; no free talk; ~3 min.
- **big (7–10)**: full loop above with chunks, scoring, rhythm, mouth diagram, free talk; ~5–8 min.
- Daily limit (`dailyLimit`, minutes) set by the parent; `restTime()` shows "Time to rest!" instead of Start.

## Product rules (non-negotiable)
1. **Zero-Russian policy**: no Russian (or other L1) text in anything the child sees. Explain with emoji,
   pictures, simple English synonyms and audio. Only exception: `/parents` (behind the parental gate).
2. Character lines: max 2 short sentences, A1–A2 vocabulary, present tense preferred.
3. Never punish: lowest result is 1 star + "Nice try!". Always offer Listen 🔊 and Again 🔁.
4. Every interactive element ≥ 48px (prefer 56px). Minimal small text.
5. Mic denied / unsupported → tap-the-picture fallback (1 star), never a dead end.
6. TTS calls must never block the UI (`speak()` has a timeout and never rejects).

## Adding content
- New world: add a `World` to `src/data/worlds.ts` — every `next` must be a scene id or `"end"`;
  `keywords` must disambiguate options within a scene. Add the sticker; the stickers page picks it up.
- New sound: add to `SOUNDS`; 3 words + 1 short phrase; tip in ≤ 10 simple English words.

## Stage 2 plan (real voice + assessment)
- Route handlers (server only, keys from env, never `NEXT_PUBLIC_`):
  - `POST /api/assess` → Azure Pronunciation Assessment (audio + reference text) → map to `PhraseScore`
    (phoneme accuracy → word status: ≥80 good, ≥50 close, else missed).
  - `POST /api/tts` → ElevenLabs / OpenAI TTS child-friendly voice; `speech.ts#speak` plays returned audio.
  - `POST /api/kids/dialogue` → LLM for free-talk scenes; keep scripted graph as fallback.
- System prompt for the character LLM:
  > You are {name}, a friendly {creature} in "{world}". You talk to a child aged 4–10 who is learning English.
  > Speak ONLY English. Max 2 short sentences, A1–A2 words. Be warm and playful. Never correct grammar
  > explicitly; instead recast the child's phrase correctly. Always end with a simple question or invitation
  > to say something. Never ask for personal data (full name, address, school, photos).
- Child safety: no personal data collection, no free-text chat with strangers, no external links in lessons.

## Stage 3 plan (persistence)
Implement `ProgressRepository` with Supabase (`kids_profiles`, `kids_progress` JSONB, RLS by parent auth user).
Swap the `repo` constant in `src/lib/progress.ts`; components stay unchanged.

## Sound design (`src/lib/sfx.ts`)
Fully synthesized with the Web Audio API (no audio files). `sfx.*` = short effects (tap, micOn/Off, stars(n),
tryAgain, whoosh, sparkle, fanfare, pop); `bgm.start(worldId)` = looping theme per world (`THEMES`).
Rules: music is ducked (`bgm.level(0.35)`) while the character speaks and silenced (`bgm.level(0)`) while the
mic is listening, so it never leaks into speech recognition. No music in Sound Lab. Toggles in `SoundToggles`
(persisted in localStorage). New world → add a theme with the same id.
