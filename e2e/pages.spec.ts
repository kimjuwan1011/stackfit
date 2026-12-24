import AxeBuilder from "@axe-core/playwright";
import { expect, SCHOOL, test } from "./helpers";

const PAGES = [
  "/", "/builder", SCHOOL, `${SCHOOL}&pin=project_asana`, "/audit", "/audit/asana-free-members-budget",
  "/tools", "/tools/notion", "/categories/project", "/questions/project-management-tools-small-teams-ko",
  "/methodology", "/about",
];

for (const width of [1440, 768, 390, 320]) {
  for (const path of PAGES) {
    test(`${width}px ${path.replace(/\?.*?(&pin.*)?$/, "$1")}: 가로 넘침, 접근성, 제목`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }
}
