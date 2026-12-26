import { expect, SCHOOL, test } from "./helpers";

const h1 = "h1";

test("1~5, 12. 메인에서 조건을 정해 조합까지 만든다", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(h1)).toHaveText("AI가 추천한 도구, 우리 팀도 쓸 수 있을까요?");
  await page.getByRole("link", { name: "기능까지 직접 고르기" }).click();
  await expect(page).toHaveURL(/\/builder/);

  await page.getByText("해커톤", { exact: true }).click();
  await page.getByLabel("팀 인원", { exact: true }).fill("5");
  await page.getByLabel("프로젝트 기간", { exact: true }).fill("2");
  await page.getByRole("button", { name: "10만원", exact: true }).click();
  await page.getByRole("checkbox", { name: /화상 회의/ }).check();
  await page.getByRole("link", { name: "조합 검사하기" }).click();

  await expect(page).toHaveURL(/\/result\?.*team=5.*budget=100000.*months=2/);
  await expect(page.locator(h1)).toContainText("기능을");
  await expect(page.getByText("해커톤, 5명, 2개월, 예산 100,000원")).toBeVisible();
  await expect(page.getByRole("heading", { name: "추천 조합" })).toBeVisible();
});

test("기능을 모두 끄면 진행을 막고 이유를 알려 준다", async ({ page }) => {
  await page.goto("/builder");
  await expect(page.getByRole("group", { name: "필요한 기능" })).toBeVisible();
  for (const box of await page.getByRole("group", { name: "필요한 기능" }).getByRole("checkbox").all()) await box.uncheck();
  await expect(page.getByRole("button", { name: "조합 검사하기" })).toBeDisabled();
  await expect(page.getByText("필요한 기능을 하나 이상 고르세요.")).toBeVisible();
});

test("6. 세 가지 조합을 비교한다", async ({ page }) => {
  await page.goto("/result?v=1&type=startup&team=5&budget=1500000&months=6&fn=project.docs.design.chat.video.repo.deploy&biz=1&pub=0&free=0");
  await expect(page.locator(h1)).toHaveText("7개 기능을 160,644원으로 채웠어요");
  await page.getByText("도구 통합형", { exact: true }).click();
  await expect(page.locator(h1)).toHaveText("7개 기능을 642,576원으로 채웠어요");
  await page.getByText("AI 근거 중심형", { exact: true }).click();
  await expect(page.locator(h1)).toHaveText("7개 기능을 1,475,917원으로 채웠어요");
  await expect(page).toHaveURL(/evidence/);
});

test("7~9. 인원, 예산, 기간을 바꾸면 바로 다시 계산하고 되돌릴 수 있다", async ({ page }) => {
  await page.goto(SCHOOL);
  await expect(page.locator(h1)).toHaveText("5개 기능을 0원으로 채웠어요");
  await page.getByLabel("팀 인원", { exact: true }).fill("11");
  await expect(page).toHaveURL(/team=11/);
  await expect(page.getByRole("heading", { name: /조합에서 \d개 기능이 바뀌었어요/ })).toBeVisible();
  await page.getByRole("button", { name: "프로젝트 기간 늘리기" }).click();
  await expect(page).toHaveURL(/months=4/);
  await page.getByRole("button", { name: "50만원", exact: true }).click();
  await expect(page).toHaveURL(/budget=500000/);
  await expect(page.getByText("팀 4명에서 11명, 기간 3개월에서 4개월, 예산 0원에서 500,000원")).toBeVisible();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await expect(page).toHaveURL(/team=4&budget=0&months=3/);
});

test("10~11. Asana를 넣으면 영향이 나오고, 빼면 다시 짠다", async ({ page }) => {
  await page.goto(SCHOOL);
  await page.getByRole("button", { name: "다른 도구 보기" }).first().click();
  const dialog = page.getByRole("dialog", { name: "프로젝트 관리 후보" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("2명까지 쓸 수 있는데 팀은 4명이에요.")).toBeVisible(); // 안 맞는 도구도 이유와 함께 보여 준다
  await dialog.getByRole("button", { name: "Asana 넣기" }).click();

  await expect(page).toHaveURL(/pin=project_asana/);
  await expect(page.getByRole("heading", { name: "Asana는 이 조건에 안 맞아요" })).toBeVisible();
  await expect(page.locator(h1)).toHaveText("예산보다 216,709원 더 들어요");
  await page.getByRole("button", { name: "Asana 빼고 다시 짜기" }).click();
  await expect(page.locator(h1)).toHaveText("5개 기능을 0원으로 채웠어요");
  await expect(page.getByRole("heading", { name: "뺀 도구" })).toBeVisible();
  await page.getByRole("button", { name: "다시 넣기" }).click();
  await expect(page.getByRole("heading", { name: "뺀 도구" })).toHaveCount(0);

  await page.getByRole("button", { name: "고정", exact: true }).first().click();
  await expect(page.getByText("고정함")).toBeVisible();
  await page.getByRole("button", { name: "고정 풀기" }).click();
  await expect(page.getByText("고정함")).toHaveCount(0);
});

test("13~14. 도구 상세로 가고, GenRank 질문과 공식 자료 링크가 있다", async ({ page }) => {
  await page.goto(SCHOOL);
  await page.getByText("고른 이유와 제한").first().click();
  const question = page.getByRole("link", { name: /소규모 팀에 가장 잘 맞는 프로젝트 관리 도구는/ });
  await expect(question).toHaveAttribute("href", "https://www.genrank.com/ko-kr/q/project-management-tools-small-teams-ko");
  await expect(question).toHaveAttribute("rel", /noopener/);
  await expect(page.getByText(/GenRank\.com.*2026년 12월 20일 주 측정/).first()).toBeVisible();

  await page.getByRole("link", { name: "Trello", exact: true }).first().click();
  await expect(page).toHaveURL(/\/tools\/trello$/);
  await expect(page.getByRole("heading", { name: "요금제와 제한" })).toBeVisible();
  await page.getByRole("link", { name: "우리 팀 조건으로 검사하기" }).click();
  await expect(page).toHaveURL(/pin=project_trello/);
});

test("15~16, 23. 링크를 복사해 다시 열고 새로고침해도 같은 결과다", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${SCHOOL}&pin=project_trello&x=notion`);
  const title = await page.locator(h1).innerText();
  await page.getByRole("button", { name: "링크 복사" }).click();
  await expect(page.getByText("복사했어요")).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  const other = await context.newPage();
  await other.goto(url);
  await expect(other.locator(h1)).toHaveText(title);
  await expect(other.getByText("고정함")).toBeVisible();
  await other.reload();
  await expect(other.locator(h1)).toHaveText(title);
});

test("15. 폰에서는 공유 창으로 보내고, 공유 창이 없으면 복사한다", async ({ page, context, isMobile }) => {
  const share = page.getByRole("button", { name: "팀에 보내기" });
  if (!isMobile) {
    await page.goto(SCHOOL);
    await expect(share).toBeHidden();
    return;
  }
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: async (d: ShareData) => { document.title = `${d.title}|${d.url}`; } });
  });
  await page.goto(SCHOOL);
  await share.click();
  await expect.poll(() => page.title()).toMatch(/^5개 기능을 0원으로 채웠어요\|https?:\/\/.*\/result\?v=1&type=school/);
  await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await share.click();
  await expect(page.getByText("복사했어요")).toBeVisible();
});

test("예산을 직접 입력하고, 잘못 쳐도 엉뚱한 값이 남지 않는다", async ({ page }) => {
  await page.goto(SCHOOL);
  const custom = page.getByRole("button", { name: "직접 입력" });
  const budget = page.getByLabel("전체 예산");
  await expect(custom).toHaveAttribute("aria-pressed", "false");
  await custom.click();
  await expect(budget).toBeFocused();
  await page.keyboard.type("350000");
  await expect(budget).toHaveValue("350,000");
  await expect(page).toHaveURL(/budget=350000&/);
  await expect(custom).toHaveAttribute("aria-pressed", "true");
  await custom.click();
  await page.keyboard.type("200000000");
  await expect(page.getByText("0원부터 1억 원 사이로 입력하세요.")).toBeVisible();
  await budget.blur();
  await expect(budget).toHaveValue("100,000,000");
  await budget.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press("Backspace");
  await budget.blur();
  await expect(budget).toHaveValue("0");
});

test("예산이 남으면 이유와 더 쓰면 나아지는 점을 알려 준다", async ({ page }) => {
  await page.goto(SCHOOL.replace("budget=0", "budget=500000"));
  await expect(page.getByText("무료 요금제로 다 채워져서 예산을 쓰지 않았어요.")).toBeVisible();
  await expect(page.getByText(/192,773원을 쓰면 도구를 2개까지 줄일 수 있어요/)).toBeVisible();
  await page.getByRole("button", { name: "그 조합 보기" }).click();
  await expect(page.locator(h1)).toHaveText("5개 기능을 192,773원으로 채웠어요");
  await expect(page.getByRole("button", { name: "그 조합 보기" })).toHaveCount(0);
});

test("AI가 많이 언급했지만 막히는 도구를 고르지 않아도 먼저 보여 준다", async ({ page }) => {
  await page.goto(SCHOOL);
  const trap = page.getByRole("region", { name: "AI가 많이 말한 Asana를 골랐다면 막혔어요" });
  await expect(trap.getByText("AI 답변 30개 중 22개가 언급")).toBeVisible();
  await expect(trap.getByText("Trello", { exact: true })).toBeVisible();
  await page.goto(SCHOOL.replace("team=4", "team=2")); // 2명이면 Asana 무료로 된다
  await expect(page.getByRole("heading", { name: "추천 조합" })).toBeVisible();
  await expect(trap).toHaveCount(0);
});

test("확인하지 못한 인원 제한과 어울리지 않는 기능을 통과로 표시하지 않는다", async ({ page }) => {
  await page.goto("/result?v=1&type=startup&team=30&budget=0&months=3&fn=project.chat&biz=1&pub=0&free=1&pin=project_github.chat_teams");
  await expect(page.getByText("공식 안내에 인원 제한이 적혀 있지 않아요. 가입 전에 확인해 보세요.").first()).toBeVisible();
  await expect(page.getByText("코드 저장소 안에서 쓰는 기능이에요. 코드를 다루지 않는 팀에는 안 맞을 수 있어요.").first()).toBeVisible();
  await expect(page.getByText("직접 확인할 도구").locator("..")).toContainText("2개");
});

test("17. 최근 조합을 남기고 지운다", async ({ page }) => {
  await page.goto(SCHOOL);
  await expect.poll(() => page.evaluate(() => localStorage.length), { timeout: 5_000 }).toBe(1);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "학교 팀 프로젝트, 4명, 3개월, 예산 0원" })).toBeVisible();
  await page.getByRole("button", { name: "모두 지우기" }).click();
  await expect(page.getByRole("heading", { name: "최근에 본 조합" })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("17. 브라우저 저장소가 막혀 있어도 계산은 된다", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("막힘", "SecurityError"); } });
  });
  await page.goto(SCHOOL);
  await expect(page.locator(h1)).toHaveText("5개 기능을 0원으로 채웠어요");
  await page.waitForTimeout(1_800); // 저장을 시도하는 시점을 지나도 오류가 없어야 한다
  await page.goto("/builder");
  await expect(page.locator(h1)).toHaveText("어떤 프로젝트인가요?");
});

test("18. 예산이 모자라면 얼마가 필요한지 알려 준다", async ({ page }) => {
  await page.goto("/result?v=1&type=startup&team=5&budget=10000&months=6&fn=project.docs.deploy&biz=1&pub=0&free=1");
  await expect(page.locator(h1)).toHaveText("3개 중 2개 기능만 채울 수 있어요");
  await expect(page.getByText(/전체 예산을 [\d,]+원으로 늘리면 모두 채울 수 있어요/)).toBeVisible();
  await page.getByRole("button", { name: "후보와 이유 보기" }).click();
  await expect(page.getByRole("dialog", { name: "웹 배포 후보" })).toBeVisible();
});

test("19. 맞는 도구가 없으면 그렇다고 말한다", async ({ page }) => {
  await page.goto("/result?v=1&type=design&team=5&budget=0&months=3&fn=design&biz=0&pub=1&free=1&x=figma.penpot");
  await expect(page.locator(h1)).toHaveText("1개 중 0개 기능만 채울 수 있어요");
  await expect(page.getByText("조건에 맞는 도구를 찾지 못했어요.")).toBeVisible();
});

test("21. 모바일 메뉴를 열고 이동한다", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.getByRole("navigation", { name: "주 메뉴" }).getByRole("link", { name: "AI 답변 검사" }).click();
  await expect(page).toHaveURL(/\/audit$/);
  await expect(page.getByRole("button", { name: "메뉴 열기" })).toHaveAttribute("aria-expanded", "false");
});

test("22. 키보드만으로 조합을 만들고 후보 창을 닫는다", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("/builder");
  await page.getByRole("radio", { name: /학교 팀 프로젝트/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /해커톤/ })).toBeChecked();
  await page.getByRole("link", { name: "조합 검사하기" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/type=hackathon/);
  const open = page.getByRole("button", { name: "다른 도구 보기" }).first();
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("검사 기록에서 원문과 공식 자료를 확인하고 조합으로 넘어간다", async ({ page }) => {
  await page.goto("/audit");
  await page.getByRole("link", { name: /Asana.*무료 플랜 인원/ }).first().click();
  await expect(page.locator(h1)).toHaveText("Asana 무료 플랜 인원");
  await expect(page.locator("blockquote").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Asana Personal 플랜 안내/ })).toHaveAttribute("href", /asana\.com/);
  await page.getByRole("link", { name: "Asana 넣고 조합 검사하기" }).click();
  await expect(page.getByRole("heading", { name: "Asana는 이 조건에 안 맞아요" })).toBeVisible();
});

test("뒤로를 누르면 고르던 조건이 그대로 남아 있다", async ({ page }) => {
  const back = page.getByRole("link", { name: "뒤로", exact: true });
  await page.goto("/");
  await expect(back).toHaveCount(0);

  await page.goto("/builder");
  const team = page.getByRole("textbox", { name: "팀 인원" });
  await team.fill("7");
  await page.getByRole("link", { name: "조합 검사하기" }).click();
  await expect(page).toHaveURL(/\/result\?.*team=7/);
  await page.getByRole("button", { name: "팀 인원 늘리기" }).click();
  await expect(page).toHaveURL(/team=8/);
  await back.click();
  await expect(page).toHaveURL(/\/builder$/);
  await expect(team).toHaveValue("7");
});

test("공유 링크로 바로 연 화면에서 뒤로를 누르면 상위 화면으로 간다", async ({ context }) => {
  for (const [from, to] of [
    [SCHOOL, /\/builder$/],
    ["/tools/discord", /\/tools$/],
    ["/audit/zoom-free-limit", /\/audit$/],
    ["/methodology", /\/$/],
  ] as const) {
    const page = await context.newPage();
    await page.goto(from);
    await page.getByRole("link", { name: "뒤로", exact: true }).click();
    await expect(page).toHaveURL(to);
    await page.close();
  }
});

test("인원과 기간을 버튼으로 고르면 못 쓰는 무료 요금제를 바로 알려 준다", async ({ page }) => {
  await page.goto("/builder");
  const team = page.getByRole("group", { name: "팀 인원 고르기" });
  await expect(page.getByText("4명이면 Asana 무료(2명까지)는 못 써요.")).toBeVisible();
  await team.getByRole("button", { name: "20명" }).click();
  await expect(page.getByRole("textbox", { name: "팀 인원" })).toHaveValue("20");
  await expect(page.getByText("20명이면 Asana, Trello, Jira, Confluence 무료는 인원이 넘어서 못 써요.")).toBeVisible();
  await page.getByRole("button", { name: "6개월", exact: true }).click();
  await expect(page.getByText("Slack 무료는 90일 지난 대화를 볼 수 없어요.")).toBeVisible();
  await expect(page.getByRole("list", { name: "고른 기능" }).getByRole("listitem")).toHaveCount(5);
});

test("메인에서 팀원을 추가하면 무료 한도를 넘은 도구가 빠지고 다른 도구가 들어온다", async ({ page }) => {
  await page.goto("/");
  const sim = page.getByRole("region", { name: "팀원이 한 명씩 늘면" });
  const asana = sim.getByRole("listitem").filter({ hasText: "Asana" });
  await expect(asana).toContainText("통과");
  await sim.getByRole("button", { name: "팀원 추가" }).click();
  await expect(asana).toContainText("불충족");
  await expect(sim.getByText("3명부터 Asana 대신 들어가요.")).toBeVisible();
  await sim.getByRole("radio", { name: "11명" }).check();
  await expect(sim.getByText("11명부터 Trello 대신 들어가요.")).toBeVisible();
  await sim.getByRole("link", { name: "11명 조합 전체 보기" }).click();
  await expect(page).toHaveURL(/\/result\?.*team=11/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("시뮬레이터 조건을 바꾸면 우리 팀 조건으로 다시 검사하고 맨 위 조건도 같이 바뀐다", async ({ page }) => {
  await page.goto("/");
  const sim = page.getByRole("region", { name: "팀원이 한 명씩 늘면" });
  await sim.getByRole("textbox", { name: "전체 예산" }).fill("500000");
  await sim.getByRole("radio", { name: "4명" }).check();
  const asana = sim.getByRole("listitem").filter({ hasText: "Asana" });
  await expect(asana).toContainText("Starter 요금제, 3개월 216,709원");
  await expect(asana).toContainText("통과");
  await sim.getByRole("combobox", { name: "프로젝트 유형" }).selectOption("디자인 협업");
  await expect(page.getByRole("radio", { name: /^디자인 협업/ })).toBeChecked();
  await sim.getByRole("combobox", { name: "볼 기능" }).selectOption("UI 디자인");
  await expect(sim.getByRole("listitem").filter({ hasText: "Figma" })).toBeVisible();
  await sim.getByRole("link", { name: "4명 조합 전체 보기" }).click();
  await expect(page).toHaveURL(/type=design&team=4&budget=200000/);
});
