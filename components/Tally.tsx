import type { ModelCell } from "@/lib/genrank";
import { panelOnly } from "@/lib/surfaces";

export function Tally({ models, caption, small = false }: { models: ModelCell[]; caption?: string; small?: boolean }) {
  const rows = panelOnly(models);
  return (
    <div className="tally" role="table" aria-label={caption ?? "AI별 언급 횟수"}>
      {rows.map((m) => (
        <div key={m.surface.label} role="row" style={{ display: "contents" }}>
          <span className="tally-label" role="rowheader">{m.surface.label}</span>
          <span className="tally-row" role="cell">
            <span className={small ? "cells small" : "cells"} aria-hidden="true">
              {Array.from({ length: Math.max(m.trials, 1) }, (_, i) => (
                <span key={i} className={i < m.mentions ? "cell hit" : "cell"} />
              ))}
            </span>
            <span className="tally-count">
              {m.trials === 0 ? "아직 묻지 않음" : `${m.trials}번 중 ${m.mentions}번`}
              {m.mentions > 0 && m.mean_rank ? `, 평균 ${Math.round(m.mean_rank * 10) / 10}번째` : ""}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
