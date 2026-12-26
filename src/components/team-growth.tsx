"use client";

import { UserRound, UserRoundMinus, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FitMark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { TeamGrowth } from "@/lib/stack/team-growth";

const DOT = {
  pass: "border-pass bg-pass",
  check: "border-check bg-check-soft",
  fail: "scale-75 border-line-strong bg-transparent",
};

function pickNote(steps: TeamGrowth["steps"], team: number) {
  const { pick } = steps[team - 1];
  const from = steps.findLastIndex((s, i) => i < team && s.pick !== pick);
  if (from >= 0) return `${from + 2}명부터 ${steps[from].pick} 대신 들어가요.`;
  const next = steps.find((s) => s.pick !== pick);
  return next ? `${next.team - 1}명까지 쓸 수 있어요.` : "팀이 늘어도 그대로예요.";
}

export function TeamGrowthSimulator({ growth }: { growth: TeamGrowth }) {
  const { steps, tools, answers, uncovered } = growth;
  const [team, setTeam] = useState(2);
  const step = steps[team - 1];
  const pickFit = step.fits[tools.findIndex((t) => t.name === step.pick)];

  return (
    <div className="sheet">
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
            <p className="text-xs text-muted">{team}명이 0원으로 쓸 도구</p>
            <p key={step.pick} className="flex items-center gap-3 text-xl font-semibold transition duration-300 starting:translate-y-2 starting:opacity-0">
              {step.pick ?? "없음"}
              {pickFit && <FitMark status={pickFit.status} />}
            </p>
            <p className="text-sm text-muted">{pickNote(steps, team)}</p>
            <p className="mt-4 text-sm">
              AI 답변 {answers}개 중 맨 먼저 말한 도구를 바로 쓸 수 있는 답변은{" "}
              <strong className="font-semibold tabular-nums">{step.ready}개</strong>예요.
            </p>
          </div>
          <p className="mt-1 text-xs text-muted">네모 하나가 답변 하나예요. {uncovered}개는 STACKFIT이 조사하지 않은 도구를 먼저 말했어요.</p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href={`/result?${step.search}`}>{team}명 조합 전체 보기</Link>
          </Button>
        </div>
        <ul aria-label="AI가 맨 먼저 말한 도구" className="divide-y divide-line lg:order-first">
          {tools.map((tool, i) => {
            const { status, reason } = step.fits[i];
            const picked = tool.name === step.pick;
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
                  {reason}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
