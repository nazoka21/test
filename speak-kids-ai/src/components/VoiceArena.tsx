"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw, Volume2 } from "lucide-react";
import { getWorld, maxScenes } from "@/data/worlds";
import type { SceneOption } from "@/data/types";
import { evaluateTurn, RETRY_LINES } from "@/lib/engine";
import { progressActions } from "@/lib/progress";
import type { PhraseScore } from "@/lib/scoring";
import { speak, stopSpeaking } from "@/lib/speech";
import { bgm, sfx } from "@/lib/sfx";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Character, type CharacterMood } from "./Character";
import { MicButton } from "./MicButton";
import { MicNotice } from "./MicNotice";
import { Stars } from "./Stars";
import { TopBar } from "./TopBar";
import { WordFeedback } from "./WordFeedback";

type Phase = "intro" | "speaking" | "turn" | "feedback" | "reply" | "done";
const KID_VOICE = { rate: 0.88, pitch: 1.15 };

export function VoiceArena({ worldId }: { worldId: string }) {
  const world = getWorld(worldId)!;
  const [phase, setPhase] = useState<Phase>("intro");
  const [sceneId, setSceneId] = useState(world.start);
  const [bubble, setBubble] = useState("");
  const [mood, setMood] = useState<CharacterMood>("idle");
  const [attempt, setAttempt] = useState<{ option: SceneOption; score: PhraseScore; heard: string } | null>(null);
  const [bestStars, setBestStars] = useState(0);
  const [earned, setEarned] = useState<number[]>([]);
  const [heardMiss, setHeardMiss] = useState<string | null>(null);
  const retryIdx = useRef(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stopSpeaking(); bgm.stop(); };
  }, []);

  const scene = world.scenes[sceneId];

  const say = useCallback(async (text: string, m: CharacterMood = "talking") => {
    setBubble(text);
    setMood(m);
    bgm.level(0.35); // duck music under the character's voice
    await speak(text, KID_VOICE);
    bgm.level(1);
    if (alive.current) setMood("idle");
  }, []);

  const playScene = useCallback(async (id: string) => {
    setSceneId(id);
    setAttempt(null);
    setBestStars(0);
    setHeardMiss(null);
    setPhase("speaking");
    await say(world.scenes[id].line);
    if (alive.current) setPhase("turn");
  }, [say, world]);

  const voice = useVoiceInput(async ({ text, confidence }) => {
    const res = evaluateTurn(scene, text, confidence);
    if (!res.option || !res.score) {
      setHeardMiss(text);
      sfx.tryAgain();
      const line = RETRY_LINES[retryIdx.current++ % RETRY_LINES.length];
      await say(line, "thinking");
      return;
    }
    setHeardMiss(null);
    setAttempt({ option: res.option, score: res.score, heard: text });
    setBestStars((b) => Math.max(b, res.score!.stars));
    setPhase("feedback");
    if (res.score.stars >= 3) sfx.stars(res.score.stars); else sfx.tryAgain();
    setMood(res.score.stars >= 3 ? "happy" : "idle");
    setBubble(res.score.stars >= 4 ? "Super! 🌟" : res.score.stars >= 3 ? "Good job! 👍" : "Nice try! Listen and say it again. 👂");
  });

  useEffect(() => { bgm.level(voice.status === "listening" ? 0 : 1); }, [voice.status]);

  const fallback = voice.supported === false || voice.error === "not-allowed" || voice.error === "unsupported";

  const advance = useCallback(async (option: SceneOption, stars: number) => {
    setPhase("reply");
    sfx.stars(Math.min(stars, 1));
    setEarned((e) => [...e, stars]);
    progressActions.addStars(stars);
    await say(option.reply, "happy");
    if (!alive.current) return;
    if (option.next === "end") {
      bgm.stop();
      sfx.fanfare();
      setTimeout(() => sfx.sparkle(), 1300);
      setPhase("done");
      setMood("happy");
    } else {
      sfx.whoosh();
      await playScene(option.next);
    }
  }, [playScene, say]);

  // Persist world result exactly once when done.
  const total = earned.reduce((a, b) => a + b, 0);
  const savedRef = useRef(false);
  useEffect(() => {
    if (phase === "done" && !savedRef.current) {
      savedRef.current = true;
      progressActions.finishWorld(world.id, total, world.sticker.id);
    }
  }, [phase, total, world]);

  const restart = () => {
    savedRef.current = false;
    setEarned([]);
    bgm.start(world.id);
    void playScene(world.start);
  };

  const max = maxScenes(world) * 5;
  const trophy = Math.max(1, Math.min(3, Math.round((total / max) * 3)));

  return (
    <main className={cn("min-h-screen bg-gradient-to-b", world.theme.from, world.theme.to)}>
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
        <TopBar />
        <div className="flex flex-1 flex-col items-center gap-5 px-4 pb-8">
          {phase !== "done" && (
            <>
              <Character emoji={world.character.emoji} name={world.character.name} mood={voice.status === "listening" ? "listening" : mood} />
              <AnimatePresence mode="wait">
                {bubble && (
                  <motion.div
                    key={bubble}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative max-w-xl rounded-3xl bg-white px-6 py-4 text-center text-2xl font-extrabold text-slate-800 shadow-xl"
                  >
                    {bubble}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {phase === "intro" && (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4">
              <div className="text-7xl">{world.emoji}</div>
              <h1 className="text-center text-4xl font-black text-white drop-shadow">{world.title}</h1>
              <Button size="lg" variant="success" onClick={() => { bgm.start(world.id); void playScene(world.start); }}>
                ▶️ Start!
              </Button>
            </motion.div>
          )}

          {(phase === "speaking" || phase === "turn") && (
            <>
              <div className="text-6xl" aria-hidden>{scene.visual}</div>
              <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
                {scene.options.map((o) => (
                  <div key={o.say} className="flex items-center gap-3 rounded-3xl bg-white/95 p-3 shadow-lg">
                    <button
                      type="button"
                      onClick={() => (fallback && phase === "turn" ? advance(o, 1) : undefined)}
                      disabled={!fallback || phase !== "turn"}
                      className={cn("flex flex-1 items-center gap-3 text-left", fallback && "cursor-pointer")}
                    >
                      <span className="text-5xl">{o.emoji}</span>
                      <span className="text-xl font-extrabold text-slate-800">{o.say}</span>
                    </button>
                    <Button variant="ghost" size="icon" aria-label="Listen" onClick={() => speak(o.say, { ...KID_VOICE, rate: 0.75 })}>
                      <Volume2 />
                    </Button>
                  </div>
                ))}
              </div>
              {fallback ? (
                <MicNotice kind={voice.error === "not-allowed" ? "not-allowed" : "unsupported"} />
              ) : (
                <>
                  <MicButton listening={voice.status === "listening"} onClick={voice.toggle} disabled={phase !== "turn"} />
                  {voice.status === "listening" && voice.interim && (
                    <p className="text-xl font-bold text-white/90">“{voice.interim}”</p>
                  )}
                  {heardMiss && voice.status !== "listening" && <p className="text-lg font-bold text-white/80">👂 “{heardMiss}”</p>}
                  {voice.error && voice.status !== "listening" && <MicNotice kind={voice.error} />}
                </>
              )}
            </>
          )}

          {phase === "feedback" && attempt && (
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex w-full max-w-xl flex-col items-center gap-4 rounded-[2rem] bg-white/95 p-6 shadow-xl">
              <Stars value={attempt.score.stars} />
              <div className="text-lg font-black text-slate-500">{attempt.score.accuracy}%</div>
              <WordFeedback words={attempt.score.words} />
              <p className="text-base font-bold text-slate-400">👂 “{attempt.heard}”</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="ghost" onClick={() => speak(attempt.option.say, { ...KID_VOICE, rate: 0.75 })}>
                  <Volume2 /> Listen
                </Button>
                <Button variant="warm" onClick={() => { setPhase("turn"); setBubble(scene.line); }}>
                  <RotateCcw /> Again
                </Button>
                <Button variant="success" onClick={() => advance(attempt.option, bestStars)}>
                  Next <ArrowRight />
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "done" && (
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6 flex w-full max-w-xl flex-col items-center gap-5 rounded-[2rem] bg-white p-8 text-center shadow-2xl">
              <div className="text-6xl">🏆</div>
              <h2 className="text-4xl font-black text-slate-800">Quest complete!</h2>
              <Stars value={trophy} max={3} size="text-6xl" />
              <p className="text-2xl font-black text-amber-600">⭐ +{total}</p>
              <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.6, type: "spring" }} className="flex flex-col items-center rounded-3xl bg-amber-50 px-8 py-4">
                <span className="text-7xl">{world.sticker.emoji}</span>
                <span className="text-xl font-extrabold text-amber-700">New sticker: {world.sticker.name}!</span>
              </motion.div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="warm" size="lg" onClick={restart}><RotateCcw /> Play again</Button>
                <Link href="/" className="inline-flex min-h-[60px] items-center gap-2 rounded-2xl bg-lime-500 px-7 text-xl font-bold text-white shadow-[0_5px_0_0_#4d7c0f]">🗺️ More quests</Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </main>
  );
}
