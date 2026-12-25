"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CapabilityField, ScaleFields, UsageField } from "@/components/condition-fields";
import { SubmitLabel } from "@/components/submit-label";
import { TypePicker } from "@/components/type-picker";
import { Button } from "@/components/ui/button";
import { won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import { EMPTY_SELECTION, PRESETS, PROJECT_TYPES } from "@/lib/stack/conditions";
import { monthsHint, teamHint, type freeLimits } from "@/lib/stack/scale-hints";
import { toSearch } from "@/lib/stack/share";
import { useDraft } from "@/lib/use-draft";

export function BuilderForm({ limits }: { limits: ReturnType<typeof freeLimits> }) {
  const requested = useSearchParams().get("type");
  const type = PROJECT_TYPES.find((t) => t === requested) ?? "school";
  const [conditions, setConditions] = useDraft(`builder-${type}`, PRESETS[type].conditions);
  const update = (patch: Partial<typeof conditions>) => setConditions({ ...conditions, ...patch });
  const ready = conditions.capabilities.length > 0;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_300px]">
      <div className="divide-y divide-line [&>*]:py-6 [&>:first-child]:pt-0">
        <div>
          <TypePicker value={conditions.type} onChange={(next) => setConditions(PRESETS[next].conditions)} />
        </div>
        <div className="grid items-start gap-5 sm:grid-cols-3">
          <ScaleFields
            conditions={conditions}
            onChange={update}
            hints={{ team: teamHint(limits, conditions), months: monthsHint(limits, conditions) }}
          />
        </div>
        <div>
          <CapabilityField conditions={conditions} onChange={update} />
        </div>
        <div>
          <UsageField conditions={conditions} onChange={update} />
        </div>
      </div>

      <div className="sheet p-5 lg:sticky lg:top-20">
        <h2 className="text-sm font-semibold">검사할 조건</h2>
        <dl className="mt-3 divide-y divide-line text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2 [&_dd]:text-right [&_dd]:font-medium [&_dt]:shrink-0 [&_dt]:text-muted">
          <div>
            <dt>팀</dt>
            <dd className="tabular-nums">{conditions.team}명</dd>
          </div>
          <div>
            <dt>기간</dt>
            <dd className="tabular-nums">{conditions.months}개월</dd>
          </div>
          <div>
            <dt>전체 예산</dt>
            <dd className="tabular-nums">{won(conditions.budget)}</dd>
          </div>
          <div>
            <dt>기능</dt>
            <dd className="tabular-nums">{ready ? `${conditions.capabilities.length}개` : "없음"}</dd>
          </div>
        </dl>
        {ready && (
          <ul aria-label="고른 기능" className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-0.5 text-sm">
            {conditions.capabilities.map((id) => (
              <li key={id} className="flex items-center gap-1.5">
                <Check className="size-3.5 shrink-0 text-primary" aria-hidden />
                {capabilityName(id)}
              </li>
            ))}
          </ul>
        )}
        {ready ? (
          <Button asChild className="mt-4 w-full">
            <Link href={`/result?${toSearch({ conditions, selection: EMPTY_SELECTION })}`}><SubmitLabel /></Link>
          </Button>
        ) : (
          <>
            <Button disabled className="mt-4 w-full">
              조합 검사하기
            </Button>
            <p role="alert" className="mt-2 text-xs text-fail">
              필요한 기능을 하나 이상 고르세요.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
