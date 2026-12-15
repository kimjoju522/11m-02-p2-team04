# 웹·DB 구성 안내 (공명)

> 구분: 기획 · 기본 지침: 없음 · 진행: 초안 v3 · 최종 수정: 2026-12-13 · 최종 수정자: HYUNHEE

## 요약

운영 매니저 웹, 사용자 웹, Supabase(DB)와 관련된 파일을 어디에 두었는지 한 장으로 정리했다. 처음 보는 팀원이 "이건 어디 있지?"를 찾는 용도다.

## 한눈에 보기

| 무엇 | 폴더 | 열어 보는 곳 | 어디서 돌아가나 |
|---|---|---|---|
| 사용자 웹 (2030용) | [app/user/](app/user/README.md) | https://gongmyeong-user.vercel.app | Vercel 프로젝트 `gongmyeong-user` (루트 `app/user`) |
| 운영 매니저 웹 (직원용) | [app/manager/](app/manager/README.md) | https://gongmyeong-manager.vercel.app | Vercel 프로젝트 `gongmyeong-manager` (루트 `app/manager`) |
| DB (Supabase) | [supabase/](supabase/README.md) | Supabase 프로젝트 `ai agent - 공명` (서울) | `supabase/migrations/` 가 실제 DB 에 적용됨 |
| 매니저 웹 AI 지시문 | [agents/](agents/README.md) | 매니저 웹의 AI 기능이 읽음 | 매니저 웹과 함께 배포 |
| DB 에 처음 넣을 값 원고 | [data/](data/) | (원고와 SQL) | 사람이 확인한 뒤 migrations 로 옮김 |
| 웹 제작 문서 | [base/](base/README.md) | (문서) | 배포되지 않음 |

## 이어진 모습

```mermaid
flowchart LR
  G["GitHub<br/>kimjoju522/llm-02-p2-team04"]
  G -->|"kimseunghee 브랜치"| U["Vercel · 사용자 웹"]
  G -->|"kimseunghee 브랜치"| M["Vercel · 운영 매니저 웹"]
  G -->|"supabase/migrations"| S[("Supabase DB")]
  U <-->|"로그인 · 굿즈 · 클래스 · 신청"| S
  M <-->|"직원 로그인 · 주문 · 게시"| S
```

- 웹 두 개와 DB 는 **서로 이어진 줄이 아니라 GitHub 에서 따로 갈라진다.** 웹은 실행 중에 Supabase 와 직접 이야기한다.
- 지금 실제 사이트(Vercel 의 production)와 DB 는 **`kimseunghee` 브랜치**를 따른다. `main` 에 올린 내용은 DB 에 적용되지 않고 실제 사이트 주소도 바뀌지 않는다. 다만 Vercel 이 `main` 에서도 미리보기 배포를 시도할 수 있다.

## 폴더별 안내

### app/user — 사용자 웹

| 파일·폴더 | 내용 |
|---|---|
| `index.html`, `app.js`, `style.css` | 화면과 동작 |
| `data.js`, `data-king.js` | 종목·클래스·굿즈 글 (DB 를 못 읽을 때의 예비 값 포함) |
| `shop.js` | 굿즈 주문, 로그인(카카오·네이버·구글), 내 주문 (Supabase 연결) |
| `policy.js` | 이용약관·개인정보·환불 화면 (원문: `base/약관_초안.md`) |
| `ulimi-alley.js` | 울림이 로딩 화면 |
| `past-life/` | 전생 테스트 화면과 문항·결과 데이터 |
| `goods/` | 굿즈 상품 사진, 만든 사람(보유자) 사진 |
| `design/`, `images/` | 로고, 종목 그림, 3D 한옥, 화면 이미지 |
| `api/` | 접속자용 서버 함수 (`config.js` = Supabase·결제 공개 값, `adult.js` = 성인 확인, `pay.js` = 카드 결제 확인) |
| `dev.js` | 내 컴퓨터 시험용 서버 (`node app/user/dev.js`, 배포에는 쓰지 않음) |
| `vercel.json`, `.vercelignore` | Vercel 설정 |

### app/manager — 운영 매니저 웹

| 파일·폴더 | 내용 |
|---|---|
| `index.html` | 화면 전체 (한 파일) |
| `server.py` | 내 컴퓨터에서 켜는 서버 (`python3 app/manager/server.py`, 포트 5173). Claude·GPT 연결 포함 |
| `api/index.py` | Vercel 에서 도는 서버 함수. 직원 확인은 Supabase 로 하고 Gemini·Groq 만 씀 |
| `ig.py` | 인스타그램 게시 |
| `photos/` | 클래스 사진 |
| `vercel.json`, `.env.example` | Vercel 설정, 환경변수 이름 예시 (값은 넣지 않음) |

### supabase — DB

| 파일·폴더 | 내용 |
|---|---|
| `baseline/` | DB 를 맨 처음 만들 때의 구조(001)와 접근 규칙(002). **새 DB 에만** 순서대로 실행 |
| `migrations/` | 그 뒤의 변경을 한 파일씩 쌓은 것 (64개). 파일 이름 앞 숫자가 날짜·시각이고 이 순서로 적용됨 |
| `templates/` | 가입 확인·비밀번호 재설정 메일 양식 |
| `demo/` | 시연 녹화 전에 한 번 돌리는 정리 SQL (자동으로 돌지 않음) |
| `config.jsonc` | Supabase 설정 |

`migrations/` 의 64개를 목적별로 나누면 아래와 같다.

| 목적 | 개수 | 파일 이름에 들어 있는 말 |
|---|---|---|
| 직원·계정·로그인 | 7 | `staff_and_shop`, `tester_role`, `manager_shared`, `activity_log`, `profile_contact`, `adult_verifications`, `sns_account` |
| 굿즈(상품) | 22 | `products_*`, `cardcase_*`, `engrave_*`, `brush_keyring_*`, `goods_detail_*`, `hahyang_story_preparing`, `drum_radio_cert_pending`, `goods_specs_one_side`, `maker_no_holder_names`, `holder_not_jangin`, `decisions_goods_final`, `hyang_adult_sale`, `goods_holder_photos`, `research_c_goods_*` |
| 클래스 | 8 | `classes_*`, `class_*`, `research_b_*` |
| 종목(무형유산) 내용 | 5 | `heritage_*`, `daegojang_step5_credit` |
| 복 테스트·기록 | 3 | `quiz_*`, `share_logs_*` |
| 울림이·챗봇 안내 | 6 | `ulimi_*`, `chatbot_glossary*`, `research_policies_ulimi_values` |
| AI 에이전트 | 2 | `agent_reference`, `oneday_agent_tables` |
| 약관·정책·화면 문구 | 4 | `policies`, `terms_holder`, `page_templates`, `decisions_d22_demo_values` |
| 조사·측정 값 | 7 | `research_a_*`, `research_f_*`, `research_sources`, `measurements*`, `ref_benchmarks_*` |

### agents — 매니저 웹 AI 지시문

`prompts.py` 하나에 에이전트 7개의 지시문이 있다. 매니저 웹 서버가 읽고, Vercel 에 올릴 때 `app/manager` 로 복사된다.

### data — DB 에 처음 넣을 값 원고

| 폴더 | 내용 |
|---|---|
| `classes/` | 클래스 처음 값 (종목마다 원고 1개) |
| `goods/` | 굿즈 처음 값 |
| `hand7/` | 손 7종목 공개 자료와 사진 |
| `reference/` | 가격·운영 참고값 |

폴더마다 `README.md`(설명), `schema.sql`(더할 칸), `seed.sql`(넣을 값)이 있다.

### base — 웹 제작 문서

웹 제작 안내, 진행 체크리스트, 약관 초안, 계획·설계 문서. 목록은 [base/README.md](base/README.md).

### 맨 위 파일

| 파일 | 내용 |
|---|---|
| `.env.example` | 키 이름 예시. 진짜 값은 넣지 않는다 |
| `.gitignore` | `.env` 같은 비밀 파일이 올라가지 않게 막는 목록 |

## 이럴 땐 어디를?

| 하고 싶은 일 | 여기를 고친다 |
|---|---|
| 사용자 웹 화면·글 고치기 | `app/user/` |
| 운영 매니저 웹 화면 고치기 | `app/manager/index.html` |
| 매니저 웹 AI 지시문 바꾸기 | `agents/prompts.py` |
| DB 에 칸·값 더하거나 바꾸기 | `supabase/migrations/` 에 **새 파일**을 더한다 (이미 적용된 파일은 고치지 않는다) |
| DB 에 넣을 값 원고 정리하기 | `data/` |
| 약관 글 | `base/약관_초안.md` → 화면은 `app/user/policy.js` |

## 조심할 것

- **비밀 키(`sb_secret_…`, `service_role`, API 키)와 `.env` 는 올리지 않는다.** 코드에 있는 Supabase 주소와 `sb_publishable_…` 키는 브라우저에 그대로 보이는 공개 값이다.
- `kimseunghee` 브랜치에 올리면 **두 웹이 다시 배포되고 `supabase/migrations/` 가 실제 DB 에 적용된다.** DB 파일은 신중히 올린다.
- Vercel 무료 플랜은 하루 배포 수에 한도가 있어서, 올리는 횟수를 모아서 줄인다.

## 이 안내에 없는 것

시안·기획 원본·디자인 원본·산출물 폴더(`archive/`, `design-files/`)는 웹·DB 와 직접 관련이 없지만 `main` 에 함께 올라가 있다.

## 변경 기록

| 버전 | 날짜 | 작성자 | 변경 내용과 이유 |
|---|---|---|---|
| v1 | 2026-12-13 | 김승희 | 처음 작성: 웹 두 개와 DB 관련 파일을 `main` 에 모으면서 위치를 분류해 둠 |
| v2 | 2026-12-13 | 김승희 | 최신 반영: 결제 확인 함수, 보유자 사진, DB 변경 파일 2개(58개)를 목록에 더함 |
| v3 | 2026-12-13 | HYUNHEE | 리서치 검증 반영: DB 변경 파일 6개(하향주 이야기·둥 전파 인증·대고장 5단계 출처·굿즈 사양 맞추기·만든 곳 이름 빼기·장인→보유자)를 더해 64개로 고침. 시안·디자인 폴더가 이제 main에 있다고 고침 |
| v4 | 2026-12-15 | 김승희 | 폴더 정리에 맞춰 시안·디자인 폴더 이름을 고침 |
| v5 | 2026-12-15 | 김승희 | 문서 폴더 이름을 `docs` 에서 `base` 로 고침 |
