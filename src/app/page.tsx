import Link from "next/link";
import { AuditSpecimen, bySeverity, countVerdict, mentioned } from "@/components/audit-table";
import { JsonLd } from "@/components/breadcrumbs";
import { OfficialSource } from "@/components/external";
import { GenRankSource } from "@/components/genrank-source";
import { VerdictMark } from "@/components/mark";
import { QuickStart } from "@/components/quick-start";
import { ReadyGate } from "@/components/ready-gate";
import { RecentList } from "@/components/recent-list";
import { TeamGrowthSimulator } from "@/components/team-growth";
import { Button } from "@/components/ui/button";
import { AUDITS, CAPABILITIES, DATASET, findTool, modelName, SNAPSHOT, TOOLS } from "@/lib/data";
import { genrankQuestion } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { PRESETS } from "@/lib/stack/conditions";
import { teamGrowth } from "@/lib/stack/team-growth";

const DESCRIPTION =
  "AI가 말한 무료 인원과 요금을 공식 자료와 대조하고, 팀 인원, 예산, 기간에 맞는 협업 도구 조합을 짜 줘요. 로그인 없이 바로 쓸 수 있어요.";

export const metadata = {
  ...pageMetadata("/", "STACKFIT | AI가 추천한 도구, 우리 팀도 쓸 수 있을까", DESCRIPTION),
  title: { absolute: "STACKFIT | AI가 추천한 도구, 우리 팀도 쓸 수 있을까" },
};

const GROWTH = CAPABILITIES.map((c) => ({ id: c.id, growth: teamGrowth(c, PRESETS.school.conditions, DATASET, SNAPSHOT) })).filter(
  ({ growth }) => growth.tools.length > 0,
);

export default function Home() {
  const specimen = AUDITS.find((a) => a.id === "asana-free-members-budget")!;
  const question = SNAPSHOT.questions.find((q) => q.slug === specimen.questionSlug)!;
  const source = findTool(specimen.tool)!.sources.find((s) => s.id === specimen.officialSource)!;

  const wrong = AUDITS.filter((a) => a.findings.some((f) => f.verdict === "mismatch" || f.verdict === "outdated")).sort(bySeverity);
  // 메인에는 도구마다 하나씩만 보여 주고, 나머지는 검사 기록에서 보게 한다.
  const samples = wrong.filter((a, i) => wrong.findIndex((b) => b.tool === a.tool) === i);

  return (
    <div className="shell">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "STACKFIT",
          url: SITE_URL,
          description: DESCRIPTION,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          inLanguage: "ko",
          isAccessibleForFree: true,
        }}
      />

      <div className="grid items-start gap-x-12 gap-y-10 py-8 lg:grid-cols-[1fr_1.05fr] lg:py-12">
        <div>
          <h1 className="text-[1.625rem] leading-snug sm:text-3xl">AI가 추천한 도구, 우리 팀도 쓸 수 있을까요?</h1>
          <p className="mt-3 text-muted">
            AI가 말한 무료 인원과 요금이 맞는지 공식 자료로 검사하고, 우리 팀이 실제로 쓸 수 있는 조합을 짜 줘요.
          </p>
          <div className="mt-6">
            <ReadyGate>
              <QuickStart />
            </ReadyGate>
          </div>
        </div>

        <section aria-labelledby="specimen-title" className="sheet lg:mt-1">
          <div className="border-b border-line px-4 py-4 sm:px-5">
            <p className="text-xs text-muted">실제 검사 기록</p>
            <h2 id="specimen-title" className="mt-1 text-xl">
              &ldquo;Asana 무료는 몇 명까지?&rdquo; AI 6개의 답이 달라요
            </h2>
            <p className="mt-1 text-sm text-muted">
              질문: <Link href={`/questions/${question.slug}`} className="link">{question.text}</Link>
            </p>
          </div>
          <AuditSpecimen audit={specimen} />
          <div className="border-t border-line-strong px-4 py-4 sm:px-5">
            <p className="text-xs font-semibold text-muted">공식 자료</p>
            <p className="mt-1 text-sm">{specimen.officialFact}</p>
            <p className="mt-2">
              <OfficialSource source={source} />
            </p>
            <GenRankSource href={genrankQuestion(question.slug)} className="mt-1" />
            <Button asChild variant="outline" size="sm" className="mt-3">
              <Link href={`/audit/${specimen.id}`}>AI 답변 원문 보기</Link>
            </Button>
          </div>
        </section>
      </div>

      <RecentList />

      <section aria-labelledby="growth-title" className="mt-14">
        <h2 id="growth-title" className="text-xl">
          팀원이 한 명씩 늘면, AI가 먼저 말한 도구는 어떻게 될까요?
        </h2>
        <p className="mt-1 mb-4 max-w-2xl text-sm text-muted">
          우리 팀 조건을 고르고 팀원을 추가해 보세요. 유형, 기간, 예산은 맨 위에서 고른 조건과 함께 바뀌어요.
        </p>
        <ReadyGate>
          <TeamGrowthSimulator initial={GROWTH.find(({ id }) => id === "project")!.growth} viewable={GROWTH.map(({ id }) => id)} />
        </ReadyGate>
        <p className="mt-2 text-xs text-muted">AI가 말한 순서는 GenRank 자료이고, 쓸 수 있는지는 STACKFIT이 공식 조건으로 계산했어요.</p>
        <GenRankSource />
      </section>

      <section aria-labelledby="wrong-title" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="wrong-title" className="text-xl">
              공식 자료와 어긋난 답변
            </h2>
            <p className="mt-1 text-sm text-muted">
              검사 기록 {AUDITS.length}건에서 불일치 {countVerdict(AUDITS, "mismatch")}개, 과거 정책 {countVerdict(AUDITS, "outdated")}개를
              찾았어요.
            </p>
          </div>
          <Link href="/audit" className="link py-2 text-sm">
            검사 기록 {AUDITS.length}건 모두 보기
          </Link>
        </div>
        <ul className="sheet mt-4 divide-y divide-line">
          {samples.map((audit) => (
            <li key={audit.id}>
              <Link href={`/audit/${audit.id}`} className="grid gap-x-6 gap-y-1.5 px-4 py-3 hover:bg-background sm:grid-cols-[13rem_1fr_1fr] sm:px-5">
                <span className="text-sm">
                  <span className="font-medium">{findTool(audit.tool)?.name}</span>{" "}
                  <span className="text-muted">{audit.label}</span>
                </span>
                <span className="space-y-1">
                  {mentioned(audit)
                    .filter((f) => f.verdict === "mismatch" || f.verdict === "outdated")
                    .map((f) => (
                      <span key={f.modelId} className="flex flex-wrap items-center gap-x-2 text-sm">
                        <VerdictMark verdict={f.verdict} iconOnly />
                        {f.claim} <span className="text-xs text-muted">{modelName(f.modelId)}</span>
                      </span>
                    ))}
                </span>
                <span className="text-sm text-muted">{audit.officialFact}</span>
              </Link>
            </li>
          ))}
        </ul>
        <GenRankSource className="mt-2" />
      </section>

      <section aria-labelledby="category-title" className="mt-14">
        <h2 id="category-title" className="text-xl">
          기능별로 찾아보기
        </h2>
        <ul className="mt-3 grid border-t border-line-strong sm:grid-cols-2 sm:gap-x-10">
          {CAPABILITIES.map((c) => (
            <li key={c.id} className="min-w-0 border-b border-line">
              <Link href={`/categories/${c.id}`} className="flex items-baseline justify-between gap-4 py-3 hover:text-primary">
                <span className="shrink-0 font-medium">{c.name}</span>
                <span className="min-w-0 truncate text-xs text-muted">
                  {TOOLS.filter((t) => t.plans.some((p) => p.grants.some((g) => g.capability === c.id)))
                    .map((t) => t.name)
                    .join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
