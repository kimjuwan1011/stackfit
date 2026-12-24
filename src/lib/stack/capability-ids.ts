// 브라우저 코드가 데이터 검증용 스키마까지 받지 않도록 따로 둔다.
export const CAPABILITY_IDS = [
  "project",
  "docs",
  "design",
  "slides",
  "chat",
  "video",
  "repo",
  "deploy",
] as const;
export type CapabilityId = (typeof CAPABILITY_IDS)[number];
