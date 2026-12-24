import { useSyncExternalStore } from "react";
import { z } from "@/lib/zod";

const KEY = "stackfit:recent:v1";
const MAX = 5;

const text = (max: number) => z.string().check(z.maxLength(max));
const recentSchema = z
  .array(z.object({ id: text(60), search: text(1_000), label: text(120) }))
  .check(z.maxLength(MAX));
export type Recent = z.infer<typeof recentSchema>[number];

const EMPTY: Recent[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Recent[] } = { raw: null, value: EMPTY };

// 사생활 보호 모드처럼 저장소가 막힌 브라우저에서는 조용히 빈 목록으로 동작한다.
function read(): Recent[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = recentSchema.safeParse(JSON.parse(raw ?? "[]"));
    if (parsed.success) value = parsed.data;
  } catch {
    // 깨진 값은 없는 것으로 본다. 다음 저장 때 덮어쓴다.
  }
  cache = { raw, value };
  return value;
}

function write(next: Recent[]) {
  try {
    if (next.length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return;
  }
  listeners.forEach((notify) => notify());
}

export const saveRecent = (entry: Recent) =>
  write([entry, ...read().filter((r) => r.id !== entry.id && r.search !== entry.search)].slice(0, MAX));
export const removeRecent = (id: string) => write(read().filter((r) => r.id !== id));
export const clearRecent = () => write([]);

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export const useRecent = () => useSyncExternalStore(subscribe, read, () => EMPTY);
