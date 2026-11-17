import { useSyncExternalStore } from "react";
import { emptyLoc, type LocValue } from "@/components/market/ui";

/** Device-remembered search location shared by the header picker, hero search and Offers Window. */
const KEY = "kv-location";
let cache: LocValue | null = null;
const subs = new Set<() => void>();

function read(): LocValue {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = raw && typeof raw === "object" ? { ...emptyLoc, ...Object.fromEntries(Object.entries(raw).filter(([k, v]) => k in emptyLoc && typeof v === "string")) } : emptyLoc;
  } catch { cache = emptyLoc; }
  return cache!;
}

export function setSavedLocation(v: LocValue) {
  cache = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage optional */ }
  subs.forEach((f) => f());
}

export function useSavedLocation(): [LocValue, (v: LocValue) => void] {
  const v = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read, () => emptyLoc);
  return [v, setSavedLocation];
}
