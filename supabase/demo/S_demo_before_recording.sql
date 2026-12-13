-- 민주 자료조사/스키마/S_demo.sql (12/13 15:13) 그대로. 자동으로 돌지 않는다 (migrations 밖). 녹화 직전에 SQL Editor에서 한 번 돌린다.
-- 돌리면 사용자 웹에 보이는 클래스가 0개가 된다 (D-15: 영상 2장면에서 매니저 웹으로 새로 게시). 되돌리기는 맨 아래.
-- 공명 · S_demo.sql · 시연 영상(12/13) 녹화 전 DB 정리
-- 2026-12-12 (12/13 수정) · 근거: 자료조사/시연용_가정자료.md, 현황및해야하는일정리/공명_시연가정값_시나리오_1212.md 의 1-3·1-4
-- 아직 실행하지 않았다. 저장소의 표 정의(kimseunghee 브랜치 supabase/)를 보고 만들었다.
--
-- 실행 순서 (모두 SQL Editor):
--   1) 최종조사_1212/sql/B_class.sql (HYUNHEE)  → c-jogak 시연 클래스 값 + 비교값 b-101~b-109
--   2) 최종조사_1212/sql/C_goods.sql (HYUNHEE)  → 살빛·새김 값 + 비교값 b-201~b-207
--   3) 이 파일                                   → 옛 시연 데이터 정리
--   B_class.sql은 c-jogak과 비교값 b-101~109, C_goods.sql은 굿즈 비교값 b-201~207만 넣는다.
--   살빛·새김 상품 값은 김승희 브랜치 마이그레이션이 이미 넣었고, 가격·수량은 결정정리/결정정리.sql이 넣는다.
--
-- 지우지 않는다 (작업지시서 규칙 5 "시연 데이터는 지우지 않습니다").
-- 대신 사용자 웹에서 안 보이게 status 를 'draft' 로 내리고, note 앞에 [옛 시연용·가상 값]과 원래 상태를 적는다.
-- 되돌리려면 맨 아래 '되돌리기'를 본다. 여러 번 돌려도 결과가 같다.
--
-- 이 파일이 하지 않는 것:
--   · quiz_logs 를 만들어 넣지 않는다. 진짜 기록과 구분할 칸이 없어서, 넣으면 통계가 가짜가 된다.
--     → 동료 10명 이상이 사용자 웹에서 테스트를 직접 해서 쌓는다 (시나리오 1-3).
--   · 매니저 홈 '공유 수 41'은 고치지 않는다. 매니저 웹이 '온라인 연결'이면 share_logs 를 직접 세고,
--     41은 연결이 끊겼을 때만 나오는 예시 숫자다 (app/manager/index.html 718줄).
--   · 보유자 이름·번호는 DB에 칸이 없다. 4장면에서 화면에 직접 넣는다.

-- =====================================================
-- 0. 실행 전 확인 (이것만 먼저 돌려서 지금 상태를 본다)
-- =====================================================
-- select id, item_id, title, status, price, left(note, 40) as note
--   from public.classes
--  where id like 'c-%' or id like 'gm-%'
--  order by id;
-- select a.id, a.class_id, a.name, a.status, a.is_demo
--   from public.applications a where a.is_demo order by a.created_at;
-- select id, title, status, is_sample, price, stock, ship_fee, lead_days
--   from public.products where id in ('window-lamp', 'cardcase');

begin;

-- =====================================================
-- 1. 옛 c- 클래스 (c-jogak 빼고): 사용자 웹에서 내린다
-- =====================================================
update public.classes set
  note   = '[옛 시연용·가상 값] 원래 상태: ' || status || ' · 2026-12-12 시연 정리로 초안으로 내림'
           || coalesce(E'\n' || note, ''),
  status = 'draft'
where id like 'c-%'
  and id <> 'c-jogak'
  and coalesce(note, '') not like '[옛 시연용·가상 값]%';

-- c-hahyang (하향주): 위에서 함께 내려간다. 술 빚기 클래스는 열지 않는다 (2020 생산 중단, D7). 굿즈 세트는 D-17.

-- 1-b. c-jogak 도 초안으로 내린다 (결정 D-15, 12/13).
--      2장면에서 매니저 웹으로 같은 클래스를 새로 만들어 게시하므로, 둘 다 보이면 카드가 두 장 뜬다.
--      값은 그대로 두어 2장면 입력과 대조할 원본으로 쓴다.
update public.classes set
  note   = '[D-15 초안] 원래 상태: ' || status || ' · 2장면에서 새로 게시하므로 초안으로 내림'
           || coalesce(E'\n' || note, ''),
  status = 'draft'
where id = 'c-jogak'
  and coalesce(note, '') not like '[D-15 초안]%';

-- =====================================================
-- 2. gm-test-changho: 테스트 흔적. 지우지 않고 표시만 한다
-- =====================================================
update public.classes set
  note   = '[테스트 흔적] 시연에 쓰지 않음' || coalesce(E'\n' || note, ''),
  status = 'draft'
where id = 'gm-test-changho'
  and coalesce(note, '') not like '[테스트 흔적]%';
-- 매니저 웹 목록에서도 빼야 하면 팀이 정한 뒤 아래를 쓴다 (신청이 걸려 있으면 실패한다):
-- delete from public.classes where id = 'gm-test-changho';

-- =====================================================
-- 3. 옛 시연용 신청 (is_demo): 취소로 바꿔 자리를 비운다
--    매니저 웹은 is_demo = false 만 보여 주므로 화면에는 원래 안 나온다.
--    새 시연 신청은 5장면에서 사용자 웹으로 직접 넣는다.
-- =====================================================
update public.applications set
  status  = 'canceled',
  message = left('[옛 시연용] ' || coalesce(message, ''), 500)
where is_demo
  and class_id <> 'c-jogak'
  and coalesce(message, '') not like '[옛 시연용]%';

-- =====================================================
-- 3-b. 살빛 배송비·제작 기간: C_goods.sql 의 0원·3일을 12/13 확정값으로 고친다 (결정 D-03)
--      가격 79,000(정가 89,000)·재고(한정 없음)는 결정정리.sql 이 넣는다.
--      되돌리려면 ship_fee = 0, lead_days = 3.
-- =====================================================
update public.products set
  ship_fee   = 3000,   -- 시연용 가상 값 (12/13 확정)
  lead_days  = 7,      -- 시연용 가상 값 (12/13 확정)
  updated_at = now()
where id = 'window-lamp';

-- =====================================================
-- 3-c · 3-d. 굿즈 7개 가격·한정 수량·이름(향 HYANG), 하향주·전통주 문구
--      → 12/13에 결정정리/결정정리.sql 로 옮겼다. 이 파일 다음에 그 파일을 돌린다.
-- =====================================================

commit;

-- =====================================================
-- 4. 실행 뒤 확인
-- =====================================================
-- 사용자 웹에 보이는 클래스: 녹화 전에는 0개 (D-15: 2~4장면에서 매니저 웹으로 새로 게시)
select id, title, status from public.classes where status in ('published', 'closed') order by id;
-- 시연 클래스 값이 시나리오 1-1 표와 같은지
select id, title, starts_at, place, price, duration_min, capacity, min_people, level, target,
       jsonb_array_length(steps) as steps, cardinality(tools) as tools, cardinality(materials) as materials
  from public.classes where id = 'c-jogak';
-- 시연 굿즈 값이 자료조사/시연용_가정자료.md 2장과 같은지: 79000 / 89000 / stock null / 3000 / 7
-- (is_sample = true 이면 8장면 '올리기'에서 판매로 바꾼다)
select id, status, is_sample, price, list_price, stock, ship_fee, lead_days
  from public.products where id = 'window-lamp';
-- 굿즈 7개 가격·수량은 결정정리/결정정리.sql 맨 아래 확인 조회에서 본다.
-- 테스트 기록 수 (10 이상이어야 7장면 통계가 비어 보이지 않음)
select count(*) as quiz_logs from public.quiz_logs;
select count(*) as shares from public.share_logs where kind = 'share';

-- =====================================================
-- 되돌리기 (필요할 때만)
-- =====================================================
-- update public.classes
--    set status = split_part(split_part(note, '원래 상태: ', 2), ' ', 1),
--        note   = nullif(substr(note, position(E'\n' in note) + 1), note)
--  where note like '[옛 시연용·가상 값] 원래 상태: %';
-- update public.classes
--    set status = split_part(split_part(note, '원래 상태: ', 2), ' ', 1),
--        note   = nullif(substr(note, position(E'\n' in note) + 1), note)
--  where id = 'c-jogak' and note like '[D-15 초안] 원래 상태: %';
