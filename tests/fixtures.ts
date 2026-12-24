import type { Conditions, Selection } from "@/lib/stack/conditions";
import type { EvidenceTable } from "@/lib/stack/evidence";
import type { Dataset } from "@/lib/stack/optimize";
import { CAPABILITY_IDS, type CapabilityId } from "@/lib/stack/capability-ids";
import type { Plan, Price, Tool } from "@/lib/stack/schema";

export const conditions = (over: Partial<Conditions> = {}): Conditions => ({
  type: "school",
  team: 4,
  budget: 0,
  months: 3,
  capabilities: ["project"],
  commercial: false,
  publicRepo: true,
  preferFree: false,
  ...over,
});

export const selection = (over: Partial<Selection> = {}): Selection => ({
  strategy: "cost",
  pins: {},
  excluded: [],
  ...over,
});

export const price = (over: Partial<Price> = {}): Price => ({
  unit: "seat",
  currency: "USD",
  monthly: 10,
  annualPerMonth: null,
  annualOnly: false,
  seatRule: "members",
  minSeats: 1,
  monthlyCap: null,
  ...over,
});

export const plan = (over: Partial<Plan> = {}, grants: CapabilityId[] = ["project"]): Plan => ({
  id: "free",
  name: "Free",
  price: null,
  members: { kind: "unlimited", max: null, over: "fail", unlimitedIfPublic: false },
  nonCommercialOnly: false,
  historyDays: null,
  grants: grants.map((capability) => ({ capability })),
  usageCaps: [],
  notes: [],
  sources: ["s"],
  ...over,
});

export const tool = (slug: string, plans: Plan[], method: "page" | "search_index" = "page"): Tool => ({
  slug,
  name: slug,
  nameKo: slug,
  summary: slug,
  website: "https://example.com",
  genrank: [],
  sources: [{ id: "s", url: "https://example.com", title: slug, checkedAt: "2026-12-24", method }],
  plans,
});

export const maxMembers = (max: number): Plan["members"] => ({
  kind: "max",
  max,
  over: "fail",
  unlimitedIfPublic: false,
});

/** mentions: { project: { a: 5 } }이면 답변 10개 중 5개가 a를 언급했다는 뜻이다. */
export const dataset = (
  tools: Tool[],
  mentions: Partial<Record<CapabilityId, Record<string, number>>> = {},
): Dataset => ({
  tools,
  usdToKrw: 1000,
  evidence: Object.fromEntries(
    CAPABILITY_IDS.map((id) => [
      id,
      {
        answers: mentions[id] ? 10 : 0,
        tools: Object.fromEntries(
          Object.entries(mentions[id] ?? {}).map(([slug, n]) => [
            slug,
            { mentions: n, answers: 10, models: [] },
          ]),
        ),
      },
    ]),
  ) as unknown as EvidenceTable,
});
