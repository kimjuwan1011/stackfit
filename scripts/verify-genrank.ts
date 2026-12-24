// 실제 GenRank API로 클라이언트를 검증한다. 실행: npm run verify:genrank
// 일일 한도를 9회 쓴다(일괄 조회는 질문 수만큼 계산된다).
import { createGenRankClient } from "../src/lib/genrank/client.ts";
import { GenRankError } from "../src/lib/genrank/errors.ts";

const client = createGenRankClient();
let failed = 0;

async function check(name: string, run: () => Promise<string>) {
  try {
    console.log(`성공  ${name} — ${await run()}`);
  } catch (error) {
    failed++;
    const detail =
      error instanceof GenRankError
        ? `${error.kind} ${error.status ?? ""} ${error.message}`
        : "알 수 없는 오류";
    console.log(`실패  ${name} — ${detail}`);
  }
}

const SLUG = "project-management-tools-small-teams-ko";

await check("GET /runs", async () => {
  const { data } = await client.listRuns({ weeks: 1 });
  return `${data.runs[0]?.week_start} ${data.runs[0]?.status}`;
});
await check("GET /categories", async () => {
  const { data } = await client.listCategories();
  return `카테고리 ${data.total}개`;
});
await check("GET /categories/{key}/questions", async () => {
  const { data } = await client.listCategoryQuestions("software-productivity-projects");
  return `질문 ${data.total}개`;
});
await check("GET /questions/{slug}/results", async () => {
  const { data } = await client.getQuestionResults(SLUG);
  return `"${data.question.text}" 답변 ${data.responses.length}개, ${data.week_start}`;
});
await check("GET /questions/results", async () => {
  const { data } = await client.getBulkQuestionResults([SLUG, "ux-design-tools-prototyping-ko"]);
  return `결과 ${data.results.length}개, 없는 질문 ${data.missing.length}개`;
});
await check("GET /entities/search", async () => {
  const { data } = await client.searchEntities({ q: "notion", limit: 3 });
  return data.entities.map((entity) => entity.name).join(", ");
});
await check("GET /entities/{id}/overview", async () => {
  const { data, quota } = await client.getEntityOverview("notion-2");
  return `${data.entity.name}, 빠진 부분 ${data.partial.length}개, 오늘 남은 한도 ${quota.dayRemaining}`;
});
await check("404 분류", async () => {
  try {
    await client.getQuestionResults("stackfit-no-such-question");
  } catch (error) {
    if (error instanceof GenRankError && error.kind === "not_found") return error.code ?? "";
    throw error;
  }
  throw new Error("404가 와야 한다");
});

process.exitCode = failed ? 1 : 0;
