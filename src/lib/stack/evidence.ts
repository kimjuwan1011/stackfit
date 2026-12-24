import type { Capability, CapabilityId, Snapshot } from "./schema";

export type Evidence = {
  /** 이 도구를 언급한 AI 답변 수 */
  mentions: number;
  /** 이 기능을 물은 질문에 받은 전체 AI 답변 수. 0이면 근거 데이터가 없다. */
  answers: number;
  /** 언급한 AI의 ID */
  models: string[];
};

/** 기능 → 도구 → 언급 수. STACKFIT이 GenRank 답변을 센 값이며 GenRank의 순위나 점수가 아니다. */
export type EvidenceTable = Record<CapabilityId, { answers: number; tools: Record<string, Evidence> }>;

export function buildEvidence(capabilities: Capability[], snapshot: Snapshot): EvidenceTable {
  return Object.fromEntries(
    capabilities.map((capability) => {
      const questions = capability.questions.map((slug) => {
        const question = snapshot.questions.find((q) => q.slug === slug);
        if (!question) throw new Error(`스냅샷에 없는 질문: ${slug}`);
        return question;
      });
      const answers = questions.reduce((sum, q) => sum + q.answered.length, 0);
      const tools: Record<string, Evidence> = {};
      for (const question of questions) {
        for (const [tool, found] of Object.entries(question.mentions)) {
          const entry = (tools[tool] ??= { mentions: 0, answers, models: [] });
          entry.mentions += found.length;
          for (const { modelId } of found) {
            if (!entry.models.includes(modelId)) entry.models.push(modelId);
          }
        }
      }
      return [capability.id, { answers, tools }];
    }),
  ) as EvidenceTable;
}

export function evidenceFor(table: EvidenceTable, capability: CapabilityId, tool: string): Evidence {
  const row = table[capability];
  return row.tools[tool] ?? { mentions: 0, answers: row.answers, models: [] };
}

export const evidenceRatio = (e: Evidence) => (e.answers === 0 ? 0 : e.mentions / e.answers);
