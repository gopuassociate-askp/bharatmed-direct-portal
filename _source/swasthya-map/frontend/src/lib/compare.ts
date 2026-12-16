import { useSyncExternalStore } from "react";

// One shared list for the whole app, so every card and the header stay in sync.
const KEY = import.meta.env.MODE === "pages" ? "swasthya_compare_ids_v2" : "swasthya_compare_ids";
const listeners = new Set<() => void>();

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

let current: string[] = load();

function set(next: string[]) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useCompareIds() {
  const ids = useSyncExternalStore(subscribe, () => current);
  const toggle = (id: string) =>
    set(current.includes(id) ? current.filter((x) => x !== id) : current.length >= 4 ? current : [...current, id]);
  const clear = () => set([]);
  return { ids, toggle, clear };
}
