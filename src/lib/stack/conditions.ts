import { z } from "@/lib/zod";
import { CAPABILITY_IDS, type CapabilityId } from "./capability-ids";

export const DAYS_PER_MONTH = 30;

export const LIMITS = {
  team: { min: 1, max: 200 },
  months: { min: 1, max: 36 },
  budget: { min: 0, max: 100_000_000 },
} as const;

export const PROJECT_TYPES = [
  "school",
  "hackathon",
  "personal",
  "startup",
  "design",
  "dev",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const STRATEGIES = ["cost", "unified", "evidence"] as const;
export type Strategy = (typeof STRATEGIES)[number];

const slug = z.string().check(z.regex(/^[a-z0-9-]{1,40}$/));
const capability = z.enum(CAPABILITY_IDS);
const whole = ({ min, max }: { min: number; max: number }) => z.int().check(z.gte(min), z.lte(max));

export const conditionsSchema = z.object({
  type: z.enum(PROJECT_TYPES),
  team: whole(LIMITS.team),
  /** 프로젝트 전체 기간에 쓸 수 있는 금액(원). 월 예산이 아니다. */
  budget: whole(LIMITS.budget),
  months: whole(LIMITS.months),
  capabilities: z.array(capability).check(z.minLength(1), z.maxLength(CAPABILITY_IDS.length)),
  commercial: z.boolean(),
  /** 코드 저장소를 공개해도 되는지 */
  publicRepo: z.boolean(),
  preferFree: z.boolean(),
});
export type Conditions = z.infer<typeof conditionsSchema>;

export const selectionSchema = z.object({
  strategy: z.enum(STRATEGIES),
  /** 기능별로 고정한 도구 */
  pins: z.partialRecord(capability, slug),
  excluded: z.array(slug).check(z.maxLength(30)),
});
export type Selection = z.infer<typeof selectionSchema>;
export const EMPTY_SELECTION: Selection = { strategy: "cost", pins: {}, excluded: [] };

type Preset = { name: string; description: string; conditions: Conditions };

const preset = (
  type: ProjectType,
  team: number,
  months: number,
  budget: number,
  capabilities: CapabilityId[],
  extra: Partial<Conditions> = {},
): Conditions => ({
  type,
  team,
  months,
  budget,
  capabilities,
  commercial: false,
  publicRepo: true,
  preferFree: true,
  ...extra,
});

export const PRESETS: Record<ProjectType, Preset> = {
  school: {
    name: "학교 팀 프로젝트",
    description: "한 학기 동안 기획서와 발표까지",
    conditions: preset("school", 4, 3, 0, ["project", "docs", "slides", "chat", "video"]),
  },
  hackathon: {
    name: "해커톤",
    description: "짧은 기간에 만들어서 공개까지",
    conditions: preset("hackathon", 4, 1, 0, ["project", "design", "slides", "chat", "repo", "deploy"]),
  },
  personal: {
    name: "개인 웹서비스",
    description: "혼자 만들고 운영",
    conditions: preset("personal", 1, 6, 0, ["project", "design", "repo", "deploy"], {
      publicRepo: false,
    }),
  },
  startup: {
    name: "스타트업 MVP",
    description: "돈을 받을 첫 제품",
    conditions: preset(
      "startup",
      5,
      6,
      1_500_000,
      ["project", "docs", "design", "chat", "video", "repo", "deploy"],
      { commercial: true, publicRepo: false, preferFree: false },
    ),
  },
  design: {
    name: "디자인 협업",
    description: "화면을 함께 그리고 리뷰",
    conditions: preset("design", 3, 2, 200_000, ["project", "design", "slides", "chat", "video"], {
      preferFree: false,
    }),
  },
  dev: {
    name: "소규모 개발",
    description: "비공개 저장소로 개발",
    conditions: preset("dev", 6, 6, 500_000, ["project", "docs", "chat", "repo", "deploy"], {
      publicRepo: false,
      preferFree: false,
    }),
  },
};
