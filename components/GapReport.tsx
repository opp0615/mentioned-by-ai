import type { Gap } from "@/lib/gap";
import { genrankPage } from "@/lib/genrank";
import { SourceLink } from "./SourceLink";

function readableTitle(t: string | null): string | null {
  if (!t) return null;
  const s = t.trim();
  if (s.startsWith("<") || !/[가-힣A-Za-z]{2}/.test(s) || /^[0-9A-F]{16,}/.test(s)) return null;
  return s.length > 70 ? s.slice(0, 70) + "…" : s;
}

export function GapReport({ gap, finding, week }: { gap: Gap; finding: string; week: string | null }) {
  const missed = gap.items.filter((q) => q.missedBy.length > 0);
  const clean = gap.items.filter((q) => q.missedBy.length === 0 && q.answers > 0);
  return (
    <section className="section" aria-labelledby="gap">
      <div className="section-head">
        <h2 id="gap">이번 주 우리를 뺀 AI와 그 근거</h2>
        <p className="note">{week ?? "이번 주"}, 질문 {gap.questions}개에 AI 6곳이 한 답 {gap.answers}개</p>
      </div>
      <p className="finding measure">{finding}</p>
      {missed.length > 0 && (
        <div className="qlist">
          {missed.map((q) => (
            <article key={q.slug} className="gap-q">
              <h3>&ldquo;{q.text}&rdquo;</h3>
              <p className="note">
                {q.namedBy.length ? `꺼낸 곳: ${q.namedBy.join(", ")}. ` : ""}뺀 곳: {q.missedBy.join(", ")}.{q.rival ? ` 그 답에 먼저 나온 곳: ${q.rival.name}.` : ""}
              </p>
              {q.sites.length > 0 ? (
                <ul className="gap-sites">
                  {q.sites.map((s) => (
                    <li key={s.domain}>
                      <strong>{s.domain}</strong>
                      <span className="note"> 빠진 답 {s.answers}개가 인용</span>
                      <br />
                      <SourceLink href={s.example.url}>{readableTitle(s.example.title) ?? "인용된 글 열기"}</SourceLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="note">빠진 답이 인용한 사이트가 없거나, 모두 우리가 나온 답에서도 인용된 곳이었어요.</p>
              )}
              <SourceLink href={genrankPage.question(q.slug)}>GenRank.com에서 이 질문의 답변 원문 보기</SourceLink>
            </article>
          ))}
        </div>
      )}
      {clean.length > 0 && <p className="note" style={{ marginTop: "1rem" }}>이번 주 AI가 하나도 빼지 않은 질문: {clean.map((q) => `“${q.text}”`).join(", ")}</p>}
    </section>
  );
}
