import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ExternalLink } from "@/components/external";
import { GenRankSource } from "@/components/genrank-source";
import { CAPABILITIES, DATASET, modelName, SNAPSHOT, TOOLS } from "@/lib/data";
import { genrankQuestion } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { freeSummary } from "@/lib/plan-text";
import { evidenceFor } from "@/lib/stack/evidence";

export const dynamicParams = false;
export const generateStaticParams = () => CAPABILITIES.map(({ id }) => ({ slug: id }));

function load(slug: string) {
  const capability = CAPABILITIES.find((c) => c.id === slug);
  if (!capability) notFound();
  const tools = TOOLS.filter((t) => t.plans.some((p) => p.grants.some((g) => g.capability === capability.id)))
    .map((tool) => ({ tool, evidence: evidenceFor(DATASET.evidence, capability.id, tool.slug) }))
    .sort((a, b) => b.evidence.mentions - a.evidence.mentions);
  return { capability, tools };
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { capability, tools } = load((await params).slug);
  return pageMetadata(
    `/categories/${capability.id}`,
    `${capability.name} 도구 무료 조건 비교`,
    `${tools.map((t) => t.tool.name).join(", ")}의 무료 인원과 제한을 공식 자료로 비교하고, AI가 얼마나 언급했는지 함께 정리했어요.`,
  );
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { capability, tools } = load((await params).slug);
  const answers = DATASET.evidence[capability.id].answers;

  return (
    <div className="shell py-8 lg:py-10">
      <Breadcrumbs trail={[{ href: "/tools", label: "도구" }]} current={capability.name} />
      <h1 className="mt-3 text-[1.625rem] leading-snug sm:text-3xl">{capability.name} 도구</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {answers > 0
          ? `AI 답변 ${answers}개에서 언급된 횟수와 공식 무료 조건을 함께 봐요. 많이 언급됐다고 우리 팀이 쓸 수 있는 건 아니에요.`
          : "GenRank에 이 기능을 직접 물은 질문이 없어서 AI 언급 수가 없어요. 공식 조건만으로 비교해요."}
      </p>

      <div className="sheet mt-6 divide-y divide-line">
        {tools.map(({ tool, evidence }) => (
          <div key={tool.slug} className="grid gap-x-8 gap-y-1.5 px-4 py-3.5 sm:px-5 md:grid-cols-[13rem_14rem_1fr]">
            <h2 className="text-base">
              <Link href={`/tools/${tool.slug}`} className="link">
                {tool.name}
              </Link>
            </h2>
            <div className="text-sm">
              {answers > 0 ? (
                <>
                  <span className="tabular-nums">
                    AI 답변 {evidence.answers}개 중 {evidence.mentions}개
                  </span>
                  <span className="mt-1 block h-1.5 w-full max-w-52 bg-line" aria-hidden>
                    <span className="block h-full bg-primary" style={{ width: `${(evidence.mentions / evidence.answers) * 100}%` }} />
                  </span>
                </>
              ) : (
                <span className="text-muted">AI 언급 데이터 없음</span>
              )}
            </div>
            <p className="text-sm">
              <span className="text-muted">무료: </span>
              {freeSummary(tool, capability.id)}
            </p>
          </div>
        ))}
      </div>

      {capability.questions.length > 0 && (
        <section aria-labelledby="questions" className="mt-10">
          <h2 id="questions" className="text-xl">
            AI에게 물은 질문
          </h2>
          <ul className="mt-3 max-w-3xl divide-y divide-line border-y border-line">
            {capability.questions.map((slug) => {
              const q = SNAPSHOT.questions.find((x) => x.slug === slug)!;
              return (
                <li key={slug} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-2.5 text-sm">
                  <Link href={`/questions/${slug}`} className="link">
                    {q.text}
                  </Link>
                  <ExternalLink href={genrankQuestion(slug)} className="text-xs">
                    GenRank 원본
                  </ExternalLink>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">답한 AI: {SNAPSHOT.models.map((m) => modelName(m.id)).join(", ")}</p>
          <GenRankSource className="mt-1" />
        </section>
      )}
    </div>
  );
}
