"use client";

import { useMemo, useSyncExternalStore } from "react";

export const SAVED_KEY = "mentioned-by-ai:brands";
export type SavedBrand = { id: string; name: string; savedAt: string };

const CHANGE_EVENT = "mentioned-by-ai:saved";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useSavedRaw(): string | null {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(SAVED_KEY) ?? "[]", () => null);
}

export function parseSaved(raw: string | null): SavedBrand[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string" && typeof x.name === "string") : [];
  } catch {
    return [];
  }
}

export function SaveBrand({ id, name }: { id: string; name: string }) {
  const raw = useSavedRaw();
  const saved = useMemo(() => parseSaved(raw).some((b) => b.id === id), [raw, id]);
  const toggle = () => {
    const list = parseSaved(localStorage.getItem(SAVED_KEY)).filter((b) => b.id !== id);
    if (!saved) list.unshift({ id, name, savedAt: new Date().toISOString() });
    localStorage.setItem(SAVED_KEY, JSON.stringify(list.slice(0, 10)));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  return (
    <div className="save-brand">
      <button type="button" className={saved ? "ghost" : ""} onClick={toggle} aria-pressed={saved}>
        {saved ? "매주 보는 브랜드에서 빼기" : "매주 볼 브랜드로 저장"}
      </button>
      <p className="note">{saved ? "첫 화면에서 이번 주 순위와 지난주 대비 변화를 바로 보여 드려요. 이 기기에만 저장돼요." : "저장하면 다음 주 월요일 첫 화면에서 지난주 대비 변화를 먼저 보여 드려요. 로그인 없이 이 기기에만 저장돼요."}</p>
    </div>
  );
}
