-- 손 7종목 챗봇용 사실 표 초안 (Minji, 2026-12-12). 아직 supabase/migrations에 넣지 않음.
-- 먼저 승희님 baseline(heritage_items) + migrations 20261210120000_staff_and_shop.sql(my_role 함수)이 적용돼 있어야 한다.
-- 원본은 research/손_7종목/<종목>.md의 '사실 표 (챗봇용)' 절과 부록 A. 값은 md를 고친 뒤 node data/tools/gen-seed.mjs로 seed를 다시 만든다.
-- 손님 화면에는 안 나가고, 직원(관리자·매니저)과 서버의 챗봇만 읽는다.
begin;

-- 사실 하나 = 행 하나 (질문 하나에 답 하나)
create table if not exists public.heritage_facts (
  item_id     text not null references public.heritage_items(id) on delete cascade,
  seq         int  not null,                 -- 문서 표 순서
  category    text not null check (category in ('기본', '사람', '장인', '기술', '과정', '체험', '행사', '규칙')),
  label       text not null,                 -- 항목 (예: 무형유산 보유자 인정일)
  value       text not null,                 -- 값 (챗봇이 답을 만드는 재료)
  as_of       text,                          -- 기준 시점 (바뀔 수 있는 값만, 예: '2026-12 조회'). 고정 사실은 null
  source_codes text[] not null default '{}', -- 근거 번호 (heritage_sources.code)
  updated_at  timestamptz not null default now(),
  primary key (item_id, seq)
);
-- category '규칙' = 계산 규칙·과정 순서 같은 답하는 방법(나이·경력은 저장하지 않고 이 규칙으로 계산)

-- 본인 말: 분위기 재료. 숫자 답으로 쓰지 않는다.
create table if not exists public.heritage_quotes (
  item_id     text not null references public.heritage_items(id) on delete cascade,
  seq         int  not null,
  topic       text not null,
  quote       text not null,
  said_at     text,                          -- 말한 때 (예: 2021-10)
  source_codes text[] not null default '{}',
  updated_at  timestamptz not null default now(),
  primary key (item_id, seq)
);

-- 근거 출처: 사실 표 근거 번호(S1…)의 원문
create table if not exists public.heritage_sources (
  item_id     text not null references public.heritage_items(id) on delete cascade,
  code        text not null,                 -- S1
  title       text not null,
  basis       text,                          -- 날짜·기준
  url         text,
  updated_at  timestamptz not null default now(),
  primary key (item_id, code)
);

-- 읽기 권한: 직원만 (손님 anon은 못 봄). 고치기는 SQL(seed)로만 한다.
alter table public.heritage_facts   enable row level security;
alter table public.heritage_quotes  enable row level security;
alter table public.heritage_sources enable row level security;
grant select on public.heritage_facts, public.heritage_quotes, public.heritage_sources to authenticated;

drop policy if exists staff_read on public.heritage_facts;
create policy staff_read on public.heritage_facts for select to authenticated using (public.my_role() is not null);
drop policy if exists staff_read on public.heritage_quotes;
create policy staff_read on public.heritage_quotes for select to authenticated using (public.my_role() is not null);
drop policy if exists staff_read on public.heritage_sources;
create policy staff_read on public.heritage_sources for select to authenticated using (public.my_role() is not null);

commit;
