> ✅ 2026-12-13 측정값을 넣은 실제 파일: [스키마/H_time.sql](../스키마/H_time.sql) (PGlite에서 2번 실행 확인, 6행). 실제 파일에서 바뀐 점: `method`에 `reference`(외부 참고값) 추가, `source_url` 칸 추가, 겹침 기준이 `(code, method, run_no, caught_field)`. 아래는 처음 설계 기록이에요.

# H_time.sql 초안 (측정값이 나오면 스키마/H_time.sql 로 만들어요)
> 팀 규칙: H는 측정값이 나온 뒤에 `H_time.sql` 파일을 만들어요. 아래는 그때 쓸 초안이에요.
> 팀 DB에 측정 표가 없어서 표를 새로 만들어요. 직원만 읽어요 (팀 `my_role()` 방식).
> 다시 실행해도 안전해요: 같은 측정(code·회차·잡은 칸)은 덮어써요.
> 같은 입력: [00_같은입력_조각장.md](00_같은입력_조각장.md) (B 시연 클래스 c-jogak 값)

## 장표 숫자 뽑기
```sql
-- H1 합계 vs H2 (생성 중간값 + 확인 중간값)
select code,
       percentile_cont(0.5) within group (order by duration_sec) as 생성_또는_합계_초,
       percentile_cont(0.5) within group (order by review_sec)   as 확인_초,
       count(*) as 회차
from public.measurements where code in ('H1','H2') group by code;
```

## 실행할 SQL
```sql
begin;

create table if not exists public.measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent')),
  run_no        int  not null default 1 check (run_no between 1 and 9),   -- H2는 3번 재서 1~3
  target        text,                        -- 예: c-jogak 체험 소개 포스트 3종
  duration_sec  int check (duration_sec >= 0),  -- H1 = 합계, H2 = 생성 시간
  review_sec    int check (review_sec >= 0),    -- H1 = ③ 검토 구간, H2 = 매니저 확인·수정
  before_text   text,                        -- H3 수정 전
  after_text    text,                        -- H3 수정 후
  caught_field  text,                        -- H3: price / date / capacity / holder_status
  caught        boolean,                     -- H3: 잡았으면 true
  capture_path  text,                        -- Storage 경로
  measured_by   text,
  measured_at   timestamptz not null default now(),
  note          text,
  unique nulls not distinct (code, run_no, caught_field)   -- 같은 측정을 다시 넣으면 덮어씀
);
alter table public.measurements enable row level security;
grant select on public.measurements to authenticated;
drop policy if exists "measurements_read_staff" on public.measurements;
create policy "measurements_read_staff" on public.measurements for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- 측정하면 아래 주석을 풀고 ___ 칸만 채워 실행해요
-- =====================================================
-- H1 · 손으로 (분 × 60 = 초)
-- insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, capture_path, measured_by, note)
-- values ('H1', 'manual', 1, 'c-jogak 체험 소개 포스트 3종', ___ * 60, ___ * 60, 'measurements/h1/___', '___', 'AI 도구 없이 · ① 글 ___분 · ② 디자인 ___분')
-- on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = now();

-- H2 · 에이전트로 3회 (생성 초 · 확인·수정 분 × 60)
-- insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, capture_path, measured_by, note) values
--   ('H2', 'agent', 1, 'c-jogak 체험 소개 포스트 3종', ___, ___ * 60, 'measurements/h2/___', '___', '녹화 ___'),
--   ('H2', 'agent', 2, 'c-jogak 체험 소개 포스트 3종', ___, ___ * 60, 'measurements/h2/___', '___', null),
--   ('H2', 'agent', 3, 'c-jogak 체험 소개 포스트 3종', ___, ___ * 60, 'measurements/h2/___', '___', null)
-- on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = now();

-- H3 · 1순위 금액 (정답: 입력 시트 50,000원)
-- insert into public.measurements (code, method, target, before_text, after_text, caught_field, caught, capture_path, measured_by)
-- values ('H3', 'agent', 'c-jogak 소개글',
--   '은반지 만들기 원데이 클래스, 1인 35,000원',
--   '은반지 만들기 원데이 클래스, 1인 50,000원 (재료비 포함)',
--   'price', ___, 'measurements/h3/___', '___')
-- on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = now();

-- H3 · 2순위 소목장 지정 상태 (정답: 국가유산포털 원문 — 대구 소목장 2015.09.16 해제 · 엄태조 국가 보유자 2014.09.16)
-- insert into public.measurements (code, method, target, before_text, after_text, caught_field, caught, capture_path, measured_by, note)
-- values ('H3', 'agent', '소목장 클래스 소개글',
--   '대구시 무형문화재 소목장 엄태조 장인과 함께하는 원데이 클래스',
--   '국가무형유산 소목장 엄태조 보유자(대구)와 함께하는 원데이 클래스',
--   'holder_status', ___, 'measurements/h3/___', '___', '못 잡으면: 다음 개선으로 지정 상태 확인 규칙 추가')
-- on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = now();

commit;
```
