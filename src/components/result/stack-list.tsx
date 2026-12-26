"use client";

import { ChevronDown, Pin, PinOff } from "lucide-react";
import Link from "next/link";
import { ExternalLink, OfficialSource } from "@/components/external";
import { FitMark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { usd, won } from "@/lib/format";
import { genrankQuestion } from "@/lib/links";
import { CAPABILITIES, capabilityName } from "@/lib/stack/capabilities";
import type { Conditions } from "@/lib/stack/conditions";
import type { FitCheck } from "@/lib/stack/fit";
import type { Assignment, Stack, StackItem } from "@/lib/stack/optimize";
import type { CapabilityId } from "@/lib/stack/schema";

const RANK = { fail: 0, check: 1, pass: 2 };

export function costBreakdown({ cost, plan }: StackItem, conditions: Conditions) {
  if (!plan.price || cost.cycle === "free") return "무료 요금제";
  const perMonth = cost.cycle === "monthly" ? plan.price.monthly! : plan.price.annualPerMonth!;
  const months = conditions.months + cost.extraMonths;
  const bundle = cost.seats > conditions.team ? `(${conditions.team}명도 ${cost.seats}개부터 사요)` : "";
  const seats = plan.price.unit === "seat" ? ` × 좌석 ${cost.seats}개${bundle}` : "";
  const capped = plan.price.monthlyCap !== null && perMonth * cost.seats > plan.price.monthlyCap;
  return `${cost.cycle === "monthly" ? "월 결제" : "연 결제"} ${usd(perMonth)}${seats} × ${months}개월${
    capped ? ` (월 ${usd(plan.price.monthlyCap!)} 상한)` : ""
  } = ${usd(cost.usd)}`;
}

function CheckRow({ check }: { check: FitCheck }) {
  return (
    <li className="grid grid-cols-[6rem_1fr] gap-3 py-2 sm:grid-cols-[6rem_7rem_1fr]">
      <FitMark status={check.status} />
      <span className="text-sm font-medium">{check.label}</span>
      <span className="col-span-2 text-sm text-muted sm:col-span-1">{check.detail}</span>
    </li>
  );
}

function EvidenceLine({ assignment, questions }: { assignment: Assignment; questions: Record<string, string> }) {
  const { capability, evidence } = assignment;
  if (!evidence) return null;
  const slugs = CAPABILITIES.find((c) => c.id === capability)?.questions ?? [];
  return (
    <li className="py-1.5 text-sm text-muted">
      <Link href={`/categories/${capability}`} className="font-medium text-ink hover:text-primary">
        {capabilityName(capability)}
      </Link>
      {": "}
      {evidence.answers === 0
        ? "GenRank에 이 기능을 물은 질문이 없어 AI 근거가 없어요."
        : `AI 답변 ${evidence.answers}개 중 ${evidence.mentions}개가 언급했어요. `}
      {slugs.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs" aria-label="GenRank 질문">
          {slugs.map((q) => (
            <li key={q}>
              <ExternalLink href={genrankQuestion(q)}>{questions[q]}</ExternalLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Item({
  item,
  stack,
  conditions,
  questions,
  onReplace,
  onPin,
  onExclude,
}: { item: StackItem } & Shared & Actions) {
  const assignments = stack.assignments.filter((a) => a.tool === item.tool.slug);
  const checks = [...item.fit.checks].sort((a, b) => RANK[a.status] - RANK[b.status]);
  // 통과한 도구는 가장 자주 갈리는 조건인 인원을 이유로 먼저 보여 준다.
  const reason = (checks.find((c) => c.id === "members") ?? checks.find((c) => c.id === "meeting"))?.detail;
  const open = checks.filter((c) => c.status !== "pass");
  const passed = checks.filter((c) => c.status === "pass");
  const sources = item.tool.sources.filter((s) => item.plan.sources.includes(s.id));
  // 회의 60분처럼 기능에 딸린 제한은 접지 않고 기능 옆에 바로 적는다.
  const noteFor = (id: CapabilityId) => item.plan.grants.find((g) => g.capability === id)?.note;
  const limits = [...item.plan.usageCaps.map((c) => c.text), ...item.plan.notes];

  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-x-4">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-2">
            <Link href={`/tools/${item.tool.slug}`} className="text-base hover:text-primary">
              {item.tool.name}
            </Link>
            <span className="text-sm font-normal text-muted">{item.plan.name}</span>
          </h3>
        </div>
        <div className="max-w-[45%] shrink-0 text-right">
          <p className="font-semibold tabular-nums">{won(item.krw)}</p>
          <p className="text-xs text-muted tabular-nums">{costBreakdown(item, conditions)}</p>
        </div>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
        <FitMark status={item.fit.status} />
        {item.fit.status === "pass" && <span>{reason}</span>}
      </p>

      <ul className="mt-3 divide-y divide-line border-y border-line">
        {assignments.map((a) => (
          <li key={a.capability} className="flex items-center justify-between gap-x-3 py-1.5">
            <div className="min-w-0 text-sm">
              {capabilityName(a.capability)}
              {a.pinned && <span className="ml-2 text-xs font-medium text-primary">고정함</span>}
              {a.evidence && a.evidence.answers > 0 && (
                <span className="block text-xs text-muted tabular-nums sm:ml-2 sm:inline">
                  AI 답변 {a.evidence.answers}개 중 {a.evidence.mentions}개 언급
                </span>
              )}
              {noteFor(a.capability) && <p className="text-xs text-muted">{noteFor(a.capability)}</p>}
            </div>
            <span className="-mr-2 flex shrink-0">
              <Button variant="ghost" size="sm" aria-pressed={a.pinned} onClick={() => onPin(a.capability, a.pinned ? null : item.tool.slug)}>
                {a.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                {a.pinned ? "고정 풀기" : "고정"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onReplace(a.capability)}>
                다른 도구 보기
              </Button>
            </span>
          </li>
        ))}
      </ul>

      {open.length > 0 && (
        <ul className="mt-2 divide-y divide-line">
          {open.map((c, i) => (
            <CheckRow key={`${c.id}-${i}`} check={c} />
          ))}
        </ul>
      )}

      <details className="group mt-2">
        <summary className="flex h-10 list-none items-center gap-1 text-sm text-muted hover:text-primary">
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          고른 이유와 제한
        </summary>
        <div className="space-y-4 pb-2">
          <section>
            <h4 className="text-xs font-semibold text-muted">통과한 검사</h4>
            <ul className="divide-y divide-line">
              {passed.map((c, i) => (
                <CheckRow key={`${c.id}-${i}`} check={c} />
              ))}
            </ul>
          </section>
          {limits.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold text-muted">알아 둘 제한</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {limits.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h4 className="text-xs font-semibold text-muted">AI 언급</h4>
            <ul>
              {assignments.map((a) => (
                <EvidenceLine key={a.capability} assignment={a} questions={questions} />
              ))}
            </ul>
          </section>
          <section>
            <h4 className="text-xs font-semibold text-muted">공식 자료</h4>
            <ul className="mt-1 space-y-1">
              {sources.map((s) => (
                <li key={s.id}>
                  <OfficialSource source={s} />
                </li>
              ))}
            </ul>
          </section>
          <Button variant="outline" size="sm" onClick={() => onExclude(item.tool.slug)}>
            이 도구 빼고 다시 짜기
          </Button>
        </div>
      </details>
    </li>
  );
}

type Shared = { stack: Stack; conditions: Conditions; questions: Record<string, string> };

type Actions = {
  onReplace: (capability: CapabilityId) => void;
  onPin: (capability: CapabilityId, tool: string | null) => void;
  onExclude: (tool: string) => void;
};

export function StackList({ stack, conditions, questions, ...actions }: Shared & Actions) {
  const missing = stack.assignments.filter((a) => a.tool === null);
  return (
    <ul className="sheet divide-y divide-line">
      {stack.items.map((item) => (
        <Item key={item.tool.slug} item={item} stack={stack} conditions={conditions} questions={questions} {...actions} />
      ))}
      {missing.map((a) => (
        <li key={a.capability} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div>
            <p className="font-medium">{capabilityName(a.capability)}</p>
            <p className="text-sm text-fail">조건에 맞는 도구를 찾지 못했어요.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => actions.onReplace(a.capability)}>
            후보와 이유 보기
          </Button>
        </li>
      ))}
    </ul>
  );
}
