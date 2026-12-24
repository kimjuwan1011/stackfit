import type { Conditions, Selection, Strategy } from "./conditions";
import { planCost, toKrw, type PlanCost } from "./cost";
import { evidenceFor, evidenceRatio, type Evidence, type EvidenceTable } from "./evidence";
import { checkPlan, type PlanFit } from "./fit";
import type { CapabilityId, Plan, Tool } from "./schema";

export type Dataset = { tools: Tool[]; evidence: EvidenceTable; usdToKrw: number };

/** 조합에 들어간 도구 하나. 여러 기능을 맡아도 요금은 한 번만 낸다. */
export type StackItem = {
  tool: Tool;
  plan: Plan;
  capabilities: CapabilityId[];
  cost: PlanCost;
  krw: number;
  fit: PlanFit;
};

export type Assignment = {
  capability: CapabilityId;
  tool: string | null;
  evidence: Evidence | null;
  pinned: boolean;
};

export type Stack = {
  items: StackItem[];
  assignments: Assignment[];
  totalKrw: number;
  totalUsd: number;
  /** 도구는 배정됐고 불충족이 없는 기능 수 */
  covered: number;
  withinBudget: boolean;
  /** 같은 기능을 이 조건에서 문제없이 할 수 있는 도구가 둘 이상인 경우 */
  overlaps: { capability: CapabilityId; tools: string[] }[];
};

type Option = {
  tool: Tool;
  plan: Plan;
  fit: PlanFit;
  krw: number;
  evidence: number;
  /** 이 요금제가 할 수 있는 필수 기능 수. 저장소에 딸린 기능은 겹쳐도 군더더기가 아니라서 세지 않는다. */
  reach: number;
};

const isUsable = (fit: PlanFit) => fit.status !== "fail";
const gives = (plan: Plan, id: CapabilityId) => plan.grants.some((g) => g.capability === id);

/** 예산은 조합 전체로 따지므로, 후보를 거를 때는 예산을 뺀 조건만 본다. */
function failsBesidesBudget(fit: PlanFit) {
  return fit.checks.some((c) => c.status === "fail" && c.id !== "budget");
}

function optionsFor(
  capability: CapabilityId,
  conditions: Conditions,
  selection: Selection,
  data: Dataset,
): Option[] {
  const pinned = selection.pins[capability];
  const candidates = data.tools.filter((tool) =>
    pinned ? tool.slug === pinned : !selection.excluded.includes(tool.slug),
  );

  return candidates.flatMap((tool) => {
    const options = tool.plans
      .filter((plan) => gives(plan, capability))
      .map((plan) => ({
        tool,
        plan,
        fit: checkPlan(tool, plan, conditions, [capability], data.usdToKrw),
        krw: toKrw(planCost(plan, conditions).usd, data.usdToKrw),
        evidence: evidenceRatio(evidenceFor(data.evidence, capability, tool.slug)),
        reach: plan.grants.filter((g) => !g.insideRepo && conditions.capabilities.includes(g.capability)).length,
      }));
    const usable = options.filter((o) => !failsBesidesBudget(o.fit));
    // 사용자가 고정한 도구는 조건에 안 맞아도 몰래 빼지 않는다. 무엇이 안 맞는지 보여 준다.
    if (usable.length === 0) return pinned ? options.slice(0, 1) : [];

    // 더 싼 요금제가 같은 필수 기능을 모두 주고 확인할 것도 없으면, 비싼 요금제는 볼 필요가 없다.
    return usable.filter(
      (option) =>
        !usable.some(
          (other) =>
            other !== option &&
            other.krw < option.krw &&
            conditions.capabilities.every((id) => !gives(option.plan, id) || cleanFor(other, id, conditions, data)),
        ),
    );
  });
}

function cleanFor(option: Option, id: CapabilityId, conditions: Conditions, data: Dataset) {
  if (!gives(option.plan, id)) return false;
  const fit = checkPlan(option.tool, option.plan, conditions, [id], data.usdToKrw);
  return fit.checks.every((c) => c.status === "pass" || c.id === "budget");
}

type Score = readonly number[];
const isBetter = (a: Score, b: Score) => {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i];
  }
  return false;
};

type Tally = { krw: number; checks: number; tools: number; paid: number; evidence: number; reach: number };

/** 앞에 있는 값부터 비교한다. 모두 작을수록 좋다. 마지막 reach는 겹치는 기능이 적은 쪽을 고르게 한다. */
function score(strategy: Strategy, t: Tally, preferFree: boolean): Score {
  const paid = preferFree ? t.paid : 0;
  const evidence = -t.evidence;
  if (strategy === "cost") return [paid, t.krw, t.checks, evidence, t.tools, t.reach];
  if (strategy === "unified") return [paid, t.tools, t.checks, t.krw, evidence, t.reach];
  return [paid, evidence, t.checks, t.krw, t.tools, t.reach];
}

/** 가능한 조합을 빠짐없이 비교해 가장 좋은 하나를 찾는다. 같은 입력이면 항상 같은 결과가 나온다. */
function search(
  conditions: Conditions,
  selection: Selection,
  data: Dataset,
  options: Option[][],
  allowGaps: boolean,
  ignoreBudget: boolean,
): (Option | null)[] | null {
  const picks: (Option | null)[] = [];
  const chosen = new Map<string, Plan>();
  let best: { score: Score; picks: (Option | null)[] } | null = null;

  const visit = (index: number, tally: Tally, gaps: number) => {
    if (best && gaps > best.score[0]) return;
    if (!ignoreBudget && tally.krw > conditions.budget) return;
    if (index === options.length) {
      // 비율을 더한 값은 순서에 따라 끝자리가 달라질 수 있어 정수로 만들어 비교한다.
      const candidate = [
        gaps,
        ...score(selection.strategy, { ...tally, evidence: Math.round(tally.evidence * 1e6) }, conditions.preferFree),
      ];
      if (!best || isBetter(candidate, best.score)) best = { score: candidate, picks: [...picks] };
      return;
    }
    for (const option of options[index]) {
      const existing = chosen.get(option.tool.slug);
      if (existing && existing !== option.plan) continue;
      if (!existing) chosen.set(option.tool.slug, option.plan);
      picks.push(option);
      visit(
        index + 1,
        {
          krw: tally.krw + (existing ? 0 : option.krw),
          tools: tally.tools + (existing ? 0 : 1),
          paid: tally.paid + (existing || option.krw === 0 ? 0 : 1),
          checks: tally.checks + (option.fit.checks.some((c) => c.status === "check") ? 1 : 0),
          evidence: tally.evidence + option.evidence,
          reach: tally.reach + (existing ? 0 : option.reach),
        },
        gaps,
      );
      picks.pop();
      if (!existing) chosen.delete(option.tool.slug);
    }
    const pinned = selection.pins[conditions.capabilities[index]] !== undefined;
    if (options[index].length === 0 || (allowGaps && !pinned)) {
      picks.push(null);
      visit(index + 1, tally, gaps + 1);
      picks.pop();
    }
  };

  visit(0, { krw: 0, checks: 0, tools: 0, paid: 0, evidence: 0, reach: 0 }, 0);
  return (best as { picks: (Option | null)[] } | null)?.picks ?? null;
}

/** 기능별로 정한 도구와 요금제를 조합 하나로 묶고, 적합성과 비용을 다시 계산한다. */
export function assemble(
  picks: { capability: CapabilityId; tool: Tool | null; plan: Plan | null }[],
  conditions: Conditions,
  pins: Selection["pins"],
  data: Dataset,
): Stack {
  const items: StackItem[] = [];
  for (const { capability, tool, plan } of picks) {
    if (!tool || !plan) continue;
    const existing = items.find((i) => i.tool.slug === tool.slug);
    if (existing) {
      existing.capabilities.push(capability);
      continue;
    }
    const cost = planCost(plan, conditions);
    items.push({
      tool,
      plan,
      capabilities: [capability],
      cost,
      krw: toKrw(cost.usd, data.usdToKrw),
      fit: { status: "pass", checks: [] },
    });
  }
  for (const item of items) {
    item.fit = checkPlan(item.tool, item.plan, conditions, item.capabilities, data.usdToKrw);
  }

  const totalKrw = items.reduce((sum, i) => sum + i.krw, 0);
  const usableItems = items.filter((i) => isUsable(i.fit));
  return {
    items,
    assignments: picks.map(({ capability, tool }) => ({
      capability,
      tool: tool?.slug ?? null,
      evidence: tool ? evidenceFor(data.evidence, capability, tool.slug) : null,
      pinned: tool !== null && pins[capability] === tool.slug,
    })),
    totalKrw,
    totalUsd: Math.round(items.reduce((sum, i) => sum + i.cost.usd, 0) * 100) / 100,
    covered: usableItems.reduce((sum, i) => sum + i.capabilities.length, 0),
    withinBudget: totalKrw <= conditions.budget,
    overlaps: conditions.capabilities.flatMap((capability) => {
      // 할 수 있다고 적혀 있어도 인원 같은 조건에 걸리면 "하나만 써도 된다"고 말할 수 없다.
      const able = items
        .filter((i) => gives(i.plan, capability))
        .filter((i) => i.capabilities.includes(capability) || checkPlan(i.tool, i.plan, conditions, [capability], data.usdToKrw).status === "pass")
        .map((i) => i.tool.slug);
      return able.length > 1 ? [{ capability, tools: able }] : [];
    }),
  };
}

export function optimize(conditions: Conditions, selection: Selection, data: Dataset): Stack {
  const options = conditions.capabilities.map((id) => optionsFor(id, conditions, selection, data));
  const picks =
    search(conditions, selection, data, options, false, false) ??
    // 예산 안에서 모두 채울 수 없으면, 빈 기능이 가장 적은 조합을 찾는다.
    search(conditions, selection, data, options, true, false) ??
    // 고정한 도구만으로 예산을 넘으면, 넘는다는 사실을 보여 준다.
    search(conditions, selection, data, options, true, true) ??
    conditions.capabilities.map(() => null);

  return assemble(
    conditions.capabilities.map((capability, i) => ({
      capability,
      tool: picks[i]?.tool ?? null,
      plan: picks[i]?.plan ?? null,
    })),
    conditions,
    selection.pins,
    data,
  );
}

/** 같은 도구·요금제·역할이면 같은 조합이다. */
export const stackKey = (stack: Stack) =>
  stack.items
    .map((i) => `${i.tool.slug}:${i.plan.id}:${[...i.capabilities].sort().join("+")}`)
    .sort()
    .join("|");

export type FitReport = { tool: Tool; plan: Plan; cost: PlanCost; krw: number; fit: PlanFit };

/** 도구 하나를 조건에 맞춰 본다. 요금제 중 결과가 가장 좋은 것을 고르고, 같으면 싼 것을 고른다. */
export function bestPlan(
  tool: Tool,
  uses: CapabilityId[],
  conditions: Conditions,
  data: Dataset,
): FitReport | null {
  const order = { pass: 0, check: 1, fail: 2 };
  const reports = tool.plans
    .filter((plan) => uses.every((id) => gives(plan, id)))
    .map((plan) => {
      const cost = planCost(plan, conditions);
      return {
        tool,
        plan,
        cost,
        krw: toKrw(cost.usd, data.usdToKrw),
        fit: checkPlan(tool, plan, conditions, uses, data.usdToKrw),
      };
    });
  reports.sort((a, b) => order[a.fit.status] - order[b.fit.status] || a.krw - b.krw);
  return reports[0] ?? null;
}

/** 이 기능을 맡을 수 있는 다른 도구를 적합성, 비용, AI 언급 순으로 보여 준다. */
export function alternatives(
  capability: CapabilityId,
  conditions: Conditions,
  data: Dataset,
  current: string | null,
): (FitReport & { evidence: Evidence })[] {
  const order = { pass: 0, check: 1, fail: 2 };
  return data.tools
    .filter((tool) => tool.slug !== current)
    .flatMap((tool) => {
      const report = bestPlan(tool, [capability], conditions, data);
      return report ? [{ ...report, evidence: evidenceFor(data.evidence, capability, tool.slug) }] : [];
    })
    .sort(
      (a, b) =>
        order[a.fit.status] - order[b.fit.status] ||
        a.krw - b.krw ||
        evidenceRatio(b.evidence) - evidenceRatio(a.evidence),
    );
}
