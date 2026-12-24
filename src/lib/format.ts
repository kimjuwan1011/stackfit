export const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
export const usd = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2 })}`;

/** 2026-12-24 → 2026년 12월 24일 */
export function dateKo(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

/** API는 UTC로 준다. 화면에는 한국 시간으로 보여 준다. */
export function dateTimeKo(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

const PAIRS = { "은/는": ["은", "는"], "이/가": ["이", "가"], "을/를": ["을", "를"] } as const;

/** 영문 이름은 한글로 읽은 소리에 맞춰 조사를 붙인다. */
export function josa(name: string, reading: string, pair: keyof typeof PAIRS) {
  const code = reading.charCodeAt(reading.length - 1) - 0xac00;
  const hasFinal = code >= 0 && code < 11172 && code % 28 > 0;
  return `${name}${PAIRS[pair][hasFinal ? 0 : 1]}`;
}
