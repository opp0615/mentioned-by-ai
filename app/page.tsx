import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { Legend, Tally } from "@/components/Tally";
import { api, genrankPage, weekLabel, type Overview } from "@/lib/genrank";
import { SourceLink } from "@/components/SourceLink";
import { panelOnly } from "@/lib/surfaces";
import { josa } from "@/lib/josa";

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
  const d = await demo();
  return (
    <>
      <section className="hero">
        <h1>AI에게 물으면, 우리 브랜드가 나올까요?</h1>
        <p className="lead">
          ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭에 매주 같은 질문을 던진 기록으로, 우리 이름이 몇 번 나왔고 AI가 무엇을 읽고 답했는지 보여 드려요.
        </p>
        <SearchBox autoFocus />
        <ul className="examples" aria-label="예시로 해 보기">
          {EXAMPLES.map((x) => (
            <li key={x}><Link href={`/search?q=${encodeURIComponent(x)}`}>{x}</Link></li>
          ))}
        </ul>
      </section>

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
            <p className="note">AI 6곳이 4주 동안 몇 번 꺼냈는지, 질문별 답변 원문, AI마다 인용한 사이트 종류, 같이 나온 브랜드, 공식 사이트 점검, 지금 할 일을 보여 드려요.</p>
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
