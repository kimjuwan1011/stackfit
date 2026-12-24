import type { Conditions, Selection } from "./conditions";
import { evidenceFor, evidenceRatio, type Evidence } from "./evidence";
import type { FitCheck, FitStatus } from "./fit";
import {
  assemble,
  bestPlan,
  optimize,
  type Dataset,
  type FitReport,
  type Stack,
} from "./optimize";
import type { CapabilityId, Tool } from "./schema";

/** 기능마다 AI가 가장 많이 언급한 도구를 무료 요금제로 그대로 골랐을 때의 조합 */
export function mostMentionedStack(conditions: Conditions, data: Dataset): Stack {
  return assemble(
    conditions.capabilities.map((capability) => {
      let top: { tool: Tool; ratio: number } | null = null;
      for (const tool of data.tools) {
        const ratio = evidenceRatio(evidenceFor(data.evidence, capability, tool.slug));
        const able = tool.plans.some((p) => p.grants.some((g) => g.capability === capability));
        if (able && ratio > (top?.ratio ?? 0)) top = { tool, ratio };
      }
      const plan = top?.tool.plans.find((p) => p.grants.some((g) => g.capability === capability)) ?? null;
      return { capability, tool: plan ? (top?.tool ?? null) : null, plan };
    }),
    conditions,
    {},
    data,
  );
}

export type Impact = {
  tool: Tool;
  /** 무료부터 유료까지 모든 요금제가 안 맞는 이유 */
  blocked: { plan: string; reasons: FitCheck[] }[];
  /** 이 도구가 맡고 있던 필수 기능 */
  lost: CapabilityId[];
  /** 예산만 늘리면 쓸 수 있는 가장 싼 요금제. 없으면 null이다. */
  keep: FitReport | null;
  before: Stack;
  after: Stack;
  /** 다시 짠 조합에서 빈자리를 채운 도구. 채우지 못하면 null이다. */
  replacements: { capability: CapabilityId; tool: Tool | null }[];
};

/** 도구 하나가 빠질 때 어떤 기능이 비고, 전체 조합을 어떻게 다시 짜야 하는지 계산한다. */
export function stackImpact(
  slug: string,
  before: Stack,
  conditions: Conditions,
  selection: Selection,
  data: Dataset,
): Impact | null {
  const item = before.items.find((i) => i.tool.slug === slug);
  if (!item) return null;

  const pins = Object.fromEntries(
    Object.entries(selection.pins).filter(([, tool]) => tool !== slug),
  ) as Selection["pins"];
  const after = optimize(
    conditions,
    { ...selection, pins, excluded: [...new Set([...selection.excluded, slug])] },
    data,
  );
  const lost = item.capabilities;

  const reports = item.tool.plans.flatMap(
    (plan) => bestPlan({ ...item.tool, plans: [plan] }, lost, conditions, data) ?? [],
  );
  const failures = (report: FitReport) => report.fit.checks.filter((c) => c.status === "fail");

  return {
    tool: item.tool,
    blocked: reports.map((r) => ({ plan: r.plan.name, reasons: failures(r) })),
    keep:
      reports
        .filter((r) => failures(r).every((c) => c.id === "budget"))
        .sort((a, b) => a.krw - b.krw)[0] ?? null,
    lost,
    before,
    after,
    replacements: lost.map((capability) => {
      const filled = after.assignments.find((a) => a.capability === capability)?.tool;
      return { capability, tool: after.items.find((i) => i.tool.slug === filled)?.tool ?? null };
    }),
  };
}

export type GapCell = "adopt" | "beware" | "hidden" | "skip";
export type GapEntry = FitReport & { capability: CapabilityId; evidence: Evidence };
export type Gap = {
  cells: Record<GapCell, GapEntry[]>;
  /** 공식 조건을 더 확인해야 해서 맞는지 말할 수 없는 도구 */
  uncertain: GapEntry[];
  /** AI에게 물은 질문이 없어서 추천 근거를 말할 수 없는 기능 */
  noEvidence: CapabilityId[];
};

/** 답변 절반 이상에서 언급되면 "많이 추천"으로 본다. */
export const HIGH_EVIDENCE = 0.5;

export function recommendationGap(conditions: Conditions, data: Dataset): Gap {
  const cells: Record<GapCell, GapEntry[]> = { adopt: [], beware: [], hidden: [], skip: [] };
  const uncertain: GapEntry[] = [];
  const noEvidence: CapabilityId[] = [];

  for (const capability of conditions.capabilities) {
    if (data.evidence[capability].answers === 0) {
      noEvidence.push(capability);
      continue;
    }
    for (const tool of data.tools) {
      const report = bestPlan(tool, [capability], conditions, data);
      if (!report) continue;
      const evidence = evidenceFor(data.evidence, capability, tool.slug);
      const entry = { ...report, capability, evidence };
      if (report.fit.status === "check") {
        uncertain.push(entry);
        continue;
      }
      const high = evidenceRatio(evidence) >= HIGH_EVIDENCE;
      const fits = report.fit.status === "pass";
      cells[high ? (fits ? "adopt" : "beware") : fits ? "hidden" : "skip"].push(entry);
    }
  }
  const byEvidence = (a: GapEntry, b: GapEntry) => evidenceRatio(b.evidence) - evidenceRatio(a.evidence);
  for (const list of [...Object.values(cells), uncertain]) list.sort(byEvidence);
  return { cells, uncertain, noEvidence };
}

export type StackDiff = {
  capability: CapabilityId;
  from: { tool: string | null; plan: string | null; status: FitStatus | null };
  to: { tool: string | null; plan: string | null; status: FitStatus | null };
  changed: boolean;
};

/** 조건을 바꾸기 전과 후의 조합을 기능별로 비교한다. */
export function diffStacks(before: Stack, after: Stack): StackDiff[] {
  const ids = [...new Set([...before.assignments, ...after.assignments].map((a) => a.capability))];
  const side = (stack: Stack, id: CapabilityId) => {
    const item = stack.items.find((i) => i.capabilities.includes(id));
    return {
      tool: item?.tool.name ?? null,
      plan: item?.plan.name ?? null,
      status: item?.fit.status ?? null,
    };
  };
  return ids.map((capability) => {
    const from = side(before, capability);
    const to = side(after, capability);
    return { capability, from, to, changed: from.tool !== to.tool || from.plan !== to.plan };
  });
}
