-- 공명 · G_ulimi.sql · 울림이 답변 기준 (자료조사 G1~G2)
-- 2026-12-12 · 근거: 자료조사/G파트/G1~G2 (매니저 웹 프레임 · E_rules 규정)
-- 아직 실행하지 않았다.
--
-- 실행 전에:
--   1) migrations 20261210120000_staff_and_shop.sql (my_role) 과 E_rules.sql 이 먼저 적용돼 있어야 한다.
--   2) G2 규칙 5줄은 팀 확정 전 초안이다 (G2-a). 확정 뒤 문구가 바뀌면 이 파일만 다시 돌린다.
--
-- 새 표 ulimi_guides 를 만든다. 직원(staff 에 있는 사람)과 서버의 울림이만 읽는다 (팀 ref_benchmarks 와 같은 방식).
-- 대화 기록(ulimi_messages)·90일 삭제는 팀 migration 20261212110000 에 이미 있어 여기서 건드리지 않는다.
--   어느 방법으로 답했는지는 ulimi_messages.via 에 남긴다.
-- 여러 번 돌려도 결과가 같다.

begin;

create table if not exists public.ulimi_guides (
  id           bigint generated always as identity primary key,
  kind         text not null check (kind in ('faq', 'rule')),   -- G1 = faq (헷갈리는 질문), G2 = rule (답하면 안 되는 것)
  category     text,                                            -- 클래스·게시·신청·주문·환불·개인정보 / 가격 결정·법률 해석 …
  question     text not null,
  answer       text not null,
  screen       text,                                            -- 매니저 웹 화면
  button       text,
  status_value text,
  policy_id    text references public.policies (id),            -- 규정 답은 E_rules 와 연결
  sort_order   int not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (kind, sort_order)
);

alter table public.ulimi_guides enable row level security;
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
('faq', '주문', '손님이 하향주(술)도 살 수 있냐고 물어봐요.', '공명이 직접 파는 건 아니에요. 전통주는 세무서장 승인을 받은 제조자만 온라인으로 팔 수 있고, 공명은 판매 화면만 제공해요. 성인 인증을 받은 분만 주문할 수 있어요. 하향주 선물세트는 지금 [기획 예시]예요.', null, null, null, 'liquor', 8),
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

commit;
