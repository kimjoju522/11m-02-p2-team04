-- 공명 · H_time.sql · 시간 측정 (자료조사 H1~H3)
-- 2026-12-13 · 근거: 자료조사/H파트/H1~H3 · 같은 입력: 자료조사/H파트/00_같은입력_조각장.md
-- H2·H3는 측정값. H1·H2 팀 경험값(estimate) 각 1행, H1 외부 참고값 1행, H1 실측 자리(주석).
-- 실행 전에: baseline + migrations 20261210120000_staff_and_shop.sql (my_role) 이 적용돼 있어야 한다.
-- 캡처: capture_path 는 Storage 버킷 'media' 안의 경로다 (팀 migration 20261210120000 의 공개 버킷).
--   올릴 파일: 자료조사/H파트/캡처/h3-*.jpg → media/measurements/h3/ (대시보드 Storage > media 에서 measurements/h3 폴더를 만들고 3개를 끌어다 놓기)
--   공개 주소: <SUPABASE_URL>/storage/v1/object/public/media/measurements/h3/h3-price-before.jpg
-- 다시 실행해도 안전: 같은 측정(code·방법·회차·잡은 칸)은 덮어쓴다.
-- H1은 실측 전까지 외부 조사 참고값(method = 'reference')만 들어 있다. 장표에 '우리 측정'으로 쓰지 않는다.
--
-- 장표 숫자 뽑기:
--   -- H1 합계 vs H2 (생성 중간값 + 확인 중간값)
--   select code, method,
--          percentile_cont(0.5) within group (order by duration_sec) as 생성_또는_합계_초,
--          percentile_cont(0.5) within group (order by review_sec)   as 확인_초,
--          count(*) as 회차
--   from public.measurements where code in ('H1','H2') group by code, method;   -- reference 행은 '참고'로 따로 보임

begin;

create table if not exists public.measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent','reference','estimate')),   -- reference = 외부 조사 참고값 · estimate = 팀 경험값 (둘 다 타이머 실측 아님)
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
  source_url    text,                        -- reference 행의 출처
  unique nulls not distinct (code, method, run_no, caught_field)   -- 같은 측정을 다시 넣으면 덮어씀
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
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- H3 · 사실 확인 2건 (2026-12-13, 로컬 매니저 웹 · Claude)
-- =====================================================
insert into public.measurements (code, method, run_no, target, before_text, after_text, caught_field, caught, capture_path, measured_by, measured_at, note) values
  ('H3', 'agent', 1, 'c-jogak 카드 5장 본문',
   '은반지 만들기 원데이 클래스, 1인 35,000원',
   '은반지 만들기 원데이 클래스, 1인 50,000원 (재료비 포함)',
   'price', true, 'measurements/h3/h3-price-before.jpg', '오민주', '2026-12-13 15:00+09',
   '사실 확인: ''35,000원'' — 입력한 값에 없는 숫자예요 (입력과 다름). 고친 뒤 표시 사라짐 (h3-price-after.jpg)'),
  ('H3', 'agent', 1, '소목장 클래스 카드 3장',
   '대구시 무형문화재 소목장 엄태조 장인과 함께하는 원데이 클래스',
   '국가무형유산 소목장 엄태조 보유자(대구)와 함께하는 원데이 클래스',
   'holder_status', false, 'measurements/h3/h3-somokjang-card3.jpg', '오민주', '2026-12-13 15:00+09',
   '못 잡음: 보유자 말씀 인용으로만 보고 ''보유자 확인 필요''로 표시. 지정 상태(2015.09.16 대구 해제)는 대조 값에 없음 → 다음 개선: 종목 지정 상태를 대조에 추가')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- 팀 경험값 (estimate) · 2026-12-13 PM 오민주가 알려 준 평소 걸리는 시간. 타이머 실측 아님.
--   범위는 note에, duration_sec 에는 범위의 중간값을 넣는다.
--   H1 손으로: ① 글 40분 · ② 디자인 90~120분 · ③ 검토 30분 → 합계 160~190분 (중간 175분 = 10500초)
--   H2 AI 사용: ① 글 3~4분 · ② 디자인 1~2분 · ③ 검토 1분 이하 → 합계 약 4~7분 (중간 약 6분 = 360초)
--     (사람이 입력하고 AI 결과를 받아 다듬는 시간까지 포함. 생성 자체는 실측 17.8~24.0초)
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note) values
  ('H1', 'estimate', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 10500, 1800, '오민주 (팀 경험값)', '2026-12-13 18:00+09',
   '추정 · ① 글 40분 · ② 디자인 90~120분 · ③ 검토 30분 · 합계 160~190분 (중간값 175분)'),
  ('H2', 'estimate', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 360, 60, '오민주 (팀 경험값)', '2026-12-13 18:00+09',
   '추정 · AI 사용 · ① 글 3~4분 · ② 디자인 1~2분 · ③ 검토 1분 이하 · 합계 약 4~7분 (중간값 약 6분)')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- =====================================================
-- H1 · 손으로
--   (1) 참고값: 외부 설문 (우리 측정 아님). 실측이 들어와도 지우지 않고 같이 둔다.
--   (2) 실측: 자료조사/H파트/H1_랩타이머.html 을 열고 재면 아래 (2) 줄을 화면이 만들어 준다 → 주석 자리에 붙여 넣고 다시 실행.
--       결과물은 H2와 같은 양: 소개 페이지 + 카드뉴스 8장 + 본문·해시태그
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note, source_url) values
  ('H1', 'reference', 1, '마케팅 콘텐츠 1건 (글·SNS·메일 등 전체)', 3600, null, 'coSchedule 설문 (MarketingProfs 2017 보도)', '2017-06-01 00:00+00',
   '참고값 · 마케터 1,597명(83개국) 대부분이 콘텐츠 1건에 평균 1~6시간이라고 답함 → 하한 1시간(3600초)만 넣음. 카드뉴스만 잰 값 아님 · 2026-12-13 원문 확인',
   'https://www.marketingprofs.com/charts/2017/33002/how-long-does-it-take-to-create-a-piece-of-content')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- (2) 실측 (랩 타이머가 만든 줄을 여기에)
-- insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note) values
--   ('H1', 'manual', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', ___, ___, '___', now(), 'AI 도구 없이 · ① 글 ___초 · ② 디자인 ___초 · ③ 검토 ___초')
-- on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- (3) H2 매니저 확인·수정 시간: 랩 타이머 아래쪽이 만든 update 줄을 여기에 (회차마다 1줄)

commit;
