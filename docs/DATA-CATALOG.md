# 데이터 카탈로그

2026-12-24에 GenRank API v2 한국어 지수에서 직접 받은 데이터다. 측정 주는 2026-12-20, 방법론은 7.2다. 출처: [GenRank.com](https://www.genrank.com)

읽는 법:

- **이번 주 언급한 AI 수**는 현재 측정 중인 AI 6개 가운데 이번 주 답변에서 그 도구를 언급한 수다. STACKFIT이 응답을 센 값이며 GenRank의 순위나 점수가 아니다. 2개 이상이 언급한 도구를 최대 6개까지 적었다.
- **AI별 첫 번째 언급**은 GPT-6 Luna / Naver AI Briefing / Claude Haiku 5.5 / Gemini 3.5 Flash-Lite / Google AI Overviews / Naver AI Tab 순서다. "없음"은 답변에서 식별된 도구가 없다는 뜻이다.
- 언급 수는 품질이나 조건 충족을 뜻하지 않는다.
- 원본 링크 형식 `/ko-kr/q/{slug}`는 여러 참가작 문서에서 확인했다. 이 환경에서는 GenRank 웹페이지가 열리지 않아 링크를 직접 눌러 보지 못했다.

## 활용할 카테고리

| 조사 영역 | GenRank 카테고리 | Category Key | 진행 중 질문 | 판정 |
|---|---|---|---|---|
| 프로젝트 관리 | 프로젝트 관리 도구 | `software-productivity-projects` | 5 | 충분 |
| 문서 작성 및 기획 | 오피스 및 문서 도구 | `software-productivity-office` | 6 | 충분 |
| | 메모 및 노트 앱 | `software-productivity-notes` | 6 | 충분 |
| 일정 관리 | 할 일 및 일정 관리 | `software-productivity-todo` | 4 | 개인용 질문 위주 |
| 디자인 | UI/UX 디자인 도구 | `software-creative-uidesign` | 3 | 충분 |
| | 그래픽 디자인 소프트웨어 | `software-creative-graphics` | 6 | 충분 |
| 프로토타이핑 | UI/UX 디자인 도구 | `software-creative-uidesign` | 1 | 전용 질문 1개 |
| 팀 커뮤니케이션 | 그룹웨어 및 협업툴 | `software-productivity-groupware` | 6 | 충분, 회사 대상 질문 위주 |
| | 화상 회의 도구 | `software-social-video` | 4 | 충분 |
| | 메신저 앱 | `software-social-messaging` | 4 | 개인용 질문 위주 |
| 소스코드 관리 | 개발 및 기술 | `software-development` | 1 | 전용 질문 1개 |
| 개발 협업 | DevOps 도구 | `software-development-devops` | 3 | 이슈 관리는 프로젝트 관리 쪽에 있음 |
| 데이터베이스 | 데이터베이스 | `software-development-databases` | 4 | DB 엔진 위주, 관리형 서비스 질문 없음 |
| 웹 배포 및 호스팅 | 호스팅, 클라우드 및 도메인 | `services-hosting` | 5 | 전통 호스팅 위주, 프런트엔드 배포 질문 없음 |
| | 웹사이트 빌더 | `software-ecommerce-sitebuilders` | 5 | 보조 |
| 테스트 및 품질관리 | 없음 | | 0 | **데이터 부족** |
| 개발 생산성 도구 | 코드 에디터 및 IDE | `software-development-ides` | 3 | 충분 |
| | AI 코딩 어시스턴트 | `software-ai-coding` | 3 | 충분 |
| | 웹 프레임워크 및 라이브러리 | `software-development-frameworks` | 3 | 충분 |
| | 노코드 및 로우코드 플랫폼 | `software-development-nocode` | 3 | 충분 |

소프트웨어 최상위 카테고리(`software`)에는 진행 중인 질문이 432개 있다. 위 표는 STACKFIT의 대상에 맞는 것만 골랐다.

## 데이터가 부족한 영역

- **테스트 및 품질관리**: "테스트", "QA"로 카테고리를 검색해도 결과가 0개다. Playwright는 4주 동안 4번 언급됐고, Cypress와 Jest는 0번이다. 추천 근거로 쓸 수 없다.
- **프런트엔드 배포**: Vercel(4주 33회)과 Netlify(17회)는 언급되지만 "프런트엔드를 어디에 배포할까"를 묻는 질문은 없다.
- **관리형 백엔드**: Supabase(6회)와 Firebase(8회)는 근거가 거의 없다.

이 영역은 화면에서 "GenRank 데이터 없음"으로 표시하고 다른 추천으로 채우지 않는다.

## 질문과 추천 결과

질문 40개를 조사했다. 모두 진행 중인 질문이다.

### 문서 작성 및 기획

**팀 협업에 가장 좋은 오피스 도구는?**

- Question Slug: `office-suites-team-collaboration-ko` · 카테고리: 오피스 및 문서 도구 (`software-productivity-office`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/office-suites-team-collaboration-ko>
- 이번 주 언급한 AI 수: Slack 5, Microsoft Teams 4, Google Workspace 4, Notion 4, 마이크로소프트 365 4, Asana 3
- AI별 첫 번째 언급: 마이크로소프트 365 / 없음 / Slack / Notion / Google Workspace / Slack

**가성비 좋은 오피스 소프트웨어는?**

- Question Slug: `office-suites-offer-value-price-ko` · 카테고리: 오피스 및 문서 도구 (`software-productivity-office`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/office-suites-offer-value-price-ko>
- 이번 주 언급한 AI 수: LibreOffice 4, WPS Office 4, Google Docs 4, 마이크로소프트 365 3, Microsoft 365 Personal 3, Google Sheets 3
- AI별 첫 번째 언급: LibreOffice / Microsoft Office 2024 / LibreOffice / WPS Office / LibreOffice / Microsoft Office 2024

**프레젠테이션 자료 만들기 좋은 툴 추천해 줘**

- Question Slug: `productivity-office-best-general-3` · 카테고리: 오피스 및 문서 도구 (`software-productivity-office`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-office-best-general-3>
- 이번 주 언급한 AI 수: 캔바 (Canva) 6, Gamma AI (감마) 6, PowerPoint 4, Google Slides 4, Miricanvas 3, Beautiful.ai 2
- AI별 첫 번째 언급: Gamma AI (감마) / Gamma AI (감마) / PowerPoint / Gamma AI (감마) / Gamma AI (감마) / Gamma AI (감마)

**학생에게 가장 좋은 노트 필기 앱은?**

- Question Slug: `note-taking-apps-students-ko` · 카테고리: 메모 및 노트 앱 (`software-productivity-notes`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/note-taking-apps-students-ko>
- 이번 주 언급한 AI 수: Microsoft OneNote 5, GoodNotes 5, Notion 5, Notability 4, Obsidian 3, Apple Notes 2
- AI별 첫 번째 언급: Microsoft OneNote / GoodNotes / Microsoft OneNote / GoodNotes / Notion / GoodNotes

**무료로 쓰기 좋은 메모 앱은?**

- Question Slug: `note-taking-apps-offer-features-free-ko` · 카테고리: 메모 및 노트 앱 (`software-productivity-notes`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/note-taking-apps-offer-features-free-ko>
- 이번 주 언급한 AI 수: Google Keep 6, Apple Notes 4, Microsoft OneNote 4, Notion 4, Obsidian 3, 이지메모 2
- AI별 첫 번째 언급: Google Keep / 이지메모 / Google Keep / Microsoft OneNote / Google Keep / Google Keep

**사내 위키로 쓰기 좋은 툴 뭐 있어?**

- Question Slug: `productivity-groupware-best-general-4` · 카테고리: 그룹웨어 및 협업툴 (`software-productivity-groupware`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-groupware-best-general-4>
- 이번 주 언급한 AI 수: Notion 6, Confluence 6, Slite 3, Jira 3, SharePoint 3, Outline 2
- AI별 첫 번째 언급: Notion / Notion / Notion / Notion / Notion / Notion


### 프로젝트 관리

**가장 좋은 프로젝트 관리 도구는?**

- Question Slug: `project-management-tools-ko` · 카테고리: 프로젝트 관리 도구 (`software-productivity-projects`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/project-management-tools-ko>
- 이번 주 언급한 AI 수: ClickUp 6, Asana 6, Jira 5, Notion 5, Trello 5, Monday.com 4
- AI별 첫 번째 언급: Asana / Asana / ClickUp / Asana / ClickUp / ClickUp

**소규모 팀에 가장 잘 맞는 프로젝트 관리 도구는?**

- Question Slug: `project-management-tools-small-teams-ko` · 카테고리: 프로젝트 관리 도구 (`software-productivity-projects`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/project-management-tools-small-teams-ko>
- 이번 주 언급한 AI 수: Trello 6, Asana 6, Notion 6, ClickUp 4, Jira 2, Linear 2
- AI별 첫 번째 언급: Asana / Trello / ClickUp / Trello / Notion / Notion

**예산이 적을 때 쓰기 좋은 가성비 프로젝트 관리 도구는?**

- Question Slug: `project-management-tools-offer-value-tight-budget-ko` · 카테고리: 프로젝트 관리 도구 (`software-productivity-projects`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/project-management-tools-offer-value-tight-budget-ko>
- 이번 주 언급한 AI 수: Trello 6, ClickUp 6, Asana 6, Notion 4, Jira 3, Monday.com 2
- AI별 첫 번째 언급: ClickUp / Notion / ClickUp / ClickUp / ClickUp / ClickUp

**개발팀 이슈 관리 툴은 뭐가 좋아?**

- Question Slug: `productivity-projects-best-general` · 카테고리: 프로젝트 관리 도구 (`software-productivity-projects`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-projects-best-general>
- 이번 주 언급한 AI 수: Jira 5, GitHub Issues 4, Linear 3, Notion 3
- AI별 첫 번째 언급: GitHub Issues / Jira / Jira / Jira / GitHub Issues / Jira


### 일정 관리

**간트 차트로 일정 관리하기 좋은 프로젝트 관리 툴 추천해 줘**

- Question Slug: `productivity-projects-best-general-2` · 카테고리: 프로젝트 관리 도구 (`software-productivity-projects`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-projects-best-general-2>
- 이번 주 언급한 AI 수: ClickUp 6, Monday.com 4, TeamGantt 4, GanttPRO 4, Asana 3, 플로우 3
- AI별 첫 번째 언급: GanttPRO / 플로우 / TeamGantt / ClickUp / GanttPRO / 플로우

**폰이랑 PC에서 같이 쓰기 좋은 일정 관리 앱 추천해 줘**

- Question Slug: `productivity-todo-best-general-3` · 카테고리: 할 일 및 일정 관리 (`software-productivity-todo`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-todo-best-general-3>
- 이번 주 언급한 AI 수: Google Calendar 6, TickTick 4, Todoist 4, Notion 3, 네이버 캘린더 3, TimeTree 2
- AI별 첫 번째 언급: Google Calendar / Google Calendar / Google Calendar / Google Calendar / Google Calendar / Google Calendar


### 디자인

**가장 좋은 UI/UX 디자인 도구는?**

- Question Slug: `ui-ux-design-tools-ko` · 카테고리: UI/UX 디자인 도구 (`software-creative-uidesign`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ui-ux-design-tools-ko>
- 이번 주 언급한 AI 수: 피그마 (Figma) 5, Sketch 3, Framer 3, Penpot 2, Google Stitch 2, Axure RP 2
- AI별 첫 번째 언급: 피그마 (Figma) / UI/UX Pro Max / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma)

**무료로 쓰기 좋은 UI 디자인 도구는?**

- Question Slug: `ui-design-tools-offer-free-plans-ko` · 카테고리: UI/UX 디자인 도구 (`software-creative-uidesign`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ui-design-tools-offer-free-plans-ko>
- 이번 주 언급한 AI 수: Penpot 6, 피그마 (Figma) 5, Uizard 4, Google Stitch 3, Lunacy 3, 캔바 (Canva) 2
- AI별 첫 번째 언급: 피그마 (Figma) / Google Stitch / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma)

**무료 또는 저렴하게 쓸 수 있는 그래픽 디자인 툴은?**

- Question Slug: `graphic-design-tools-free-budget-friendly-ko` · 카테고리: 그래픽 디자인 소프트웨어 (`software-creative-graphics`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/graphic-design-tools-free-budget-friendly-ko>
- 이번 주 언급한 AI 수: GIMP 6, 인크스케이프 (Inkscape) 6, 캔바 (Canva) 6, 피그마 (Figma) 6, Krita 5, Photopea 4
- AI별 첫 번째 언급: 캔바 (Canva) / 캔바 (Canva) / Affinity Suite / 캔바 (Canva) / 캔바 (Canva) / 캔바 (Canva)


### 프로토타이핑

**프로토타이핑에 가장 좋은 UX 디자인 도구는?**

- Question Slug: `ux-design-tools-prototyping-ko` · 카테고리: UI/UX 디자인 도구 (`software-creative-uidesign`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ux-design-tools-prototyping-ko>
- 이번 주 언급한 AI 수: 피그마 (Figma) 6, Framer 6, ProtoPie 5, Axure RP 3, UXPin 3, Sketch 3
- AI별 첫 번째 언급: 피그마 (Figma) / ProtoPie / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma) / 피그마 (Figma)

**온라인 화이트보드로 같이 회의하기 좋은 툴 추천해 줘**

- Question Slug: `productivity-groupware-best-general-5` · 카테고리: 그룹웨어 및 협업툴 (`software-productivity-groupware`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-groupware-best-general-5>
- 이번 주 언급한 AI 수: Miro 6, FigJam 5, Microsoft Whiteboard 3, Zoom Whiteboard 3, Excalidraw 2, Boardmix 2
- AI별 첫 번째 언급: FigJam / Miro / Miro / Miro / FigJam / Miro


### 팀 커뮤니케이션

**회사에서 쓰기 좋은 협업툴 추천해 줘**

- Question Slug: `productivity-best-general-3` · 카테고리: 그룹웨어 및 협업툴 (`software-productivity-groupware`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-best-general-3>
- 이번 주 언급한 AI 수: Slack 6, Notion 5, 플로우 5, 잔디 4, Microsoft Teams 3, Dooray! 3
- AI별 첫 번째 언급: 마이크로소프트 365 / Dooray! / Slack / Slack / Notion / Slack

**사내 메신저로 쓰기 좋은 앱 추천해 줘**

- Question Slug: `productivity-groupware-best-general-3` · 카테고리: 그룹웨어 및 협업툴 (`software-productivity-groupware`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/productivity-groupware-best-general-3>
- 이번 주 언급한 AI 수: Slack 6, Microsoft Teams 5, 잔디 5, 네이버웍스 5, 카카오워크 5, Daouoffice 3
- AI별 첫 번째 언급: 카카오워크 / 네이버웍스 / 잔디 / Slack / Slack / Slack

**가장 좋은 화상 회의 도구는?**

- Question Slug: `video-conferencing-tools-ko` · 카테고리: 화상 회의 도구 (`software-social-video`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/video-conferencing-tools-ko>
- 이번 주 언급한 AI 수: Microsoft Teams 6, Google Meet 6, Zoom 6, Cisco Webex 5, Jitsi Meet 4
- AI별 첫 번째 언급: Zoom / Zoom / Zoom / Zoom / Zoom / Zoom

**가성비 좋은 화상 회의 도구는?**

- Question Slug: `video-conferencing-tools-offer-value-money-ko` · 카테고리: 화상 회의 도구 (`software-social-video`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/video-conferencing-tools-offer-value-money-ko>
- 이번 주 언급한 AI 수: Google Meet 6, Zoom 5, Microsoft Teams 5, Jitsi Meet 4, 네이버 웨일온 2, Microsoft Teams Essentials 2
- AI별 첫 번째 언급: Microsoft Teams Essentials / Google Meet / Microsoft Teams / Google Meet / 네이버 웨일온 / Google Meet

**게임하면서 음성 채팅하기 좋은 앱 추천해 줘**

- Question Slug: `social-messaging-best-general-2` · 카테고리: 메신저 앱 (`software-social-messaging`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/social-messaging-best-general-2>
- 이번 주 언급한 AI 수: Discord 6, 팀스피크 4, 멈블 2
- AI별 첫 번째 언급: Discord / Discord / Discord / Discord / Discord / Discord


### 소스코드 관리

**소스 코드 관리하기 좋은 코드 저장소 서비스 추천해 줘**

- Question Slug: `development-best-general` · 카테고리: 개발 및 기술 (`software-development`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/development-best-general>
- 이번 주 언급한 AI 수: GitHub 6, GitLab 6, Bitbucket 6, Gitea 3, Forgejo 2, Azure DevOps 2
- AI별 첫 번째 언급: GitHub / GitHub / GitHub / GitHub / GitHub / GitHub


### 개발 협업·DevOps

**가장 좋은 DevOps 도구는?**

- Question Slug: `devops-tools-ko` · 카테고리: DevOps 도구 (`software-development-devops`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/devops-tools-ko>
- 이번 주 언급한 AI 수: Kubernetes 6, Terraform 5, GitHub Actions 5, GitLab CI/CD 5, ArgoCD 5, Prometheus 5
- AI별 첫 번째 언급: GitHub Actions / Azure DevOps / GitHub Actions / GitHub Actions / GitHub Actions / GitHub Actions

**비용 효율이 좋은 DevOps 도구는?**

- Question Slug: `devops-tools-cost-effective-ko` · 카테고리: DevOps 도구 (`software-development-devops`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/devops-tools-cost-effective-ko>
- 이번 주 언급한 AI 수: GitHub Actions 5, Jenkins 5, Prometheus 5, Terraform 4, Grafana 4, Docker 3
- AI별 첫 번째 언급: GitHub / Terraform / GitHub Actions / GitHub / GitHub Actions / Jenkins


### 데이터베이스

**무료 오픈소스 데이터베이스 중 가장 좋은 것은?**

- Question Slug: `free-open-source-databases-ko` · 카테고리: 데이터베이스 (`software-development-databases`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/free-open-source-databases-ko>
- 이번 주 언급한 AI 수: PostgreSQL 6, SQLite 6, MySQL 5, MariaDB 5, MongoDB 4, Valkey 3
- AI별 첫 번째 언급: PostgreSQL / SQLite / PostgreSQL / PostgreSQL / PostgreSQL / PostgreSQL

**가장 신뢰받는 데이터베이스는?**

- Question Slug: `trusted-databases-ko` · 카테고리: 데이터베이스 (`software-development-databases`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/trusted-databases-ko>
- 이번 주 언급한 AI 수: PostgreSQL 6, Oracle Database 5, MySQL 3, Microsoft SQL Server 3, MariaDB 3, MongoDB 2
- AI별 첫 번째 언급: PostgreSQL / PostgreSQL / PostgreSQL / PostgreSQL / PostgreSQL / Oracle Database


### 웹 배포 및 호스팅

**가장 좋은 웹 호스팅 업체는?**

- Question Slug: `web-hosting-providers-ko` · 카테고리: 호스팅, 클라우드 및 도메인 (`services-hosting`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/web-hosting-providers-ko>
- 이번 주 언급한 AI 수: Cafe24 6, Hostinger 5, Gabia 5, Dothome 5, SiteGround 4, Cloudways 3
- AI별 첫 번째 언급: Cafe24 / Hostinger / Hostinger / Cafe24 / Gabia / Cafe24

**개인 개발자가 쓰기 좋은 저렴한 클라우드 서버 추천해 줘**

- Question Slug: `hosting-best-general-3` · 카테고리: 호스팅, 클라우드 및 도메인 (`services-hosting`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/hosting-best-general-3>
- 이번 주 언급한 AI 수: Oracle Cloud 5, Vultr 4, DigitalOcean 4, Hetzner 4, GCP 2, Linode 2
- AI별 첫 번째 언급: Oracle Cloud / DigitalOcean / Hetzner / Oracle Cloud / Vultr / Oracle Cloud

**포트폴리오 사이트 만들기 좋은 툴 추천해 줘**

- Question Slug: `ecommerce-sitebuilders-best-general` · 카테고리: 웹사이트 빌더 (`software-ecommerce-sitebuilders`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ecommerce-sitebuilders-best-general>
- 이번 주 언급한 AI 수: Framer 6, Webflow 5, Wix 4, Adobe Portfolio 3, Notion 2, Squarespace 2
- AI별 첫 번째 언급: Framer / Kimi 앱 만들기 / Wix / Framer / 캔바 (Canva) / Framer


### 개발 생산성 도구

**소프트웨어 개발에 가장 좋은 도구는?**

- Question Slug: `tools-software-development-ko` · 카테고리: 개발 및 기술 (`software-development`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/tools-software-development-ko>
- 이번 주 언급한 AI 수: VS Code 6, Git 5, GitHub Copilot 5, IntelliJ IDEA 5, GitHub 5, Cursor 4
- AI별 첫 번째 언급: VS Code / GNU Emacs / VS Code / VS Code / VS Code / VS Code

**가장 좋은 코드 에디터와 IDE는?**

- Question Slug: `code-editors-ides-ko` · 카테고리: 코드 에디터 및 IDE (`software-development-ides`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/code-editors-ides-ko>
- 이번 주 언급한 AI 수: VS Code 6, IntelliJ IDEA 6, Cursor 5, PyCharm 4, Zed 4, Visual Studio 3
- AI별 첫 번째 언급: VS Code / VS Code / VS Code / VS Code / VS Code / VS Code

**개발자에게 좋은 무료 코드 에디터는?**

- Question Slug: `free-code-editors-developers-ko` · 카테고리: 코드 에디터 및 IDE (`software-development-ides`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/free-code-editors-developers-ko>
- 이번 주 언급한 AI 수: VS Code 6, Notepad++ 5, Zed 4, Cursor 3, Vim 3, GitHub Copilot 3
- AI별 첫 번째 언급: VS Code / VS Code / VS Code / VS Code / VS Code / VS Code

**개발자에게 가장 좋은 AI 코딩 어시스턴트는?**

- Question Slug: `ai-coding-assistants-developers-ko` · 카테고리: AI 코딩 어시스턴트 (`software-ai-coding`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ai-coding-assistants-developers-ko>
- 이번 주 언급한 AI 수: Cursor 6, GitHub Copilot 5, Claude Code 5, Cline 2, Codex (AI 코딩 에이전트) 2, Amazon Q Developer 2
- AI별 첫 번째 언급: Cursor / Cursor / Cursor / Cursor / Cursor / Cursor

**무료로 쓸 수 있는 AI 코딩 도구 추천해 줘**

- Question Slug: `ai-coding-best-general` · 카테고리: AI 코딩 어시스턴트 (`software-ai-coding`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ai-coding-best-general>
- 이번 주 언급한 AI 수: GitHub Copilot Free 5, Cursor 3, Ollama 3, Google Antigravity 3, Cline 3, Continue.dev 3
- AI별 첫 번째 언급: GitHub Copilot Free / GitHub Copilot Free / GitHub Copilot Free / Lovable / Google AI Studio / GitHub Copilot Free

**가장 좋은 웹 프레임워크는?**

- Question Slug: `web-frameworks-libraries-ko` · 카테고리: 웹 프레임워크 및 라이브러리 (`software-development-frameworks`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/web-frameworks-libraries-ko>
- 이번 주 언급한 AI 수: Next.js 6, FastAPI 5, Django 5, Flask 4, Spring Boot 3, React (소프트웨어) 3
- AI별 첫 번째 언급: Next.js / FastAPI / React (소프트웨어) / Next.js / React (소프트웨어) / FastAPI

**가장 좋은 노코드나 로우코드 플랫폼은?**

- Question Slug: `no-code-low-code-platforms-ko` · 카테고리: 노코드 및 로우코드 플랫폼 (`software-development-nocode`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/no-code-low-code-platforms-ko>
- 이번 주 언급한 AI 수: Bubble 6, Microsoft Power Apps 4, Glide 4, FlutterFlow 4, Mendix 4, OutSystems 3
- AI별 첫 번째 언급: Bubble / Bubble / Bubble / Bubble / Bubble / Bubble


### 보조: 파일 공유·회의 기록

**가장 좋은 클라우드 스토리지 서비스는?**

- Question Slug: `cloud-storage-file-sharing-services-ko` · 카테고리: 클라우드 스토리지 및 파일 공유 (`software-productivity-storage`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/cloud-storage-file-sharing-services-ko>
- 이번 주 언급한 AI 수: Google Drive 6, OneDrive 6, 드롭박스 5, 네이버 MYBOX 4, Apple iCloud 3, iCloud+ 2
- AI별 첫 번째 언급: Google Drive / Google Drive / Google Drive / Google Drive / Google Drive / Google Drive

**무료로 쓰기 좋은 AI 회의 어시스턴트는?**

- Question Slug: `ai-meeting-assistants-offer-free-plans-ko` · 카테고리: AI 회의 어시스턴트 (`software-ai-meetings`)
- 측정 주: 2026-12-20 · 응답: 6/6 · 원본: <https://www.genrank.com/ko-kr/q/ai-meeting-assistants-offer-free-plans-ko>
- 이번 주 언급한 AI 수: Fathom AI Notetaker 6, ClovaNote 5, Granola (앱) 5, Fireflies.ai 4
- AI별 첫 번째 언급: Fathom AI Notetaker / AnythingLLM / ClovaNote / Fathom AI Notetaker / ClovaNote / ClovaNote

## Entity ID 목록

위 질문에서 AI 2개 이상이 이번 주에 언급한 도구 155개다. 이 목록은 후보 풀이며 추천 목록이 아니다. ID가 병합되면 API가 301로 새 ID를 알려 준다.

| 소프트웨어 | Entity ID | Slug | 등장 영역 |
|---|---|---|---|
| Notion | `b25d897d-876e-49a3-9d7d-8425d4c26b31` | `notion-2` | 문서 작성 및 기획, 웹 배포 및 호스팅, 일정 관리, 팀 커뮤니케이션, 프로젝트 관리 |
| Asana | `3f449ebf-a96b-4bf9-95c8-3db2c8eca312` | `asana-2` | 문서 작성 및 기획, 일정 관리, 프로젝트 관리 |
| Framer | `7ddde2b4-d18f-42dc-9357-49cb790765b8` | `framer-2` | 디자인, 웹 배포 및 호스팅, 프로토타이핑 |
| Axure RP | `8e715d6f-2f74-4ec7-aa75-eeb27aff69b8` | `axure-rp-2` | 디자인, 프로토타이핑 |
| ClickUp | `c6a1e8b1-b940-419c-936e-e2e80b3f73f9` | `clickup-2` | 일정 관리, 프로젝트 관리 |
| GitHub | `54e6b576-d780-460f-a549-0443bb0d840e` | `github-2` | 개발 생산성 도구, 소스코드 관리 |
| Jira | `b5799f0c-739a-43f6-8b3f-21d0e4d1a232` | `jira-2` | 문서 작성 및 기획, 프로젝트 관리 |
| Microsoft Teams | `2f351d42-8643-4f94-93b5-e99b90523c1f` | `microsoft-teams-2` | 문서 작성 및 기획, 팀 커뮤니케이션 |
| Monday.com | `6da50b1e-9a36-4f4f-9019-79fc081c891b` | `monday-com-2` | 일정 관리, 프로젝트 관리 |
| Sketch | `b2be6420-f78f-48f6-813a-21dfea252e9a` | `sketch-2` | 디자인, 프로토타이핑 |
| Slack | `3bfde764-83aa-440c-9710-6e22b969a7dc` | `slack-2` | 문서 작성 및 기획, 팀 커뮤니케이션 |
| 캔바 (Canva) | `5eef8fe8-6671-4efd-a8d4-083eefecef35` | `캔바-canva` | 디자인, 문서 작성 및 기획 |
| 플로우 | `aa071307-2f0c-4c62-a487-18b267ab94a1` | `플로우` | 일정 관리, 팀 커뮤니케이션 |
| 피그마 (Figma) | `cd6b97e4-0790-45f3-97bc-b041bfa0d303` | `피그마-figma` | 디자인, 프로토타이핑 |
| Adobe Portfolio | `22821b5a-b50b-4047-a168-27e1ee3729bb` | `adobe-portfolio` | 웹 배포 및 호스팅 |
| Amazon Q Developer | `a6cad8e3-8950-49c4-a18f-ce2f90f9ef4d` | `amazon-q-developer-2` | 개발 생산성 도구 |
| Apple iCloud | `a3f1134b-072b-4047-b799-6e56022f7f93` | `apple-icloud` | 보조: 파일 공유·회의 기록 |
| Apple Notes | `5f76ddee-70a0-485b-b2ec-419643f76dfb` | `apple-notes-2` | 문서 작성 및 기획 |
| ArgoCD | `9739ffc1-0148-46bc-a605-d6ba32872637` | `argocd` | 개발 협업·DevOps |
| Azure DevOps | `c9ed0a13-bdfa-43ac-b945-d6a90412fdd0` | `azure-devops-2` | 소스코드 관리 |
| Beautiful.ai | `7f78c651-9f94-4dbf-b41f-158918f71466` | `beautiful-ai-2` | 문서 작성 및 기획 |
| Bitbucket | `c16f2351-b193-43ca-a2c0-4330040980d1` | `bitbucket-2` | 소스코드 관리 |
| Boardmix | `bd3fc5d1-bf38-4653-a9ea-c14a19d999e1` | `boardmix` | 프로토타이핑 |
| Bubble | `8d652753-ca8c-4d2c-8e13-7bb2040e205c` | `bubble-2` | 개발 생산성 도구 |
| Cafe24 | `bf96402c-cbc0-49fe-8046-cbb3e2024129` | `cafe24` | 웹 배포 및 호스팅 |
| Cisco Webex | `860e78d8-39bd-44d1-89f7-95a42f8f5891` | `cisco-webex` | 팀 커뮤니케이션 |
| Claude Code | `5925b79f-bc0e-4b87-b530-7128f88b24a3` | `claude-code-2` | 개발 생산성 도구 |
| Cline | `d4d614ba-da6f-4d0e-90bf-120f0c001455` | `cline` | 개발 생산성 도구 |
| Cloudways | `9fccf455-3dfb-415f-8785-af5b66006c37` | `cloudways` | 웹 배포 및 호스팅 |
| ClovaNote | `bffc32d9-a812-4a4c-8530-fb67543be829` | `clovanote` | 보조: 파일 공유·회의 기록 |
| Codex (AI 코딩 에이전트) | `cad74508-73bb-4d79-9e46-e988382d84ab` | `codex-ai-코딩-에이전트` | 개발 생산성 도구 |
| Confluence | `2e7b11b8-856f-4c6b-9bfa-f4d930397f1c` | `confluence-2` | 문서 작성 및 기획 |
| Continue.dev | `b7295c14-e0e0-44b4-bd91-8274db0a9fb6` | `continue-dev` | 개발 생산성 도구 |
| Cursor | `a88ab5bc-c3e4-4363-9fb6-decf1f3be4b1` | `cursor-2` | 개발 생산성 도구 |
| Daouoffice | `8bf800f4-357e-4d50-85a9-0b8d861126a1` | `daouoffice` | 팀 커뮤니케이션 |
| DigitalOcean | `161b85dc-f994-4241-962a-3136d16d1be5` | `digitalocean-2` | 웹 배포 및 호스팅 |
| Discord | `89ff02fd-cb2a-4610-8fe5-c5f2000d4996` | `discord-2` | 팀 커뮤니케이션 |
| Django | `0b7cfcd1-ee35-441e-b126-d2d476d16093` | `django` | 개발 생산성 도구 |
| Docker | `4f2d1b34-32b0-4734-915e-a6f00dfd3b1e` | `docker-2` | 개발 협업·DevOps |
| Dooray! | `29beaeac-7317-4272-bc06-8e1669cacb26` | `dooray` | 팀 커뮤니케이션 |
| Dothome | `78c0df99-474b-4a0c-8bdd-b8caa55e5c46` | `dothome` | 웹 배포 및 호스팅 |
| Excalidraw | `1e0e54eb-2bd6-4719-9f1b-ea5495e694c4` | `excalidraw-2` | 프로토타이핑 |
| FastAPI | `e438b23d-0dff-4799-8fc6-ccf6adae0533` | `fastapi` | 개발 생산성 도구 |
| Fathom AI Notetaker | `71ca7d29-ab4c-45b8-b14e-80da00a0cad0` | `fathom-ai-notetaker` | 보조: 파일 공유·회의 기록 |
| FigJam | `a0dbfb38-2399-4258-ac64-66550139cd62` | `figjam-2` | 프로토타이핑 |
| Fireflies.ai | `2bcb802b-eb7e-4388-9cad-84eaf71ee710` | `fireflies-ai-2` | 보조: 파일 공유·회의 기록 |
| Flask | `84d15696-ca78-40d0-95b0-14c751cf1271` | `flask` | 개발 생산성 도구 |
| FlutterFlow | `1c3e6012-a945-49a1-a46a-0e7f3edd6e1a` | `flutterflow-2` | 개발 생산성 도구 |
| Forgejo | `aac200d0-e508-4764-bf38-de18a1a5993c` | `forgejo-2` | 소스코드 관리 |
| Gabia | `4437b2a3-e70e-4b04-81d7-54fe9fd6b7e9` | `gabia` | 웹 배포 및 호스팅 |
| Gamma AI (감마) | `9234e8cb-993b-4dbf-a9b5-a073d8dcb4d8` | `gamma-ai-감마` | 문서 작성 및 기획 |
| GanttPRO | `33c48ac5-6ae4-4256-9398-62b67bfbfac2` | `ganttpro` | 일정 관리 |
| GCP | `96138636-84a8-4b79-b149-3e41293d7805` | `gcp` | 웹 배포 및 호스팅 |
| GIMP | `2b168882-60b9-447d-b2a0-ee611196ef65` | `gimp-2` | 디자인 |
| Git | `08103bc0-d7e4-4cb0-a0eb-c5d147813800` | `git-2` | 개발 생산성 도구 |
| Gitea | `5cfb8f83-cb71-416c-b208-85c5f6833d3b` | `gitea-2` | 소스코드 관리 |
| GitHub Actions | `3ee4c775-b798-47a3-9b72-ede5027fc791` | `github-actions-2` | 개발 협업·DevOps |
| GitHub Copilot | `dc6f6650-ac6c-4842-b976-c0142383fd09` | `github-copilot-2` | 개발 생산성 도구 |
| GitHub Copilot Free | `21088e0a-1178-45e3-8de7-0b9d8a24cd73` | `github-copilot-free` | 개발 생산성 도구 |
| GitHub Issues | `92eeaaa6-5767-4a09-98cb-f237d5db74e4` | `github-issues` | 프로젝트 관리 |
| GitLab | `f37025e1-88da-47dc-bdaf-3c2fb5753806` | `gitlab-2` | 소스코드 관리 |
| GitLab CI/CD | `6cac798c-6038-4882-90c0-4a0682e2cf58` | `gitlab-ci-cd` | 개발 협업·DevOps |
| Glide | `1cdaf9f0-b928-416f-a09d-83d8677805d8` | `glide` | 개발 생산성 도구 |
| GoodNotes | `4e4803a9-c31e-4930-8f63-8e64571b3391` | `goodnotes-2` | 문서 작성 및 기획 |
| Google Antigravity | `78ed5670-0b5c-455c-8694-ec940f7dca60` | `google-antigravity-2` | 개발 생산성 도구 |
| Google Calendar | `49869474-0106-4346-8dc4-6aa87e1fc7d1` | `google-calendar-2` | 일정 관리 |
| Google Docs | `4affb924-be1c-4339-94c1-2445cde1f6bc` | `google-docs` | 문서 작성 및 기획 |
| Google Drive | `3d76714c-7f29-452c-820b-1a2ecf22353c` | `google-drive-2` | 보조: 파일 공유·회의 기록 |
| Google Keep | `43f7fa86-90c8-4523-931a-9a71a523cfc5` | `google-keep-2` | 문서 작성 및 기획 |
| Google Meet | `25a04365-b02f-426a-8bb7-23182f616e7c` | `google-meet-2` | 팀 커뮤니케이션 |
| Google Sheets | `09036efc-4976-4281-9496-aa331d513e57` | `google-sheets-2` | 문서 작성 및 기획 |
| Google Slides | `f60e2b4d-b215-45d3-93be-51e5d666de55` | `google-slides-2` | 문서 작성 및 기획 |
| Google Stitch | `9b8ec7a8-3960-4a21-b522-a51f6d77d35d` | `google-stitch-2` | 디자인 |
| Google Workspace | `6e8d1c03-31ec-4332-82c8-083428d786eb` | `google-workspace-2` | 문서 작성 및 기획 |
| Grafana | `c663c326-6cca-45cb-99f1-f321cd4b0155` | `grafana-2` | 개발 협업·DevOps |
| Granola (앱) | `5d92c1a7-aaaa-4200-b268-9b23ffb86e95` | `granola-ai-meeting-notes-app` | 보조: 파일 공유·회의 기록 |
| Hetzner | `5a7726d9-8935-4ab0-94a9-b6d2460f4037` | `hetzner-2` | 웹 배포 및 호스팅 |
| Hostinger | `2acaac82-2ac5-46b4-98ba-cdd80ae5d2c1` | `hostinger-2` | 웹 배포 및 호스팅 |
| iCloud+ | `33735af4-4cd9-4bd3-8f72-17a20952f10a` | `icloud-apple-s-premium-cloud-subscription` | 보조: 파일 공유·회의 기록 |
| IntelliJ IDEA | `47da5356-740e-4344-8214-41dfce9c4227` | `intellij-idea-2` | 개발 생산성 도구 |
| Jenkins | `1a387a8a-7ba4-47b4-b209-c97f93d29ca2` | `jenkins-2` | 개발 협업·DevOps |
| Jitsi Meet | `1b53fd87-2588-4156-a2d6-07b331e59e84` | `jitsi-meet-2` | 팀 커뮤니케이션 |
| Krita | `99bc87d8-f924-47ae-9f37-ab00911dcf4a` | `krita-2` | 디자인 |
| Kubernetes | `85d7987a-6f75-4e18-8c34-8adc00c54473` | `kubernetes-2` | 개발 협업·DevOps |
| LibreOffice | `11852761-06de-416e-b0e3-1cb364c8bdce` | `libreoffice-2` | 문서 작성 및 기획 |
| Linear | `1067649b-c6bc-46ae-bad4-075b0aa484dd` | `linear-2` | 프로젝트 관리 |
| Linode | `0761d009-3f42-4de7-8bbd-2d6b8f2fa842` | `linode-2` | 웹 배포 및 호스팅 |
| Lunacy | `769b2c17-8f5b-4b94-9a5e-e0185bf65e1e` | `lunacy` | 디자인 |
| MariaDB | `1e9f55f2-31cd-48a8-a47e-0c4bcb8f4dc8` | `mariadb` | 데이터베이스 |
| Mendix | `005d452b-3eb9-470d-9ba4-a74d0710860b` | `mendix-2` | 개발 생산성 도구 |
| Microsoft 365 Personal | `4c244dfb-dfba-411c-b5c0-93b95a31d74d` | `microsoft-365-personal` | 문서 작성 및 기획 |
| Microsoft OneNote | `17aa4e92-a78c-41c8-a9cd-c70449ea2081` | `microsoft-onenote-2` | 문서 작성 및 기획 |
| Microsoft Power Apps | `3fa70f4f-17fc-44ae-aa59-9f9931e5d347` | `microsoft-power-apps-2` | 개발 생산성 도구 |
| Microsoft SQL Server | `ce894d88-77a7-47c4-8b6a-50cb9d2f4aec` | `microsoft-sql-server-2` | 데이터베이스 |
| Microsoft Teams Essentials | `61959dca-0d13-4de0-b29b-e74aaa02d173` | `microsoft-teams-essentials-2` | 팀 커뮤니케이션 |
| Microsoft Whiteboard | `d423c6cd-25bb-42b0-8aba-16847e9700e2` | `microsoft-whiteboard` | 프로토타이핑 |
| Miricanvas | `b6c5c111-5747-4a08-a6f9-5a0193045fa1` | `miricanvas` | 문서 작성 및 기획 |
| Miro | `adc4977d-0781-438c-bbb0-a058aefa643e` | `miro-2` | 프로토타이핑 |
| MongoDB | `9f3b1127-fb2c-41c6-b34c-98af06444a7b` | `mongodb-2` | 데이터베이스 |
| MySQL | `24079494-075f-44db-8a91-16773212ac37` | `mysql` | 데이터베이스 |
| Next.js | `2264cad7-b385-49fe-ad46-105f6e9447f9` | `next-js-2` | 개발 생산성 도구 |
| Notability | `31adbbe5-85f3-4ef6-af5d-43ec18cc7d07` | `notability-2` | 문서 작성 및 기획 |
| Notepad++ | `8a97d2b8-f969-4127-aa07-5111f8cd3884` | `notepad-2` | 개발 생산성 도구 |
| Obsidian | `724dcc43-2858-48ad-976d-ec226f0db602` | `obsidian-2` | 문서 작성 및 기획 |
| Ollama | `9b8b87ed-6267-4933-8dd4-0b9a597a4a79` | `ollama` | 개발 생산성 도구 |
| OneDrive | `08124969-f67b-4586-ae08-42c2e4076c92` | `onedrive-2` | 보조: 파일 공유·회의 기록 |
| Oracle Cloud | `c06ae90c-afab-43c2-8471-4970f58c1e56` | `oracle-cloud-2` | 웹 배포 및 호스팅 |
| Oracle Database | `2ea999a6-ce79-47dc-addc-dce07f364d63` | `oracle-database-2` | 데이터베이스 |
| Outline | `acea5944-f5bb-4b9e-a94e-1486be90aaca` | `outline` | 문서 작성 및 기획 |
| OutSystems | `3d5c66d7-7d89-46cd-824f-e889448bc28e` | `outsystems-2` | 개발 생산성 도구 |
| Penpot | `cbcac546-1402-406a-a0f9-1e1395c71322` | `penpot-2` | 디자인 |
| Photopea | `88cd50a2-5481-4e9c-91ba-472322e33f29` | `photopea-2` | 디자인 |
| PostgreSQL | `b0666fae-dd1a-426c-9fbb-1cb3d6725cd8` | `postgresql` | 데이터베이스 |
| PowerPoint | `5ae34d84-b51c-43a4-89a2-b5f2e98a2e01` | `powerpoint-2` | 문서 작성 및 기획 |
| Prometheus | `1981d44f-214e-43b0-b07e-6640ac06c440` | `prometheus-2` | 개발 협업·DevOps |
| ProtoPie | `7c7e0ab5-0233-4469-b0ca-7068233f2cc2` | `protopie-2` | 프로토타이핑 |
| PyCharm | `6999b54d-5611-41e4-b813-121a8be39f6e` | `pycharm-2` | 개발 생산성 도구 |
| React (소프트웨어) | `8015516a-f390-4f6a-ade7-49f1eb677e30` | `react-javascript-library` | 개발 생산성 도구 |
| SharePoint | `5a908897-4a46-499a-a1cd-0858ed124bb9` | `sharepoint-2` | 문서 작성 및 기획 |
| SiteGround | `986dc079-2c02-42ae-b254-ea621e568e6f` | `siteground-2` | 웹 배포 및 호스팅 |
| Slite | `0ba3c716-9345-48d3-b720-fdbb1eb1279f` | `slite-2` | 문서 작성 및 기획 |
| Spring Boot | `144b0394-87eb-458e-b64e-4f031f9ec5c7` | `spring-boot` | 개발 생산성 도구 |
| SQLite | `4a197ca1-d8bd-4721-9cd3-ce9a9407904e` | `sqlite` | 데이터베이스 |
| Squarespace | `2dc9b32a-6b75-4f65-acc3-6610e7ee9c1e` | `squarespace-2` | 웹 배포 및 호스팅 |
| TeamGantt | `30691fd1-a11b-43b5-82ec-03deea7189d2` | `teamgantt` | 일정 관리 |
| Terraform | `771d1663-1b14-4ad3-b560-1cc4ced61907` | `terraform-2` | 개발 협업·DevOps |
| TickTick | `866e1329-180d-4e58-a50f-0f5a11fa8ba2` | `ticktick-2` | 일정 관리 |
| TimeTree | `77b2ae91-a926-40af-be10-4d9440c56ccb` | `timetree` | 일정 관리 |
| Todoist | `8d02ad98-fed8-4701-9d1f-c7e32d785d41` | `todoist-2` | 일정 관리 |
| Trello | `a570423b-9719-430b-8a3a-2cd814e43524` | `trello-2` | 프로젝트 관리 |
| Uizard | `fc65cf14-067d-4c3f-ae38-2096e1852dec` | `uizard-2` | 디자인 |
| UXPin | `f206c77d-570a-49ed-b87f-adb1fbe26474` | `uxpin-2` | 프로토타이핑 |
| Valkey | `41007131-1882-4c9f-88d8-379564e57afa` | `valkey` | 데이터베이스 |
| Vim | `165b71f2-7a83-47a1-92f0-5145d8f65562` | `vim-2` | 개발 생산성 도구 |
| Visual Studio | `861ec4b4-2a21-4286-bc31-a3b13de8e0c4` | `visual-studio` | 개발 생산성 도구 |
| VS Code | `cfaa1f7a-568b-4dc7-926b-16b1b8cc6785` | `vs-code` | 개발 생산성 도구 |
| Vultr | `43d0da71-8be8-4e4a-b7b5-9f5c6c0c232d` | `vultr-2` | 웹 배포 및 호스팅 |
| Webflow | `1e97f60c-4a48-4b0c-aaaa-62ffc36728f1` | `webflow-2` | 웹 배포 및 호스팅 |
| Wix | `7720095d-6188-47b0-b31c-9a2fe452d185` | `wix-2` | 웹 배포 및 호스팅 |
| WPS Office | `456aae33-593a-4094-9b60-0c080f6990c6` | `wps-office-2` | 문서 작성 및 기획 |
| Zed | `04df24eb-32ce-4046-a6ca-395f20db4ede` | `zed-2` | 개발 생산성 도구 |
| Zoom | `ff8ca5e5-48cb-4204-b8f6-62cfd643c9ff` | `zoom-2` | 팀 커뮤니케이션 |
| Zoom Whiteboard | `ae822ea0-7ce5-4bb2-906e-f1b5481586cc` | `zoom-whiteboard` | 프로토타이핑 |
| 네이버 MYBOX | `122f1a16-0261-4e0b-ba12-02d71df4e77b` | `네이버-mybox` | 보조: 파일 공유·회의 기록 |
| 네이버 웨일온 | `07d45ccc-0014-498f-b4df-1aaa8bc2d84c` | `네이버-웨일온` | 팀 커뮤니케이션 |
| 네이버 캘린더 | `7ea91f15-a8e2-4eb8-b8d8-c2ace27944dd` | `네이버-캘린더` | 일정 관리 |
| 네이버웍스 | `e3f614a1-fffb-4105-ac52-d72fb408fe87` | `네이버웍스` | 팀 커뮤니케이션 |
| 드롭박스 | `35934fd8-ab6d-4249-9ae6-576324e4b4fc` | `드롭박스` | 보조: 파일 공유·회의 기록 |
| 마이크로소프트 365 | `41439cc2-9183-45b7-8710-8699033b528d` | `마이크로소프트-365` | 문서 작성 및 기획 |
| 멈블 | `55bfe991-a675-4ab4-9da4-4ece84f3cc89` | `멈블` | 팀 커뮤니케이션 |
| 이지메모 | `898367e4-21d8-43a5-b3e3-6585e2ab51cf` | `이지메모` | 문서 작성 및 기획 |
| 인크스케이프 (Inkscape) | `b961318c-48cd-40fa-8e9d-ecb1a399f5f4` | `인크스케이프-inkscape` | 디자인 |
| 잔디 | `06ce01ce-1750-4f64-b70f-73f22ff21958` | `잔디` | 팀 커뮤니케이션 |
| 카카오워크 | `878fd972-3732-4fb5-9740-8b9cfcffdb80` | `카카오워크` | 팀 커뮤니케이션 |
| 팀스피크 | `fe70ab27-c573-4d00-98eb-9e0b18aadfac` | `팀스피크` | 팀 커뮤니케이션 |
