"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="shell max-w-[720px] py-16">
      <h1 className="text-3xl">화면을 보여 주지 못했어요</h1>
      <p className="mt-3 text-muted">다시 시도해도 같으면 조건을 새로 정해 주세요. 입력한 내용은 서버에 저장되지 않아요.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => retry()}>다시 시도</Button>
        <Button asChild variant="outline">
          <Link href="/builder">조건 새로 정하기</Link>
        </Button>
      </div>
    </div>
  );
}
