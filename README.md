<div align="center">

# 🔔 공명 共鳴

**대구 무형유산 보유자의 원데이 클래스와 굿즈를 2030이 찾고 신청하는 웹 서비스**

[![contributors](https://img.shields.io/github/contributors/kimjoju522/llm-02-p2-team04?style=flat-square)](https://github.com/kimjoju522/llm-02-p2-team04/graphs/contributors)
[![issues](https://img.shields.io/github/issues/kimjoju522/llm-02-p2-team04?style=flat-square)](https://github.com/kimjoju522/llm-02-p2-team04/issues)
[![pull requests](https://img.shields.io/github/issues-pr/kimjoju522/llm-02-p2-team04?style=flat-square)](https://github.com/kimjoju522/llm-02-p2-team04/pulls)
[![last commit](https://img.shields.io/github/last-commit/kimjoju522/llm-02-p2-team04/main?style=flat-square&label=last%20commit%20(main))](https://github.com/kimjoju522/llm-02-p2-team04/commits/main)

[사용자 웹](https://gongmyeong-web.vercel.app/) · [운영 매니저 웹](https://gongmyeong-manager.vercel.app/) · [웹·DB 구성 안내](웹_DB_구성_안내.md) · [협업 규칙](git-convention.md)

<img src="docs/images/readme_hero.jpg" alt="공명 첫 화면: 선으로 그린 한옥과 '문살 너머, 일곱 장인의 방' 문구, 아래에 일곱 종목 이름" width="820">

<sub>공명 사용자 웹 첫 화면 (2026-12-14 캡처)</sub>

</div>

---

**공명**은 대구 무형유산을 2030에게 잇는 웹 서비스입니다. 2030은 **원데이 클래스를 신청하고 굿즈를 고르고 전생 테스트**를 해 봅니다. 연합회 직원은 운영 매니저 웹에서 **AI가 쓴 초안을 확인해** 클래스·굿즈·인스타 카드뉴스를 올립니다.

- 팀: LLM Academy 2기 프로젝트 2 · 4팀
- 대상: 2030 손님, 대구광역시 무형유산 연합회 직원
- 문제: 대구 무형유산이 있는데도 2030에게 닿지 않습니다 ([결정 기록](docs/결정_기록_2026-12-13.md))
- 종목: 조각장 · 소목장 · 창호장 · 단청장 · 대고장 · 모필장 · 하향주

> 대학생 팀의 **시연용 서비스**입니다. 실제 결제를 받거나 실제 판매를 하지 않습니다.

## 이용 순서

| 순서 | 2030 손님이 하는 일 | 공명이 하는 일 |
| --- | --- | --- |
| 1. 둘러보기 | 첫 화면에서 일곱 종목의 방을 들여다봄 | 종목 소개와 만드는 과정을 보여 줌 |
| 2. 고르기 | 원데이 클래스나 굿즈를 고름 | 날짜, 남은 자리, 가격을 보여 줌 |
| 3. 신청·주문 | 로그인한 뒤 클래스를 신청하거나 굿즈를 주문 | 신청·주문을 운영 매니저 웹으로 보냄 |
| 4. 확인 | 마이페이지에서 내 신청·주문·찜을 봄 | 직원이 문의를 보고 답함 |

| 순서 | 연합회 직원이 하는 일 | 운영 매니저 웹이 하는 일 |
| --- | --- | --- |
| 1. 넣기 | 무형유산 보유자 말씀과 사실 값(날짜·가격·장소)을 넣음 | 정해진 양식에 맞춰 받음 |
| 2. 초안 | AI 초안을 만듦 | 클래스 기획안, 굿즈 상세 글, 카드뉴스를 씀 |
| 3. 확인 | 고치고 확인함 | 넣은 값과 글이 다른 곳을 표시 |
| 4. 올리기 | 게시함 | 사용자 웹과 인스타에 올림 |

## 화면

| 1. 원데이 클래스 | 2. 굿즈샵 |
| --- | --- |
| <img src="docs/images/readme_screen_class.jpg" alt="원데이 클래스 목록: 소목장 독서대, 창호장 키링, 모필장 붓, 하향주 술빚기 카드" width="420"> | <img src="docs/images/readme_screen_goods.jpg" alt="굿즈샵 목록: 단청 책갈피, 붓 키링, 소목 받침, 조각 명함함 카드" width="420"> |

| 3. 전생 테스트 | 4. 첫 화면 |
| --- | --- |
| <img src="docs/images/readme_screen_test.jpg" alt="전생 테스트 시작 화면: 나는 전생에 어떤 장인이었을까" width="420"> | <img src="docs/images/readme_hero.jpg" alt="첫 화면: 선으로 그린 한옥과 일곱 종목" width="420"> |

사용자 웹의 화면입니다 (2026-12-14 캡처). 클래스 일정·가격, 굿즈 예정가, 상품 그림은 시연용 예시입니다.

## 주요 기능

🟢 동작 · 🟡 시험 중이거나 키 연결 필요 · ⚪ 지금 배포본에서 꺼져 있음

### 사용자 웹 (2030)

| 기능 | 설명 | 상태 |
| --- | --- | --- |
| 🏫 **원데이 클래스** | 종목별 목록과 상세, 로그인 후 신청 | 🟢 |
| 🎁 **굿즈샵** | 상품 목록과 상세, 로그인 후 주문 | 🟢 |
| 🔮 **전생 테스트** | 질문 6개로 나와 닮은 종목을 알려 줌. 가입 없이 가능 | 🟢 |
| 👤 **로그인·마이페이지** | 이메일·카카오·구글 로그인, 내 신청·주문·찜·문의 (네이버는 `[확인 필요]`) | 🟢 |
| 🌐 **4개 언어** | 한국어·English·日本語·中文 (Google 웹사이트 번역) | 🟢 |
| 💳 **카드 결제·성인 확인** | PortOne 시험 채널. 실제로 청구되지 않음 | 🟡 |
| 📷 **인스타 모아 보기** | 공명 인스타의 최근 게시물. 2026-12-14 확인 때 게시물이 보이지 않음 | 🟡 |
| ✍️ **AI가 써 주는 내 이야기** | 전생 테스트 결과에 붙는 AI 글. 배포본에 AI 키가 없음 | ⚪ |

### 운영 매니저 웹 (연합회 직원)

| 기능 | 설명 | 상태 |
| --- | --- | --- |
| 🏫 **클래스 개설·올리기** | 보유자 말씀과 체험 정보로 기획안과 신청 상세페이지를 만듦 | 🟢 |
| 🛍️ **굿즈 상세페이지·재고** | 'AI 작성' 칸만 AI가 쓰고 가격·재고는 사람이 넣음 | 🟢 |
| 🖼️ **마케팅 캐러셀** | 인스타 카드뉴스와 본문 초안, 확인 후 게시 (게시는 인스타 키 연결 필요) | 🟡 |
| ✅ **사실 값 확인** | AI 글의 날짜·금액을 입력값과 대조 | 🟢 |
| 📮 **신청·주문·문의 답하기** | 손님이 보낸 것을 모아 보고 답함 | 🟢 |
| 📊 **일정·성과·활동 기록** | 할 일, 통계, 누가 무엇을 했는지 기록 | 🟢 |
| 🐯 **울림이 도움 봇** | 쓰는 법을 안내 | 🟢 |

운영 매니저 웹은 직원 로그인이 필요해 화면을 싣지 않았습니다. 기능 구성은 [문서](docs/공명_운영매니저웹_기능구성.pdf)에 있습니다. 🟢는 기능이 만들어져 있다는 뜻이며, AI 기능은 AI 연결이 있어야 씁니다.

하지 않는 것: 실제 결제와 판매, AI가 가격·날짜 같은 사실 값을 지어 넣기.

## 기술 스택

| 영역 | 스택 |
| --- | --- |
| 웹 | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white) (프레임워크 없이 작성) |
| 서버·AI | ![Node.js](https://img.shields.io/badge/Vercel%20Functions-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) Gemini·Groq 무료 API, 내 컴퓨터에서는 Claude·GPT도 가능 |
| DB·로그인 | ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white) Postgres, Auth, Storage |
| 배포 | ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white) `kimseunghee` 브랜치에 `[배포]` 커밋이 올라갈 때 |
| 연결 | PortOne(시험), Instagram |

- 근거: `app/`, `supabase/migrations/`, `agents/prompts.py`, [`웹_DB_구성_안내.md`](웹_DB_구성_안내.md)

---

## 지금 개발 중인 것

**지금: 발표(12-18)에 쓸 흐름 다듬기** (마지막 갱신 2026-12-14)

팀 확인 전인 결정은 [결정 기록](docs/결정_기록_2026-12-13.md)에 있습니다. 가장 새 작업은 `kimseunghee` 브랜치에 있고 `main`보다 앞설 수 있습니다.

### 성능

| 지표 | 값 | 측정 조건 (기기·모델·날짜·커밋) |
| --- | --- | --- |
| AI 초안 만드는 시간 | `[미확인]` | 아직 재지 않음 |
| 사용자 확인 (2030·직원) | `[미확인]` | 아직 없음 |

## 볼 수 있는 곳

| 사이트 | 무엇이 있나 | 언제 바뀌나 | 주소 |
| --- | --- | --- | --- |
| **사용자 웹** (Vercel) | 2030이 보는 화면 (`app/user/`) | `[배포]` 커밋이 올라갈 때 | https://gongmyeong-web.vercel.app |
| **운영 매니저 웹** (Vercel) | 직원용 화면 (`app/manager/`), 로그인 필요 | `[배포]` 커밋이 올라갈 때 | https://gongmyeong-manager.vercel.app |
| **DB** (Supabase) | 표와 정책 (`supabase/`) | `kimseunghee`에 push 하면 바로 | 팀원만 |

## 실행 방법

- 배포본: <https://gongmyeong-web.vercel.app/>
- 사용자 웹: `node app/user/dev.js` 실행 후 `http://localhost:5180` (설명: [app/user/README.md](app/user/README.md))
- 운영 매니저 웹: `python3 app/manager/server.py` 실행 후 `http://localhost:5173` (설명: [app/manager/README.md](app/manager/README.md))
- DB: [supabase/README.md](supabase/README.md)
- 비밀 키는 `.env`에만 둡니다. 저장소에는 `.env.example`만 올립니다.

---

<details>
<summary><b>폴더 구조</b></summary>

```
.
├── README.md             지금 보는 안내
├── CLAUDE.md             Claude Code 작업 규칙
├── git-convention.md     브랜치·커밋·PR 규칙
├── 웹_DB_구성_안내.md     웹·DB 파일이 어디 있는지
├── app/
│   ├── user/             사용자 웹 (2030)
│   └── manager/          운영 매니저 웹 (직원)
├── agents/               AI 지시문
├── supabase/             DB 변경(migrations), 메일 양식
├── data/                 종목·클래스·굿즈 원자료
├── research/             조사 문서
├── research_data/        조사 통합 SQL
├── one-day-class/        원데이 클래스 기획안 에이전트와 자료
├── docs/                 결정 기록, 안내 문서, README 그림
├── 01_웹시안/            처음 만든 웹 시안 (지금 서비스 아님)
├── 02_기획문서/          처음 시안의 설계·계획
├── 03_디자인/            로고, 발표 양식, 상품·클래스 이미지
├── design/ assets/ output/   상품 이미지, 캐릭터, 만든 원본
└── .github/              PR 템플릿, 담당자(CODEOWNERS)
```

</details>

<details>
<summary><b>협업 규칙</b></summary>

- 브랜치: 한 사람당 개인 브랜치 하나 → `main`으로 PR → 승인 1명(담당자) → 병합. 개인 브랜치는 지우지 않습니다.
- 배포: `kimseunghee`에 push 하면 DB가 바로 바뀌고, `[배포]`가 붙은 커밋은 두 웹을 다시 배포합니다. 요청이 있을 때만 push 합니다.
- 올리지 않는 것: `.env`, API 키, 실명·연락처.
- 자세한 규칙: [git-convention.md](git-convention.md), [CLAUDE.md](CLAUDE.md), [김승희 브랜치 안내](docs/김승희_브랜치_안내.md)

</details>
