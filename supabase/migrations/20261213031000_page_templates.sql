-- 운영 매니저 웹: 상세페이지 양식 (2026-12-13)
-- 총괄 관리자가 굿즈샵 상세페이지 양식을 한 번 넣어 두면, AI가 그 양식에 맞춰 'AI가 쓰는 칸'만 채운다.
-- 한 줄 = 양식 하나 (지금은 goods 하나). 직원은 읽고, 총괄 관리자만 넣고 고친다. 손님(anon)은 볼 수 없다.
-- 여러 번 돌려도 결과가 같다.

create table if not exists public.page_templates (
  kind        text primary key check (kind in ('goods')),
  body        text not null default '' check (length(body) <= 20000),
  updated_at  timestamptz not null default now(),
  updated_by  uuid default auth.uid()
);

alter table public.page_templates enable row level security;
grant select, insert, update on public.page_templates to authenticated;

drop policy if exists page_templates_read on public.page_templates;
create policy page_templates_read on public.page_templates for select to authenticated
  using (public.my_role() is not null);

drop policy if exists page_templates_write on public.page_templates;
create policy page_templates_write on public.page_templates for all to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

-- 바꾼 시각과 사람은 서버가 적는다
create or replace function public.page_templates_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists page_templates_stamp on public.page_templates;
create trigger page_templates_stamp before insert or update on public.page_templates
  for each row execute function public.page_templates_stamp();
