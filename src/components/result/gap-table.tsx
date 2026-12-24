import { capabilityName } from "@/lib/stack/capabilities";
import type { Gap, GapCell, GapEntry } from "@/lib/stack/impact";

const CELLS: { id: GapCell; title: string; note: string; tone: string }[] = [
  { id: "adopt", title: "많이 언급하고, 조건도 맞음", note: "먼저 검토할 도구", tone: "border-t-pass" },
  { id: "beware", title: "많이 언급하지만, 조건이 안 맞음", note: "그대로 따르면 막히는 도구", tone: "border-t-fail" },
  { id: "hidden", title: "적게 언급하지만, 조건은 맞음", note: "AI 답변만 보면 놓치는 도구", tone: "border-t-primary" },
  { id: "skip", title: "적게 언급하고, 조건도 안 맞음", note: "이번 조건에서는 제외", tone: "border-t-line-strong" },
];

function Entries({ entries }: { entries: GapEntry[] }) {
  if (entries.length === 0) return <p className="mt-2 text-sm text-muted">해당하는 도구가 없어요.</p>;
  return (
    <ul className="mt-2 space-y-1 text-sm">
      {entries.map((e) => (
        <li key={`${e.tool.slug}-${e.capability}`} className="flex flex-wrap justify-between gap-x-3">
          <span>
            <span className="font-medium">{e.tool.name}</span>{" "}
            <span className="text-muted">{capabilityName(e.capability)}</span>
          </span>
          <span className="text-xs text-muted tabular-nums">
            답변 {e.evidence.answers}개 중 {e.evidence.mentions}개
          </span>
        </li>
      ))}
    </ul>
  );
}

export function GapTable({ gap }: { gap: Gap }) {
  return (
    <div>
      <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
        {CELLS.map((cell) => (
          <section key={cell.id} className={`border-t-2 bg-surface p-4 ${cell.tone}`}>
            <h3 className="text-sm">{cell.title}</h3>
            <p className="text-xs text-muted">{cell.note}</p>
            <Entries entries={gap.cells[cell.id]} />
          </section>
        ))}
      </div>
      {(gap.uncertain.length > 0 || gap.noEvidence.length > 0) && (
        <div className="mt-3 rounded-md border border-dashed border-line-strong p-4">
          <h3 className="text-sm">판단할 자료가 부족해 나누지 않음</h3>
          {gap.uncertain.length > 0 && (
            <>
              <p className="text-xs text-muted">사용량이나 공식 조건을 직접 확인해야 맞는지 알 수 있는 도구</p>
              <Entries entries={gap.uncertain} />
            </>
          )}
          {gap.noEvidence.length > 0 && (
            <p className="mt-2 text-sm text-muted">
              {gap.noEvidence.map(capabilityName).join(", ")}: AI에게 물은 질문이 없어 언급 수를 말할 수 없어요.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
