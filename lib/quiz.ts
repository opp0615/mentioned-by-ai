import "server-only";
import { api, type Overview, type QuestionResults } from "./genrank";
import { panelOnly } from "./surfaces";

export type QuizPanel = { label: string; named: boolean; first: string | null };

export type QuizRound = {
  brand: { id: string; name: string };
  question: { slug: string; text: string };
  week: string | null;
  panel: QuizPanel[];
  rival: string | null;
  sites: string[];
};

const BRANDS = ["맘스터치", "스타벅스", "캔바", "한샘", "준오헤어"];
const ROUNDS = 3;
const TRIES_PER_BRAND = 3;

function spread(q: Overview["questions"][number]) {
  const reached = q.models.filter((m) => m.mentions > 0).length;
  return Math.abs(reached - 3);
}

function toRound(o: Overview, r: QuestionResults): QuizRound | null {
  const me = o.entity.id;
  const panel: QuizPanel[] = [];
  const ours = new Set<string>();
  const missedSites = new Map<string, number>();
  const rivals = new Map<string, number>();
  for (const resp of panelOnly(r.responses)) {
    if (resp.status !== "ok" || resp.entities.length === 0) continue;
    const named = resp.entities.some((e) => e.id === me);
    const first = [...resp.entities].sort((a, b) => a.rank - b.rank).find((e) => e.id !== me)?.name ?? null;
    panel.push({ label: resp.surface.label, named, first });
    if (named) {
      for (const c of resp.citations) ours.add(c.domain);
      continue;
    }
    if (first) rivals.set(first, (rivals.get(first) ?? 0) + 1);
    for (const c of resp.citations) missedSites.set(c.domain, (missedSites.get(c.domain) ?? 0) + 1);
  }
  const namedCount = panel.filter((p) => p.named).length;
  if (panel.length < 4 || namedCount === 0 || namedCount === panel.length) return null;
  const rival = [...rivals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const sites = [...missedSites.entries()].filter(([d]) => !ours.has(d)).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d]) => d);
  return { brand: { id: me, name: o.entity.name }, question: { slug: r.question.slug, text: r.question.text }, week: r.week_start ?? null, panel, rival, sites };
}

async function roundFor(name: string): Promise<QuizRound | null> {
  const found = await api.searchEntities(name);
  const hit = found.entities.find((e) => e.name === name) ?? found.entities[0];
  if (!hit) return null;
  const o = await api.overview(hit.id);
  const candidates = o.questions.filter((q) => q.status === "active").sort((a, b) => spread(a) - spread(b)).slice(0, TRIES_PER_BRAND);
  for (const q of candidates) {
    const r = await api.questionResults(q.slug);
    const round = toRound(o, r);
    if (round) return round;
  }
  return null;
}

export async function quizRounds(): Promise<QuizRound[]> {
  const out: QuizRound[] = [];
  for (const name of BRANDS) {
    if (out.length >= ROUNDS) break;
    const round = await roundFor(name).catch(() => null);
    if (round) out.push(round);
  }
  return out;
}
