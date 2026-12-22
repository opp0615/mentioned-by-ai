import "server-only";

const BASE = "https://www.genrank.com/api/v2";
const REVALIDATE_SECONDS = 6 * 60 * 60;
const SITE = "https://www.genrank.com/ko-kr";
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export const genrankPage = {
  entity: (slug: string) => `${SITE}/e/${encodeURIComponent(slug)}`,
  question: (slug: string) => `${SITE}/q/${encodeURIComponent(slug)}`,
  category: (key: string) => `${SITE}/c/${encodeURIComponent(key)}`,
};

export function measurementWeek(now = Date.now()): string {
  const kst = new Date(now + KST_OFFSET_MS);
  kst.setUTCDate(kst.getUTCDate() - kst.getUTCDay());
  return kst.toISOString().slice(0, 10);
}

export function weekLabel(weekStart: string | null | undefined): string | null {
  if (!weekStart) return null;
  const [y, m, d] = weekStart.split("-").map(Number);
  if (!y || !m || !d) return null;
  return `${y}년 ${m}월 ${d}일 주 측정`;
}

export class GenRankError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export async function genrank<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const key = process.env.GENRANK_API_KEY;
  if (!key) throw new GenRankError(500, "NO_KEY", "GENRANK_API_KEY is not set");
  const url = new URL(BASE + path);
  url.searchParams.set("language", "ko");
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${key}`, "X-Measurement-Week": measurementWeek() },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    let code = "HTTP_" + res.status;
    let message = res.statusText;
    try {
      const body = (await res.json()) as { code?: string; error?: string };
      code = body.code ?? code;
      message = body.error ?? message;
    } catch {}
    throw new GenRankError(res.status, code, message);
  }
  return (await res.json()) as T;
}

export type CategoryRef = { key: string; name_ko: string; level: number };

export type Leader = { id: string; slug: string; name: string; score: number };

export type CategoryListItem = CategoryRef & {
  parent_key: string | null;
  questions: number;
  brands: number;
  leaders: Leader[];
};

export type EntitySearchItem = {
  id: string;
  slug: string;
  name: string;
  type: string;
  aliases?: string[];
  website: string | null;
  categories: CategoryRef[];
};

export type ModelCell = { model_id: string; trials: number; mentions: number; mean_rank: number | null };

export type OverviewQuestion = {
  slug: string;
  text: string;
  status: string;
  inclusion_rate_4w: number;
  mean_rank: number | null;
  models: ModelCell[];
};

export type Crawlers = Record<string, "open" | "blocked" | string>;

export type Overview = {
  meta: { week_start: string | null; methodology_version: string };
  entity: {
    id: string;
    slug: string;
    name: string;
    type: string;
    description: string | null;
    website: string | null;
    score_summary: { inclusion_rate_4w: number; trials_4w: number; mentions_4w: number; questions: number } | null;
    site: {
      host: string;
      reading: { status: number | null; https: boolean | null; robots: string | null; crawlers: Crawlers | null; sitemap: boolean | null; llms_txt: boolean | null; read_at: string } | null;
    } | null;
  };
  categories: (CategoryRef & { rank: number | null; total: number; mentions_4w: number; questions: number })[];
  questions: OverviewQuestion[];
  co_mentions: { id: string; slug: string; name: string; answers: number; questions: number }[];
  sources: { domain: string; type: SourceType; answers: number; questions: number }[];
  trend: { category: CategoryRef; points: { week_start: string; methodology_version: string; rank: number | null; total: number }[] }[];
};

export type SourceType = "portal" | "social" | "community" | "directory" | "shopping" | "media" | "reference" | "public" | "other";

export type ByModel = { model_id: string; responses: number; questions: number; answers: number };

export type Citations = {
  category: CategoryRef;
  week_start: string | null;
  answers: { model_id: string; asked: number; answers: number; cited_answers: number }[];
  types: { type: SourceType; by_model: ByModel[] }[];
  domains: { domain: string; type: SourceType; responses: number; questions: number; models: number; by_model: ByModel[]; urls: { url: string; title: string }[] }[];
};

export type Rankings = {
  category: CategoryRef;
  week_start: string;
  total: number;
  rankings: { id: string; slug: string; name: string; rank: number; previous_rank: number | null }[];
};

export type CategoryQuestions = {
  category: CategoryRef;
  questions: { slug: string; text: string; status: string; signals: { naver_pc: number | null; naver_mobile: number | null; google: number | null } | null }[];
  total: number;
};

export type QuestionResults = {
  question: { slug: string; text: string };
  week_start: string;
  responses: {
    model_id: string;
    status: "ok" | "empty" | "failed";
    response_text: string | null;
    entities: { id: string; name: string; rank: number }[];
    citations: { url: string; domain: string; title: string | null }[];
  }[];
};

export type ModelsResponse = { models: { model_id: string; name: string; weight: number }[] };

export const api = {
  categories: () => genrank<{ categories: CategoryListItem[]; total: number }>("/categories", { limit: 1000 }),
  searchCategories: (q: string) => genrank<{ categories: CategoryListItem[] }>("/categories", { q, limit: 12 }),
  searchEntities: (q: string) => genrank<{ entities: EntitySearchItem[] }>("/entities/search", { q, limit: 10 }),
  searchEntitiesByDomain: (domain: string) => genrank<{ entities: EntitySearchItem[] }>("/entities/search", { domain, limit: 10 }),
  overview: (id: string) => genrank<Overview>(`/entities/${encodeURIComponent(id)}/overview`),
  citations: (key: string) => genrank<Citations>(`/categories/${encodeURIComponent(key)}/citations`, { limit: 12, urls: 0 }),
  rankings: (key: string) => genrank<Rankings>(`/categories/${encodeURIComponent(key)}/rankings`, { limit: 10 }),
  questions: (key: string) => genrank<CategoryQuestions>(`/categories/${encodeURIComponent(key)}/questions`, { limit: 20 }),
  questionResults: (slug: string) => genrank<QuestionResults>(`/questions/${encodeURIComponent(slug)}/results`),
  models: () => genrank<ModelsResponse>("/models"),
};
