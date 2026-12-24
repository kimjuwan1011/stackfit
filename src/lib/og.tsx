import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (weight: string) =>
  readFile(join(process.cwd(), `node_modules/pretendard/dist/public/static/Pretendard-${weight}.otf`));
const fonts = Promise.all([font("Medium"), font("Bold")]);

/** 카드마다 실제 검사 내용을 넣는다. rows의 색은 판정과 같다. */
export async function ogImage({ label, title, rows }: { label: string; title: string; rows: { left: string; right: string; color: string }[] }) {
  const [medium, bold] = await fonts;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F6F7F9",
          color: "#141B2D",
          padding: "56px 64px",
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}>
          <span style={{ fontWeight: 700 }}>STACKFIT</span>
          <span style={{ color: "#596477" }}>{label}</span>
        </div>
        <div style={{ display: "flex", fontSize: 56, fontWeight: 700, lineHeight: 1.25, letterSpacing: -1, wordBreak: "keep-all" }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", background: "#FFFFFF", border: "1px solid #DDE1E8", borderRadius: 8 }}>
          {rows.map((row, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "16px 28px",
                fontSize: 28,
                borderTop: i === 0 ? "none" : "1px solid #DDE1E8",
              }}
            >
              <span>{row.left}</span>
              <span style={{ color: row.color, fontWeight: 700 }}>{row.right}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#596477" }}>추천은 AI가. 결정은 데이터로. · AI 답변 출처: GenRank.com</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Pretendard", data: medium, weight: 500 },
        { name: "Pretendard", data: bold, weight: 700 },
      ],
    },
  );
}
