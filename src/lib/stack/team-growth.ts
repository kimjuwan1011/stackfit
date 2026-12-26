import { EMPTY_SELECTION, type Conditions } from "./conditions";
import type { FitStatus } from "./fit";
import { bestPlan, optimize, type Dataset } from "./optimize";
import type { Capability, Snapshot } from "./schema";
import { toSearch } from "./share";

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
    pick: string | null;
    /** tools와 같은 순서 */
    fits: { status: FitStatus; reason: string }[];
    ready: number;
    search: string;
  }[];
};

/** 팀이 한 명씩 늘 때 AI가 먼저 말한 도구가 언제 막히는지 계산한다. 결과 화면과 같은 검사를 쓴다. */
export function teamGrowth(
  capability: Capability,
  conditions: Conditions,
  maxTeam: number,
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

  const steps = Array.from({ length: maxTeam }, (_, i) => {
    const current = { ...conditions, team: i + 1 };
    const fits = tools.map(({ slug }) => {
      const { fit } = bestPlan(data.tools.find((t) => t.slug === slug)!, [capability.id], current, data)!;
      const reason = fit.checks.findLast((c) => c.status === fit.status && c.id !== "budget") ?? fit.checks[0];
      return { status: fit.status, reason: reason.detail };
    });
    const slug = optimize(current, EMPTY_SELECTION, data).assignments.find((a) => a.capability === capability.id)?.tool;
    return {
      team: current.team,
      pick: data.tools.find((t) => t.slug === slug)?.name ?? null,
      fits,
      ready: tools.reduce((sum, tool, t) => sum + (fits[t].status === "pass" ? tool.first : 0), 0),
      search: toSearch({ conditions: current, selection: EMPTY_SELECTION }),
    };
  });

  return { answers, tools, uncovered: answers - tools.reduce((sum, t) => sum + t.first, 0), steps };
}
