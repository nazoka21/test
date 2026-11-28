"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BellOff, BellRing, Eye, EyeOff, Lightbulb, Loader2, Mic, PhoneOff, Send, Square, Volume2 } from "lucide-react";
import { getScenario } from "@/data/scenarios";
import { analyzeSession } from "@/lib/analysis";
import { nextReply, openingLine } from "@/lib/roleplay";
import { speak, stopSpeaking } from "@/lib/speech";
import { callSfx, toggleSound, useSoundEnabled } from "@/lib/sfx";
import { actions } from "@/lib/store";
import type { ChatMessage, Difficulty, Session } from "@/lib/types";
import { useAudioLevel } from "@/lib/useAudioLevel";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { cn, uid } from "@/lib/utils";
import { PageHeader } from "./PageHeader";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

const VOICE_ERRORS: Record<string, string> = {
  "not-allowed": "Microphone access was denied. Allow it in the browser settings, or type your answers below.",
  unsupported: "Speech recognition isn't supported in this browser (use Chrome or Edge). You can type your answers.",
  "no-speech": "No speech detected. Try again, closer to the microphone.",
  network: "The speech service is unreachable. Check your connection or type your answer.",
  other: "Speech recognition stopped unexpectedly. Try again or type your answer.",
};

export function RoleplayCall({ scenarioId }: { scenarioId: string }) {
  const scenario = getScenario(scenarioId)!;
  const router = useRouter();
  const [phase, setPhase] = useState<"brief" | "live" | "finishing">("brief");
  const [difficulty, setDifficulty] = useState<Difficulty>("standard");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [turn, setTurn] = useState(0);
  const [probed, setProbed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const session = useRef<{ id: string; startedAt: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const soundOn = useSoundEnabled();
  const msgsRef = useRef<ChatMessage[]>([]);
  msgsRef.current = messages;

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, thinking]);
  useEffect(() => {
    if (phase !== "live") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const voiceRate = difficulty === "strict" ? 1.05 : 0.95;
  const play = useCallback(async (m: ChatMessage) => {
    setSpeakingId(m.id);
    await speak(m.text, { rate: voiceRate });
    setSpeakingId((cur) => (cur === m.id ? null : cur));
  }, [voiceRate]);

  const addCounterpart = useCallback((text: string, turnIndex: number, kind: ChatMessage["kind"]) => {
    const m: ChatMessage = { id: uid("m"), role: "counterpart", text, turnIndex, kind };
    setMessages((prev) => [...prev, m]);
    callSfx.incoming();
    void play(m);
  }, [play]);

  const start = async () => {
    session.current = { id: uid("s"), startedAt: new Date().toISOString() };
    setMessages([]);
    setTurn(0);
    setProbed(false);
    setHintLevel(0);
    setHintsUsed(0);
    setElapsed(0);
    setPhase("live");
    await callSfx.ring();
    callSfx.connect();
    const o = openingLine(scenario, difficulty);
    addCounterpart(o.text, o.turnIndex, o.kind);
  };

  const finish = useCallback((all: ChatMessage[]) => {
    if (!session.current) return;
    stopSpeaking();
    callSfx.hangup();
    setPhase("finishing");
    const s: Session = {
      id: session.current.id,
      scenarioId: scenario.id,
      difficulty,
      startedAt: session.current.startedAt,
      endedAt: new Date().toISOString(),
      messages: all,
      hintsUsed,
    };
    s.analysis = analyzeSession(s, scenario);
    actions.saveSession(s);
    router.push(`/sessions/${s.id}`);
  }, [difficulty, hintsUsed, router, scenario]);

  const submit = useCallback((text: string, meta: Partial<ChatMessage> = {}) => {
    const clean = text.trim();
    if (!clean || thinking || phase !== "live") return;
    stopSpeaking();
    const userMsg: ChatMessage = { id: uid("m"), role: "user", text: clean, turnIndex: turn, ...meta };
    const all = [...msgsRef.current, userMsg];
    setMessages(all);
    callSfx.sent();
    setDraft("");
    setThinking(true);
    const answerSoFar = all.filter((m) => m.role === "user" && m.turnIndex === turn).map((m) => m.text).join(" ");
    const reply = nextReply(scenario, difficulty, turn, answerSoFar, probed);
    // Short latency to feel like a real counterpart; Stage 2 replaces with streaming LLM.
    setTimeout(() => {
      setThinking(false);
      const cm: ChatMessage = { id: uid("m"), role: "counterpart", text: reply.text, turnIndex: reply.turnIndex, kind: reply.kind };
      const withReply = [...all, cm];
      setMessages(withReply);
      callSfx.incoming();
      if (reply.kind === "probe") setProbed(true);
      else { setProbed(false); setHintLevel(0); setTurn(reply.turnIndex); }
      if (reply.done) {
        void speak(reply.text, { rate: voiceRate }).then(() => finish(withReply));
      } else {
        void play(cm);
      }
    }, 700);
  }, [difficulty, finish, phase, play, probed, scenario, thinking, turn, voiceRate]);

  const voice = useVoiceInput(({ text, confidence, durationMs }) => submit(text, { viaVoice: true, confidence, durationMs }), { continuous: true });
  const levels = useAudioLevel(voice.status === "listening", 12);

  const hint = scenario.turns[turn].hint;
  const revealHint = () => {
    callSfx.hint();
    setHintLevel((h) => Math.min(2, h + 1));
    setHintsUsed((n) => n + 1);
  };

  const mmss = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  if (phase === "brief") {
    return (
      <div>
        <PageHeader title={scenario.title} description={scenario.subtitle} />
        <div className="grid gap-6 p-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Briefing</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-700">
              <p><span className="font-medium text-slate-900">Your role: </span>{scenario.yourRole}</p>
              <p><span className="font-medium text-slate-900">Objective: </span>{scenario.brief}</p>
              <div>
                <div className="mb-1 font-medium text-slate-900">Recommendations in scope</div>
                <div className="flex flex-wrap gap-1">{scenario.recs.map((r) => <Badge key={r} variant="rec">{r}</Badge>)}</div>
              </div>
              <div className="flex items-center gap-3 rounded-md bg-slate-50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800 text-sm font-semibold text-white">{scenario.counterpart.initials}</div>
                <div>
                  <div className="font-medium text-slate-900">{scenario.counterpart.name}</div>
                  <div className="text-xs text-slate-500">{scenario.counterpart.title} · {scenario.counterpart.org}</div>
                </div>
              </div>
              <p className="text-xs text-slate-500">{scenario.turns.length} questions · speak (Chrome/Edge) or type · aim for 2–4 sentence answers using precise terminology.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Counterpart style</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {([
                ["standard", "Standard Partner", "Cooperative tone, probes only if an answer is clearly incomplete."],
                ["strict", "Strict Auditor", "Challenging, faster speech, probes whenever key FATF elements are missing."],
              ] as const).map(([id, label, desc]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDifficulty(id)}
                  className={cn("w-full rounded-md border p-3 text-left transition", difficulty === id ? "border-navy-600 bg-navy-50 ring-1 ring-navy-600" : "border-slate-200 hover:bg-slate-50")}
                >
                  <div className="text-sm font-medium text-slate-900">{label}</div>
                  <div className="text-xs text-slate-500">{desc}</div>
                </button>
              ))}
              <Button size="lg" className="w-full" onClick={start}>Start call</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-52px)] flex-col md:h-screen">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800 text-sm font-semibold text-white">{scenario.counterpart.initials}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900">{scenario.counterpart.name}</div>
          <div className="truncate text-xs text-slate-500">{scenario.title} · {difficulty === "strict" ? "Strict Auditor" : "Standard Partner"}</div>
        </div>
        <Badge variant="outline" className="tabular-nums">Q {Math.min(turn + 1, scenario.turns.length)}/{scenario.turns.length}</Badge>
        <Badge variant="outline" className="tabular-nums">{mmss}</Badge>
        <Button variant="outline" size="icon" onClick={toggleSound} aria-label={soundOn ? "Mute call sounds" : "Unmute call sounds"} title={soundOn ? "Call sounds on" : "Call sounds off"}>
          {soundOn ? <BellRing /> : <BellOff />}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShowTranscript((v) => !v)} title="Hide the counterpart's text to train listening">
          {showTranscript ? <EyeOff /> : <Eye />} {showTranscript ? "Hide transcript" : "Show transcript"}
        </Button>
        <Button variant="destructive" size="sm" onClick={() => finish(msgsRef.current)} disabled={phase === "finishing"}>
          {phase === "finishing" ? <Loader2 className="animate-spin" /> : <PhoneOff />} End call
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] rounded-lg px-4 py-2.5 text-sm shadow-sm", m.role === "user" ? "bg-navy-800 text-white" : "border border-slate-200 bg-white text-slate-800")}>
                {m.role === "counterpart" ? (
                  <div className="flex items-start gap-2">
                    <button type="button" onClick={() => play(m)} className="mt-0.5 text-navy-500 hover:text-navy-800" aria-label="Replay">
                      <Volume2 className={cn("h-4 w-4", speakingId === m.id && "animate-pulse text-sky-600")} />
                    </button>
                    {showTranscript ? (
                      <span>{m.kind === "probe" && <Badge variant="warning" className="mr-1">follow-up</Badge>}{m.text}</span>
                    ) : (
                      <span className="italic text-slate-400">Audio only — tap to replay {m.kind === "probe" ? "(follow-up)" : ""}</span>
                    )}
                  </div>
                ) : (
                  <span>{m.text}{m.viaVoice && <Mic className="ml-1 inline h-3 w-3 opacity-60" />}</span>
                )}
              </div>
            </motion.div>
          ))}
          {phase === "live" && messages.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-sm text-slate-500">
              <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 0.9 }} className="flex h-14 w-14 items-center justify-center rounded-full bg-navy-800 font-semibold text-white">{scenario.counterpart.initials}</motion.div>
              Calling {scenario.counterpart.name}…
            </div>
          )}
          {thinking && (
            <div className="flex items-center gap-2 text-xs text-slate-400"><Loader2 className="h-3 w-3 animate-spin" /> {scenario.counterpart.name} is responding…</div>
          )}
          {phase === "finishing" && <div className="text-center text-sm text-slate-500">Call ended. Preparing your analysis…</div>}
          <div ref={bottomRef} />
        </div>

        <aside className="border-t border-slate-200 bg-white p-4 lg:w-80 lg:border-l lg:border-t-0">
          <Button variant="subtle" className="w-full" onClick={revealHint} disabled={hintLevel >= 2 || phase !== "live"}>
            <Lightbulb /> Legal / Compliance Hint {hintLevel > 0 && `(${hintLevel}/2)`}
          </Button>
          <AnimatePresence>
            {hintLevel >= 1 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 space-y-2 overflow-hidden text-sm">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Key terms</div>
                <div className="flex flex-wrap gap-1">{hint.terms.map((t) => <Badge key={t}>{t}</Badge>)}</div>
                {hintLevel >= 2 && (
                  <>
                    <div className="pt-1 text-xs font-medium uppercase tracking-wide text-slate-500">Opening structure</div>
                    <p className="rounded-md bg-amber-50 p-2 text-amber-900">{hint.starter}</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-3 text-xs text-slate-400">Hints give terms and structure, not the full answer. Using more than two per call reduces your register score slightly.</p>
        </aside>
      </div>

      <div className="border-t border-slate-200 bg-white p-3">
        {voice.error && voice.status !== "listening" && (
          <div role="alert" className="mb-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">{VOICE_ERRORS[voice.error] ?? VOICE_ERRORS.other}</div>
        )}
        {voice.status === "listening" && (
          <div className="mb-2 flex items-center gap-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            <span className="flex h-5 items-end gap-0.5" aria-hidden>{levels.map((l, i) => <span key={i} className="w-1 rounded bg-red-500" style={{ height: `${Math.round(l * 20)}px` }} />)}</span>
            <span className="truncate">{voice.interim || "Listening… press stop when you finish your answer."}</span>
          </div>
        )}
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); submit(draft); }}>
          {voice.supported !== false && (
            <Button
              type="button"
              size="icon"
              variant={voice.status === "listening" ? "destructive" : "default"}
              onClick={voice.toggle}
              disabled={thinking || phase !== "live"}
              aria-label={voice.status === "listening" ? "Stop and send" : "Speak"}
            >
              {voice.status === "listening" ? <Square /> : <Mic />}
            </Button>
          )}
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(draft); } }}
            rows={2}
            placeholder={voice.supported === false ? "Type your answer…" : "Speak with the mic, or type your answer…"}
            className="min-h-[44px] flex-1 resize-none rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400"
            disabled={phase !== "live"}
          />
          <Button type="submit" size="icon" disabled={!draft.trim() || thinking || phase !== "live"} aria-label="Send"><Send /></Button>
        </form>
      </div>
    </div>
  );
}
