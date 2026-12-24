import Link from "next/link";
import { VerdictMark } from "@/components/mark";
import { findTool, modelName, SNAPSHOT } from "@/lib/data";
import type { Audit, Verdict } from "@/lib/stack/schema";

export const mentioned = (audit: Audit) => audit.findings.filter((f) => f.verdict !== "not_mentioned");
export const countVerdict = (audits: Audit[], verdict: Verdict) =>
  audits.reduce((sum, a) => sum + a.findings.filter((f) => f.verdict === verdict).length, 0);
/** 틀린 답변이 많은 기록부터 */
export const bySeverity = (a: Audit, b: Audit) => {
  const weight = (x: Audit) => countVerdict([x], "mismatch") * 2 + countVerdict([x], "outdated") * 2 + countVerdict([x], "unverified") * 0.1;
  return weight(b) - weight(a);
};

/** 검사 기록 여러 건을 AI별 판정 표로 보여 준다. */
export function AuditMatrix({ audits, showQuestion }: { audits: Audit[]; showQuestion?: boolean }) {
  return (
    <div className="sheet relative overflow-x-auto" tabIndex={0} role="region" aria-label="AI별 판정 표">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th scope="col" className="sticky left-0 bg-surface px-4 py-2.5 font-medium">
              검사한 조건
            </th>
            {SNAPSHOT.models.map((m) => (
              <th key={m.id} scope="col" className="w-[5.5rem] px-2 py-2.5 text-center font-medium">
                {m.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {audits.map((audit) => (
            <tr key={audit.id} className="hover:bg-background">
              <th scope="row" className="sticky left-0 max-w-44 bg-surface px-4 py-2.5 font-normal sm:max-w-none">
                <Link href={`/audit/${audit.id}`} className="group block">
                  <span className="font-medium group-hover:text-primary">{findTool(audit.tool)?.name}</span>{" "}
                  <span className="text-muted">{audit.label}</span>
                  {showQuestion && (
                    <span className="hidden text-xs text-muted md:block">
                      {SNAPSHOT.questions.find((q) => q.slug === audit.questionSlug)?.text}
                    </span>
                  )}
                </Link>
              </th>
              {SNAPSHOT.models.map((m) => {
                const finding = audit.findings.find((f) => f.modelId === m.id);
                return (
                  <td key={m.id} className="px-2 py-2.5 text-center">
                    <VerdictMark verdict={finding?.verdict ?? "not_mentioned"} iconOnly />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function VerdictLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5" aria-label="판정 표시 뜻">
      {(["match", "mismatch", "outdated", "unverified", "not_mentioned"] as const).map((v) => (
        <li key={v}>
          <VerdictMark verdict={v} />
        </li>
      ))}
    </ul>
  );
}

/** AI 6개가 같은 질문에 뭐라고 답했는지 한 장으로 보여 준다. */
export function AuditSpecimen({ audit }: { audit: Audit }) {
  return (
    <ul className="divide-y divide-line">
      {audit.findings.map((f) => (
        <li key={f.modelId} className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-2.5 sm:grid-cols-[10.5rem_1fr_6rem] sm:px-5">
          <span className="text-sm text-muted">{modelName(f.modelId)}</span>
          <span className="col-start-1 text-sm font-medium sm:col-start-auto">{f.claim ?? "말하지 않음"}</span>
          <span className="col-start-2 row-span-2 row-start-1 sm:col-start-auto sm:row-span-1 sm:row-start-auto">
            <VerdictMark verdict={f.verdict} />
          </span>
        </li>
      ))}
    </ul>
  );
}
