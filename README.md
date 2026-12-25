# STACKFIT

**추천은 AI가. 결정은 데이터로.**

AI가 추천한 협업 도구의 무료 인원, 요금, 제한이 지금도 맞는지 공식 자료로 검사하고, 우리 팀 인원과 예산으로 실제 쓸 수 있는 도구 조합을 짜 주는 웹서비스입니다. 로그인 없이 씁니다.

![4명, 0원 조건에서 Asana를 골랐을 때의 결과 화면](docs/images/result-impact.jpg)

**바로 써 보기: <https://stackfit-rosy.vercel.app>**

## 푸는 문제

2026-12-20 주에 AI 6개에게 "예산이 적을 때 쓰기 좋은 가성비 프로젝트 관리 도구"를 물었습니다. Asana 무료 인원을 3개는 2명, 2개는 15명, 1개는 10명(일부 15명)이라고 답했습니다. 지금 새로 가입하면 2명까지입니다. 4명이 15명이라는 답을 믿고 시작하면 가입한 뒤에야 막힙니다.

주로 팀이 정해진 날 "무슨 툴 쓸까?"를 정하는 학생 팀, 해커톤 참가자, 소규모 개발팀이 씁니다.

## 하는 일

| 기능 | 설명 |
|---|---|
| AI 답변 검사 | AI 답변 속 조건 57개를 공식 자료와 대조해 일치, 불일치, 과거 정책, 확인 필요로 나눕니다 |
| 조건 검사 | 인원, 예산, 기간, 이용 목적, 저장소 공개 여부로 요금제마다 통과 여부를 봅니다 |
| 조합 만들기 | 필요한 기능을 모두 채우는 조합을 비용, 통합, AI 근거 세 기준으로 계산합니다 |
| 빠진 자리 | 안 맞는 도구를 빼면 어떤 기능이 비고 무엇이 들어오는지, 비용이 어떻게 바뀌는지 보여 줍니다 |
| 조건 바꿔 보기 | 인원, 예산, 기간을 바꾸면 바로 다시 계산하고 달라진 도구를 표시합니다 |
| 공유 | 조건만 담은 링크를 보냅니다. 서버에 저장하지 않습니다 |

![AI 답변 검사 상세 화면](docs/images/audit-detail.jpg)

## 실행

Node.js 22.18 이상이 필요합니다. **화면을 띄우는 데는 API 키가 필요 없습니다.** 저장된 주간 자료를 쓰기 때문입니다.

```bash
npm install
npm run dev
```

GenRank 자료를 새로 받을 때만 키를 넣습니다. 키는 <https://www.genrank.com/api-key>에서 발급합니다.

```bash
cp .env.example .env.local
npm run sync:genrank
```

| 환경변수 | 필요한 때 | 설명 |
|---|---|---|
| `GENRANK_API_KEY` | 자료 갱신, API 검증 | 서버 전용. Git에 올리지 않습니다 |
| `GENRANK_BASE_URL`, `GENRANK_LANGUAGE` | 자료 갱신, API 검증 | `.env.example`의 값을 그대로 씁니다 |
| `SITE_URL` | 배포 | canonical, 사이트맵, 공유 이미지 주소. 비우면 Vercel 프로덕션 주소를 씁니다 |

## 테스트

| 명령 | 하는 일 |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm test` | 타입, 린트, 단위 테스트 |
| `npm run build`, `npm run e2e` | 프로덕션 빌드를 띄워 브라우저 흐름, 접근성, 주소 조작, 검색 정보를 검사. 처음이면 `npx playwright install chromium`이 필요합니다 |
| `E2E_BASE_URL=https://stackfit-rosy.vercel.app npm run e2e` | 같은 브라우저 테스트를 배포된 주소에서 실행 |
| `npm run check:secrets` | Git 대상과 빌드 결과에 키가 없는지 검사 |
| `npm run verify:genrank` | 실제 GenRank API 호출 검증(하루 한도 약 9회 사용) |

HTTPS 프록시 뒤에서 GenRank를 부르는 명령에는 앞에 `NODE_USE_ENV_PROXY=1`을 붙입니다. 결과는 [QA 보고서](qa/FINAL-QA-REPORT.md)에 있습니다.

## 구조

```text
src/app/          화면. 결과 화면만 요청마다 서버에서 계산하고 나머지는 정적 HTML
src/components/   화면 부품
src/lib/stack/    비용, 조건 검사, 조합 찾기, 공유 주소
src/lib/genrank/  GenRank API 클라이언트(서버 전용)
src/data/         공식 조건, 검사 기록, GenRank 스냅샷, 환율
scripts/          스냅샷 갱신, API 검증, 비밀값 검사
tests/, e2e/      단위 테스트, 브라우저 테스트
```

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix, Zod, Vitest, Playwright를 씁니다. 데이터베이스와 LLM API는 쓰지 않습니다.

## GenRank API를 쓰는 방법

[GenRank.com](https://www.genrank.com) API v2의 `GET /questions/results`로 한국어 질문 18개의 AI 답변을 주 1회 받습니다.

1. 답변에서 도구별 언급 여부와 순서를 뽑아 저장합니다. 답변 원문은 저장하지 않습니다.
2. 검사 기록의 인용문이 실제 답변에 글자 그대로 있는지 대조합니다. 다르면 갱신이 실패합니다.
3. 화면은 저장된 자료만 읽습니다. 방문자가 몰려도 API 한도를 쓰지 않고, GenRank에 장애가 나도 화면이 나옵니다.

조사와 검증에 쓴 경로: `/runs`, `/categories`, `/categories/{key}/questions`, `/questions/{slug}/results`, `/entities/search`, `/entities/{id}/overview`. 자세한 내용은 [API 분석](docs/API-ANALYSIS.md)에 있습니다.

## 조합을 고르는 방법

조건에 안 맞는 요금제를 지운 뒤 남은 조합을 모두 비교합니다. 가중치 점수는 쓰지 않고 "총액, 확인할 것, AI 언급"처럼 정해진 순서로 견줍니다. 같은 조건이면 늘 같은 답이 나옵니다. AI 언급 수는 조건 판정에 들어가지 않습니다. 자세한 규칙은 [OPTIMIZER.md](docs/OPTIMIZER.md)에 있습니다.

## 한계

- 공식 조건은 2026-12-24에 확인했습니다(Discord, Zoom, Canva는 2026-12-25). 가입하기 전에 공식 페이지를 다시 확인하세요.
- 공식 자료에 적혀 있지 않은 제한은 "확인 필요"로 나옵니다.
- 공식 조건과 검사 기록은 AI 코딩 도구가 원문을 읽고 작성했습니다. 불일치 4개와 과거 정책 10개는 2026-12-25에 만든 사람이 공식 페이지에서 직접 확인했고, 나머지 판정은 아직 사람이 다시 보지 않았습니다. Discord와 Canva 조건만 사람이 공식 페이지를 열어 옮겼습니다.
- 검사 기록은 조건이 분명한 문장을 고른 것이라 AI의 정확도 순위가 아닙니다.
- UI 디자인 후보는 Figma와 Penpot 둘뿐이고, 웹 배포는 AI에게 물은 질문이 없습니다.
- 도구끼리의 실제 연동은 확인하지 않았습니다.

## 출처와 라이선스

- AI 답변: 출처 [GenRank.com](https://www.genrank.com). 언급 수는 STACKFIT이 센 값이며 제품 품질 순위가 아닙니다.
- 공식 조건: 각 도구 화면에 원문 주소와 확인일이 있습니다. 제품 이름과 상표는 각 회사의 것입니다.
- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard), [Inter](https://github.com/rsms/inter) (SIL Open Font License 1.1)
- 아이콘: [Lucide](https://lucide.dev) (ISC)

STACKFIT은 GenRank와 소개된 서비스들의 공식 제휴 서비스가 아닙니다.

## 문서

[요구사항](docs/PRD.md) · [디자인 가이드](docs/DESIGN-GUIDE.md) · [계산 방법](docs/OPTIMIZER.md) · [데이터 카탈로그](docs/DATA-CATALOG.md) · [최종 보고서](docs/FINAL-REPORT.md) · [로드맵](docs/ROADMAP.md)
