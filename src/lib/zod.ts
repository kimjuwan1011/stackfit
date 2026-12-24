// 브라우저에서 쓰는 Zod. 기본 "zod"는 번역 파일까지 함께 받아 압축해도 95KB라 mini를 쓴다.
// 서버와 스크립트의 데이터 검증은 기본 "zod"를 그대로 쓴다.
import * as z from "zod/mini";

// Zod는 속도를 높이려고 new Function을 시도한다. 우리 CSP가 이를 막아 브라우저에 위반 기록이 남으므로 끈다.
z.config({ jitless: true });

export { z };
