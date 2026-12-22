import Link from "next/link";
import { redirect } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { Problem } from "@/components/Problem";
import { api, type CategoryListItem, type EntitySearchItem } from "@/lib/genrank";
import { normalizeHost } from "@/lib/sitecheck";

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
  try {
    if (query.length >= 2) {
      entities = looksLikeDomain(query) && host ? (await api.searchEntitiesByDomain(host)).entities : (await api.searchEntities(query)).entities;
      entities = entities.filter((e) => e.categories.length > 0);
    }
    const catQuery = (cq || (!looksLikeDomain(query) ? query : "")).trim();
    if (catQuery.length >= 2) categories = (await api.searchCategories(catQuery)).categories.filter((c) => c.questions > 0);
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

  return (
    <>
      <div style={{ marginTop: "2.5rem" }}><SearchBox defaultValue={query} /></div>
      {failed ? <Problem error={failed} /> : null}

      {query && !failed && (
        <section className="section" aria-labelledby="brands">
          <h2 id="brands" style={{ marginBottom: "0.75rem" }}>{exact.length ? `어느 것을 진단할까요? ${exact.length}개를 찾았어요` : `지수에서 "${query}" 이름을 찾지 못했어요`}</h2>
          {exact.length ? (
            <EntityList items={exact} />
          ) : (
            <p>
              AI 서비스 6곳의 답변에 아직 잡히지 않았을 수 있어요. 아래 분야로 보기에서 우리 상품이 속한 분야를 고르면, 그 분야에서 AI가 누구를 추천하는지와 우리가 할 일을 보여 드려요.
            </p>
          )}
          {similar.length > 0 && (
            <details style={{ marginTop: "1rem" }}>
              <summary className="note" style={{ cursor: "pointer" }}>이름이 비슷한 다른 곳 {similar.length}개</summary>
              <EntityList items={similar} />
            </details>
          )}
        </section>
      )}

      <section className="section" aria-labelledby="cats">
        <h2 id="cats" style={{ marginBottom: "0.75rem" }}>분야로 보기</h2>
        <form className="search" action="/search">
          <input type="hidden" name="q" value={query} />
          {host && <input type="hidden" name="site" value={host} />}
          <label htmlFor="cq" style={{ position: "absolute", left: "-9999px" }}>분야 이름</label>
          <input id="cq" name="cq" defaultValue={cq} placeholder="예: 커피, 헬스장, 야구, 화장품" minLength={2} maxLength={100} required autoComplete="off" />
          <button type="submit">분야 찾기</button>
        </form>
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
