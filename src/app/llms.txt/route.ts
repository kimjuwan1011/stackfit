import { mentioned } from "@/components/audit-table";
import { VERDICT_LABEL } from "@/components/mark";
import { AUDITS, CAPABILITIES, findTool, modelName, SNAPSHOT, TOOLS } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** AI 검색이 읽기 쉬운 요약. 화면에 있는 내용만 담는다. */
export function GET() {
  const audits = AUDITS.map((a) => {
    const found = mentioned(a)
      .map((f) => `${modelName(f.modelId)} "${f.claim}"(${VERDICT_LABEL[f.verdict]})`)
      .join(", ");
    return `- [${findTool(a.tool)?.name} ${a.label}](${SITE_URL}/audit/${a.id}): ${a.officialFact} AI 답변: ${found}`;
  });
  const body = [
    "# STACKFIT",
    "",
    "> AI가 추천한 협업 도구의 무료 인원, 요금, 제한을 공식 자료와 대조하고 팀 조건에 맞는 도구 조합을 계산하는 무료 웹서비스.",
    "",
    `AI 답변 출처: GenRank.com, ${SNAPSHOT.weekStart} 주 측정. 공식 조건은 각 도구 페이지에 출처와 확인일이 있다.`,
    "",
    "## AI 답변 검사 기록",
    ...audits,
    "",
    "## 도구별 공식 조건",
    ...TOOLS.map((t) => `- [${t.name}](${SITE_URL}/tools/${t.slug}): ${t.summary}`),
    "",
    "## 기능별 비교",
    ...CAPABILITIES.map((c) => `- [${c.name}](${SITE_URL}/categories/${c.id})`),
    "",
    "## 기준",
    `- [검사 기준](${SITE_URL}/methodology)`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
