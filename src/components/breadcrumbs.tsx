import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Breadcrumbs({ trail, current }: { trail: { href: string; label: string }[]; current: string }) {
  return (
    <>
      <nav aria-label="현재 위치" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-x-2">
          {trail.map((t) => (
            <li key={t.href} className="flex items-center gap-2">
              <Link href={t.href} className="py-1 hover:text-primary">
                {t.label}
              </Link>
              <span aria-hidden>/</span>
            </li>
          ))}
          <li aria-current="page">{current}</li>
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            ...trail.map((t, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: t.label,
              item: `${SITE_URL}${t.href}`,
            })),
            { "@type": "ListItem", position: trail.length + 1, name: current },
          ],
        }}
      />
    </>
  );
}
