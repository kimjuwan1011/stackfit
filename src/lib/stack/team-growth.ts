import { won } from "@/lib/format";
import { EMPTY_SELECTION, type Conditions } from "./conditions";
import type { FitStatus } from "./fit";
import { bestPlan, optimize, type Dataset } from "./optimize";
import type { Capability, CapabilityId, Snapshot, Tool } from "./schema";
import { toSearch } from "./share";

export const GROWTH_TEAM = 12;

export type TeamGrowth = {
  /** 이 기능을 물은 질문에 받은 AI 답변 수 */
  answers: number;
  /** AI가 맨 먼저 말한 도구. first는 그렇게 답한 답변 수다. */
  tools: { slug: string; name: string; first: number }[];
  /** 맨 먼저 말한 도구가 STACKFIT이 조건을 조사하지 않은 도구인 답변 수 */
  uncovered: number;
  steps: {
    team: number;
    /** 전체 조합을 짰을 때 이 기능을 맡는 도구 */
    pick: { slug: string; name: string; plan: string; krw: number; status: FitStatus } | null;
    /** tools와 같은 순서 */
    fits: { status: FitStatus; reason: string; plan: string; krw: number }[];
    ready: number;
    search: string;
  }[];
};

/** 예산이 있는데도 막히면, 돈을 더 내면 되는지까지 말한다. */
function overBudget(tool: Tool, capability: CapabilityId, conditions: Conditions, data: Dataset) {
  if (conditions.budget === 0) return "";
  const [cheapest] = tool.plans
    .flatMap((plan) => bestPlan({ ...tool, plans: [plan] }, [capability], conditions, data) ?? [])
    .filter((r) => r.fit.checks.every((c) => c.status !== "fail" || c.id === "budget"))
    .sort((a, b) => a.krw - b.krw);
  return cheapest ? ` ${cheapest.plan.name} 요금제는 ${conditions.months}개월에 ${won(cheapest.krw)}이라 예산을 넘어요.` : "";
}

/** 팀이 한 명씩 늘 때 AI가 먼저 말한 도구가 언제 막히는지 계산한다. 결과 화면과 같은 검사를 쓴다. */
export function teamGrowth(
  capability: Capability,
  conditions: Conditions,
  data: Dataset,
  snapshot: Snapshot,
): TeamGrowth {
  const questions = snapshot.questions.filter((q) => capability.questions.includes(q.slug));
  const answers = questions.reduce((sum, q) => sum + q.answered.length, 0);

  const tools = data.tools
    .filter((tool) => bestPlan(tool, [capability.id], conditions, data))
    .map((tool) => ({
      slug: tool.slug,
      name: tool.name,
      first: questions.reduce((sum, q) => sum + (q.mentions[tool.slug] ?? []).filter((m) => m.order === 1).length, 0),
    }))
    .filter((tool) => tool.first > 0)
    .sort((a, b) => b.first - a.first);

  const steps = Array.from({ length: GROWTH_TEAM }, (_, i) => {
    const current = { ...conditions, team: i + 1 };
    const fits = tools.map(({ slug }) => {
      const tool = data.tools.find((t) => t.slug === slug)!;
      const { fit, plan, krw } = bestPlan(tool, [capability.id], current, data)!;
      const reasons = fit.checks.filter((c) => c.status === fit.status);
      const reason = reasons.findLast((c) => c.id !== "budget") ?? reasons[0];
      return {
        status: fit.status,
        reason: fit.status === "fail" ? `${reason.detail}${overBudget(tool, capability.id, current, data)}` : reason.detail,
        plan: plan.name,
        krw: fit.status === "fail" ? 0 : krw,
      };
    });
    const item = optimize(current, EMPTY_SELECTION, data).items.find((i) => i.capabilities.includes(capability.id));
    return {
      team: current.team,
      pick: item
        ? { slug: item.tool.slug, name: item.tool.name, plan: item.plan.name, krw: item.krw, status: item.fit.status }
        : null,
      fits,
      ready: tools.reduce((sum, tool, t) => sum + (fits[t].status === "pass" ? tool.first : 0), 0),
      search: toSearch({ conditions: current, selection: EMPTY_SELECTION }),
    };
  });

  return { answers, tools, uncovered: answers - tools.reduce((sum, t) => sum + t.first, 0), steps };
}
