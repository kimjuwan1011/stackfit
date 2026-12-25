import { Suspense } from "react";
import { BuilderForm } from "@/components/builder-form";
import { RecentList } from "@/components/recent-list";
import { Skeleton } from "@/components/skeleton";
import { TOOLS } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";
import { freeLimits } from "@/lib/stack/scale-hints";

const LIMITS = freeLimits(TOOLS);

export const metadata = pageMetadata(
  "/builder",
  "팀 조건에 맞는 도구 조합 만들기",
  "팀 인원, 전체 예산, 기간, 필요한 기능을 정하면 공식 요금과 제한을 검사해 쓸 수 있는 협업 도구 조합을 짜 줘요.",
);

export default function BuilderPage() {
  return (
    <div className="shell py-8 lg:py-12">
      <h1 className="text-[1.625rem] leading-snug sm:text-3xl">어떤 프로젝트인가요?</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">
        유형을 고르면 자주 쓰는 조건을 채워 드려요. 다른 부분만 고치세요.
      </p>
      <Suspense fallback={<Skeleton label="입력 화면을 불러오는 중" />}>
        <BuilderForm limits={LIMITS} />
      </Suspense>
      <div className="mt-12 max-w-2xl">
        <RecentList />
      </div>
    </div>
  );
}
