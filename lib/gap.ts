import "server-only";
import { api, type Overview, type QuestionResults } from "./genrank";
import { panelOnly } from "./surfaces";

export type GapSite = { domain: string; answers: number; by: string[]; example: { url: string; title: string | null } };

export type QuestionGap = {
  slug: string;
  text: string;
  inclusion: number;
  answers: number;
  missedBy: string[];
  namedBy: string[];
  rival: { name: string; answers: number } | null;
  sites: GapSite[];
};

export type Gap = {
  week: string | null;
  questions: number;
  answers: number;
  absent: number;
  items: QuestionGap[];
};

const QUESTION_LIMIT = 6;
const SITE_LIMIT = 5;

function readQuestion(r: QuestionResults, me: string, inclusion: number): QuestionGap {
  const ours = new Set<string>();
  const gap = new Map<string, GapSite>();
  const rivals = new Map<string, number>();
  const missedBy: string[] = [];
  const namedBy: string[] = [];
  let answers = 0;
  for (const resp of panelOnly(r.responses)) {
    if (resp.status !== "ok") continue;
    answers += 1;
    if (resp.entities.some((e) => e.id === me)) {
      namedBy.push(resp.surface.label);
      for (const c of resp.citations) ours.add(c.domain);
      continue;
    }
    if (resp.entities.length === 0) continue;
    missedBy.push(resp.surface.label);
    const first = [...resp.entities].sort((a, b) => a.rank - b.rank)[0];
    rivals.set(first.name, (rivals.get(first.name) ?? 0) + 1);
    for (const c of resp.citations) {
      const cur = gap.get(c.domain) ?? { domain: c.domain, answers: 0, by: [], example: { url: c.url, title: c.title } };
      if (cur.by.includes(resp.surface.label)) continue;
      cur.answers += 1;
      cur.by.push(resp.surface.label);
      gap.set(c.domain, cur);
    }
  }
  const rivalTop = [...rivals.entries()].sort((a, b) => b[1] - a[1])[0];
  const sites = [...gap.values()].filter((s) => !ours.has(s.domain)).sort((a, b) => b.answers - a.answers).slice(0, SITE_LIMIT);
  return { slug: r.question.slug, text: r.question.text, inclusion, answers, missedBy, namedBy, rival: rivalTop ? { name: rivalTop[0], answers: rivalTop[1] } : null, sites };
}

export async function readGap(o: Overview): Promise<Gap | null> {
  const active = o.questions
    .filter((q) => q.status === "active")
    .sort((a, b) => b.inclusion_rate_4w - a.inclusion_rate_4w)
    .slice(0, QUESTION_LIMIT);
  if (active.length === 0) return null;
  const settled = await Promise.allSettled(active.map((q) => api.questionResults(q.slug)));
  const items: QuestionGap[] = [];
  let week: string | null = null;
  settled.forEach((s, i) => {
    if (s.status !== "fulfilled") return;
    week = week ?? s.value.week_start ?? null;
    items.push(readQuestion(s.value, o.entity.id, active[i].inclusion_rate_4w));
  });
  if (items.length === 0) return null;
  return {
    week,
    questions: items.length,
    answers: items.reduce((n, x) => n + x.answers, 0),
    absent: items.reduce((n, x) => n + x.missedBy.length, 0),
    items,
  };
}

export function headline(g: Gap): QuestionGap | null {
  return g.items.find((x) => x.missedBy.length > 0 && x.namedBy.length > 0) ?? g.items.find((x) => x.missedBy.length > 0) ?? null;
}

export type RankChange = { category: string; key: string; now: number | null; prev: number | null; total: number; week: string };

export function rankChange(o: Overview, key: string | null): RankChange | null {
  const t = (key && o.trend.find((x) => x.category.key === key)) || o.trend[0];
  if (!t) return null;
  const pts = [...t.points].sort((a, b) => a.week_start.localeCompare(b.week_start));
  const last = pts[pts.length - 1];
  const before = pts[pts.length - 2];
  if (!last) return null;
  return { category: t.category.name_ko, key: t.category.key, now: last.rank, prev: before?.rank ?? null, total: last.total, week: last.week_start };
}

export function rankChangeText(c: RankChange): string {
  if (c.now == null) return `${c.category}에서 이번 주 순위 밖이에요.`;
  if (c.prev == null) return `${c.category} ${c.total.toLocaleString()}곳 중 ${c.now}위예요. 지난주 기록은 없어요.`;
  if (c.now === c.prev) return `${c.category} ${c.now}위, 지난주와 같아요.`;
  const diff = c.prev - c.now;
  return `${c.category} ${c.now}위, 지난주 ${c.prev}위에서 ${Math.abs(diff)}계단 ${diff > 0 ? "올랐어요" : "내려갔어요"}.`;
}

export function llmsDraft(o: Overview, host: string | null): string {
  const lines = [`# ${o.entity.name}`, ""];
  if (o.entity.description) lines.push(`> ${o.entity.description}`, "");
  const cats = o.categories.filter((c) => c.level > 1).slice(0, 5).map((c) => c.name_ko);
  if (cats.length) lines.push("## 분야", ...cats.map((c) => `- ${c}`), "");
  const qs = o.questions.filter((q) => q.status === "active").slice(0, 8).map((q) => q.text);
  if (qs.length) lines.push("## 사람들이 AI에게 묻는 질문과 우리 답", ...qs.map((q) => `- ${q}: (여기에 우리 상품이 답이 되는 이유를 한 줄로)`), "");
  lines.push("## 주요 페이지", host ? `- [공식 사이트](https://${host}/)` : "- [공식 사이트](https://example.com/)", "- [상품 또는 메뉴](https://example.com/products)", "- [매장 또는 구매처](https://example.com/stores)", "");
  return lines.join("\n");
}
