import { api, weekLabel } from "@/lib/genrank";
import { totalsBySurface } from "@/lib/insight";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "브랜드 AI 추천 진단 결과";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const o = await api.overview(id);
    const totals = totalsBySurface(o.questions.filter((q) => q.status === "active"));
    const reached = totals.filter((t) => t.mentions > 0).length;
    const answered = totals.reduce((s, t) => s + t.trials, 0);
    const mentioned = totals.reduce((s, t) => s + t.mentions, 0);
    return ogCard({
      kicker: "AI 추천 진단",
      title: o.entity.name,
      lines: [`AI 6곳 중 ${reached}곳이 한 번 이상 꺼냈어요`, `답변 ${answered}번 중 ${mentioned}번, ${weekLabel(o.meta.week_start) ?? "최근 4주"}까지`],
    });
  } catch {
    return ogCard({ kicker: "AI 추천 진단", title: "AI에게 물으면, 우리 브랜드가 나올까요?", lines: [] });
  }
}
