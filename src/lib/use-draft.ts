import { useSyncExternalStore } from "react";
import type { Conditions } from "@/lib/stack/conditions";

const drafts = new Map<string, Conditions>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * 결과를 보고 뒤로 돌아왔을 때 고르던 조건이 남아 있게 한다. 새로고침하면 처음 값으로 돌아간다.
 * 같은 key를 쓰는 입력은 서로 같은 조건을 본다. initial은 그릴 때마다 같은 객체여야 한다.
 */
export function useDraft(key: string, initial: Conditions) {
  const conditions = useSyncExternalStore(
    subscribe,
    () => drafts.get(key) ?? initial,
    () => initial,
  );
  return [
    conditions,
    (next: Conditions) => {
      drafts.set(key, next);
      listeners.forEach((notify) => notify());
    },
  ] as const;
}
