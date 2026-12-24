import { notFound } from "next/navigation";
import { mentioned } from "@/components/audit-table";
import { VERDICT_LABEL } from "@/components/mark";
import { AUDITS, findTool, modelName } from "@/lib/data";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "AI 답변과 공식 자료를 비교한 검사 기록";
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => AUDITS.map(({ id }) => ({ id }));

const ORDER = ["mismatch", "outdated", "unverified", "match"];
const COLOR = { match: "#15805B", mismatch: "#C53F3F", outdated: "#8A5A00", unverified: "#8A5A00", not_mentioned: "#596477" };

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = AUDITS.find((a) => a.id === id);
  if (!audit) notFound();
  const rows = mentioned(audit)
    .sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict))
    .slice(0, 3);
  return ogImage({
    label: "AI 답변 검사",
    title: `${findTool(audit.tool)!.name} ${audit.label}, AI 답변이 맞을까요?`,
    rows: rows.map((f) => ({
      left: `${modelName(f.modelId)}: ${f.claim}`,
      right: VERDICT_LABEL[f.verdict],
      color: COLOR[f.verdict],
    })),
  });
}
