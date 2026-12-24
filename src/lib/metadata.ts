import type { Metadata } from "next";

// 하위 화면이 openGraph를 따로 정하면 루트의 그림 정보가 사라지므로 직접 넣는다.
// 전용 그림이 있는 화면은 opengraph-image 파일이 이 값을 덮어쓴다.
const image = { url: "/opengraph-image", width: 1200, height: 630, alt: "AI가 추천한 도구, 우리 팀도 쓸 수 있을까요?" };

/** 화면마다 제목, 설명, canonical, 공유 정보를 같은 방식으로 만든다. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "ko_KR", siteName: "STACKFIT", url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
