# GenRank API v2 분석

공식 문서 [docs.md](https://www.genrank.com/api/v2/docs.md)(v2.13.1) 전문과 2026-12-24 실제 호출 결과를 기준으로 작성했다. "실측"은 직접 호출해 확인한 내용이다.

## 기본 구조

| 항목 | 내용 |
|---|---|
| Base URL | `https://www.genrank.com/api/v2` |
| 방식 | 모든 경로가 GET, JSON 응답 |
| 인증 | `Authorization: Bearer grk_…` |
| 필수 파라미터 | `language=ko`, `en`, `ja` 중 하나. 언어별 지수는 서로 섞이지 않는다 |
| 브라우저 호출 | 불가. CORS 헤더가 없고 키가 공개된다 |
| 페이지네이션 | `limit`, `offset`, 응답의 `total` |

## 실측한 엔드포인트

| 엔드포인트 | 결과 | 확인한 내용 |
|---|---|---|
| `GET /runs` | 200 | 최신 주 2026-12-20 `completed`, 질문 2,938개 |
| `GET /categories` | 200 | 카테고리 622개, 약 359KB. `q`로 이름·질문 검색 가능 |
| `GET /categories/{key}/questions` | 200 | 상위 카테고리를 넣으면 하위 질문까지 온다. 퇴역 질문도 섞여 온다 |
| `GET /questions/{slug}/results` | 200 | AI 6개의 답변 원문, 언급 엔티티와 순서, 인용 URL, 4주 집계. 질문 하나에 약 54KB |
| `GET /questions/results` | 200 | 질문 32개에 약 2.4MB. 없는 slug는 `missing`에 담긴다 |
| `GET /entities/search` | 200 | 아래 "검색 API의 함정" 참고 |
| `GET /entities/{id}/overview` | 200 | ID와 slug 모두 가능. 카테고리 순위, 질문, 함께 언급된 도구, 출처 |
| `GET /models` | 200 | 현재 AI 6개와 가중치, 퇴역 AI 목록 |
| `GET /methodology` | 200 | 현재 7.2, 2026-12-27부터 7.3 |
| `GET /categories/{key}/rankings` | 200 | 순위, 점수, 직전 회차 순위 |

`/questions/{slug}/history`, `/categories/{key}/history`·`graph`·`matrix`·`citations`, `/sources`, `/regions`는 문서에서만 확인했고 호출하지 않았다.

## 응답 구조

질문 결과 하나는 다음으로 이루어진다.

- `question`: slug, 질문 문장, 상태, 카테고리
- `week_start`, `methodology_version`
- `models[]`: AI ID, 이름, 가중치
- `responses[]`: AI별 `measured_at`, `status`(`ok`·`empty`·`failed`), `response_text`, `entities[]`(언급 순서 `rank`), `citations[]`(URL, 제목)
- `cells_4w`: 최근 4주 동안 AI × 엔티티별 `trials`(질문 횟수)와 `mentions`(언급 횟수)

문서에 없거나 문서만 보면 놓치는 실측 사항:

- 문서에 `string`으로 적힌 `intent`, `topic`, `replaced_by`, `website`, `signals` 등은 실제로 `null`이 온다. 클라이언트 스키마에 반영했다.
- 일괄 조회의 `meta.measured_at`은 `null`이다. 측정 시각은 `responses[].measured_at`에서 읽는다.
- `intent`가 비어 있는 질문이 많아 질문 분류에 쓸 수 없다.
- 이번 주 `cells_4w`(2026-11-29~12-20)에는 12월 5일에 빠진 AI 2개의 응답이 섞여 있다. 현재 6개만 세려면 `/models`로 걸러야 한다.

현재 한국어 지수의 AI 6개: GPT-6 Luna 0.25, Naver AI Briefing 0.23, Claude Haiku 5.5 0.19, Gemini 3.5 Flash-Lite 0.16, Google AI Overviews 0.09, Naver AI Tab 0.08.

## 검색 API의 함정

- `q=notion&limit=3`은 Notion AI, Notion Calendar, Save to Notion을 돌려주고 **정확히 일치하는 Notion을 빠뜨렸다.** `limit=20`이면 첫 번째로 나온다.
- `q=노션&limit=5`에도 Notion 본체가 없었다. 별칭에 "노션"이 있는데도 그렇다.
- `q=figma`의 첫 결과는 피규어 브랜드 `figma`다. 디자인 도구는 `피그마-figma`다.
- `domain=notion.com`은 정확히 찾았다. 다만 GitHub, 피그마처럼 `website`가 비어 있는 엔티티가 있어 도메인만으로도 부족하다.

엔티티 연결은 질문 결과에 나온 ID를 사람이 확인해 데이터셋에 고정한다.

## 사용량 제한

| | 분당 | 하루 | 한 달 |
|---|---|---|---|
| 일반 키 | 10 | 100 | 1,000 |
| 공모전 개발 부문(2027-01-19까지) | 30 | 1,000 | 10,000 |

- 현재 키는 공모전 한도가 적용돼 있다(실측 헤더 30 / 1,000 / 10,000).
- 일요일(KST)에는 공모전 키도 분당·하루 한도가 일반 키와 같다.
- 하루는 KST 자정, 한 달은 1일에 초기화된다.
- 일괄 조회는 반환된 질문 수만큼 계산된다.
- 분당 초과로 거절된 요청도 분당 횟수에 들어간다. 바로 다시 부르면 계속 막힌다.
- 남은 한도는 `X-RateLimit-*`, `X-Quota-*`, `X-Quota-Month-*` 헤더로 온다.

## 오류 처리

| 상태 | 코드 | 클라이언트 분류 | 처리 |
|---|---|---|---|
| 301 | | `moved` | 병합된 엔티티. 새 ID로 한 번 더 조회 |
| 400 | `VALIDATION_ERROR` | `bad_request` | 재시도 안 함. 코드 결함으로 본다 |
| 401 | `UNAUTHORIZED` | `unauthorized` | 재시도 안 함. 키 확인 |
| 403 | `FORBIDDEN` | `forbidden` | 재시도 안 함 |
| 404 | `NOT_FOUND`, `WEEK_NOT_MEASURED` | `not_found` | 빈 상태 표시 |
| 410 | `GONE` | `gone` | 데이터셋에서 연결 해제 |
| 429 | `RATE_LIMITED` | `rate_limited` | `Retry-After`가 5초 이하일 때만 재시도 |
| 429 | `QUOTA_EXCEEDED` | `quota_exceeded` | 재시도 안 함. 저장본 표시 |
| 5xx | `INTERNAL_ERROR`, `UNAVAILABLE` | `server` | 간격을 늘리며 최대 2회 재시도 |
| 없음 | | `timeout`, `network` | 10초 제한, 최대 2회 재시도 |
| 200 | | `invalid_response` | 스키마 불일치. 재시도 안 함 |

실제로 받아 본 오류는 400, 401, 404 두 종류다. 301, 403, 410, 429, 5xx, 시간 초과는 모의 응답으로만 테스트했다.

## 갱신 주기와 캐시

- 한국어 지수는 매주 일요일 0시(KST)에 시작해 같은 날 끝난다. 최근 4주는 1시간 22분에서 2시간 6분이 걸렸다.
- `/runs`에서 새 주가 `completed`가 되면 확정이다. 그 사이에는 값이 바뀌지 않는다.
- `ETag`를 지원한다. 실측에서 같은 ETag를 보내 304를 받았다. 클라이언트에는 아직 넣지 않았다.
- 서버가 늦으면 이전 답과 함께 `X-GenRank-Stale`을 보낸다. 클라이언트는 이 값을 `staleAt`으로 넘긴다.
- Next.js `use cache` 안에서 클라이언트를 부르는 방식은 임시 복사본에서 빌드와 실행을 확인했다. 단 [Next.js 문서](https://nextjs.org/docs/app/api-reference/directives/use-cache)는 서버리스에서 이 캐시가 보통 요청 사이에 유지되지 않는다고 설명한다. 대책은 [FEASIBILITY.md](FEASIBILITY.md)에 있다.

## 데이터 이용 조건

- 출처로 GenRank.com을 밝히면 자체 서비스에 쓸 수 있다.
- 바꾸거나, 가중치를 다시 매기거나, 일부만 떼거나, 오래된 데이터를 GenRank의 결과처럼 보여 주면 안 된다.
- GenRank가 특정 브랜드를 보증하는 것처럼 표현하면 안 된다.
- 지수의 전부나 상당 부분을 데이터베이스, 사이트, 데이터 상품으로 다시 제공하려면 서면 허가가 필요하다.
- 키 공유와 한도 우회용 다계정은 금지다.

약관 원문 페이지는 열지 않았고, 위 내용은 API 문서와 `robots.txt`에 적힌 요약이다.

## API의 한계

- 새 질문을 실시간으로 AI에 물어볼 수 없다. 이미 측정한 질문만 있다.
- 요금, 인원 제한, 기능 정보가 없다. 답변 원문에 나오는 가격은 AI의 말이지 사실이 아니다.
- 사용자 조건(팀 4명, 예산 5만 원)에 맞춘 답이 아니다.
- 테스트·품질관리 도구처럼 질문 자체가 없는 분야가 있다.
- 같은 제품이 여러 엔티티로 나뉜다. 예: 마이크로소프트 365, Microsoft 365 Personal, Microsoft 365 (웹 버전).
