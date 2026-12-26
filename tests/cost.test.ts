import { describe, expect, it } from "vitest";
import { findTool, TOOLS } from "@/lib/data";
import { LIMITS } from "@/lib/stack/conditions";
import { planCost } from "@/lib/stack/cost";
import { plan, price } from "./fixtures";

const cost = (over: Parameters<typeof price>[0], team: number, months: number) =>
  planCost(plan({ price: price(over) }), { team, months });

describe("planCost", () => {
  it("무료 요금제는 0달러다", () => {
    expect(planCost(plan(), { team: 50, months: 12 })).toMatchObject({ usd: 0, cycle: "free" });
  });

  it("사용자당 요금은 인원과 기간을 곱한다", () => {
    expect(cost({ monthly: 13.49 }, 4, 3)).toMatchObject({ usd: 161.88, cycle: "monthly", seats: 4 });
  });

  it("워크스페이스당 요금은 인원과 상관없다", () => {
    expect(cost({ unit: "workspace", monthly: 20 }, 30, 2).usd).toBe(40);
  });

  it("1년만 살 수 있는 요금제는 3개월 프로젝트에도 12개월을 낸다", () => {
    expect(cost({ monthly: null, annualPerMonth: 4, annualOnly: true }, 5, 3)).toMatchObject({
      usd: 240,
      cycle: "annual",
      extraMonths: 9,
      monthlyPriceUnknown: false,
    });
  });

  it("기간이 짧으면 월 결제를, 길면 연 결제를 고른다", () => {
    const p = { monthly: 12, annualPerMonth: 9 };
    expect(cost(p, 1, 3)).toMatchObject({ usd: 36, cycle: "monthly" });
    expect(cost(p, 1, 12)).toMatchObject({ usd: 108, cycle: "annual" });
  });

  it("월 결제와 연 결제의 경계에서 더 싼 쪽을 고른다", () => {
    // 월 $12 × 9개월 = 연 $9 × 12개월 = $108
    const p = { monthly: 12, annualPerMonth: 9 };
    expect(cost(p, 1, 8).cycle).toBe("monthly");
    expect(cost(p, 1, 9)).toMatchObject({ usd: 108, cycle: "monthly" });
    expect(cost(p, 1, 10).cycle).toBe("annual");
  });

  it("13개월이면 연 결제를 2년 치 계산한다", () => {
    expect(cost({ monthly: null, annualPerMonth: 10 }, 1, 13)).toMatchObject({
      usd: 240,
      extraMonths: 11,
    });
  });

  it("확인하지 못한 월 결제 가격을 0으로 보지 않는다", () => {
    expect(cost({ monthly: null, annualPerMonth: 16 }, 3, 2)).toMatchObject({
      usd: 576,
      monthlyPriceUnknown: true,
    });
  });

  it("최소 좌석보다 적은 팀도 최소 좌석만큼 낸다", () => {
    expect(cost({ monthly: 3.65, minSeats: 5 }, 2, 1)).toMatchObject({ usd: 18.25, seats: 5 });
  });

  it("묶음으로만 파는 좌석은 인원을 담을 수 있는 가장 작은 묶음으로 계산한다", () => {
    const starter = findTool("asana")!.plans.find((p) => p.id === "starter")!;
    const seats = (team: number) => planCost(starter, { team, months: 3 }).seats;
    expect([1, 2, 4, 5, 6, 10, 11, 30, 31, 100, 101, 200].map(seats)).toEqual([2, 2, 4, 5, 10, 10, 15, 30, 40, 100, 125, 200]);
    expect(planCost(starter, { team: 6, months: 3 }).usd).toBe(404.7);
  });

  it("좌석 묶음은 고를 수 있는 가장 많은 인원까지 적혀 있다", () => {
    for (const { price } of TOOLS.flatMap((t) => t.plans)) {
      if (!price?.seatSizes) continue;
      expect(price.seatSizes).toEqual([...price.seatSizes].sort((a, b) => a - b));
      expect(price.seatSizes.at(-1)).toBeGreaterThanOrEqual(LIMITS.team.max);
    }
  });

  it("월 상한이 있으면 상한까지만 낸다", () => {
    expect(cost({ monthly: 7, monthlyCap: 175 }, 25, 1).usd).toBe(175);
    expect(cost({ monthly: 7, monthlyCap: 175 }, 60, 1).usd).toBe(175);
    expect(cost({ monthly: 7, monthlyCap: 175 }, 24, 1).usd).toBe(168);
  });

  it("좌석 하나만 있으면 되는 요금제는 인원을 곱하지 않는다", () => {
    expect(cost({ monthly: 20, seatRule: "one" }, 9, 6)).toMatchObject({ usd: 120, seats: 1 });
  });
});
