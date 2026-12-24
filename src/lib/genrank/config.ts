import "server-only";
import { z } from "zod";
import { GenRankError } from "./errors.ts";

export const GENRANK_LANGUAGES = ["ko", "en", "ja"] as const;
export type GenRankLanguage = (typeof GENRANK_LANGUAGES)[number];

export type GenRankConfig = {
  apiKey: string;
  baseUrl: string;
  language: GenRankLanguage;
};

const ALLOWED_HOST = "www.genrank.com";

// 키를 실은 요청이 다른 호스트로 나가지 않도록 https + 공식 호스트만 허용한다.
function isOfficialUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.host === ALLOWED_HOST;
  } catch {
    return false;
  }
}

const envSchema = z.object({
  GENRANK_API_KEY: z.string().trim().startsWith("grk_"),
  GENRANK_BASE_URL: z
    .string()
    .trim()
    .refine(isOfficialUrl)
    .default(`https://${ALLOWED_HOST}/api/v2`),
  GENRANK_LANGUAGE: z.enum(GENRANK_LANGUAGES).default("ko"),
});

export function readGenRankConfig(
  env: Record<string, string | undefined> = process.env,
): GenRankConfig {
  const parsed = envSchema.safeParse({
    GENRANK_API_KEY: env.GENRANK_API_KEY,
    GENRANK_BASE_URL: env.GENRANK_BASE_URL || undefined,
    GENRANK_LANGUAGE: env.GENRANK_LANGUAGE || undefined,
  });

  if (!parsed.success) {
    // 값은 절대 싣지 않고 변수 이름만 알린다.
    const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    throw new GenRankError({
      kind: "config",
      message: `환경변수 설정이 올바르지 않습니다: ${names.join(", ")}`,
    });
  }

  return {
    apiKey: parsed.data.GENRANK_API_KEY,
    baseUrl: parsed.data.GENRANK_BASE_URL.replace(/\/+$/, ""),
    language: parsed.data.GENRANK_LANGUAGE,
  };
}
