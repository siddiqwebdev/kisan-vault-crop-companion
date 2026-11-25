import { useSyncExternalStore } from "react";
import type { KisanUserProfile } from "./types";

const KEY = "kv-kisan-user";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedUser: KisanUserProfile | null = null;

function readSnapshot(): KisanUserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    cachedUser = raw ? (JSON.parse(raw) as KisanUserProfile) : null;
    return cachedUser;
  } catch {
    return null;
  }
}

export function setKisanUser(user: KisanUserProfile | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      const raw = JSON.stringify(user);
      window.localStorage.setItem(KEY, raw);
      cachedRaw = raw;
      cachedUser = user;
    } else {
      window.localStorage.removeItem(KEY);
      cachedRaw = null;
      cachedUser = null;
    }
  } catch {
    // ignore storage errors
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function useKisanSession() {
  return useSyncExternalStore(subscribe, readSnapshot, () => null);
}