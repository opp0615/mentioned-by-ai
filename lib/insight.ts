import type { Citations, OverviewQuestion, SourceType } from "./genrank";
import { josa } from "./josa";
import { panelOnly, SOURCE_TYPE_ACTION, SOURCE_TYPE_LABEL, type Surface } from "./surfaces";

export type SurfaceTotal = { surface: Surface; trials: number; mentions: number };

export function totalsBySurface(questions: OverviewQuestion[]): SurfaceTotal[] {
  const map = new Map<string, SurfaceTotal>();
  for (const q of questions) {
    for (const m of panelOnly(q.models)) {
      const t = map.get(m.surface.label) ?? { surface: m.surface, trials: 0, mentions: 0 };
      t.trials += m.trials;
      t.mentions += m.mentions;
      map.set(m.surface.label, t);
    }
  }
  return panelOnly([...map.values()].map((t) => ({ ...t, model_id: t.surface.id }))).map(({ surface, trials, mentions }) => ({ surface, trials, mentions }));
}

export type SurfaceDiet = {
  surface: Surface;
  answers: number;
  top: { type: SourceType; responses: number }[];
};

export function sourceDiet(c: Citations): SurfaceDiet[] {
  const rows = panelOnly(c.answers);
  return rows.map((row) => {
    const top = c.types
      .filter((t) => t.type !== "other")
      .map((t) => ({ type: t.type, responses: t.by_model.find((b) => b.model_id === row.model_id)?.responses ?? 0 }))
      .filter((t) => t.responses > 0)
      .sort((a, b) => b.responses - a.responses)
      .slice(0, 2);
    return { surface: row.surface, answers: row.answers, top };
  });
}

export type Action = { title: string; why: string };

export type SiteState = {
  host: string | null;
  blocked: string[];
  sitemap: boolean | null;
  llmsTxt: boolean | null;
  robotsFound: boolean | null;
};

export function buildActions(opts: { diet: SurfaceDiet[] | null; totals: SurfaceTotal[] | null; site: SiteState | null; categoryName: string | null }): Action[] {
  const actions: Action[] = [];
  const { diet, totals, site, categoryName } = opts;

  if (site?.host && site.blocked.length) {
    actions.push({
      title: `robots.txt에서 막힌 AI 수집기 ${site.blocked.length}개를 풀어 주세요`,
      why: `${site.blocked.join(", ")} 수집기는 ${site.host} 전체를 읽지 못하게 막혀 있어요. 막혀 있으면 그 AI는 사이트 내용을 직접 읽을 수 없어요.`,
    });
  }

  const missing = totals?.filter((t) => t.trials > 0 && t.mentions === 0) ?? [];
  const targets = diet ? (missing.length ? diet.filter((d) => missing.some((m) => m.surface.label === d.surface.label)) : diet) : [];
  const byType = new Map<SourceType, { surfaces: string[]; detail: string[] }>();
  for (const d of targets) {
    const first = d.top[0];
    if (!first) continue;
    const entry = byType.get(first.type) ?? { surfaces: [], detail: [] };
    entry.surfaces.push(d.surface.label);
    entry.detail.push(`${josa(d.surface.label, "은", "는")} 답변 ${d.answers}개 중 ${first.responses}개`);
    byType.set(first.type, entry);
  }
  for (const [type, e] of [...byType.entries()].slice(0, 3)) {
    const scope = categoryName ? `${categoryName} 질문에서 ` : "";
    actions.push({
      title: SOURCE_TYPE_ACTION[type],
      why: `${scope}${e.detail.join(", ")}에서 ${josa(SOURCE_TYPE_LABEL[type], "을", "를")} 출처로 인용했어요.${missing.length ? ` 지금 ${e.surfaces.join(", ")} 답변에는 이름이 한 번도 나오지 않았어요.` : ""}`,
    });
  }

  if (site?.host && site.sitemap === false) {
    actions.push({
      title: "사이트맵(sitemap.xml)을 만들어 robots.txt에 적어 주세요",
      why: `${site.host}에서 사이트맵을 찾지 못했어요. 검색 엔진과 AI 수집기가 어떤 페이지가 있는지 알기 어려워요.`,
    });
  }
  if (site?.host && site.llmsTxt === false) {
    actions.push({
      title: "llms.txt로 회사와 상품을 한 쪽짜리 글로 요약해 두세요",
      why: `${site.host}/llms.txt가 없어요. AI가 읽기 쉬운 요약 파일을 두자는 제안 규격이에요. 효과가 검증된 방법은 아니니 위 항목보다 뒤에 하세요.`,
    });
  }
  return actions;
}

function cleanSegment(seg: string): string {
  return seg
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\S*[?&=]\S*=\S*/g, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*(#{1,6}|[-*+]|\d+\.)\s+/, "")
    .replace(/\[\d+(,\s*\d+)*\]/g, "")
    .replace(/\|/g, " ")
    .replace(/:?-{3,}:?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerptAround(text: string, names: string[], max = 200): string | null {
  const segments = text.split(/\n+|(?<=[.!?])\s+/).map(cleanSegment).filter((x) => x.length > 0);
  const idx = segments.findIndex((seg) => names.some((n) => n && seg.includes(n)));
  if (idx < 0) return null;
  let out = segments[idx];
  if (out.length < 60 && segments[idx + 1]) out += " " + segments[idx + 1];
  if (out.length <= max) return out;
  const name = names.find((n) => n && out.includes(n)) ?? "";
  const at = out.indexOf(name);
  const begin = Math.max(0, Math.min(at - 60, out.length - max));
  return (begin > 0 ? "… " : "") + out.slice(begin, begin + max).trim() + (begin + max < out.length ? " …" : "");
}
