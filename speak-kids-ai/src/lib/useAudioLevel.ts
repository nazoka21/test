"use client";
import { useEffect, useState } from "react";

/** Live microphone level bars for the waveform. Falls back to a gentle fake wave. */
export function useAudioLevel(active: boolean, bars = 7): number[] {
  const [levels, setLevels] = useState<number[]>(() => Array(bars).fill(0.15));

  useEffect(() => {
    if (!active) { setLevels(Array(bars).fill(0.15)); return; }
    let raf = 0;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let cancelled = false;

    const fake = () => {
      const t = Date.now() / 160;
      setLevels(Array.from({ length: bars }, (_, i) => 0.3 + 0.3 * Math.abs(Math.sin(t + i))));
      raf = requestAnimationFrame(fake);
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          analyser.getByteFrequencyData(data);
          const step = Math.floor(data.length / bars);
          setLevels(Array.from({ length: bars }, (_, i) => Math.max(0.12, Math.min(1, data[i * step + 1] / 200))));
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        fake();
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      ctx?.close().catch(() => {});
    };
  }, [active, bars]);

  return levels;
}
