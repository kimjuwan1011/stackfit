import { CAPABILITIES, DATASET, SNAPSHOT } from "@/lib/data";
import type { CapabilityId } from "./capability-ids";
import type { Conditions } from "./conditions";
import { teamGrowth } from "./team-growth";

/** 브라우저에서 조건을 바꿨을 때만 받는 파일이다. 공식 조건과 AI 언급 자료가 같이 들어간다. */
export const growthFor = (capability: CapabilityId, conditions: Conditions) =>
  teamGrowth(CAPABILITIES.find((c) => c.id === capability)!, conditions, DATASET, SNAPSHOT);
