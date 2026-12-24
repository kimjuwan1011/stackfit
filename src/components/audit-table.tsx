import Link from "next/link";
import { VerdictMark } from "@/components/mark";
import { cn } from "@/lib/cn";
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

/** 같은 조건을 다른 질문에서 검사한 기록인지. 이름만으로 구분되지 않으므로 질문을 함께 적는다. */
export const sameLabel = (audit: Audit, audits: Audit[]) =>
  audits.some((a) => a !== audit && a.tool === audit.tool && a.label === audit.label);
export const questionText = (audit: Audit) => SNAPSHOT.questions.find((q) => q.slug === audit.questionSlug)?.text;

/**
 * 검사 기록 여러 건을 AI별 판정 표로 보여 준다. 폰에서는 조건 이름을 윗줄로 올려 AI 6개가 옆으로 밀지 않아도 보인다.
 * 배치를 grid로 바꾸면 표의 뜻이 사라지는 브라우저가 있어 role을 직접 적는다.
 */
export function AuditMatrix({ audits, showQuestion }: { audits: Audit[]; showQuestion?: boolean }) {
  return (
    <div className="sheet relative overflow-x-auto" tabIndex={0} role="region" aria-label="AI별 판정 표">
      <table role="table" className="block w-full text-left text-sm sm:table sm:min-w-[640px]">
        <thead role="rowgroup" className="block border-b border-line text-xs text-muted sm:table-header-group">
          <tr role="row" className="grid grid-cols-6 sm:table-row">
            <th role="columnheader" scope="col" className="sr-only bg-surface px-4 py-2.5 font-medium sm:not-sr-only sm:sticky sm:left-0 sm:px-4 sm:py-2.5">
              검사한 조건
            </th>
            {SNAPSHOT.models.map((m) => (
              <th key={m.id} role="columnheader" scope="col" className="py-2 text-center text-[11px] font-medium tracking-tight break-words sm:w-[5.5rem] sm:px-2 sm:py-2.5 sm:text-xs sm:tracking-normal">
                {m.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block divide-y divide-line sm:table-row-group">
          {audits.map((audit) => (
            <tr key={audit.id} role="row" className="grid grid-cols-6 hover:bg-background sm:table-row">
              <th role="rowheader" scope="row" className="col-span-6 px-4 pt-2.5 pb-0.5 font-normal sm:sticky sm:left-0 sm:bg-surface sm:py-2.5">
                <Link href={`/audit/${audit.id}`} className="group block">
                  <span className="font-medium group-hover:text-primary">{findTool(audit.tool)?.name}</span>{" "}
                  <span className="text-muted">{audit.label}</span>
                  {(showQuestion || sameLabel(audit, audits)) && (
                    <span className={cn("text-xs text-muted", sameLabel(audit, audits) ? "block" : "hidden md:block")}>
                      {questionText(audit)}
                    </span>
                  )}
                </Link>
              </th>
              {SNAPSHOT.models.map((m) => {
                const finding = audit.findings.find((f) => f.modelId === m.id);
                return (
                  <td key={m.id} role="cell" className="px-0.5 pt-1 pb-2.5 text-center sm:px-2 sm:py-2.5">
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
