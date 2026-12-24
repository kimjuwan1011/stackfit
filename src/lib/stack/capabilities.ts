import capabilities from "@/data/capabilities.json";
import type { Capability, CapabilityId } from "./schema";

export const CAPABILITIES = capabilities as Capability[];
export const capabilityName = (id: CapabilityId) =>
  CAPABILITIES.find((c) => c.id === id)?.name ?? id;
