import { describe, expect, it, vi } from "vitest";
import { createGenRankClient, type GenRankClientOptions } from "@/lib/genrank/client";
import { readGenRankConfig } from "@/lib/genrank/config";
import { GenRankError, redactSecrets } from "@/lib/genrank/errors";

// 아래 응답은 테스트용으로 만든 값이며 실제 GenRank 측정 결과가 아니다.
const KEY = "grk_unit_test_key";
const meta = {
  language: "ko",
  methodology_version: "0.0",
  week_start: null,
  measured_at: null,
  generated_at: "2000-01-01T00:00:00Z",
};
const runsBody = { meta, runs: [] };
const overviewBody = {
  meta,
  entity: {
    id: "new-id", slug: "s", name: "n", type: null, aliases: [], website: null,
    categories: [], score_summary: null, description: null,
  },
  categories: [], questions: [], co_mentions: [], runs: [], partial: [],
};

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });
const apiError = (status: number, code: string, headers?: Record<string, string>) =>
  json({ error: `failed with Bearer ${KEY}`, code }, status, headers);

function setup(replies: Array<Response | Error>, options: GenRankClientOptions = {}) {
  const fetchMock = vi.fn<typeof fetch>(async () => {
    const reply = replies.shift();
    if (!reply) throw new Error("예상보다 많이 호출됨");
    if (reply instanceof Error) throw reply;
    return reply;
  });
  const sleep = vi.fn(async () => {});
  const log = vi.fn();
  const client = createGenRankClient({
    config: { apiKey: KEY, baseUrl: "https://www.genrank.com/api/v2", language: "ko" },
    fetch: fetchMock,
    sleep,
    log,
    ...options,
  });
  const calledUrl = (i = 0) => fetchMock.mock.calls[i]![0] as URL;
  return { client, fetchMock, sleep, log, calledUrl };
}

const failure = (promise: Promise<unknown>) =>
  promise.then(
    () => { throw new Error("실패해야 한다"); },
    (error: unknown) => error as GenRankError,
  );

describe("요청", () => {
  it("Bearer 인증과 기본 언어를 붙이고 키를 URL에 넣지 않는다", async () => {
    const { client, fetchMock, calledUrl } = setup([json(runsBody)]);
    await client.listRuns({ weeks: 2 });
    const headers = new Headers(fetchMock.mock.calls[0]![1]!.headers);
    expect(headers.get("authorization")).toBe(`Bearer ${KEY}`);
    expect(calledUrl().pathname).toBe("/api/v2/runs");
    expect(calledUrl().search).toBe("?language=ko&weeks=2");
    expect(calledUrl().href).not.toContain(KEY);
  });

  it("경로 값을 인코딩해 다른 엔드포인트로 벗어나지 않는다", async () => {
    const { client, calledUrl } = setup([apiError(404, "NOT_FOUND")]);
    await failure(client.getQuestionResults("../../runs?x=1"));
    expect(calledUrl().pathname).toBe("/api/v2/questions/..%2F..%2Fruns%3Fx%3D1/results");
  });

  it("한도와 오래된 응답 표시를 헤더에서 읽는다", async () => {
    const { client } = setup([
      json(runsBody, 200, {
        "x-quota-remaining": "7",
        "x-genrank-stale": "2026-01-01T00:00:00Z",
      }),
    ]);
    const result = await client.listRuns();
    expect(result.quota).toEqual({ dayRemaining: 7, monthRemaining: null, minuteRemaining: null });
    expect(result.staleAt).toBe("2026-01-01T00:00:00Z");
  });

  it("일괄 조회는 중복을 없애고 1~50개만 받는다", async () => {
    const { client, fetchMock, calledUrl } = setup([
      json({ meta, results: [], missing: ["a", "b"], unchanged: [] }),
    ]);
    await client.getBulkQuestionResults(["a", "b", "a"]);
    expect(calledUrl().searchParams.get("slugs")).toBe("a,b");
    const many = Array.from({ length: 51 }, (_, i) => `q${i}`);
    expect((await failure(client.getBulkQuestionResults(many))).kind).toBe("bad_request");
    expect((await failure(client.getBulkQuestionResults([]))).kind).toBe("bad_request");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("오류 분류", () => {
  it.each([
    [400, "VALIDATION_ERROR", "bad_request"],
    [401, "UNAUTHORIZED", "unauthorized"],
    [403, "FORBIDDEN", "forbidden"],
    [404, "WEEK_NOT_MEASURED", "not_found"],
    [410, "GONE", "gone"],
    [429, "QUOTA_EXCEEDED", "quota_exceeded"],
  ])("%i %s → %s, 재시도하지 않는다", async (status, code, kind) => {
    const { client, fetchMock } = setup([apiError(status, code, { "retry-after": "1" })]);
    const error = await failure(client.listRuns());
    expect(error).toBeInstanceOf(GenRankError);
    expect(error).toMatchObject({ kind, status, code });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("JSON이 아닌 5xx도 server로 분류한다", async () => {
    const { client } = setup([new Response("<html>", { status: 502 })], { maxRetries: 0 });
    expect(await failure(client.listRuns())).toMatchObject({ kind: "server", status: 502 });
  });

  it("스키마와 다른 응답과 깨진 JSON을 invalid_response로 분류한다", async () => {
    const wrong = setup([json({ meta, runs: "x" })]);
    expect((await failure(wrong.client.listRuns())).kind).toBe("invalid_response");
    const broken = setup([new Response("{", { status: 200 })]);
    expect((await failure(broken.client.listRuns())).kind).toBe("invalid_response");
  });
});

describe("재시도", () => {
  it("5xx는 두 번까지 재시도한다", async () => {
    const ok = setup([apiError(503, "UNAVAILABLE"), apiError(500, "INTERNAL_ERROR"), json(runsBody)]);
    await ok.client.listRuns();
    expect(ok.fetchMock).toHaveBeenCalledTimes(3);
    const bad = setup([1, 2, 3].map(() => apiError(503, "UNAVAILABLE")));
    expect((await failure(bad.client.listRuns())).kind).toBe("server");
    expect(bad.fetchMock).toHaveBeenCalledTimes(3);
  });

  it("분당 한도는 짧은 Retry-After일 때만 그만큼 기다려 재시도한다", async () => {
    const short = setup([apiError(429, "RATE_LIMITED", { "retry-after": "3" }), json(runsBody)]);
    await short.client.listRuns();
    expect(short.sleep).toHaveBeenCalledWith(3000);

    const long = setup([apiError(429, "RATE_LIMITED", { "retry-after": "40" })]);
    const error = await failure(long.client.listRuns());
    expect(error).toMatchObject({ kind: "rate_limited", retryAfterSeconds: 40 });
    expect(long.sleep).not.toHaveBeenCalled();
  });

  it("연결 실패의 원인 코드를 남긴다", async () => {
    const cause = Object.assign(new Error("dns"), { code: "ENOTFOUND" });
    const { client } = setup([new TypeError("fetch failed", { cause })], { maxRetries: 0 });
    expect(await failure(client.listRuns())).toMatchObject({ kind: "network", code: "ENOTFOUND" });
  });

  it("연결 실패는 재시도하고, 응답이 없으면 timeout으로 끝낸다", async () => {
    const flaky = setup([new TypeError("fetch failed"), json(runsBody)]);
    await flaky.client.listRuns();
    expect(flaky.fetchMock).toHaveBeenCalledTimes(2);

    const hanging: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init!.signal!.addEventListener("abort", () => reject(init!.signal!.reason));
      });
    const slow = setup([], { fetch: hanging, timeoutMs: 10, maxRetries: 0 });
    expect((await failure(slow.client.listRuns())).kind).toBe("timeout");
  });
});

describe("병합된 엔티티", () => {
  it("301이면 새 ID로 한 번만 다시 조회한다", async () => {
    const { client, calledUrl, fetchMock } = setup([
      json({ redirected_to: { id: "new-id", slug: "s" } }, 301, { location: "https://example.com" }),
      json(overviewBody),
    ]);
    const { data } = await client.getEntityOverview("old-id");
    expect(data.entity.id).toBe("new-id");
    expect(calledUrl(1).href).toBe(
      "https://www.genrank.com/api/v2/entities/new-id/overview?language=ko",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("보안", () => {
  it("오류와 로그에 키나 Authorization 값을 남기지 않는다", async () => {
    const { client, log } = setup([apiError(401, "UNAUTHORIZED")]);
    const error = await failure(client.listRuns());
    const everything = [error.message, error.stack, JSON.stringify(error), JSON.stringify(log.mock.calls)].join();
    expect(everything).not.toContain(KEY);
    expect(everything).not.toMatch(/Bearer grk/);
    expect(redactSecrets(`Authorization: Bearer ${KEY}`)).toBe("Authorization: Bearer [REDACTED]");
  });

  it("키가 없거나 공식 주소가 아니면 값을 드러내지 않고 거부한다", () => {
    expect(() => readGenRankConfig({})).toThrow("GENRANK_API_KEY");
    for (const base of ["https://evil.example/api/v2", "http://www.genrank.com/api/v2"]) {
      const read = () => readGenRankConfig({ GENRANK_API_KEY: KEY, GENRANK_BASE_URL: base });
      expect(read).toThrow("GENRANK_BASE_URL");
      expect(read).not.toThrow(KEY);
    }
  });

  it("빈 선택 변수에는 기본값을 쓴다", () => {
    expect(
      readGenRankConfig({ GENRANK_API_KEY: KEY, GENRANK_BASE_URL: "", GENRANK_LANGUAGE: "" }),
    ).toEqual({ apiKey: KEY, baseUrl: "https://www.genrank.com/api/v2", language: "ko" });
  });
});
