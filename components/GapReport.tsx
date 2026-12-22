import type { Gap, GapSite, QuestionGap } from "@/lib/gap";
import { josa } from "@/lib/josa";
import { CopyDraft } from "./CopyDraft";
import { genrankPage } from "@/lib/genrank";
import { SourceLink } from "./SourceLink";

function readableTitle(t: string | null): string | null {
  if (!t) return null;
  const s = t.trim();
  if (s.startsWith("<") || !/[가-힣A-Za-z]{2}/.test(s) || /^[0-9A-F]{16,}/.test(s)) return null;
  return s.length > 70 ? s.slice(0, 70) + "…" : s;
}

function draft(brand: string, q: QuestionGap, s: GapSite, week: string | null): string {
  const title = readableTitle(s.example.title);
  const source = title ? `글 “${title}”` : "글";
  const rival = q.rival ? ` 이 질문에 ${josa(brand, "을", "를")} 뺀 AI 답에서는 ${josa(q.rival.name, "이", "가")} 가장 먼저 나와요.` : "";
  return [
    `안녕하세요, ${s.domain} 담당자님.`,
    "",
    `${brand} 마케팅 담당자입니다. 요즘 AI에게 “${q.text}”라고 물으면 ${josa(s.by.join(", "), "이", "가")} ${s.domain}의 ${josa(source, "을", "를")} 근거로 답하고 있어요(GenRank.com, ${week ?? "이번 주 측정"}). 그런데 그 답에는 ${josa(brand, "이", "가")} 빠져 있어요.${rival}`,
    "",
    `이 주제로 글을 고치거나 새로 쓰실 계획이 있으면 ${brand} 소개, 가격, 사진 자료를 보내 드리고 싶어요. 필요한 형식을 알려 주시면 맞춰 드릴게요.`,
    "",
    `AI가 인용한 글: ${s.example.url}`,
    "",
    `${brand} 드림`,
  ].join("\n");
}

export function GapReport({ gap, finding, week, brand }: { gap: Gap; finding: string; week: string | null; brand: string }) {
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
                      <span className="note"> {josa(s.by.join(", "), "이", "가")} 인용</span>
                      <br />
                      <SourceLink href={s.example.url}>{readableTitle(s.example.title) ?? "인용된 글 열기"}</SourceLink>
                      <CopyDraft text={draft(brand, q, s, week)} label="제보 메일 초안 복사" />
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
