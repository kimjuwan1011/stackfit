import { z } from "zod";
import { CAPABILITY_IDS } from "./capability-ids.ts";

export type { CapabilityId } from "./capability-ids.ts";

export const capabilityIdSchema = z.enum(CAPABILITY_IDS);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const slug = z.string().regex(/^[a-z0-9-]+$/);

export const capabilitySchema = z.object({
  id: capabilityIdSchema,
  name: z.string().min(1),
  short: z.string().min(1),
  /** 이 기능의 AI 추천을 물은 GenRank 질문. 비어 있으면 근거 데이터가 없다는 뜻이다. */
  questions: z.array(slug),
});
export type Capability = z.infer<typeof capabilitySchema>;

const sourceSchema = z.object({
  id: z.string(),
  url: z.url({ protocol: /^https$/ }),
  title: z.string().min(1),
  checkedAt: isoDate,
  /**
   * page: 자동으로 공식 페이지 원문을 열어 확인함.
   * manual: 자동 접근이 막혀 사람이 공식 페이지를 열어 표를 옮김.
   * search_index: 원문을 열지 못해 검색 결과로만 봄.
   */
  method: z.enum(["page", "manual", "search_index"]),
});
export type Source = z.infer<typeof sourceSchema>;

const priceSchema = z
  .object({
    unit: z.enum(["seat", "workspace"]),
    currency: z.literal("USD"),
    /** 월 결제 가격. 확인하지 못했거나 팔지 않으면 null이다. 0으로 대신하지 않는다. */
    monthly: z.number().positive().nullable(),
    /** 연 결제할 때의 월 환산 가격 */
    annualPerMonth: z.number().positive().nullable(),
    annualOnly: z.boolean(),
    seatRule: z.enum(["members", "one"]),
    minSeats: z.number().int().positive(),
    /** 정해진 묶음으로만 좌석을 팔 때, 살 수 있는 좌석 수를 작은 것부터 적는다. */
    seatSizes: z.array(z.number().int().positive()).optional(),
    monthlyCap: z.number().positive().nullable(),
  })
  .refine((p) => p.monthly !== null || p.annualPerMonth !== null, "가격이 하나는 있어야 한다");
export type Price = z.infer<typeof priceSchema>;

const grantSchema = z.object({
  capability: capabilityIdSchema,
  maxMembers: z.number().int().positive().optional(),
  publicOnly: z.boolean().optional(),
  nonCommercialOnly: z.boolean().optional(),
  /** 코드 저장소 안에 있는 기능. 저장소가 필요 없는 팀에는 어울리는지 확인하라고 알린다. */
  insideRepo: z.boolean().optional(),
  note: z.string().optional(),
});
export type Grant = z.infer<typeof grantSchema>;

const memberRuleSchema = z.object({
  kind: z.enum(["unlimited", "max", "none_stated", "unknown"]),
  max: z.number().int().positive().nullable(),
  /** 상한은 안 적혀 있지만, 이 인원까지는 들어올 수 있다고 공식 자료로 확인한 값 */
  atLeast: z.number().int().positive().optional(),
  /** 한도를 넘었을 때 바로 불충족으로 볼지, 사용자가 확인할 문제로 볼지 */
  over: z.enum(["fail", "check"]).default("fail"),
  detail: z.string().optional(),
  /** 공개 저장소로 쓰면 인원 제한이 풀리는 경우 */
  unlimitedIfPublic: z.boolean().default(false),
});

const planSchema = z.object({
  id: slug,
  name: z.string().min(1),
  /** null이면 무료 요금제다 */
  price: priceSchema.nullable(),
  members: memberRuleSchema,
  nonCommercialOnly: z.boolean(),
  /** 이 기간이 지난 대화는 볼 수 없다 */
  historyDays: z.number().int().positive().nullable(),
  grants: z.array(grantSchema).min(1),
  usageCaps: z.array(
    z.object({
      text: z.string(),
      total: z.number().nullable(),
      unit: z.string().nullable(),
      per: z.enum(["total", "month", "lifetime"]).nullable(),
      /** 팀으로 쓰면 금방 닿을 수 있어 사용자가 직접 따져 봐야 하는 한도 */
      review: z.enum(["team", "always"]).optional(),
    }),
  ),
  notes: z.array(z.string()),
  sources: z.array(z.string()).min(1),
});
export type Plan = z.infer<typeof planSchema>;

export const toolSchema = z
  .object({
    slug,
    name: z.string().min(1),
    nameKo: z.string().min(1),
    summary: z.string().min(1),
    website: z.url({ protocol: /^https$/ }),
    genrank: z.array(z.object({ id: z.uuid(), slug: z.string().min(1), name: z.string().min(1) })),
    sources: z.array(sourceSchema).min(1),
    plans: z.array(planSchema).min(1),
  })
  .refine(
    (t) => t.plans.every((p) => p.sources.every((id) => t.sources.some((s) => s.id === id))),
    "요금제가 없는 출처를 가리킨다",
  );
export type Tool = z.infer<typeof toolSchema>;

export const VERDICTS = ["match", "mismatch", "outdated", "unverified", "not_mentioned"] as const;
export type Verdict = (typeof VERDICTS)[number];

const findingSchema = z
  .object({
    modelId: z.string(),
    measuredAt: z.string(),
    verdict: z.enum(VERDICTS),
    /** AI 답변에서 그대로 옮긴 문장 */
    quote: z.string().max(200).nullable(),
    claim: z.string().nullable(),
    explanation: z.string().nullable(),
  })
  .refine((f) => (f.verdict === "not_mentioned") === (f.quote === null), "판정에는 인용문이 필요하다");
export type Finding = z.infer<typeof findingSchema>;

export const auditSchema = z
  .object({
    id: slug,
    tool: slug,
    questionSlug: slug,
    weekStart: isoDate,
    field: z.enum(["members", "price", "feature", "storage", "usage"]),
    label: z.string().min(1),
    planScope: z.string().min(1),
    officialFact: z.string().min(1),
    officialSource: z.string(),
    /** 예전 공식 조건과 그 근거. 원문을 연 공식 페이지만 넣는다. */
    past: z
      .object({
        fact: z.string().min(1),
        sources: z.array(sourceSchema.pick({ url: true, title: true, checkedAt: true })).min(1),
      })
      .optional(),
    checkedAt: isoDate,
    findings: z.array(findingSchema).min(1),
  })
  .refine((a) => a.past !== undefined || a.findings.every((f) => f.verdict !== "outdated"), "과거 정책에는 예전 공식 자료가 필요하다");
export type Audit = z.infer<typeof auditSchema>;

export const snapshotSchema = z.object({
  weekStart: isoDate,
  methodologyVersion: z.string(),
  fetchedAt: z.string(),
  models: z.array(z.object({ id: z.string(), name: z.string(), provider: z.string() })).min(1),
  questions: z.array(
    z.object({
      slug,
      text: z.string(),
      category: z.string(),
      measuredFrom: z.string(),
      measuredTo: z.string(),
      /** 답변을 받은 AI */
      answered: z.array(z.string()),
      /** 도구 slug → 그 도구를 언급한 AI와 답변 안에서 나온 순서 */
      mentions: z.record(z.string(), z.array(z.object({ modelId: z.string(), order: z.number().nullable() }))),
    }),
  ),
});
export type Snapshot = z.infer<typeof snapshotSchema>;

export const exchangeSchema = z.object({
  usdToKrw: z.number().positive(),
  date: isoDate,
  basis: z.string(),
  source: z.object({ title: z.string(), url: z.url() }),
  checkedAt: isoDate,
});
export type Exchange = z.infer<typeof exchangeSchema>;
