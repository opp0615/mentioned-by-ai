import { NextResponse, type NextRequest } from "next/server";
import { api, weekLabel } from "@/lib/genrank";
import { rankChange, rankChangeText } from "@/lib/gap";
import { totalsBySurface } from "@/lib/insight";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ id, error: "잘못된 브랜드 주소예요." }, { status: 400 });
  try {
    const o = await api.overview(id);
    const main = [...o.categories].filter((c) => c.rank && c.level > 1 && c.mentions_4w > 0).sort((a, b) => b.mentions_4w - a.mentions_4w)[0] ?? null;
    const change = rankChange(o, main?.key ?? null);
    const reached = totalsBySurface(o.questions.filter((q) => q.status === "active")).filter((t) => t.mentions > 0).length;
    return NextResponse.json(
      { id, name: o.entity.name, change: change ? rankChangeText(change) : null, week: weekLabel(o.meta.week_start), reached },
      { headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } },
    );
  } catch {
    return NextResponse.json({ id, error: "이번 주 결과를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요." }, { status: 502 });
  }
}
