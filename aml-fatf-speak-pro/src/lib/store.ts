"use client";
import { useSyncExternalStore } from "react";
import type { Session } from "./types";

/**
 * Persistence (Stage 1: localStorage). Stage 3: implement `Repository` with Supabase
 * tables `sessions` (jsonb messages + analysis) and `glossary_progress`, RLS by auth.uid().
 */
export interface ProState {
  version: 1;
  sessions: Session[];
  learnedTerms: string[];
}

export interface Repository {
  load(): ProState;
  save(s: ProState): void;
}

const EMPTY: ProState = { version: 1, sessions: [], learnedTerms: [] };
const KEY = "amlspeak.state.v1";

class LocalRepository implements Repository {
  load(): ProState {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    } catch {
      return EMPTY;
    }
  }
  save(s: ProState) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ }
  }
}

const repo: Repository = new LocalRepository();
let state: ProState | null = null;
const listeners = new Set<() => void>();

const get = () => (state ??= typeof window === "undefined" ? EMPTY : repo.load());
function set(fn: (s: ProState) => ProState) {
  state = fn(get());
  repo.save(state);
  listeners.forEach((l) => l());
}

export function useStore(): ProState {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, get, () => EMPTY);
}

/** True after hydration — lets pages distinguish "loading" from "empty". */
export function useHydrated(): boolean {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

export const actions = {
  saveSession(session: Session) {
    set((s) => ({ ...s, sessions: [session, ...s.sessions.filter((x) => x.id !== session.id)].slice(0, 100) }));
  },
  deleteSession(id: string) {
    set((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }));
  },
  toggleLearned(termId: string) {
    set((s) => ({ ...s, learnedTerms: s.learnedTerms.includes(termId) ? s.learnedTerms.filter((t) => t !== termId) : [...s.learnedTerms, termId] }));
  },
  reset() {
    set(() => EMPTY);
  },
};
