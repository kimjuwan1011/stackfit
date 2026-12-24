"use client";

import { useLinkStatus } from "next/link";

/** 결과는 서버에서 계산해 오므로, 느린 망에서 눌렀는지 알 수 있게 버튼 글자를 바꾼다. */
export function SubmitLabel() {
  const { pending } = useLinkStatus();
  return <span aria-live="polite">{pending ? "계산하는 중" : "조합 검사하기"}</span>;
}
