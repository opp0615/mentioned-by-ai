"use client";

import { useState } from "react";

export function CopyDraft({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<string | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("복사했어요. 그 사이트의 제보 메일이나 문의 창에 붙여 넣으세요.");
    } catch {
      setState("복사하지 못했어요. 펼쳐서 직접 선택해 복사해 주세요.");
    }
  };
  return (
    <div className="copy-draft">
      <button type="button" onClick={copy}>{label}</button>
      <span className="note" role="status" aria-live="polite">{state ?? ""}</span>
      <details>
        <summary className="note">초안 보기</summary>
        <pre>{text}</pre>
      </details>
    </div>
  );
}
