"use client";

import { useState } from "react";

type Props = { summary: string; csv: string | null; csvName: string; llms: string | null; llmsNote: string | null };

function download(name: string, text: string, type: string) {
  const blob = new Blob([type.startsWith("text/csv") ? "\ufeff" + text : text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportActions({ summary, csv, csvName, llms, llmsNote }: Props) {
  const [done, setDone] = useState<string | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setDone("회의용 요약을 복사했어요. 메신저나 문서에 붙여 넣으세요.");
    } catch {
      setDone("복사하지 못했어요. 아래 요약을 직접 선택해 복사해 주세요.");
    }
  };
  return (
    <div className="report-actions">
      <div className="buttons">
        <button type="button" onClick={copy}>회의용 요약 복사</button>
        {csv && <button type="button" className="ghost" onClick={() => { download(csvName, csv, "text/csv;charset=utf-8"); setDone("연락할 사이트 목록을 내려받았어요. 엑셀에서 열 수 있어요."); }}>연락할 사이트 목록 내려받기</button>}
        {llms && <button type="button" className="ghost" onClick={() => { download("llms.txt", llms, "text/plain;charset=utf-8"); setDone("llms.txt 초안을 내려받았어요. 괄호 안을 채워 사이트 맨 위 폴더에 올리세요."); }}>llms.txt 초안 내려받기</button>}
      </div>
      {llmsNote && <p className="note">{llmsNote}</p>}
      <p className="note" role="status" aria-live="polite">{done ?? ""}</p>
      <details className="summary-text">
        <summary className="note">복사될 요약 보기</summary>
        <pre>{summary}</pre>
      </details>
    </div>
  );
}
