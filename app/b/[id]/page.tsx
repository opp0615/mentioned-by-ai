import type { Metadata } from "next";
import Link from "next/link";
import { AnswerPeek } from "@/components/AnswerPeek";
import { Problem } from "@/components/Problem";
import { SiteChecks } from "@/components/SiteChecks";
import { SourceBars } from "@/components/SourceBars";
import { Legend, Tally } from "@/components/Tally";
import { GENRANK_CRAWLER_KEYS } from "@/lib/bots";
import { api, genrankPage, weekLabel, type Citations, type Overview } from "@/lib/genrank";
import { SourceLink } from "@/components/SourceLink";
import { GapReport } from "@/components/GapReport";
import { ReportActions } from "@/components/ReportActions";
import { SaveBrand } from "@/components/SaveBrand";
import { llmsDraft, rankChange, rankChangeText, readGap } from "@/lib/gap";
import { gapCsv, gapFinding, meetingSummary } from "@/lib/report";
import { buildActions, sourceDiet, totalsBySurface, type SiteState } from "@/lib/insight";
import { josa } from "@/lib/josa";
import { checkSite, normalizeHost } from "@/lib/sitecheck";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ site?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const o = await api.overview(id);
    return { title: `${o.entity.name} AI 추천 진단`, description: `ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭이 ${josa(o.entity.name, "을", "를")} 몇 번 꺼냈는지, 무엇을 읽고 답했는지. 출처: GenRank.com` };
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
  const week = weekLabel(o.meta.week_start);

  const missing = totals.filter((t) => t.trials > 0 && t.mentions === 0);
  const gap = await readGap(o).catch(() => null);
  const gapWeek = weekLabel(gap?.week);
  const finding = gap ? gapFinding(name, gap, gapWeek) : null;
  const change = rankChange(o, main?.key ?? null);
  const changeText = change ? rankChangeText(change) : null;
  const summary = meetingSummary({
    name,
    week,
    reached: reached.length,
    answered,
    mentioned,
    change: changeText,
    finding,
    todo: actions[0]?.title ?? null,
    url: `https://mentioned-by-ai.vercel.app/b/${o.entity.id}`,
  });
  const csv = gap ? gapCsv(gap) : null;
  const llms = siteNow && siteNow.llmsTxt ? null : llmsDraft(o, siteNow?.host ?? null);

  return (
    <>
      <p className="crumb"><Link href="/">처음으로</Link></p>
      <ul className="chips rank" aria-label="분야별 순위" style={{ marginTop: "1.25rem" }}>
        {o.categories.filter((c) => c.rank && c.level > 1).slice(0, 3).map((c) => (
          <li key={c.key}><Link href={`/c/${c.key}`}>{c.name_ko} {c.total.toLocaleString()}곳 중 {c.rank}위</Link></li>
        ))}
      </ul>
      <h1>{name}</h1>
      {o.entity.description && <p className="lead measure">{o.entity.description}</p>}
      <p className="meta-line">
        {week && <span>{week}까지 반영</span>}
        <SourceLink href={genrankPage.entity(o.entity.slug)}>GenRank.com에서 {name} 보기</SourceLink>
      </p>

      <div className="score-card">
        <p className="caption">지난 4주, AI 6곳에 질문 {questions.length}개를 물은 결과</p>
        <p className="score">{reached.length}<span className="unit">곳</span><span className="of">6곳 중 {josa(name, "을", "를")} 한 번 이상 꺼낸 곳</span></p>
        <p className="summary">답변 {answered}번 중 {mentioned}번 이름이 나왔어요.</p>
        {changeText && <p className="change-line">{changeText}</p>}
        {missing.length > 0 && (
          <p className="inset"><span>한 번도 꺼내지 않은 곳</span><strong>{missing.map((t) => t.surface.label).join(", ")}</strong></p>
        )}
      </div>
      {questions.length === 0 && <p className="note" style={{ marginTop: "1rem" }}>지금 측정 중인 질문이 없어 보고서를 만들 수 없어요. 분야 화면에서 같은 분야의 결과를 보세요.</p>}
      <SaveBrand id={o.entity.id} name={name} />
      <ReportActions summary={summary} csv={csv} csvName={`${name}-연락할-사이트.csv`} llms={llms} llmsNote={llms ? (siteNow ? `${siteNow.host}에 llms.txt가 없어서 이 브랜드의 분야와 질문으로 초안을 만들어 드려요.` : "공식 사이트를 못 찾아 주소 칸을 비워 둔 초안이에요.") : null} />

      {gap && finding && <GapReport gap={gap} finding={finding} week={gapWeek} brand={o.entity.name} />}

      <section className="section" aria-labelledby="by-ai">
        <div className="section-head">
          <h2 id="by-ai">AI별로 모아 보기</h2>
          <Legend />
        </div>
        <Tally models={totals.map((t) => ({ model_id: t.surface.id, trials: t.trials, mentions: t.mentions, mean_rank: null }))} caption="AI별 합계" small />
      </section>

      {actions.length > 0 && (
        <section className="section" aria-labelledby="todo">
          <div className="section-head">
            <h2 id="todo">지금 할 일</h2>
            <p className="note">AI가 인용한 곳에서 나온 제안이에요. 순위가 오른다는 보장은 없어요.</p>
          </div>
          <ol className="actions">
            {actions.map((a) => (
              <li key={a.title}><strong>{a.title}</strong><p>{a.why}</p></li>
            ))}
          </ol>
        </section>
      )}

      <section className="section" aria-labelledby="by-q">
        <div className="section-head">
          <h2 id="by-q">질문별로 보기</h2>
          <p className="note">질문마다 AI 6곳 × 4주{week ? `, ${week}까지` : ""}</p>
        </div>
        <div className="qlist">
        {questions.map((q) => {
          const hit = q.models.filter((m) => m.mentions > 0).length;
          return (
            <article key={q.slug} className="question">
              <div className="question-title">
                <h3>&ldquo;{q.text}&rdquo;</h3>
                <p className="note">{hit === 0 ? "어느 AI도 꺼내지 않았어요" : `${hit}곳이 한 번 이상 꺼냈어요`}</p>
                <SourceLink href={genrankPage.question(q.slug)}>GenRank.com에서 이 질문 보기</SourceLink>
              </div>
              <Tally models={q.models} caption={q.text} small bare />
              <div className="answers">
                <AnswerPeek slug={q.slug} entityId={o.entity.id} name={name} />
              </div>
            </article>
          );
        })}
        </div>
      </section>

      {diet && main && (
        <section className="section" aria-labelledby="reads">
          <div className="section-head">
            <h2 id="reads">AI가 인용한 곳</h2>
            <p className="note">{main.name_ko} 질문, {weekLabel(citations?.week_start)} <SourceLink href={genrankPage.category(main.key)}>GenRank.com에서 {main.name_ko} 보기</SourceLink></p>
          </div>
          <SourceBars diet={diet} />
          {o.sources.length > 0 && (
            <div style={{ marginTop: "2rem" }}>
              <h3 style={{ marginBottom: "0.6rem" }}>{josa(name, "이", "가")} 나온 답변이 인용한 사이트</h3>
              <ul className="chips">
                {o.sources.slice(0, 8).map((s) => <li key={s.domain}>{s.domain} {s.answers}번</li>)}
              </ul>
            </div>
          )}
        </section>
      )}

      {o.co_mentions.length > 0 && (
        <section className="section" aria-labelledby="co">
          <div className="section-head">
            <h2 id="co">같은 답변에 함께 나온 곳</h2>
          </div>
          <ul className="chips" style={{ marginTop: "1rem" }}>
            {o.co_mentions.slice(0, 10).map((c) => (
              <li key={c.id}><Link href={`/b/${c.id}`}>{c.name} {c.answers}번</Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="section" aria-labelledby="site">
        <div className="section-head">
          <h2 id="site">{name} 사이트 점검</h2>
          {siteNow?.host && <p className="note">{siteNow.host}</p>}
        </div>
        {siteNow ? <SiteChecks site={siteNow} /> : <p>점검할 공식 사이트 주소를 찾지 못했어요. 아래에 주소를 넣어 주세요.</p>}
        <h3 style={{ marginTop: "2rem", marginBottom: "0.6rem" }}>다른 브랜드나 사이트도 진단해 보세요</h3>
        <form className="search" action="/search">
          <label htmlFor="site-input" className="sr-only">진단할 브랜드 이름 또는 사이트 주소</label>
          <input id="site-input" name="q" placeholder="브랜드 이름 또는 사이트 주소, 예: example.com" required autoComplete="off" />
          <button type="submit">진단하기</button>
        </form>
        {overrideHost && !siteNow && <p className="note">이 주소에 연결하지 못했어요. 주소를 다시 확인해 주세요.</p>}
      </section>
    </>
  );
}
