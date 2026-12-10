-- 손 7종목 상세 데이터 — 마이그레이션 초안 (Minji, 2026-12-11)
-- 아직 supabase/migrations/에 넣지 않은 초안이다. 승희님 baseline(001_schema.sql, 002_access.sql)에
-- 맞춰 썼고, 확정되면 supabase/migrations/<시각>_heritage_detail.sql 로 옮긴다.
-- 데이터는 같은 폴더 CSV 4개(Supabase Table Editor > Import CSV 또는 \copy).

-- 1) heritage_items에 상세 칸 추가 (heritage_items_hand7.csv의 id로 update)
alter table public.heritage_items
  add column if not exists designation_text      text,   -- 예: 대구광역시 무형유산 제17호(옛 번호)
  add column if not exists designated_on         date,
  add column if not exists holder_name           text,
  add column if not exists holder_recognized_on  date,   -- 대고장·하향주는 원문 미확인(check_status 참고)
  add column if not exists official_summary      text,   -- 공식 설명 원문 한 문장
  add column if not exists source_url            text,
  add column if not exists video_url             text,
  add column if not exists check_status          text;   -- 원문 확인 / 일부만 확인 등

-- 2) 만드는 과정
create table if not exists public.heritage_steps (
  item_id       text not null references public.heritage_items(id),
  step_no       int  not null,
  title         text not null,
  easy_text     text,
  source_url    text,
  check_status  text,
  primary key (item_id, step_no)
);

-- 3) 보유자 소개 ('더 보기' 안에 표시, 사용자 12-11)
create table if not exists public.heritage_masters (
  item_id       text primary key references public.heritage_items(id),
  holder_name   text not null,
  birth_year    text,       -- '1933'처럼 연도만, 모르면 빈칸
  started       text,
  teacher       text,
  recognized_on text,       -- 원문 미확인 값이 있어 text로 둠
  activities    text,       -- ' ; '로 나눈 목록
  works         text,
  successors    text,
  source_url    text,       -- 여러 개면 ' ; '
  check_status  text
);

-- 4) 사진 (공공누리 출처 표시 의무 → source_org·source_url 필수)
create table if not exists public.heritage_photos (
  item_id     text not null references public.heritage_items(id),
  sort_order  int  not null,
  file_path   text not null,   -- 지금은 저장소 경로. Storage에 올리면 그 경로로 바꿈
  caption     text,
  license     text not null,   -- 제1유형 / 제4유형 / 표시없음
  source_org  text not null,
  source_url  text not null,
  primary key (item_id, sort_order)
);

-- 5) 읽기 권한 (002_access.sql과 같은 방식: 누구나 읽기)
alter table public.heritage_steps   enable row level security;
alter table public.heritage_masters enable row level security;
alter table public.heritage_photos  enable row level security;
grant select on public.heritage_steps, public.heritage_masters, public.heritage_photos to anon, authenticated;
create policy "만드는 과정은 누구나 본다" on public.heritage_steps   for select to anon, authenticated using (true);
create policy "보유자 소개는 누구나 본다" on public.heritage_masters for select to anon, authenticated using (true);
create policy "7종목 사진은 누구나 본다"  on public.heritage_photos  for select to anon, authenticated using (true);
