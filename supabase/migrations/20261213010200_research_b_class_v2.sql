-- 현희(HYUNHEE) 최종조사_1212/sql/B_class.sql (c-jogak 환불 규정 확정, 비교값 b-101~109 고침) 을 옮김 (2026-12-13)
-- 2026-12-13 01시 SQL 편집기로 실제 DB에 먼저 적용함. 여러 번 돌려도 같은 결과라 push 때 다시 돌아도 괜찮다.

-- 최종조사 1212 · B 파트 · 시연 클래스(c-jogak) + 7종목 체험 비교값(ref_benchmarks b-101~b-109)
-- 2026-12-12 (머리말 2026-12-13 고침) · HYUNHEE · 근거: 최종조사_1212/조사결과_B.md
-- c-jogak 은 라이브 DB에 이미 같은 값으로 들어가 있다(2026-12-12 19:03 KST 갱신). 다시 돌려도 c-jogak 은 바뀌지 않는다.
-- ref_benchmarks(b-101~b-109)는 아직 돌려야 한다(b-107 가격을 15,000~35,000원으로 고침).
--
-- 실행 전에:
--   1) migrations 20261212100100 · 100300 · 110300 이 적용돼 있어야 한다(source_url, ref_benchmarks, 클래스 상세 칸).
--   2) 기존 seed(hand7·classes·reference)를 돌릴 거면 먼저 돌리고, 이 파일을 마지막에 돌린다.
--   3) 아래 '실행 전 확인'만 먼저 돌려 지금 값을 확인한다(c-jogak 은 이미 아래 값과 같아 덮어써도 그대로다).
--
-- 실행 전 확인:
--   select id, title, status, price, duration_min, capacity, seed_count,
--          (select count(*) from public.applications a where a.class_id = c.id) as apps
--     from public.classes c where id in ('c-jogak', 'ex-jogakjang');
--
-- 여러 번 돌려도 결과가 같다. status 와 seed_count 는 건드리지 않는다.
-- 환불 규정을 담는 칸이 없어 note 에 넣었다. 가격·정원·일시 등은 '시연용 가상 값'이다(note 에는 적지 않고 이 주석에만 남긴다).

-- ===== 1. 시연 클래스 =====
insert into public.classes
  (id, item_id, title, activity, takeaway, starts_at, duration_min, place, price, capacity,
   min_people, level, target, steps, tools, materials, note)
values
  ('c-jogak', 'jogakjang', '나만의 은반지 만들기',
   '작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.',
   '은반지 1개',
   '2027-01-17 14:00+09', 120, '대구무형유산전수교육관', 50000, 6,
   3, '입문', '만 13세 이상',
   '[{"stage":"도입","minutes":"15","content":"디자인 고르기, 반지 호수 재기, 공정 설명"},
     {"stage":"시연","minutes":"15","content":"은판 재단·줄질, 각인 방법 시연(땜은 전승자가 토치로 진행)"},
     {"stage":"실습","minutes":"50","content":"평평한 상태에서 각인, 반지봉에 대고 성형"},
     {"stage":"실습","minutes":"30","content":"줄·사포 다듬기와 광내기"},
     {"stage":"마무리","minutes":"10","content":"완성품 확인, 정리, 사진"}]'::jsonb,
   array['작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다',
         '줄과 사포로 은판 가장자리를 갈아낸다',
         '각인기를 망치로 쳐서 이니셜을 새긴다',
         '반지봉에 은판을 대고 둥글게 구부린다']::text[],
   array['재단된 은판', '반지봉·거치대', '각인기·작은 망치', '줄·사포', '마감 코팅제']::text[],
   E'준비물: 마스크(선택, 금속 가루가 날릴 수 있어요)\n'
   || E'안전: 망치질할 때 각인 도구를 잡은 손가락을 조심해요. 은판 가장자리는 날카로울 수 있어요. 불을 쓰는 땜은 전승자가 해요.\n'
   || E'환불: 수업 시작 전까지 취소하면 전액 환불해요. 수업이 시작된 뒤 취소하거나 연락 없이 불참하면 환불되지 않아요. 최소 인원 3명이 안 되면 수업 2일 전까지 알려 드리고 전액 환불해요.')
   -- 일시·가격·정원·최소 인원은 시연용 가상 값이다. 손님 화면에 보일 수 있어 note 에는 넣지 않는다.
on conflict (id) do update set
  title = excluded.title, activity = excluded.activity, takeaway = excluded.takeaway,
  starts_at = excluded.starts_at, duration_min = excluded.duration_min, place = excluded.place,
  price = excluded.price, capacity = excluded.capacity, min_people = excluded.min_people,
  level = excluded.level, target = excluded.target, steps = excluded.steps,
  tools = excluded.tools, materials = excluded.materials, note = excluded.note;

-- ===== 2. 비교값 → ref_benchmarks (kind = class) =====
-- 굿즈 비교값(C)은 b-201~ 을 쓴다. 가격이 '~부터'인 곳은 min 과 max 에 같은 값을 넣었다.
insert into public.ref_benchmarks
  (id, kind, name, field, region, price_min, price_max, duration_min, capacity, takeaway, basis, source_url, check_status)
values
  ('b-101', 'class', '주얼리아카데미 은반지 원데이', '금속공예', '대구', 60000, 60000, 90, 10, '은반지 1개',
   '2026-12-12 조회, 8세 이상, 각인 별도', 'https://experiences.myrealtrip.com/products/3441306', '원문 확인'),
  ('b-102', 'class', '반지대학 명동 반지 원데이', '금속공예', '서울', 45000, 45000, 120, 8, '은반지 1개',
   '2026-12-12 조회, 정원은 1회 예약 한도', 'https://experiences.myrealtrip.com/products/3461929', '원문 확인'),
  ('b-103', 'class', '반지공방8그램 원데이', '금속공예', '서울', 50000, 50000, 90, 28, '은반지 1개',
   '2026-12-12 조회, 60~90분', 'https://experiences.myrealtrip.com/products/5782123', '원문 확인'),
  ('b-104', 'class', '리무드목공방 원목 도마', '목공', '대구', 60000, 60000, 120, 10, '원목 도마',
   '2026-12-12 조회, 120분 이내, 개인 1~3명·단체 10명', 'https://rimood.netlify.app/posts/cutting-board-class', '원문 확인'),
  ('b-105', 'class', '난계국악기제작촌 미니 장구', '국악기', '영동', 33000, 33000, null, null, '미니 장구',
   '2026-12-12 조회, 미니장구(小) 기준(中 110,000원)', 'https://www.yd21.go.kr/gugak/html/sub08/0802.html', '원문 확인'),
  ('b-106', 'class', '붓이야기박물관 나만의 붓', '붓', '춘천', 30000, 30000, 60, null, '붓 1자루',
   '2026-12-12 조회, 30~60분, 초등 고학년 이상', 'https://brushstory.co.kr/edu/program/view/8', '원문 확인'),
  ('b-107', 'class', '금정산성막걸리 체험', '전통주', '부산', 15000, 35000, null, null, null,
   '2026-12-12 조회, 거르기 15,000원·빚기 20,000원·빚기+거르기 35,000원 기준(누룩 딛기 10,000원, 3종 묶음 45,000원 제외), 최소 평일 5명·주말 10명, 2주 전 예약', 'https://sanmak.kr/bbs/content.php?co_id=sub31', '원문 확인'),
  ('b-108', 'class', '월클플레이 단청 컵받침', '단청', '서울', 50000, 50000, 120, 4, '단청 컵받침',
   '2026-12-12 조회, 현재 신청 마감', 'https://wcle.co.kr/lesson/50', '원문 확인'),
  ('b-109', 'class', '국립부산국악원 미니장구 만들기', '국악기', '부산', 20000, 20000, null, null, '미니 장구',
   '2026-12-12 조회, 공공 체험비, 2026년 6월 운영분, 키트 1개에 2명까지', 'https://busan.gugak.go.kr/BG/contents/BG0202010000.do?schM=view&seq=408&lecType=family&lecCategory=022', '원문 확인')
on conflict (id) do update set
  kind = excluded.kind, name = excluded.name, field = excluded.field, region = excluded.region,
  price_min = excluded.price_min, price_max = excluded.price_max, duration_min = excluded.duration_min,
  capacity = excluded.capacity, takeaway = excluded.takeaway, basis = excluded.basis,
  source_url = excluded.source_url, check_status = excluded.check_status, updated_at = now();

-- 실행 뒤 확인: 클래스 1행, 비교값 9행
select id, title, status, price, duration_min, capacity, seed_count, jsonb_array_length(steps) as steps,
       (select count(*) from public.applications a where a.class_id = c.id) as apps
  from public.classes c where id = 'c-jogak';
select count(*) as bench from public.ref_benchmarks where id between 'b-101' and 'b-109';
