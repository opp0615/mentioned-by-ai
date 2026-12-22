import { GenRankError } from "@/lib/genrank";

export function Problem({ error }: { error: unknown }) {
  const e = error instanceof GenRankError ? error : null;
  const busy = e?.status === 429 || e?.status === 503;
  return (
    <div className="callout" role="alert">
      <h3>{busy ? "데이터 서버가 잠시 바빠요" : e?.status === 404 ? "찾는 항목이 지수에 없어요" : "데이터를 불러오지 못했어요"}</h3>
      <p className="note">{busy ? "1분쯤 뒤에 새로고침해 주세요." : e?.status === 404 ? "이름을 바꿔 다시 검색해 주세요." : "잠시 뒤 새로고침해 주세요. 계속되면 다른 이름으로 검색해 주세요."}</p>
    </div>
  );
}
