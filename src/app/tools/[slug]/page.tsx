import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditMatrix } from "@/components/audit-table";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ExternalLink, OfficialSource } from "@/components/external";
import { GenRankSource } from "@/components/genrank-source";
import { Button } from "@/components/ui/button";
import { AUDITS, CAPABILITIES, capabilityName, DATASET, findTool, TOOLS } from "@/lib/data";
import { josa } from "@/lib/format";
import { genrankEntity } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { memberText, priceText, toolCapabilities } from "@/lib/plan-text";
import { PRESETS } from "@/lib/stack/conditions";
import { evidenceFor } from "@/lib/stack/evidence";
import { toSearch } from "@/lib/stack/share";

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = findTool((await params).slug);
  if (!tool) notFound();
  const free = tool.plans.find((p) => !p.price);
  return pageMetadata(
    `/tools/${tool.slug}`,
    `${tool.name}(${tool.nameKo}) 무료 인원, 요금, 제한`,
    `${tool.summary} ${free ? `무료 요금제 인원: ${memberText(free)}. ` : ""}${free?.usageCaps[0]?.text ?? ""} 공식 자료 링크와 확인일을 함께 정리했어요.`,
  );
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const tool = findTool((await params).slug);
  if (!tool) notFound();
  const capabilities = toolCapabilities(tool);
  const audits = AUDITS.filter((a) => a.tool === tool.slug);
  const first = capabilities[0];
  const { conditions } = PRESETS.school;
  const tryOut = toSearch({
    conditions: {
      ...conditions,
      capabilities: CAPABILITIES.map((c) => c.id).filter((id) => id === first || conditions.capabilities.includes(id)),
    },
    selection: { strategy: "cost", pins: { [first]: tool.slug }, excluded: [] },
  });

  return (
    <div className="shell py-8 lg:py-10">
      <Breadcrumbs trail={[{ href: "/tools", label: "도구" }]} current={tool.name} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-[1.625rem] leading-snug sm:text-3xl">
            {tool.name} <span className="font-normal text-muted">{tool.nameKo}</span>
          </h1>
          <p className="mt-2 text-muted">
            {tool.summary} <ExternalLink href={tool.website}>공식 사이트</ExternalLink>
          </p>
        </div>
        <Button asChild>
          <Link href={`/result?${tryOut}`}>우리 팀 조건으로 검사하기</Link>
        </Button>
      </div>

      <section aria-labelledby="plans" className="mt-8">
        <h2 id="plans" className="text-xl">
          요금제와 제한
        </h2>
        <div className="sheet mt-3 divide-y divide-line">
          {tool.plans.map((plan) => {
            const price = priceText(plan);
            const limits = [
              ...plan.usageCaps.map((c) => c.text),
              ...plan.grants.flatMap((g) => (g.note ? [g.note] : [])),
              ...(plan.members.detail ? [plan.members.detail] : []),
              ...(plan.nonCommercialOnly ? ["개인·비상업 용도로만 쓸 수 있어요."] : []),
              ...(plan.historyDays ? [`최근 ${plan.historyDays}일 대화만 볼 수 있어요.`] : []),
              ...plan.notes,
            ];
            return (
              <div key={plan.id} className="grid gap-x-8 gap-y-3 px-4 py-4 sm:px-5 md:grid-cols-[14rem_1fr]">
                <div>
                  <h3 className="text-base">{plan.name}</h3>
                  <dl className="mt-1.5 grid grid-cols-[4.5rem_1fr] gap-y-0.5 text-sm [&_dt]:text-muted">
                    {plan.price ? (
                      <>
                        <dt>월 결제</dt>
                        <dd className="tabular-nums">{price.monthly}</dd>
                        <dt>연 결제</dt>
                        <dd className="tabular-nums">
                          {price.annual}
                          {plan.price.annualPerMonth !== null && <span className="text-muted"> (월 환산)</span>}
                        </dd>
                      </>
                    ) : (
                      <>
                        <dt>가격</dt>
                        <dd>무료</dd>
                      </>
                    )}
                    <dt>인원</dt>
                    <dd>{memberText(plan)}</dd>
                  </dl>
                </div>
                <div>
                  <p className="text-sm">
                    <span className="text-muted">할 수 있는 일: </span>
                    {plan.grants.map((g) => capabilityName(g.capability)).join(", ")}
                  </p>
                  {limits.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                      {[...new Set(limits)].map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <ul className="mt-3 space-y-1" aria-label="공식 자료">
          {tool.sources.map((s) => (
            <li key={s.id}>
              <OfficialSource source={s} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="evidence" className="mt-10">
        <h2 id="evidence" className="text-xl">
          AI가 언급한 횟수
        </h2>
        <ul className="mt-3 max-w-2xl divide-y divide-line border-y border-line">
          {capabilities.map((id) => {
            const e = evidenceFor(DATASET.evidence, id, tool.slug);
            return (
              <li key={id} className="flex flex-wrap justify-between gap-x-6 py-2.5 text-sm">
                <Link href={`/categories/${id}`} className="link">
                  {capabilityName(id)}
                </Link>
                <span className="text-muted tabular-nums">
                  {e.answers === 0 ? "AI에게 물은 질문이 없음" : `AI 답변 ${e.answers}개 중 ${e.mentions}개`}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-muted">
          언급 수는 STACKFIT이 셌어요. 품질이나 순위를 뜻하지 않아요.
          {tool.genrank[0] && (
            <>
              {" "}
              <ExternalLink href={genrankEntity(tool.genrank[0].slug)}>GenRank의 {tool.genrank[0].name} 페이지</ExternalLink>
            </>
          )}
        </p>
        <GenRankSource className="mt-1" />
      </section>

      {audits.length > 0 && (
        <section aria-labelledby="audits" className="mt-10">
          <h2 id="audits" className="text-xl">
            AI가 {josa(tool.name, tool.nameKo, "을/를")} 설명한 내용 검사
          </h2>
          <div className="mt-3">
            <AuditMatrix audits={audits} />
          </div>
        </section>
      )}
    </div>
  );
}
