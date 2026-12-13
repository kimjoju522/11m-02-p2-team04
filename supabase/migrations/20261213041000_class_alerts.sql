-- 기획안 최종(12/13) 5-9: 클래스가 없는 종목에 '클래스 열리면 알림 받기'.
-- 알림 신청 수는 다음에 열 클래스를 고르는 근거로 매니저 웹 '성과·통계'에서 읽는다.
-- 여러 번 돌려도 같은 결과가 나오게 썼다.

create table if not exists public.class_alerts (
  id         uuid primary key default gen_random_uuid(),
  item_id    text not null references public.heritage_items(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (item_id, user_id)
);
create index if not exists class_alerts_item_idx on public.class_alerts (item_id);

alter table public.class_alerts enable row level security;

-- 로그인한 사람은 자기 알림만 넣고, 보고, 지운다. 직원(편집 권한)은 모두 본다.
drop policy if exists class_alerts_insert_own on public.class_alerts;
create policy class_alerts_insert_own on public.class_alerts for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists class_alerts_select on public.class_alerts;
create policy class_alerts_select on public.class_alerts for select to authenticated
  using (user_id = auth.uid() or public.is_editor());
drop policy if exists class_alerts_delete_own on public.class_alerts;
create policy class_alerts_delete_own on public.class_alerts for delete to authenticated
  using (user_id = auth.uid());

-- 종목별 알림 수만 (누가 신청했는지는 보이지 않음). 사용자 웹 '○명이 기다려요'와 매니저 웹 추천에 쓴다.
create or replace function public.class_alert_counts()
returns table (item_id text, alerts bigint)
language sql stable security definer set search_path = public
as $$ select item_id, count(*) from public.class_alerts group by item_id $$;
revoke all on function public.class_alert_counts() from public;
grant execute on function public.class_alert_counts() to anon, authenticated;

select 'class_alerts' as made, (select count(*) from public.class_alerts) as rows_now;
