// Git에 올라갈 파일과 브라우저로 나가는 번들에 GenRank API 키가 없는지 검사한다.
// 키 값은 출력하지 않는다. 브라우저 번들까지 보려면 먼저 `npm run build`를 실행한다.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const KEY_PATTERN = /grk_[A-Za-z0-9]{32,}/;
const PUBLIC_NAME = /NEXT_PUBLIC_GENRANK\w*\s*[=:]/;

const envText = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const actualKey = envText.match(/^GENRANK_API_KEY=(.+)$/m)?.[1]?.trim();

const gitFiles = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .split("\n")
  .filter((file) => file && existsSync(file));

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  );
// .next/static은 브라우저 JS·CSS, .next/server/app은 미리 만든 HTML·RSC를 담는다.
const browserFiles = [".next/static", ".next/server/app"]
  .filter((dir) => existsSync(dir))
  .flatMap(walk);

const problems = [];
if (gitFiles.includes(".env.local")) problems.push(".env.local이 Git 대상에 포함됨");
for (const file of [...gitFiles, ...browserFiles]) {
  const text = readFileSync(file, "utf8");
  if (KEY_PATTERN.test(text) || (actualKey && text.includes(actualKey))) {
    problems.push(`${file}: API 키로 보이는 문자열`);
  }
  if (!file.endsWith(".md") && PUBLIC_NAME.test(text)) {
    problems.push(`${file}: NEXT_PUBLIC_ 접두사가 붙은 GenRank 변수`);
  }
}

console.log(`Git 대상 ${gitFiles.length}개, 빌드 산출물 ${browserFiles.length}개 검사`);
console.log(actualKey ? "실제 키 값과 대조함" : ".env.local에 키가 없어 형식만 검사함");
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("노출된 키 없음");
