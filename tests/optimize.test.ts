import { describe, expect, it } from "vitest";
import { DATASET, TOOLS } from "@/lib/data";
import { STRATEGIES, type Conditions } from "@/lib/stack/conditions";
import { planCost, toKrw } from "@/lib/stack/cost";
import { checkPlan } from "@/lib/stack/fit";
import { alternatives, optimize, stackKey, type Dataset, type Stack } from "@/lib/stack/optimize";
import { CAPABILITY_IDS, type CapabilityId } from "@/lib/stack/capability-ids";
import { conditions, dataset, maxMembers, plan, price, selection, tool } from "./fixtures";

const names = (stack: Stack) => stack.assignments.map((a) => a.tool);

describe("optimize", () => {
  it("예산 0원이면 무료 요금제만 고른다", () => {
    const data = dataset([tool("paid", [plan({ id: "pro", price: price() })]), tool("free", [plan()])]);
    const stack = optimize(conditions(), selection(), data);
    expect(names(stack)).toEqual(["free"]);
    expect(stack.totalKrw).toBe(0);
  });

  it("무료 인원을 넘으면 같은 도구의 유료 요금제로 올라간다", () => {
    const data = dataset([
      tool("a", [plan({ members: maxMembers(2) }), plan({ id: "pro", name: "Pro", price: price() })]),
    ]);
    const stack = optimize(conditions({ budget: 200_000 }), selection(), data);
    expect(stack.items[0].plan.id).toBe("pro");
    expect(stack.totalKrw).toBe(120_000);
  });

  it("한 도구가 여러 기능을 맡으면 요금을 한 번만 센다", () => {
    const suite = tool("suite", [plan({ price: price() }, ["project", "docs"])]);
    const stack = optimize(
      conditions({ capabilities: ["project", "docs"], budget: 120_000 }),
      selection(),
      dataset([suite]),
    );
    expect(stack.totalKrw).toBe(120_000);
    expect(stack.items).toHaveLength(1);
    expect(stack.covered).toBe(2);
  });

  it("맡은 기능이 겹치는 도구를 알려 준다", () => {
    const data = dataset([
      tool("a", [plan({}, ["project", "docs"])]),
      tool("b", [plan({}, ["docs"])]),
    ]);
    const stack = optimize(
      conditions({ capabilities: ["project", "docs"] }),
      selection({ pins: { docs: "b" } }),
      data,
    );
    expect(stack.overlaps).toEqual([{ capability: "docs", tools: ["a", "b"] }]);
  });

  it("맡을 도구가 없는 기능은 빈칸으로 남기고 나머지는 채운다", () => {
    const stack = optimize(
      conditions({ capabilities: ["project", "docs"] }),
      selection(),
      dataset([tool("a", [plan()])]),
    );
    expect(names(stack)).toEqual(["a", null]);
    expect(stack.covered).toBe(1);
  });

  it("예산이 모자라면 예산을 지키면서 가장 많은 기능을 채운다", () => {
    const paid = (slug: string, monthly: number, id: CapabilityId) =>
      tool(slug, [plan({ price: price({ monthly }) }, [id])]);
    const stack = optimize(
      conditions({ capabilities: ["project", "docs", "chat"], team: 1, months: 1, budget: 30_000 }),
      selection(),
      dataset([paid("a", 25, "project"), paid("b", 10, "docs"), paid("c", 20, "chat")]),
    );
    expect(names(stack)).toEqual([null, "b", "c"]);
    expect(stack.totalKrw).toBe(30_000);
    expect(stack.withinBudget).toBe(true);
  });

  it("맞는 도구가 하나도 없으면 빈 조합을 돌려준다", () => {
    const stack = optimize(
      conditions({ team: 10 }),
      selection(),
      dataset([tool("a", [plan({ members: maxMembers(2) })])]),
    );
    expect(names(stack)).toEqual([null]);
    expect(stack.items).toEqual([]);
  });

  it("고정한 도구가 조건에 안 맞아도 몰래 바꾸지 않고 불충족으로 보여 준다", () => {
    const data = dataset([tool("small", [plan({ members: maxMembers(2) })]), tool("ok", [plan()])]);
    const stack = optimize(conditions(), selection({ pins: { project: "small" } }), data);
    expect(names(stack)).toEqual(["small"]);
    expect(stack.items[0].fit.status).toBe("fail");
    expect(stack.covered).toBe(0);
    expect(stack.assignments[0].pinned).toBe(true);
  });

  it("고정한 유료 도구가 예산을 넘으면 넘는다고 알려 준다", () => {
    const data = dataset([tool("paid", [plan({ price: price() })]), tool("free", [plan()])]);
    const stack = optimize(conditions(), selection({ pins: { project: "paid" } }), data);
    expect(names(stack)).toEqual(["paid"]);
    expect(stack.withinBudget).toBe(false);
  });

  it("제외한 도구는 다시 고르지 않는다", () => {
    const data = dataset([tool("a", [plan()]), tool("b", [plan()])]);
    expect(names(optimize(conditions(), selection({ excluded: ["a"] }), data))).toEqual(["b"]);
  });

  it("기준에 따라 비용, 도구 수, AI 언급 수를 우선한다", () => {
    const data = dataset(
      [
        tool("cheap", [plan({}, ["project"])]),
        tool("docs", [plan({}, ["docs"])]),
        tool("suite", [plan({ price: price() }, ["project", "docs"])]),
        tool("popular", [plan({ price: price({ monthly: 5 }) }, ["project"])]),
      ],
      { project: { popular: 9, cheap: 1 }, docs: { docs: 5 } },
    );
    const c = conditions({ capabilities: ["project", "docs"], budget: 1_000_000 });
    expect(names(optimize(c, selection({ strategy: "cost" }), data))).toEqual(["cheap", "docs"]);
    expect(names(optimize(c, selection({ strategy: "unified" }), data))).toEqual(["suite", "suite"]);
    expect(names(optimize(c, selection({ strategy: "evidence" }), data))).toEqual(["popular", "docs"]);
  });

  it("비용과 확인할 것이 같으면 AI가 더 많이 언급한 도구를, 그것도 같으면 덜 겹치는 도구를 고른다", () => {
    const suite = tool("suite", [plan({}, ["chat", "video"])]);
    const data = dataset([suite, tool("chatty", [plan({}, ["chat"])]), tool("meet", [plan({}, ["video"])])], {
      chat: { suite: 3, chatty: 9 },
      video: { suite: 9, meet: 9 },
    });
    const both = conditions({ capabilities: ["chat", "video"] });
    expect(names(optimize(both, selection(), data))).toEqual(["chatty", "meet"]);
    expect(names(optimize(both, selection({ strategy: "unified" }), data))).toEqual(["suite", "suite"]);
  });

  it("조건에 걸리는 기능은 겹친다고 말하지 않는다", () => {
    // Slack 무료 통화는 2명까지라 4명 회의를 맡을 수 없다
    const team = conditions({ capabilities: ["chat", "video"] });
    expect(optimize(team, selection({ pins: { chat: "slack", video: "google-meet" } }), DATASET).overlaps).toEqual([]);
    expect(optimize({ ...team, team: 2 }, selection({ pins: { chat: "slack", video: "google-meet" } }), DATASET).overlaps).toHaveLength(1);
  });

  it("코드를 안 쓰는 팀에는 GitHub 이슈를 문제없는 프로젝트 관리 도구로 추천하지 않는다", () => {
    const stack = optimize(conditions({ team: 30, capabilities: ["project", "docs"] }), selection(), DATASET);
    expect(names(stack)).not.toContain("github");
  });

  it("무료 선호를 켜면 도구 수를 줄이려고 유료를 고르지 않는다", () => {
    const data = dataset([
      tool("a", [plan({}, ["project"])]),
      tool("b", [plan({}, ["docs"])]),
      tool("suite", [plan({ price: price() }, ["project", "docs"])]),
    ]);
    const c = conditions({ capabilities: ["project", "docs"], budget: 1_000_000, preferFree: true });
    expect(names(optimize(c, selection({ strategy: "unified" }), data))).toEqual(["a", "b"]);
  });

  it("후보가 하나뿐이면 세 기준의 조합이 같고, 같다고 알 수 있다", () => {
    const data = dataset([tool("a", [plan()])]);
    const keys = STRATEGIES.map((s) => stackKey(optimize(conditions(), selection({ strategy: s }), data)));
    expect(new Set(keys).size).toBe(1);
  });

  it("같은 입력이면 항상 같은 결과가 나온다", () => {
    const c = conditions({ capabilities: [...CAPABILITY_IDS], team: 5, budget: 2_000_000, months: 6 });
    const run = () => stackKey(optimize(c, selection({ strategy: "evidence" }), DATASET));
    expect(run()).toBe(run());
  });
});

/** 후보를 줄이는 최적화 없이 모든 도구·요금제를 그대로 비교한 답 */
function bruteForceCost(c: Conditions, data: Dataset) {
  const options = c.capabilities.map((id) =>
    data.tools.flatMap((t) =>
      t.plans
        .filter((p) => p.grants.some((g) => g.capability === id))
        .filter((p) =>
          checkPlan(t, p, c, [id], data.usdToKrw).checks.every((k) => k.status !== "fail" || k.id === "budget"),
        )
        .map((p) => ({ key: t.slug, plan: p, krw: toKrw(planCost(p, c).usd, data.usdToKrw) })),
    ),
  );
  let best = Infinity;
  let fewest = Infinity;
  const walk = (i: number, chosen: Map<string, unknown>, krw: number) => {
    if (krw > c.budget) return;
    if (i === options.length) {
      best = Math.min(best, krw);
      fewest = Math.min(fewest, chosen.size);
      return;
    }
    for (const o of options[i]) {
      const had = chosen.get(o.key);
      if (had && had !== o.plan) continue;
      const next = had ? chosen : new Map(chosen).set(o.key, o.plan);
      walk(i + 1, next, krw + (had ? 0 : o.krw));
    }
  };
  walk(0, new Map(), 0);
  return { best, fewest };
}

describe("실제 데이터로 계산한 최적해", () => {
  const cases: [string, Partial<Conditions>][] = [
    ["상업, 비공개, 5명", { team: 5, months: 6, budget: 1_500_000, commercial: true, publicRepo: false }],
    ["12명, 1년", { team: 12, months: 12, budget: 8_000_000, publicRepo: false }],
    ["혼자", { team: 1, months: 2, budget: 100_000 }],
    ["예산 0원", { team: 3, months: 1, budget: 0 }],
  ];
  it.each(cases)("%s: 전수 비교한 최저 비용, 최소 도구 수와 같다", (_, over) => {
    const c = conditions({ capabilities: ["project", "docs", "design", "chat", "video", "deploy"], ...over });
    const { best, fewest } = bruteForceCost(c, DATASET);
    expect(optimize(c, selection(), DATASET).totalKrw).toBe(best);
    expect(optimize(c, selection({ strategy: "unified" }), DATASET).items).toHaveLength(fewest);
  });

  it("4명, 예산 0원이면 Asana는 불충족이고 다른 도구가 프로젝트 관리를 맡는다", () => {
    const c = conditions({ capabilities: ["project"] });
    const asana = alternatives("project", c, DATASET, null).find((a) => a.tool.slug === "asana");
    expect(asana?.fit.status).toBe("fail");
    expect(names(optimize(c, selection(), DATASET))[0]).not.toBe("asana");
  });

  it("어떤 조건에서도 불충족인 도구를 추천하지 않는다", () => {
    for (const team of [1, 2, 5, 9, 11, 101, 200]) {
      for (const commercial of [true, false]) {
        for (const publicRepo of [true, false]) {
          for (const strategy of STRATEGIES) {
            const c = conditions({
              capabilities: [...CAPABILITY_IDS],
              team,
              commercial,
              publicRepo,
              months: 6,
              budget: 3_000_000,
              preferFree: true,
            });
            const stack = optimize(c, selection({ strategy }), DATASET);
            expect(stack.items.filter((i) => i.fit.status === "fail")).toEqual([]);
            expect(stack.withinBudget).toBe(true);
          }
        }
      }
    }
  });

  it("대안은 통과, 확인 필요, 불충족 순서로 나온다", () => {
    const order = { pass: 0, check: 1, fail: 2 };
    const ranks = alternatives("project", conditions(), DATASET, "trello").map((a) => order[a.fit.status]);
    expect(ranks).toEqual([...ranks].sort());
    expect(ranks.length).toBe(TOOLS.filter((t) => t.plans.some((p) => p.grants.some((g) => g.capability === "project"))).length - 1);
  });
});
