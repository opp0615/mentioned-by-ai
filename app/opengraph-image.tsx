import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "AI 추천 진단: 우리 브랜드, AI가 추천해 줄까?";

export default async function Image() {
  return ogCard({
    kicker: "AI 추천 진단",
    title: "AI에게 물으면, 우리 브랜드가 나올까요?",
    lines: ["ChatGPT, Claude, Gemini, 구글 AI 개요,", "네이버 AI 브리핑, 네이버 AI탭의 4주치 답변으로 진단해요"],
  });
}
