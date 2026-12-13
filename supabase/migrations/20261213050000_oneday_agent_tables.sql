-- 원데이 클래스 기획안 에이전트가 읽는 참고 표 (HYUNHEE, 2026-12-13)
-- 설명: one-day-class/db/표_구성안.md · 입력 구분: one-day-class/입력_구분_정리.md
-- 구성은 승희 님이 확인함(2026-12-13). 공명 기획안(minju, 2026-12-13 13:36)의 4-1 데이터 표·3-5 정산 순서에 맞춤.
--
-- 1) ref_benchmarks 에 종목·갈래 등 칸 8개를 더한다. 빈칸을 허용해서 이미 있는 행과 서버 에이전트(select 칸 지정)는 그대로 돈다.
-- 2) 새 표 7개: oneday_templates · oneday_template_steps · oneday_template_notes · oneday_costs · holder_quotes (조사 자료)
--             artisans · oneday_settings (한 번 정해 두는 값)
-- 3) 이미 있는 것은 새로 만들지 않고 읽기만 한다: 환불 문구 policies.refund_class(D-13),
--    보유자 이야기 heritage_items.holder_story, 클래스 회차 classes(유료·무료는 price = 0 으로 구분).
-- 권한: 모두 직원만 읽는다(손님 anon 은 못 봄). 조사 자료 5개는 ref_benchmarks 처럼 SQL 로만 고치고,
--       artisans·oneday_settings 는 총괄 관리자·운영 매니저(is_editor)가 화면에서 고칠 수 있다.
-- 값(seed)은 따로 넣는다. 여러 번 돌려도 결과가 같다.

-- ===== 1. ref_benchmarks 칸 추가 (비교 사례: 종목·갈래 등) =====
alter table public.ref_benchmarks
  add column if not exists item_id    text references public.heritage_items (id),
  add column if not exists tier       text check (tier in ('A', 'B', 'C', 'D', 'E', 'F', 'G')),
  add column if not exists org        text,                                   -- 운영처
  add column if not exists instructor text,                                   -- 대구장인, 타지역장인, 이수자, 업자, 미확인
  add column if not exists format     text,                                   -- 행사, 박물관초청, 상설유료, 정기강습환산, 기타
  add column if not exists target_age text,                                   -- 원문 그대로
  add column if not exists use_for    text[] not null default '{}',           -- duration, capacity, price 중 추천 계산에 쓸 칸
  add column if not exists unverified text[] not null default '{}';           -- 원문 재확인이 필요한 칸 이름

create index if not exists ref_benchmarks_item_tier_idx on public.ref_benchmarks (item_id, tier);

-- ===== 2. 클래스 틀 =====
create table if not exists public.oneday_templates (
  id            text primary key,                                           -- ot-jogakjang-1
  item_id       text not null references public.heritage_items (id),
  product       text not null,                                              -- 완성품
  level         text check (level in ('입문', '초급', '중급')),               -- 입력 규격과 같음. 클래스마다 다름
  target_age    text,
  tools_method  text,                                                       -- 참가자가 쓰는 도구와 작업 방식
  sort_order    int not null default 0,
  basis         text,
  source_url    text,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note          text,
  updated_at    timestamptz not null default now()
);
create index if not exists oneday_templates_item_idx on public.oneday_templates (item_id, sort_order);

-- ===== 3. 진행 순서 =====
create table if not exists public.oneday_template_steps (
  template_id   text not null references public.oneday_templates (id) on delete cascade,
  step_no       int  not null check (step_no > 0),
  stage         text not null check (stage in ('도입', '시연', '실습', '휴식', '마무리')),  -- output.schema.json 과 같음
  content       text not null,
  minutes       int check (minutes > 0),                                    -- 참고 시간
  basis         text,
  source_url    text,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note          text,
  updated_at    timestamptz not null default now(),
  primary key (template_id, step_no)
);

-- ===== 4. 준비물·안전·차별화·기대효과 후보 =====
create table if not exists public.oneday_template_notes (
  id                 text primary key,                                      -- on-001
  template_id        text not null references public.oneday_templates (id) on delete cascade,
  kind               text not null check (kind in ('host_supply', 'participant_supply', 'safety', 'differentiation', 'effect')),
  body               text not null,
  needs_holder_check boolean not null default false,
  sort_order         int not null default 0,
  basis              text,
  source_url         text,
  check_status       text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note               text,
  updated_at         timestamptz not null default now()
);
create index if not exists oneday_template_notes_tpl_idx on public.oneday_template_notes (template_id, kind, sort_order);

-- ===== 5. 비용 (1인당 실비·회당 실비) =====
create table if not exists public.oneday_costs (
  id            text primary key,                                           -- oc-001
  item_id       text references public.heritage_items (id),                 -- 빈칸 = 모든 종목 공통
  template_id   text references public.oneday_templates (id) on delete cascade,  -- 빈칸 = 종목 공통
  scope         text not null check (scope in ('per_person', 'per_session')),
  name          text not null,
  amount        int  not null check (amount >= 0),                          -- 계산에 쓰는 금액(원), 범위면 중간값
  amount_low    int  check (amount_low >= 0),
  amount_high   int  check (amount_high >= 0),
  qty_note      text,                                                       -- 1인 사용량
  vendor        text,
  is_estimate   boolean not null default false,                             -- 사용량·규격으로 계산한 추정값
  basis         text,
  source_url    text,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note          text,
  updated_at    timestamptz not null default now(),
  check (amount_low is null or amount_high is null or amount_low <= amount_high)
);
create index if not exists oneday_costs_item_idx on public.oneday_costs (item_id, template_id, scope);

-- ===== 6. 보유자의 말 후보 =====
create table if not exists public.holder_quotes (
  id               text primary key,                                        -- hq-001
  item_id          text not null references public.heritage_items (id),
  holder_name      text not null,
  quote            text not null,                                           -- 원문 그대로
  quote_type       text not null check (quote_type in ('직접 인용', '문답 답변')),
  topic            text,
  media            text,
  published        text,                                                    -- 날짜를 모르는 기사도 있어 글로 둔다
  holder_confirmed boolean not null default false,                          -- 본인이 사용을 확인했나
  source_url       text,
  note             text,
  updated_at       timestamptz not null default now()
);
create index if not exists holder_quotes_item_idx on public.holder_quotes (item_id);

-- ===== 7. 보유자 (기획안 4-1 artisans. 보유자, 당일 운영 인원 기본값) =====
-- 이름은 국가유산청 원문에 공개된 이름만 (기획안 D-06). 연락처는 넣지 않는다.
-- 보유자 이야기는 이미 있는 heritage_items.holder_story 를 쓴다(여기 두지 않음).
create table if not exists public.artisans (
  item_id        text not null references public.heritage_items (id),
  name           text not null,
  role_title     text not null,                                            -- 보유자, 전승교육사, 이수자 등
  is_holder      boolean not null default false,                           -- 기획안의 강사(보유자)
  on_site        boolean not null default false,                           -- 당일 운영 인원 기본값
  public_consent boolean not null default false,                           -- 사진·이야기 공개 동의
  sort_order     int not null default 0,
  source_url     text,                                                     -- 이름 출처
  note           text,
  updated_at     timestamptz not null default now(),
  primary key (item_id, name)
);

-- ===== 8. 팀 공통 설정 =====
create table if not exists public.oneday_settings (
  key         text primary key,                                             -- platform_fee_rate, holder_share_rate({"default":65, 종목 id: 값}) 등. 환불 문구는 policies 에 있음
  value       jsonb not null,
  label       text not null,                                                -- 화면에 보일 이름
  note        text,
  updated_at  timestamptz not null default now()
);

-- ===== 9. 권한 =====
-- 모두: 직원만 읽기 (ref_benchmarks 와 같은 staff_read)
-- 조사 자료 5개: 고치기는 SQL 로만 / artisans·oneday_settings: 총괄 관리자·운영 매니저가 고침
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
  foreach t in array array['artisans', 'oneday_settings']
  loop
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists editor_write on public.%I', t);
    execute format('create policy editor_write on public.%I for all to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
end $$;


-- 실행 뒤 확인: 새 표 7개와 ref_benchmarks 추가 칸
select table_name from information_schema.tables
 where table_schema = 'public'
   and table_name in ('oneday_templates', 'oneday_template_steps', 'oneday_template_notes',
                      'oneday_costs', 'holder_quotes', 'artisans', 'oneday_settings')
 order by 1;
select column_name from information_schema.columns
 where table_schema = 'public' and table_name = 'ref_benchmarks'
   and column_name in ('item_id', 'tier', 'org', 'instructor', 'format', 'target_age', 'use_for', 'unverified');
