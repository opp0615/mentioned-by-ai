import Link from "next/link";
import { redirect } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { Problem } from "@/components/Problem";
import { api, type CategoryListItem, type EntitySearchItem } from "@/lib/genrank";
import { checkSite, normalizeHost, type SiteCheck } from "@/lib/sitecheck";
import { SiteChecks } from "@/components/SiteChecks";

type Props = { searchParams: Promise<{ q?: string; cq?: string; site?: string }> };

const norm = (x: string) => x.toLowerCase().replace(/[\s()（）·.\-_]/g, "");

function isMatch(e: EntitySearchItem, q: string, host: string | null) {
  if (host && e.website && normalizeHostSafe(e.website) === host) return true;
  const nq = norm(q);
  if (nq.length < 2) return false;
  return [e.name, ...(e.aliases ?? [])].some((n) => {
    const nn = norm(n);
    return nn.includes(nq) || (nn.length >= 2 && nq.includes(nn));
  });
}

function isSame(e: EntitySearchItem, q: string, host: string | null) {
  if (host && e.website && normalizeHostSafe(e.website) === host) return true;
  const nq = norm(q);
  return [e.name, ...(e.aliases ?? [])].some((n) => norm(n) === nq);
}

function normalizeHostSafe(x: string) {
  return normalizeHost(x)?.replace(/^www\./, "") ?? null;
}

function looksLikeDomain(q: string) {
  return /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(q.trim());
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", cq = "", site = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const host = looksLikeDomain(query) ? normalizeHost(query) : normalizeHost(site);

  let entities: EntitySearchItem[] = [];
  let categories: CategoryListItem[] = [];
  let failed: unknown = null;
  let byWord = false;
  try {
    if (query.length >= 2) {
      entities = looksLikeDomain(query) && host ? (await api.searchEntitiesByDomain(host)).entities : (await api.searchEntities(query)).entities;
      entities = entities.filter((e) => e.categories.length > 0);
    }
    const catQuery = (cq || (!looksLikeDomain(query) ? query : "")).trim();
    if (catQuery.length >= 2) categories = (await api.searchCategories(catQuery)).categories.filter((c) => c.questions > 0);
    const words = catQuery.split(/[\s,/]+/).filter((w) => w.length >= 2);
    if (cq && categories.length === 0 && words.length > 1) {
      const seen = new Set<string>();
      for (const w of words.slice(0, 4)) {
        for (const c of (await api.searchCategories(w)).categories) {
          if (c.questions > 0 && !seen.has(c.key)) { seen.add(c.key); categories.push(c); }
        }
      }
      categories = categories.slice(0, 10);
      byWord = categories.length > 0;
    }
  } catch (e) {
    failed = e;
  }

  const matchHost = host ? host.replace(/^www\./, "") : null;
  const exact = entities.filter((e) => isMatch(e, query, matchHost));
  const similar = entities.filter((e) => !exact.includes(e));
  const siteParam = host ? `?site=${encodeURIComponent(host)}` : "";
  if (!failed && !cq && query) {
    const same = entities.filter((e) => isSame(e, query, matchHost));
    const target = same.length === 1 ? same[0] : exact.length === 1 ? exact[0] : null;
    if (target) redirect(`/b/${target.id}${looksLikeDomain(query) ? "" : siteParam}`);
  }
  if (!failed && cq && !byWord && categories.length === 1) redirect(`/c/${categories[0].key}${siteParam}`);
  const notFound = Boolean(query) && !failed && exact.length === 0;
  let siteCheck: SiteCheck | null = null;
  if (notFound && host) siteCheck = await checkSite(host);

  return (
    <>
      {!notFound && <div style={{ marginTop: "2.5rem" }}><SearchBox defaultValue={query} /></div>}
      {failed ? <Problem error={failed} /> : null}

      {notFound && (
        <section aria-labelledby="result" style={{ marginTop: "2.5rem" }}>
          <h1 id="result" style={{ fontSize: "1.75rem" }}>{query}, AI 답변에서 아직 이름을 찾지 못했어요</h1>
          <p className="lead measure">GenRank.com이 매주 AI 6곳에 묻는 질문의 답변에서 &ldquo;{query}&rdquo;{looksLikeDomain(query) ? " 사이트로 등록된 브랜드" : ""}가 한 번도 나오지 않았어요. 그래서 이 이름의 기록 대신, 같은 분야에서 AI가 누구를 꺼내는지와 우리 사이트가 AI에게 열려 있는지를 보여 드려요.</p>
          <form className="search stack" action="/search" style={{ marginTop: "1.5rem" }}>
            <input type="hidden" name="q" value={query} />
            <label htmlFor="cq">어떤 분야인가요?</label>
            <input id="cq" name="cq" defaultValue={cq} placeholder="예: 커피, 헬스장, 야구, 화장품" minLength={2} maxLength={100} required autoComplete="off" />
            <label htmlFor="site">우리 사이트 주소 (있으면)</label>
            <input id="site" name="site" defaultValue={host ?? ""} placeholder="example.com" maxLength={200} autoComplete="off" />
            <button type="submit">이 분야로 진단하기</button>
          </form>
        </section>
      )}

      {!notFound && query && !failed && (
        <section className="section" aria-labelledby="brands">
          <h2 id="brands" style={{ marginBottom: "0.75rem" }}>{`어느 것을 진단할까요? ${exact.length}개를 찾았어요`}</h2>
          <EntityList items={exact} />
        </section>
      )}

      {siteCheck && (
        <section className="section" aria-labelledby="sitecheck">
          <div className="section-head"><h2 id="sitecheck">우리 사이트 점검</h2><span className="note">{siteCheck.host}</span></div>
          {siteCheck.error ? (
            <p className="note">{siteCheck.error}</p>
          ) : (
            <SiteChecks site={{ host: siteCheck.host, blocked: siteCheck.blocked, sitemap: siteCheck.sitemap, llmsTxt: siteCheck.llmsTxt, robotsFound: siteCheck.robotsFound }} />
          )}
        </section>
      )}

      {(cq || !notFound) && (
        <section className="section" aria-labelledby="cats">
          <h2 id="cats" style={{ marginBottom: "0.75rem" }}>{cq ? `"${cq}"에 맞는 분야를 골라 주세요` : "분야로 보기"}</h2>
          {byWord && <p className="note">딱 맞는 분야가 없어서 단어별로 찾았어요. 우리 상품을 사는 사람이 AI에게 물을 법한 분야를 골라 주세요.</p>}
          {!notFound && (
            <form className="search" action="/search">
              <input type="hidden" name="q" value={query} />
              {host && <input type="hidden" name="site" value={host} />}
              <label htmlFor="cq2" style={{ position: "absolute", left: "-9999px" }}>분야 이름</label>
              <input id="cq2" name="cq" defaultValue={cq} placeholder="예: 커피, 헬스장, 야구, 화장품" minLength={2} maxLength={100} required autoComplete="off" />
              <button type="submit">분야 찾기</button>
            </form>
          )}
          {categories.length > 0 ? (
            <ul className="list">
              {categories.map((c) => (
                <li key={c.key}>
                  <Link href={`/c/${c.key}${siteParam}`}><strong style={{ fontWeight: 500 }}>{c.name_ko}</strong></Link>
                  <br />
                  <span className="note">질문 {c.questions}개, 브랜드 {c.brands.toLocaleString()}곳. 지금 많이 나오는 곳: {c.leaders.map((l) => l.name).join(", ")}</span>
                </li>
              ))}
            </ul>
          ) : (
            cq && !failed && <p className="note">맞는 분야를 찾지 못했어요. 더 넓은 말(예: 굿즈 대신 스포츠, 의류)로 찾아 주세요.</p>
          )}
        </section>
      )}

      {similar.length > 0 && (
        <details className="section" style={{ marginTop: "2.5rem" }}>
          <summary className="note" style={{ cursor: "pointer" }}>혹시 이 중에 있나요? 이름이 비슷한 곳 {similar.length}개</summary>
          <EntityList items={similar} />
        </details>
      )}
    </>
  );
}

function EntityList({ items }: { items: EntitySearchItem[] }) {
  return (
    <ul className="list">
      {items.map((e) => (
        <li key={e.id}>
          <Link href={`/b/${e.id}`}><strong style={{ fontWeight: 500 }}>{e.name}</strong></Link>
          <br />
          <span className="note">{e.categories.slice(0, 3).map((c) => c.name_ko).join(", ")}{e.website ? `, ${e.website}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}
