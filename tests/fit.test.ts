import { describe, expect, it } from "vitest";
import { DATASET, findTool } from "@/lib/data";
import { checkPlan } from "@/lib/stack/fit";
import type { CapabilityId, Plan } from "@/lib/stack/schema";
import { conditions, maxMembers, plan, price, tool } from "./fixtures";

const check = (
  p: Plan,
  over: Parameters<typeof conditions>[0] = {},
  uses: CapabilityId[] = ["project"],
  method: "page" | "search_index" = "page",
) => {
  const fit = checkPlan(tool("a", [p], method), p, conditions(over), uses, 1000);
  return { status: fit.status, of: (id: string) => fit.checks.find((c) => c.id === id)?.status };
};

describe("checkPlan", () => {
  it("인원 한도는 딱 맞으면 통과하고 한 명만 넘어도 불충족이다", () => {
    const p = plan({ members: maxMembers(4) });
    expect(check(p, { team: 4 }).status).toBe("pass");
    expect(check(p, { team: 5 }).status).toBe("fail");
  });

  it("인원 제한을 확인하지 못했으면 통과로 처리하지 않는다", () => {
    const p = plan({ members: { kind: "unknown", max: null, over: "fail", unlimitedIfPublic: false } });
    expect(check(p, { team: 1 }).of("members")).toBe("check");
  });

  it("인원 제한이 안 적혀 있으면 통과가 아니라 확인 필요다", () => {
    const members = { kind: "none_stated", max: null, over: "fail", unlimitedIfPublic: false } as const;
    expect(check(plan({ members }), { team: 2 }).of("members")).toBe("check");
    expect(check(plan({ members }), { team: 1 }).of("members")).toBe("pass");
    // 공식 자료로 확인한 인원까지만 통과다
    const p = plan({ members: { ...members, atLeast: 10 } });
    expect(check(p, { team: 10 }).of("members")).toBe("pass");
    expect(check(p, { team: 11 }).of("members")).toBe("check");
  });

  it("기능에 인원 한도가 적혀 있으면 그 한도로 검사한다", () => {
    const p = plan({
      members: { kind: "none_stated", max: null, over: "fail", unlimitedIfPublic: false },
      grants: [{ capability: "chat" }, { capability: "video", maxMembers: 100 }],
    });
    expect(check(p, { team: 30 }, ["video"]).status).toBe("pass");
    expect(check(p, { team: 30 }, ["chat", "video"]).status).toBe("check");
  });

  it("저장소에 딸린 기능은 저장소를 안 쓰는 팀에 확인 필요다", () => {
    const p = plan({ grants: [{ capability: "repo" }, { capability: "project", insideRepo: true }] });
    expect(check(p, { capabilities: ["project"] }, ["project"]).status).toBe("check");
    expect(check(p, { capabilities: ["project", "repo"] }, ["project"]).status).toBe("pass");
  });

  it("공식 원문을 열지 못한 요금제는 확인 필요다", () => {
    expect(check(plan(), {}, ["project"], "search_index").status).toBe("check");
  });

  it("예산과 비용이 같으면 통과하고 1원이라도 넘으면 불충족이다", () => {
    // $10 × 4명 × 3개월 × 1,000원 = 120,000원
    const p = plan({ price: price() });
    expect(check(p, { budget: 120_000 }).of("budget")).toBe("pass");
    expect(check(p, { budget: 119_999 }).of("budget")).toBe("fail");
  });

  it("비상업 전용 요금제는 상업 프로젝트에 불충족이다", () => {
    const p = plan({ nonCommercialOnly: true });
    expect(check(p, { commercial: true }).of("purpose")).toBe("fail");
    expect(check(p, { commercial: false }).of("purpose")).toBe("pass");
  });

  it("맡기지 않은 기능의 조건은 따지지 않는다", () => {
    const p = plan({
      grants: [{ capability: "repo" }, { capability: "deploy", publicOnly: true, nonCommercialOnly: true }],
    });
    const over = { publicRepo: false, commercial: true };
    expect(check(p, over, ["repo"]).status).toBe("pass");
    expect(check(p, over, ["repo", "deploy"]).status).toBe("fail");
  });

  it("공개 저장소면 풀리는 인원 제한을 구분한다", () => {
    const p = plan({ members: { ...maxMembers(1), unlimitedIfPublic: true } });
    expect(check(p, { publicRepo: true }).status).toBe("pass");
    expect(check(p, { publicRepo: false }).status).toBe("fail");
  });

  it("대화 기록 90일은 3개월까지 통과, 4개월부터 확인 필요다", () => {
    const p = plan({ historyDays: 90 }, ["chat"]);
    expect(check(p, { months: 3 }, ["chat"]).of("history")).toBe("pass");
    expect(check(p, { months: 4 }, ["chat"]).of("history")).toBe("check");
  });

  it("팀에만 걸리는 사용량 한도는 혼자 쓸 때 문제 삼지 않는다", () => {
    const p = plan({
      usageCaps: [{ text: "블록 1,000개", total: 1000, unit: "블록", per: "lifetime", review: "team" }],
    });
    expect(check(p, { team: 1 }).status).toBe("pass");
    expect(check(p, { team: 2 }).status).toBe("check");
  });

  it("Discord 무료는 메신저로 통과하고, 영상 회의는 25명까지만 통과한다", () => {
    const discord = findTool("discord")!;
    const status = (team: number, uses: CapabilityId[]) =>
      checkPlan(discord, discord.plans[0], conditions({ team }), uses, DATASET.usdToKrw).status;
    expect(status(200, ["chat"])).toBe("pass");
    expect(status(25, ["video"])).toBe("pass");
    expect(status(26, ["video"])).toBe("fail");
  });
});
