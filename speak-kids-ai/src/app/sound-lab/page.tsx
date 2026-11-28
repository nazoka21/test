"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2 } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { Stars } from "@/components/Stars";
import { MicButton } from "@/components/MicButton";
import { MicNotice } from "@/components/MicNotice";
import { WordFeedback } from "@/components/WordFeedback";
import { MouthDiagram } from "@/components/MouthDiagram";
import { Button } from "@/components/ui/button";
import { MASTERY_STARS, SOUNDS } from "@/data/sounds";
import { progressActions, useProgress } from "@/lib/progress";
import { scorePhrase, type PhraseScore } from "@/lib/scoring";
import { speak } from "@/lib/speech";
import { sfx } from "@/lib/sfx";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { cn } from "@/lib/utils";

export default function SoundLabPage() {
  const p = useProgress();
  const [soundId, setSoundId] = useState<string>(SOUNDS[0].id);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<{ score: PhraseScore; heard: string } | null>(null);
  const [newSticker, setNewSticker] = useState<string | null>(null);

  // Deep link from lessons: /sound-lab?s=th-voiceless; otherwise start with the most-needed sound.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("s");
    const weakest = Object.entries(p.weakSounds).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0]?.[0];
    const pick = SOUNDS.find((s) => s.id === fromUrl) ?? SOUNDS.find((s) => s.id === weakest);
    if (pick) setSoundId(pick.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sound = SOUNDS.find((s) => s.id === soundId)!;
  const item = sound.items[index];

  const voice = useVoiceInput(({ text, confidence }) => {
    const score = scorePhrase(item.text, text, confidence);
    setResult({ score, heard: text });
    if (score.stars >= 3) sfx.stars(score.stars); else sfx.tryAgain();
    progressActions.recordSound(sound.id, index, score.stars);
  });

  // Unlock sticker when every item of the sound reaches mastery.
  useEffect(() => {
    for (const s of SOUNDS) {
      const mastered = s.items.every((_, i) => (p.soundBest[`${s.id}:${i}`] ?? 0) >= MASTERY_STARS);
      if (mastered && !p.stickers.includes(s.sticker.id)) {
        progressActions.unlockSticker(s.sticker.id);
        setNewSticker(s.sticker.emoji);
        setTimeout(() => { sfx.fanfare(); setTimeout(() => sfx.sparkle(), 1300); }, 900);
      }
    }
  }, [p.soundBest, p.stickers]);

  const choose = (id: string, i = 0) => { setSoundId(id); setIndex(i); setResult(null); };
  const blocked = voice.supported === false || voice.error === "not-allowed";

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-400 to-fuchsia-700">
      <div className="mx-auto max-w-4xl pb-10">
        <TopBar />
        <h1 className="text-center text-4xl font-black text-white drop-shadow">🧪 Sound Lab</h1>

        <div className="flex flex-wrap justify-center gap-3 p-4">
          {SOUNDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => choose(s.id)}
              className={cn(
                "flex min-h-[56px] items-center gap-2 rounded-2xl px-4 text-xl font-black shadow-[0_4px_0_0_rgba(0,0,0,.2)] transition",
                s.id === soundId ? "bg-white text-fuchsia-700" : "bg-white/30 text-white",
              )}
            >
              {s.ipa} {p.stickers.includes(s.sticker.id) ? s.sticker.emoji : (p.weakSounds[s.id] ?? 0) > 0 ? "👀" : ""}
            </button>
          ))}
        </div>

        <div className="mx-4 flex flex-col items-center gap-5 rounded-[2rem] bg-white/95 p-6 shadow-xl">
          <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-fuchsia-50 p-3 sm:flex-row sm:justify-center">
            <MouthDiagram sound={sound.id} size={170} />
            <div className="text-center sm:text-left">
              <div className="text-2xl font-black text-fuchsia-800">{sound.image}</div>
              <div className="text-xl font-bold text-fuchsia-700">{sound.tipEmoji} {sound.tip}</div>
            </div>
          </div>

          <div className="flex gap-2">
            {sound.items.map((it, i) => (
              <button
                key={it.text}
                type="button"
                onClick={() => choose(sound.id, i)}
                aria-label={it.text}
                className={cn("flex h-14 w-14 items-center justify-center rounded-2xl text-3xl", i === index ? "bg-fuchsia-500 ring-4 ring-fuchsia-200" : "bg-slate-100")}
              >
                {(p.soundBest[`${sound.id}:${i}`] ?? 0) >= MASTERY_STARS ? "✅" : it.emoji}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={item.text} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} className="flex flex-col items-center gap-2">
              <span className="text-8xl">{item.emoji}</span>
              <span className="text-center text-5xl font-black text-slate-800">{item.text}</span>
              <Stars value={p.soundBest[`${sound.id}:${index}`] ?? 0} size="text-2xl" animate={false} />
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-start justify-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <Button variant="ghost" className="h-24 w-24 rounded-full text-4xl" aria-label="Listen" onClick={() => speak(item.text, { rate: 0.7, pitch: 1.1 })}>
                <Volume2 className="h-10 w-10" />
              </Button>
              <span className="text-lg font-bold text-slate-500">🐢 Listen</span>
            </div>
            {!blocked && (
              <MicButton listening={voice.status === "listening"} onClick={voice.toggle} />
            )}
          </div>
          {blocked && <MicNotice kind={voice.error === "not-allowed" ? "not-allowed" : "unsupported"} />}
          {voice.error && !blocked && voice.status !== "listening" && <MicNotice kind={voice.error} />}

          {result && voice.status !== "listening" && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-3">
              <Stars value={result.score.stars} />
              <WordFeedback words={result.score.words} />
              <p className="text-base font-bold text-slate-400">👂 “{result.heard}”</p>
              {index < sound.items.length - 1 && (
                <Button variant="success" onClick={() => choose(sound.id, index + 1)}>Next ➡️</Button>
              )}
            </motion.div>
          )}
        </div>

        <AnimatePresence>
          {newSticker && (
            <motion.button
              type="button"
              onClick={() => setNewSticker(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/50"
            >
              <motion.span initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} className="text-[140px]">{newSticker}</motion.span>
              <span className="rounded-2xl bg-white px-6 py-3 text-3xl font-black text-fuchsia-700">New sticker! 🎉</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
