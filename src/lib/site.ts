import "server-only";

function siteUrl() {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
/** 서버에서만 쓴다. 사이트맵, canonical, 공유 이미지 주소의 기준이다. */
export const SITE_URL = siteUrl();
