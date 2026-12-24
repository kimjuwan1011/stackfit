// GenRank 주간 스냅샷을 만들고, 검증 기록의 인용문이 실제 답변에 있는지 대조한다.
// 실행: npm run sync:genrank   (하루 한도를 질문 수 + 1회 쓴다)
// 답변 원문은 저장하지 않는다. 도구별 언급 여부와 순서만 남긴다.
import { readFileSync, writeFileSync } from "node:fs";
import { createGenRankClient } from "../src/lib/genrank/client.ts";
import { auditSchema, snapshotSchema, toolSchema } from "../src/lib/stack/schema.ts";

const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), "utf8"));

const tools = toolSchema.array().parse(read("tools"));
const audits = auditSchema.array().parse(read("audits"));
const slugs: string[] = read("questions");
const client = createGenRankClient({ timeoutMs: 30_000 });

const { data, quota } = await client.getBulkQuestionResults(slugs);
if (data.missing.length > 0) throw new Error(`사라진 질문: ${data.missing.join(", ")}`);

const weeks = [...new Set(data.results.map((r) => r.week_start))];
if (weeks.length !== 1) throw new Error(`측정 주가 섞여 있음: ${weeks.join(", ")}`);

const first = data.results[0];
const snapshot = snapshotSchema.parse({
  weekStart: first.week_start,
  methodologyVersion: first.methodology_version,
  fetchedAt: new Date().toISOString(),
  models: first.models.map((m) => ({ id: m.model_id, name: m.name, provider: m.provider })),
  questions: slugs.map((slug) => {
    const result = data.results.find((r) => r.question.slug === slug);
    if (!result) throw new Error(`응답에 없는 질문: ${slug}`);
    const answers = result.responses.filter((r) => r.status === "ok");
    const times = answers.flatMap((r) => (r.measured_at ? [r.measured_at] : [])).sort();
    const mentions = Object.fromEntries(
      tools.flatMap((tool) => {
        const ids = new Set(tool.genrank.map((g) => g.id));
        const found = answers.flatMap((r) => {
          const hits = r.entities.filter((e) => ids.has(e.id));
          if (hits.length === 0) return [];
          const orders = hits.flatMap((e) => (e.rank === null ? [] : [e.rank]));
          return [{ modelId: r.model_id, order: orders.length ? Math.min(...orders) : null }];
        });
        return found.length ? [[tool.slug, found]] : [];
      }),
    );
    return {
      slug,
      text: result.question.text,
      category: result.question.categories[0],
      measuredFrom: times[0],
      measuredTo: times.at(-1),
      answered: answers.map((r) => r.model_id),
      mentions,
    };
  }),
});

// 인용문은 답변에 글자 그대로 있어야 한다. 주가 넘어갔으면 기록된 주의 답변을 다시 읽는다.
const pinned = new Map<string, typeof first>();
let broken = 0;
let checked = 0;
for (const audit of audits) {
  const key = `${audit.questionSlug}@${audit.weekStart}`;
  if (!pinned.has(key)) {
    const current = data.results.find((r) => r.question.slug === audit.questionSlug);
    pinned.set(
      key,
      current?.week_start === audit.weekStart
        ? current
        : (await client.getQuestionResults(audit.questionSlug, { week: audit.weekStart })).data,
    );
  }
  const result = pinned.get(key)!;
  for (const finding of audit.findings) {
    const answer = result.responses.find((r) => r.model_id === finding.modelId);
    if (finding.quote === null) continue;
    checked++;
    if (!answer?.response_text?.includes(finding.quote) || answer.measured_at !== finding.measuredAt) {
      broken++;
      console.error(`인용문 불일치: ${audit.id} / ${finding.modelId}`);
    }
  }
}
if (broken > 0) {
  console.error("스냅샷을 저장하지 않았습니다.");
  process.exit(1);
}

writeFileSync(
  new URL("../src/data/genrank-snapshot.json", import.meta.url),
  `${JSON.stringify(snapshot, null, 1)}\n`,
);
console.log(`측정 주 ${snapshot.weekStart}, 방법론 ${snapshot.methodologyVersion}`);
console.log(`질문 ${snapshot.questions.length}개 저장, 인용문 ${checked}개 대조 완료`);
console.log(`오늘 남은 호출 ${quota.dayRemaining}회`);
