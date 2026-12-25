import Link from "next/link";
import { CAPABILITIES, TOOLS } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";
import { memberText, toolCapabilities } from "@/lib/plan-text";

export const metadata = pageMetadata(
  "/tools",
  "협업 도구 무료 인원과 요금 비교",
  `Notion, Asana, Figma, Slack 등 협업 도구 ${TOOLS.length}개의 무료 인원, 저장공간, 유료 가격을 공식 자료로 정리했어요.`,
);

export default function ToolsPage() {
  return (
    <div className="shell py-8 lg:py-12">
      <h1 className="text-[1.625rem] leading-snug sm:text-3xl">도구 {TOOLS.length}개의 공식 조건</h1>
      <p className="mt-2 max-w-2xl text-muted">
        공식 요금 페이지와 도움말에서 확인한 무료 조건이에요. 원문을 열지 못한 도구는 따로 표시했어요.
      </p>
      <div className="sheet mt-6 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="hidden border-b border-line text-xs text-muted md:table-header-group">
            <tr>
              <th scope="col" className="px-5 py-2.5 font-medium">도구</th>
              <th scope="col" className="px-4 py-2.5 font-medium">할 수 있는 일</th>
              <th scope="col" className="px-4 py-2.5 font-medium">무료 인원</th>
              <th scope="col" className="px-4 py-2.5 font-medium">무료 사용량</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {TOOLS.map((tool) => {
              const free = tool.plans.find((p) => !p.price);
              const opened = tool.sources.some((s) => s.method !== "search_index");
              return (
                <tr key={tool.slug} className="block px-4 py-3 md:table-row md:p-0">
                  <th scope="row" className="block font-medium md:table-cell md:px-5 md:py-3">
                    <Link href={`/tools/${tool.slug}`} className="link">
                      {tool.name}
                    </Link>
                  </th>
                  <td className="block text-muted md:table-cell md:px-4 md:py-3">
                    {toolCapabilities(tool)
                      .map((id) => CAPABILITIES.find((c) => c.id === id)?.name)
                      .join(", ")}
                  </td>
                  <td className="block md:table-cell md:px-4 md:py-3">
                    <span className="text-xs text-muted md:hidden">무료 인원 </span>
                    {free ? memberText(free) : "무료 없음"}
                  </td>
                  <td className="block md:table-cell md:px-4 md:py-3">
                    {opened ? (free?.usageCaps[0]?.text ?? "") : <span className="text-check">원문을 열지 못해 확인 필요</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <nav aria-label="기능별로 보기" className="mt-8">
        <h2 className="text-xl">기능별로 보기</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5">
          {CAPABILITIES.map((c) => (
            <li key={c.id}>
              <Link href={`/categories/${c.id}`} className="link inline-block py-2 text-sm">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
