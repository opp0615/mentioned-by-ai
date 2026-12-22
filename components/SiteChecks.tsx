import type { SiteState } from "@/lib/insight";
import { AI_BOTS_LABEL } from "@/lib/bots";

function Row({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <li>
      <span className={ok ? "mark yes" : "mark no"} aria-label={ok ? "통과" : "확인 필요"}>{ok ? "O" : "!"}</span>
      <span>
        <strong style={{ fontWeight: 500 }}>{title}</strong>
        <br />
        <span className="note" style={{ margin: 0 }}>{detail}</span>
      </span>
    </li>
  );
}

export function SiteChecks({ site }: { site: SiteState }) {
  return (
    <ul className="checks">
      <Row
        ok={site.blocked.length === 0}
        title={site.blocked.length === 0 ? "AI 수집기를 막지 않았어요" : `AI 수집기 ${site.blocked.length}개가 막혀 있어요`}
        detail={
          site.robotsFound === false
            ? "robots.txt가 없어요. 없으면 모든 수집기가 읽을 수 있어요."
            : site.blocked.length === 0
              ? "robots.txt가 ChatGPT, Claude, Gemini, 네이버 수집기의 접근을 막지 않아요."
              : site.blocked.map((b) => `${b}(${AI_BOTS_LABEL[b] ?? "AI"})`).join(", ")
        }
      />
      <Row ok={site.sitemap === true} title={site.sitemap ? "사이트맵이 있어요" : "사이트맵을 찾지 못했어요"} detail="robots.txt의 Sitemap 줄이나 /sitemap.xml을 확인했어요." />
      <Row ok={site.llmsTxt === true} title={site.llmsTxt ? "llms.txt가 있어요" : "llms.txt가 없어요"} detail="AI용 요약 파일을 두자는 제안 규격이에요. 아직 효과가 검증되지 않았어요." />
    </ul>
  );
}
