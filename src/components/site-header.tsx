"use client";

import { ArrowLeft, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/builder", label: "조합 만들기", match: ["/builder", "/result"] },
  { href: "/audit", label: "AI 답변 검사", match: ["/audit", "/questions"] },
  { href: "/tools", label: "도구", match: ["/tools", "/categories"] },
  { href: "/methodology", label: "검사 기준", match: ["/methodology"] },
];

const isUnder = (pathname: string, match: string[]) =>
  match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isCurrent = (match: string[]) => isUnder(pathname, match);

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-surface"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <div className="shell flex h-14 items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          {pathname !== "/" && <BackLink pathname={pathname} onNavigate={() => setOpen(false)} />}
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight" onClick={() => setOpen(false)}>
            <Logo />
            STACKFIT
          </Link>
        </div>
        <nav aria-label="주 메뉴" className="hidden h-full gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.match) ? "page" : undefined}
              className={cn(
                "flex items-center border-b-2 border-transparent px-3 text-sm text-muted hover:text-ink",
                isCurrent(item.match) && "border-primary font-medium text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen(!open)}
          className="-mr-2 grid size-11 place-items-center md:hidden"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      <nav id="mobile-nav" aria-label="주 메뉴" hidden={!open} className="border-t border-line md:hidden">
        <ul className="shell py-2">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isCurrent(item.match) ? "page" : undefined}
                className={cn("flex h-12 items-center", isCurrent(item.match) && "font-semibold text-primary")}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** 이 탭에서 처음 연 화면 */
const entry = typeof window === "undefined" ? null : window.location.pathname;

/** canGoBack은 앞 화면이 이 사이트일 때만 true다. 이 기능이 없는 브라우저에서는 처음 연 화면을 벗어났는지로 본다. */
function cameFromInside(pathname: string) {
  const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
  return navigation?.canGoBack ?? pathname !== entry;
}

/**
 * 사이트 안에서 온 길이 있으면 그 화면으로 돌아간다. 공유 링크로 바로 들어왔으면 돌아갈 곳이 없거나
 * 다른 사이트로 나가 버리므로 상위 화면으로 보낸다.
 */
function BackLink({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const router = useRouter();
  const section = NAV.find((item) => isUnder(pathname, item.match));
  const parent = section && section.href !== pathname ? section.href : "/";
  return (
    <Link
      href={parent}
      onClick={(e) => {
        onNavigate();
        if (e.metaKey || e.ctrlKey || e.shiftKey || !cameFromInside(pathname)) return;
        e.preventDefault();
        router.back();
      }}
      className="-ml-2 flex h-11 min-w-11 items-center justify-center gap-1 px-2 text-sm text-muted hover:text-primary"
    >
      <ArrowLeft className="size-5 md:size-4" aria-hidden />
      <span className="sr-only md:not-sr-only">뒤로</span>
    </Link>
  );
}

/** 층층이 쌓은 도구 중 하나가 자리에 맞지 않는 모양 */
function Logo() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      <rect x="1" y="2" width="14" height="4" rx="1" className="fill-ink" />
      <rect x="5" y="8" width="14" height="4" rx="1" className="fill-primary" />
      <rect x="1" y="14" width="14" height="4" rx="1" className="fill-ink" />
    </svg>
  );
}
