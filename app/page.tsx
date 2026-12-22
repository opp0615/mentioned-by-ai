import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { Legend, Tally } from "@/components/Tally";
import { api, genrankPage, weekLabel, type Overview } from "@/lib/genrank";
import { SourceLink } from "@/components/SourceLink";
import { panelOnly } from "@/lib/surfaces";
import { josa } from "@/lib/josa";
import { SavedBrands } from "@/components/SavedBrands";
import { ReportActions } from "@/components/ReportActions";
import { rankChange, rankChangeText, readGap } from "@/lib/gap";
import { gapCsv, gapFinding, meetingSummary } from "@/lib/report";
import { totalsBySurface } from "@/lib/insight";
import { Quiz } from "@/components/Quiz";
import { quizRounds } from "@/lib/quiz";

const EXAMPLES = ["맘스터치", "스타벅스", "캔바", "한샘", "준오헤어"];
const DEMO_ID = "246b178b-9833-47b1-96ca-60ce0df8aa0e";

async function demo(): Promise<{ o: Overview; q: Overview["questions"][number] } | null> {
  try {
    const o = await api.overview(DEMO_ID);
    const q = [...o.questions].sort((a, b) => {
      const spread = (x: typeof a) => x.models.filter((m) => m.mentions > 0).length;
      return Math.abs(spread(a) - 3) - Math.abs(spread(b) - 3);
    })[0];
    return q ? { o, q } : null;
  } catch {
    return null;
  }
}

function contrast(q: Overview["questions"][number]) {
  const rows = panelOnly(q.models).filter((m) => m.trials > 0);
  if (rows.length < 2) return "";
  const hi = rows.reduce((a, b) => (b.mentions > a.mentions ? b : a));
  const lo = rows.reduce((a, b) => (b.mentions < a.mentions ? b : a));
  if (hi.mentions === lo.mentions) return "";
  const loText = lo.mentions === 0 ? "한 번도 꺼내지 않았고" : `${lo.mentions}번 꺼냈고`;
  return `같은 질문인데 ${josa(lo.surface.label, "은", "는")} ${lo.trials}번 중 ${loText}, ${josa(hi.surface.label, "은", "는")} ${hi.trials}번 중 ${hi.mentions}번 꺼냈어요.`;
}

export default async function Home() {
  const [d, rounds] = await Promise.all([demo(), quizRounds().catch(() => [])]);
  const gap = d ? await readGap(d.o).catch(() => null) : null;
  const main = d ? [...d.o.categories].filter((c) => c.rank && c.level > 1 && c.mentions_4w > 0).sort((a, b) => b.mentions_4w - a.mentions_4w)[0] ?? null : null;
  const change = d ? rankChange(d.o, main?.key ?? null) : null;
  const changeText = change ? rankChangeText(change) : null;
  const totals = d ? totalsBySurface(d.o.questions.filter((q) => q.status === "active")) : [];
  const reached = totals.filter((t) => t.mentions > 0).length;
  const answered = totals.reduce((n, t) => n + t.trials, 0);
  const mentioned = totals.reduce((n, t) => n + t.mentions, 0);
  const gapWeek = weekLabel(gap?.week);
  const finding = d && gap ? gapFinding(d.o.entity.name, gap, gapWeek) : null;
  const summary = d ? meetingSummary({ name: d.o.entity.name, week: weekLabel(d.o.meta.week_start), reached, answered, mentioned, change: changeText, finding, todo: null, url: `https://mentioned-by-ai.vercel.app/b/${DEMO_ID}` }) : "";
  return (
    <>
      <section className="hero">
        <h1>이번 주 AI는 우리 브랜드를 추천했을까요?</h1>
        <p className="lead">
          GenRank.com이 매주 ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭에 같은 질문을 던진 기록이에요. 먼저 맞혀 보고, 우리 브랜드는 월요일 회의 전에 보고서로 받아 보세요.
        </p>
        <Quiz rounds={rounds} weekText={weekLabel(rounds[0]?.week)} />
        <h2 className="search-label" id="own">우리 브랜드 이번 주 보고서 받기</h2>
        <SearchBox />
        <ul className="examples" aria-label="예시로 해 보기">
          {EXAMPLES.map((x) => (
            <li key={x}><Link href={`/search?q=${encodeURIComponent(x)}`}>{x}</Link></li>
          ))}
        </ul>
      </section>

      <SavedBrands />

      {d && (
        <section className="section" aria-labelledby="preview">
          <div className="section-head">
            <h2 id="preview">{d.o.entity.name} 이번 주 보고서 미리보기</h2>
            <Link href={`/b/${DEMO_ID}`} className="note">보고서 전체 보기</Link>
          </div>
          <div className="score-card">
            <p className="caption">지난 4주, AI 6곳 답변 {answered}번 중 {mentioned}번 이름이 나왔어요. 6곳 중 {reached}곳이 꺼냈어요.</p>
            {changeText && <p className="change-line">{changeText}</p>}
            {finding && <p className="finding">{finding}</p>}
            <p className="meta-line">{gapWeek && <span>{gapWeek}</span>}<SourceLink href={genrankPage.entity(d.o.entity.slug)}>GenRank.com에서 {d.o.entity.name} 보기</SourceLink></p>
          </div>
          <ReportActions summary={summary} csv={gap ? gapCsv(gap) : null} csvName={`${d.o.entity.name}-연락할-사이트.csv`} llms={null} llmsNote={null} />
        </section>
      )}

      {d && (
        <section className="section" aria-labelledby="how">
          <div className="section-head">
            <h2 id="how">칸 하나가 답변 하나예요</h2>
            <Legend />
          </div>
          <div className="qlist"><div className="question">
            <div className="question-title">
              <h3>&ldquo;{d.q.text}&rdquo;</h3>
              <p className="note">
                GenRank.com이 이 질문을 매주 한 번씩 AI 6곳에 똑같이 물었어요. 초록 칸은 그 주 답변에 {josa(d.o.entity.name, "이", "가")} 나왔다는 뜻이고, &lsquo;평균 5번째&rsquo;처럼 적힌 건 답변이 추천한 목록에서 몇 번째로 나왔는지예요. {contrast(d.q)}
              </p>
              <p className="meta-line"><Link href={`/b/${DEMO_ID}`}>{d.o.entity.name} 진단 전체 보기</Link>{weekLabel(d.o.meta.week_start) && <span>{weekLabel(d.o.meta.week_start)}까지</span>}<SourceLink href={genrankPage.question(d.q.slug)}>GenRank.com에서 이 질문 보기</SourceLink></p>
            </div>
            <Tally models={d.q.models} caption={`${d.o.entity.name}, ${d.q.text}`} small bare />
          </div></div>
        </section>
      )}

      <section className="section" aria-labelledby="flow">
        <div className="section-head">
          <h2 id="flow">진단에서 보여 드리는 것</h2>
        </div>
        <div className="two-col" style={{ marginTop: "1.25rem" }}>
          <div>
            <h3>검색해서 나오면</h3>
            <p className="note">이번 주 우리를 뺀 AI와 그 답이 읽은 사이트, 우리 대신 먼저 나온 곳, 지난주 대비 순위를 보여 드려요. 회의용 요약은 복사하고, 연락할 사이트 목록과 llms.txt 초안은 내려받아요. 저장해 두면 다음 주 첫 화면에서 바로 보여요.</p>
          </div>
          <div>
            <h3>검색해도 안 나오면</h3>
            <p className="note">아직 AI 답변에 잡히지 않았을 수 있어요. 분야를 고르면 그 분야에서 AI가 누구를 꺼내는지, 무엇을 읽는지, 우리 사이트가 AI에게 열려 있는지 점검해 드려요.</p>
          </div>
        </div>
      </section>
    </>
  );
}
