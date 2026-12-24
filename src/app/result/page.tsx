import type { Metadata } from "next";
import { ResultView } from "@/components/result/result-view";
import { DATASET, EXCHANGE, SNAPSHOT } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  ...pageMetadata(
    "/result",
    "우리 팀 도구 조합 검사 결과",
    "팀 인원, 예산, 기간에 맞춰 공식 요금과 제한을 검사한 협업 도구 조합이에요. 조건을 바꾸면 바로 다시 계산해요.",
  ),
  // 조건마다 주소가 무한히 생기므로 검색에는 올리지 않는다.
  robots: { index: false, follow: true },
};

// 공유 링크를 폰에서 열었을 때 JS를 다 받기 전에도 결과가 보이도록 이 화면만 요청마다 서버에서 그린다.
// 외부 호출 없이 저장된 자료로 계산만 한다.
export const dynamic = "force-dynamic";

const QUESTIONS = Object.fromEntries(SNAPSHOT.questions.map((q) => [q.slug, q.text]));

export default function ResultPage() {
  return (
    <div className="shell py-8 lg:py-10">
      <ResultView data={DATASET} exchange={EXCHANGE} weekStart={SNAPSHOT.weekStart} questions={QUESTIONS} />
    </div>
  );
}
