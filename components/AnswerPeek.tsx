"use client";

import { useState } from "react";
import type { AnswerPeekItem } from "@/app/api/answers/route";

type Payload = { week: string; question: string; items: AnswerPeekItem[] } | { error: string };

export function AnswerPeek({ slug, entityId, name }: { slug: string; entityId: string; name: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);

  async function load(force = false) {
    if ((data && !force) || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/answers?slug=${encodeURIComponent(slug)}&entity=${encodeURIComponent(entityId)}&name=${encodeURIComponent(name)}`);
      setData((await res.json()) as Payload);
    } catch {
      setData({ error: "답변을 불러오지 못했어요. 다시 열어 주세요." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className="answers" onToggle={(e) => (e.currentTarget.open ? load() : undefined)}>
      <summary>AI 답변 원문 보기</summary>
      {loading && <p className="note">답변을 불러오는 중이에요.</p>}
      {data && "error" in data && (
        <p className="note">
          {data.error}{" "}
          <button type="button" onClick={() => load(true)} style={{ font: "inherit", background: "none", border: 0, color: "var(--hit-ink)", textDecoration: "underline", cursor: "pointer", padding: 0 }}>
            다시 시도
          </button>
        </p>
      )}
      {data && "items" in data && (
        <div className="quotes">
          <p className="note" style={{ margin: 0 }}>{data.week} 주에 받은 답변이에요.</p>
          {data.items.map((it) => (
            <div key={it.surface} className={it.rank ? "quote hit" : "quote"}>
              <span className="who">
                {it.surface}
                {it.status !== "ok" ? ": 이번 주에는 AI 답변이 없었어요" : it.rank ? `: ${it.rank}번째로 언급` : ": 언급하지 않음"}
              </span>
              {it.excerpt && <p>{it.excerpt}</p>}
              {!it.rank && it.status === "ok" && it.instead.length > 0 && <p>대신 꼽은 곳: {it.instead.join(", ")}</p>}
              {it.domains.length > 0 && <p className="note" style={{ margin: 0 }}>인용한 사이트: {it.domains.join(", ")}</p>}
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
