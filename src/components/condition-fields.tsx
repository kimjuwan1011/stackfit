"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { won } from "@/lib/format";
import { LIMITS, type Conditions } from "@/lib/stack/conditions";
import { CAPABILITIES } from "@/lib/stack/capabilities";

type Change = (patch: Partial<Conditions>) => void;

const choiceButton =
  "h-9 rounded-md border border-line bg-surface text-xs text-muted hover:border-primary hover:text-primary aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:font-medium aria-pressed:text-primary";

function useNumberDraft(value: number, limits: { min: number; max: number }, commit: (n: number) => void) {
  const [draft, setDraft] = useState<string | null>(null);
  const parsed = draft === null ? value : draft === "" ? Number.NaN : Number(draft);
  const invalid = !Number.isInteger(parsed) || parsed < limits.min || parsed > limits.max;
  return {
    draft,
    invalid,
    onChange: (text: string) => {
      const digits = text.replace(/[^\d]/g, "").slice(0, 9);
      setDraft(digits);
      const next = Number(digits);
      if (digits !== "" && next >= limits.min && next <= limits.max) commit(next);
    },
    reset: () => setDraft(null),
    // 지우고 나가면 마지막으로 친 한 자리만 남고, 범위를 넘기면 그 앞자리까지만 남는다. 가장 가까운 값으로 맞춘다.
    onBlur: () => {
      if (draft !== null && invalid) commit(Math.min(limits.max, Math.max(limits.min, Number(draft))));
      setDraft(null);
    },
  };
}

export function StepperField({
  label,
  unit,
  value,
  limits,
  choices,
  hint,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  limits: { min: number; max: number };
  choices?: number[];
  hint?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const field = useNumberDraft(value, limits, onChange);
  const step = (delta: number) => {
    field.reset();
    onChange(Math.min(limits.max, Math.max(limits.min, value + delta)));
  };
  const button = "grid size-11 place-items-center text-muted hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed";

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div
        className={cn(
          "mt-1.5 flex h-11 items-center rounded-md border border-line-strong bg-surface focus-within:border-primary",
          field.invalid && "border-fail",
        )}
      >
        <button type="button" className={button} onClick={() => step(-1)} disabled={value <= limits.min} aria-label={`${label} 줄이기`}>
          <Minus className="size-4" aria-hidden />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
          <input
            id={id}
            inputMode="numeric"
            value={field.draft ?? value}
            onChange={(e) => field.onChange(e.target.value)}
            onBlur={field.onBlur}
            aria-invalid={field.invalid}
            aria-describedby={field.invalid || hint ? `${id}-hint` : undefined}
            className="w-[3.5ch] bg-transparent text-right font-semibold tabular-nums outline-none"
          />
          <span className="text-sm whitespace-nowrap text-muted">{unit}</span>
        </div>
        <button type="button" className={button} onClick={() => step(1)} disabled={value >= limits.max} aria-label={`${label} 늘리기`}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      {choices && (
        <div className="mt-1.5 grid grid-cols-6 gap-1 sm:grid-cols-3" role="group" aria-label={`${label} 고르기`}>
          {choices.map((choice) => (
            <button
              key={choice}
              type="button"
              aria-pressed={value === choice}
              onClick={() => {
                field.reset();
                onChange(choice);
              }}
              className={choiceButton}
            >
              {choice}
              {unit}
            </button>
          ))}
        </div>
      )}
      {(field.invalid || hint) && (
        <p id={`${id}-hint`} className={cn("mt-1.5 text-xs text-muted", field.invalid && "text-fail")}>
          {field.invalid ? `${limits.min}에서 ${limits.max} 사이로 입력하세요.` : hint}
        </p>
      )}
    </div>
  );
}

const BUDGET_CHOICES = [0, 100_000, 500_000, 1_000_000];
const perMonth = (n: number) => won(n < 10_000 ? Math.round(n) : Math.round(n / 1_000) * 1_000);
const shortWon = (n: number) => (n === 0 ? "0원" : `${n / 10_000}만원`);

export function BudgetField({
  value,
  months,
  compact,
  onChange,
}: {
  value: number;
  months: number;
  /** 다른 입력과 한 줄에 놓을 때 고르기 버튼과 설명을 뺀다. */
  compact?: boolean;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const field = useNumberDraft(value, LIMITS.budget, onChange);
  const shown = field.draft === null ? value.toLocaleString("ko-KR") : field.draft === "" ? "" : Number(field.draft).toLocaleString("ko-KR");

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        전체 예산
      </label>
      <div
        className={cn(
          "mt-1.5 flex h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-3 focus-within:border-primary",
          field.invalid && "border-fail",
        )}
      >
        <input
          ref={input}
          id={id}
          inputMode="numeric"
          value={shown}
          onChange={(e) => field.onChange(e.target.value)}
          onBlur={field.onBlur}
          aria-invalid={field.invalid}
          aria-describedby={!compact || field.invalid ? `${id}-hint` : undefined}
          className="min-w-0 flex-1 bg-transparent text-right font-semibold tabular-nums outline-none"
        />
        <span className="text-sm text-muted">원</span>
      </div>
      {!compact && (
        <div className="mt-1.5 grid grid-cols-3 gap-1" role="group" aria-label="예산 고르기">
          {BUDGET_CHOICES.map((choice) => (
            <button
              key={choice}
              type="button"
              aria-pressed={value === choice}
              onClick={() => {
                field.reset();
                onChange(choice);
              }}
              className={choiceButton}
            >
              {shortWon(choice)}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!BUDGET_CHOICES.includes(value)}
            onClick={() => {
              input.current?.focus();
              input.current?.select();
            }}
            className={cn(choiceButton, "col-span-2")}
          >
            직접 입력
          </button>
        </div>
      )}
      {(!compact || field.invalid) && (
        <p id={`${id}-hint`} className={cn("mt-1.5 text-xs text-muted", field.invalid && "text-fail")}>
          {field.invalid
            ? "0원부터 1억 원 사이로 입력하세요."
            : value === 0
              ? "월 예산이 아니라 프로젝트가 끝날 때까지 쓰는 돈이에요."
              : `${months}개월 동안 쓰는 돈이에요. 한 달에 약 ${perMonth(value / months)}이에요.`}
        </p>
      )}
    </div>
  );
}

export function CheckField({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-start gap-2.5 py-1.5">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-[18px] shrink-0 accent-primary"
      />
      <span className="text-sm">
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** keepOne: 결과 화면에서는 계산할 기능이 하나는 있어야 해서 마지막 하나를 끄지 못하게 한다. */
export function CapabilityField({ conditions, onChange, keepOne }: { conditions: Conditions; onChange: Change; keepOne?: boolean }) {
  const { capabilities } = conditions;
  const locked = keepOne === true && capabilities.length === 1;
  return (
    <fieldset>
      <legend className="text-sm font-medium">필요한 기능</legend>
      <div className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4">
        {CAPABILITIES.map((c) => {
          const checked = capabilities.includes(c.id);
          return (
            <CheckField
              key={c.id}
              label={c.name}
              hint={c.short}
              checked={checked}
              disabled={locked && checked}
              onChange={(next) =>
                onChange({
                  // 고르는 순서와 상관없이 항상 같은 순서로 둔다.
                  capabilities: CAPABILITIES.map((x) => x.id).filter((id) =>
                    id === c.id ? next : capabilities.includes(id),
                  ),
                })
              }
            />
          );
        })}
      </div>
      {locked && <p className="text-xs text-muted">기능은 하나 이상 있어야 해요.</p>}
    </fieldset>
  );
}

export function UsageField({ conditions, onChange }: { conditions: Conditions; onChange: Change }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">이용 조건</legend>
      <div className="mt-1">
        <CheckField
          label="돈을 버는 서비스예요"
          hint="비상업 전용 요금제를 빼요."
          checked={conditions.commercial}
          onChange={(commercial) => onChange({ commercial })}
        />
        <CheckField
          label="코드 저장소를 공개해도 돼요"
          hint="끄면 공개 저장소에서만 되는 요금제를 빼요."
          checked={conditions.publicRepo}
          onChange={(publicRepo) => onChange({ publicRepo })}
        />
        <CheckField
          label="무료 요금제를 먼저 써요"
          hint="무료로 안 되는 기능에만 유료를 넣어요."
          checked={conditions.preferFree}
          onChange={(preferFree) => onChange({ preferFree })}
        />
      </div>
    </fieldset>
  );
}

const TEAM_CHOICES = [1, 3, 4, 5, 10, 20];
const MONTH_CHOICES = [1, 2, 3, 4, 6, 12];

/** hints: 자리가 넉넉한 조건 화면에서만 빠른 선택과 안내를 함께 보여 준다. */
export function ScaleFields({
  conditions,
  onChange,
  hints,
}: {
  conditions: Conditions;
  onChange: Change;
  hints?: { team: string; months: string };
}) {
  return (
    <>
      <StepperField
        label="팀 인원"
        unit="명"
        value={conditions.team}
        limits={LIMITS.team}
        choices={hints && TEAM_CHOICES}
        hint={hints?.team}
        onChange={(team) => onChange({ team })}
      />
      <StepperField
        label="프로젝트 기간"
        unit="개월"
        value={conditions.months}
        limits={LIMITS.months}
        choices={hints && MONTH_CHOICES}
        hint={hints?.months}
        onChange={(months) => onChange({ months })}
      />
      <BudgetField value={conditions.budget} months={conditions.months} onChange={(budget) => onChange({ budget })} />
    </>
  );
}
