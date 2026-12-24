"use client";

import { ChevronDown, Link2, RotateCcw, Send } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { CapabilityField, ScaleFields, UsageField } from "@/components/condition-fields";
import { ExternalLink } from "@/components/external";
import { ReadyGate } from "@/components/ready-gate";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { dateKo, josa, won } from "@/lib/format";
import { saveRecent } from "@/lib/recent";
import { describe, headline, isComplete } from "@/lib/result-text";
import { capabilityName } from "@/lib/stack/capabilities";
import { LIMITS, STRATEGIES, type Conditions, type Selection, type Strategy } from "@/lib/stack/conditions";
import { diffStacks, mostMentionedStack, recommendationGap, stackImpact } from "@/lib/stack/impact";
import { optimize, stackKey, type Dataset, type Stack } from "@/lib/stack/optimize";
import type { CapabilityId, Exchange } from "@/lib/stack/schema";
import { parseSearch, toSearch, type ParseResult, type SharedState } from "@/lib/stack/share";
import { ComparisonTable } from "./comparison";
import { GapTable } from "./gap-table";
import { ImpactPanel } from "./impact-panel";
import { StackList } from "./stack-list";

// 버튼을 눌러야 쓰는 창이라 첫 화면 코드에서 뺀다.
const AlternativesDialog = dynamic(() => import("./alternatives-dialog").then((m) => m.AlternativesDialog));

const STRATEGY_TEXT: Record<Strategy, { name: string; note: string }> = {
  cost: { name: "최소 비용형", note: "총액 우선" },
  unified: { name: "도구 통합형", note: "도구 수 우선" },
  evidence: { name: "AI 근거 중심형", note: "AI 언급 우선" },
};

type Props = { data: Dataset; exchange: Exchange; weekStart: string; questions: Record<string, string> };

export function ResultView(props: Props) {
  const search = useSearchParams().toString();
  const parsed = useMemo(() => parseSearch(search, props.data.tools), [search, props.data.tools]);
  if (!parsed.ok) return <BadLink reason={parsed.reason} />;
  return (
    <ReadyGate>
      <Report {...props} state={parsed.state} search={search} />
    </ReadyGate>
  );
}

const BAD_LINK: Record<Extract<ParseResult, { ok: false }>["reason"], [string, string]> = {
  empty: ["아직 정한 조건이 없어요", "팀 인원, 예산, 기간을 정하면 쓸 수 있는 조합을 짜 드려요."],
  version: ["예전 형식의 링크예요", "지금은 이 링크를 읽을 수 없어요. 조건을 다시 정해 주세요."],
  too_long: ["링크를 읽을 수 없어요", "주소가 너무 길어요. 링크를 만든 사람에게 다시 받아 주세요."],
  invalid: ["링크를 읽을 수 없어요", "주소에 잘못된 값이 있어요. 복사하다가 일부가 빠졌을 수 있어요."],
};

function BadLink({ reason }: { reason: keyof typeof BAD_LINK }) {
  const [title, text] = BAD_LINK[reason];
  return (
    <div className="max-w-lg py-10">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-3 text-muted">{text}</p>
      <Button asChild className="mt-6">
        <Link href="/builder">조건 정하기</Link>
      </Button>
    </div>
  );
}

function navigate(state: SharedState) {
  window.history.replaceState(null, "", `/result?${toSearch(state)}`);
}

function Report({ data, exchange, weekStart, questions, state, search }: Props & { state: SharedState; search: string }) {
  const { conditions, selection } = state;
  const [baseline, setBaseline] = useState(state);
  const [replacing, setReplacing] = useState<CapabilityId | null>(null);
  const recentId = useId();
  const [openedAt] = useState(() => Date.now());

  const results = useMemo(() => {
    const stacks = Object.fromEntries(
      STRATEGIES.map((strategy) => [strategy, optimize(conditions, { ...selection, strategy }, data)]),
    ) as Record<Strategy, Stack>;
    const gap = recommendationGap(conditions, data);
    // AI가 많이 언급했는데 이 조건에 안 맞는 도구. 사용자가 고르지 않아도 골랐다면 어떻게 됐을지 먼저 보여 준다.
    const trap = gap.cells.beware.find((e) => !selection.excluded.includes(e.tool.slug) && !selection.pins[e.capability]);
    const trapImpact = trap
      ? (() => {
          const chosen: Selection = { ...selection, pins: { ...selection.pins, [trap.capability]: trap.tool.slug } };
          return stackImpact(trap.tool.slug, optimize(conditions, chosen, data), conditions, selection, data);
        })()
      : null;
    return { stacks, ai: mostMentionedStack(conditions, data), gap, trap, trapImpact };
  }, [conditions, selection, data]);
  const stack = results.stacks[selection.strategy];
  const before = useMemo(() => optimize(baseline.conditions, baseline.selection, data), [baseline, data]);

  useEffect(() => {
    // 조건을 만지는 동안 계속 저장하지 않도록 잠깐 멈췄을 때 한 번만 저장한다.
    const timer = setTimeout(
      () => saveRecent({ id: `${openedAt}${recentId}`, search, label: describe(conditions) }),
      1_500,
    );
    return () => clearTimeout(timer);
  }, [search, conditions, openedAt, recentId]);

  const setConditions = (patch: Partial<Conditions>) => {
    const next = { ...conditions, ...patch };
    // 기능을 빼면 그 기능에 고정한 도구도 함께 푼다.
    const pins = Object.fromEntries(
      Object.entries(selection.pins).filter(([id]) => next.capabilities.some((c) => c === id)),
    ) as Selection["pins"];
    navigate({ conditions: next, selection: { ...selection, pins } });
  };
  const setSelection = (patch: Partial<Selection>) => navigate({ conditions, selection: { ...selection, ...patch } });
  const pin = (id: CapabilityId, tool: string | null) => {
    const pins = { ...selection.pins };
    if (tool) pins[id] = tool;
    else delete pins[id];
    setSelection({ pins, excluded: selection.excluded.filter((x) => x !== tool) });
  };
  const exclude = (tool: string) =>
    setSelection({
      excluded: [...new Set([...selection.excluded, tool])],
      pins: Object.fromEntries(Object.entries(selection.pins).filter(([, t]) => t !== tool)) as Selection["pins"],
    });

  // 고정한 도구 때문에 조합이 막힌 경우: 직접 불충족이거나, 이 도구 때문에 예산을 넘은 경우
  const blockedItem =
    stack.items.find((i) => i.fit.status === "fail") ??
    (stack.withinBudget ? undefined : [...stack.items].sort((a, b) => b.krw - a.krw)[0]);
  const impact = blockedItem ? stackImpact(blockedItem.tool.slug, stack, conditions, selection, data) : null;
  const changed = search !== toSearch(baseline);

  return (
    <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 lg:col-start-2">
        <Summary stack={stack} conditions={conditions} selection={selection} data={data} exchange={exchange} search={search} onSpend={() =>
            navigate({ conditions: { ...conditions, preferFree: false }, selection: { ...selection, strategy: "unified" } })
          } />
      </div>
      <ConditionPanel conditions={conditions} selection={selection} data={data} onChange={setConditions} onSelection={setSelection} />

      <div className="min-w-0 space-y-10 lg:col-start-2">
        {changed && (
          <ChangeLog
            before={before}
            after={stack}
            from={baseline.conditions}
            to={conditions}
            onReset={() => navigate(baseline)}
            onKeep={() => setBaseline(state)}
          />
        )}

        {impact && blockedItem && (
          <section aria-labelledby="impact-title">
            <h2 id="impact-title" className="text-xl">
              {josa(blockedItem.tool.name, blockedItem.tool.nameKo, "은/는")} 이 조건에 안 맞아요
            </h2>
            <p className="mt-1 mb-3 text-sm text-muted">이 도구를 빼면 조합 전체가 이렇게 바뀌어요.</p>
            <ImpactPanel
              impact={impact}
              action={
                <Button size="sm" onClick={() => exclude(blockedItem.tool.slug)}>
                  {blockedItem.tool.name} 빼고 다시 짜기
                </Button>
              }
            />
          </section>
        )}

        {!impact && results.trap && results.trapImpact && (
          <section aria-labelledby="trap-title">
            <h2 id="trap-title" className="text-xl">
              AI가 많이 말한 {josa(results.trap.tool.name, results.trap.tool.nameKo, "을/를")} 골랐다면 막혔어요
            </h2>
            <p className="mt-1 mb-3 text-sm text-muted">
              AI가 많이 언급한 {capabilityName(results.trap.capability)} 도구 중 이 조건에 안 맞는 도구예요.
            </p>
            <ImpactPanel
              impact={results.trapImpact}
              mention={`AI 답변 ${results.trap.evidence.answers}개 중 ${results.trap.evidence.mentions}개가 언급`}
            />
            <Attribution weekStart={weekStart} />
          </section>
        )}

        <section aria-labelledby="stack-title">
          <h2 id="stack-title" className="text-xl">
            추천 조합
          </h2>
          <StrategyPicker stacks={results.stacks} value={selection.strategy} onChange={(strategy) => setSelection({ strategy })} />
          <StackList stack={stack} conditions={conditions} questions={questions} onReplace={setReplacing} onPin={pin} onExclude={exclude} />
          {stack.overlaps.length > 0 && (
            <p className="mt-3 text-sm text-muted">
              겹치는 기능이 있어요:{" "}
              {stack.overlaps
                .map((o) => `${capabilityName(o.capability)}(${o.tools.map((t) => data.tools.find((x) => x.slug === t)?.name).join(", ")})`)
                .join(", ")}
              . 하나만 써도 돼요.
            </p>
          )}
        </section>

        <section aria-labelledby="compare-title">
          <h2 id="compare-title" className="text-xl">
            AI가 가장 많이 언급한 도구와 비교
          </h2>
          <p className="mt-1 mb-3 text-sm text-muted">
            기능마다 AI 답변에 가장 많이 나온 도구를 무료 요금제로 골라 같은 조건으로 검사했어요.
          </p>
          <ComparisonTable ai={results.ai} fitted={stack} />
          <Attribution weekStart={weekStart} />
          <details className="group mt-3 border-y border-line">
            <summary className="flex min-h-11 list-none items-center justify-between gap-3 py-2 text-sm font-medium hover:text-primary">
              나머지 도구까지 AI 언급과 조건으로 나눠 보기
              <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="pb-4">
              <p className="mb-3 text-sm text-muted">
                AI 답변 절반 이상에 나오면 &ldquo;많이 언급&rdquo;으로 봤어요. 조건 검사에는 언급 수를 쓰지 않아요.
              </p>
              <GapTable gap={results.gap} />
            </div>
          </details>
        </section>
      </div>

      {replacing && (
        <AlternativesDialog
        capability={replacing}
        stack={stack}
        conditions={conditions}
        data={data}
        onSelect={(id, tool) => {
          pin(id, tool);
          setReplacing(null);
        }}
        onClose={() => setReplacing(null)}
      />
      )}
    </div>
  );
}

const Attribution = ({ weekStart }: { weekStart: string }) => (
  <p className="mt-2 text-xs text-muted">
    AI 답변 출처: <ExternalLink href="https://www.genrank.com">GenRank.com</ExternalLink> · {dateKo(weekStart)} 주 측정. 언급 수
    집계와 조건 검사는 STACKFIT이 했어요.
  </p>
);

function ConditionPanel({
  conditions,
  selection,
  data,
  onChange,
  onSelection,
}: {
  conditions: Conditions;
  selection: Selection;
  data: Dataset;
  onChange: (patch: Partial<Conditions>) => void;
  onSelection: (patch: Partial<Selection>) => void;
}) {
  return (
    <aside aria-label="조건 바꾸기" className="border-b border-line pb-3 lg:sticky lg:top-20 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100dvh-6rem)] lg:-ml-2 lg:overflow-y-auto lg:border-0 lg:px-2 lg:pb-4">
      <h2 className="text-sm font-semibold">조건을 바꿔 보세요</h2>
      <p className="mt-0.5 text-xs text-muted">바꾸는 즉시 다시 계산해요.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4 [&>:last-child]:col-span-2 lg:[&>:last-child]:col-span-1">
        <ScaleFields conditions={conditions} onChange={onChange} />
      </div>
      <details className="group mt-4 border-t border-line">
        <summary className="flex h-11 list-none items-center justify-between text-sm font-medium hover:text-primary">
          기능과 이용 조건
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-4 pb-3">
          <CapabilityField conditions={conditions} onChange={onChange} keepOne />
          <UsageField conditions={conditions} onChange={onChange} />
        </div>
      </details>
      {selection.excluded.length > 0 && (
        <div className="border-t border-line pt-3">
          <h3 className="text-sm font-medium">뺀 도구</h3>
          <ul className="mt-1">
            {selection.excluded.map((slug) => (
              <li key={slug} className="flex items-center justify-between text-sm">
                {data.tools.find((t) => t.slug === slug)?.name}
                <Button
                  variant="ghost"
                  size="sm"
                  className="-mr-2"
                  onClick={() => onSelection({ excluded: selection.excluded.filter((x) => x !== slug) })}
                >
                  다시 넣기
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

function Summary({
  stack,
  conditions,
  selection,
  data,
  exchange,
  search,
  onSpend,
}: {
  stack: Stack;
  conditions: Conditions;
  selection: Selection;
  data: Dataset;
  exchange: Exchange;
  search: string;
  onSpend: () => void;
}) {
  const total = conditions.capabilities.length;
  const checks = stack.items.filter((i) => i.fit.status === "check").length;
  const complete = isComplete(stack, conditions);
  const ratio = conditions.budget > 0 ? Math.round((stack.totalKrw / conditions.budget) * 100) : null;

  // 빈 기능이 있으면 예산을 얼마나 늘려야 하는지, 늘려도 안 되는지 알려 준다.
  const needed = useMemo(() => {
    if (complete) return null;
    const free = optimize({ ...conditions, budget: LIMITS.budget.max }, { ...selection, strategy: "cost" }, data);
    return free.covered === conditions.capabilities.length ? free.totalKrw : null;
  }, [complete, conditions, selection, data]);

  // 예산을 남겼으면, 그 돈을 더 쓰면 무엇이 나아지는지 알려 준다. 나아지는 것은 셀 수 있는 도구 수로만 말한다.
  const merged = useMemo(() => {
    if (!complete || stack.totalKrw >= conditions.budget) return null;
    const next = optimize({ ...conditions, preferFree: false }, { ...selection, strategy: "unified" }, data);
    const better = isComplete(next, conditions) && next.items.length < stack.items.length && next.totalKrw > stack.totalKrw;
    // 돈을 더 안 써도 줄일 수 있는 만큼은 빼고 말한다.
    const free = optimize({ ...conditions, budget: stack.totalKrw }, { ...selection, strategy: "unified" }, data);
    return better && next.items.length < free.items.length ? next : null;
  }, [complete, conditions, selection, data, stack]);
  const unspent = complete && conditions.budget > 0 && stack.totalKrw === 0;

  return (
    <section aria-labelledby="summary-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{describe(conditions)}</p>
          <h1 id="summary-title" className="mt-1 text-[1.625rem] leading-snug sm:text-3xl" aria-live="polite">
            {headline(stack, conditions)}
          </h1>
        </div>
        <ShareLink search={search} title={headline(stack, conditions)} />
      </div>

      {!complete && (
        <p className="mt-2 text-sm">
          {needed !== null && needed > conditions.budget
            ? `전체 예산을 ${won(needed)}으로 늘리면 모두 채울 수 있어요.`
            : needed !== null
              ? "아래에서 안 맞는 도구를 빼면 모두 채울 수 있어요."
              : "예산을 늘려도 채워지지 않는 기능이 있어요. 인원이나 이용 조건을 바꿔 보세요."}
        </p>
      )}

      {(unspent || merged) && (
        <p className="mt-2 text-sm">
          {unspent && "무료 요금제로 다 채워져서 예산을 쓰지 않았어요. "}
          {merged && (
            <>
              {won(merged.totalKrw - stack.totalKrw)}을 {unspent ? "쓰면" : "더 쓰면"} 도구를 {merged.items.length}개까지 줄일 수
              있어요.{" "}
              <button type="button" onClick={onSpend} className="font-medium text-primary underline underline-offset-4 hover:text-primary-dark">
                그 조합 보기
              </button>
            </>
          )}
        </p>
      )}

      <dl className="mt-5 grid grid-cols-2 border-y border-line-strong sm:grid-cols-4 [&>div]:py-3 sm:[&>div]:px-4 sm:[&>div:first-child]:pl-0 sm:[&>div+div]:border-l sm:[&>div+div]:border-line [&_dd]:mt-0.5 [&_dd]:text-xl [&_dd]:font-semibold [&_dd]:tabular-nums [&_dt]:text-xs [&_dt]:text-muted">
        <div>
          <dt>{conditions.months}개월 총비용</dt>
          <dd>{won(stack.totalKrw)}</dd>
        </div>
        <div>
          <dt>예산 사용</dt>
          <dd className={cn(!stack.withinBudget && "text-fail")}>
            {ratio !== null ? `${ratio}%` : stack.totalKrw === 0 ? "쓰지 않음" : "초과"}
          </dd>
        </div>
        <div>
          <dt>채운 기능</dt>
          <dd>
            {stack.covered}/{total}
          </dd>
        </div>
        <div>
          <dt>직접 확인할 도구</dt>
          <dd className={cn(checks > 0 && "text-check")}>{checks}개</dd>
        </div>
      </dl>
      {stack.totalKrw > 0 && (
        <p className="mt-2 text-xs text-muted">
          1달러 = {exchange.usdToKrw.toLocaleString("ko-KR")}원(
          <ExternalLink href={exchange.source.url}>{exchange.source.title}</ExternalLink>, {dateKo(exchange.date)})으로 계산했고 세금은
          뺐어요.
        </p>
      )}
    </section>
  );
}

function ShareLink({ search, title }: { search: string; title: string }) {
  const [status, setStatus] = useState<"idle" | "done" | "failed">("idle");
  const link = () => `${window.location.origin}/result?${search}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setStatus("done");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 4_000);
  };
  // 폰에서는 메신저를 바로 고르게 한다. 공유 창이 없는 앱 안 브라우저에서는 복사로 대신한다.
  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url: link() });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  };
  return (
    <div className="sm:text-right">
      <div className="flex gap-2 sm:justify-end">
        <Button className="hidden pointer-coarse:inline-flex" onClick={share}>
          <Send aria-hidden />
          팀에 보내기
        </Button>
        <Button variant="outline" onClick={copy}>
          <Link2 aria-hidden />
          <span aria-live="polite">{status === "done" ? "복사했어요" : "링크 복사"}</span>
        </Button>
      </div>
      <p role="status" className={cn("mt-1.5 max-w-60 text-xs text-muted", status === "failed" && "text-fail")}>
        {status === "failed"
          ? "복사하지 못했어요. 주소창의 주소를 https://부터 모두 복사하세요."
          : "링크에는 조건만 담겨요. 자료가 갱신되면 조합이 달라질 수 있어요."}
      </p>
    </div>
  );
}

function StrategyPicker({
  stacks,
  value,
  onChange,
}: {
  stacks: Record<Strategy, Stack>;
  value: Strategy;
  onChange: (strategy: Strategy) => void;
}) {
  return (
    <fieldset className="mt-3 mb-4">
      <legend className="sr-only">조합을 고르는 기준</legend>
      <div className="grid gap-1.5 sm:grid-cols-3">
        {STRATEGIES.map((strategy, index) => {
          const checks = stacks[strategy].items.filter((i) => i.fit.status === "check").length;
          const same = STRATEGIES.slice(0, index).find((s) => stackKey(stacks[s]) === stackKey(stacks[strategy]));
          return (
            <label
              key={strategy}
              className="rounded-md border border-line bg-surface px-3.5 py-2.5 hover:border-primary has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="strategy"
                checked={value === strategy}
                onChange={() => onChange(strategy)}
                className="sr-only"
              />
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium">{STRATEGY_TEXT[strategy].name}</span>
                <span className="text-sm font-semibold tabular-nums">{won(stacks[strategy].totalKrw)}</span>
              </span>
              <span className="block text-xs text-muted">
                {same ? `${STRATEGY_TEXT[same].name}과 같은 조합이에요` : `${STRATEGY_TEXT[strategy].note}, 도구 ${stacks[strategy].items.length}개${checks > 0 ? `, 확인 필요 ${checks}개` : ""}`}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ChangeLog({
  before,
  after,
  from,
  to,
  onReset,
  onKeep,
}: {
  before: Stack;
  after: Stack;
  from: Conditions;
  to: Conditions;
  onReset: () => void;
  onKeep: () => void;
}) {
  const changes = [
    from.team !== to.team && `팀 ${from.team}명에서 ${to.team}명`,
    from.months !== to.months && `기간 ${from.months}개월에서 ${to.months}개월`,
    from.budget !== to.budget && `예산 ${won(from.budget)}에서 ${won(to.budget)}`,
    from.commercial !== to.commercial && (to.commercial ? "상업 서비스로 변경" : "비상업으로 변경"),
    from.publicRepo !== to.publicRepo && (to.publicRepo ? "저장소 공개" : "저장소 비공개"),
    from.preferFree !== to.preferFree && (to.preferFree ? "무료 먼저" : "유료도 함께 비교"),
  ].filter((x) => x !== false);
  const diff = diffStacks(before, after).filter((d) => d.changed);
  const name = (side: { tool: string | null; plan: string | null }) => (side.tool ? `${side.tool} ${side.plan}` : "없음");

  return (
    <section aria-labelledby="change-title" className="rounded-md border border-primary bg-primary-soft px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="change-title" className="text-base">
            {diff.length === 0 ? "조건을 바꿔도 조합은 그대로예요" : `조합에서 ${diff.length}개 기능이 바뀌었어요`}
          </h2>
          <p className="text-sm text-muted">{changes.length > 0 ? changes.join(", ") : "도구 선택을 바꿨어요."}</p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={onKeep}>
            지금 조건을 기준으로
          </Button>
          <Button variant="outline" size="sm" onClick={onReset}>
            <RotateCcw aria-hidden />
            되돌리기
          </Button>
        </div>
      </div>
      {(diff.length > 0 || before.totalKrw !== after.totalKrw) && (
        <ul className="mt-3 space-y-1 text-sm">
          {diff.map((d) => (
            <li key={d.capability} className="grid gap-x-3 sm:grid-cols-[7rem_1fr]">
              <span className="font-medium">{capabilityName(d.capability)}</span>
              <span>
                <span className="text-muted line-through decoration-line-strong">{name(d.from)}</span>
                <span className="mx-1.5 text-muted" aria-label="에서">→</span>
                <span className="font-medium">{name(d.to)}</span>
              </span>
            </li>
          ))}
          <li className="grid gap-x-3 tabular-nums sm:grid-cols-[7rem_1fr]">
            <span className="font-medium">총비용</span>
            <span>
              <span className="text-muted">{won(before.totalKrw)}</span>
              <span className="mx-1.5 text-muted" aria-label="에서">→</span>
              <span className="font-medium">{won(after.totalKrw)}</span>
            </span>
          </li>
        </ul>
      )}
    </section>
  );
}
