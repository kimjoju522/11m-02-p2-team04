# data/hand7 — 손 7종목 기본 행·챗봇용 사실 표·사진

> 구분: 데이터 · 기본 지침: 없음 · 진행: 초안 v4 · 최종 수정: 2026-12-12 · 최종 수정자: Minji

## 요약
- 손 7종목 내용의 원본은 [research/손_7종목/](../../research/손_7종목/)의 종목별 문서 하나다. 이 폴더에는 종목 md를 두지 않는다(12-12).
- 챗봇에 넣는 것은 각 문서의 **'사실 표 (챗봇용)'** 절과 부록 A(근거 출처)뿐이다. 2030 공개 문구(마케팅 재료)와 1~5장은 research에만 둔다.
- [schema.sql](schema.sql)은 사실 표 테이블 3개다. [seed.sql](seed.sql)은 `heritage_items` 기본 행 7개와 사실 표 값이다. `사진/`은 research 문서가 링크하는 사진이다.

## 목차
- [파일](#파일)
- [테이블](#테이블)
- [넣는 순서](#넣는-순서)
- [챗봇이 쓰는 법](#챗봇이-쓰는-법)
- [변경 기록](#변경-기록)

## 파일
| 파일 | 내용 |
|---|---|
| [schema.sql](schema.sql) | `heritage_facts`·`heritage_quotes`·`heritage_sources`. 직원만 읽는다(`my_role()`) |
| [seed.sql](seed.sql) | ① `heritage_items` 기본 행 7개 ② 사실 374행·본인 말 11행·출처 98행. `gongmyeong/`에서 `node data/tools/gen-seed.mjs`를 실행해 다시 만든다 |
| 사진/<종목>/ | 사진 파일. 출처와 이용 조건은 research 종목 문서의 '2030 공개 문구' 절과 6장에 있다 |

## 테이블
| 테이블 | 한 행 | 칸 | md에서 오는 곳 |
|---|---|---|---|
| `heritage_facts` | 사실 하나 | item_id·seq·category(기본/사람/장인/기술/과정/체험/행사/규칙)·label·value·as_of·source_codes | 사실 표의 분류·항목·값·기준 시점·근거. '계산 규칙'·'과정 순서' 줄은 category '규칙' |
| `heritage_quotes` | 본인 말 하나 | item_id·seq·topic·quote·said_at·source_codes | '본인 말' 표 |
| `heritage_sources` | 근거 출처 하나 | item_id·code(S1…)·title·basis·url | 부록 A |

종목별 행 수: 조각장 61, 소목장 49, 창호장 56, 단청장 53, 대고장 55, 모필장 52, 하향주 48. '규칙' 행이 포함된 수다.

## 넣는 순서
1. 승희님 baseline과 migrations(`heritage_items`, `my_role()` 함수)를 적용한다.
2. 이 폴더의 schema.sql을 넣는다.
3. 이 폴더의 seed.sql을 넣는다. 종목마다 사실 표를 지우고 다시 넣으므로 여러 번 실행해도 된다.
4. classes 폴더의 schema.sql과 seed.sql을 넣는다.

`heritage_items`의 summary 칸은 baseline에서 필수라 새 행일 때만 사실 표의 '한 줄 설명'을 넣는다. 이미 있는 행의 summary는 덮어쓰지 않는다. 아직 supabase/migrations에는 넣지 않았다. PGlite에서 baseline과 migrations 9개 위에 실행해 오류가 없었다(12-12).

## 챗봇이 쓰는 법
- value는 답 문장이 아니라 답의 재료다. 챗봇이 문장을 만든다. 질문에 맞는 행을 고르는 일은 챗봇 코드(승희님)가 맡는다.
- 나이와 경력 n년은 저장하지 않는다. category '규칙' 행의 계산 규칙으로 계산한다. 규칙이 "계산하지 않는다"이면 답하지 않는다.
- `heritage_quotes`는 분위기 재료다. 숫자를 답할 때는 쓰지 않는다.
- 출처를 물으면 source_codes로 `heritage_sources`를 찾아 보여 준다.

## 변경 기록
| 버전 | 날짜 | 작성자 | 내용 |
|---|---|---|---|
| v1~v3 | 2026-12-11 | Minji | 종목별 공개데이터 md, schema.sql·seed.sql(상세 칸, heritage_steps) |
| v4 | 2026-12-12 | Minji | 화면에 쓰이지 않아 종목 md 7개와 옛 schema.sql을 지우고 내용을 research/손_7종목으로 합침. 이어서 research 사실 표를 스키마화(heritage_facts·quotes·sources, schema.sql 새로 씀, seed에 사실 표 추가) |
