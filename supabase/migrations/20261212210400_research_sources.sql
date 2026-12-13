-- 민주(minju) 자료조사/스키마/00_공통.sql 을 옮김 (2026-12-12)
-- 덧붙임: 원본에 없던 RLS 켜기. 안 켜면 누구나(로그인 없이) 이 표를 읽고 고칠 수 있다. 정책이 없으니 지금은 SQL 편집기·서버 키로만 다룬다.

-- 공명 · 자료조사 공통 → Supabase
-- 모든 파트의 근거(출처)를 담는 원장. 다른 파트보다 먼저 실행해요.
-- 여러 번 실행해도 안전하게 썼어요 (if not exists · on conflict).

create table if not exists research_sources (
  id            bigint generated always as identity primary key,
  item_code     text not null,              -- D1, E3, G1 ...
  target_table  text not null,              -- heritage_items, policies ...
  target_id     text,                       -- jogak, privacy ...
  target_column text,                       -- image_license ...
  value         text,
  source_url    text,
  checked_at    date not null default current_date,
  check_status  text not null check (check_status in ('원문 확인','추정','시연용 가상 값','못 찾음')),
  note          text,
  created_at    timestamptz not null default now()
);

alter table research_sources enable row level security;
