import "server-only";
import { z } from "zod";
import { readGenRankConfig, type GenRankConfig } from "./config.ts";
import { GenRankError, kindFromStatus, redactSecrets } from "./errors.ts";
import {
  bulkResultsResponseSchema,
  categoriesResponseSchema,
  categoryQuestionsResponseSchema,
  entityOverviewResponseSchema,
  entitySearchResponseSchema,
  questionResultsResponseSchema,
  runsResponseSchema,
} from "./schemas.ts";

export const MAX_BULK_SLUGS = 50;

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_MAX_RETRIES = 2;
// 화면 렌더링 중에 분 단위로 기다릴 수는 없다. 이보다 오래 기다리라면 바로 오류를 낸다.
const DEFAULT_MAX_RETRY_WAIT_MS = 5_000;

export type GenRankQuota = {
  dayRemaining: number | null;
  monthRemaining: number | null;
  minuteRemaining: number | null;
};

/** 직렬화 가능한 값만 담아 `use cache` 함수가 그대로 반환할 수 있게 한다. */
export type GenRankResult<T> = {
  data: T;
  /** GenRank가 저장해 둔 이전 답을 보냈다면 그 답이 계산된 시각, 아니면 null */
  staleAt: string | null;
  quota: GenRankQuota;
};

export type GenRankLogEntry = {
  path: string;
  kind: string;
  status?: number;
  code?: string;
  attempt: number;
  willRetry: boolean;
};

export type GenRankClientOptions = {
  config?: GenRankConfig;
  fetch?: typeof fetch;
  timeoutMs?: number;
  maxRetries?: number;
  maxRetryWaitMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (entry: GenRankLogEntry) => void;
};

type Query = Record<string, string | number | undefined>;

const errorBodySchema = z.object({
  error: z.string().optional(),
  code: z.string().optional(),
  retry_after_seconds: z.number().optional(),
  redirected_to: z.object({ id: z.string() }).optional(),
});

const RETRYABLE = new Set(["server", "timeout", "network", "rate_limited"]);

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const defaultLog = (entry: GenRankLogEntry) =>
  console.warn("[genrank]", JSON.stringify(entry));

function headerNumber(headers: Headers, name: string): number | null {
  const raw = headers.get(name);
  if (raw === null || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** fetch 실패의 원인 코드(ENOTFOUND, ECONNRESET 등) */
function networkErrorCode(error: unknown): string | undefined {
  const inner = error instanceof Error ? error.cause : undefined;
  const code = inner instanceof Error && "code" in inner ? inner.code : undefined;
  return typeof code === "string" ? code : undefined;
}

async function errorFromResponse(response: Response, path: string) {
  const text = await response.text().catch(() => "");
  let body: z.infer<typeof errorBodySchema> = {};
  try {
    body = errorBodySchema.parse(JSON.parse(text));
  } catch {
    // 오류 본문이 JSON이 아니면 상태 코드만으로 분류한다.
  }
  return new GenRankError({
    kind: kindFromStatus(response.status, body.code),
    message: body.error ?? `GenRank API가 HTTP ${response.status}로 응답했습니다.`,
    status: response.status,
    code: body.code,
    path,
    retryAfterSeconds:
      headerNumber(response.headers, "retry-after") ?? body.retry_after_seconds,
    movedToId: body.redirected_to?.id,
  });
}

export function createGenRankClient(options: GenRankClientOptions = {}) {
  const config = options.config ?? readGenRankConfig();
  const fetchImpl = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const maxRetryWaitMs = options.maxRetryWaitMs ?? DEFAULT_MAX_RETRY_WAIT_MS;
  const sleep = options.sleep ?? defaultSleep;
  const log = options.log ?? defaultLog;

  async function requestOnce<S extends z.ZodType>(
    path: string,
    url: URL,
    schema: S,
  ): Promise<GenRankResult<z.infer<S>>> {
    let response: Response;
    let body: unknown;
    try {
      response = await fetchImpl(url, {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          Accept: "application/json",
        },
        // 병합된 엔티티의 301을 직접 처리하고, 키가 실린 요청이 다른 곳으로 따라가지 않게 한다.
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw await errorFromResponse(response, path);
      body = await response.json();
    } catch (cause) {
      if (cause instanceof GenRankError) throw cause;
      const name = cause instanceof Error ? cause.name : "";
      if (name === "TimeoutError" || name === "AbortError") {
        throw new GenRankError({
          kind: "timeout",
          message: `GenRank API가 ${timeoutMs}ms 안에 응답하지 않았습니다.`,
          path,
        });
      }
      if (cause instanceof SyntaxError) {
        throw new GenRankError({
          kind: "invalid_response",
          message: "GenRank API 응답이 올바른 JSON이 아닙니다.",
          path,
        });
      }
      // 원본 오류에는 요청 정보가 섞일 수 있어 통째로 넘기지 않고 원인 코드만 남긴다.
      throw new GenRankError({
        kind: "network",
        message: "GenRank API에 연결하지 못했습니다.",
        code: networkErrorCode(cause),
        path,
      });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const fields = parsed.error.issues.slice(0, 5).map((i) => i.path.join("."));
      throw new GenRankError({
        kind: "invalid_response",
        message: `GenRank API 응답 구조가 예상과 다릅니다: ${fields.join(", ")}`,
        status: response.status,
        path,
      });
    }

    return {
      data: parsed.data,
      staleAt: response.headers.get("x-genrank-stale"),
      quota: {
        dayRemaining: headerNumber(response.headers, "x-quota-remaining"),
        monthRemaining: headerNumber(response.headers, "x-quota-month-remaining"),
        minuteRemaining: headerNumber(response.headers, "x-ratelimit-remaining"),
      },
    };
  }

  /** 재시도할 오류면 기다릴 시간(ms), 아니면 null */
  function retryDelay(error: GenRankError, attempt: number): number | null {
    if (!RETRYABLE.has(error.kind) || attempt >= maxRetries) return null;
    const backoff = 500 * 2 ** attempt + Math.random() * 250;
    if (error.retryAfterSeconds === undefined) {
      // 한도 초과인데 대기 시간을 모르면 재시도하지 않는다. 거절된 요청도 분당 한도에 계산된다.
      return error.kind === "rate_limited" ? null : backoff;
    }
    const wait = Math.max(error.retryAfterSeconds * 1000, backoff);
    return wait <= maxRetryWaitMs ? wait : null;
  }

  async function get<S extends z.ZodType>(path: string, schema: S, query: Query = {}) {
    const url = new URL(`${config.baseUrl}${path}`);
    url.searchParams.set("language", config.language);
    for (const [name, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(name, String(value));
    }

    for (let attempt = 0; ; attempt++) {
      try {
        return await requestOnce(path, url, schema);
      } catch (error) {
        if (!(error instanceof GenRankError)) throw error;
        const delay = retryDelay(error, attempt);
        log({
          path: redactSecrets(path),
          kind: error.kind,
          status: error.status,
          code: error.code,
          attempt: attempt + 1,
          willRetry: delay !== null,
        });
        if (delay === null) throw error;
        await sleep(delay);
      }
    }
  }

  const segment = encodeURIComponent;

  return {
    /** GET /categories */
    listCategories: (query: { q?: string; limit?: number; offset?: number } = {}) =>
      get("/categories", categoriesResponseSchema, query),

    /** GET /categories/{key}/questions */
    listCategoryQuestions: (
      key: string,
      query: { limit?: number; offset?: number } = {},
    ) =>
      get(`/categories/${segment(key)}/questions`, categoryQuestionsResponseSchema, query),

    /** GET /questions/{slug}/results */
    getQuestionResults: (slug: string, query: { week?: string } = {}) =>
      get(`/questions/${segment(slug)}/results`, questionResultsResponseSchema, query),

    /** GET /questions/results — 반환된 질문 수만큼 일·월 한도가 줄어든다. */
    async getBulkQuestionResults(slugs: string[], query: { updatedSince?: string } = {}) {
      const unique = [...new Set(slugs)];
      if (unique.length === 0 || unique.length > MAX_BULK_SLUGS) {
        throw new GenRankError({
          kind: "bad_request",
          message: `질문은 한 번에 1~${MAX_BULK_SLUGS}개까지 조회할 수 있습니다.`,
          path: "/questions/results",
        });
      }
      return get("/questions/results", bulkResultsResponseSchema, {
        slugs: unique.join(","),
        updated_since: query.updatedSince,
      });
    },

    /** GET /entities/search — q와 domain 중 하나는 필수 */
    searchEntities: (
      query: ({ q: string } | { domain: string }) & { limit?: number },
    ) => get("/entities/search", entitySearchResponseSchema, query),

    /** GET /entities/{id}/overview — 병합된 엔티티면 새 ID로 한 번 더 조회한다. */
    async getEntityOverview(idOrSlug: string) {
      const read = (id: string) =>
        get(`/entities/${segment(id)}/overview`, entityOverviewResponseSchema);
      try {
        return await read(idOrSlug);
      } catch (error) {
        if (error instanceof GenRankError && error.kind === "moved" && error.movedToId) {
          return read(error.movedToId);
        }
        throw error;
      }
    },

    /** GET /runs */
    listRuns: (query: { weeks?: number } = {}) =>
      get("/runs", runsResponseSchema, query),
  };
}

export type GenRankClient = ReturnType<typeof createGenRankClient>;
