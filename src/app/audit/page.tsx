import { AuditMatrix, bySeverity, countVerdict, VerdictLegend } from "@/components/audit-table";
import { GenRankSource } from "@/components/genrank-source";
import { AUDITS, SNAPSHOT } from "@/lib/data";
import { dateKo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";

export const metadata = pageMetadata(
  "/audit",
  "AI가 말한 무료 인원과 요금, 맞는지 검사한 기록",
  `GPT, Claude, Gemini, Google, 네이버 AI가 답한 협업 도구의 무료 인원, 요금, 기능을 공식 자료와 대조한 기록 ${AUDITS.length}건이에요.`,
);

export default function AuditPage() {
  const checked = AUDITS.reduce((n, a) => n + a.findings.filter((f) => f.verdict !== "not_mentioned").length, 0);
  return (
    <div className="shell py-8 lg:py-12">
      <h1 className="text-[1.625rem] leading-snug sm:text-3xl">AI 답변 검사</h1>
      <p className="mt-2 max-w-2xl text-muted">
        AI {SNAPSHOT.models.length}개가 답변에서 말한 무료 인원, 요금, 기능을 공식 자료와 하나씩 대조했어요.{" "}
        {dateKo(SNAPSHOT.weekStart)} 주 답변에서 찾은 문장 {checked}개 중 {countVerdict(AUDITS, "mismatch")}개는 불일치,{" "}
        {countVerdict(AUDITS, "outdated")}개는 이미 바뀐 예전 조건이었어요.
      </p>
      <div className="mt-6 mb-3">
        <VerdictLegend />
      </div>
      <AuditMatrix audits={[...AUDITS].sort(bySeverity)} showQuestion />
      <GenRankSource className="mt-2" />

      <section className="mt-10 max-w-2xl">
        <h2 className="text-xl">이 표를 읽는 법</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
          <li>검사한 것은 도구가 좋은지가 아니라, 답변에 적힌 조건이 지금도 맞는지예요.</li>
          <li>눈에 띈 문장을 골라 검사했어요. AI의 전체 정확도를 뜻하지 않아요.</li>
          <li>답변은 매주 달라져요. 지금 같은 질문을 하면 다르게 답할 수 있어요.</li>
          <li>공식 원문을 열지 못한 조건은 맞거나 틀렸다고 판정하지 않았어요.</li>
        </ul>
        <p className="mt-3 text-sm">
          판정 규칙은 <Link href="/methodology" className="link">검사 기준</Link>에 있어요.
        </p>
      </section>
    </div>
  );
}
