import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
const FONT_BASE = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/public/static";

const fonts = new Map<string, Promise<ArrayBuffer>>();

function font(weight: "Bold" | "Regular") {
  let p = fonts.get(weight);
  if (!p) {
    p = fetch(`${FONT_BASE}/Pretendard-${weight}.otf`, { cache: "no-store" }).then((res) => res.arrayBuffer());
    fonts.set(weight, p);
  }
  return p;
}

export async function ogCard({ kicker, title, lines }: { kicker: string; title: string; lines: string[] }) {
  const [bold, regular] = await Promise.all([font("Bold"), font("Regular")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", padding: "72px 80px", fontFamily: "Pretendard" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#0d9373", fontWeight: 700 }}>{kicker}</div>
          <div style={{ fontSize: title.length > 18 ? 60 : 76, fontWeight: 700, color: "#0d0d0d", marginTop: 20, lineHeight: 1.2 }}>{title}</div>
          {lines.map((l) => (
            <div key={l} style={{ fontSize: 34, color: "#3a3a3a", marginTop: 18, fontWeight: 400 }}>{l}</div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#6b6b6b", fontWeight: 400 }}>
          <div>mentioned-by-ai.vercel.app</div>
          <div style={{ fontWeight: 700, color: "#0d0d0d" }}>출처: GenRank.com</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Pretendard", data: bold, weight: 700, style: "normal" }, { name: "Pretendard", data: regular, weight: 400, style: "normal" }] },
  );
}
