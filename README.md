# AI 추천 진단

우리 브랜드를 AI가 추천해 주는지 보여 주는 웹 서비스입니다. ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭에 매주 같은 질문을 던진 GenRank.com 데이터로 진단합니다.

배포: https://mentioned-by-ai.vercel.app

## 써 보는 순서

1. 첫 화면 검색창에 브랜드나 상품 이름, 또는 사이트 주소를 넣습니다(예: 맘스터치, momstouch.co.kr)
2. 이름이 하나로 맞으면 바로 진단 화면으로 갑니다. 같은 이름이 여러 개면 고르게 합니다
3. 진단 화면 맨 위 한 줄이 결론입니다: 지난 4주 AI 6곳 중 몇 곳이 몇 번 꺼냈는지
4. 그 아래로 AI별 집계, 지금 할 일, 질문별 집계와 AI 답변 원문, AI가 인용한 사이트 종류, 같은 답변에 함께 나온 곳, 공식 사이트 점검이 이어집니다
5. 지수에 없는 이름이면 "아직 이름을 찾지 못했어요"와 함께 분야와 사이트 주소를 한 번에 받습니다. 사이트 점검 결과가 바로 나오고, 분야를 고르면 그 분야에서 AI가 누구를 꺼내고 무엇을 읽는지와 할 일을 보여 줍니다. 분야 이름이 딱 맞지 않으면 단어별로 찾아 줍니다

## GenRank.com API를 쓰는 곳

| API | 화면에서 쓰는 곳 |
|---|---|
| `GET /entities/search` (q, domain) | 이름 또는 사이트 주소로 브랜드 찾기 |
| `GET /entities/{id}/overview` | 질문별 AI 6곳 4주 언급 수와 순위, 함께 나온 곳, 인용된 사이트, 공식 사이트 읽기 결과 |
| `GET /questions/{slug}/results` | AI별 답변 원문에서 브랜드 이름이 나온 문장 발췌, 대신 나온 곳 |
| `GET /categories` (q) | 지수에 없는 브랜드의 분야 찾기 |
| `GET /categories/{key}/rankings` | 분야 진단의 AI 답변에 많이 나오는 곳 10개 |
| `GET /categories/{key}/questions` | 분야 진단의 AI가 받는 질문 |
| `GET /categories/{key}/citations` | 브랜드와 분야 진단 모두: AI별로 인용한 사이트 종류 비율과 많이 인용된 사이트, 지금 할 일의 근거 |

## 왜 만들었나

데이터를 먼저 훑어보고 만들었습니다(`research/`). 2026년 12월 20일 주 기준입니다.

- 카테고리 79개 중 AI 6곳의 1위가 모두 같은 곳은 4개뿐이었습니다
- 같은 AI에 같은 질문을 4주 물었을 때, 언급된 브랜드 중 4주 내내 나온 곳은 6~15%였습니다
- AI마다 인용하는 곳이 다릅니다. 네이버 AI 브리핑은 답변의 88%가 포털을 인용했고, Gemini는 43%가 유튜브와 SNS를 인용했습니다. ChatGPT는 공공기관 인용 비율이 가장 높았습니다(18%)

그래서 한 AI의 한 주 결과로는 판단할 수 없습니다. 이 서비스는 6곳의 4주 기록을 나란히 보여 주고, AI마다 다른 출처 성향에 맞춰 할 일을 제안합니다.

## 데이터와 표기

- 출처: [GenRank.com](https://www.genrank.com). 모든 화면 아래에 출처를 표시합니다
- 화면의 숫자는 AI 답변에 이름이 나온 횟수입니다. 품질이나 판매 순위가 아닙니다
- 사이트 점검(robots.txt, 사이트맵, llms.txt)은 이 서비스가 직접 읽은 결과입니다. GenRank.com이 이미 읽어 둔 결과가 있으면 그것을 씁니다
- "지금 할 일"은 AI가 무엇을 인용했는지에서 나온 제안입니다. 따라 한다고 순위가 오른다는 보장은 없습니다

## 실행

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에 GenRank.com API 키를 넣습니다(`GENRANK_API_KEY=`). 키는 https://www.genrank.com/api-key 에서 발급합니다. API는 서버에서만 부릅니다. 같은 요청은 6시간 동안 캐시해 API 호출을 줄입니다.

## 구조

- `lib/genrank.ts`: GenRank.com API v2 클라이언트
- `lib/insight.ts`: AI별 합계, 출처 성향, 할 일 규칙, 답변 발췌
- `lib/sitecheck.ts`: robots.txt, 사이트맵, llms.txt 점검. 사설 IP와 리디렉션을 막습니다
- `app/b/[id]`: 브랜드 진단, `app/c/[key]`: 분야 진단, `app/search`: 검색, `app/api/answers`: AI 답변 원문 발췌
- `research/`: 아이디어를 고르기 전에 데이터를 훑어본 스크립트

## AI 도구 사용

코드, 문구, 데이터 탐색 스크립트를 Claude Code(Claude Opus 5.5)로 작성했습니다. Claude Code가 데이터 탐색 결과로 낸 후보 중에서 사람이 아이디어와 방향을 골랐습니다.

## 화면

휴대폰(390px) 브랜드 진단 화면과 PC 분야 화면, 페이지마다 만드는 공유 그림입니다.

<img src="docs/screens/brand-mobile.png" width="300" alt="휴대폰 브랜드 진단 화면"> <img src="docs/screens/category-desktop.png" width="520" alt="PC 분야 화면">

<img src="docs/screens/og-category.png" width="520" alt="분야 페이지 공유 그림">

## GenRank.com 연결과 갱신

- 데이터를 보여 주는 곳마다 그 데이터가 나온 GenRank.com 페이지(브랜드 /ko-kr/e/, 질문 /ko-kr/q/, 분야 /ko-kr/c/)로 가는 링크를 답니다.
- 데이터 옆에 측정 주(예: 2026년 12월 20일 주 측정)를 적습니다.
- API 응답은 6시간 저장하고, 요청에 그 주의 측정 주(한국 시간 일요일)를 함께 실어 저장 키로 씁니다. 새 주가 시작되면 저장본을 쓰지 않고 새로 읽습니다.
- 페이지마다 제목, 설명, 공유 그림(og:image)을 만들고, 느린 응답에는 불러오는 중 화면을 보여 줍니다.
