# AI 추천 진단

월요일 주간 회의 전, 마케팅 담당자가 여는 AI 노출 보고서입니다. ChatGPT, Claude, Gemini, 구글 AI 개요, 네이버 AI 브리핑, 네이버 AI탭에 매주 같은 질문을 던진 GenRank.com 데이터로, 이번 주 어느 AI가 우리 브랜드를 뺐는지, 그 답에서 우리 대신 누가 먼저 나왔는지, 그 답이 어떤 사이트를 읽었는지 알려 줍니다.

배포: https://mentioned-by-ai.vercel.app

## 첫 화면: 누가 뺐을까 맞히기

첫 화면을 열면 검색보다 먼저 문제가 나옵니다. "AI에게 '치킨 프랜차이즈 순위 알려줘'라고 물었어요. 맘스터치를 뺀 AI를 모두 골라 보세요." AI 6곳 중 뺐다고 생각하는 곳을 고르고 정답을 보면, 칸마다 그 AI가 꺼냈는지, 뺐다면 대신 누구를 먼저 꺼냈는지(BBQ, bhc 등)가 열립니다. 그 아래에 그 답이 읽은 사이트, 그 브랜드의 이번 주 보고서, GenRank.com 원문 링크가 이어집니다.

- 문제는 이번 주 GenRank.com 측정 답변에서 만듭니다. 브랜드 3곳(맘스터치, 스타벅스, 캔바)마다 AI들 사이에 답이 가장 크게 갈린 질문을 고릅니다. 모든 AI가 꺼냈거나 모두 뺀 질문은 문제로 쓰지 않습니다
- 새 측정 주가 나오면 문제도 바뀝니다. 매주 다시 풀 이유가 생깁니다
- 3문제를 풀면 "18곳 중 11곳 맞혔어요"처럼 결과가 나오고, 공유하기로 휴대폰 공유 창(없으면 복사)에 보냅니다
- 맞히기는 보고서로 들어가는 입구입니다. 남의 브랜드로 "AI마다 답이 다르다"를 직접 겪은 뒤, 아래 검색창에서 우리 브랜드 보고서를 받습니다

<img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/quiz-mobile.png" width="300" alt="휴대폰 첫 화면 맞히기 문제"> <img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/quiz-answer-mobile.png" width="300" alt="정답을 연 화면">

## 누가, 언제 쓰나

- 쓰는 사람: 브랜드 마케팅, 그로스 담당자. 요즘 "ChatGPT에 우리 상품이 나오게 하라"는 요청을 받는 사람입니다
- 쓰는 순간: 매주 월요일 주간 회의 전. GenRank.com은 매주 일요일 기준으로 새로 측정하고, 이 서비스는 새 측정이 나오면 자동으로 새로 읽습니다
- 회의에 들고 가는 것: 한 문단 요약(복사), 연락할 사이트 목록(CSV), 우리 사이트에 올릴 llms.txt 초안

## 다른 진단과 다른 점: 우리를 뺀 답이 읽은 사이트

순위나 언급 수는 GenRank.com 화면에도 있습니다. 이 서비스는 질문마다 AI 6곳의 답을 둘로 나눕니다. 우리 이름이 나온 답과, 다른 브랜드는 나왔는데 우리만 빠진 답입니다. 그리고 **빠진 답에서만 인용된 사이트**를 뽑습니다. 그 사이트가 바로 "AI가 이 질문에 답할 때 읽었는데 우리 이야기는 없는 곳", 곧 다음 주에 연락하거나 글을 올릴 곳입니다.

예: 2026년 12월 20일 주 "창업하기 좋은 외식 프랜차이즈 추천해 줘"에 네이버 AI 브리핑과 네이버 AI탭은 맘스터치를 꺼냈지만 ChatGPT, Claude, Gemini, 구글 AI 개요는 뺐습니다. 그 답에서 가장 먼저 나온 곳은 한솥도시락이었고, 빠진 답이 인용한 sosang.moneydog.co.kr, finace-cafe.com, mafra.go.kr은 맘스터치가 나온 답에서는 인용되지 않았습니다.

## 써 보는 순서

1. 첫 화면 검색창에 브랜드나 상품 이름, 또는 사이트 주소를 넣습니다(예: 맘스터치, momstouch.co.kr)
2. 이름이 하나로 맞으면 바로 진단 화면으로 갑니다. 같은 이름이 여러 개면 고르게 합니다
3. 진단 화면 맨 위 한 줄이 결론입니다: 지난 4주 AI 6곳 중 몇 곳이 몇 번 꺼냈는지, 분야 순위가 지난주와 비교해 어떤지
4. "매주 볼 브랜드로 저장"을 누르면 다음 주 첫 화면에 그 브랜드의 지난주 대비 변화가 먼저 나옵니다(로그인 없이 이 기기에만 저장)
5. "회의용 요약 복사", "연락할 사이트 목록 내려받기"(CSV), "llms.txt 초안 내려받기"(사이트에 llms.txt가 없을 때)로 화면 밖 일을 바로 이어 갑니다
6. "이번 주 우리를 뺀 AI와 그 근거"에서 질문마다 우리를 꺼낸 AI, 뺀 AI, 그 답에 먼저 나온 곳, 빠진 답만 인용한 사이트와 예시 글을 봅니다. 사이트마다 "제보 메일 초안 복사" 버튼이 있어, 그 질문과 그 답을 넣은 연락 문안을 바로 붙여 넣을 수 있습니다
7. 그 아래로 AI별 집계, 지금 할 일, 질문별 집계와 AI 답변 원문, AI가 인용한 사이트 종류, 같은 답변에 함께 나온 곳, 공식 사이트 점검이 이어집니다
8. 지수에 없는 이름이면 "아직 이름을 찾지 못했어요"와 함께 분야와 사이트 주소를 한 번에 받습니다. 사이트 점검 결과가 바로 나오고, 분야를 고르면 그 분야에서 AI가 누구를 꺼내고 무엇을 읽는지와 할 일을 보여 줍니다. 분야 이름이 딱 맞지 않으면 단어별로 찾아 줍니다

## GenRank.com API를 쓰는 곳

| API | 화면에서 쓰는 곳 |
|---|---|
| `GET /entities/search` (q, domain) | 이름 또는 사이트 주소로 브랜드 찾기 |
| `GET /entities/{id}/overview` | 질문별 AI 6곳 4주 언급 수와 순위, 함께 나온 곳, 인용된 사이트, 공식 사이트 읽기 결과 |
| `GET /questions/{slug}/results` | 첫 화면 맞히기 문제와 정답(AI별 꺼냄 여부, 대신 나온 곳). 이번 주 질문별로 우리를 뺀 AI와 그 답의 1위, 빠진 답에서만 인용된 사이트와 예시 글. AI별 답변 원문 발췌 |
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
- `lib/gap.ts`: 질문별로 우리를 뺀 답과 꺼낸 답을 나눠 빠진 답에서만 인용된 사이트 찾기, 지난주 대비 순위, llms.txt 초안
- `lib/report.ts`: 한 문단 결론, 회의용 요약, 연락할 사이트 CSV
- `lib/quiz.ts`, `components/Quiz.tsx`: 첫 화면 맞히기 문제 만들기와 풀기
- `lib/sitecheck.ts`: robots.txt, 사이트맵, llms.txt 점검. 사설 IP와 리디렉션을 막습니다
- `app/b/[id]`: 브랜드 진단, `app/c/[key]`: 분야 진단, `app/search`: 검색, `app/api/answers`: AI 답변 원문 발췌, `app/api/brief`: 저장한 브랜드의 이번 주 한 줄
- `research/`: 아이디어를 고르기 전에 데이터를 훑어본 스크립트

## AI 도구 사용

코드, 문구, 데이터 탐색 스크립트를 Claude Code(Claude Opus 5.5)로 작성했습니다. Claude Code가 데이터 탐색 결과로 낸 후보 중에서 사람이 아이디어와 방향을 골랐습니다.

## 화면

모든 그림은 실제 배포 화면을 찍은 것입니다. 휴대폰은 390px 폭입니다.

첫 화면(PC): 맞히기, 우리 브랜드 검색, 맘스터치 이번 주 보고서 미리보기

<img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/home-report.png" width="640" alt="PC 첫 화면">

휴대폰 브랜드 보고서 위쪽(결론, 저장, 요약 복사, CSV, llms.txt)과 "우리를 뺀 AI와 그 근거"

<img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/brand-mobile.png" width="300" alt="휴대폰 브랜드 보고서"> <img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/gap-mobile.png" width="300" alt="우리를 뺀 AI와 그 근거">

PC 분야 화면과 분야 페이지 공유 그림

<img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/category-desktop.png" width="520" alt="PC 분야 화면"> <img src="https://raw.githubusercontent.com/opp0615/mentioned-by-ai/master/docs/screens/og-category.png" width="520" alt="분야 페이지 공유 그림">

## 디자인

- 글꼴은 Pretendard 하나로, 굵기와 크기로만 위계를 나눕니다. 제목 52px(휴대폰 32px), 결론 문장 18~20px 굵게, 본문 15px, 보조 13px
- 색은 검정, 흰색, 회색 단계와 초록 하나입니다. 초록은 "AI가 우리 이름을 꺼냈다"는 뜻에만 씁니다(칸, 맞힌 칸). 틀린 칸은 옅은 갈색입니다. 그라데이션, 이모지, 색 띠 카드는 쓰지 않습니다
- 결론 문장을 숫자 상자보다 먼저 둡니다. 화면마다 첫 문단이 "누가 뺐고, 대신 누가 나왔고, 무엇을 읽었나"입니다
- 휴대폰(480px 이하)에서는 맞히기 선택지가 2열, 버튼이 전체 폭 48px 높이로 바뀌고, 칸 집계는 한 줄에 맞춰 줄어듭니다. 긴 주소와 글 제목은 화면 밖으로 넘치지 않게 줄을 바꿉니다
- 키보드로 모든 버튼과 선택지를 고를 수 있고, 초점이 초록 테두리로 보입니다. 선택지는 aria-pressed로 상태를 알립니다

## 빈 결과, 느린 응답, 오류

- 느린 응답: 브랜드(/b), 분야(/c), 검색(/search)마다 불러오는 중 화면이 따로 있습니다(loading.tsx)
- 빈 결과: 지수에 없는 이름은 "아직 이름을 찾지 못했어요"와 이름이 나오는 브랜드와의 차이, 분야 고르기로 이어집니다. 질문이 없는 브랜드, AI가 하나도 빼지 않은 질문, 빠진 답이 인용한 사이트가 없는 질문도 각각 그렇다고 적습니다
- 오류: GenRank.com API가 429나 503이면 "데이터 서버가 잠시 바빠요, 1분쯤 뒤에", 404면 "지수에 없어요", 그 밖에는 다시 시도 안내를 보여 줍니다(components/Problem.tsx). 맞히기와 미리보기는 실패하면 그 부분만 숨기고 나머지 화면은 그대로 씁니다

## GenRank.com 연결과 갱신

- 데이터를 보여 주는 곳마다 그 데이터가 나온 GenRank.com 페이지(브랜드 /ko-kr/e/, 질문 /ko-kr/q/, 분야 /ko-kr/c/)로 가는 링크를 답니다.
- 데이터 옆에 측정 주(예: 2026년 12월 20일 주 측정)를 적습니다.
- API 응답은 6시간 저장하고, 요청에 그 주의 측정 주(한국 시간 일요일)를 함께 실어 저장 키로 씁니다. 새 주가 시작되면 저장본을 쓰지 않고 새로 읽습니다.
- 페이지마다 제목, 설명, 공유 그림(og:image)을 그 페이지 내용으로 만듭니다. 예: https://mentioned-by-ai.vercel.app/b/246b178b-9833-47b1-96ca-60ce0df8aa0e/opengraph-image (맘스터치), https://mentioned-by-ai.vercel.app/c/places-cafes/opengraph-image (카페 분야)
