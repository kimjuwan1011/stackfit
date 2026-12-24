import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;
/** 배포된 주소를 검사할 때만 넣는다. 예: E2E_BASE_URL=https://example.vercel.app npm run e2e */
const remote = process.env.E2E_BASE_URL;
const proxy = remote && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  timeout: remote ? 45_000 : 15_000,
  reporter: "list",
  use: { baseURL: remote ?? `http://localhost:${PORT}`, proxy, locale: "ko-KR", trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } }, testMatch: /flow/ },
  ],
  // 배포와 같은 조건으로 보려고 개발 서버가 아니라 프로덕션 빌드를 띄운다. 먼저 npm run build가 필요하다.
  webServer: remote ? undefined : { command: `npx next start -p ${PORT}`, port: PORT, reuseExistingServer: true },
});
