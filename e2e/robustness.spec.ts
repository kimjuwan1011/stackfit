import { expect, SCHOOL, test } from "./helpers";

const BAD: [string, string, string][] = [
  ["조건 없음", "/result", "아직 정한 조건이 없어요"],
  ["다른 버전", SCHOOL.replace("v=1", "v=9"), "예전 형식의 링크예요"],
  ["음수 인원", SCHOOL.replace("team=4", "team=-4"), "링크를 읽을 수 없어요"],
  ["지나친 인원", SCHOOL.replace("team=4", "team=999999999"), "링크를 읽을 수 없어요"],
  ["지수 표기", SCHOOL.replace("budget=0", "budget=1e9"), "링크를 읽을 수 없어요"],
  ["없는 기능", SCHOOL.replace("fn=project", "fn=__proto__"), "링크를 읽을 수 없어요"],
  ["없는 도구 고정", `${SCHOOL}&pin=project_evil`, "링크를 읽을 수 없어요"],
  ["스크립트 주입", `${SCHOOL}&pin=project_<script>alert(1)</script>`, "링크를 읽을 수 없어요"],
  ["너무 긴 주소", `${SCHOOL}&note=${"a".repeat(3_000)}`, "링크를 읽을 수 없어요"],
];

for (const [name, url, title] of BAD) {
  test(`조작된 링크: ${name}`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.getByRole("link", { name: "조건 정하기" })).toBeVisible();
  });
}

test("깨진 최근 기록은 무시한다", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("stackfit:recent:v1", '[{"id":1,"search":"<img onerror=alert(1)>"}]'));
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("heading", { name: "최근에 본 조합" })).toHaveCount(0);
});

test("20. GenRank가 막혀도 모든 화면이 저장된 자료로 나온다", async ({ page }) => {
  await page.route(/genrank\.com/, (r) => r.abort());
  for (const path of ["/", "/audit", "/categories/project", SCHOOL]) {
    await page.goto(path);
    await expect(page.getByText(/2026년 12월 20일 주 측정/).first()).toBeVisible();
  }
});

for (const path of ["/nope", "/tools/nope", "/audit/nope", "/categories/nope", "/questions/nope"]) {
  test(`없는 주소는 404: ${path}`, async ({ page, watch }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("페이지를 찾을 수 없어요");
    watch.errors.length = 0; // 404 응답 자체가 콘솔에 찍히는 것은 정상
  });
}

test("경로를 조작한 주소는 열리지 않는다", async ({ page, watch }) => {
  // 로컬에서는 앱이 404를, Vercel에서는 앱에 닿기 전에 400이나 403을 준다.
  const res = await page.goto("/questions/..%2f..%2fv2");
  expect([400, 403, 404]).toContain(res?.status());
  watch.errors.length = 0;
});

test("화면 오류가 나면 안내와 다시 시도를 보여 준다", async ({ page, watch }) => {
  await page.addInitScript(() => {
    const original = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = () => { throw new Error("검사용 오류"); };
    Object.assign(window, { restore: () => (Number.prototype.toLocaleString = original) });
  });
  await page.goto(SCHOOL);
  await expect(page.locator("h1")).toHaveText("화면을 보여 주지 못했어요");
  await expect(page.locator("main")).not.toContainText("검사용 오류");
  await page.evaluate(() => (window as unknown as { restore: () => void }).restore());
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect(page.locator("h1")).toContainText("채웠어요");
  watch.errors.length = 0;
});

for (const path of ["/", SCHOOL]) {
  test(`JS가 준비되기 전에는 입력이 잠겨 있다: ${path.slice(0, 7)}`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(path);
    await expect(page.getByLabel("팀 인원", { exact: true })).toBeDisabled();
    // JS 없이도 내용은 읽을 수 있다
    await expect(page.locator("h1")).toBeVisible();
    await context.close();
  });
}

test("없는 검사 기록의 공유 이미지는 404", async ({ request }) => {
  expect((await request.get("/audit/nope/opengraph-image")).status()).toBe(404);
});
