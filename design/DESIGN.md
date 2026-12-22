---
version: alpha
name: ai-chuchun-jindan-web
description: GenRank.com 데이터로 우리 브랜드가 AI 6곳 답변에 나오는지 진단하는 한국어 웹 서비스. 가벼운 시리즈 공통 디자인 시스템(Pretendard, pill 버튼, 숫자가 가장 큰 요소, 흰 카드와 hairline 행과 inset 블록, 해요체)을 웹 폭으로 넓혀 쓴다. 색은 omd mintlify에서 유도했다: 흰 캔버스, 거의 검정인 잉크와 pill CTA, 초록 한 가지는 '이름이 나온 답변' 칸에만 쓴다.

colors:
  primary: "#0D0D0D"
  on-primary: "#FFFFFF"
  primary-active: "#333333"
  primary-pale: "#E3FBF0"
  primary-neutral: "#F5F5F5"
  accent: "#14C98A"
  accent-deep: "#0D9373"
  ink: "#0D0D0D"
  ink-deep: "#0D0D0D"
  body: "#3A3A3A"
  mute: "#6B6B6B"
  canvas: "#FFFFFF"
  canvas-soft: "#FAFAFA"
  hairline: "#EDEDED"
  card-border: "#E6E6E6"
  input-border: "#CFCFCF"
  inset: "#F5F5F5"
  inset-border: "#EDEDED"
  track: "#EDEDED"
  placeholder: "#9A9A9A"
  positive: "#0D9373"
  positive-deep: "#0A7A60"
  warning: "#9B6829"
  warning-content: "#FFFFFF"
  warning-pale: "#FFF6E8"
  negative: "#C13515"
  negative-pale: "#FDE9E4"

# ─── 여기부터는 전 앱 공통 ───
typography:
  display-lg:
    fontFamily: Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", system-ui, sans-serif
    fontSize: 40px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -1px
  display-md:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.5px
  score:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 54px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -2.7px
  score-sm:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 44px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -2.2px
  title-lg:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.4px
  title-md:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: -0.2px
  title-sm:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.4
  body-md:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  caption:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  button:
    fontFamily: Pretendard, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1

rounded:
  sm: 8px
  md: 12px
  lg: 14px
  xl: 20px
  pill: 9999px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px

components:
  page:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    padding: "{spacing.2xl} {spacing.xl} {spacing.3xl}"
  card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.card-border}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    shadow: "0 2px 10px rgba(27,58,42,0.04), 0 1px 3px rgba(0,0,0,0.02)"
  inset-block:
    backgroundColor: "{colors.inset}"
    textColor: "{colors.ink}"
    borderColor: "{colors.inset-border}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.md} {spacing.lg}"
  hairline-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.mute}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    padding: "{spacing.md} 0"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 52px
    padding: "0 {spacing.xl}"
  button-primary-disabled:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.mute}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 52px
  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    borderColor: "{colors.input-border}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 52px
  button-outline-ink:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    typography: "{typography.title-sm}"
    rounded: "{rounded.pill}"
    height: 48px
  button-mini:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderColor: "{colors.input-border}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "{spacing.sm} {spacing.md}"
  pill-toggle-selected:
    backgroundColor: "{colors.ink-deep}"
    textColor: "{colors.canvas}"
    typography: "{typography.body-md}"
    rounded: "{rounded.pill}"
    height: 46px
  pill-toggle:
    backgroundColor: "{colors.inset}"
    textColor: "{colors.mute}"
    typography: "{typography.body-md}"
    rounded: "{rounded.pill}"
    height: 46px
  text-input:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    borderColor: "{colors.input-border}"
    typography: "{typography.title-md}"
    rounded: "{rounded.lg}"
    height: 56px
    padding: "0 {spacing.3xl} 0 {spacing.lg}"
  progress-segment:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.pill}"
    height: 6px
  progress-segment-active:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    height: 6px
  progress-segment-done:
    backgroundColor: "{colors.ink-deep}"
    rounded: "{rounded.pill}"
    height: 6px
  badge-neutral:
    backgroundColor: "{colors.inset}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "{spacing.xs} {spacing.md}"
  notice-warning:
    backgroundColor: "{colors.warning-pale}"
    textColor: "{colors.warning-content}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.md}"
  banner-ad-slot:
    backgroundColor: "{colors.inset-border}"
    textColor: "{colors.mute}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    width: 320px
    height: 100px
  legal-footnote:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.mute}"
    typography: "{typography.caption}"
    padding: "{spacing.2xl} 0 0"
---

## Overview

'가벼운' 시리즈는 토스 앱 안에서 실행되는 미니앱이다. 한 화면에 한 가지 일만 하고, 숫자 하나를 돌려주는 조용한 도구다. 사용자가 실망할 수도 있는 숫자(가점, 예상 금액, 남은 기간)를 보여주는 일이 많으므로 축하하거나 부추기는 톤이 아니라 담담한 금융 유틸리티 톤을 기본으로 한다.

이 문서는 색 블록을 빼면 전 앱 공통이다. 새 앱을 만들 땐 frontmatter 의 `colors` 만 그 앱의 참조 DESIGN.md 에서 유도해 바꾸고 나머지는 그대로 쓴다.

### 웹 컨테이너 (시안이 반드시 지켜야 하는 것)

- 데스크톱 본문 최대 폭 960px, 가운데 정렬, 좌우 패딩 24px. 모바일 390px에서도 단일 컬럼으로 무너지지 않는다.
- 라이트 모드만. 상단은 서비스 이름 한 줄과 작은 검색창만 있는 얇은 바, 그 외 헤더 장식 없음.
- 폰트는 Pretendard. 한글 keep-all. 입력 글자 16px 이상.
- 광고 배너 자리는 없다(공모전 웹). 페이지 하단에 출처 GenRank.com 고지 문단이 항상 있다.

## Colors

### 역할

- **primary**: 주 CTA 필 하나에만 쓴다. 한 화면에 primary 필 버튼은 1개다.
- **on-primary**: primary 위 글자. 밝은 액센트 위 흰 글자는 대비가 모자라므로 잉크색을 쓴다.
- **ink / ink-deep**: 제목, 큰 숫자, 선택된 pill 의 필.
- **body**: 본문. **mute**: 캡션, 라벨, 보조 설명, 비활성 pill 글자.
- **canvas**: 카드. **canvas-soft**: 페이지 배경과 입력 필드 배경.
- **hairline**: 행 구분선(아주 옅다). **card-border**: 카드 테두리. **input-border**: 입력 필드와 보조 버튼 테두리.
- **inset / inset-border**: 카드 안의 보조 블록(요약 한 줄, 판정 한 줄).
- **track**: 진행 바 비활성 구간.
- **positive / warning / negative**: 실제 상태(저장 성공, 광고 미시청 안내, 입력 오류)에만 쓴다. **결과의 좋고 나쁨을 신호등 색으로 단정하지 않는다** — 우리가 보여주는 건 예측이 아니라 계산과 과거 실적 대조다.

### 원칙

- 강조 컨테이너(카드, 히어로 블록)에 다크 필이나 강색 필을 기본값으로 쓰지 않는다. 강조는 라이트 액센트 서피스(primary-pale, inset) + 잉크 글자로 한다. 다크 필은 46px 이하의 작은 컨트롤(선택된 pill)에만 허용한다.
- 그라디언트, 글래스(블러 반투명), 색 오버레이는 쓰지 않는다.

## Typography

- **숫자가 화면에서 가장 큰 요소다.** 결과 화면의 핵심 숫자는 `score`(54px/800, 자간 -0.05em), 홈 요약 카드는 `score-sm`(44px). 단위("점", "원")는 숫자의 60% 크기로 바로 뒤에 붙인다.
- 화면 제목은 `display-md`(26px)로 두 줄까지. 카드 안 질문은 `title-md`(17px). 섹션 제목은 18~22px.
- 본문 15px, 보조 13px, 캡션 12px. 12px 미만 글자는 쓰지 않는다.
- 제목과 숫자에는 음수 자간, 본문에는 자간 0.

## Layout

- 페이지는 `canvas-soft` 배경 위에 흰 카드를 세로로 쌓는다. 카드 사이 12px, 섹션 사이 24px.
- 카드 안 패딩 24px. 카드 안에서 질문이 둘 이상이면 24px 여백의 hairline 으로 나눈다.
- 라벨/값 한 행은 좌 라벨(mute) 우 값(ink, bold)으로 양끝 정렬하고 아래 hairline.
- 조건부로 나타나는 요소는 자기 margin 을 자기가 가진다. 사라져도 유령 여백이 남지 않게.
- 위저드 흐름은 상단에 6px 세그먼트 진행 바(단계 수만큼 균등 분할, 간격 6px)와 그 아래 12px 단계 라벨(가운데 정렬, 현재 단계만 ink+semibold)을 둔다.

## Elevation & Depth

- 카드 그림자는 있는 듯 없는 듯 두 겹: `0 2px 10px rgba(27,58,42,0.04), 0 1px 3px rgba(0,0,0,0.02)`. 흰 카드가 오프화이트 위에서 뜨려면 그림자만으론 부족하므로 `card-border` 1px 를 같이 준다.
- 그 외 요소(버튼, pill, 입력, 아이콘)에는 그림자를 주지 않는다.

## Shapes

- 카드 20px, 입력 필드 14px, 인셋 블록과 배너 자리 12px, 작은 태그 8px.
- 버튼과 토글은 전부 pill(9999px). 사각 버튼을 만들지 않는다.

## Components

### Buttons

- **Primary**: primary 필, on-primary 글자, 52px, pill, 카드 폭 전체. 비활성은 hairline 필 + mute 글자.
- **Secondary**: 흰 필, input-border 1.5px, body 글자, 52px. Primary 와 나란히 놓을 땐 같은 높이로 1:1 또는 1:2.
- **Outline ink**: 흰 필, ink 1px 테두리, 48px. 리스트 하단의 "전부 보기"류에 쓴다.
- **Mini**: 캡션 크기, pill, input-border 테두리. 카드 안 보조 액션(지도 열기, 공고문, 다시 계산).

### Pill toggle (양자택일)

- 2열 그리드, 간격 8px, 높이 46px. 선택 = ink-deep 필 + 흰 글자, 미선택 = inset 필 + mute 글자, 테두리 없음.
- 3개 이상의 구분(거주 지역 등)은 한 줄 균등 분할, 40px.

### Text input

- 56px, canvas-soft 배경, input-border 1px, 14px 라운드, 18px bold 값, placeholder 는 `placeholder` 색. 단위("년", "명", "개월")는 오른쪽 안쪽에 15px medium mute 로 고정한다. 포커스 시 테두리가 ink 로 바뀐다.
- 브라우저 기본 date 피커, select 드롭다운을 쓰지 않는다. 날짜는 숫자 입력, 선택은 pill 이나 바텀시트.

### Card

- 흰 배경, 20px 라운드, 24px 패딩, card-border + 두 겹 그림자. 카드 안 계층은 caption(mute) → 큰 값(ink) → 요약 한 줄(mute) → hairline 행들 → inset 블록 → CTA 순서.

### Inset block

- 카드 안 보조 정보 한 줄(예: "1년 뒤 예상", "내 점수로 가능성"). inset 배경, inset-border, 12px 라운드, 12/16px 패딩. 좌 13px mute 라벨, 우 14px bold ink 값.

### Progress segments

- 6px 높이 pill 세그먼트. 현재 = primary, 지난 단계 = ink-deep, 남은 단계 = track.

### 고지 문단

- 페이지 하단 caption(12px) mute, 가운데 정렬, 줄 간격 1.6. 계산 근거와 한계, 공식 기관과 무관함, 데이터 저장 위치를 담는다.

## Copy (UX 라이팅)

- 해요체, 능동태, 한 줄. 버튼 라벨은 동사로 끝나는 행동("가점 계산하기", "공고 보기").
- 빈 상태와 오류에는 다음 행동 하나를 함께 준다("공고를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요").
- em dash(—)와 나열 가운뎃점(·)을 쓰지 않는다. 구분은 쉼표나 줄바꿈으로.
- **시안 안의 숫자와 고유명사는 자리표시자다.** 실제 단지명, 기관명, 당첨선, 금액을 지어내지 않는다. 필요하면 "예시 아파트", "0점"처럼 자리표시자임이 드러나게 쓴다. 시안 문구는 코드로 옮기지 않고 레이아웃과 토큰만 옮긴다.

## Do's and Don'ts

### Do

- 한 화면에 핵심 숫자 하나, primary 버튼 하나.
- 카드 + hairline 행 + inset 블록으로 정보를 층층이 쌓는다.
- pill 버튼, pill 토글, 6px 세그먼트 진행 바를 시그니처로 반복한다.
- 한글 keep-all, 입력 16px 이상, 터치 44px 이상.

### Don't

- 다크 캔버스, 다크 모드, 다크 필 카드.
- 그라디언트, 글래스, 그림자 있는 아이콘, 네온 글로우.
- 사람이나 건물 일러스트, 사진 히어로, 브랜드 로고나 마크의 모방.
- 커스텀 상단 바, 뒤로가기 아이콘, 하단 탭바, 상태바 목업.
- 결과를 신호등 색(초록/빨강)으로 단정하는 판정 블록.
- 브라우저 기본 date 피커와 select.
- WebGL, 3D, 전면 애니메이션 배경. 모션은 숫자 카운트업과 요소 등장 정도.
- 인용문이나 답변 발췌를 왼쪽 색 막대 + 옅은 배경 박스로 감싸는 것(AI 생성 블로그 티). 발췌는 hairline 행 안의 본문 글자로 둔다.
- 모든 섹션 제목 아래 같은 굵기 가로줄을 반복하는 신문식 구분.
- primary 블루 계열(#0052FF 류) 기본값 액센트.
- AI 생성 티가 나는 장식: 제목 위 작은 영어 대문자 라벨(eyebrow), 제목 속 한 단어 기울임, 순서가 아닌 섹션의 01·02·03 번호, 버튼과 링크 끝의 → 또는 ↗ 화살표, 모든 내용을 같은 네모 카드에 하나씩 담는 반복.
