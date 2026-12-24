import Link from "next/link";
import { ExternalLink } from "@/components/external";
import { Button } from "@/components/ui/button";
import { GENRANK_HOME } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/about",
  "STACKFIT 소개",
  "STACKFIT은 AI가 추천한 도구의 이용 조건을 공식 자료로 검사하고 팀에 맞는 조합을 짜 주는 무료 서비스예요.",
);

export default function AboutPage() {
  return (
    <div className="shell max-w-[720px] py-8 lg:py-12">
      <h1 className="text-[1.625rem] leading-snug sm:text-3xl">추천은 AI가. 결정은 데이터로.</h1>
      <div className="mt-5 space-y-4">
        <p>
          팀 프로젝트를 시작하면 제일 먼저 &ldquo;무슨 툴 쓸까?&rdquo;를 정해요. AI에게 물으면 이름은 바로 나와요. 그런데 가입하고 나서야 무료
          인원이 2명이라는 걸 알게 되기도 해요.
        </p>
        <p>
          STACKFIT은 그 사이를 메워요. AI 답변에 나온 조건이 지금도 맞는지 공식 자료로 검사하고, 팀 인원과 예산에 맞는 도구만으로 조합을 짜요.
          맞지 않는 도구가 있으면 그 자리를 무엇으로 채울지까지 계산해요.
        </p>
        <h2 className="pt-4 text-xl">이런 때 쓰세요</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>팀이 정해진 날, 단톡방에서 쓸 도구를 정할 때</li>
          <li>해커톤 전날, 기획부터 배포까지 계정을 만들어 둘 때</li>
          <li>팀원이 늘어서 무료 요금제로 계속 갈 수 있는지 궁금할 때</li>
        </ul>
        <h2 className="pt-4 text-xl">저장하는 정보</h2>
        <p>
          로그인이 없고, 입력한 조건을 서버에 저장하지 않아요. 조건은 주소에 담기고, 최근에 본 조합은 이 브라우저에만 남아요. 목록에서 언제든
          지울 수 있어요.
        </p>
        <h2 className="pt-4 text-xl">자료 출처</h2>
        <p>
          AI 답변은 <ExternalLink href={GENRANK_HOME}>GenRank.com</ExternalLink>의 공개 API로 받았고, 요금과 제한은 각 서비스의 공식 페이지에서
          확인했어요. STACKFIT은 GenRank와 소개된 서비스들의 공식 제휴 서비스가 아니에요. 자세한 방법은{" "}
          <Link href="/methodology" className="link">검사 기준</Link>에 있어요.
        </p>
      </div>
      <Button asChild className="mt-8">
        <Link href="/builder">우리 팀 조합 만들기</Link>
      </Button>
    </div>
  );
}
