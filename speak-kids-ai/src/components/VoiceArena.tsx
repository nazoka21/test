"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, RotateCcw, Turtle, Volume2 } from "lucide-react";
import { getSound } from "@/data/sounds";
import type { SceneOption, SoundId } from "@/data/types";
import { getWorld, maxScenes } from "@/data/worlds";
import { LITTLE } from "@/data/little";
import { matchOption, matchShort } from "@/lib/engine";
import { focusIsWeak, hasSound, respondFree, rhythmOf, RHYTHM_LABEL, type FreeReply, type Rhythm } from "@/lib/lesson";
import { progressActions, restTime, streak, useProgress } from "@/lib/progress";
import { scorePhrase, type PhraseScore } from "@/lib/scoring";
import { bgm, sfx } from "@/lib/sfx";
import { speak, stopSpeaking } from "@/lib/speech";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { cn } from "@/lib/utils";
import { Character, type CharacterMood } from "./Character";
import { MicButton } from "./MicButton";
import { MicNotice } from "./MicNotice";
import { MouthDiagram } from "./MouthDiagram";
import { Stars } from "./Stars";
import { TopBar } from "./TopBar";
import { Button } from "./ui/button";
import { WordFeedback } from "./WordFeedback";

/**
 * One lesson = a few story steps, each running the 5-step loop:
 *   1 story → 2 model (listen + mouth warm-up) → 3 shadow (echo) → 4 speak to act → 5 reward
 * then a free mini-scene (2 open questions) and the lesson summary.
 */
type Phase = "intro" | "story" | "model" | "shadow" | "shadowDone" | "choose" | "reward" | "free" | "freeDone" | "done";

const KID_VOICE = { rate: 0.88, pitch: 1.15 };
const MODEL_VOICE = { rate: 0.72, pitch: 1.1 };
const YOUR_TURN = ["Your turn! What do you say?", "Now you! Pick one and say it.", "What do you say? Use your words!"];

const STEPS: { key: Phase[]; icon: string; label: string }[] = [
  { key: ["story"], icon: "📖", label: "Story" },
  { key: ["model"], icon: "👂", label: "Listen" },
  { key: ["shadow", "shadowDone"], icon: "🦜", label: "Echo" },
  { key: ["choose"], icon: "💬", label: "Talk" },
  { key: ["reward"], icon: "⭐", label: "Wow" },
];

export function VoiceArena({ worldId }: { worldId: string }) {
  const world = getWorld(worldId)!;
  const progress = useProgress();
  const [phase, setPhase] = useState<Phase>("intro");
  const [sceneId, setSceneId] = useState(world.start);
  const [sceneNo, setSceneNo] = useState(1);
  const [bubble, setBubble] = useState("");
  const [mood, setMood] = useState<CharacterMood>("idle");
  const [shadow, setShadow] = useState<{ score: PhraseScore; heard: string; rhythm: Rhythm } | null>(null);
  const [shadowBest, setShadowBest] = useState(0);
  const [weakFocus, setWeakFocus] = useState<SoundId | null>(null);
  const [oops, setOops] = useState<{ emoji: string; heard: string } | null>(null);
  const [choice, setChoice] = useState<{ option: SceneOption; score: PhraseScore | null; stars: number } | null>(null);
  const [earned, setEarned] = useState<number[]>([]);
  const [freeIdx, setFreeIdx] = useState(0);
  const [free, setFree] = useState<(FreeReply & { heard: string }) | null>(null);
  const [lessonChunks, setLessonChunks] = useState<string[]>([]);
  const [lessonWeak, setLessonWeak] = useState<SoundId[]>([]);
  const [busy, setBusy] = useState(false);
  const [oopsCount, setOopsCount] = useState(0);
  const startedAt = useRef(0);
  const alive = useRef(true);
  const phaseRef = useRef<Phase>("intro");
  phaseRef.current = phase;

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stopSpeaking(); bgm.stop(); };
  }, []);

  const scene = world.scenes[sceneId];
  /** 4–6 mode: same story, 1–3 word phrases, pictures instead of text, every attempt counts. */
  const little = progress.ageGroup === "little";
  const shortFor = (id: string) => (little ? LITTLE[world.id]?.[id] : undefined);
  const modelFor = (id: string) => shortFor(id)?.model ?? world.scenes[id].model.phrase;
  const sayFor = (o: SceneOption, i: number) => shortFor(sceneId)?.options[i] ?? o.say;
  const modelPhrase = modelFor(sceneId);
  const focusId = scene.model.focus && (!little || modelPhrase.split(/\s+/).some((w) => hasSound(w, scene.model.focus!))) ? scene.model.focus : undefined;
  const focus = focusId ? getSound(focusId) : undefined;
  const question = world.freeTalk[freeIdx];

  /** Character speaks; music ducks underneath. */
  const say = useCallback(async (text: string, m: CharacterMood = "talking") => {
    setBubble(text);
    setMood(m);
    setBusy(true);
    bgm.level(0.35);
    await speak(text, KID_VOICE);
    bgm.level(1);
    if (!alive.current) return;
    setBusy(false);
    setMood("idle");
  }, []);

  const playModel = useCallback(async (phrase: string) => {
    setBusy(true);
    bgm.level(0.25);
    await speak(phrase, MODEL_VOICE);
    bgm.level(1);
    if (alive.current) setBusy(false);
  }, []);

  /* ---------- 1–3: story → model → shadow ---------- */
  const startScene = useCallback(async (id: string) => {
    const sc = world.scenes[id];
    setSceneId(id);
    setShadow(null);
    setShadowBest(0);
    setWeakFocus(null);
    setOops(null);
    setChoice(null);
    setOopsCount(0);
    setPhase("story");
    await say(sc.line);
    if (!alive.current) return;
    setPhase("model");
    setBubble(little ? "Listen! 👂" : "Listen and look at my mouth!");
    await new Promise((r) => setTimeout(r, 500));
    await playModel(modelFor(id));
    if (!alive.current) return;
    setPhase("shadow");
    setBubble("Now say it with me! 🦜");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playModel, say, world, little]);

  const goChoose = useCallback(async () => {
    setPhase("choose");
    setOops(null);
    await say(YOUR_TURN[(sceneNo - 1) % YOUR_TURN.length]);
  }, [say, sceneNo]);

  /* ---------- 5: reward ---------- */
  const reward = useCallback(async (option: SceneOption, score: PhraseScore | null, choiceStars: number) => {
    const stars = Math.max(1, Math.round((Math.max(shadowBest, 1) + choiceStars) / 2));
    setChoice({ option, score, stars });
    setPhase("reward");
    setEarned((e) => [...e, stars]);
    setLessonChunks((c) => (c.includes(scene.chunk) ? c : [...c, scene.chunk]));
    progressActions.addStars(stars);
    sfx.stars(stars);
    await say(option.reply, "happy");
  }, [say, scene.chunk, shadowBest]);

  /* ---------- 6: free mini-scene ---------- */
  const startFree = useCallback(async (i: number) => {
    setFreeIdx(i);
    setFree(null);
    setPhase("free");
    await say(world.freeTalk[i].q);
  }, [say, world]);

  const finish = useCallback(() => {
    bgm.stop();
    sfx.fanfare();
    setTimeout(() => sfx.sparkle(), 1300);
    setPhase("done");
    setMood("happy");
  }, []);

  const next = useCallback(async () => {
    if (!choice) return;
    if (choice.option.next === "end") {
      sfx.whoosh();
      if (world.freeTalk.length && !little) await startFree(0);
      else finish();
    } else {
      sfx.whoosh();
      setSceneNo((n) => n + 1);
      await startScene(choice.option.next);
    }
  }, [choice, finish, little, startFree, startScene, world.freeTalk.length]);

  /* ---------- voice routing by phase ---------- */
  const voice = useVoiceInput(async ({ text, confidence, durationMs }) => {
    const ph = phaseRef.current;
    if (ph === "shadow") {
      const raw = scorePhrase(modelPhrase, text, confidence);
      // 4–6: any brave attempt earns at least 3 stars — confidence first, precision later.
      const score = little ? { ...raw, stars: Math.max(3, raw.stars) } : raw;
      const rhythm = rhythmOf(modelPhrase, durationMs);
      setShadow({ score, heard: text, rhythm });
      setShadowBest((b) => Math.max(b, score.stars));
      const weak = !little && focusIsWeak(score.words, focusId);
      if (weak && focusId) {
        setWeakFocus(focusId);
        setLessonWeak((w) => (w.includes(focusId) ? w : [...w, focusId]));
      }
      setPhase("shadowDone");
      if (score.stars >= 3) { sfx.stars(score.stars); setMood("happy"); } else { sfx.tryAgain(); setMood("idle"); }
      const img = scene.model.focus ? getSound(scene.model.focus)?.image : undefined;
      setBubble(
        weak && img && score.stars >= 3 ? `Good echo! Now try ${img.replace(/^\S+\s/, "").toLowerCase()} sound! ${img.split(" ")[0]}`
        : score.stars >= 4 ? "Super echo! 🌟" : score.stars >= 3 ? "Good echo! 👍" : "Nice try! Listen and echo again. 👂",
      );
    } else if (ph === "choose") {
      let option: SceneOption | null;
      if (little) {
        const shorts = shortFor(sceneId)?.options ?? scene.options.map((o) => o.say);
        let idx = matchShort(text, shorts);
        // Second try: accept the attempt (closest option) so a 4-year-old never gets stuck.
        if (idx < 0 && oopsCount >= 1 && text.trim()) idx = 0;
        option = idx >= 0 ? scene.options[idx] : null;
      } else {
        option = matchOption(scene, text);
      }
      if (!option) {
        setOopsCount((n) => n + 1);
        // Safe error + humour: the character "misunderstands" and brings something funny.
        setOops({ emoji: scene.oops.emoji, heard: text });
        sfx.tryAgain();
        await say(scene.oops.line, "happy");
        return;
      }
      setOops(null);
      const target = sayFor(option, scene.options.indexOf(option));
      const sc = scorePhrase(target, text, confidence);
      const score = little ? { ...sc, stars: Math.max(3, sc.stars) } : sc;
      await reward(option, score, score.stars);
    } else if (ph === "free") {
      const r = respondFree(question, text);
      if (!r) { sfx.tryAgain(); await say(`Hmm? Try: ${question.hint}`, "thinking"); return; }
      setFree({ ...r, heard: text });
      setPhase("freeDone");
      progressActions.addStars(r.stars);
      setEarned((e) => [...e, r.stars]);
      sfx.stars(r.stars);
      await say(r.reply, "happy");
      if (r.recast && alive.current) await playModel(r.recast);
    }
  });

  useEffect(() => { bgm.level(voice.status === "listening" ? 0 : 1); }, [voice.status]);
  const fallback = voice.supported === false || voice.error === "not-allowed" || voice.error === "unsupported";

  /* ---------- save once on done ---------- */
  const total = earned.reduce((a, b) => a + b, 0);
  const savedRef = useRef(false);
  useEffect(() => {
    if (phase === "done" && !savedRef.current) {
      savedRef.current = true;
      progressActions.finishWorld(world.id, total, world.sticker.id);
      progressActions.finishLesson(little ? [] : lessonChunks, lessonWeak);
      if (startedAt.current) progressActions.addMinutes((Date.now() - startedAt.current) / 60000);
    }
  }, [phase, total, world, lessonChunks, lessonWeak]);

  const begin = () => {
    savedRef.current = false;
    setEarned([]);
    setLessonChunks([]);
    setLessonWeak([]);
    setSceneNo(1);
    startedAt.current = Date.now();
    bgm.start(world.id);
    void startScene(world.start);
  };

  const max = maxScenes(world) * 5 + (little ? 0 : world.freeTalk.length * 3);
  const trophy = Math.max(1, Math.min(3, Math.round((total / max) * 3)));
  const canTalk = !busy && voice.status !== "listening";
  const mic = (
    <>
      <MicButton listening={voice.status === "listening"} onClick={voice.toggle} disabled={busy} />
      {voice.status === "listening" && voice.interim && <p className="text-xl font-bold text-white/90">“{voice.interim}”</p>}
      {voice.error && voice.status !== "listening" && !fallback && <MicNotice kind={voice.error} />}
    </>
  );

  return (
    <main className={cn("min-h-screen bg-gradient-to-b", world.theme.from, world.theme.to)}>
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
        <TopBar />

        {/* step indicator: the loop is visible to the child as 5 pictures */}
        {["story", "model", "shadow", "shadowDone", "choose", "reward"].includes(phase) && (
          <div className="mx-4 flex items-center justify-center gap-1.5 sm:gap-3" aria-label="Lesson steps">
            {STEPS.map((s, i) => {
              const activeIdx = STEPS.findIndex((x) => x.key.includes(phase));
              return (
                <div key={s.label} className={cn("flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-extrabold transition sm:px-3", i === activeIdx ? "scale-110 bg-white text-slate-800 shadow" : i < activeIdx ? "bg-white/50 text-slate-700" : "bg-black/15 text-white/70")}>
                  <span className="text-lg">{s.icon}</span><span className="hidden sm:inline">{s.label}</span>
                </div>
              );
            })}
            <span className="ml-1 rounded-full bg-black/20 px-2.5 py-1.5 text-sm font-black text-white">{sceneNo}/{maxScenes(world)}</span>
          </div>
        )}

        <div className="flex flex-1 flex-col items-center gap-5 px-4 pb-8 pt-8">
          {phase !== "done" && (
            <>
              <Character emoji={world.character.emoji} name={world.character.name} mood={voice.status === "listening" ? "listening" : mood} />
              <AnimatePresence mode="wait">
                {bubble && (
                  <motion.div key={bubble} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-xl rounded-3xl bg-white px-6 py-4 text-center text-2xl font-extrabold text-slate-800 shadow-xl">
                    {bubble}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {fallback && phase !== "intro" && phase !== "done" && <MicNotice kind={voice.error === "not-allowed" ? "not-allowed" : "unsupported"} />}

          {phase === "intro" && (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4">
              <div className="text-7xl">{world.emoji}</div>
              <h1 className="text-center text-4xl font-black text-white drop-shadow">{world.title}</h1>
              <div className="flex gap-2 text-3xl" aria-hidden>📖 👂 🦜 💬 ⭐</div>
              <p className="rounded-full bg-black/20 px-4 py-1 text-lg font-bold text-white">⏱️ {little ? "3" : "5"} min {little ? "🐣" : "🚀"}</p>
              {restTime(progress) ? (
                <div className="flex flex-col items-center gap-2 rounded-3xl bg-white/95 px-6 py-4 text-center shadow-xl">
                  <span className="text-6xl">😴</span>
                  <span className="text-2xl font-black text-slate-700">Time to rest! See you tomorrow!</span>
                </div>
              ) : (
                <Button size="lg" variant="success" onClick={begin}>▶️ Start!</Button>
              )}
            </motion.div>
          )}

          {/* 1. story */}
          {phase === "story" && <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-7xl sm:text-8xl" aria-hidden>{scene.visual}</motion.div>}

          {/* 2–3. model + shadow */}
          {(phase === "model" || phase === "shadow" || phase === "shadowDone") && (
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex w-full max-w-xl flex-col items-center gap-4 rounded-[2rem] bg-white/95 p-5 shadow-xl">
              {little ? (
                <button type="button" onClick={() => playModel(modelPhrase)} disabled={busy} aria-label="Listen" className="text-7xl sm:text-8xl">
                  {scene.visual}
                </button>
              ) : (
                <>
                  <div className="rounded-full bg-sky-100 px-3 py-1 text-base font-black text-sky-700">🧩 {scene.chunk}</div>
                  {phase === "shadowDone" && shadow ? <WordFeedback words={shadow.score.words} /> : (
                    <p className="text-center text-3xl font-black text-slate-800 sm:text-4xl">{modelPhrase}</p>
                  )}
                </>
              )}
              {focus && little && (
                <div className="rounded-2xl bg-fuchsia-50 px-4 py-2 text-3xl" aria-label={focus.image}>{focus.image.split(" ")[0]} {focus.tipEmoji}</div>
              )}
              {focus && !little && (
                <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-fuchsia-50 p-3 sm:flex-row">
                  <MouthDiagram sound={focus.id} size={130} />
                  <div className="text-center sm:text-left">
                    <div className="text-xl font-black text-fuchsia-800">{focus.image}</div>
                    <div className="text-lg font-bold text-fuchsia-700">{focus.tip}</div>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="ghost" onClick={() => playModel(modelPhrase)} disabled={busy}><Turtle />{!little && " Listen"}</Button>
                {phase === "shadowDone" && (
                  <>
                    <Button variant="warm" onClick={() => { setPhase("shadow"); setBubble("Echo again! 🦜"); }}><RotateCcw /> Again</Button>
                    <Button variant="success" onClick={goChoose}>Go! <ArrowRight /></Button>
                  </>
                )}
              </div>
              {phase === "shadowDone" && shadow && (
                <div className="flex flex-col items-center gap-2">
                  <Stars value={shadow.score.stars} />
                  {!little && <div className="flex flex-wrap justify-center gap-2 text-lg font-extrabold">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{shadow.score.accuracy}%</span>
                    <span className={cn("rounded-full px-3 py-1", shadow.rhythm === "good" ? "bg-lime-100 text-lime-700" : "bg-amber-100 text-amber-700")}>
                      {RHYTHM_LABEL[shadow.rhythm].emoji} {RHYTHM_LABEL[shadow.rhythm].text}
                    </span>
                  </div>}
                  <p className="text-base font-bold text-slate-400">👂 “{shadow.heard}”</p>
                </div>
              )}
            </motion.div>
          )}
          {phase === "shadow" && (fallback ? (
            <Button size="lg" variant="success" onClick={() => { setShadowBest(1); sfx.stars(1); void goChoose(); }}><CheckCircle2 /> I said it!</Button>
          ) : mic)}

          {/* 4. speech action */}
          {phase === "choose" && (
            <>
              <AnimatePresence>
                {oops && (
                  <motion.div key={oops.heard} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: [0, -12, 12, -8, 0] }} exit={{ scale: 0 }} className="flex flex-col items-center">
                    <span className="text-8xl">{oops.emoji}</span>
                    <span className="text-base font-bold text-white/80">👂 “{oops.heard}”</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
                {scene.options.map((o, i) => (
                  <div key={o.say} className="flex items-center gap-3 rounded-3xl bg-white/95 p-3 shadow-lg">
                    <button
                      type="button"
                      onClick={() => fallback && canTalk && reward(o, null, little ? 3 : 1)}
                      disabled={!fallback || !canTalk}
                      className={cn("flex flex-1 items-center gap-3 text-left", fallback && "cursor-pointer")}
                    >
                      <span className={little ? "text-7xl" : "text-5xl"}>{o.emoji}</span>
                      {!little && <span className="text-xl font-extrabold text-slate-800">{o.say}</span>}
                    </button>
                    <Button variant="ghost" size="icon" aria-label="Listen" onClick={() => speak(sayFor(o, i), MODEL_VOICE)}><Volume2 /></Button>
                  </div>
                ))}
              </div>
              {!fallback && mic}
            </>
          )}

          {/* 5. reward */}
          {phase === "reward" && choice && (
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex w-full max-w-xl flex-col items-center gap-4 rounded-[2rem] bg-white/95 p-6 shadow-xl">
              <span className="text-6xl">{choice.option.emoji}</span>
              <Stars value={choice.stars} />
              {choice.score && !little && <WordFeedback words={choice.score.words} />}
              {weakFocus && getSound(weakFocus) && (
                <Link href={`/sound-lab?s=${weakFocus}`} className="flex items-center gap-3 rounded-2xl bg-fuchsia-100 px-4 py-2 text-lg font-extrabold text-fuchsia-800">
                  <MouthDiagram sound={weakFocus} size={64} />
                  <span>🧪 Play with {getSound(weakFocus)!.ipa} in Sound Lab!</span>
                </Link>
              )}
              <Button variant="success" size="lg" onClick={next} disabled={busy}>Next <ArrowRight /></Button>
            </motion.div>
          )}

          {/* 6. free mini-scene */}
          {(phase === "free" || phase === "freeDone") && question && (
            <motion.div key={freeIdx} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex w-full max-w-xl flex-col items-center gap-4 rounded-[2rem] bg-white/95 p-6 shadow-xl">
              <div className="rounded-full bg-amber-100 px-3 py-1 text-base font-black text-amber-700">💭 Free talk {freeIdx + 1}/{world.freeTalk.length}</div>
              <span className="text-6xl" aria-hidden>{question.visual}</span>
              <div className="rounded-2xl border-2 border-dashed border-sky-300 px-4 py-2 text-2xl font-extrabold text-sky-700">{question.hint}</div>
              {phase === "freeDone" && free && (
                <div className="flex flex-col items-center gap-2">
                  <Stars value={free.stars} max={3} />
                  <p className="text-base font-bold text-slate-400">👂 “{free.heard}”</p>
                  {free.recast && <p className="rounded-2xl bg-lime-100 px-4 py-2 text-2xl font-black text-lime-800">🗣️ {free.recast}</p>}
                  <Button variant="success" size="lg" disabled={busy} onClick={() => (freeIdx + 1 < world.freeTalk.length ? startFree(freeIdx + 1) : finish())}>
                    Next <ArrowRight />
                  </Button>
                </div>
              )}
            </motion.div>
          )}
          {phase === "free" && (fallback ? (
            <Button size="lg" variant="success" onClick={() => (freeIdx + 1 < world.freeTalk.length ? startFree(freeIdx + 1) : finish())}><CheckCircle2 /> I said it!</Button>
          ) : mic)}

          {/* summary */}
          {phase === "done" && (
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 flex w-full max-w-xl flex-col items-center gap-5 rounded-[2rem] bg-white p-7 text-center shadow-2xl">
              <div className="text-6xl">🏆</div>
              <h2 className="text-4xl font-black text-slate-800">Lesson complete!</h2>
              <Stars value={trophy} max={3} size="text-6xl" />
              <p className="text-2xl font-black text-amber-600">⭐ +{total}</p>
              {!little && lessonChunks.length > 0 && <div className="w-full rounded-2xl bg-sky-50 p-4">
                <div className="mb-2 text-lg font-black text-sky-800">🧩 My new phrases</div>
                <div className="flex flex-wrap justify-center gap-2">
                  {lessonChunks.map((c) => <span key={c} className="rounded-xl bg-white px-3 py-1 text-xl font-extrabold text-sky-700 shadow-sm">{c}</span>)}
                </div>
              </div>}
              {lessonWeak.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {lessonWeak.map((s) => (
                    <Link key={s} href={`/sound-lab?s=${s}`} className="flex items-center gap-2 rounded-2xl bg-fuchsia-100 px-3 py-2 text-lg font-extrabold text-fuchsia-800">
                      <MouthDiagram sound={s} size={56} /> 🧪 {getSound(s)?.ipa}
                    </Link>
                  ))}
                </div>
              )}
              <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.6, type: "spring" }} className="flex flex-col items-center rounded-3xl bg-amber-50 px-8 py-3">
                <span className="text-6xl">{world.sticker.emoji}</span>
                <span className="text-xl font-extrabold text-amber-700">New sticker: {world.sticker.name}!</span>
              </motion.div>
              <p className="text-xl font-black text-orange-600">🔥 {Math.max(1, streak(progress.lessonDays))} day{streak(progress.lessonDays) > 1 ? "s" : ""} in a row! See you tomorrow! 👋</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="warm" size="lg" onClick={begin}><RotateCcw /> Play again</Button>
                <Link href="/" className="inline-flex min-h-[60px] items-center gap-2 rounded-2xl bg-lime-500 px-7 text-xl font-bold text-white shadow-[0_5px_0_0_#4d7c0f]">🗺️ More quests</Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </main>
  );
}
