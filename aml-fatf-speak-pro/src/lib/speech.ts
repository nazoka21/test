"use client";
/**
 * Browser speech layer (Stage 1): Web Speech API for recognition + synthesis.
 * Stage 2 swaps the implementation behind the same functions for server-side
 * STT/TTS (Whisper / Realtime / ElevenLabs / Azure) via Next.js route handlers.
 */

/* Minimal typings — the Web Speech API is not in lib.dom for all TS versions. */
interface SpeechRecognitionAlternativeLike { transcript: string; confidence: number }
interface SpeechRecognitionResultLike { isFinal: boolean; length: number; [i: number]: SpeechRecognitionAlternativeLike }
interface SpeechRecognitionEventLike { resultIndex: number; results: { length: number; [i: number]: SpeechRecognitionResultLike } }
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  return getCtor() !== null;
}

export function isSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export type RecognitionErrorKind = "not-allowed" | "no-speech" | "network" | "unsupported" | "other";

export interface RecognizerHandlers {
  onInterim?: (text: string) => void;
  onFinal: (text: string, confidence: number) => void;
  onError?: (kind: RecognitionErrorKind, raw: string) => void;
  onEnd?: () => void;
}

export interface Recognizer {
  start(): void;
  stop(): void;
  abort(): void;
}

export function createRecognizer(
  handlers: RecognizerHandlers,
  opts: { lang?: string; continuous?: boolean } = {},
): Recognizer | null {
  const Ctor = getCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = opts.lang ?? "en-US";
  rec.continuous = opts.continuous ?? false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalText = "";
  let confSum = 0;
  let confN = 0;

  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      const alt = r[0];
      if (r.isFinal) {
        finalText += (finalText ? " " : "") + alt.transcript.trim();
        // Some browsers report 0 confidence for final results — treat as unknown (0.8).
        confSum += alt.confidence > 0 ? alt.confidence : 0.8;
        confN++;
      } else {
        interim += alt.transcript;
      }
    }
    handlers.onInterim?.((finalText + " " + interim).trim());
  };
  rec.onerror = (e) => {
    const map: Record<string, RecognitionErrorKind> = {
      "not-allowed": "not-allowed",
      "service-not-allowed": "not-allowed",
      "no-speech": "no-speech",
      network: "network",
    };
    handlers.onError?.(map[e.error] ?? "other", e.error);
  };
  rec.onend = () => {
    if (finalText) handlers.onFinal(finalText, confN ? confSum / confN : 0.8);
    finalText = "";
    confSum = 0;
    confN = 0;
    handlers.onEnd?.();
  };

  return {
    start: () => rec.start(),
    stop: () => rec.stop(),
    abort: () => rec.abort(),
  };
}

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (!isSynthesisSupported()) return null;
  if (cachedVoice && cachedVoice.lang.startsWith(lang.slice(0, 2))) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.filter((v) => v.lang === lang);
  const preferred =
    exact.find((v) => /natural|neural|google|samantha|aria|jenny/i.test(v.name)) ?? exact[0] ??
    voices.find((v) => v.lang.startsWith("en"));
  cachedVoice = preferred ?? null;
  return cachedVoice;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  lang?: string;
}

/** Speaks text; resolves when finished (or immediately if TTS is unavailable). Never rejects. */
export function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!isSynthesisSupported()) return resolve();
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang ?? "en-US";
    u.rate = opts.rate ?? 1;
    u.pitch = opts.pitch ?? 1;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    // Safety timeout so a stuck TTS engine never freezes the UI.
    const timeout = setTimeout(resolve, Math.max(4000, text.length * 120));
    u.onend = () => { clearTimeout(timeout); resolve(); };
    u.onerror = () => { clearTimeout(timeout); resolve(); };
    synth.speak(u);
  });
}

export function stopSpeaking() {
  if (isSynthesisSupported()) window.speechSynthesis.cancel();
}
