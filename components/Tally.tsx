import type { ModelCell } from "@/lib/genrank";
import { panelOnly } from "@/lib/surfaces";

export function Legend() {
  return (
    <span className="legend" aria-hidden="true">
      <span><i className="hit" />이름이 나온 답변</span>
      <span><i />나오지 않은 답변</span>
    </span>
  );
}

export function Tally({ models, caption, small = false, bare = false }: { models: ModelCell[]; caption?: string; small?: boolean; bare?: boolean }) {
  const rows = panelOnly(models);
  return (
    <ul className={bare ? "tally bare" : "tally"} aria-label={caption ?? "AI별 언급 횟수"}>
      {rows.map((m) => (
        <li key={m.surface.label}>
          <span className="tally-label">{m.surface.label}</span>
          <span className={small ? "cells small" : "cells"} aria-hidden="true">
            {Array.from({ length: Math.max(m.trials, 1) }, (_, i) => (
              <span key={i} className={i < m.mentions ? "cell hit" : "cell"} />
            ))}
          </span>
          <span className="tally-count">
            {m.trials === 0 ? "아직 묻지 않음" : m.mentions === 0 ? `${m.trials}번 물어 한 번도 안 나옴` : `${m.trials}번 물어 ${m.mentions}번 나옴`}
            {m.mentions > 0 && m.mean_rank ? `, 평균 ${Math.round(m.mean_rank * 10) / 10}번째` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}
