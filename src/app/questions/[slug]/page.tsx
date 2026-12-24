import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditMatrix } from "@/components/audit-table";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GenRankSource } from "@/components/genrank-source";
import { AUDITS, CAPABILITIES, findTool, SNAPSHOT } from "@/lib/data";
import { dateTimeKo } from "@/lib/format";
import { genrankQuestion } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => SNAPSHOT.questions.map(({ slug }) => ({ slug }));

function load(slug: string) {
  const question = SNAPSHOT.questions.find((q) => q.slug === slug);
  if (!question) notFound();
  const rows = Object.entries(question.mentions)
    .map(([tool, found]) => ({ tool: findTool(tool)!, found }))
    .sort((a, b) => b.found.length - a.found.length);
  return { question, rows };
}

export async function generateMetadata({ params }: PageProps<"/questions/[slug]">): Promise<Metadata> {
  const { question, rows } = load((await params).slug);
  return pageMetadata(
    `/questions/${question.slug}`,
    question.text,
    `이 질문에 AI ${question.answered.length}개가 답한 도구를 정리했어요. ${rows
      .slice(0, 4)
      .map((r) => `${r.tool.name} ${r.found.length}개`)
      .join(", ")}가 언급했고, 답변 속 조건은 공식 자료와 대조했어요.`,
  );
}

export default async function QuestionPage({ params }: PageProps<"/questions/[slug]">) {
  const { question, rows } = load((await params).slug);
  const audits = AUDITS.filter((a) => a.questionSlug === question.slug);
  const models = SNAPSHOT.models.filter((m) => question.answered.includes(m.id));
  const from = dateTimeKo(question.measuredFrom);
  const to = dateTimeKo(question.measuredTo);
  const capability = CAPABILITIES.find((c) => c.questions.includes(question.slug));

  return (
    <div className="shell py-8 lg:py-10">
      <Breadcrumbs
        trail={[
          { href: "/audit", label: "AI 답변 검사" },
          ...(capability ? [{ href: `/categories/${capability.id}`, label: capability.name }] : []),
        ]}
        current="질문"
      />
      <h1 className="mt-3 text-[1.625rem] leading-snug sm:text-3xl">{question.text}</h1>
      <p className="mt-2 text-sm text-muted">
        AI {models.length}개에게 물었고, {from === to ? from : `${from}부터 ${to} 사이`}에 측정했어요(한국 시간).
      </p>
      <GenRankSource href={genrankQuestion(question.slug)} className="mt-1" />

      <section aria-labelledby="mentions" className="mt-8">
        <h2 id="mentions" className="text-xl">
          어떤 도구를 언급했나요?
        </h2>
        <p className="mt-1 mb-3 text-sm text-muted">
          STACKFIT이 다루는 도구만 표시했어요. 전체 답변은 GenRank.com에서 볼 수 있어요.
        </p>
        <div className="sheet relative overflow-x-auto" tabIndex={0} role="region" aria-label="AI별 언급 표">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th scope="col" className="sticky left-0 bg-surface px-4 py-2.5 font-medium">도구</th>
                {models.map((m) => (
                  <th key={m.id} scope="col" className="w-[5.5rem] px-2 py-2.5 text-center font-medium">{m.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ tool, found }) => (
                <tr key={tool.slug}>
                  <th scope="row" className="sticky left-0 bg-surface px-4 py-2.5 font-medium">
                    <Link href={`/tools/${tool.slug}`} className="hover:text-primary">{tool.name}</Link>
                  </th>
                  {models.map((m) => {
                    const hit = found.some((f) => f.modelId === m.id);
                    return (
                      <td key={m.id} className="px-2 py-2.5">
                        {hit ? <Check className="mx-auto size-4 text-primary" aria-hidden /> : <Minus className="mx-auto size-4 text-line-strong" aria-hidden />}
                        <span className="sr-only">{hit ? "언급함" : "언급 안 함"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {audits.length > 0 && (
        <section aria-labelledby="audits" className="mt-10">
          <h2 id="audits" className="mb-3 text-xl">
            이 답변에서 검사한 조건
          </h2>
          <AuditMatrix audits={audits} />
        </section>
      )}
    </div>
  );
}
