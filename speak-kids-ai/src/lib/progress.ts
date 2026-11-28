"use client";
import { useSyncExternalStore } from "react";

/**
 * Progress persistence. Stage 1: localStorage. Stage 3: implement
 * ProgressRepository with Supabase (table `kids_progress`, one JSON row per child profile)
 * and swap `repo` below — components only use the hook + actions.
 */
export interface KidsProgress {
  version: 1;
  totalStars: number;
  worldBest: Record<string, number>; // best stars per world run
  worldRuns: Record<string, number>;
  stickers: string[];
  soundBest: Record<string, number>; // `${soundId}:${itemIndex}` → best stars
  chunks: string[]; // speech patterns the child has used ("Can I have …?")
  weakSounds: Record<string, number>; // soundId → times it was unclear (Sound Lab suggestions)
  lessonDays: string[]; // YYYY-MM-DD of finished lessons (short daily sessions)
  updatedAt: string;
}

const EMPTY: KidsProgress = {
  version: 1, totalStars: 0, worldBest: {}, worldRuns: {}, stickers: [], soundBest: {}, chunks: [], weakSounds: {}, lessonDays: [], updatedAt: "",
};

export interface ProgressRepository {
  load(): KidsProgress;
  save(p: KidsProgress): void;
}

const KEY = "speakkids.progress.v1";

class LocalStorageRepository implements ProgressRepository {
  load(): KidsProgress {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    } catch {
      return EMPTY;
    }
  }
  save(p: KidsProgress) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full / private mode */ }
  }
}

const repo: ProgressRepository = new LocalStorageRepository();
let state: KidsProgress | null = null;
const listeners = new Set<() => void>();

function get(): KidsProgress {
  if (state === null) state = typeof window === "undefined" ? EMPTY : repo.load();
  return state;
}

function set(updater: (p: KidsProgress) => KidsProgress) {
  state = { ...updater(get()), updatedAt: new Date().toISOString() };
  repo.save(state);
  listeners.forEach((l) => l());
}

export function useProgress(): KidsProgress {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    get,
    () => EMPTY,
  );
}

export const progressActions = {
  addStars(n: number) {
    set((p) => ({ ...p, totalStars: p.totalStars + n }));
  },
  finishWorld(worldId: string, stars: number, stickerId: string) {
    set((p) => ({
      ...p,
      worldBest: { ...p.worldBest, [worldId]: Math.max(p.worldBest[worldId] ?? 0, stars) },
      worldRuns: { ...p.worldRuns, [worldId]: (p.worldRuns[worldId] ?? 0) + 1 },
      stickers: p.stickers.includes(stickerId) ? p.stickers : [...p.stickers, stickerId],
    }));
  },
  recordSound(soundId: string, index: number, stars: number) {
    const k = `${soundId}:${index}`;
    set((p) => {
      const prev = p.soundBest[k] ?? 0;
      const weak = p.weakSounds[soundId] ?? 0;
      return {
        ...p,
        weakSounds: stars >= 4 && weak > 0 ? { ...p.weakSounds, [soundId]: weak - 1 } : p.weakSounds,
        totalStars: p.totalStars + Math.max(0, stars - prev),
        soundBest: { ...p.soundBest, [k]: Math.max(prev, stars) },
      };
    });
  },
  finishLesson(chunks: string[], weak: string[]) {
    const today = dayKey(new Date());
    set((p) => ({
      ...p,
      chunks: Array.from(new Set([...p.chunks, ...chunks])),
      weakSounds: weak.reduce((acc, s) => ({ ...acc, [s]: (acc[s] ?? 0) + 1 }), { ...p.weakSounds }),
      lessonDays: p.lessonDays.includes(today) ? p.lessonDays : [...p.lessonDays, today].slice(-60),
    }));
  },
  unlockSticker(id: string) {
    set((p) => (p.stickers.includes(id) ? p : { ...p, stickers: [...p.stickers, id] }));
  },
  reset() {
    set(() => EMPTY);
  },
};

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Consecutive days with a finished lesson, ending today or yesterday. */
export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
