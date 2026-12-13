-- 민주(minju) 자료조사/스키마/H파트.sql 을 옮김 (2026-12-12). 측정 기록 표 (값은 아직 없음)

-- 공명 · 자료조사 H파트 (측정 기록) → Supabase
-- H1~H3.
-- 순서: 00_공통.sql 먼저 실행 → 그다음 이 파일. 여러 번 실행해도 안전하게 썼어요 (if not exists · on conflict).

create table if not exists measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent')),
  target        text,                        -- 예: c-jogak 소개글 + 카드뉴스 3장
  duration_sec  int,                         -- H1은 분 × 60으로 넣음
  before_text   text,                        -- H3 수정 전
  after_text    text,                        -- H3 수정 후
  caught_field  text,                        -- price / date / holder_name
  capture_path  text,                        -- Storage 경로
  measured_by   text,
  measured_at   timestamptz not null default now(),
  note          text
);
alter table measurements enable row level security;

-- H1~H3 값은 측정하면 여기에 이어서 붙여요
