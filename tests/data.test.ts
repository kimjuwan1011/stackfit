import { CAPABILITY_IDS } from "@/lib/stack/capability-ids";
import { describe, expect, it } from "vitest";
import questions from "@/data/questions.json";
import { AUDITS, CAPABILITIES, DATASET, EXCHANGE, SNAPSHOT, TOOLS } from "@/lib/data";
import {
  auditSchema,
  capabilitySchema,
  exchangeSchema,
  snapshotSchema,
  toolSchema,
} from "@/lib/stack/schema";

describe("데이터 파일", () => {
  it("모두 정해진 형식을 지킨다", () => {
    expect(() => toolSchema.array().parse(TOOLS)).not.toThrow();
    expect(() => auditSchema.array().parse(AUDITS)).not.toThrow();
    expect(() => capabilitySchema.array().parse(CAPABILITIES)).not.toThrow();
    expect(() => snapshotSchema.parse(SNAPSHOT)).not.toThrow();
    expect(() => exchangeSchema.parse(EXCHANGE)).not.toThrow();
  });

  it("이름이 겹치지 않고, 기능마다 후보가 2개 이상 있다", () => {
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
    expect(new Set(AUDITS.map((a) => a.id)).size).toBe(AUDITS.length);
    for (const id of CAPABILITY_IDS) {
      const able = TOOLS.filter((t) => t.plans.some((p) => p.grants.some((g) => g.capability === id)));
      expect(able.length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it("기능에 연결한 질문은 모두 스냅샷에 있다", () => {
    const known = SNAPSHOT.questions.map((q) => q.slug);
    expect(known).toEqual(questions);
    for (const c of CAPABILITIES) expect(known).toEqual(expect.arrayContaining(c.questions));
  });

  it("검증 기록은 실제 도구, 질문, 출처, AI를 가리키고 AI마다 판정이 하나씩 있다", () => {
    const models = SNAPSHOT.models.map((m) => m.id).sort();
    for (const audit of AUDITS) {
      const tool = TOOLS.find((t) => t.slug === audit.tool);
      expect(tool?.sources.map((s) => s.id), audit.id).toContain(audit.officialSource);
      expect(SNAPSHOT.questions.map((q) => q.slug)).toContain(audit.questionSlug);
      expect(audit.findings.map((f) => f.modelId).sort()).toEqual(models);
    }
  });

  it("공식 원문을 열지 못한 조건으로 일치나 불일치를 판정하지 않는다", () => {
    for (const audit of AUDITS) {
      const source = TOOLS.find((t) => t.slug === audit.tool)?.sources.find((s) => s.id === audit.officialSource);
      if (source && source.method !== "search_index") continue;
      for (const f of audit.findings) expect(["unverified", "not_mentioned"]).toContain(f.verdict);
    }
  });

  it("언급 수는 답변 수를 넘지 않는다", () => {
    for (const row of Object.values(DATASET.evidence)) {
      for (const e of Object.values(row.tools)) expect(e.mentions).toBeLessThanOrEqual(row.answers);
    }
  });
});
