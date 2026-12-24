"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/**
 * HTML은 JS보다 먼저 보인다. 그 사이에 고친 값은 화면에만 남고 계산에는 반영되지 않으므로
 * 준비될 때까지 안쪽 입력과 버튼을 잠근다. 링크와 펼치기는 그대로 쓸 수 있다.
 */
export function ReadyGate({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return (
    <fieldset role="presentation" disabled={!ready} className="contents">
      {children}
    </fieldset>
  );
}
