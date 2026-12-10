-- 조사 근거 데이터 — 마이그레이션 초안 (Minji, 2026-12-11)
-- 아직 supabase/migrations/에 넣지 않은 초안이다. data/hand7/schema_draft.sql과 같은 방식으로 썼고,
-- 확정되면 supabase/migrations/<시각>_research_evidence.sql 로 옮긴다.
-- 데이터는 같은 폴더 CSV 2개(Supabase Table Editor > Import CSV 또는 \copy). id는 자동 번호.

-- 1) 숫자 근거 (숫자 하나 = 한 행)
create table if not exists public.research_evidence (
  id            bigint generated always as identity primary key,
  doc           text not null,   -- 원본 문서 이름 (research/<doc>.md)
  section       text,            -- 문서 안 표·절 번호
  indicator     text not null,   -- 무엇의 값인지
  segment_type  text,            -- 연령 / 지역 / 종목 / 채널 / 전체 ...
  segment       text,            -- 20대 / 대구 / 모필장 ...
  period        text,            -- 2025, 2025-07, 2023~2025
  value         numeric,         -- 숫자만 (범위 값은 비우고 note에)
  unit          text,            -- % / 억 원 / 명 / 지수 ...
  base          text,            -- 모수·기준 (구매자 중, 응답자 전체 ...)
  label         text,            -- [추정] [가설] [해석]
  source_url    text,            -- 여러 개면 ' ; '
  check_status  text,            -- 원문 확인 / 원문 확인 필요 / 계산값 / 미검증
  note          text
);

-- 2) 사례 (콘텐츠화·체험·굿즈 사례 한 건 = 한 행)
create table if not exists public.research_cases (
  id            bigint generated always as identity primary key,
  doc           text not null,
  case_code     text,            -- 문서의 사례 번호 (R1, M3 ...)
  name          text not null,
  region        text,
  field         text,
  form          text,
  price         text,            -- 원문 그대로 (1만 원, 무료)
  period        text,
  result        text,            -- 성과 한 줄
  source_url    text,
  check_status  text
);

create index if not exists research_evidence_doc_idx on public.research_evidence (doc);
create index if not exists research_evidence_indicator_idx on public.research_evidence (indicator);
create index if not exists research_cases_doc_idx on public.research_cases (doc);

-- 3) 읽기 권한 (002_access.sql과 같은 방식: 누구나 읽기)
alter table public.research_evidence enable row level security;
alter table public.research_cases    enable row level security;
grant select on public.research_evidence, public.research_cases to anon, authenticated;
create policy "조사 근거는 누구나 본다" on public.research_evidence for select to anon, authenticated using (true);
create policy "조사 사례는 누구나 본다" on public.research_cases    for select to anon, authenticated using (true);
