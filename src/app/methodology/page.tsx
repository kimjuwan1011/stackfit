import type { ReactNode } from "react";
import { ExternalLink } from "@/components/external";
import { GenRankSource } from "@/components/genrank-source";
import { FitMark, VerdictMark } from "@/components/mark";
import { AUDITS, EXCHANGE, SNAPSHOT, TOOLS } from "@/lib/data";
import { dateKo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/methodology",
  "검사 기준과 계산 방법",
  "AI 답변의 일치, 불일치, 과거 정책을 나누는 기준과 팀 조건 검사, 비용 계산, 조합 선택 방법을 설명해요.",
);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t border-line-strong pt-5">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

const rows = "divide-y divide-line border-y border-line [&>div]:grid [&>div]:gap-x-6 [&>div]:gap-y-1 [&>div]:py-2.5 sm:[&>div]:grid-cols-[7.5rem_1fr] [&_dd]:text-sm";

export default function MethodologyPage() {
  const unopened = TOOLS.filter((t) => t.sources.every((s) => s.method === "search_index"));
  const manual = TOOLS.filter((t) => t.sources.some((s) => s.method === "manual"));
  return (
    <div className="shell max-w-[800px] py-8 lg:py-12">
      <h1 className="text-[1.625rem] leading-snug sm:text-3xl">검사 기준</h1>
      <p className="mt-2 text-muted">
        AI가 한 말과 공식 자료를 섞지 않는 것이 원칙이에요. AI 언급 수가 많아도 조건 검사 결과는 달라지지 않아요.
      </p>

      <Section title="두 가지 자료를 써요">
        <dl className={rows}>
          <div>
            <dt className="text-sm font-medium">AI 답변</dt>
            <dd>
              GenRank.com이 매주 AI {SNAPSHOT.models.length}개에 같은 질문을 하고 모은 답변이에요. 질문 {SNAPSHOT.questions.length}개를 쓰고,
              지금은 {dateKo(SNAPSHOT.weekStart)} 주 자료예요. 저장해 둔 자료라서 GenRank에 장애가 나도 화면은 그대로 나오고, 측정 주는
              항상 표시돼요.
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium">공식 조건</dt>
            <dd>
              도구 {TOOLS.length}개의 공식 요금 페이지와 도움말이에요. 원문을 열어 확인하고 주소와 확인일을 남겨요.
              {manual.length > 0 &&
                ` 자동 접근이 막힌 도구(${manual.map((t) => t.name).join(", ")})는 사람이 공식 페이지를 직접 열어 옮겼어요.`}
            </dd>
          </div>
        </dl>
        <GenRankSource />
      </Section>

      <Section title="AI 답변 판정">
        <p className="text-sm">
          답변 원문을 읽고 조건이 분명한 문장만 골라 공식 자료와 비교해요. 도구 이름만 나온 것은 요금제를 추천한 것으로 보지 않아요. 인용문이
          실제 답변과 글자까지 같은지는 프로그램으로 다시 확인해요. 판정 기록은 AI 코딩 도구가 답변과 공식 원문을 읽고 작성했어요.
          불일치 4개와 과거 정책 10개는 2026년 12월 25일에 만든 사람이 공식 페이지에서 직접 확인했어요. 나머지는 아직 사람이 다시 보지 않아서
          항목마다 원문 링크를 두었어요.
        </p>
        <dl className={rows}>
          <div>
            <dt><VerdictMark verdict="match" /></dt>
            <dd>답변 속 조건이 지금 공식 조건과 같아요.</dd>
          </div>
          <div>
            <dt><VerdictMark verdict="mismatch" /></dt>
            <dd>지금 공식 조건과 달라요. 예전 조건이었다는 공식 근거도 찾지 못했어요.</dd>
          </div>
          <div>
            <dt><VerdictMark verdict="outdated" /></dt>
            <dd>예전에는 맞았지만 지금은 바뀐 조건이에요. 예전 조건도 공식 자료로 확인했고, 그 링크를 함께 두었어요.</dd>
          </div>
          <div>
            <dt><VerdictMark verdict="unverified" /></dt>
            <dd>공식 원문을 열지 못했거나, 답변이 어떤 조건을 말하는지 분명하지 않아요.</dd>
          </div>
          <div>
            <dt><VerdictMark verdict="not_mentioned" /></dt>
            <dd>그 AI가 이 조건을 말하지 않았어요. 틀렸다는 뜻이 아니에요.</dd>
          </div>
        </dl>
      </Section>

      <Section title="팀 조건 검사">
        <dl className={rows}>
          <div>
            <dt><FitMark status="pass" /></dt>
            <dd>인원, 예산, 이용 목적, 저장소 공개 여부가 모두 맞아요.</dd>
          </div>
          <div>
            <dt><FitMark status="check" /></dt>
            <dd>
              막히지는 않지만 직접 따져 봐야 해요. 넘으면 작업이 멈추고 팀 프로젝트 하나로도 넘을 수 있는 한도가 있거나, 공식 원문을 열지 못한
              경우예요. Notion 무료의 블록 1,000개, Linear 무료의 이슈 250개가 그래요. 얼마나 쓸지는 팀만 알 수 있어요.
            </dd>
          </div>
          <div>
            <dt><FitMark status="fail" /></dt>
            <dd>공식 조건 하나라도 넘어서 지금 조건으로는 쓸 수 없어요.</dd>
          </div>
        </dl>
      </Section>

      <Section title="비용 계산">
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>예산은 월 예산이 아니라 프로젝트 전체 기간의 총액이에요.</li>
          <li>월 결제와 연 결제 중 총액이 싼 쪽으로 계산해요. 연 결제는 프로젝트가 짧아도 12개월 치를 모두 더해요.</li>
          <li>팀 전원이 좌석을 쓴다고 봐요. 최소 좌석 수가 있거나 좌석을 묶음으로만 팔면 실제로 사야 하는 수만큼 계산해요.</li>
          <li>한 도구가 여러 기능을 맡으면 요금은 한 번만 더해요.</li>
          <li>세금, 할인 행사, 사용량 초과 요금은 넣지 않았어요. 확인하지 못한 가격은 0원으로 바꾸지 않아요.</li>
          <li>
            환율은 1달러에 {EXCHANGE.usdToKrw.toLocaleString("ko-KR")}원이에요. {EXCHANGE.basis}이고,{" "}
            <ExternalLink href={EXCHANGE.source.url}>{EXCHANGE.source.title}</ExternalLink> {dateKo(EXCHANGE.date)} 값을 썼어요.
          </li>
        </ul>
      </Section>

      <Section title="조합을 고르는 방법">
        <p className="text-sm">
          조건에 안 맞는 요금제를 먼저 빼고, 남은 도구로 만들 수 있는 조합을 모두 비교해요. 어림으로 고르지 않아서 같은 조건이면 항상 같은
          결과가 나와요. 무료를 먼저 쓰는 설정이면 유료 도구 수를 가장 먼저 줄여요.
        </p>
        <dl className={rows}>
          <div>
            <dt className="text-sm font-medium">최소 비용형</dt>
            <dd>총액, 확인할 것의 수 순서로 적은 조합을 골라요. 둘 다 같으면 AI가 많이 언급한 도구를 골라요.</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">도구 통합형</dt>
            <dd>도구 수, 확인할 것의 수, 총액 순서로 적은 조합을 골라요.</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">AI 근거 중심형</dt>
            <dd>조건을 통과한 도구 안에서 AI 답변에 많이 나온 순서로 골라요.</dd>
          </div>
        </dl>
        <p className="text-sm">세 기준의 답이 같으면 억지로 다르게 만들지 않고 같다고 알려 줘요.</p>
      </Section>

      <Section title="한계">
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          {unopened.length > 0 && (
            <li>
              {unopened.map((t) => t.name).join(", ")}: 공식 원문을 열지 못했어요. 그래서 항상 &ldquo;확인 필요&rdquo;로 나와요.
            </li>
          )}
          <li>웹 배포는 AI에게 물은 질문이 없어 언급 수가 없어요.</li>
          <li>도구끼리 실제로 연동되는지는 확인하지 않았어요. 필요한 기능을 채우는지만 봐요.</li>
          <li>검사 기록 {AUDITS.length}건은 조건이 분명한 문장을 골라 만든 것이라 AI의 정확도 순위가 아니에요.</li>
          <li>학생 할인처럼 자격이 필요한 혜택은 계산에 넣지 않았어요.</li>
          <li>요금과 조건은 바뀔 수 있어요. 가입 전에 공식 페이지를 확인하세요.</li>
        </ul>
      </Section>
    </div>
  );
}
