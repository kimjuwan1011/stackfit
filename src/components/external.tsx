import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { dateKo } from "@/lib/format";
import type { Source } from "@/lib/stack/schema";

export function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn("link", className)}>
      {children}
      <ArrowUpRight className="ml-0.5 inline size-3.5 align-[-2px]" aria-hidden />
      <span className="sr-only"> (새 창)</span>
    </a>
  );
}

/** 공식 자료 링크. 원문을 열지 못한 출처는 그 사실을 함께 적는다. */
export function OfficialSource({ source }: { source: Source }) {
  return (
    <span className="text-xs text-muted">
      <ExternalLink href={source.url}>{source.title}</ExternalLink>{" "}
      {source.method === "page"
        ? `${dateKo(source.checkedAt)} 원문 확인`
        : `${dateKo(source.checkedAt)} 검색 결과로만 확인, 원문은 열지 못함`}
    </span>
  );
}
