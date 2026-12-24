import { ExternalLink } from "@/components/external";
import { cn } from "@/lib/cn";
import { SNAPSHOT } from "@/lib/data";
import { dateKo } from "@/lib/format";
import { GENRANK_HOME } from "@/lib/links";

/** GenRank 데이터를 보여 주는 곳마다 붙인다. */
export function GenRankSource({
  href = GENRANK_HOME,
  weekStart = SNAPSHOT.weekStart,
  className,
}: {
  href?: string;
  weekStart?: string;
  className?: string;
}) {
  return (
    <p className={cn("text-xs text-muted", className)}>
      출처: <ExternalLink href={href}>GenRank.com</ExternalLink> · {dateKo(weekStart)} 주 측정
    </p>
  );
}
