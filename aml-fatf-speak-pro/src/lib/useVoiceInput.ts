"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createRecognizer, isRecognitionSupported, stopSpeaking, type Recognizer, type RecognitionErrorKind } from "./speech";

export type VoiceStatus = "idle" | "listening";

export interface VoiceResult {
  text: string;
  confidence: number;
  durationMs: number;
}

/**
 * Tap-to-talk voice input. Calls onResult once per utterance.
 * `supported` is resolved after mount to avoid hydration mismatch.
 */
export function useVoiceInput(onResult: (r: VoiceResult) => void, opts: { continuous?: boolean } = {}) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<RecognitionErrorKind | null>(null);
  const recRef = useRef<Recognizer | null>(null);
  const startedAt = useRef(0);
  const cb = useRef(onResult);
  cb.current = onResult;

  useEffect(() => {
    setSupported(isRecognitionSupported());
    return () => recRef.current?.abort();
  }, []);

  const start = useCallback(() => {
    stopSpeaking();
    setError(null);
    setInterim("");
    const rec = createRecognizer(
      {
        onInterim: setInterim,
        onFinal: (text, confidence) => cb.current({ text, confidence, durationMs: Date.now() - startedAt.current }),
        onError: (kind) => setError(kind),
        onEnd: () => { setStatus("idle"); recRef.current = null; },
      },
      { continuous: opts.continuous },
    );
    if (!rec) { setError("unsupported"); return; }
    recRef.current = rec;
    startedAt.current = Date.now();
    try {
      rec.start();
      setStatus("listening");
    } catch {
      setError("other");
    }
  }, [opts.continuous]);

  const stop = useCallback(() => recRef.current?.stop(), []);
  const toggle = useCallback(() => (status === "listening" ? stop() : start()), [status, start, stop]);

  return { supported, status, interim, error, start, stop, toggle, clearError: () => setError(null) };
}
