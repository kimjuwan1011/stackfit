import Link from "next/link";
import { GenRankSource } from "@/components/genrank-source";
import { CAPABILITIES } from "@/lib/data";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="shell grid gap-8 py-10 text-sm md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div className="max-w-md">
          <p className="font-semibold">추천은 AI가. 결정은 데이터로.</p>
          <p className="mt-2 text-muted">
            AI 언급 수는 AI가 답변에서 이름을 말한 횟수예요. 제품의 품질이나 순위를 뜻하지 않아요. 요금과
            조건은 바뀔 수 있으니 가입 전에 공식 페이지를 한 번 더 확인하세요.
          </p>
          <GenRankSource className="mt-4" />
        </div>
        <nav aria-label="기능별 도구">
          <p className="font-semibold">기능별 도구</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-6 md:grid-cols-1">
            {CAPABILITIES.map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.id}`} className="inline-block py-1.5 text-muted hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="서비스 안내">
          <p className="font-semibold">안내</p>
          <ul className="mt-2">
            {[
              ["/audit", "AI 답변 검사"],
              ["/methodology", "검사 기준"],
              ["/about", "소개"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-block py-1.5 text-muted hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
