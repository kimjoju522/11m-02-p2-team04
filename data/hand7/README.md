# data/hand7 (손 7종목 Supabase 데이터)

> 구분: 데이터 · 기본 지침: 없음 · 진행: 초안 v2 · 최종 수정: 2026-12-11 03:20 · 최종 수정자: Minji
> 목차: [../../README.md](../../README.md)

## 요약

- 사용자 웹 '7종목 상세' 화면에 쓸 손 7종목 데이터를 Supabase에 바로 넣을 수 있는 CSV 4개와 테이블 초안 SQL로 만들었다. 사진 62장도 이 폴더 `사진/<종목>/`에 있다(research에서 옮김).
- 값의 원본은 [research/손_7종목_상세_조사.md](../../research/손_7종목_상세_조사.md)와 사진 목록(`사진/<종목>/_목록.tsv`)이다. **CSV를 직접 고치지 말고 원본을 고친 뒤 다시 만든다.**
- 종목 id는 승희님 브랜치 `app/user/data.js`·`heritage_items`의 id(jogakjang 등)를 따른다. SQL은 아직 초안이라 `supabase/migrations/`에 넣지 않았다(승희님과 확인 뒤).

## 목차

- [파일](#파일)
- [넣는 순서](#넣는-순서)
- [정할 것](#정할-것)
- [변경 기록](#변경-기록)

## 파일

| 파일 | 행 | 내용 | 원본 |
|---|---|---|---|
| [schema_draft.sql](schema_draft.sql) | - | heritage_items 칸 추가 + 새 테이블 3개 + 읽기 권한 | - |
| [heritage_items_hand7.csv](heritage_items_hand7.csv) | 7 | 지정번호·지정일·소재·보유자·인정일·공식 설명·영상 | 전체 문서 1장 |
| [heritage_steps.csv](heritage_steps.csv) | 33 | 만드는 과정(번호 단계만, '참고' 행 제외) | 2장 |
| [heritage_masters.csv](heritage_masters.csv) | 7 | 보유자 소개('더 보기'용) | 4-1 |
| [heritage_photos.csv](heritage_photos.csv) | 62 | 사진 파일 경로(이 폴더 기준)·설명·공공누리·원본 URL | 사진 `_목록.tsv` |

- 출처: 글은 `source_url` 칸 하나만 남겼다. 사진은 공공누리 제1·4유형 모두 출처 표시가 조건이라 `source_org`·`source_url`을 반드시 넣는다.
- `check_status`로 '일부만 확인' 값(대고장·하향주 보유자 인정일 등)을 화면에서 걸러낼 수 있다.
- 출처끼리 다른 값(전체 문서 5장)은 DB에 넣지 않았다.
- 다시 만들기: research/에서 `perl gen_csv.pl 손_7종목_상세_조사.md 손_7종목 ../data/hand7` (스크립트는 Minji 개인 폴더에 있음).

## 넣는 순서

1. `schema_draft.sql` 실행(또는 마이그레이션으로 옮겨 main 머지).
2. heritage_items: 7종목 행은 이미 있으므로 CSV 값으로 새 칸만 update.
3. heritage_steps → heritage_masters → heritage_photos 순서로 CSV import.

## 정할 것

- 새 칸·테이블을 이 구조로 받을지, 마이그레이션 SQL은 누가 넣을지(승희님).
- 사진을 Supabase Storage에 올릴지 웹 `images/`에 둘지 → 정해지면 `file_path`를 그 경로로.
- 웹에 띄울 사진만 고를지(지금은 내려받은 62장 전부).

## 변경 기록

| 버전 | 날짜 | 작성자 | 내용 |
|---|---|---|---|
| v1 | 2026-12-11 | Minji | CSV 4개와 테이블 초안 SQL 작성 |
| v2 | 2026-12-11 | Minji | research/손_7종목/사진/을 이 폴더 사진/으로 옮기고 file_path를 이 폴더 기준으로 |
