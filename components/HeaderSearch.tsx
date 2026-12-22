"use client";

import { usePathname } from "next/navigation";

export function HeaderSearch() {
  const path = usePathname();
  if (path === "/") return null;
  return (
    <form className="search compact" action="/search" role="search">
      <label htmlFor="hq" className="sr-only">브랜드나 사이트 주소로 다시 검색</label>
      <input id="hq" name="q" placeholder="브랜드 또는 사이트 주소" minLength={2} maxLength={100} required autoComplete="off" />
      <button type="submit">검색</button>
    </form>
  );
}
