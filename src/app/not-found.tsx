import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요" };

export default function NotFound() {
  return (
    <div className="shell max-w-[720px] py-16">
      <h1 className="text-3xl">페이지를 찾을 수 없어요</h1>
      <p className="mt-3 text-muted">주소가 바뀌었거나 잘못 입력했을 수 있어요.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/builder">조합 만들기</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/tools">도구 목록 보기</Link>
        </Button>
      </div>
    </div>
  );
}
