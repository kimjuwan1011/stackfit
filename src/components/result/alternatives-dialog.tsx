"use client";

import { FitMark } from "@/components/mark";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import type { Conditions } from "@/lib/stack/conditions";
import { alternatives, type Dataset, type Stack } from "@/lib/stack/optimize";
import type { CapabilityId } from "@/lib/stack/schema";

export function AlternativesDialog({
  capability,
  stack,
  conditions,
  data,
  onSelect,
  onClose,
}: {
  capability: CapabilityId;
  stack: Stack;
  conditions: Conditions;
  data: Dataset;
  onSelect: (capability: CapabilityId, tool: string) => void;
  onClose: () => void;
}) {
  const current = stack.assignments.find((a) => a.capability === capability)?.tool ?? null;
  const list = alternatives(capability, conditions, data, current);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={`${capabilityName(capability)} 후보`}
        description="조건에 맞는 도구부터, 같으면 싼 순서예요. 안 맞는 도구도 이유와 함께 보여 줘요."
      >
        <ul className="divide-y divide-line">
          {list.map(({ tool, plan, krw, fit, evidence }) => {
            const issues = fit.checks.filter((c) => c.status !== "pass");
            return (
              <li key={tool.slug} className="flex items-start justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-medium">{tool.name}</span>
                    <span className="text-xs text-muted">{plan.name}</span>
                    <FitMark status={fit.status} />
                  </p>
                  <p className="mt-0.5 text-xs text-muted tabular-nums">
                    {won(krw)}
                    {evidence.answers > 0 && `, AI 답변 ${evidence.answers}개 중 ${evidence.mentions}개가 언급`}
                  </p>
                  {issues.map((c, i) => (
                    <p key={i} className="mt-1 text-sm">
                      {c.detail}
                    </p>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={() => onSelect(capability, tool.slug)} aria-label={`${tool.name} 넣기`}>
                  넣기
                </Button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
