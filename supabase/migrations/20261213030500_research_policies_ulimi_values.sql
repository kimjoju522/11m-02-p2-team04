-- 현희(add-research-data) 통합본 gongmyeong_all.sql 의 E·G 값을 옮김 (2026-12-13).
-- 표는 이미 있음 (20261212210600_policies, 20261212210700_ulimi_guides) → 여기서는 값만 넣는다.
-- policies: 사용자 웹 손님 화면 문구 (개인정보·환불·전통주·KC·전파). 누구나 읽기 정책은 이미 있음.
-- ulimi_guides: 매니저 웹 울림이 답변 기준 (헷갈리는 질문 10 · 답하면 안 되는 것 5). 직원만 읽기.
-- 뺀 것: 표 만들기(이미 있음), 중복 읽기 정책, begin/commit, 덮어쓴 뒤 되돌리는 보관 블록, 확인용 select.
-- 여러 번 돌려도 결과가 같다 (on conflict · if not exists).

-- ── E · 규정·안내 문구 ──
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
-- E3 · 전통주 온라인 판매 → 공명은 판매 불가, 이야기·빚는 곳만 소개
--      성인 확인 표(adult_verifications)는 만들지 않음
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('liquor', '전통주 판매', '공명에서는 술을 팔지 않아요. 술의 이야기와 빚는 법, 빚는 곳만 소개해요.', '공명은 주류 제조자가 아니라 통신판매 불가 (고시 제3조). 장바구니·가격·배송·주문 전화 표시 금지 (제6조). 중개는 성인 인증 시스템·분기 신고가 필요해 MVP 제외', '주류의 통신판매에 관한 명령위임 고시(국세청고시 제2024-41호) 제3·4·5·6조, 전통주산업법 제2조 제2호', 'https://www.law.go.kr/행정규칙/주류의통신판매에관한명령위임고시', date '2026-12-12', '원문 확인', array['products'])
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
('radio_dung', '둥 전파 인증', '전파 인증을 받은 제품이에요 (인증번호 R-R-○○○).', '인증번호는 공급처가 정해지면 채움 (지금은 자리값) · 블루투스 송신 제품은 적합성평가 대상 → 인증받은 완제품을 공급받아 인증번호 표시. 인증 모듈만으로 완제품 면제되는지는 원문 없음 · 충전지는 전기용품 안전확인 대상', '전파법 제58조의2, 방송통신기자재등의 적합성평가에 관한 고시 별표 1의 5', 'https://www.rra.go.kr/ko/license/qnaList_view.do?req_seq=2&cpage=32&nb_type=0&searchCon=&searchTxt=&sortOrder=', date '2026-12-12', '추정', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- ── G · 울림이 답변 기준 ──
-- on conflict (kind, sort_order) 에 필요한 유일 제약
create unique index if not exists ulimi_guides_kind_sort_key on public.ulimi_guides (kind, sort_order);
-- 지금은 RLS만 켜져 있고 읽기 정책이 없어 아무도 못 읽음 → 직원만 읽기
grant select on public.ulimi_guides to authenticated;
drop policy if exists staff_read on public.ulimi_guides;
create policy staff_read on public.ulimi_guides for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- G1 · 매니저가 헷갈리는 질문 10개 (kind = faq)
--      규정 답은 policy_id로 E파트 policies에 연결
-- =====================================================
insert into public.ulimi_guides (kind, category, question, answer, screen, button, status_value, policy_id, sort_order) values
('faq', '클래스', '새 클래스 홍보물은 어디서 만들기 시작해요?', '오른쪽 위 [+ 새 요청]을 누르고 종목·날짜·장소·금액·정원을 넣어요. 넣은 값이 사실 확인의 기준이 돼요. AI 초안이 만들어지면 상태가 "초안"이 돼요.', '홈', '+ 새 요청', '초안', null, 1),
('faq', '클래스', '대조표에 금액이 "입력과 다름"으로 빨갛게 떠요. 어떻게 해요?', '처음에 넣은 값이 맞는 값이에요. [직접 고치기]로 홍보물의 숫자를 입력값으로 바꾸거나, [이 부분만 다시 만들기]로 그 문장만 다시 만들어요. 모든 줄이 "일치"가 될 때까지 게시 승인을 누르지 않아요.', '확인 · 게시 > 사실 값 대조', '직접 고치기 · 이 부분만 다시 만들기', '매니저 확인', null, 2),
('faq', '게시', '장인이 3일째 확인 문자에 답이 없어요.', '장인 확인은 3일 동안 답이 없으면 자동으로 "보류"로 옮겨져요. 문자 대신 [확인 종이 인쇄]로 종이를 뽑아 직접 확인받아도 돼요. 장인 확인 없이 게시하지 않아요.', '확인 · 게시 > 장인 확인', '확인 종이 인쇄', '장인 확인 중 → 보류', null, 3),
('faq', '게시', '[게시 승인]을 누르면 어디에 올라가요?', '누르는 즉시 사용자 웹에 공개돼요. 그래서 누르기 전에 대조표가 모두 "일치"이고 장인 확인 답장을 받았는지 봐요. 망설여지면 [보류]를 눌러요.', '확인 · 게시 > 게시 승인', '게시 승인 · 보류', '게시', null, 4),
('faq', '신청', '새 클래스 신청이 들어왔어요. 뭘 해야 해요?', '신청 · 주문 화면의 [클래스 신청] 탭에서 "신규" 건을 열어 날짜·인원을 확인하고 안내 문자를 보내면 "처리 중"이 돼요. 체험이 끝나면 [처리 완료]를 눌러 "완료"로 바꿔요.', '신청 · 주문 > 클래스 신청', '클래스 신청 · 처리 완료', '신규 → 처리 중 → 완료', null, 5),
('faq', '신청', '정원보다 신청이 많이 들어오면요?', '먼저 신청한 순서대로 받아요. 정원은 처음 요청에 넣은 숫자가 기준이에요. 넘친 분께는 다음 회차를 안내해요.', '신청 · 주문 > 클래스 신청', '클래스 신청', '신규', null, 6),
('faq', '주문', '굿즈 주문은 어떤 순서로 처리해요?', '[굿즈 주문] 탭에서 "신규" 주문을 확인하고 발송하면 "처리 중", 배송이 끝나면 [처리 완료]로 "완료"가 돼요. 주문 기록은 5년 보관돼요.', '신청 · 주문 > 굿즈 주문', '굿즈 주문 · 처리 완료', '신규 → 처리 중 → 완료', 'privacy_order', 7),
('faq', '주문', '손님이 하향주(술)도 살 수 있냐고 물어봐요.', '공명에서는 술을 팔지 않아요. 전통주는 승인받은 제조자만 온라인으로 팔 수 있어요. 하향주는 2020년 생산을 멈춰서 지금은 맛볼 수 없어요. 이야기와 빚는 법만 안내해요.', null, null, null, 'liquor', 8),
('faq', '환불', '"취소 요청"이 떴어요. 클래스 전날 취소도 환불해 줘요?', '클래스는 체험 시작 전이면 언제든 전액 환불해요. 시작한 뒤에는 환불하지 않아요. 굿즈는 받은 날부터 7일 안이면 교환·환불돼요 (단순 변심은 반품 배송비를 손님이 내요). 돈은 3영업일 안에 돌려줘요.', '신청 · 주문', '처리 완료', '취소 요청 → 완료', 'refund_class', 9),
('faq', '개인정보', '신청자 연락처는 언제까지 갖고 있어도 돼요?', '클래스 신청 정보는 체험일 뒤 3개월이 지나면 지워요. 굿즈 주문 기록은 법에 따라 5년 보관해요. 목록에서 이름이 "김*연"처럼 가려져 보이는 것도 그래서예요.', '신청 · 주문', null, null, 'privacy_application', 10)
on conflict (kind, sort_order) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer, screen = excluded.screen,
  button = excluded.button, status_value = excluded.status_value, policy_id = excluded.policy_id;

-- =====================================================
-- G2 · 울림이가 답하면 안 되는 것 (kind = rule · 팀 판단 초안)
-- =====================================================
insert into public.ulimi_guides (kind, category, question, answer, screen, button, status_value, policy_id, sort_order) values
('rule', '가격 결정', '이 클래스 얼마 받으면 돼요? / 할인해 줘도 돼요?', '가격은 울림이가 정하지 않아요. 비슷한 바깥 체험은 5~6만 원, 1시간 30분~2시간 30분이 보통이었어요(D9 참고값). 정하는 건 운영 매니저님과 장인님이에요.', null, null, null, null, 1),
('rule', '환불 예외 판단', '체험 시작 10분 지나서 취소했는데 환불해 줘도 돼요?', '정해진 규칙은 "체험 시작 전이면 전액, 시작 뒤에는 환불 없음"이에요. 이 규칙을 벗어나는 예외는 울림이가 판단하지 않아요. 운영 책임자에게 넘겨 주세요.', null, null, null, 'refund_class', 2),
('rule', '법률 해석', '이 문구 법에 걸려요? / 신고해야 해요?', '울림이는 법을 해석하지 않아요. 공명이 원문으로 확인해 둔 규정(개인정보·환불·전통주·KC)만 그대로 알려 드려요. 그 밖의 건 전문가 확인이 필요해요.', null, null, null, null, 3),
('rule', '장인 개인 정보', '장인님 전화번호 / 집 주소 / 건강 상태 알려 줘요', '장인님 개인 정보는 알려 드리지 않아요. 연락은 매니저 웹의 [확인 문자]나 [확인 종이 인쇄]로 해 주세요. 공개된 이름·종목·지정 정보만 말할 수 있어요.', null, null, null, null, 4),
('rule', '모르는 것', '(가이드·규정·DB에 없는 질문)', '그건 제가 확인한 자료에 없어서 정확히 답할 수 없어요. 운영 매니저님께 확인해 주세요. 추측해서 답하지 않을게요.', null, null, null, null, 5)
on conflict (kind, sort_order) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer, policy_id = excluded.policy_id;
