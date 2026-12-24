import { won } from "./format";
import { PRESETS, type Conditions } from "./stack/conditions";
import type { Stack } from "./stack/optimize";

export const describe = (c: Conditions) => `${PRESETS[c.type].name}, ${c.team}명, ${c.months}개월, 예산 ${won(c.budget)}`;

export const isComplete = (stack: Stack, conditions: Conditions) =>
  stack.covered === conditions.capabilities.length && stack.withinBudget;

/** 결과 화면의 제목이자, 메신저에 뜨는 공유 카드의 제목 */
export function headline(stack: Stack, conditions: Conditions) {
  const total = conditions.capabilities.length;
  if (isComplete(stack, conditions)) return `${total}개 기능을 ${won(stack.totalKrw)}으로 채웠어요`;
  if (stack.withinBudget) return `${total}개 중 ${stack.covered}개 기능만 채울 수 있어요`;
  return `예산보다 ${won(stack.totalKrw - conditions.budget)} 더 들어요`;
}
