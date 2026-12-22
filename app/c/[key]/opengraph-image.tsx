import { api, weekLabel } from "@/lib/genrank";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "분야별 AI 추천 결과";

export default async function Image({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  try {
    const r = await api.rankings(key);
    return ogCard({
      kicker: "AI가 추천하는 곳",
      title: r.category.name_ko,
      lines: [r.rankings.slice(0, 3).map((x) => x.name).join(", "), `${weekLabel(r.week_start) ?? ""} 상위 3곳`.trim()],
    });
  } catch {
    return ogCard({ kicker: "AI 추천 진단", title: "AI가 추천하는 곳과 읽는 곳", lines: [] });
  }
}
