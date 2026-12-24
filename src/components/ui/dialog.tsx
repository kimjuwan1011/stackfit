"use client";

import { X } from "lucide-react";
import { Dialog as Radix } from "radix-ui";
import { useState, type ReactNode } from "react";

export const Dialog = Radix.Root;
export const DialogClose = Radix.Close;

export function DialogContent({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  // 여는 버튼이 창 밖에 있어 Radix가 돌아갈 곳을 모른다. 열기 직전의 초점을 기억해 두었다가 돌려준다.
  const [opener] = useState(() => (typeof document === "undefined" ? null : document.activeElement));
  return (
    <Radix.Portal>
      <Radix.Overlay className="fixed inset-0 z-50 bg-ink/45" />
      <Radix.Content
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
        }}
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-md bg-surface shadow-2xl sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[640px] sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <Radix.Title className="text-xl">{title}</Radix.Title>
            <Radix.Description className="mt-1 text-sm text-muted">{description}</Radix.Description>
          </div>
          <Radix.Close
            aria-label="닫기"
            className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-primary-soft hover:text-primary"
          >
            <X className="size-5" aria-hidden />
          </Radix.Close>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </Radix.Content>
    </Radix.Portal>
  );
}
