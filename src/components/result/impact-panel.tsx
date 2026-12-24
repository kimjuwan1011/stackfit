import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { FitMark } from "@/components/mark";
import { josa, won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import type { Impact } from "@/lib/stack/impact";

function Change({ label, from, to }: { label: string; from: string; to: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 flex flex-wrap items-center gap-x-1.5 tabular-nums">
        <span className="text-muted">{from}</span>
        <ArrowRight className="size-3.5 text-muted" aria-label="에서" />
        <strong className="text-lg font-semibold">{to}</strong>
      </dd>
    </div>
  );
}

/** 안 맞는 도구가 빠지고 빈자리가 채워지는 전후를 한눈에 보여 준다. */
export function ImpactPanel({ impact, mention, action }: { impact: Impact; mention?: string; action?: ReactNode }) {
  const { tool, before, after, keep, lost } = impact;
  const total = before.assignments.length;
  const filled = after.items.filter((i) => impact.replacements.some((r) => r.tool?.slug === i.tool.slug));
  const empty = impact.replacements.filter((r) => r.tool === null);

  return (
    <div className="sheet overflow-hidden">
      <div className="grid sm:grid-cols-[1fr_auto_1fr]">
        <div className="bg-fail-soft/50 px-4 py-4 sm:px-5">
          <p className="text-xs text-muted">{mention ?? lost.map(capabilityName).join(", ")}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-xl">{tool.name}</h3>
            <FitMark status="fail" />
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {impact.blocked.map((b) => (
              <li key={b.plan}>
                <span className="font-medium">{b.plan}</span>{" "}
                {b.reasons.length > 0 ? b.reasons.map((r) => r.detail).join(" ") : "조건에 맞아요."}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid place-items-center border-y border-line py-1.5 sm:border-x sm:border-y-0 sm:px-3">
          <ArrowRight className="size-5 rotate-90 text-muted sm:rotate-0" aria-hidden />
        </div>
        <div className="bg-pass-soft/50 px-4 py-4 sm:px-5">
          <p className="text-xs text-muted">빈자리에 들어온 도구</p>
          <ul className="space-y-3">
            {filled.map((item) => (
              <li key={item.tool.slug}>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-xl font-semibold">{item.tool.name}</span>
                  <FitMark status={item.fit.status} />
                </div>
                <p className="mt-2 text-sm">
                  <span className="font-medium">{item.plan.name}</span>{" "}
                  {(item.fit.checks.find((c) => c.status === "check") ?? item.fit.checks[0]).detail}
                </p>
              </li>
            ))}
            {empty.map((r) => (
              <li key={r.capability} className="mt-1 text-sm font-medium">
                {capabilityName(r.capability)}: 맞는 도구 없음
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-t border-line px-4 py-3 sm:px-5">
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          <Change label="채운 기능" from={`${before.covered}/${total}`} to={`${after.covered}/${total}`} />
          {keep && <Change label={`조합 총비용 (${josa(tool.name, tool.nameKo, "을/를")} 계속 쓸 때와 비교)`} from={won(before.totalKrw)} to={won(after.totalKrw)} />}
        </dl>
        {action}
      </div>
    </div>
  );
}
