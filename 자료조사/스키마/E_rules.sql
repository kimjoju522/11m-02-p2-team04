-- 공명 · E_rules.sql · 규정·안내 문구 (자료조사 E1~E5)
-- 2026-12-12 · 근거: 자료조사/E파트/E1~E5 (법령 원문 · 국립전파연구원 민원 답변)
-- 아직 실행하지 않았다.
--
-- 실행 전에:
--   1) baseline + migrations 20261210120000_staff_and_shop.sql 이 적용돼 있어야 한다.
--   2) G_ulimi.sql 이 이 표(policies)를 참조하니 G보다 먼저 돌린다.
--
-- 새 표 policies 를 만든다 (팀 DB에 없는 표). 손님 화면에 나가는 문구라 누구나 읽고, 고치기는 SQL로만 한다.
-- check_status 는 팀 ref_benchmarks 와 같은 두 값('원문 확인','미검증')을 쓴다.
-- 여러 번 돌려도 결과가 같다.

begin;

create table if not exists public.policies (
  id            text primary key,            -- privacy_application, privacy_order, refund_goods, refund_custom, refund_class, liquor, kc_salbit, radio_dung
  title         text not null,
  screen_text   text not null,               -- 화면에 나오는 문구
  conclusion    text,                        -- 1줄 결론
  legal_basis   text,                        -- 근거 조항
  source_url    text,
  checked_at    date,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  applies_to    text[] not null default '{}', -- 쓰이는 표: applications · orders · products
  updated_at    timestamptz not null default now()
);

alter table public.policies enable row level security;
grant select on public.policies to anon, authenticated;
drop policy if exists "규정 문구는 누구나 본다" on public.policies;
create policy "규정 문구는 누구나 본다" on public.policies for select to anon, authenticated using (true);

-- =====================================================
-- E1 · 개인정보 동의 문구 (신청 3개월·울림이 90일은 D-12로 확정)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('privacy_application', '개인정보 수집·이용 동의 (클래스 신청)', '[필수] 1. 클래스 신청 확인과 안내 문자를 위해 이름과 연락처를 모아요. 2. 체험이 끝나고 3개월 뒤 지워요. 3. 동의하지 않을 수 있어요. 다만 동의하지 않으면 신청할 수 없어요.', '신청 정보는 체험일 뒤 3개월 보관 후 파기 (공명이 정한 기간)', '개인정보 보호법 제15조 제2항, 제21조, 제22조', 'https://www.law.go.kr/법령/개인정보보호법/제15조', date '2026-12-12', '원문 확인', array['applications']),
('privacy_order', '개인정보 수집·이용 동의 (굿즈 주문)', '[필수] 1. 주문 확인과 배송을 위해 이름·연락처·주소를 모아요. 2. 주문 기록은 전자상거래법에 따라 5년 보관해요. 3. 동의하지 않을 수 있어요. 다만 동의하지 않으면 주문할 수 없어요.', '주문 기록 5년 보관 (계약·결제·공급 기록)', '개인정보 보호법 제15조 제2항 · 전자상거래법 시행령 제6조 제1항 제2·3호', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률시행령/제6조', date '2026-12-12', '원문 확인', array['orders'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E2 · 청약철회·환불 (클래스 규칙 D-13 확정)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('refund_goods', '굿즈 교환·환불', '받은 날부터 7일 안에 교환·환불할 수 있어요. 단순 변심이면 반품 배송비는 내가 내요. 받은 물건이 설명과 다르면 3개월 안에(안 날부터 30일) 무를 수 있고, 배송비는 공명이 내요.', '받은 날부터 7일 · 하자 3개월/30일 · 환불 3영업일', '전자상거래법 제17조 제1·3항, 제18조 제2·9·10항', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률/제17조', date '2026-12-12', '원문 확인', array['products','orders']),
('refund_custom', '주문 제작 굿즈 환불 제한', '이 상품은 주문을 받고 하나씩 만들어서, 만들기 시작한 뒤에는 단순 변심으로 무를 수 없어요. 주문 전에 동의를 받아요.', '개별 제작 + 사전 별도 고지 + 서면 동의를 모두 갖출 때만 제한 · 지금 공명 굿즈는 해당 없음', '전자상거래법 시행령 제21조', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률시행령/제21조', date '2026-12-12', '원문 확인', array['products']),
('refund_class', '클래스 취소·환불', '체험 시작 전이면 언제든 전액 환불해요. 체험이 시작된 뒤에는 환불되지 않아요.', '원데이 클래스 전용 분쟁해결기준은 없음 · 법상 7일 안·시작 전 전액 환불 → 단순 규칙으로 통일 (D-13 확정)', '전자상거래법 제17조 제1항·제2항 제5호', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률/제17조', date '2026-12-12', '원문 확인', array['applications'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E3 · 전통주 온라인 판매 → 금지 아님. 승인받은 제조자가 판매, 공명은 판매 화면(중개)만 (12/13 고침, D-17)
--      중개하면 성인 확인(adult_verifications)과 분기 주문서 제출이 필요함
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('liquor', '전통주 판매', '하향주 선물세트는 승인받은 전통주 제조자가 판매하고, 공명은 판매 화면만 제공해요. 성인 인증을 받은 분만 주문할 수 있어요.', '온라인 판매 금지 아님. 관할 세무서장 승인을 받은 주류제조자(무형유산 보유자·식품명인·시도지사 추천 농업경영체 등)만 판매자 (고시 제3조 ①항). 공명은 통신판매 수단만 제공하고 자기 책임 판매 금지 (제5조 ②항 1호). 주문서 작성·분기 홈택스 제출 (제5조 ②항 3호), 성인 인증 뒤 접속 (제5조 ②항 4호). 승인받지 않은 자는 판매 정보·장바구니 표시 금지 (제6조). 하향주는 2027년 재개 예고 상태라 지금은 승인받은 판매자가 없어 [기획 예시]. 재개 뒤 보유자 쪽이 세무서장 승인을 받으면 제3조 ①항 1호 판매자가 될 수 있음', '주류의 통신판매에 관한 명령위임 고시(국세청고시 제2024-41호) 제3·5·6조, 전통주산업법 제2조 제2호', 'https://www.law.go.kr/행정규칙/주류의통신판매에관한명령위임고시', date '2026-12-13', '원문 확인', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E4 · '살빛' KC → 전기안전·전자파 모두 대상 아님 (USB 5V 단순 조명)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('kc_salbit', '살빛 KC 인증', '전기안전·전자파 인증 대상이 아니에요 (USB 5V 전원, 켜기·끄기·밝기 조절만 있는 조명). 어댑터는 들어 있지 않아요. KC 인증 어댑터를 써 주세요.', '직류 42V 이하라 전기안전 대상 제외 · USB 단순 조명은 전자파 적합성평가 제외 · 충전지·어댑터·무선 기능이 붙으면 그 부분은 별도 KC', '전기용품 및 생활용품 안전관리 운용요령(국가기술표준원고시 제2026-416호) 저전압 제외 조항, 같은 법 시행규칙 별표 4, 전파법 제58조의2·방송통신기자재등의 적합성평가에 관한 고시 별표 1 11.라.8)', 'https://www.rra.go.kr/ko/license/qnaList_view.do?req_seq=407&cpage=9&nb_type=0&searchCon=&searchTxt=&sortOrder=', date '2026-12-12', '원문 확인', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E5 · '둥' 블루투스 스피커 → 전파 인증(적합성평가) 대상
--      인증번호는 공급처가 정해지면 채움 (시연용 가상 값)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('radio_dung', '둥 전파 인증', '전파 인증을 받은 제품이에요 (인증번호 R-R-○○○).', '인증번호는 공급처가 정해지면 채움 (지금은 자리값) · 블루투스 송신 제품은 적합성평가 대상 → 인증받은 완제품을 공급받아 인증번호 표시. 인증 모듈만으로 완제품 면제되는지는 원문 없음 · 충전지는 전기용품 안전확인 대상', '전파법 제58조의2, 방송통신기자재등의 적합성평가에 관한 고시 별표 1의 5', 'https://www.rra.go.kr/ko/license/qnaList_view.do?req_seq=2&cpage=32&nb_type=0&searchCon=&searchTxt=&sortOrder=', date '2026-12-12', '미검증', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

commit;
