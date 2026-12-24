import { expect, test as base } from "@playwright/test";

export const SCHOOL =
  "/result?v=1&type=school&team=4&budget=0&months=3&fn=project.docs.slides.chat.video&biz=0&pub=1&free=1";

/** 모든 테스트에서 콘솔 오류와 외부 요청을 함께 감시한다. */
export const test = base.extend<{ watch: { errors: string[]; external: string[] } }>({
  watch: [
    async ({ page, baseURL }, use) => {
      const errors: string[] = [];
      const external: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("request", (r) => {
        const url = new URL(r.url());
        if (url.protocol.startsWith("http") && url.origin !== new URL(baseURL!).origin) external.push(r.url());
      });
      await use({ errors, external });
      expect(errors, "콘솔 오류").toEqual([]);
      expect(external, "브라우저가 외부로 보낸 요청").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
