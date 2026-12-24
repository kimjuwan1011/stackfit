export type GenRankErrorKind =
  | "config" // 환경변수 누락·형식 오류
  | "bad_request" // 400
  | "unauthorized" // 401
  | "forbidden" // 403
  | "not_found" // 404 (NOT_FOUND, WEEK_NOT_MEASURED)
  | "gone" // 410 지수에서 제거된 엔티티
  | "moved" // 301 병합된 엔티티
  | "rate_limited" // 429 RATE_LIMITED (분당 한도)
  | "quota_exceeded" // 429 QUOTA_EXCEEDED (일·월 한도)
  | "server" // 5xx
  | "timeout"
  | "network"
  | "invalid_response"; // JSON이 아니거나 스키마와 다름

type GenRankErrorInit = {
  kind: GenRankErrorKind;
  message: string;
  status?: number;
  code?: string;
  path?: string;
  retryAfterSeconds?: number;
  movedToId?: string;
};

const KEY_PATTERN = /grk_[A-Za-z0-9_-]+/g;
const BEARER_PATTERN = /Bearer\s+\S+/gi;

export function redactSecrets(text: string): string {
  return text
    .replace(BEARER_PATTERN, "Bearer [REDACTED]")
    .replace(KEY_PATTERN, "[REDACTED]");
}

export class GenRankError extends Error {
  readonly kind: GenRankErrorKind;
  readonly status?: number;
  readonly code?: string;
  /** 쿼리 문자열을 뺀 API 경로 */
  readonly path?: string;
  readonly retryAfterSeconds?: number;
  readonly movedToId?: string;

  constructor(init: GenRankErrorInit) {
    super(redactSecrets(init.message));
    this.name = "GenRankError";
    this.kind = init.kind;
    this.status = init.status;
    this.code = init.code;
    this.path = init.path;
    this.retryAfterSeconds = init.retryAfterSeconds;
    this.movedToId = init.movedToId;
  }
}

export function kindFromStatus(status: number, code?: string): GenRankErrorKind {
  switch (status) {
    case 301:
      return "moved";
    case 400:
      return "bad_request";
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 404:
      return "not_found";
    case 410:
      return "gone";
    case 429:
      return code === "QUOTA_EXCEEDED" ? "quota_exceeded" : "rate_limited";
    default:
      return status >= 500 ? "server" : "invalid_response";
  }
}
