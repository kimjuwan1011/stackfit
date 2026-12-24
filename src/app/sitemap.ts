import type { MetadataRoute } from "next";
import { AUDITS, CAPABILITIES, SNAPSHOT, TOOLS } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = (dates: string[]) => [...dates].sort().at(-1);
  const synced = SNAPSHOT.fetchedAt.slice(0, 10);
  const pages: [string, string | undefined][] = [
    ["", synced],
    ["/builder", undefined],
    ["/audit", synced],
    ["/tools", latest(TOOLS.flatMap((t) => t.sources.map((s) => s.checkedAt)))],
    ["/methodology", undefined],
    ["/about", undefined],
    ...AUDITS.map((a): [string, string] => [`/audit/${a.id}`, a.checkedAt]),
    ...TOOLS.map((t): [string, string | undefined] => [`/tools/${t.slug}`, latest(t.sources.map((s) => s.checkedAt))]),
    ...CAPABILITIES.map((c): [string, string] => [`/categories/${c.id}`, synced]),
    ...SNAPSHOT.questions.map((q): [string, string] => [`/questions/${q.slug}`, synced]),
  ];
  return pages.map(([path, lastModified]) => ({ url: `${SITE_URL}${path}`, lastModified }));
}
