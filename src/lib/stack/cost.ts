import type { Conditions } from "./conditions";
import type { Plan } from "./schema";

export type PlanCost = {
  /** 프로젝트 기간 전체 비용(USD) */
  usd: number;
  cycle: "free" | "monthly" | "annual";
  seats: number;
  /** 연 결제라서 프로젝트보다 길게 내야 하는 개월 수 */
  extraMonths: number;
  /** 월 결제 가격을 확인하지 못해 연 결제로만 계산했는지 */
  monthlyPriceUnknown: boolean;
};

const round = (value: number) => Math.round(value * 100) / 100;

/** 선택할 수 있는 결제 주기 중 프로젝트 기간의 총액이 가장 적은 쪽으로 계산한다. */
export function planCost(plan: Plan, conditions: Pick<Conditions, "team" | "months">): PlanCost {
  const { price } = plan;
  if (!price) {
    return { usd: 0, cycle: "free", seats: 0, extraMonths: 0, monthlyPriceUnknown: false };
  }

  const seats =
    price.unit === "workspace" || price.seatRule === "one"
      ? 1
      : (price.seatSizes?.find((size) => size >= conditions.team) ?? Math.max(conditions.team, price.minSeats));
  const perMonth = (unitPrice: number) =>
    price.monthlyCap === null
      ? unitPrice * seats
      : Math.min(unitPrice * seats, price.monthlyCap);

  const options: PlanCost[] = [];
  const monthlyPriceUnknown = price.monthly === null && !price.annualOnly;
  if (price.monthly !== null) {
    options.push({
      usd: round(perMonth(price.monthly) * conditions.months),
      cycle: "monthly",
      seats,
      extraMonths: 0,
      monthlyPriceUnknown,
    });
  }
  if (price.annualPerMonth !== null) {
    const billedMonths = Math.ceil(conditions.months / 12) * 12;
    options.push({
      usd: round(perMonth(price.annualPerMonth) * billedMonths),
      cycle: "annual",
      seats,
      extraMonths: billedMonths - conditions.months,
      monthlyPriceUnknown,
    });
  }
  return options.reduce((best, option) => (option.usd < best.usd ? option : best));
}

export const toKrw = (usd: number, usdToKrw: number) => Math.round(usd * usdToKrw);
