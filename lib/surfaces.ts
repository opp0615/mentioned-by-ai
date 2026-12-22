export type Surface = { id: string; label: string; short: string };

const RULES: { test: (id: string) => boolean; label: string; short: string }[] = [
  { test: (id) => id.startsWith("openai/"), label: "ChatGPT", short: "ChatGPT" },
  { test: (id) => id.includes("naver-ai-overview"), label: "네이버 AI 브리핑", short: "네이버 브리핑" },
  { test: (id) => id.includes("naver-ai-mode"), label: "네이버 AI탭", short: "네이버 AI탭" },
  { test: (id) => id.startsWith("anthropic/"), label: "Claude", short: "Claude" },
  { test: (id) => id.startsWith("google/gemini"), label: "Gemini", short: "Gemini" },
  { test: (id) => id.includes("google-ai-overview"), label: "구글 AI 개요", short: "구글 AI 개요" },
];

export const PANEL_ORDER = ["ChatGPT", "Claude", "Gemini", "구글 AI 개요", "네이버 AI 브리핑", "네이버 AI탭"];

export function surfaceOf(modelId: string): Surface | null {
  const r = RULES.find((x) => x.test(modelId));
  return r ? { id: modelId, label: r.label, short: r.short } : null;
}

export function panelOnly<T extends { model_id: string }>(rows: T[]): (T & { surface: Surface })[] {
  const out: (T & { surface: Surface })[] = [];
  for (const row of rows) {
    const s = surfaceOf(row.model_id);
    if (s && !out.some((o) => o.surface.label === s.label)) out.push({ ...row, surface: s });
  }
  return out.sort((a, b) => PANEL_ORDER.indexOf(a.surface.label) - PANEL_ORDER.indexOf(b.surface.label));
}

export const SOURCE_TYPE_LABEL: Record<string, string> = {
  portal: "포털 블로그와 글",
  social: "유튜브와 SNS",
  community: "커뮤니티와 Q&A",
  directory: "지도와 앱 마켓, 리뷰 목록",
  shopping: "쇼핑몰 상품 페이지",
  media: "언론 기사",
  reference: "위키와 백과",
  public: "공공기관",
  other: "그 밖의 사이트",
};

export const SOURCE_TYPE_ACTION: Record<string, string> = {
  portal: "네이버 블로그나 브런치에 실제 사용 후기가 쌓이게 하세요",
  social: "유튜브 리뷰나 인스타그램 게시물에 이름이 나오게 하세요",
  community: "커뮤니티와 지식iN 같은 Q&A에서 이름이 오르내리게 하세요",
  directory: "네이버 지도, 앱 마켓, 리뷰 목록 사이트에 정보를 채워 두세요",
  shopping: "네이버 쇼핑 같은 쇼핑몰 상품 페이지에 상품명과 설명을 정확히 올리세요",
  media: "언론 기사에 이름이 실리게 하세요",
  reference: "나무위키나 위키백과 문서가 있는지 확인하세요",
  public: "공공기관 자료에 등록될 수 있는 인증이나 목록이 있는지 확인하세요",
  other: "자사 사이트와 전문 정보 사이트에 설명을 충실히 두세요",
};
