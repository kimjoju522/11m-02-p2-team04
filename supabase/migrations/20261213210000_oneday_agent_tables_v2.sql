-- 원데이 클래스 에이전트 참고 표 v2 (현희 브랜치 one-day-class/db 의 12/13 19:30 구성에 맞춤)
-- 이미 20261213050200_oneday_agent_tables.sql 이 돌아 표 7개(item_people 포함)가 있으므로, 그 위에 바뀐 것만 더한다. 여러 번 돌려도 같은 결과.
--  1) 보유자 표 이름이 item_people → artisans(기획안 4-1). 공개 동의 칸(public_consent)을 더한다. 있던 행은 옮기고 옛 표는 지운다.
--  2) 권한을 줄인다: 조사 자료 5개는 직원이 읽기만(고치기는 SQL), artisans·oneday_settings 만 총괄 관리자·운영 매니저가 고친다.

create table if not exists public.artisans (
  item_id        text not null references public.heritage_items (id),
  name           text not null,
  role_title     text not null,
  is_holder      boolean not null default false,
  on_site        boolean not null default false,
  public_consent boolean not null default false,
  sort_order     int not null default 0,
  source_url     text,
  note           text,
  updated_at     timestamptz not null default now(),
  primary key (item_id, name)
);

do $$
begin
  if to_regclass('public.item_people') is not null then
    insert into public.artisans (item_id, name, role_title, is_holder, on_site, sort_order, source_url, note, updated_at)
    select item_id, name, role_title, is_holder, on_site, sort_order, source_url, note, updated_at
      from public.item_people
    on conflict (item_id, name) do nothing;
    drop table public.item_people;
  end if;
end $$;

do $$
declare t text;
begin
  foreach t in array array['oneday_templates', 'oneday_template_steps', 'oneday_template_notes',
                           'oneday_costs', 'holder_quotes', 'artisans', 'oneday_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists staff_read on public.%I', t);
    execute format('create policy staff_read on public.%I for select to authenticated using (public.my_role() is not null)', t);
  end loop;
  foreach t in array array['oneday_templates', 'oneday_template_steps', 'oneday_template_notes', 'oneday_costs', 'holder_quotes']
  loop
    execute format('revoke insert, update, delete on public.%I from authenticated', t);
    execute format('drop policy if exists editor_write on public.%I', t);
  end loop;
  foreach t in array array['artisans', 'oneday_settings']
  loop
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists editor_write on public.%I', t);
    execute format('create policy editor_write on public.%I for all to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
end $$;
