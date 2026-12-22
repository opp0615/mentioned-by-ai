import type { Metadata } from "next";
import { HeaderSearch } from "@/components/HeaderSearch";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mentioned-by-ai.vercel.app"),
  title: "AI 추천 진단: 우리 브랜드, AI가 추천해 줄까?",
  description: "ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭이 같은 질문에 우리 브랜드를 꺼내는지, 무엇을 읽고 답하는지 보여 줍니다. 출처: GenRank.com",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="wordmark">AI 추천 진단</Link>
            <HeaderSearch />
          </div>
        </header>
        <main className="page">{children}</main>
        <footer className="site-footer">
          <div className="site-footer-inner">
          <p>
            <strong>출처: <a href="https://www.genrank.com" target="_blank" rel="noreferrer">GenRank.com</a></strong>. AI 서비스 6곳에 매주 같은 질문을 던지고 답변에 나온 이름을 센 데이터예요.
            답변에 나온 횟수일 뿐, 품질이나 판매 순위가 아니에요.
          </p>
          <p>사이트 점검(robots.txt, 사이트맵, llms.txt)은 GenRank.com이 읽어 둔 결과가 있으면 그것을, 없으면 이 서비스가 직접 읽은 결과를 보여 줘요.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
