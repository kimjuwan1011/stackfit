"use client";

import { UserRound, UserRoundMinus, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { BudgetField, StepperField } from "@/components/condition-fields";
import { FitMark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { won } from "@/lib/format";
import { CAPABILITIES } from "@/lib/stack/capabilities";
import type { CapabilityId } from "@/lib/stack/capability-ids";
import { LIMITS, PRESETS, PROJECT_TYPES, type Conditions, type ProjectType } from "@/lib/stack/conditions";
import type { growthFor } from "@/lib/stack/growth-engine";
import type { TeamGrowth } from "@/lib/stack/team-growth";
import { useDraft } from "@/lib/use-draft";

const START = { conditions: PRESETS.school.conditions, capability: "project" as CapabilityId };

const DOT = {
  pass: "border-pass bg-pass",
  check: "border-check bg-check-soft",
  fail: "scale-75 border-line-strong bg-transparent",
};

function pickNote(steps: TeamGrowth["steps"], team: number) {
  const { pick } = steps[team - 1];
  if (!pick) return "이 조건에 맞는 도구를 찾지 못했어요.";
  const changed = (s: TeamGrowth["steps"][number]) => s.pick?.slug !== pick.slug;
  const from = steps.findLastIndex((s, i) => i < team && changed(s));
  if (from >= 0) {
    const before = steps[from].pick;
    return before ? `${from + 2}명부터 ${before.name} 대신 들어가요.` : `${from + 2}명부터 들어가요.`;
  }
  const next = steps.find(changed);
  return next ? `${next.team - 1}명까지 쓸 수 있어요.` : `${steps.length}명까지 늘어도 그대로예요.`;
}

const paid = ({ plan, krw }: { plan: string; krw: number }, months: number) => `${plan} 요금제, ${months}개월 ${won(krw)}`;

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; name: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          const next = options.find((o) => o.value === e.target.value);
          if (next) onChange(next.value);
        }}
        className="mt-1.5 block h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}

/** 처음 화면은 서버가 계산해 둔 값을 쓰고, 조건을 바꿀 때만 계산 파일을 받는다. */
function useGrowth(initial: TeamGrowth, conditions: Conditions, capability: CapabilityId) {
  const [engine, setEngine] = useState<{ growthFor: typeof growthFor } | null>(null);
  const [failed, setFailed] = useState(false);
  const isStart = conditions === START.conditions && capability === START.capability;

  useEffect(() => {
    if (isStart || engine || failed) return;
    let active = true;
    import("@/lib/stack/growth-engine").then(
      (loaded) => active && setEngine(loaded),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [isStart, engine, failed]);

  const growth = useMemo(
    () => (isStart ? initial : (engine?.growthFor(capability, conditions) ?? null)),
    [isStart, initial, engine, capability, conditions],
  );
  return { growth, failed };
}

export function TeamGrowthSimulator({
  initial,
  viewable,
}: {
  initial: TeamGrowth;
  /** AI가 STACKFIT이 조사한 도구를 맨 먼저 말한 적이 있는 기능 */
  viewable: CapabilityId[];
}) {
  const [conditions, setConditions] = useDraft("home", START.conditions);
  const [wanted, setWanted] = useState<CapabilityId>(START.capability);
  const [team, setTeam] = useState(2);
  const capabilities = CAPABILITIES.filter((c) => viewable.includes(c.id) && conditions.capabilities.includes(c.id));
  const capability = capabilities.some((c) => c.id === wanted) ? wanted : START.capability;
  const { growth, failed } = useGrowth(initial, conditions, capability);

  return (
    <div className="sheet">
      <fieldset className="grid grid-cols-2 gap-3 border-b border-line px-4 py-4 sm:px-5 lg:grid-cols-4">
        <legend className="sr-only">시뮬레이터 조건</legend>
        <SelectField<ProjectType>
          label="프로젝트 유형"
          value={conditions.type}
          options={PROJECT_TYPES.map((type) => ({ value: type, name: PRESETS[type].name }))}
          onChange={(type) => setConditions(PRESETS[type].conditions)}
        />
        <SelectField<CapabilityId>
          label="볼 기능"
          value={capability}
          options={capabilities.map((c) => ({ value: c.id, name: c.name }))}
          onChange={setWanted}
        />
        <StepperField
          label="프로젝트 기간"
          unit="개월"
          value={conditions.months}
          limits={LIMITS.months}
          onChange={(months) => setConditions({ ...conditions, months })}
        />
        <BudgetField
          compact
          value={conditions.budget}
          months={conditions.months}
          onChange={(budget) => setConditions({ ...conditions, budget })}
        />
      </fieldset>
      {growth ? (
        <Growth growth={growth} conditions={conditions} team={team} setTeam={setTeam} />
      ) : (
        <p role="status" className="grid min-h-96 place-items-center px-4 text-sm text-muted">
          {failed ? "계산에 필요한 파일을 받지 못했어요. 새로고침해 주세요." : "다시 검사하고 있어요."}
        </p>
      )}
    </div>
  );
}

function Growth({
  growth: { steps, tools, answers, uncovered },
  conditions: { months, budget },
  team,
  setTeam,
}: {
  growth: TeamGrowth;
  conditions: Conditions;
  team: number;
  setTeam: (team: number) => void;
}) {
  const step = steps[team - 1];
  const { pick } = step;

  return (
    <>
      <div className="grid gap-x-10 gap-y-4 border-b border-line px-4 py-4 sm:px-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <fieldset className="min-w-0">
          <legend className="text-sm font-medium">
            팀 인원 <span className="tabular-nums">{team}명</span>
          </legend>
          <div className="mt-1.5 grid max-w-xl grid-cols-6 gap-1 sm:grid-cols-12">
            {steps.map(({ team: n }) => (
              <label
                key={n}
                className={cn(
                  "relative grid h-11 place-items-center rounded-md border transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
                  n <= team ? "border-primary bg-primary-soft text-primary" : "border-line text-line-strong hover:border-primary",
                )}
              >
                <input
                  type="radio"
                  name="team-growth"
                  aria-label={`${n}명`}
                  checked={n === team}
                  onChange={() => setTeam(n)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <UserRound className="size-5" aria-hidden />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setTeam(team - 1)} disabled={team === 1}>
            <UserRoundMinus aria-hidden />
            빼기
          </Button>
          <Button onClick={() => setTeam(team + 1)} disabled={team === steps.length} className="flex-1">
            <UserRoundPlus aria-hidden />
            팀원 추가
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_17rem]">
        <div className="border-b border-line px-4 py-4 sm:px-5 lg:border-b-0 lg:border-l">
          <div aria-live="polite">
            <p className="text-xs text-muted">{team}명이 {budget === 0 ? "0원으로" : `${won(budget)} 안에서`} 쓸 도구</p>
            <p key={pick?.slug} className="flex items-center gap-3 text-xl font-semibold transition duration-300 starting:translate-y-2 starting:opacity-0">
              {pick?.name ?? "없음"}
              {pick && <FitMark status={pick.status} />}
            </p>
            <p className="text-sm text-muted">{pickNote(steps, team)}</p>
            {pick && pick.krw > 0 && <p className="text-sm text-muted">{paid(pick, months)}</p>}
            <p className="mt-4 text-sm">
              AI 답변 {answers}개 중 맨 먼저 말한 도구를 바로 쓸 수 있는 답변은{" "}
              <strong className="font-semibold tabular-nums">{step.ready}개</strong>예요.
            </p>
          </div>
          <p className="mt-1 text-xs text-muted">네모 하나가 답변 하나예요. {uncovered > 0 && `${uncovered}개는 STACKFIT이 조사하지 않은 도구를 먼저 말했거나 도구를 말하지 않았어요.`}</p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href={`/result?${step.search}`}>{team}명 조합 전체 보기</Link>
          </Button>
        </div>
        <ul aria-label="AI가 맨 먼저 말한 도구" className="divide-y divide-line lg:order-first">
          {tools.map((tool, i) => {
            const fit = step.fits[i];
            const { status } = fit;
            const picked = tool.slug === pick?.slug;
            return (
              <li
                key={tool.slug}
                className={cn(
                  "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-2.5 transition-colors duration-300 sm:grid-cols-[5rem_10rem_1fr_6rem] sm:px-5",
                  picked && "bg-background shadow-[inset_3px_0_0_var(--color-primary)]",
                )}
              >
                <span className={cn("text-sm font-medium", status === "fail" && "text-muted line-through")}>{tool.name}</span>
                <FitMark status={status} className="sm:order-last sm:justify-self-end" />
                <span className="col-span-2 flex flex-wrap gap-1 sm:col-span-1" aria-hidden>
                  {Array.from({ length: tool.first }, (_, d) => (
                    <span key={d} className={cn("size-3 rounded-[3px] border transition duration-300", DOT[status])} />
                  ))}
                </span>
                <span className="col-span-2 text-xs text-muted sm:col-span-1">
                  <span className="sr-only">답변 {tool.first}개가 맨 먼저 말했어요. </span>
                  {fit.krw > 0 && `${paid(fit, months)}. `}
                  {fit.reason}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
