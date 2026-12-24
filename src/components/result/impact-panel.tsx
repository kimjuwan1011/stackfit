import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { josa, won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import type { Impact } from "@/lib/stack/impact";

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0">
      <h3 className="text-xs font-semibold text-muted">{title}</h3>
      <div className="mt-1.5 space-y-1 text-sm">{children}</div>
    </div>
  );
}

/** 도구 하나가 조건에 안 맞을 때 조합 전체가 어떻게 바뀌는지 원인부터 결과까지 보여 준다. */
export function ImpactPanel({ impact, action }: { impact: Impact; action?: ReactNode }) {
  const { tool, before, after, keep } = impact;
  const total = before.assignments.length;
  return (
    <div className="sheet px-4 sm:px-5">
      <div className="divide-y divide-line sm:grid sm:grid-cols-[1.15fr_0.8fr_1fr_1.15fr] sm:divide-x sm:divide-y-0">
        <Step title="안 맞는 이유">
          {impact.blocked.map((b) => (
            <p key={b.plan}>
              <span className="font-medium">{b.plan}</span>{" "}
              {b.reasons.length > 0 ? b.reasons.map((r) => r.detail).join(" ") : "조건에 맞아요."}
            </p>
          ))}
        </Step>
        <Step title="비는 기능">
          {impact.lost.map((id) => (
            <p key={id} className="font-medium">
              {capabilityName(id)}
            </p>
          ))}
        </Step>
        <Step title="대신 들어갈 도구">
          {impact.replacements.map((r) => (
            <p key={r.capability}>
              <span className="font-medium">{r.tool?.name ?? "맞는 도구 없음"}</span>
              {impact.replacements.length > 1 && <span className="text-muted"> ({capabilityName(r.capability)})</span>}
            </p>
          ))}
        </Step>
        <Step title="조합 전체의 변화">
          <p className="flex flex-wrap items-center gap-x-1.5 tabular-nums">
            채운 기능 <span className="text-muted">{before.covered}/{total}</span>
            <ArrowRight className="size-3.5 text-muted" aria-label="에서" />
            <strong className="font-semibold">
              {after.covered}/{total}
            </strong>
          </p>
          {keep && (
            <p className="text-muted">
              {josa(tool.name, tool.nameKo, "을/를")} 계속 쓰려면 {keep.plan.name}에 {won(keep.krw)}이 들어요.
            </p>
          )}
          <p>
            다시 짠 조합은 <strong className="font-semibold tabular-nums">{won(after.totalKrw)}</strong>이에요.
          </p>
        </Step>
      </div>
      {action && <div className="border-t border-line py-3">{action}</div>}
    </div>
  );
}
