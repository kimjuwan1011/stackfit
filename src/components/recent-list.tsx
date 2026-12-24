"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { clearRecent, removeRecent, useRecent } from "@/lib/recent";

export function RecentList() {
  const recent = useRecent();
  if (recent.length === 0) return null;
  return (
    <section aria-labelledby="recent-title" className="border-t border-line pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-title" className="text-sm font-semibold">
          최근에 본 조합
        </h2>
        <button type="button" onClick={clearRecent} className="h-9 px-2 text-xs text-muted hover:text-fail">
          모두 지우기
        </button>
      </div>
      <ul className="mt-1 divide-y divide-line">
        {recent.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2">
            <Link href={`/result?${r.search}`} className="min-w-0 flex-1 truncate py-2.5 text-sm hover:text-primary">
              {r.label}
            </Link>
            <button
              type="button"
              onClick={() => removeRecent(r.id)}
              aria-label={`${r.label} 지우기`}
              className="grid size-9 place-items-center text-muted hover:text-fail"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">이 브라우저에만 저장돼요.</p>
    </section>
  );
}
