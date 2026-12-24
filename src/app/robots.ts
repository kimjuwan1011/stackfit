import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// /result는 막지 않는다. 막으면 검색엔진이 noindex 표시를 읽지 못한다.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
