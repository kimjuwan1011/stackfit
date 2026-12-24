// 주요 화면을 네 가지 폭으로 찍어 qa/screenshots/{폭}/에 저장한다.
// 실행: npm run build && npm run start -- -p 3210, 그다음 node qa/screenshots.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = "http://localhost:3210";
const SCHOOL = "/result?v=1&type=school&team=4&budget=0&months=3&fn=project.docs.slides.chat.video&biz=0&pub=1&free=1";
const PAGES = {
  home: "/",
  builder: "/builder",
  result: SCHOOL,
  "result-impact": `${SCHOOL}&pin=project_asana`,
  audit: "/audit",
  "audit-detail": "/audit/asana-free-members-budget",
  tools: "/tools",
  "tool-detail": "/tools/notion",
  category: "/categories/project",
  question: "/questions/project-management-tools-small-teams-ko",
  methodology: "/methodology",
  about: "/about",
  "not-found": "/nope",
};

const browser = await chromium.launch();
await Promise.all(
  [1440, 768, 390, 320].map(async (width) => {
    mkdirSync(new URL(`screenshots/${width}/`, import.meta.url), { recursive: true });
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, isMobile: width < 700, hasTouch: width < 700 });
    const shot = (name, fullPage = true) =>
      page.screenshot({ path: new URL(`screenshots/${width}/${name}.jpg`, import.meta.url).pathname, type: "jpeg", quality: 72, fullPage });
    for (const [name, path] of Object.entries(PAGES)) {
      await page.goto(BASE + path, { waitUntil: "networkidle" });
      await shot(name);
    }
    // 눌러야 보이는 상태
    await page.goto(BASE + SCHOOL, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "다른 도구 보기" }).first().click();
    await page.getByRole("dialog").waitFor();
    await shot("state-alternatives", false);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "50만원", exact: true }).click();
    for (let i = 0; i < 7; i++) await page.getByRole("button", { name: "팀 인원 늘리기" }).click();
    await page.getByText("고른 이유와 제한").first().click();
    await shot("state-changed");
    if (width < 768) {
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "메뉴 열기" }).click();
      await shot("state-menu", false);
    }
    await page.close();
  }),
);
await browser.close();
