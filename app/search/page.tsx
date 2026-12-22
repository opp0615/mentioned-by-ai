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
          <h1 id="result" style={{ fontSize: "1.75rem" }}>{query}, AI 답변에 아직 나오지 않아요</h1>
          <p className="lead measure">GenRank.com이 매주 AI 6곳에 묻는 질문의 답변을 모두 뒤졌는데, &ldquo;{query}&rdquo;{looksLikeDomain(query) ? " 사이트의 브랜드" : ""}가 한 번도 나오지 않았어요. AI에게 물어도 아직 이 이름을 추천하지 않는다는 뜻이에요.</p>
        </section>
      )}

      {siteCheck && (
        <section className="section" aria-labelledby="sitecheck">
          <div className="section-head"><h2 id="sitecheck">사이트는 AI가 읽을 수 있나요?</h2><span className="note">{siteCheck.host}</span></div>
          {siteCheck.error ? (
            <p className="note">{siteCheck.error}</p>
          ) : (
            <>
              <SiteChecks site={{ host: siteCheck.host, blocked: siteCheck.blocked, sitemap: siteCheck.sitemap, llmsTxt: siteCheck.llmsTxt, robotsFound: siteCheck.robotsFound }} />
              <p className="measure" style={{ marginTop: "1rem" }}>{siteCheck.blocked.length === 0 && siteCheck.sitemap ? "사이트 쪽은 막힌 곳이 없어요. 그러니 이름이 안 나오는 이유는 사이트 안이 아니라 밖에 있어요." : "AI가 사이트를 제대로 못 읽고 있을 수 있어요. 확인 필요 항목부터 고쳐 주세요. 다만 이것만으로 이름이 나오지는 않아요."}</p>
            </>
          )}
        </section>
      )}

      {notFound && (
        <section className="section" aria-labelledby="why">
          <h2 id="why">이름이 나오는 브랜드와 무엇이 다른가요?</h2>
          <p className="measure" style={{ marginTop: "0.75rem" }}>AI는 답을 만들 때 리뷰, 뉴스, 커뮤니티 글, 비교 글을 읽고, 그 글에 자주 나오는 이름을 꺼내요. 맘스터치나 스타벅스가 나오는 건 그 브랜드 사이트가 좋아서라기보다, AI가 읽는 남의 글에 그 이름이 많이 적혀 있어서예요.</p>
          <p className="measure" style={{ marginTop: "0.75rem" }}>그래서 할 일은 우리 분야에서 AI가 어떤 사이트를 읽는지 알고, 그곳에 우리 이름이 오르게 하는 거예요. 분야를 알려 주시면 그 분야에서 AI가 꺼내는 브랜드와 AI가 읽은 사이트 목록을 보여 드려요.</p>
          <form className="search stack" action="/search" style={{ marginTop: "1.5rem" }}>
            <input type="hidden" name="q" value={query} />
            {host && <input type="hidden" name="site" value={host} />}
            <label htmlFor="cq">우리 상품을 사려는 사람은 AI에게 어떤 분야를 물을까요?</label>
            <input id="cq" name="cq" defaultValue={cq} placeholder="예: 커피, 헬스장, 야구, 화장품" minLength={2} maxLength={100} required autoComplete="off" />
            {!host && <label htmlFor="site">우리 사이트 주소 (있으면)</label>}
            {!host && <input id="site" name="site" placeholder="example.com" maxLength={200} autoComplete="off" />}
            <button type="submit">이 분야 보기</button>
          </form>
        </section>
      )}

      {!notFound && query && !failed && (
        <section className="section" aria-labelledby="brands">
          <h2 id="brands" style={{ marginBottom: "0.75rem" }}>{`어느 것을 진단할까요? ${exact.length}개를 찾았어요`}</h2>
          <EntityList items={exact} />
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
