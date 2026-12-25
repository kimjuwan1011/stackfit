"use client";

import Link from "next/link";
import { ScaleFields } from "@/components/condition-fields";
import { SubmitLabel } from "@/components/submit-label";
import { TypePicker } from "@/components/type-picker";
import { Button } from "@/components/ui/button";
import { capabilityName } from "@/lib/stack/capabilities";
import { EMPTY_SELECTION, PRESETS } from "@/lib/stack/conditions";
import { toSearch } from "@/lib/stack/share";
import { useDraft } from "@/lib/use-draft";

export function QuickStart() {
  const [conditions, setConditions] = useDraft("home", PRESETS.school.conditions);
  const href = `/result?${toSearch({ conditions, selection: EMPTY_SELECTION })}`;

  return (
    <div className="space-y-5">
      <TypePicker value={conditions.type} onChange={(type) => setConditions(PRESETS[type].conditions)} />
      <div className="grid grid-cols-2 gap-3 [&>:last-child]:col-span-2">
        <ScaleFields conditions={conditions} onChange={(patch) => setConditions({ ...conditions, ...patch })} />
      </div>
      <p className="text-xs text-muted">
        포함하는 기능: {conditions.capabilities.map(capabilityName).join(", ")}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button asChild className="grow sm:grow-0 sm:px-6">
          <Link href={href}><SubmitLabel /></Link>
        </Button>
        <Link href={`/builder?type=${conditions.type}`} className="link py-2 text-sm">
          기능까지 직접 고르기
        </Link>
      </div>
    </div>
  );
}
