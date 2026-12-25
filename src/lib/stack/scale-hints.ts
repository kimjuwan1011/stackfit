import { DAYS_PER_MONTH, type Conditions } from "./conditions";
import type { CapabilityId, Tool } from "./schema";

type FreeLimit = {
  name: string;
  capabilities: CapabilityId[];
  /** 넘으면 못 쓰는 인원. 넘어도 확인하면 되는 한도는 넣지 않는다. */
  maxMembers: number | null;
  unlimitedIfPublic: boolean;
  historyDays: number | null;
};

/** 조건을 고르는 화면에 도구 자료를 통째로 보내지 않으려고 무료 요금제의 한도만 추린다. */
export const freeLimits = (tools: Tool[]): FreeLimit[] =>
  tools.flatMap((tool) =>
    tool.plans
      .filter((p) => !p.price)
      .map((p) => ({
        name: tool.name,
        capabilities: p.grants.map((g) => g.capability),
        maxMembers: p.members.kind === "max" && p.members.over === "fail" ? p.members.max : null,
        unlimitedIfPublic: p.members.unlimitedIfPublic,
        historyDays: p.historyDays,
      })),
  );

type Needs = Pick<Conditions, "team" | "months" | "capabilities" | "publicRepo">;

export function teamHint(limits: FreeLimit[], { team, capabilities, publicRepo }: Needs): string {
  const capped = limits.flatMap((l) =>
    l.maxMembers !== null && !(l.unlimitedIfPublic && publicRepo) && l.capabilities.some((c) => capabilities.includes(c))
      ? [{ name: l.name, max: l.maxMembers }]
      : [],
  );
  const names = (list: typeof capped) =>
    list.length > 4
      ? `${list.slice(0, 3).map((l) => l.name).join(", ")} 등 무료 요금제 ${list.length}개`
      : `${list.map((l) => l.name).join(", ")} 무료`;

  const over = capped.filter((l) => team > l.max);
  if (over.length === 1) return `${team}명이면 ${over[0].name} 무료(${over[0].max}명까지)는 못 써요.`;
  if (over.length > 1) return `${team}명이면 ${names(over)}는 인원이 넘어서 못 써요.`;
  if (capped.length === 0) return "사람마다 돈을 내는 요금제는 인원만큼 비용이 늘어요.";
  const next = Math.min(...capped.map((l) => l.max));
  return `${next + 1}명부터는 ${names(capped.filter((l) => l.max === next))}를 못 써요.`;
}

export function monthsHint(limits: FreeLimit[], { months, capabilities }: Needs): string {
  const chat = capabilities.includes("chat") ? limits.find((l) => l.historyDays !== null) : undefined;
  if (!chat?.historyDays) return "이 기간 전체에 드는 돈으로 계산해요.";
  return months * DAYS_PER_MONTH > chat.historyDays
    ? `${chat.name} 무료는 ${chat.historyDays}일 지난 대화를 볼 수 없어요.`
    : `${chat.name} 무료(${chat.historyDays}일까지)로도 대화를 모두 볼 수 있어요.`;
}
