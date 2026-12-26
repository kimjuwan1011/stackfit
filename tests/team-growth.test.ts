import { describe, expect, it } from "vitest";
import { CAPABILITIES, DATASET, SNAPSHOT } from "@/lib/data";
import { PRESETS, PROJECT_TYPES } from "@/lib/stack/conditions";
import { teamGrowth } from "@/lib/stack/team-growth";

const project = CAPABILITIES.find((c) => c.id === "project")!;
const { answers, tools, uncovered, steps } = teamGrowth(project, PRESETS.school.conditions, DATASET, SNAPSHOT);

const asked = CAPABILITIES.filter((c) => c.questions.length > 0);
const all = PROJECT_TYPES.flatMap((type) =>
  asked
    .filter((c) => PRESETS[type].conditions.capabilities.includes(c.id))
    .flatMap((capability) =>
      [0, 500_000].map((budget) => {
        const conditions = { ...PRESETS[type].conditions, budget };
        return { name: `${type} ${capability.id} ${budget}`, budget, growth: teamGrowth(capability, conditions, DATASET, SNAPSHOT) };
      }),
    ),
);

describe("팀원 추가 시뮬레이터", () => {
  it("답변 하나는 맨 먼저 말한 도구 하나로만 센다", () => {
    for (const question of SNAPSHOT.questions.filter((q) => project.questions.includes(q.slug))) {
      for (const model of question.answered) {
        const first = Object.values(question.mentions).flat().filter((m) => m.modelId === model && m.order === 1);
        expect(first.length, `${question.slug} ${model}`).toBeLessThanOrEqual(1);
      }
    }
    expect(tools.reduce((sum, t) => sum + t.first, uncovered)).toBe(answers);
  });

  it("공식 무료 인원을 넘는 순간 막히고 다른 도구로 바뀐다", () => {
    const status = (team: number, slug: string) => steps[team - 1].fits[tools.findIndex((t) => t.slug === slug)].status;
    expect([status(2, "asana"), status(3, "asana")]).toEqual(["pass", "fail"]);
    expect([status(10, "trello"), status(11, "trello")]).toEqual(["pass", "fail"]);
    expect([2, 3, 10, 11].map((team) => steps[team - 1].pick?.name)).toEqual(["Asana", "Trello", "Trello", "ClickUp"]);
  });

  it("어떤 조건이든 팀이 늘어서 바로 쓸 수 있는 답변이 많아지지는 않는다", () => {
    for (const { name, growth } of all) {
      growth.steps.slice(1).forEach((step, i) => expect(step.ready, `${name} ${step.team}명`).toBeLessThanOrEqual(growth.steps[i].ready));
    }
  });

  it("예산이 있는데 막히면 유료로 써도 예산을 넘는다고 알려 준다", () => {
    const paid = teamGrowth(project, { ...PRESETS.school.conditions, budget: 500_000 }, DATASET, SNAPSHOT);
    const reason = paid.steps[5].fits[paid.tools.findIndex((t) => t.slug === "asana")].reason;
    expect(reason).toBe("2명까지 쓸 수 있는데 팀은 6명이에요. Starter 요금제는 3개월에 541,772원이라 예산을 넘어요.");
  });

  it("어떤 조건이든 통과한 도구의 비용은 예산 안이다", () => {
    for (const { name, budget, growth } of all) {
      for (const fit of growth.steps.flatMap((s) => s.fits)) {
        if (fit.status !== "fail") expect(fit.krw, name).toBeLessThanOrEqual(budget);
      }
    }
  });
});
