import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { mentioned } from "@/components/audit-table";
import { OfficialSource } from "@/components/external";
import { GenRankSource } from "@/components/genrank-source";
import { VerdictMark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { AUDITS, findTool, modelName, SNAPSHOT } from "@/lib/data";
import { dateKo, dateTimeKo } from "@/lib/format";
import { genrankQuestion } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { PRESETS } from "@/lib/stack/conditions";
import { toSearch } from "@/lib/stack/share";

export const dynamicParams = false;
export const generateStaticParams = () => AUDITS.map(({ id }) => ({ id }));

/** 답변의 굵은 글씨와 표 기호만 걷어 낸다. 낱말은 바꾸지 않는다. */
const plainText = (quote: string) =>
  quote
    .replaceAll("**", "")
    .replace(/^[\s|\-]+|[\s|]+$/g, "")
    .replaceAll(" | ", " / ");

function load(id: string) {
  const audit = AUDITS.find((a) => a.id === id);
  const tool = audit && findTool(audit.tool);
  const question = audit && SNAPSHOT.questions.find((q) => q.slug === audit.questionSlug);
  const source = tool?.sources.find((s) => s.id === audit?.officialSource);
  if (!audit || !tool || !question || !source) notFound();
  return { audit, tool, question, source };
}

export async function generateMetadata({ params }: PageProps<"/audit/[id]">): Promise<Metadata> {
  const { audit, tool, question } = load((await params).id);
  return pageMetadata(
    `/audit/${audit.id}`,
    `${tool.name} ${audit.label}, AI 답변이 맞을까? "${question.text}"`,
    `"${question.text}"에 AI 6개가 답한 ${tool.name} ${audit.label}을 공식 자료와 대조했어요. ${audit.officialFact}`,
  );
}

export default async function AuditDetail({ params }: PageProps<"/audit/[id]">) {
  const { audit, tool, question, source } = load((await params).id);
  const silent = audit.findings.filter((f) => f.verdict === "not_mentioned");
  const capability = tool.plans[0].grants[0].capability;
  const { conditions } = PRESETS.school;
  const tryOut = toSearch({
    conditions: {
      ...conditions,
      capabilities: conditions.capabilities.includes(capability)
        ? conditions.capabilities
        : [...conditions.capabilities, capability],
    },
    selection: { strategy: "cost", pins: { [capability]: tool.slug }, excluded: [] },
  });

  return (
    <div className="shell max-w-[860px] py-8 lg:py-10">
      <Breadcrumbs trail={[{ href: "/audit", label: "AI 답변 검사" }]} current={`${tool.name} ${audit.label}`} />
      <h1 className="mt-3 text-[1.625rem] leading-snug sm:text-3xl">
        {tool.name} {audit.label}
      </h1>
      <p className="mt-2 text-muted">
        AI에게 물은 질문: <Link href={`/questions/${question.slug}`} className="link">{question.text}</Link>
      </p>

      <section aria-labelledby="official" className="sheet mt-6 border-t-2 border-t-ink px-4 py-4 sm:px-5">
        <h2 id="official" className="text-xs font-semibold text-muted">
          공식 자료 · {audit.planScope}
        </h2>
        <p className="mt-1.5">{audit.officialFact}</p>
        <p className="mt-2">
          <OfficialSource source={source} />
        </p>
        {audit.past && (
          <div className="mt-4 border-t border-line pt-3">
            <h3 className="text-xs font-semibold text-muted">예전 조건</h3>
            <p className="mt-1.5 text-sm">{audit.past.fact}</p>
            <ul className="mt-2 space-y-1">
              {audit.past.sources.map((s) => (
                <li key={s.url}>
                  <OfficialSource source={{ ...s, id: s.url, method: "page" }} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="answers" className="mt-10">
        <h2 id="answers" className="text-xl">
          AI가 답한 내용
        </h2>
        <ul className="sheet mt-3 divide-y divide-line">
          {mentioned(audit).map((f) => (
            <li key={f.modelId} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base">{modelName(f.modelId)}</h3>
                <VerdictMark verdict={f.verdict} />
              </div>
              <blockquote className="mt-2 border-l-2 border-line-strong pl-3 text-sm">{plainText(f.quote!)}</blockquote>
              <p className="mt-2 text-sm">{f.explanation}</p>
              <p className="mt-1.5 text-xs text-muted">측정: {dateTimeKo(f.measuredAt)} (한국 시간)</p>
            </li>
          ))}
        </ul>
        {silent.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            이 조건을 말하지 않은 AI: {silent.map((f) => modelName(f.modelId)).join(", ")}
          </p>
        )}
        <GenRankSource href={genrankQuestion(question.slug)} weekStart={audit.weekStart} className="mt-2" />
        <p className="mt-1 text-xs text-muted">
          인용문은 답변의 일부이고, 굵은 글씨와 표 기호는 뺐어요. 판정은 STACKFIT이 {dateKo(audit.checkedAt)}에 했어요.
        </p>
      </section>

      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line-strong pt-6">
        <div>
          <h2 className="text-xl">우리 팀이 {tool.name} 쓸 수 있을까?</h2>
          <p className="mt-1 text-sm text-muted">4명, 3개월, 0원 조건으로 시작해요. 들어가서 바꿀 수 있어요.</p>
        </div>
        <Button asChild>
          <Link href={`/result?${tryOut}`}>{tool.name} 넣고 조합 검사하기</Link>
        </Button>
      </section>
    </div>
  );
}
