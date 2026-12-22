export function SearchBox({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form className="search" action="/search" role="search">
      <label htmlFor="q" className="sr-only" style={{ position: "absolute", left: "-9999px" }}>브랜드, 상품 이름 또는 사이트 주소</label>
      <input id="q" name="q" defaultValue={defaultValue} placeholder="브랜드, 상품 이름 또는 사이트 주소" autoFocus={autoFocus} minLength={2} maxLength={100} required autoComplete="off" />
      <button type="submit">진단하기</button>
    </form>
  );
}
