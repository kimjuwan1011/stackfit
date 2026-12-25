import { useState } from "react";
import type { Conditions } from "@/lib/stack/conditions";

const drafts = new Map<string, Conditions>();

/** 결과를 보고 뒤로 돌아왔을 때 고르던 조건이 남아 있게 한다. 새로고침하면 처음 값으로 돌아간다. */
export function useDraft(key: string, initial: Conditions) {
  const [conditions, setConditions] = useState(() => drafts.get(key) ?? initial);
  return [
    conditions,
    (next: Conditions) => {
      drafts.set(key, next);
      setConditions(next);
    },
  ] as const;
}
