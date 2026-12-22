"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { parseSaved, useSavedRaw } from "./SaveBrand";

type Brief = { id: string; name: string; change: string | null; week: string | null; reached: number } | { id: string; error: string };

export function SavedBrands() {
  const raw = useSavedRaw();
  const saved = useMemo(() => (raw === null ? null : parseSaved(raw)), [raw]);
  const [briefs, setBriefs] = useState<Record<string, Brief>>({});
  useEffect(() => {
    for (const b of saved ?? []) {
      fetch(`/api/brief?id=${encodeURIComponent(b.id)}`)
        .then((r) => r.json())
        .then((j: Brief) => setBriefs((m) => ({ ...m, [b.id]: j })))
        .catch(() => setBriefs((m) => ({ ...m, [b.id]: { id: b.id, error: "불러오지 못했어요." } })));
    }
  }, [saved]);
  if (!saved || saved.length === 0) return null;
  return (
    <section className="section saved" aria-labelledby="saved">
      <div className="section-head"><h2 id="saved">매주 보는 브랜드, 이번 주</h2></div>
      <ul className="list">
        {saved.map((b) => {
          const x = briefs[b.id];
          return (
            <li key={b.id}>
              <Link href={`/b/${b.id}`}><strong style={{ fontWeight: 600 }}>{b.name}</strong></Link>
              <br />
              <span className="note">
                {!x ? "이번 주 결과를 불러오는 중이에요." : "error" in x ? x.error : `${x.change ?? "순위 기록이 없어요."} AI 6곳 중 ${x.reached}곳이 꺼냈어요.${x.week ? ` ${x.week}.` : ""}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
