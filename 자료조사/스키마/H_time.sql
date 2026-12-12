-- 공명 · H_time.sql · 시간 측정 (자료조사 H1~H3)
-- 2026-12-13 · 근거: 자료조사/H파트/H1~H3 · 같은 입력: 자료조사/H파트/00_같은입력_조각장.md
-- H2·H3는 측정값, H1은 아직 측정 전이라 주석으로 둠.
-- 실행 전에: baseline + migrations 20261210120000_staff_and_shop.sql (my_role) 이 적용돼 있어야 한다.
-- 다시 실행해도 안전: 같은 측정(code·회차·잡은 칸)은 덮어쓴다.
--
-- 장표 숫자 뽑기:
--   -- H1 합계 vs H2 (생성 중간값 + 확인 중간값)
--   select code,
--          percentile_cont(0.5) within group (order by duration_sec) as 생성_또는_합계_초,
--          percentile_cont(0.5) within group (order by review_sec)   as 확인_초,
--          count(*) as 회차
--   from public.measurements where code in ('H1','H2') group by code;

begin;

create table if not exists public.measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent')),
  run_no        int  not null default 1 check (run_no between 1 and 9),   -- H2는 3번 재서 1~3
  target        text,                        -- 예: c-jogak 체험 소개 포스트 3종
  duration_sec  int check (duration_sec >= 0),  -- H1 = 합계, H2 = 생성 시간
  review_sec    int check (review_sec >= 0),    -- H1 = ③ 검토 구간, H2 = 매니저 확인·수정
  before_text   text,                        -- H3 수정 전
  after_text    text,                        -- H3 수정 후
  caught_field  text,                        -- H3: price / date / capacity / holder_status
  caught        boolean,                     -- H3: 잡았으면 true
  capture_path  text,                        -- Storage 경로
  measured_by   text,
  measured_at   timestamptz not null default now(),
  note          text,
  unique nulls not distinct (code, run_no, caught_field)   -- 같은 측정을 다시 넣으면 덮어씀
);
alter table public.measurements enable row level security;
grant select on public.measurements to authenticated;
drop policy if exists "measurements_read_staff" on public.measurements;
create policy "measurements_read_staff" on public.measurements for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- H2 · 에이전트로 3회 (2026-12-13 측정, [만들기 시작] → 사실 확인 끝, ms 단위 기록을 초로 반올림)
--   결과물: 소개 페이지 1 + 카드뉴스 8장 + 본문·해시태그 · 매니저 확인·수정 시간은 안 잼(review_sec 비움)
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, capture_path, measured_by, measured_at, note) values
  ('H2', 'agent', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 24, null, null, '오민주', '2026-12-13 15:00+09', '24.0초 · 소개 9.5초·카드 9.0초 · 사실 확인 5개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)'),
  ('H2', 'agent', 2, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 22, null, null, '오민주', '2026-12-13 15:00+09', '21.6초 · 소개 8.4초·카드 9.2초 · 사실 확인 5개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)'),
  ('H2', 'agent', 3, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 18, null, null, '오민주', '2026-12-13 15:00+09', '17.8초 · 소개 8.3초·카드 8.8초 · 사실 확인 4개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)')
on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- H3 · 사실 확인 2건 (2026-12-13, 로컬 매니저 웹 · Claude)
-- =====================================================
insert into public.measurements (code, method, run_no, target, before_text, after_text, caught_field, caught, capture_path, measured_by, measured_at, note) values
  ('H3', 'agent', 1, 'c-jogak 카드 5장 본문',
   '은반지 만들기 원데이 클래스, 1인 35,000원',
   '은반지 만들기 원데이 클래스, 1인 50,000원 (재료비 포함)',
   'price', true, '자료조사/H파트/캡처/h3_금액_수정전_잡힘.jpg', '오민주', '2026-12-13 15:00+09',
   '사실 확인: ''35,000원'' — 입력한 값에 없는 숫자예요 (입력과 다름). 고친 뒤 표시 사라짐 (h3_금액_수정후_사라짐.jpg)'),
  ('H3', 'agent', 1, '소목장 클래스 카드 3장',
   '대구시 무형문화재 소목장 엄태조 장인과 함께하는 원데이 클래스',
   '국가무형유산 소목장 엄태조 보유자(대구)와 함께하는 원데이 클래스',
   'holder_status', false, '자료조사/H파트/캡처/h3_소목장_카드3_못잡음.jpg', '오민주', '2026-12-13 15:00+09',
   '못 잡음: 보유자 말씀 인용으로만 보고 ''보유자 확인 필요''로 표시. 지정 상태(2015.09.16 대구 해제)는 대조 값에 없음 → 다음 개선: 종목 지정 상태를 대조에 추가')
on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- H1 · 손으로 (아직 안 잼). 재면 주석을 풀고 ___ 를 채워 이 파일을 다시 실행해요.
--   결과물은 H2와 같은 양: 소개 페이지 + 카드뉴스 8장 + 본문·해시태그 (자료조사/H파트/H1_손으로_만든_시간.md)
-- =====================================================
-- H1 · 손으로 (분 × 60 = 초)
-- insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, capture_path, measured_by, note)
-- values ('H1', 'manual', 1, 'c-jogak 체험 소개 포스트 3종', ___ * 60, ___ * 60, 'measurements/h1/___', '___', 'AI 도구 없이 · ① 글 ___분 · ② 디자인 ___분')
-- on conflict (code, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = now();

commit;
