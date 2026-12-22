import type { Metadata } from "next";
import Link from "next/link";
import { Problem } from "@/components/Problem";
import { SiteChecks } from "@/components/SiteChecks";
import { api, genrankPage, weekLabel, type CategoryQuestions, type Citations, type Rankings } from "@/lib/genrank";
import { SourceLink } from "@/components/SourceLink";
import { buildActions, sourceDiet, type SiteState } from "@/lib/insight";
import { checkSite, normalizeHost } from "@/lib/sitecheck";
import { SourceBars } from "@/components/SourceBars";

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ site?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  try {
    const r = await api.rankings(key);
    return { title: `${r.category.name_ko}: AI가 추천하는 곳과 읽는 곳`, description: `${r.category.name_ko} 질문에 AI 6곳이 가장 많이 꺼낸 곳은 ${r.rankings.slice(0, 3).map((x) => x.name).join(", ")}. AI가 읽은 사이트 종류와 할 일까지. 출처: GenRank.com` };
  } catch {
    return { title: "AI 추천 진단" };
  }
}

function monthlySearches(q: CategoryQuestions["questions"][number]): number | null {
  const s = q.signals;
  if (!s) return null;
  const n = (s.naver_pc ?? 0) + (s.naver_mobile ?? 0);
  return n > 0 ? n : null;
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { key } = await params;
  const { site } = await searchParams;
  let rankings: Rankings;
  let questions: CategoryQuestions | null = null;
  let citations: Citations | null = null;
  try {
    rankings = await api.rankings(key);
  } catch (e) {
    return <Problem error={e} />;
  }
  try {
    questions = await api.questions(key);
  } catch {
    questions = null;
  }
  try {
    citations = await api.citations(key);
  } catch {
    citations = null;
  }

  const host = site ? normalizeHost(site) : null;
  const check = host ? await checkSite(host) : null;
  const siteNow: SiteState | null = check && !check.error ? { host: check.host, blocked: check.blocked, sitemap: check.sitemap, llmsTxt: check.llmsTxt, robotsFound: check.robotsFound } : null;
  const diet = citations ? sourceDiet(citations) : null;
  const name = rankings.category.name_ko;
  const actions = buildActions({ diet, totals: null, site: siteNow, categoryName: name });
  const qs = (questions?.questions ?? []).filter((q) => q.status === "active");

  return (
    <>
      <p className="crumb"><Link href="/">처음으로</Link></p>
      <h1>{name}</h1>
      <p className="meta-line">
        {weekLabel(rankings.week_start) && <span>{weekLabel(rankings.week_start)}</span>}
        <SourceLink href={genrankPage.category(key)}>GenRank.com에서 {name} 순위 보기</SourceLink>
      </p>
      <p className="lead measure">
        AI 답변에 아직 이름이 없다면, 먼저 이 분야에서 AI가 누구를 꺼내고 무엇을 읽는지 보세요. 우리 사이트 주소를 넣으면 AI에게 열려 있는지도 점검해 드려요.
      </p>

      <section className="section" aria-labelledby="site">
        <div className="section-head"><h2 id="site">우리 사이트 점검</h2></div>
        <form className="search" action={`/c/${key}`} style={{ marginTop: "1.25rem" }}>
          <label htmlFor="site-input" className="sr-only">점검할 사이트 주소</label>
          <input id="site-input" name="site" defaultValue={host ?? ""} placeholder="예: example.com" required autoComplete="off" />
          <button type="submit">점검하기</button>
        </form>
        {check?.error && <p className="note">{check.error}</p>}
        {site && !host && <p className="note">사이트 주소 형식이 아니에요. example.com처럼 넣어 주세요.</p>}
        {siteNow && <SiteChecks site={siteNow} />}
      </section>

      {actions.length > 0 && (
        <section className="section" aria-labelledby="todo">
          <div className="section-head"><h2 id="todo">지금 할 일</h2></div>
          <ol className="actions">
            {actions.map((a) => (
              <li key={a.title}><strong style={{ fontWeight: 500 }}>{a.title}</strong><p>{a.why}</p></li>
            ))}
          </ol>
          <p className="note">AI가 무엇을 인용했는지에서 나온 제안이에요. 이대로 하면 순위가 오른다는 보장은 없어요.</p>
        </section>
      )}

      {qs.length > 0 && (
        <section className="section" aria-labelledby="qs">
          <div className="section-head"><h2 id="qs">AI가 받는 질문</h2></div>
          <p className="note">이 분야에서 GenRank.com이 AI에게 매주 던지는 질문이에요. 우리 상품 소개가 이 질문에 답이 되는지 보세요.</p>
          <ul className="list">
            {qs.map((q) => {
              const n = monthlySearches(q);
              return (
                <li key={q.slug}>
                  &ldquo;{q.text}&rdquo; <SourceLink href={genrankPage.question(q.slug)}>GenRank.com에서 보기</SourceLink>
                  {n && <><br /><span className="note">네이버 월 검색 약 {n.toLocaleString()}회</span></>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="section" aria-labelledby="top">
        <div className="section-head"><h2 id="top">AI 답변에 많이 나오는 곳</h2></div>
        <p className="note">{weekLabel(rankings.week_start)} 기준, 이 분야 {rankings.total.toLocaleString()}곳 중 상위 10곳이에요.</p>
        <table className="rank-table">
          <tbody>
            {rankings.rankings.map((r) => (
              <tr key={r.id}>
                <td>{r.rank}</td>
                <td><Link href={`/b/${r.id}`}>{r.name}</Link></td>
                <td style={{ textAlign: "right" }}><SourceLink href={genrankPage.entity(r.slug)}>GenRank.com</SourceLink></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {diet && (
        <section className="section" aria-labelledby="reads">
          <div className="section-head"><h2 id="reads">AI별로 많이 인용한 사이트 종류</h2></div>
          <p className="note">{weekLabel(citations?.week_start)}, 이 분야 질문에 답한 내용이에요. <SourceLink href={genrankPage.category(key)}>GenRank.com에서 보기</SourceLink></p>
          <SourceBars diet={diet} />
          {citations && citations.domains.length > 0 && (
            <>
              <h3 style={{ marginTop: "1.5rem" }}>가장 많이 인용된 사이트</h3>
              <ul className="chips">
                {citations.domains.slice(0, 10).map((d) => <li key={d.domain}>{d.domain} {d.responses}번</li>)}
              </ul>
            </>
          )}
        </section>
      )}
    </>
  );
}
