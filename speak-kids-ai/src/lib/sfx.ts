"use client";
/**
 * Sound design for SpeakKids — fully synthesized with the Web Audio API (no audio assets,
 * no licensing). Two channels with independent toggles: SFX and background music.
 * Rules: music is ducked while the character speaks and paused while the mic listens,
 * so it never interferes with speech recognition.
 */
import { useSyncExternalStore } from "react";

type Wave = OscillatorType;

/* ---------------- settings (persisted) ---------------- */
interface SoundSettings { sfx: boolean; music: boolean }
const KEY = "speakkids.sound.v1";
let settings: SoundSettings = { sfx: true, music: true };
let loaded = false;
const listeners = new Set<() => void>();

function loadSettings() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { settings = { ...settings, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* ignore */ }
}
function saveSettings(next: SoundSettings) {
  settings = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
const getSettings = () => { loadSettings(); return settings; };
const SERVER: SoundSettings = { sfx: true, music: true };

export function useSoundSettings(): SoundSettings {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, getSettings, () => SERVER);
}

export function toggleSfx() { saveSettings({ ...getSettings(), sfx: !getSettings().sfx }); }
export function toggleMusic() {
  const on = !getSettings().music;
  saveSettings({ ...getSettings(), music: on });
  if (on && music.theme) music.start(music.theme); else music.stop(false);
}

/* ---------------- audio graph ---------------- */
let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.5;
    sfxBus.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = MUSIC_LEVEL;
    musicBus.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function note(
  freq: number, start: number, dur: number,
  { type = "sine" as Wave, gain = 0.3, bus = "sfx" as "sfx" | "music", slideTo }: { type?: Wave; gain?: number; bus?: "sfx" | "music"; slideTo?: number } = {},
) {
  const c = audio();
  if (!c) return;
  const out = bus === "sfx" ? sfxBus! : musicBus!;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noise(start: number, dur: number, from: number, to: number, gain = 0.2) {
  const c = audio();
  if (!c) return;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, start);
  f.frequency.exponentialRampToValueAtTime(to, start + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(g).connect(sfxBus!);
  src.start(start);
}

const N = (semitonesFromA4: number) => 440 * Math.pow(2, semitonesFromA4 / 12);
// handy pitches
const C5 = N(3), D5 = N(5), E5 = N(7), G5 = N(10), A5 = N(12), C6 = N(15), E6 = N(19), G6 = N(22);

function play(fn: (t: number) => void) {
  if (!getSettings().sfx) return;
  const c = audio();
  if (c) fn(c.currentTime + 0.01);
}

/* ---------------- sound effects ---------------- */
export const sfx = {
  tap: () => play((t) => note(880, t, 0.07, { type: "triangle", gain: 0.18, slideTo: 1320 })),
  micOn: () => play((t) => { note(E5, t, 0.1, { type: "sine", gain: 0.25 }); note(A5, t + 0.08, 0.14, { type: "sine", gain: 0.25 }); }),
  micOff: () => play((t) => { note(A5, t, 0.1, { type: "sine", gain: 0.2 }); note(E5, t + 0.08, 0.14, { type: "sine", gain: 0.2 }); }),
  /** one bright "ding" per earned star, rising */
  stars: (count: number) => play((t) => {
    const scale = [C6, D5 * 2, E6, G6, C6 * 2];
    for (let i = 0; i < count; i++) {
      note(scale[i], t + 0.12 + i * 0.13, 0.35, { type: "triangle", gain: 0.25 });
      note(scale[i] * 2, t + 0.12 + i * 0.13, 0.2, { type: "sine", gain: 0.06 });
    }
  }),
  tryAgain: () => play((t) => { note(G5, t, 0.18, { type: "sine", gain: 0.22, slideTo: E5 }); note(E5, t + 0.18, 0.28, { type: "sine", gain: 0.2, slideTo: C5 }); }),
  whoosh: () => play((t) => noise(t, 0.45, 400, 3200, 0.22)),
  sparkle: () => play((t) => { [E6, G6, C6 * 2, E6 * 2, G6 * 2].forEach((f, i) => note(f, t + i * 0.06, 0.25, { type: "sine", gain: 0.12 })); }),
  fanfare: () => play((t) => {
    const seq: [number, number, number][] = [[C5, 0, 0.14], [E5, 0.14, 0.14], [G5, 0.28, 0.14], [C6, 0.42, 0.5], [G5, 0.62, 0.12], [C6, 0.76, 0.7]];
    seq.forEach(([f, d, len]) => { note(f, t + d, len, { type: "square", gain: 0.09 }); note(f / 2, t + d, len, { type: "triangle", gain: 0.15 }); });
  }),
  pop: () => play((t) => note(600, t, 0.09, { type: "sine", gain: 0.25, slideTo: 1200 })),
};

/* ---------------- background music ---------------- */
const MUSIC_LEVEL = 0.16;

export interface MusicTheme {
  bpm: number;
  lead: Wave;
  /** 16-step patterns; numbers are semitones from A4, null = rest */
  melody: (number | null)[];
  bass: (number | null)[];
}

export const THEMES: Record<string, MusicTheme> = {
  // dreamy, floaty — Space
  space: { bpm: 92, lead: "sine",
    melody: [7, null, 14, null, 12, null, 10, null, 7, null, 5, null, 7, null, null, null],
    bass: [-14, null, null, null, -9, null, null, null, -12, null, null, null, -7, null, null, null] },
  // pentatonic, gentle — Forest
  forest: { bpm: 100, lead: "triangle",
    melody: [3, 5, 7, null, 10, null, 7, 5, 3, null, 0, null, 3, null, null, null],
    bass: [-21, null, -14, null, -16, null, -9, null, -19, null, -12, null, -21, null, -14, null] },
  // bouncy — Pet Shop
  pets: { bpm: 116, lead: "square",
    melody: [3, null, 7, 10, null, 7, 3, null, 5, null, 8, 12, null, 8, 5, null],
    bass: [-21, null, -9, null, -21, null, -9, null, -19, null, -7, null, -19, null, -7, null] },
};

const music = {
  theme: null as MusicTheme | null,
  timer: 0 as ReturnType<typeof setInterval> | 0,
  step: 0,
  nextTime: 0,
  paused: false,

  start(theme: MusicTheme) {
    this.theme = theme;
    if (!getSettings().music) return;
    const c = audio();
    if (!c) return;
    this.stop(false);
    this.step = 0;
    this.nextTime = c.currentTime + 0.1;
    musicBus!.gain.setTargetAtTime(this.paused ? 0 : MUSIC_LEVEL, c.currentTime, 0.2);
    // look-ahead scheduler: robust to timer jitter
    this.timer = setInterval(() => {
      const th = this.theme;
      if (!th || !ctx) return;
      const stepDur = 60 / th.bpm / 2; // eighth notes
      while (this.nextTime < ctx.currentTime + 0.25) {
        const i = this.step % 16;
        const m = th.melody[i];
        const b = th.bass[i];
        if (m !== null) note(N(m), this.nextTime, stepDur * 1.6, { type: th.lead, gain: th.lead === "square" ? 0.07 : 0.16, bus: "music" });
        if (b !== null) note(N(b), this.nextTime, stepDur * 2.5, { type: "triangle", gain: 0.2, bus: "music" });
        this.step++;
        this.nextTime += stepDur;
      }
    }, 60);
  },

  stop(forget = true) {
    if (this.timer) clearInterval(this.timer);
    this.timer = 0;
    if (forget) this.theme = null;
  },
};

export const bgm = {
  start: (themeId: string) => { const th = THEMES[themeId]; if (th) music.start(th); },
  stop: () => music.stop(),
  /** level: 1 = normal, 0.35 = ducked under speech, 0 = silent (mic listening) */
  level: (level: number) => {
    music.paused = level === 0;
    if (ctx && musicBus) musicBus.gain.setTargetAtTime(MUSIC_LEVEL * level, ctx.currentTime, 0.15);
  },
};
