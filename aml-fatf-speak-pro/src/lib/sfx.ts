"use client";
/**
 * Restrained call sound design for Speak Pro, synthesized with the Web Audio API.
 * Short, low-volume cues only — no music in a business product.
 */
import { useSyncExternalStore } from "react";

const KEY = "amlspeak.sound.v1";
let enabled = true;
let loaded = false;
const listeners = new Set<() => void>();

const get = () => {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try { enabled = localStorage.getItem(KEY) !== "off"; } catch { /* ignore */ }
  }
  return enabled;
};

export function useSoundEnabled(): boolean {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, get, () => true);
}

export function toggleSound() {
  enabled = !get();
  try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

let ctx: AudioContext | null = null;
let bus: GainNode | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    bus = ctx.createGain();
    bus.gain.value = 0.35;
    bus.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, start: number, dur: number, gain = 0.2, type: OscillatorType = "sine") {
  const c = audio();
  if (!c || !bus) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  g.gain.setValueAtTime(gain, start + Math.max(0.02, dur - 0.04));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(bus);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function play(fn: (t: number) => void) {
  if (!get()) return;
  const c = audio();
  if (c) fn(c.currentTime + 0.01);
}

export const callSfx = {
  /** ringback: two short dual-tone rings (~1.6s); resolves when finished */
  ring: () =>
    new Promise<void>((resolve) => {
      if (!get()) return resolve();
      play((t) => {
        for (const off of [0, 0.9]) {
          tone(440, t + off, 0.55, 0.12);
          tone(480, t + off, 0.55, 0.12);
        }
      });
      setTimeout(resolve, 1600);
    }),
  connect: () => play((t) => { tone(660, t, 0.09, 0.15); tone(990, t + 0.09, 0.14, 0.15); }),
  incoming: () => play((t) => { tone(1046, t, 0.12, 0.07); tone(1318, t + 0.07, 0.18, 0.05); }),
  sent: () => play((t) => tone(1500, t, 0.05, 0.06, "triangle")),
  hint: () => play((t) => { tone(880, t, 0.08, 0.08, "triangle"); tone(1175, t + 0.07, 0.12, 0.08, "triangle"); }),
  hangup: () => play((t) => { [620, 520, 420].forEach((f, i) => tone(f, t + i * 0.16, 0.13, 0.13)); }),
};
