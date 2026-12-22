"use client";

import Link from "next/link";
import { useState } from "react";
import type { QuizRound } from "@/lib/quiz";
import { josa } from "@/lib/josa";

const SITE = "https://mentioned-by-ai.vercel.app";
const GENRANK_Q = "https://www.genrank.com/ko-kr/q/";

type Props = { rounds: QuizRound[]; weekText: string | null };

export function Quiz({ rounds, weekText }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [shared, setShared] = useState<string | null>(null);

  if (rounds.length === 0) return null;
  const finished = index >= rounds.length;
  const round = rounds[Math.min(index, rounds.length - 1)];

  const toggle = (label: string) => {
    if (revealed) return;
    const next = new Set(picked);
    if (next.has(label)) next.delete(label);
    else next.add(label);
    setPicked(next);
  };

  const reveal = () => {
    const right = round.panel.filter((p) => picked.has(p.label) === !p.named).length;
    setScore((s) => ({ right: s.right + right, total: s.total + round.panel.length }));
    setRevealed(true);
  };

  const next = () => {
    setIndex((i) => i + 1);
    setPicked(new Set());
    setRevealed(false);
  };

  const restart = () => {
    setIndex(0);
    setPicked(new Set());
    setRevealed(false);
    setScore({ right: 0, total: 0 });
    setShared(null);
  };

  const share = async () => {
    const brands = rounds.map((r) => r.brand.name).join(", ");
    const text = `이번 주 AI 6곳 중 누가 ${josa(brands, "을", "를")} 뺐는지 맞히기, 나는 ${score.total}곳 중 ${score.right}곳 맞혔어요.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "AI 추천 진단", text, url: SITE });
        setShared("공유했어요.");
        return;
      }
      await navigator.clipboard.writeText(`${text} ${SITE}`);
      setShared("결과와 주소를 복사했어요. 메신저에 붙여 넣으세요.");
    } catch {
      setShared("공유하지 못했어요. 주소를 직접 복사해 주세요.");
    }
  };

  if (finished) {
    return (
      <div className="quiz" aria-live="polite">
        <p className="quiz-step">맞히기 끝</p>
        <p className="quiz-score">{score.total}곳 중 {score.right}곳 맞혔어요.</p>
        <p className="note">같은 질문이어도 AI마다 꺼내는 브랜드가 달라요. 우리 브랜드는 어느 AI가 빼는지 직접 찾아보세요.</p>
        <div className="quiz-actions">
          <button type="button" onClick={share}>결과 공유하기</button>
          <button type="button" className="ghost" onClick={restart}>처음부터 다시</button>
        </div>
        <p className="note" role="status">{shared ?? ""}</p>
      </div>
    );
  }

  const named = round.panel.filter((p) => p.named).map((p) => p.label);
  const missed = round.panel.filter((p) => !p.named).map((p) => p.label);
  const roundRight = round.panel.filter((p) => picked.has(p.label) === !p.named).length;

  return (
    <div className="quiz">
      <p className="quiz-step">{rounds.length}문제 중 {index + 1}번째{weekText ? `, ${weekText}` : ""}</p>
      <h2 className="quiz-q">
        AI에게 &ldquo;{round.question.text}&rdquo;라고 물었어요. {josa(round.brand.name, "을", "를")} 뺀 AI를 모두 골라 보세요.
      </h2>
      <ul className="quiz-panel" aria-label="AI 고르기">
        {round.panel.map((p) => {
          const on = picked.has(p.label);
          const state = !revealed ? "" : on === !p.named ? " right" : " wrong";
          return (
            <li key={p.label}>
              <button type="button" className={`quiz-chip${on ? " on" : ""}${state}`} aria-pressed={on} onClick={() => toggle(p.label)} disabled={revealed}>
                <span className="quiz-ai">{p.label}</span>
                {revealed && (
                  <span className="quiz-truth">
                    {p.named ? "꺼냈어요" : p.first ? `뺐어요, 대신 ${p.first}` : "뺐어요"}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {!revealed ? (
        <div className="quiz-actions">
          <button type="button" onClick={reveal}>정답 보기</button>
          <p className="note">{picked.size === 0 ? "아무것도 고르지 않으면 모든 AI가 꺼냈다고 답한 거예요." : `${picked.size}곳 골랐어요.`}</p>
        </div>
      ) : (
        <div className="quiz-result" aria-live="polite">
          <p className="quiz-score">{round.panel.length}곳 중 {roundRight}곳 맞혔어요.</p>
          <p>
            {named.length > 0 && `${josa(named.join(", "), "은", "는")} ${josa(round.brand.name, "을", "를")} 꺼냈고, `}
            {josa(missed.join(", "), "은", "는")} 뺐어요.
            {round.rival && ` 뺀 답에서 가장 먼저 나온 곳은 ${josa(round.rival, "이에요", "예요")}.`}
            {round.sites.length > 0 && ` 뺀 답이 읽은 ${josa(round.sites.join(", "), "은", "는")} ${josa(round.brand.name, "을", "를")} 꺼낸 답에서는 인용되지 않았어요.`}
          </p>
          <p className="meta-line">
            <Link href={`/b/${round.brand.id}`}>{round.brand.name} 이번 주 보고서 보기</Link>
            <a href={GENRANK_Q + encodeURIComponent(round.question.slug)} target="_blank" rel="noopener">GenRank.com에서 이 질문의 답변 보기</a>
          </p>
          <div className="quiz-actions">
            <button type="button" onClick={next}>{index + 1 < rounds.length ? "다음 문제" : "결과 보기"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
