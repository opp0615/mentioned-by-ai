import { NextResponse, type NextRequest } from "next/server";
import { api, GenRankError } from "@/lib/genrank";
import { excerptAround } from "@/lib/insight";
import { panelOnly } from "@/lib/surfaces";

export type AnswerPeekItem = {
  surface: string;
  status: "ok" | "empty" | "failed";
  rank: number | null;
  excerpt: string | null;
  instead: string[];
  domains: string[];
};

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  const entityId = req.nextUrl.searchParams.get("entity") ?? "";
  const name = req.nextUrl.searchParams.get("name") ?? "";
  if (!/^[\p{L}\p{N}_-]{2,200}$/u.test(slug)) return NextResponse.json({ error: "잘못된 질문 주소예요." }, { status: 400 });
  try {
    const r = await api.questionResults(slug);
    const items: AnswerPeekItem[] = panelOnly(r.responses).map((resp) => {
      const me = resp.entities.find((e) => e.id === entityId);
      const names = [me?.name, name].filter((x): x is string => !!x);
      return {
        surface: resp.surface.label,
        status: resp.status,
        rank: me?.rank ?? null,
        excerpt: me && resp.response_text ? excerptAround(resp.response_text, names) : null,
        instead: resp.entities.filter((e) => e.id !== entityId).sort((a, b) => a.rank - b.rank).slice(0, 3).map((e) => e.name),
        domains: [...new Set(resp.citations.map((c) => c.domain))].slice(0, 3),
      };
    });
    return NextResponse.json({ week: r.week_start, question: r.question.text, items }, { headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } });
  } catch (e) {
    const status = e instanceof GenRankError ? e.status : 500;
    return NextResponse.json({ error: status === 429 ? "데이터 서버가 잠시 바빠요. 1분 뒤에 다시 열어 주세요." : "답변을 불러오지 못했어요." }, { status: status === 429 ? 429 : 502 });
  }
}
