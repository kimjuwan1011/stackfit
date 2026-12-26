import { describe, expect, it } from "vitest";
import { CAPABILITIES, DATASET, SNAPSHOT } from "@/lib/data";
import { PRESETS } from "@/lib/stack/conditions";
import { teamGrowth } from "@/lib/stack/team-growth";

const project = CAPABILITIES.find((c) => c.id === "project")!;
const { answers, tools, uncovered, steps } = teamGrowth(project, PRESETS.school.conditions, 12, DATASET, SNAPSHOT);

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
    expect([2, 3, 10, 11].map((team) => steps[team - 1].pick)).toEqual(["Asana", "Trello", "Trello", "ClickUp"]);
  });

  it("팀이 늘어서 바로 쓸 수 있는 답변이 많아지지는 않는다", () => {
    for (let i = 1; i < steps.length; i++) expect(steps[i].ready).toBeLessThanOrEqual(steps[i - 1].ready);
  });
});
