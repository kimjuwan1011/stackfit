import { mentioned } from "@/components/audit-table";
import { VERDICT_LABEL } from "@/components/mark";
import { AUDITS, modelName } from "@/lib/data";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Asana 무료 인원을 묻자 AI마다 2명, 10명, 15명으로 다르게 답한 검사 기록";
export const size = OG_SIZE;
export const contentType = "image/png";

const COLOR = { match: "#15805B", mismatch: "#C53F3F", outdated: "#8A5A00", unverified: "#8A5A00", not_mentioned: "#596477" };

export default function Image() {
  const audit = AUDITS.find((a) => a.id === "asana-free-members-budget")!;
  // 답이 서로 다른 세 줄을 고른다.
  const found = mentioned(audit);
  const picked = ["15명까지", "10명까지", "2명까지"].flatMap((text) => found.find((f) => f.claim?.includes(text)) ?? []);
  return ogImage({
    label: "AI 답변 검사",
    title: "AI가 추천한 도구, 우리 팀도 쓸 수 있을까요?",
    rows: picked.map((f) => ({
      left: `${modelName(f.modelId)}: Asana ${f.claim}`,
      right: VERDICT_LABEL[f.verdict],
      color: COLOR[f.verdict],
    })),
  });
}
