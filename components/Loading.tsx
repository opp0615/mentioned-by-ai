export function Loading({ what }: { what: string }) {
  return (
    <section className="section" role="status" aria-live="polite" style={{ marginTop: "2.5rem" }}>
      <h1 style={{ fontSize: "1.5rem" }}>{what}</h1>
      <p className="lead measure">GenRank.com에서 AI 6곳의 4주치 답변을 가져오고 있어요. 처음 여는 주소는 몇 초 걸릴 수 있어요.</p>
    </section>
  );
}
