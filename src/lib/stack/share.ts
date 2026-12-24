import {
  conditionsSchema,
  EMPTY_SELECTION,
  selectionSchema,
  type Conditions,
  type Selection,
} from "./conditions";
import type { Tool } from "./schema";

/** 주소 형식이 바뀌면 올린다. 옛 주소는 오류 화면으로 보낸다. */
export const SHARE_VERSION = "1";
const MAX_LENGTH = 1_000;

export type SharedState = { conditions: Conditions; selection: Selection };
export type ParseResult =
  | { ok: true; state: SharedState }
  | { ok: false; reason: "empty" | "too_long" | "version" | "invalid" };

export function toSearch({ conditions, selection }: SharedState): string {
  const params = new URLSearchParams({
    v: SHARE_VERSION,
    type: conditions.type,
    team: String(conditions.team),
    budget: String(conditions.budget),
    months: String(conditions.months),
    fn: conditions.capabilities.join("."),
    biz: conditions.commercial ? "1" : "0",
    pub: conditions.publicRepo ? "1" : "0",
    free: conditions.preferFree ? "1" : "0",
  });
  if (selection.strategy !== EMPTY_SELECTION.strategy) params.set("s", selection.strategy);
  const pins = Object.entries(selection.pins);
  if (pins.length) params.set("pin", pins.map(([id, tool]) => `${id}_${tool}`).join("."));
  if (selection.excluded.length) params.set("x", selection.excluded.join("."));
  return params.toString();
}

const integer = (value: string | null) =>
  value !== null && /^\d{1,9}$/.test(value) ? Number(value) : Number.NaN;
const flag = (value: string | null) => (value === "1" ? true : value === "0" ? false : undefined);
const list = (value: string | null) => (value ? value.split(".") : []);

/** 주소에서 온 값은 믿지 않는다. 형식, 범위, 도구 이름을 모두 확인한 것만 쓴다. */
export function parseSearch(search: string, tools: Tool[]): ParseResult {
  if (search.length > MAX_LENGTH) return { ok: false, reason: "too_long" };
  const params = new URLSearchParams(search);
  if (!params.has("v")) return { ok: false, reason: "empty" };
  if (params.get("v") !== SHARE_VERSION) return { ok: false, reason: "version" };

  const conditions = conditionsSchema.safeParse({
    type: params.get("type"),
    team: integer(params.get("team")),
    budget: integer(params.get("budget")),
    months: integer(params.get("months")),
    capabilities: [...new Set(list(params.get("fn")))],
    commercial: flag(params.get("biz")),
    publicRepo: flag(params.get("pub")),
    preferFree: flag(params.get("free")),
  });
  const selection = selectionSchema.safeParse({
    strategy: params.get("s") ?? EMPTY_SELECTION.strategy,
    pins: Object.fromEntries(
      list(params.get("pin")).map((entry) => {
        const cut = entry.indexOf("_");
        return [entry.slice(0, cut), entry.slice(cut + 1)];
      }),
    ),
    excluded: [...new Set(list(params.get("x")))],
  });
  if (!conditions.success || !selection.success) return { ok: false, reason: "invalid" };

  const { pins, excluded } = selection.data;
  const pinsAreValid = Object.entries(pins).every(
    ([id, slug]) =>
      conditions.data.capabilities.some((c) => c === id) &&
      tools.some(
        (t) => t.slug === slug && t.plans.some((p) => p.grants.some((g) => g.capability === id)),
      ),
  );
  const known = excluded.every((slug) => tools.some((t) => t.slug === slug));
  if (!pinsAreValid || !known) return { ok: false, reason: "invalid" };

  return { ok: true, state: { conditions: conditions.data, selection: selection.data } };
}
