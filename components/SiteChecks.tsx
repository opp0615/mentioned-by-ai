import type { SiteState } from "@/lib/insight";
import { AI_BOTS_LABEL } from "@/lib/bots";

function Row({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return (
    <li>
      <span>
        <strong>{title}</strong>
        <span className="note" style={{ display: "block" }}>{detail}</span>
      </span>
      <span className={ok ? "badge yes" : "badge no"}>{ok ? "통과" : "확인 필요"}</span>
    </li>
  );
}

export function SiteChecks({ site }: { site: SiteState }) {
  return (
    <ul className="checks">
      <Row
        ok={site.blocked.length === 0}
        title="AI 수집기 접근 (robots.txt)"
        detail={
          site.robotsFound === false
            ? "robots.txt가 없어요. 없으면 모든 수집기가 읽을 수 있어요."
            : site.blocked.length === 0
              ? "ChatGPT, Claude, Gemini, 네이버 수집기를 막지 않아요."
              : `막힌 수집기: ${site.blocked.map((b) => `${b}(${AI_BOTS_LABEL[b] ?? "AI"})`).join(", ")}`
        }
      />
      <Row ok={site.sitemap === true} title="사이트맵 (sitemap.xml)" detail={site.sitemap ? "사이트맵을 찾았어요." : "robots.txt의 Sitemap 줄과 /sitemap.xml에서 찾지 못했어요."} />
      <Row ok={site.llmsTxt === true} title="AI용 요약 파일 (llms.txt)" detail={site.llmsTxt ? "llms.txt가 있어요." : "없어요. 제안 단계의 규격이라 효과는 아직 검증되지 않았어요."} />
    </ul>
  );
}
