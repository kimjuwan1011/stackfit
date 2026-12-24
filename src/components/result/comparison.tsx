import { FitMark } from "@/components/mark";
import { won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import type { FitCheck } from "@/lib/stack/fit";
import type { Assignment, Stack, StackItem } from "@/lib/stack/optimize";

const itemFor = (stack: Stack, a: Assignment | undefined) =>
  stack.items.find((i) => i.tool.slug === a?.tool);

/** 가장 먼저 알려야 할 이유. 불충족이 확인 필요보다 앞선다. */
export function mainIssue(item: StackItem): FitCheck | undefined {
  return item.fit.checks.find((c) => c.status === "fail") ?? item.fit.checks.find((c) => c.status === "check");
}

function Pick({ item, assignment, noEvidence }: { item?: StackItem; assignment?: Assignment; noEvidence?: boolean }) {
  if (!item) {
    return <span className="text-sm text-muted">{noEvidence ? "AI에게 물은 질문이 없음" : "맞는 도구 없음"}</span>;
  }
  const issue = mainIssue(item);
  const e = assignment?.evidence;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium">{item.tool.name}</span>
        <FitMark status={item.fit.status} />
      </div>
      <p className="mt-0.5 text-xs text-muted">
        {issue ? issue.detail : `${item.plan.name} 요금제, ${won(item.krw)}`}
      </p>
      {noEvidence !== undefined && e && e.answers > 0 && (
        <p className="text-xs text-muted tabular-nums">
          AI 답변 {e.answers}개 중 {e.mentions}개가 언급
        </p>
      )}
    </div>
  );
}

/** AI가 가장 많이 언급한 도구와, 조건을 검사해 고른 도구를 기능별로 나란히 놓는다. */
export function ComparisonTable({ ai, fitted }: { ai: Stack; fitted: Stack }) {
  return (
    <div className="sheet overflow-hidden">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="hidden border-b border-line text-xs text-muted sm:table-header-group">
          <tr>
            <th scope="col" className="w-[8.5rem] px-4 py-2.5 font-medium">기능</th>
            <th scope="col" className="px-4 py-2.5 font-medium">AI가 가장 많이 언급한 도구</th>
            <th scope="col" className="px-4 py-2.5 font-medium">조건을 검사해 고른 도구</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {fitted.assignments.map((mine) => {
            const theirs = ai.assignments.find((a) => a.capability === mine.capability);
            return (
              <tr key={mine.capability} className="block px-4 py-3 align-top sm:table-row sm:p-0">
                <th scope="row" className="block font-semibold sm:table-cell sm:px-4 sm:py-3 sm:font-medium">
                  {capabilityName(mine.capability)}
                </th>
                <td className="mt-2 block sm:table-cell sm:px-4 sm:py-3">
                  <span className="mb-0.5 block text-xs text-muted sm:hidden">AI가 가장 많이 언급</span>
                  <Pick item={itemFor(ai, theirs)} assignment={theirs} noEvidence={theirs?.tool === null} />
                </td>
                <td className="mt-2 block sm:table-cell sm:px-4 sm:py-3">
                  <span className="mb-0.5 block text-xs text-muted sm:hidden">조건 검사 후</span>
                  <Pick item={itemFor(fitted, mine)} assignment={mine} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
