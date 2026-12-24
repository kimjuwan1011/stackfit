import { Check, CircleQuestionMark, History, Minus, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { FitStatus } from "@/lib/stack/fit";
import type { Verdict } from "@/lib/stack/schema";

type Tone = "pass" | "fail" | "check" | "past" | "none";
const TONES: Record<Tone, { box: string; text: string }> = {
  pass: { box: "bg-pass-soft text-pass", text: "text-pass" },
  fail: { box: "bg-fail-soft text-fail", text: "text-fail" },
  check: { box: "bg-check-soft text-check", text: "text-check" },
  past: { box: "bg-past-soft text-past", text: "text-past" },
  none: { box: "bg-background text-muted", text: "text-muted" },
};

export const FIT_LABEL: Record<FitStatus, string> = {
  pass: "통과",
  check: "확인 필요",
  fail: "불충족",
};
export const VERDICT_LABEL: Record<Verdict, string> = {
  match: "일치",
  mismatch: "불일치",
  outdated: "과거 정책",
  unverified: "확인 필요",
  not_mentioned: "언급 없음",
};

const FIT: Record<FitStatus, [Tone, LucideIcon]> = {
  pass: ["pass", Check],
  check: ["check", CircleQuestionMark],
  fail: ["fail", X],
};
const VERDICT: Record<Verdict, [Tone, LucideIcon]> = {
  match: ["pass", Check],
  mismatch: ["fail", X],
  outdated: ["past", History],
  unverified: ["check", CircleQuestionMark],
  not_mentioned: ["none", Minus],
};

function Mark({
  tone,
  icon: Icon,
  label,
  iconOnly,
  className,
}: {
  tone: Tone;
  icon: LucideIcon;
  label: string;
  iconOnly?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap", TONES[tone].text, className)}>
      <span className={cn("grid size-5 shrink-0 place-items-center rounded-[4px]", TONES[tone].box)}>
        <Icon className="size-3.5" strokeWidth={2.5} aria-hidden />
      </span>
      <span className={iconOnly ? "sr-only" : undefined}>{label}</span>
    </span>
  );
}

export function FitMark({ status, ...rest }: { status: FitStatus; iconOnly?: boolean; className?: string }) {
  const [tone, icon] = FIT[status];
  return <Mark tone={tone} icon={icon} label={FIT_LABEL[status]} {...rest} />;
}

export function VerdictMark({ verdict, ...rest }: { verdict: Verdict; iconOnly?: boolean; className?: string }) {
  const [tone, icon] = VERDICT[verdict];
  return <Mark tone={tone} icon={icon} label={VERDICT_LABEL[verdict]} {...rest} />;
}
