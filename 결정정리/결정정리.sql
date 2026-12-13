-- 공명 · 결정정리.sql · 결정 기록과 굿즈 확정값을 Supabase에 넣는다
-- 2026-12-13 · PM · 근거: 결정정리/결정정리.md, 00_결정기록.md (D-01 ~ D-22) · 12/13 HYUNHEE 검증결과 반영
-- 실행: Supabase SQL Editor. 실행 순서는 HYUNHEE B_class.sql → C_goods.sql → 자료조사/스키마/S_demo.sql → 이 파일.
-- 여러 번 돌려도 결과가 같다 (if not exists · on conflict · update).
-- 가격·수량·날짜는 모두 시연용 가상 값이다. 손님 화면에 보이는 칸에는 '시연용' 문구를 넣지 않고 이 주석에만 적는다 (D-06).
--
-- 이 파일이 하는 일
--   1. decisions 표: 결정 기록(00_결정기록.md)을 DB에서도 볼 수 있게 만든다. 직원만 읽는다.
--   2. 굿즈 7개 확정값: 가격·정가·한정 수량, 하향주 세트 이름 '향 HYANG' (D-16·D-17·D-20)
--   3. 하향주 상태 문구·전통주 정책·울림이 답 (D-19)
-- 이 파일이 못 하는 일 (코드라서 김승희가 고침, 결정정리.md 5장 3번)
--   · 굿즈샵 소개 문구 '아직은 기획 예시라 팔지 않아요.' 삭제 (app/user/app.js)
--   · data.js · detail.js · quiz-data.js 에 직접 적힌 하향주 이름·문구, 새김·둥 옛 가격

-- =====================================================
-- 0. 실행 전 확인 (이것만 먼저 돌려서 지금 값을 본다)
-- =====================================================
-- select id, title, status, is_sample, price, list_price, stock_limit, stock from public.products order by id;
-- select id, status_note, is_sellable from public.heritage_items where id = 'hahyangju';

begin;

-- =====================================================
-- 1-a. 하향주 상품 가격 제약 (12/13 검증 반영, D-22)
--      김승희 migrations 20261210120000_staff_and_shop.sql 의 no_liquor_sale
--      (item_id <> 'hahyangju' or price is null) 때문에 향 HYANG 100,000원이 막혀 이 파일 전체가 실패했다.
--      지우지 않고 "[기획 예시](is_sample)일 때만 가격 허용"으로 바꾼다. is_sample 이면 fill_order()가 주문을 막는다.
--      ⚠️ 김승희 브랜치에도 같은 마이그레이션을 남겨야 DB를 새로 만들 때 다시 막히지 않는다.
--      먼저 확인: select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.products'::regclass;
-- =====================================================
alter table public.products drop constraint if exists no_liquor_sale;
alter table public.products add constraint no_liquor_sale
  check (item_id <> 'hahyangju' or price is null or is_sample);

-- =====================================================
-- 1. 결정 기록 표 (decisions)
-- =====================================================
create table if not exists public.decisions (
  id             text primary key,                 -- D-01 ...
  decided_on     date not null,                    -- 처음 올린 날
  topic          text not null,                    -- 결정할 것
  recommendation text,                             -- 추천안
  status         text not null check (status in ('대기', '승인', '보류', '삭제')),
  status_note    text,                             -- 상태 칸 원문 (예: '승인 (12/13)', '추천안과 다르게 정함')
  decision       text,                             -- 결정 내용
  updated_at     timestamptz not null default now()
);
comment on table public.decisions is '공명 팀 결정 기록. 원본은 깃 00_결정기록.md, 넘김 정리는 결정정리/결정정리.md';

alter table public.decisions enable row level security;
grant select on public.decisions to authenticated;
drop policy if exists staff_read on public.decisions;
create policy staff_read on public.decisions for select to authenticated using (public.my_role() is not null);

insert into public.decisions (id, decided_on, topic, recommendation, status, status_note, decision) values
  ('D-01', date '2026-12-12', '문제 정의의 ''누가''와 한 문장', '연합회 매니저 한 명 (2030은 결과를 받는 쪽)', '대기', '대기', null),
  ('D-02', date '2026-12-12', '시연 종목', '조각장', '승인', '승인 (12/13, D-15)', '조각장 ''나만의 은반지 만들기''로 시연 (D-15)'),
  ('D-03', date '2026-12-12', '시연 굿즈와 가격', '''새김'' + 가격 하나 (또는 ''살빛'' 79,000원)', '승인', '승인 (12/13)', '창호장 ''살빛'' 팔각 창살 벽 무드등(`window-lamp`). 79,000원(정가 89,000원), 재고 30개(→ 12/13 D-17로 **한정 수량 없음**으로 바뀜), **배송비 3,000원, 제작 7일**(12/13 PM 확정, 비교 상품은 5만 원 넘으면 대부분 무료였음). 모두 시연용 가상 값(재고는 근거 없는 팀 값). ''새김''은 몸체 제작처 확인 전이라 시연에서 뺌. 근거: 자료조사/시연용_가정자료.md 2장, HYUNHEE 조사결과_C'),
  ('D-04', date '2026-12-12', '하향주', '판매하지 않고 소개만', '승인', '추천안과 다르게 정함 (12/13)', '굿즈샵에 술 포함 선물세트를 100,000원, 1차 30개 한정 [기획 예시]로 판매 (D-17·D-19). 술 빚기 클래스는 열지 않음'),
  ('D-05', date '2026-12-12', '영상에 인스타 실제 게시 (카드뉴스 그림은 D-21로 뗌)', '둘 다 빼고 말로 설명', '승인', '승인 (12/13, 인스타만)', '**인스타는 실제 게시로 넣음** (추천안과 다름). 팀이 새로 만든 비공개 테스트 계정에만 올림(연합회·개인 계정 쓰지 않음). 녹화 전에 Meta 테스터 등록과 시험 게시 1번, 실패하면 그 장면은 말로 설명. 카드뉴스를 그림으로 바꿀지는 아직 정하지 않음'),
  ('D-06', date '2026-12-12', '가격·날짜 표시', '"시연용 가상 값" 표시', '승인', '승인 (12/13)', '실제 판매가 아니라 **시연용**으로 보여 줌. 가상 값은 SQL 주석·장표에 "시연용 가상 값"(손님 화면에 보이는 note 칸에는 쓰지 않음, HYUNHEE 조사결과_B v8과 같음), 굿즈 제작자 표기는 [기획 예시]. 장인은 국가유산청 원문에 공개된 이름만 쓰고(12/13 PM 확정), 얼굴 사진·"보유자 × 공명" 협업 표기는 뺌. 굿즈 ''만든 사람'' 칸처럼 참여로 읽히는 곳에는 이름을 붙이지 않음. 정리: 자료조사/시연용_가정자료.md 영상에서 "결제는 연결 전"이라고 말함'),
  ('D-07', date '2026-12-12', '발표용 에이전트 구성', '지휘(①) / 만들기(②③⑥) / 검사(④⑤) + 도움(⑦) (번호는 DB 정리표 12/12 기준)', '대기', '대기', null),
  ('D-08', date '2026-12-12', '조각장 화면 사진 기준', '공공누리 제1유형만 사용', '승인', '승인', '제1유형 5장으로 대표 1 + 과정 4단계(밑그림 준비·조이·상감·표면 다듬기) 구성. 제4유형 16장은 쓰지 않음. 근거: 자료조사/D파트/D1'),
  ('D-09', date '2026-12-12', '대구 종목 대표 사진이 제4유형뿐일 때', '다른 지역·국가 무형유산의 제1유형 사진을 쓰고 캡션에 출처 종목을 밝힘', '승인', '승인', '대고장=국가 악기장 1623217, 모필장=e뮤지엄 천안박물관 붓(기증 937), 창호장=경기 소목장(창호) 5055275, 하향주=국가 문배주 1623324(D7 뒤 적용). 근거: 자료조사/D파트/D3'),
  ('D-10', date '2026-12-12', '~~하향주 화면 상태 문구 · 판매하지 않고 소개만~~', null, '삭제', '**삭제 (12/13 PM)**', '12/13 PM 지시로 없앰. 번호는 다른 문서가 가리키고 있어 남겨 둠. 하향주 굿즈 판매는 D-17, 화면 문구는 D-19를 봄'),
  ('D-11', date '2026-12-12', '과정 사진이 없는 단계 · 연장 사진', '제1유형 사진이 없는 단계(창호 3, 하향주 1, 모필 1·2·3)는 사진 없이 글+아이콘으로 두고, 연장 유물 사진(탕개톱·대패)은 캡션에 "이 단계에서 쓰는 연장"이라고 밝히고 씀', '승인', '승인', '장인 공개 동의 뒤 직접 촬영 사진으로 교체. 근거: 자료조사/D파트/D4'),
  ('D-12', date '2026-12-12', '개인정보 보관 기간 (법에 기간이 없는 것)', '클래스 신청 정보는 체험일 뒤 3개월, 울림이 대화는 90일 보관 후 파기. 주문 기록은 전자상거래법대로 5년', '승인', '승인', '성인 확인은 생년월일 대신 성인 여부·확인 시각만 저장. 근거: 자료조사/E파트/E1'),
  ('D-13', date '2026-12-12', '클래스 취소·환불 규칙', '"체험 시작 전이면 언제든 전액 환불, 시작 뒤에는 환불 없음"', '승인', '승인', '원데이 클래스 전용 분쟁해결기준이 없고, 전자상거래법상 예약 7일 안·시작 전은 전액 환불이라 단계별 수수료를 두지 않음. 근거: 자료조사/E파트/E2'),
  ('D-14', date '2026-12-12', '조각장 문양 개수', '수복문(壽 글자와 박쥐) 1개로 시작', '승인', '승인', '십장생은 쓰지 않음 → 문양 표를 따로 만들지 않고 heritage_items 문양 칸 1개 그대로. 근거: 자료조사/D파트/D2'),
  ('D-15', date '2026-12-13', '시연 클래스 값과 영상 2장면 게시 방식', '2장면에서 새로 만들어 게시', '승인', '승인 (12/13)', '클래스는 교육관이 2026-04-25에 실제로 연 ''조각장(은반지 만들기)'' 체험을 틀로 씀(장소·만 13세 이상·정원 6명은 원문). 가격 50,000원·120분·2027-01-17 14:00은 일반 은반지 공방 비교값과 팀 판단으로 정한 **시연용 가상 값**. 2장면에서 질문지 → AI 생성 → 게시로 새로 만들고, 미리 넣은 `c-jogak`은 초안으로 내려 카드가 두 장 뜨지 않게 함. 근거: 자료조사/D파트/D8, HYUNHEE 조사결과_B B1'),
  ('D-16', date '2026-12-13', '굿즈 7개 가격', '상세페이지 확정값 유지, 새김 220,000원', '승인', '승인 (12/13)', '살빛 79,000(정가 89,000) · 새김 220,000(각인 +10,000) · **둥 69,000(정가 없음, 추천 99,000에서 내림)** · 하향주 세트 판매 안 함(→ D-10 삭제, D-17로 판매) · 짜임 소반 38,000(정가 42,000) · (하향주·짜임은 D-17로 바뀜) · 연 책갈피 17,500(정가 20,000, 포장 +1,000) · 한 올 장원키링 24,400(정가 26,000, SET 27,000). 모두 시연용 가상 값. 정리: 자료조사/시연용_가정자료.md 2-1'),
  ('D-17', date '2026-12-13', '한정판 상품과 수량', null, '승인', '승인 (12/13)', '**새김·짜임·하향주 세트 3개는 1차 30개 한정판**(stock_limit·stock = 30). 가격: 새김 220,000원(유지) · **짜임 85,000원**(38,000원에서 바꿈, 정가 없음) · **하향주 연꽃 선물세트(술 + 연꽃 잔 2개) 100,000원**(정가 없음). 나머지 4개(살빛·둥·연·한 올)는 한정 수량 없음(stock = null). 하향주 세트는 [기획 예시]로 보여 주고 장표에 "승인받은 전통주 제조자가 판매, 공명은 판매 화면만"이라고 밝힘, 성인 인증 필요 (E3 12/13 재확인, D-19). 정리: 자료조사/시연용_가정자료.md 2-1 12/13 검증 반영: 향 HYANG 안내는 "[기획 예시] · 하향주 2027년 재개 뒤 판매 예정" (상세 ''알아 두세요''에도).'),
  ('D-18', date '2026-12-13', 'main 합치기', null, '승인', '승인 (12/13)', '오늘(12/13) 자료가 모두 올라가면 **김승희가 main에 합침**. 팀 규칙대로 pr-* 브랜치 → PR → Merge'),
  ('D-19', date '2026-12-13', '하향주 화면 문구와 전통주 판매', null, '승인', '승인 (12/13)', '**D-10 삭제.** 종목 상태 문구는 새로 정하고(아래) "지금은 맛볼 수 없어요"·"이야기와 빚는 법만 소개해요"를 지움. **12/13 검증(HYUNHEE) 반영:** 보유자 박환희는 지금도 대구시 무형유산 하향주 보유자다(대구시 목록 2026.8.24, 국가유산청 해제 N, 반납은 의사 표명만 보도). 2020년 봄 생산 중단, 2022년 옛 양조장 매각 뒤 하향주가영농조합법인(경북 고령)으로 법인을 옮기고 제조 시설을 새로 마련했으며, 새 홈페이지에서 2027년 재개를 예고했다. 상태 문구는 "하향주는 2020년 봄 생산을 멈췄고, 2022년 옛 양조장을 팔았어요. 박환희 보유자는 지금도 하향주 보유자로, 법인과 제조 시설을 새로 마련하고 2027년 재개를 예고했어요."로 바꿈(양조장은 자료마다 달이 달라 ''2022년''만). **전통주 온라인 판매는 금지 아님**(고시 제2024-41호 12/13 재확인): 세무서장 승인을 받은 전통주 제조자가 판매자, 공명은 판매 화면만 제공(제5조 ②항 1호, 성인 인증 뒤 접속·분기 주문서 제출은 같은 항 3·4호). 하향주는 2027년 재개 예고 상태라 지금은 승인받은 판매자가 없어 [기획 예시]. 재개 뒤 보유자 쪽이 승인받으면 제3조 ①항 1호 판매자 후보. 근거: 자료조사/E파트/E3, D파트/D7'),
  ('D-20', date '2026-12-13', '굿즈샵 화면 맞추기', null, '승인', '승인 (12/13)', '하향주 굿즈 이름을 **''향 HYANG''** 으로 바꿈(옛 이름 ''하향주 연꽃 선물세트''). 굿즈샵 소개 문구에서 **"아직은 기획 예시라 팔지 않아요." 삭제**. 짜임 85,000원·향 100,000원을 화면에 반영. DB는 결정정리/결정정리.sql, 코드는 김승희 (결정정리.md 5장)'),
  ('D-21', date '2026-12-13', '카드뉴스를 그림으로 할지, 글 상자로 둘지 (D-05에서 뗌)', null, '대기', '대기', '근거로 정할 것이 없어 팀 결정만 남음'),
  ('D-22', date '2026-12-13', '결정정리 검증(HYUNHEE `결정정리_검증결과.md`) 반영', '검증 문서 추천안', '승인', '승인 (12/13)', '① 하향주 상품은 `is_sample`일 때만 가격 허용(`no_liquor_sale` 제약을 지우지 않고 바꿈, 김승희 마이그레이션도 필요) ② 조각장 "계승자 없음" → "대구에는 전승교육사가 없어 보유자가 진행" ③ 정원 6명 출처 → "원문(2025.6 조각장 3회 과정 포스터, 2026.4 회차는 숫자 없음)" ④ 클래스 가격 근거 → "은반지 공방 3곳 45,000·50,000·60,000원의 가운데"로 통일 ⑤ 둥·짜임·살빛 ''만든 사람'' 칸에서 보유자 이름 뺌(D-06). 보유자 사진 3장 교체는 김승희 브랜치 작업')
on conflict (id) do update set
  decided_on = excluded.decided_on, topic = excluded.topic, recommendation = excluded.recommendation,
  status = excluded.status, status_note = excluded.status_note, decision = excluded.decision, updated_at = now();

-- =====================================================
-- 2. 굿즈 7개 확정값 (D-16 · D-17 · D-20)
--    한정판(새김·짜임·향): 1차 30개 → stock_limit = 30, stock = 30
--    나머지 4개: 한정 없음 → stock_limit = null, stock = null (재고를 세지 않음)
--    ⚠️ stock 을 30으로 되돌리므로, 시험 주문으로 줄어든 재고도 30으로 돌아간다.
--    상태(status)·시안(is_sample)은 바꾸지 않는다 (둥은 draft 그대로). 화면은 is_sample 이면 '예정가 N원'으로 보여 준다.
-- =====================================================
update public.products as p set
  price       = v.price,
  list_price  = v.list_price,
  stock_limit = v.qty,
  stock       = v.qty,
  updated_at  = now()
from (values
  ('cardcase',       220000::int, null::int, 30::int),   -- 새김 SAEGIM
  ('soban-tray',      85000,      null,      30),        -- 짜임 JJAIM (38,000 → 85,000)
  ('hahyang-set',    100000,      null,      30),        -- 향 HYANG (가격 없음 → 100,000)
  ('window-lamp',     79000,     89000,      null),      -- 살빛 SALBIT
  ('drum-speaker',    69000,      null,      null),      -- 둥 DOONG (비공개)
  ('lotus-bookmark',  17500,     20000,      null),      -- 연 YEON
  ('brush-keyring',   24400,     26000,      null)       -- 한 올 HANOL
) as v(id, price, list_price, qty)
where p.id = v.id;

-- 하향주 세트 이름 (D-20). 되돌리려면 title = '하향주 연꽃 선물세트'
update public.products set
  title      = '향 HYANG',
  updated_at = now()
where id = 'hahyang-set';

-- =====================================================
-- 3. 하향주 상태 문구 · 전통주 정책 · 울림이 답 (D-19)
--    kimseunghee migrations(20261212210500 · 20261213030500)가 넣은 옛 문구를 고친다.
-- =====================================================
update public.heritage_items set
  status_note = '하향주는 2020년 봄 생산을 멈췄고, 2022년 옛 양조장을 팔았어요. 박환희 보유자는 지금도 하향주 보유자로, 법인과 제조 시설을 새로 마련하고 2027년 재개를 예고했어요.',
  is_sellable = true
where id = 'hahyangju';

update public.policies set
  screen_text = '하향주 선물세트는 승인받은 전통주 제조자가 판매하고, 공명은 판매 화면만 제공해요. 성인 인증을 받은 분만 주문할 수 있어요.',
  conclusion  = '온라인 판매 금지 아님. 관할 세무서장 승인을 받은 주류제조자(무형유산 보유자·식품명인·시도지사 추천 농업경영체 등)만 판매자 (고시 제3조 ①항). 공명은 통신판매 수단만 제공하고 자기 책임 판매 금지 (제5조 ②항 1호). 주문서 작성·분기 홈택스 제출 (제5조 ②항 3호), 성인 인증 뒤 접속 (제5조 ②항 4호). 승인받지 않은 자는 판매 정보·장바구니 표시 금지 (제6조). 하향주는 2027년 재개 예고 상태라 지금은 승인받은 판매자가 없어 [기획 예시]. 재개 뒤 보유자 쪽이 세무서장 승인을 받으면 제3조 ①항 1호 판매자가 될 수 있음',
  checked_at  = date '2026-12-13'
where id = 'liquor';

update public.ulimi_guides set
  answer = '공명이 직접 파는 건 아니에요. 전통주는 세무서장 승인을 받은 제조자만 온라인으로 팔 수 있고, 공명은 판매 화면만 제공해요. 하향주는 2027년 재개를 예고한 상태라, 선물세트 향(HYANG)은 지금 [기획 예시]예요.'
where kind = 'faq' and sort_order = 8;

-- =====================================================
-- 3-b. 향 HYANG 안내 · '만든 사람' 칸 보유자 이름 빼기 (12/13 검증 반영, D-06·D-22)
--      상세 '알아 두세요'는 products.notice 를 그대로 보여 준다 (shop.js 334줄).
--      사진 출처(maker_photo_credit)는 사진 3장을 바꾼 뒤에 바꾼다 (김승희 브랜치, 결정정리.md 5장 3번).
-- =====================================================
update public.products set
  notice     = array_append(notice, '하향주는 2027년 재개를 예고했어요. 재개 뒤 승인받은 제조자가 판매할 예정이에요.'),
  updated_at = now()
where id = 'hahyang-set'
  and not ('하향주는 2027년 재개를 예고했어요. 재개 뒤 승인받은 제조자가 판매할 예정이에요.' = any(coalesce(notice, '{}')));

update public.products set maker = '기획·디자인: 공명 · 제작(스피커·배터리·전원부): 협력 공장', updated_at = now() where id = 'drum-speaker';
update public.products set maker = '제작: 협력 공장 · 기획: 공명', updated_at = now() where id = 'window-lamp';
update public.products set maker = '제작: 제작처 정하는 중 · 기획: 공명', updated_at = now() where id = 'soban-tray';

commit;

-- =====================================================
-- 4. 실행 뒤 확인 (결정정리.md 2장 표와 같아야 한다)
-- =====================================================
select id, status, count(*) over (partition by status) as n from public.decisions order by id;
select id, title, status, is_sample, price, list_price, stock_limit, stock
  from public.products
 where id in ('cardcase','soban-tray','hahyang-set','window-lamp','drum-speaker','lotus-bookmark','brush-keyring')
 order by id;
select id, status_note, is_sellable from public.heritage_items where id = 'hahyangju';
select id, left(screen_text, 40) from public.policies where id = 'liquor';
select id, maker from public.products where maker ~ '보유자';   -- 0줄이어야 한다 (사진 교체 뒤에는 maker_photo_credit ~ '제4유형' 도 0줄)
