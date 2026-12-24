import type { Metadata } from "next";
import { ResultView } from "@/components/result/result-view";
import { DATASET, EXCHANGE, SNAPSHOT } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";
import { headline } from "@/lib/result-text";
import { optimize } from "@/lib/stack/optimize";
import { parseSearch, toSearch } from "@/lib/stack/share";

// 조건마다 주소가 무한히 생기므로 검색에는 올리지 않는다.
const robots = { index: false, follow: true };

/** 메신저 카드에 이 링크의 실제 결과가 보이게 한다. 주소에도 조건을 남겨야 카드를 눌렀을 때 같은 결과가 열린다. */
export async function generateMetadata({ searchParams }: PageProps<"/result">): Promise<Metadata> {
  const entries = Object.entries(await searchParams).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []));
  const parsed = parseSearch(new URLSearchParams(entries).toString(), DATASET.tools);
  if (!parsed.ok) {
    return {
      ...pageMetadata(
        "/result",
        "우리 팀 도구 조합 검사 결과",
        "팀 인원, 예산, 기간에 맞춰 공식 요금과 제한을 검사한 협업 도구 조합이에요. 조건을 바꾸면 바로 다시 계산해요.",
      ),
      robots,
    };
  }
  const { conditions, selection } = parsed.state;
  const stack = optimize(conditions, selection, DATASET);
  const tools = stack.items.map((i) => i.tool.name).join(", ");
  return {
    ...pageMetadata(
      `/result?${toSearch(parsed.state)}`,
      `${conditions.team}명, ${conditions.months}개월: ${headline(stack, conditions)}`,
      `${tools ? `${tools}. ` : ""}공식 요금과 제한으로 검사한 조합이에요. 눌러서 조건을 바꿔 보세요.`,
    ),
    robots,
  };
}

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
