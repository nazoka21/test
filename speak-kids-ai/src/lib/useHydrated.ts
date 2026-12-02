"use client";
import { useSyncExternalStore } from "react";

/** false during SSR / first paint, true after hydration (avoids flashing client-only screens). */
export function useHydrated(): boolean {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}
