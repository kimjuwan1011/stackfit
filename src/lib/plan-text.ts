import { usd } from "./format";
import type { CapabilityId, Plan, Tool } from "./stack/schema";

export function memberText({ members }: Plan) {
  switch (members.kind) {
    case "unlimited":
      return "제한 없음";
    case "none_stated":
      return "제한이 적혀 있지 않음";
    case "unknown":
      return "확인되지 않음";
    case "max":
      return `${members.max?.toLocaleString("ko-KR")}명까지`;
  }
}

/** 확인하지 못한 가격은 0원이 아니라 "확인되지 않음"으로 적는다. */
export function priceText({ price }: Plan): { monthly: string; annual: string } {
  if (!price) return { monthly: "무료", annual: "무료" };
  const unit = price.unit === "seat" ? "좌석당 " : "";
  const show = (value: number | null, missing: string) => (value === null ? missing : `${unit}${usd(value)}`);
  return {
    monthly: show(price.monthly, price.annualOnly ? "팔지 않음" : "확인되지 않음"),
    annual: show(price.annualPerMonth, "확인되지 않음"),
  };
}

export const toolCapabilities = (tool: Tool): CapabilityId[] => [
  ...new Set(tool.plans.flatMap((p) => p.grants.map((g) => g.capability))),
];

/** 이 기능을 쓸 수 있는 무료 요금제의 인원과 한도 */
export function freeSummary(tool: Tool, capability: CapabilityId) {
  const plan = tool.plans.find((p) => !p.price && p.grants.some((g) => g.capability === capability));
  if (!plan) return "무료 없음";
  const grant = plan.grants.find((g) => g.capability === capability)!;
  const parts = [plan.members.detail ?? `인원 ${memberText(plan)}`];
  if (plan.nonCommercialOnly || grant.nonCommercialOnly) parts.push("비상업만");
  if (grant.publicOnly) parts.push("공개 저장소만");
  if (grant.note) parts.push(grant.note);
  if (plan.historyDays && capability === "chat") parts.push(`최근 ${plan.historyDays}일 대화만 볼 수 있어요.`);
  parts.push(...plan.usageCaps.map((c) => c.text));
  return parts.map((p) => p.replace(/\.$/, "")).join(" · ");
}
