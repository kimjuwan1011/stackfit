import { z } from "zod";

// 공식 문서(https://www.genrank.com/api/v2/docs.md, v2.13.1)와 2026-12-24 실제 응답을
// 대조해 작성했다. STACKFIT이 쓰는 필드만 선언하며, 선언하지 않은 필드는 파싱 때 버려진다.
// 문서에 string으로 적혀 있어도 실제로 null이 오는 필드는 nullable로 둔다.

const metaSchema = z.object({
  language: z.string(),
  methodology_version: z.string().nullable(),
  week_start: z.string().nullable(),
  measured_at: z.string().nullable(),
  generated_at: z.string(),
});

const entityRefSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
});

const categoryRefSchema = z.object({
  key: z.string(),
  name_ko: z.string(),
  name_en: z.string(),
  level: z.number(),
});

const modelCellSchema = z.object({
  model_id: z.string(),
  trials: z.number(),
  mentions: z.number(),
  mean_rank: z.number().nullable(),
});

const runSchema = z.object({
  id: z.string(),
  week_start: z.string(),
  scope: z.enum(["national", "regional"]),
  status: z.enum(["running", "completed", "failed"]),
  questions_total: z.number(),
  questions_completed: z.number(),
  started_at: z.string().nullable(),
  completed_at: z.string().nullable(),
});

export const categoriesResponseSchema = z.object({
  meta: metaSchema,
  total: z.number(),
  categories: z.array(
    categoryRefSchema.extend({
      parent_key: z.string().nullable(),
      questions: z.number(),
      brands: z.number(),
      leaders: z.array(entityRefSchema.extend({ score: z.number() })),
    }),
  ),
});

export const categoryQuestionsResponseSchema = z.object({
  meta: metaSchema,
  category: categoryRefSchema,
  total: z.number(),
  questions: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      text: z.string(),
      intent: z.string().nullable(),
      status: z.enum(["active", "retired"]),
      replaced_by: z.string().nullable(),
      first_measured_week: z.string().nullable(),
      weeks_measured: z.number(),
    }),
  ),
});

const questionResultSchema = z.object({
  question: z.object({
    id: z.string(),
    slug: z.string(),
    text: z.string(),
    status: z.enum(["active", "retired"]),
    replaced_by: z.string().nullable(),
    categories: z.array(z.string()),
  }),
  week_start: z.string(),
  methodology_version: z.string(),
  models: z.array(
    z.object({
      model_id: z.string(),
      name: z.string(),
      provider: z.string(),
      weight: z.number(),
      collection: z.enum(["api", "serp"]),
    }),
  ),
  responses: z.array(
    z.object({
      model_id: z.string(),
      measured_at: z.string().nullable(),
      week_start: z.string(),
      status: z.enum(["ok", "empty", "failed"]),
      response_text: z.string().nullable(),
      entities: z.array(entityRefSchema.extend({ rank: z.number().nullable() })),
      citations: z.array(
        z.object({
          url: z.string(),
          domain: z.string(),
          title: z.string().nullable(),
          type: z.string().nullable(),
        }),
      ),
    }),
  ),
  cells_4w: z.object({
    from_week: z.string(),
    to_week: z.string(),
    cells: z.array(modelCellSchema.extend({ entity_id: z.string() })),
  }),
  entities: z.array(entityRefSchema),
});

export const questionResultsResponseSchema = questionResultSchema.extend({
  meta: metaSchema,
});

export const bulkResultsResponseSchema = z.object({
  meta: metaSchema,
  results: z.array(questionResultSchema),
  missing: z.array(z.string()),
  unchanged: z.array(z.string()),
});

const scoreSummarySchema = z.object({
  inclusion_rate_4w: z.number().nullable(),
  trials_4w: z.number(),
  mentions_4w: z.number(),
  questions: z.number(),
});

const entityBaseSchema = entityRefSchema.extend({
  type: z.string().nullable(),
  aliases: z.array(z.string()),
  website: z.string().nullable(),
  categories: z.array(categoryRefSchema),
  score_summary: scoreSummarySchema.nullable(),
});

export const entitySearchResponseSchema = z.object({
  meta: metaSchema,
  entities: z.array(
    entityBaseSchema.extend({
      match: z.object({ kind: z.string(), score: z.number() }).nullable(),
    }),
  ),
});

export const entityOverviewResponseSchema = z.object({
  meta: metaSchema,
  entity: entityBaseSchema.extend({ description: z.string().nullable() }),
  categories: z.array(
    categoryRefSchema.extend({
      rank: z.number(),
      total: z.number(),
      score: z.number(),
      mentions_4w: z.number(),
      questions: z.number(),
    }),
  ),
  questions: z.array(
    z.object({
      slug: z.string(),
      text: z.string(),
      status: z.enum(["active", "retired"]),
      from_week: z.string(),
      to_week: z.string(),
      inclusion_rate_4w: z.number().nullable(),
      mean_rank: z.number().nullable(),
      models: z.array(modelCellSchema),
    }),
  ),
  co_mentions: z.array(
    entityRefSchema.extend({
      answers: z.number(),
      questions: z.number(),
      surfaces: z.number(),
    }),
  ),
  runs: z.array(runSchema),
  /** 이번에 읽지 못해 비어 있는 부분의 이름 */
  partial: z.array(z.string()),
});

export const runsResponseSchema = z.object({
  meta: metaSchema,
  runs: z.array(runSchema),
});

export type CategoriesResponse = z.infer<typeof categoriesResponseSchema>;
export type CategoryQuestionsResponse = z.infer<typeof categoryQuestionsResponseSchema>;
export type QuestionResultsResponse = z.infer<typeof questionResultsResponseSchema>;
export type BulkResultsResponse = z.infer<typeof bulkResultsResponseSchema>;
export type EntitySearchResponse = z.infer<typeof entitySearchResponseSchema>;
export type EntityOverviewResponse = z.infer<typeof entityOverviewResponseSchema>;
export type RunsResponse = z.infer<typeof runsResponseSchema>;
