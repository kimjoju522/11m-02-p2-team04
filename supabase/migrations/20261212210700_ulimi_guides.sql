-- 민주(minju) 자료조사/스키마/G파트.sql 을 옮김 (2026-12-12). 울림이 가이드 표 (값은 아직 없음, policies 다음에)

-- 공명 · 자료조사 G파트 (울림이 가이드) → Supabase
-- G1~G2. E파트.sql 다음에 실행해요 (policies 참조).
-- 순서: 00_공통.sql 먼저 실행 → 그다음 이 파일. 여러 번 실행해도 안전하게 썼어요 (if not exists · on conflict).

create table if not exists ulimi_guides (
  id           bigint generated always as identity primary key,
  kind         text not null check (kind in ('faq','rule')),   -- G1 = faq, G2 = rule
  category     text,                         -- 클래스·게시·신청·주문·환불·개인정보·기타
  question     text not null,
  answer       text not null,
  screen       text,
  button       text,
  status_value text,
  policy_id    text references policies(id), -- 규정 답은 E 결과에 연결
  sort_order   int default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);
alter table ulimi_guides enable row level security;
-- 직원만 읽기: 기존 staff 표 정책과 같은 방식으로 맞춤

-- G1·G2 값은 조사하면 여기에 이어서 붙여요
