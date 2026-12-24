import { describe, expect, it } from "vitest";
import { DATASET } from "@/lib/data";
import {
  diffStacks,
  mostMentionedStack,
  recommendationGap,
  stackImpact,
} from "@/lib/stack/impact";
import { optimize } from "@/lib/stack/optimize";
import { conditions, dataset, maxMembers, plan, price, selection, tool } from "./fixtures";

const school = conditions({ capabilities: ["project", "docs", "slides", "chat", "video"] });

describe("mostMentionedStack", () => {
  it("기능마다 AI가 가장 많이 언급한 도구를 고르고, 언급이 없으면 비워 둔다", () => {
    const data = dataset([tool("a", [plan()]), tool("b", [plan()]), tool("host", [plan({}, ["deploy"])])], {
      project: { a: 3, b: 7 },
    });
    const stack = mostMentionedStack(conditions({ capabilities: ["project", "deploy"] }), data);
    expect(stack.assignments.map((a) => a.tool)).toEqual(["b", null]);
  });
});

describe("stackImpact", () => {
  it("Asana를 고정한 4인 무료 팀: 이유, 빈 기능, 대체 도구, 전후 비용을 계산한다", () => {
    const pinned = selection({ pins: { project: "asana" } });
    const before = optimize(school, pinned, DATASET);
    const impact = stackImpact("asana", before, school, pinned, DATASET)!;

    expect(impact.lost).toEqual(["project"]);
    expect(impact.blocked[0]).toMatchObject({ plan: "Personal" });
    expect(impact.blocked[0].reasons.map((r) => r.id)).toEqual(["members"]);
    expect(impact.blocked[1].reasons.map((r) => r.id)).toEqual(["budget"]);
    // Starter 월 결제 $13.49 × 4명 × 3개월
    expect(impact.keep?.cost.usd).toBe(161.88);
    expect(impact.before.covered).toBe(4);
    expect(impact.after.covered).toBe(5);
    expect(impact.after.totalKrw).toBe(0);
    expect(impact.replacements[0].tool?.slug).not.toBe("asana");
  });

  it("대체할 도구가 없으면 채우지 못했다고 알려 준다", () => {
    const data = dataset([tool("only", [plan({ members: maxMembers(1) })])]);
    const pins = selection({ pins: { project: "only" } });
    const before = optimize(conditions(), pins, data);
    const impact = stackImpact("only", before, conditions(), pins, data)!;
    expect(impact.replacements).toEqual([{ capability: "project", tool: null }]);
    expect(impact.keep).toBeNull();
  });

  it("조합에 없는 도구는 계산하지 않는다", () => {
    const before = optimize(school, selection(), DATASET);
    expect(stackImpact("asana", before, school, selection(), DATASET)).toBeNull();
  });
});

describe("recommendationGap", () => {
  const data = dataset(
    [
      tool("both", [plan()]),
      tool("popular", [plan({ members: maxMembers(1) })]),
      tool("quiet", [plan()]),
      tool("neither", [plan({ price: price() })]),
      tool("unsure", [plan()], "search_index"),
      tool("host", [plan({}, ["deploy"])]),
    ],
    { project: { both: 5, popular: 9, quiet: 4, unsure: 9 } },
  );
  const gap = recommendationGap(conditions({ capabilities: ["project", "deploy"] }), data);
  const slugs = (list: { tool: { slug: string } }[]) => list.map((e) => e.tool.slug);

  it("AI 언급과 적합성을 따로 따져 네 칸으로 나눈다", () => {
    expect(slugs(gap.cells.adopt)).toEqual(["both"]);
    expect(slugs(gap.cells.beware)).toEqual(["popular"]);
    expect(slugs(gap.cells.hidden)).toEqual(["quiet"]);
    expect(slugs(gap.cells.skip)).toEqual(["neither"]);
  });

  it("확인하지 못한 도구와 질문이 없는 기능은 네 칸에 넣지 않는다", () => {
    expect(slugs(gap.uncertain)).toEqual(["unsure"]);
    expect(gap.noEvidence).toEqual(["deploy"]);
  });
});

describe("diffStacks", () => {
  it("조건을 바꾸면 달라진 기능만 표시한다", () => {
    const small = { ...school, team: 4 };
    const large = { ...school, team: 12 };
    const diff = diffStacks(
      optimize(small, selection(), DATASET),
      optimize(large, selection(), DATASET),
    );
    // Trello 무료는 10명까지라 12명이면 바뀐다. Google 문서는 그대로다.
    expect(diff.find((d) => d.capability === "project")?.changed).toBe(true);
    expect(diff.find((d) => d.capability === "docs")?.changed).toBe(false);
  });
});
