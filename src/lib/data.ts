import audits from "@/data/audits.json";
import exchange from "@/data/exchange.json";
import snapshot from "@/data/genrank-snapshot.json";
import tools from "@/data/tools.json";
import { CAPABILITIES } from "@/lib/stack/capabilities";
import { buildEvidence } from "@/lib/stack/evidence";
import type { Dataset } from "@/lib/stack/optimize";
import type { Audit, Exchange, Snapshot, Tool } from "@/lib/stack/schema";

// JSON의 형식과 내용은 tests/data.test.ts가 Zod로 검사한다. 여기서 다시 검사하지 않는다.
export const TOOLS = tools as Tool[];
export const SNAPSHOT = snapshot as unknown as Snapshot;
export const EXCHANGE = exchange as Exchange;
export const AUDITS = audits as Audit[];

export const DATASET: Dataset = {
  tools: TOOLS,
  evidence: buildEvidence(CAPABILITIES, SNAPSHOT),
  usdToKrw: EXCHANGE.usdToKrw,
};

export const findTool = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const modelName = (id: string) => SNAPSHOT.models.find((m) => m.id === id)?.name ?? id;

export { CAPABILITIES, capabilityName } from "@/lib/stack/capabilities";
