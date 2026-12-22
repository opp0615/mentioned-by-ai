import type { SurfaceDiet } from "@/lib/insight";
import { SOURCE_TYPE_LABEL } from "@/lib/surfaces";

export function SourceBars({ diet }: { diet: SurfaceDiet[] }) {
  return (
    <div className="diet">
      {diet.map((d) => (
        <div key={d.surface.label}>
          <div className="diet-head">
            <strong>{d.surface.label}</strong>
            <span>답변 {d.answers}개 중</span>
          </div>
          {d.top.length === 0 && <p className="note">인용한 사이트가 없어요.</p>}
          {d.top.map((t) => (
            <div className="bar" key={t.type}>
              <span>{SOURCE_TYPE_LABEL[t.type]}</span>
              <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${d.answers ? Math.round((t.responses / d.answers) * 100) : 0}%`, display: "block" }} /></span>
              <span className="bar-num">{t.responses}개</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
