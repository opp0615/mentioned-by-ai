import type { Metadata } from "next";
import Link from "next/link";
import { AnswerPeek } from "@/components/AnswerPeek";
import { Problem } from "@/components/Problem";
import { SiteChecks } from "@/components/SiteChecks";
import { Tally } from "@/components/Tally";
import { GENRANK_CRAWLER_KEYS } from "@/lib/bots";
import { api, type Citations, type Overview } from "@/lib/genrank";
import { buildActions, sourceDiet, totalsBySurface, type SiteState } from "@/lib/insight";
import { josa } from "@/lib/josa";
import { checkSite, normalizeHost } from "@/lib/sitecheck";
import { SOURCE_TYPE_LABEL } from "@/lib/surfaces";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ site?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const o = await api.overview(id);
    return { title: `${o.entity.name} AI 추천 진단` };
  } catch {
    return { title: "AI 추천 진단" };
  }
}

const BOT_KEY_TO_AGENT: Record<string, string> = {
  gptbot: "GPTBot",
  "oai-searchbot": "OAI-SearchBot",
  "chatgpt-user": "ChatGPT-User",
  claudebot: "ClaudeBot",
  "claude-searchbot": "Claude-SearchBot",
  "google-extended": "Google-Extended",
  googlebot: "Googlebot",
  yeti: "Yeti",
  perplexitybot: "PerplexityBot",
};

async function siteState(o: Overview, override: string | null): Promise<SiteState | null> {
  if (override) {
    const c = await checkSite(override);
    return c.error ? null : { host: c.host, blocked: c.blocked, sitemap: c.sitemap, llmsTxt: c.llmsTxt, robotsFound: c.robotsFound };
  }
  const r = o.entity.site?.reading;
  if (r && r.status === 200) {
    const blocked = GENRANK_CRAWLER_KEYS.filter((k) => r.crawlers && r.crawlers[k] && r.crawlers[k] !== "open").map((k) => BOT_KEY_TO_AGENT[k]);
    return { host: o.entity.site!.host, blocked, sitemap: r.sitemap, llmsTxt: r.llms_txt, robotsFound: r.robots === "found" };
  }
  const host = o.entity.website ? normalizeHost(o.entity.website) : null;
  if (!host) return null;
  const c = await checkSite(host);
  return c.error ? null : { host: c.host, blocked: c.blocked, sitemap: c.sitemap, llmsTxt: c.llmsTxt, robotsFound: c.robotsFound };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { site } = await searchParams;
  let o: Overview;
  try {
    o = await api.overview(id);
  } catch (e) {
    return <Problem error={e} />;
  }

  const questions = o.questions.filter((q) => q.status === "active");
  const totals = totalsBySurface(questions);
  const reached = totals.filter((t) => t.mentions > 0);
  const answered = totals.reduce((s, t) => s + t.trials, 0);
  const mentioned = totals.reduce((s, t) => s + t.mentions, 0);
  const main = [...o.categories].filter((c) => c.rank && c.level > 1 && c.mentions_4w > 0).sort((a, b) => b.mentions_4w - a.mentions_4w || b.level - a.level)[0] ?? null;

  let citations: Citations | null = null;
  if (main) {
    try {
      citations = await api.citations(main.key);
    } catch {
      citations = null;
    }
  }
  const diet = citations ? sourceDiet(citations) : null;
  const overrideHost = site ? normalizeHost(site) : null;
  const siteNow = await siteState(o, overrideHost);
  const actions = buildActions({ diet, totals, site: siteNow, categoryName: main?.name_ko ?? null });
  const name = o.entity.name;

  return (
    <>
      <p className="note"><Link href="/">처음으로</Link></p>
      <h1>{name}</h1>
      {o.entity.description && <p className="lead">{o.entity.description}</p>}
      <ul className="chips" aria-label="분야별 순위">
        {o.categories.filter((c) => c.rank && c.level > 1).slice(0, 4).map((c) => (
          <li key={c.key}><Link href={`/c/${c.key}`} style={{ color: "inherit" }}>{c.name_ko} {c.total.toLocaleString()}곳 중 {c.rank}위</Link></li>
        ))}
      </ul>

      <p className="verdict">
        지난 4주 동안 AI 6곳 중 <strong>{reached.length}곳</strong>이 {josa(name, "을", "를")} 한 번 이상 꺼냈어요.
        질문 {questions.length}개에 대한 답변 {answered}번 중 <strong>{mentioned}번</strong>이에요.
        {reached.length < totals.length && totals.length > 0 && (
          <> 한 번도 꺼내지 않은 곳은 {josa(totals.filter((t) => t.mentions === 0).map((t) => t.surface.label).join(", "), "이에요", "예요")}.</>
        )}
      </p>

      <section aria-labelledby="by-ai">
        <h2 id="by-ai">AI별로 모아 보기</h2>
        <p className="note">칸 하나가 답변 하나예요. 파란 칸은 이름이 나온 답변이에요.</p>
        <Tally models={totals.map((t) => ({ model_id: t.surface.id, trials: t.trials, mentions: t.mentions, mean_rank: null }))} caption="AI별 합계" small />
      </section>

      {actions.length > 0 && (
        <section aria-labelledby="todo">
          <h2 id="todo">지금 할 일</h2>
          <ol className="actions">
            {actions.map((a) => (
              <li key={a.title}><strong style={{ fontWeight: 500 }}>{a.title}</strong><p>{a.why}</p></li>
            ))}
          </ol>
          <p className="note">AI가 무엇을 인용했는지에서 나온 제안이에요. 이대로 하면 순위가 오른다는 보장은 없어요.</p>
        </section>
      )}

      <section aria-labelledby="by-q">
        <h2 id="by-q">질문별로 보기</h2>
        <p className="note">GenRank.com이 정해 둔 질문이에요. AI마다 4주 동안 같은 질문을 물었어요.</p>
        {questions.map((q) => (
          <article key={q.slug} className="question">
            <h3>&ldquo;{q.text}&rdquo;</h3>
            <Tally models={q.models} caption={q.text} />
            <AnswerPeek slug={q.slug} entityId={o.entity.id} name={name} />
          </article>
        ))}
      </section>

      {diet && main && (
        <section aria-labelledby="reads">
          <h2 id="reads">{main.name_ko} 질문에 AI가 인용한 곳</h2>
          <p className="note">{citations?.week_start} 주에 이 분야 질문에 답할 때 각 AI가 가장 많이 인용한 사이트 종류예요.</p>
          <dl className="diet">
            {diet.map((d) => (
              <div key={d.surface.label} style={{ display: "contents" }}>
                <dt>{d.surface.label}</dt>
                <dd>{d.top.length ? d.top.map((t) => `${SOURCE_TYPE_LABEL[t.type]} ${d.answers}개 중 ${t.responses}개`).join(", ") : "인용한 사이트가 없어요"}</dd>
              </div>
            ))}
          </dl>
          {o.sources.length > 0 && (
            <>
              <h3 style={{ marginTop: "1.5rem" }}>{josa(name, "이", "가")} 나온 답변이 인용한 사이트</h3>
              <ul className="chips">
                {o.sources.slice(0, 8).map((s) => <li key={s.domain}>{s.domain} {s.answers}번</li>)}
              </ul>
            </>
          )}
        </section>
      )}

      {o.co_mentions.length > 0 && (
        <section aria-labelledby="co">
          <h2 id="co">같은 답변에 함께 나온 곳</h2>
          <ul className="chips">
            {o.co_mentions.slice(0, 10).map((c) => (
              <li key={c.id}><Link href={`/b/${c.id}`} style={{ color: "inherit" }}>{c.name} {c.answers}번</Link></li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="site">
        <h2 id="site">사이트 점검{siteNow?.host ? `: ${siteNow.host}` : ""}</h2>
        {siteNow ? <SiteChecks site={siteNow} /> : <p>점검할 공식 사이트 주소를 찾지 못했어요. 아래에 주소를 넣어 주세요.</p>}
        <form className="search" action={`/b/${o.entity.id}`} style={{ marginTop: "1rem" }}>
          <label htmlFor="site-input" style={{ position: "absolute", left: "-9999px" }}>점검할 사이트 주소</label>
          <input id="site-input" name="site" defaultValue={overrideHost ?? ""} placeholder="다른 사이트 점검하기, 예: example.com" required autoComplete="off" />
          <button type="submit">점검하기</button>
        </form>
        {overrideHost && !siteNow && <p className="note">이 주소에 연결하지 못했어요. 주소를 다시 확인해 주세요.</p>}
      </section>
    </>
  );
}
