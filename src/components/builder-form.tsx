"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CapabilityField, ScaleFields, UsageField } from "@/components/condition-fields";
import { SubmitLabel } from "@/components/submit-label";
import { TypePicker } from "@/components/type-picker";
import { Button } from "@/components/ui/button";
import { won } from "@/lib/format";
import { capabilityName } from "@/lib/stack/capabilities";
import { EMPTY_SELECTION, PRESETS, PROJECT_TYPES } from "@/lib/stack/conditions";
import { toSearch } from "@/lib/stack/share";
import { useDraft } from "@/lib/use-draft";

export function BuilderForm() {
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
          <ScaleFields conditions={conditions} onChange={update} />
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
            <dd>{ready ? conditions.capabilities.map(capabilityName).join(", ") : "없음"}</dd>
          </div>
        </dl>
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
