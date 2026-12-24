import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // server-only는 React 서버 환경 밖에서 불러오면 오류를 던지므로 테스트에서만 빈 모듈로 바꾼다.
      "server-only": new URL("./node_modules/server-only/empty.js", import.meta.url).pathname,
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
