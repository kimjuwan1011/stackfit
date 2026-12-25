import { describe, expect, it } from "vitest";
import { DATASET, TOOLS } from "@/lib/data";
import { CAPABILITY_IDS } from "@/lib/stack/capability-ids";
import { checkPlan } from "@/lib/stack/fit";
import { freeLimits, monthsHint, teamHint } from "@/lib/stack/scale-hints";
import { conditions } from "./fixtures";

const limits = freeLimits(TOOLS);
const school = conditions({ capabilities: ["project", "docs", "slides", "chat", "video"], publicRepo: true });

describe("조건 화면 안내", () => {
  it("인원에 따라 못 쓰는 무료 요금제를 말한다", () => {
    expect(teamHint(limits, { ...school, team: 1 })).toBe("3명부터는 Asana 무료를 못 써요.");
    expect(teamHint(limits, { ...school, team: 4 })).toBe("4명이면 Asana 무료(2명까지)는 못 써요.");
    expect(teamHint(limits, { ...school, team: 11 })).toBe("11명이면 Asana, Trello, Jira, Confluence 무료는 인원이 넘어서 못 써요.");
  });

  it("실제 조건 검사와 같은 요금제를 막는다", () => {
    for (const publicRepo of [true, false]) {
      for (const team of [1, 2, 3, 5, 6, 8, 9, 10, 11, 30, 101]) {
        for (const capability of CAPABILITY_IDS) {
          const c = conditions({ team, publicRepo, capabilities: [capability] });
          const blocked = TOOLS.filter((tool) => {
            const plan = tool.plans.find((p) => !p.price && p.grants.some((g) => g.capability === capability));
            return plan && checkPlan(tool, plan, c, [capability], DATASET.usdToKrw).checks.some((x) => x.id === "members" && x.status === "fail");
          });
          const hint = teamHint(limits, c);
          expect(hint.startsWith(`${team}명이면`), `${capability} ${team}`).toBe(blocked.length > 0);
          if (blocked.length <= 4) for (const tool of blocked) expect(hint).toContain(tool.name);
        }
      }
    }
  });

  it("메신저를 쓸 때만 대화 보관 기간을 말한다", () => {
    expect(monthsHint(limits, { ...school, months: 3 })).toBe("Slack 무료(90일까지)로도 대화를 모두 볼 수 있어요.");
    expect(monthsHint(limits, { ...school, months: 4 })).toBe("Slack 무료는 90일 지난 대화를 볼 수 없어요.");
    expect(monthsHint(limits, { ...school, months: 4, capabilities: ["repo"] })).toBe("이 기간 전체에 드는 돈으로 계산해요.");
  });
});
