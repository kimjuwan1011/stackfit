import { expect, SCHOOL, test } from "./helpers";

test("사이트맵의 모든 주소가 열리고 메타 정보가 서로 다르다", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(paths.length).toBeGreaterThan(70);
  const seen = { title: new Set<string>(), description: new Set<string>() };
  const links = new Set<string>();
  await Promise.all(
    paths.map(async (path) => {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();
      const pick = (re: RegExp) => html.match(re)?.[1] ?? "";
      const title = pick(/<title>(.*?)<\/title>/);
      const description = pick(/<meta name="description" content="(.*?)"/);
      expect(title, path).not.toBe("");
      expect(description.length, path).toBeGreaterThan(20);
      expect(seen.title.has(title), `중복 제목 ${path}: ${title}`).toBe(false);
      expect(seen.description.has(description), `중복 설명 ${path}`).toBe(false);
      seen.title.add(title);
      seen.description.add(description);
      expect(new URL(pick(/<link rel="canonical" href="(.*?)"/)).pathname, path).toBe(path);
      for (const tag of ["og:title", "og:image", "twitter:card"]) expect(html, `${path} ${tag}`).toContain(`"${tag}"`);
      expect(html.match(/<h1/g)?.length, path).toBe(1);
      expect(html, path).toContain("GenRank.com");
      for (const m of html.matchAll(/<a [^>]*href="(\/[^"#]*)"/g)) links.add(m[1].replaceAll("&amp;", "&"));
      for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
    }),
  );
  await Promise.all([...links].map(async (l) => expect((await request.get(l)).status(), `내부 링크 ${l}`).toBe(200)));
});

test("결과 화면은 색인하지 않고, robots와 llms.txt가 있다", async ({ request }) => {
  expect(await (await request.get(SCHOOL)).text()).toContain('content="noindex, follow"');
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  expect(await (await request.get("/llms.txt")).text()).toContain("# STACKFIT");
  for (const image of ["/opengraph-image", "/audit/asana-free-members-budget/opengraph-image"]) {
    const res = await request.get(image);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});

test("공유 카드에 링크의 실제 결과와 조건이 담긴 주소가 들어간다", async ({ request }) => {
  const head = async (path: string, userAgent: string) =>
    (await (await request.get(path, { headers: { "user-agent": userAgent } })).text()).split("</head>")[0].replaceAll("&amp;", "&");
  for (const ua of ["facebookexternalhit/1.1; kakaotalk-scrap/1.0", "Mozilla/5.0 (Linux; Android 16)"]) {
    const ok = await head(SCHOOL, ua);
    expect(ok).toContain('property="og:title" content="4명, 3개월: 5개 기능을 0원으로 채웠어요"');
    expect(ok).toContain("Trello, Google Docs·Slides, Slack, Google Meet.");
    expect(ok.match(/property="og:url" content="[^"]*(\/result[^"]*)"/)?.[1]).toBe(SCHOOL);
    expect(ok).toContain("noindex");
    const bad = await head("/result?v=1&team=<script>", ua);
    expect(bad).toContain('property="og:title" content="우리 팀 도구 조합 검사 결과"');
    expect(bad).not.toContain("<script>\"");
  }
});

test("보안 헤더가 붙고 응답에 비밀 이름이 없다", async ({ request }) => {
  const res = await request.get(SCHOOL);
  const headers = res.headers();
  expect(headers["content-security-policy"]).toContain("connect-src 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
  expect(await res.text()).not.toMatch(/GENRANK_API_KEY|Authorization|Bearer/);
});
