@AGENTS.md

# STACKFIT 개발 규칙

## 목적

AI 추천의 사실적 근거와 실제 이용 조건을 검증하고, 그 결과로 실행 가능한 도구 조합을 설계하는 공개 웹서비스다. 흐름은 네 단계다.

1. Recommendation Audit: AI 답변 속 조건을 공식 자료와 대조한다.
2. Fit Check: 공식 조건을 사용자 조건과 맞춰 본다.
3. Stack Builder: 예산 안에서 필요한 기능을 채우는 조합을 계산한다.
4. Stack Impact: 안 맞는 도구가 빠지면 조합 전체를 다시 짠다.

핵심 메시지: 추천은 AI가. 결정은 데이터로. 순위 대시보드, 브랜드 비교, 추천 챗봇이 아니다. 요구사항은 `docs/PRD.md`, 화면 규칙은 `docs/DESIGN-GUIDE.md`, 계산 규칙은 `docs/OPTIMIZER.md`에 있다.

## 기술 스택

Next.js 16 App Router, TypeScript(strict), Tailwind CSS 4, shadcn/ui 방식 컴포넌트(Radix), Lucide, Zod, Vitest, Playwright, npm. 배포는 Vercel.

## 쓰지 않는 것 (모든 단계)

로그인, 회원가입, 인증, 마이페이지, Supabase, 외부 데이터베이스, 별도 LLM API. 저장은 LocalStorage, 공유는 URL 쿼리로만 한다.

## API 보안

- `GENRANK_API_KEY`는 서버에서만 읽는다. `NEXT_PUBLIC_`를 붙이지 않는다.
- GenRank 호출은 `src/lib/genrank/client.ts`로만 한다. 이 파일은 `server-only`라 클라이언트 컴포넌트가 불러오면 빌드가 실패한다.
- 키, Authorization 헤더, 원본 오류 객체를 로그나 오류 메시지에 넣지 않는다.
- 커밋 전에 `npm run build && npm run check:secrets`를 돌린다.

## 데이터 신뢰성

- GenRank 응답을 고치거나, 없는 순위·통계·추천을 만들지 않는다. 데이터가 없으면 "데이터 없음"으로 표시한다.
- AI 언급 수와 순위를 제품 품질이나 조건 충족으로 표현하지 않는다.
- GenRank 데이터와 직접 조사한 공식 데이터를 타입, 파일, 화면에서 구분한다.
- STACKFIT이 계산한 값은 GenRank의 값이 아니라 STACKFIT의 계산이라고 적는다.
- GenRank 수치 옆에는 측정 주, "출처: GenRank.com", 해당 원본 페이지 링크를 둔다.
- 요금과 제한에는 공식 출처 URL과 확인일이 있어야 한다. 확인하지 못했으면 `null`로 두고 "확인되지 않음"으로 표시한다.
- 지수의 전부나 상당한 부분을 저장소나 다운로드로 다시 배포하지 않는다(GenRank 약관 3조).

## GenRank API에서 주의할 점

- 엔티티는 검색으로 연결하지 않는다. `docs/DATA-CATALOG.md`의 Entity ID를 쓴다. 검색은 `limit`이 작으면 정확히 일치하는 항목을 빠뜨린다.
- `cells_4w`에는 퇴역한 AI의 응답이 섞일 수 있다. `/models`의 현재 6개로 걸러서 센다.
- 일괄 조회는 질문 수만큼 한도를 쓴다. 공모전 한도는 2027-01-19에 끝나므로 하루 100회 안에서 동작하게 설계한다.
- 화면은 저장된 주간 스냅샷만 읽는다. 사용자 요청으로 GenRank를 부르는 구조를 만들지 않는다.

## 코딩 규칙

- `any`를 쓰지 않는다. 외부 데이터는 Zod로 검증하고 타입은 스키마에서 추론한다.
- 지금 필요한 것만 만든다. 한 번 쓰는 추상화, 빈 파일, 쓰지 않는 패키지를 추가하지 않는다.
- 브라우저로 가는 코드에서는 `@/lib/zod`(zod/mini)를 쓴다. 기본 `zod`는 번역 파일까지 압축 95KB가 따라온다.
- 화면이 HTML로 먼저 보이는 곳에 입력을 두면 `ReadyGate`로 감싼다. JS가 준비되기 전에 고친 값은 계산에 반영되지 않는다.
- 패키지를 추가하거나 기술을 바꾸면 이유를 문서에 남긴다.
- `src/lib/genrank` 안의 상대 경로에는 `.ts`를 붙인다. `scripts/`에서 Node로 바로 실행하기 때문이다.

## 데이터 파일

- `src/data/tools.json`: 공식 조건. 원문을 확인하고 직접 고친다. 값을 고치면 출처의 `checkedAt`도 고친다.
- `src/data/audits.json`: AI 답변 검사 기록. 인용문은 답변 원문과 글자까지 같아야 한다.
- `src/data/genrank-snapshot.json`: `npm run sync:genrank`가 만든다. 손으로 고치지 않는다.
- `usageCaps[].review`는 "넘으면 작업이 멈추고, 팀 프로젝트 하나로도 넘을 수 있는 한도"에만 붙인다. 붙이면 확인 필요로 나온다.
- `과거 정책`은 공식 자료로 예전 조건을 확인했을 때만 쓰고, 그 링크를 `past.sources`에 넣는다. 없으면 데이터 검사가 실패한다.
- 자동 접근이 막힌 공식 페이지를 사람이 직접 열어 원문을 옮겨 준 출처는 `method: "manual"`로 둔다. AI가 요약한 표는 근거로 쓰지 않는다.
- 공식 원문을 열지 못한 출처는 `method: "search_index"`로 두고, 일치나 불일치를 판정하지 않는다.

## 디자인 원칙

`docs/DESIGN-GUIDE.md`를 따른다. 검사 성적서처럼 표와 선으로 구성한다. 메인 화면에서 바로 핵심 기능을 쓴다. 문구는 해요체다.

## 검증

- 끝내기 전에 `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:secrets`를 실제로 돌린다.
- 화면을 고쳤으면 빌드한 뒤 `npm run e2e`도 돌린다.
- GenRank 클라이언트를 고쳤으면 `npm run verify:genrank`로 실제 API도 확인한다(하루 한도 약 9회 사용).
- 돌리지 않은 검사를 통과했다고 적지 않는다.
