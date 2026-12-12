-- 민주(minju) 자료조사/스키마/E파트.sql 을 옮김 (2026-12-12). 규정·안내 문구 표 (값은 아직 없음)

-- 공명 · 자료조사 E파트 (규정·안내 문구) → Supabase
-- E1~E5. G파트가 이 표를 참조하니 G보다 먼저 실행해요.
-- 순서: 00_공통.sql 먼저 실행 → 그다음 이 파일. 여러 번 실행해도 안전하게 썼어요 (if not exists · on conflict).

create table if not exists policies (
  id            text primary key,            -- privacy, refund_goods, refund_custom, refund_class, liquor, kc_salbit, radio_dung
  title         text not null,
  screen_text   text not null,               -- 화면에 나오는 문구
  conclusion    text,                        -- 1줄 결론 (E3·E4·E5)
  legal_basis   text,                        -- 근거 조항
  source_url    text,
  checked_at    date,
  check_status  text check (check_status in ('원문 확인','추정','시연용 가상 값','못 찾음')),
  applies_to    text[] default '{}',         -- {'orders','applications','products'}
  updated_at    timestamptz not null default now()
);
alter table policies enable row level security;
drop policy if exists "policies_read_all" on policies;
create policy "policies_read_all" on policies for select using (true);   -- 사용자 웹에서 문구 읽기

-- E1~E5 값은 조사하면 여기에 이어서 붙여요
