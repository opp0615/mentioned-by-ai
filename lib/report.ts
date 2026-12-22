import { headline, type Gap } from "./gap";
import { genrankPage } from "./genrank";
import { josa } from "./josa";

export function gapFinding(name: string, g: Gap, week: string | null): string {
  const when = week ?? "이번 주";
  const h = headline(g);
  if (!h) return `${when} 질문 ${g.questions}개의 답변 ${g.answers}개를 읽었는데, 다른 곳을 꺼내면서 ${josa(name, "을", "를")} 뺀 답은 없었어요.`;
  const rival = h.rival ? ` 그 답에서 가장 먼저 나온 곳은 ${h.rival.name}이에요.` : "";
  const sites = h.sites.length ? ` 빠진 답이 인용한 사이트 중 ${h.sites.slice(0, 3).map((s) => s.domain).join(", ")}은 ${josa(name, "이", "가")} 나온 답에서는 인용되지 않았어요.` : "";
  const lead = h.namedBy.length
    ? `“${h.text}”에 ${when} ${josa(h.namedBy.join(", "), "은", "는")} ${josa(name, "을", "를")} 꺼냈지만 ${josa(h.missedBy.join(", "), "은", "는")} 뺐어요.`
    : `“${h.text}”에 ${when} 답한 AI ${h.missedBy.length}곳 모두 ${josa(name, "을", "를")} 꺼내지 않았어요.`;
  return lead + rival + sites;
}

function cell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function gapCsv(g: Gap): string | null {
  const rows = g.items.flatMap((q) =>
    q.sites.map((s) => [q.text, q.missedBy.join(" / "), q.rival?.name ?? "", s.domain, s.by.join(" / "), s.example.title ?? "", s.example.url, genrankPage.question(q.slug)]),
  );
  if (rows.length === 0) return null;
  const head = ["질문", "우리를 뺀 AI", "그 답에 먼저 나온 곳", "우리가 빠진 답만 인용한 사이트", "이 사이트를 인용한 AI", "예시 글 제목", "예시 글 주소", "출처(GenRank.com)"];
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export function meetingSummary(o: { name: string; week: string | null; reached: number; answered: number; mentioned: number; change: string | null; finding: string | null; todo: string | null; url: string }): string {
  const lines = [`[주간 AI 노출 보고] ${o.name}${o.week ? `, ${o.week}` : ""}`];
  lines.push(`- 지난 4주 AI 6곳 중 ${o.reached}곳이 한 번 이상 꺼냄 (답변 ${o.answered}번 중 ${o.mentioned}번)`);
  if (o.change) lines.push(`- ${o.change}`);
  if (o.finding) lines.push(`- ${o.finding}`);
  if (o.todo) lines.push(`- 이번 주 할 일: ${o.todo}`);
  lines.push(`- 자세히: ${o.url}`, "출처: GenRank.com");
  return lines.join("\n");
}
