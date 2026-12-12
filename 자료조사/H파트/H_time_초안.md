# H_time.sql 초안 (측정값이 나오면 스키마/H_time.sql 로 만들어요)
> 팀 규칙: H는 측정값이 나온 뒤에 `H_time.sql` 파일을 만들어요. 아래는 그때 쓸 초안이에요.
> 팀 DB에 측정 표가 없어서 표를 새로 만들어요. 직원만 읽어요 (팀 `my_role()` 방식).

```sql

create table if not exists public.measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent')),
  target        text,                        -- 예: c-jogak 소개글 + 카드뉴스 3장
  duration_sec  int,                         -- H1은 분 × 60으로 넣음
  before_text   text,                        -- H3 수정 전
  after_text    text,                        -- H3 수정 후
  caught_field  text,                        -- price / date / holder_name / holder_status
  capture_path  text,                        -- Storage 경로
  measured_by   text,
  measured_at   timestamptz not null default now(),
  note          text
);
alter table measurements enable row level security;
grant select on public.measurements to authenticated;
drop policy if exists "measurements_read_staff" on public.measurements;
create policy "measurements_read_staff" on public.measurements for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- H1~H3 · 측정하면 아래 주석을 풀고 ___ 칸만 채워 실행해요
--   같은 입력: 자료조사/H파트/00_같은입력_조각장.md
-- =====================================================
-- H1 · 손으로 (분 × 60 = 초)
-- insert into measurements (code, method, target, duration_sec, capture_path, measured_by, note)
-- values ('H1', 'manual', '조각장 시연 클래스 소개글 1 + 카드뉴스 3장', ___ * 60, 'measurements/h1/___', '___', 'AI 도구 없이');

-- H2 · 에이전트로 (초안 생성 초 · 확인·수정 시간은 note)
-- insert into measurements (code, method, target, duration_sec, capture_path, measured_by, note)
-- values ('H2', 'agent', '조각장 시연 클래스 소개글 1 + 카드뉴스 3장', ___, 'measurements/h2/___', '___', '매니저 확인·수정 ___분');

-- H3 · 사실 확인 1쌍 (정답은 국가유산포털 원문: 대구 소목장 2015.09.16 해제 · 엄태조 국가 보유자 2014.09.16)
-- insert into measurements (code, method, target, before_text, after_text, caught_field, capture_path, measured_by, note)
-- values ('H3', 'agent', '소목장 클래스 소개글',
--   '대구시 무형문화재 소목장 엄태조 장인과 함께하는 원데이 클래스',
--   '국가무형유산 소목장 엄태조 보유자(대구)와 함께하는 원데이 클래스',
--   'holder_status', 'measurements/h3/___', '___', '잡았음/못 잡음: ___');
```
