import type { Conditions } from "./conditions";
import { planCost, toKrw } from "./cost";
import type { CapabilityId, Grant, Plan, Tool } from "./schema";

export type FitStatus = "pass" | "check" | "fail";
export type FitCheck = {
  id: "members" | "meeting" | "budget" | "purpose" | "repo" | "history" | "usage" | "source";
  status: FitStatus;
  label: string;
  detail: string;
};
export type PlanFit = { status: FitStatus; checks: FitCheck[] };

const RANK: Record<FitStatus, number> = { pass: 0, check: 1, fail: 2 };
export const worst = (statuses: FitStatus[]): FitStatus =>
  statuses.reduce<FitStatus>((a, b) => (RANK[b] > RANK[a] ? b : a), "pass");

const DAYS_PER_MONTH = 30;

function memberCheck(plan: Plan, conditions: Conditions, grants: Grant[]): FitCheck | null {
  const { members } = plan;
  const base = { id: "members", label: "팀 인원" } as const;
  const { team } = conditions;

  if (members.kind === "unlimited") {
    return { ...base, status: "pass", detail: "인원 제한이 없어요." };
  }
  if (members.kind === "none_stated") {
    if (team === 1) return { ...base, status: "pass", detail: "혼자 쓰면 인원 제한을 따질 필요가 없어요." };
    if (members.atLeast && team <= members.atLeast) {
      return { ...base, status: "pass", detail: members.detail ?? `${members.atLeast}명까지는 쓸 수 있어요.` };
    }
    // 맡은 기능마다 인원 한도가 따로 적혀 있으면 그 한도로 검사한다.
    if (grants.every((g) => g.maxMembers !== undefined)) return null;
    // 안 적혀 있다는 것이 제한이 없다는 뜻은 아니다.
    return { ...base, status: "check", detail: "공식 안내에 인원 제한이 적혀 있지 않아요. 가입 전에 확인해 보세요." };
  }
  if (members.kind === "unknown" || members.max === null) {
    return { ...base, status: "check", detail: "공식 원문에서 인원 제한을 확인하지 못했어요." };
  }
  if (team <= members.max) {
    return { ...base, status: "pass", detail: `${members.max.toLocaleString("ko-KR")}명까지 쓸 수 있어요. 팀은 ${team}명이에요.` };
  }
  if (members.unlimitedIfPublic && conditions.publicRepo) {
    return { ...base, status: "pass", detail: members.detail ?? "공개 저장소면 인원 제한이 없어요." };
  }
  return {
    ...base,
    status: members.over,
    detail: members.detail ?? `${members.max}명까지 쓸 수 있는데 팀은 ${team}명이에요.`,
  };
}

function grantChecks(grants: Grant[], conditions: Conditions): FitCheck[] {
  const checks: FitCheck[] = [];
  const limit = Math.min(...grants.map((g) => g.maxMembers ?? Infinity));
  if (Number.isFinite(limit)) {
    const over = conditions.team > limit;
    checks.push({
      id: "meeting",
      label: "회의 인원",
      status: over ? "fail" : "pass",
      detail: over
        ? `회의에 ${limit}명까지 들어올 수 있는데 팀은 ${conditions.team}명이에요.`
        : `회의에 ${limit}명까지 들어올 수 있어요.`,
    });
  }
  if (grants.some((g) => g.insideRepo) && !conditions.capabilities.includes("repo")) {
    checks.push({
      id: "repo",
      label: "코드 저장소",
      status: "check",
      detail: "코드 저장소 안에서 쓰는 기능이에요. 코드를 다루지 않는 팀에는 안 맞을 수 있어요.",
    });
  }
  const publicGrant = grants.find((g) => g.publicOnly);
  if (publicGrant) {
    checks.push({
      id: "repo",
      label: "저장소 공개",
      status: conditions.publicRepo ? "pass" : "fail",
      detail: publicGrant.note ?? "공개 저장소에서만 쓸 수 있어요.",
    });
  }
  return checks;
}

/** 요금제 하나를 조건과 하나씩 맞춰 본다. AI 추천 순위는 여기에 전혀 들어가지 않는다. */
export function checkPlan(
  tool: Tool,
  plan: Plan,
  conditions: Conditions,
  uses: CapabilityId[],
  usdToKrw: number,
): PlanFit {
  const grants = plan.grants.filter((g) => uses.includes(g.capability));
  const members = memberCheck(plan, conditions, grants);
  const checks: FitCheck[] = [...(members ? [members] : []), ...grantChecks(grants, conditions)];

  const cost = planCost(plan, conditions);
  const krw = toKrw(cost.usd, usdToKrw);
  checks.push({
    id: "budget",
    label: "예산",
    status: krw <= conditions.budget ? "pass" : "fail",
    detail:
      krw === 0
        ? "무료 요금제예요."
        : krw <= conditions.budget
          ? "이 도구 하나의 비용은 전체 예산 안에 들어와요."
          : "이 도구 하나만으로 전체 예산을 넘어요.",
  });

  if (plan.nonCommercialOnly || grants.some((g) => g.nonCommercialOnly)) {
    checks.push({
      id: "purpose",
      label: "이용 목적",
      status: conditions.commercial ? "fail" : "pass",
      detail: conditions.commercial
        ? plan.nonCommercialOnly
          ? "이 요금제는 비상업 용도로만 쓸 수 있어요."
          : "온라인 사업이나 유료 서비스를 운영하는 데는 쓸 수 없는 기능이 있어요."
        : plan.nonCommercialOnly
          ? "비상업 용도로만 쓸 수 있고, 이 프로젝트는 비상업이에요."
          : "온라인 사업에는 쓸 수 없는 기능이 있지만, 이 프로젝트는 비상업이에요.",
    });
  }

  if (plan.historyDays !== null && uses.includes("chat")) {
    const short = conditions.months * DAYS_PER_MONTH > plan.historyDays;
    checks.push({
      id: "history",
      label: "대화 기록",
      status: short ? "check" : "pass",
      detail: short
        ? `${plan.historyDays}일이 지난 대화는 볼 수 없어요. 프로젝트 초반 대화가 먼저 사라져요.`
        : `${plan.historyDays}일 치 대화를 볼 수 있어 프로젝트 기간을 덮어요.`,
    });
  }

  for (const cap of plan.usageCaps) {
    if (cap.review === "always" || (cap.review === "team" && conditions.team >= 2)) {
      checks.push({ id: "usage", label: "사용량 한도", status: "check", detail: cap.text });
    }
  }

  const unopened = plan.sources
    .map((id) => tool.sources.find((s) => s.id === id))
    .some((s) => s?.method === "search_index");
  if (unopened) {
    checks.push({
      id: "source",
      label: "공식 출처",
      status: "check",
      detail: "공식 페이지 원문을 열지 못했어요. 가입 전에 직접 확인해야 해요.",
    });
  }

  return { status: worst(checks.map((c) => c.status)), checks };
}
