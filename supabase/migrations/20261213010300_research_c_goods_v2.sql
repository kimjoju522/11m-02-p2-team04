-- 현희(HYUNHEE) 최종조사_1212/sql/C_goods.sql (비교 상품 b-201~207 고침, products 는 건드리지 않음) 을 옮김 (2026-12-13)
-- 2026-12-13 01시 SQL 편집기로 실제 DB에 먼저 적용함. 여러 번 돌려도 같은 결과라 push 때 다시 돌아도 괜찮다.

-- C파트 SQL: 굿즈 비교 상품 7건(b-201~b-207)을 ref_benchmarks 에 넣는다 (kind = goods)
-- 2026-12-12 작성 · 2026-12-13 고침 · HYUNHEE · 근거: 조사결과_C.md (C1)
--
-- 지금 이 파일이 하는 일: 1번(비교 상품 → ref_benchmarks) 하나뿐이다. products 는 건드리지 않는다.
--
-- 예전 2번(새김 products UPDATE)·3번(살빛 products UPDATE)은 뺐다(2026-12-13).
--   라이브 DB 에 팀원 migration 이 이미 더 새 값을 넣었다:
--     20261212170000_cardcase_engrave_option, 20261212180000_engrave_max8 (kimjoju/kimseunghee 브랜치)
--     → 새김 220,000원 · 백동 · 이름 각인 옵션(설명 포함) · 각인 8자 제한
--   살빛의 subtitle·maker·ship_fee 0·lead_days 3·stock 30 은 예전 3번과 이미 같다.
--   예전 2번을 돌리면 각인 옵션의 '설명'과 '8자까지' 안내가 지워져서 뺐다.
--
-- 여러 번 돌려도 결과가 같다(on conflict 로 같은 id 를 덮어씀). 파일을 그대로 통째로 돌리면 된다.
-- 확인: select id, name, price_min, basis from public.ref_benchmarks where id like 'b-2%' order by id;
-- C2 문양 뜻: 새김의 대나무·매화 문구, 살빛 팔각 창살 문구 모두 그대로 둔다(변경 없음).

-- ===== 1. 비교 상품 → ref_benchmarks (kind = goods) =====
-- 클래스 비교값(B)이 b-101~ 을 써서 굿즈는 b-201~ 로 둔다.
insert into public.ref_benchmarks (id, kind, name, field, price_min, price_max, takeaway, basis, source_url, check_status, note)
values
  ('b-201', 'goods', 'K-헤리티지 투각 철재 명함케이스', '금속 명함케이스', 23000, 23000, '스테인리스, 소가죽, 실크', '2026-12-12 조회, 판매가',
   'https://khstore.or.kr/product/%ED%88%AC%EA%B0%81-%EC%B2%A0%EC%9E%AC-%EB%AA%85%ED%95%A8%EC%BC%80%EC%9D%B4%EC%8A%A4/417/category/23/display/1/', '원문 확인', null),
  ('b-202', 'goods', '아이디어스 손빚 칠보 명함케이스', '금속 명함케이스', 35000, 35000, '백금 도금, 동판, 에나멜', '2026-12-12 조회, 판매가(정가 50,000원)',
   'https://www.idus.com/v2/product/5dff52c0-f206-42dd-bb38-1d6a6f3956b0', '원문 확인', null),
  ('b-203', 'goods', '아이디어스 은칠보 조각보 명함케이스', '금속 명함케이스', 85000, 85000, '은칠보, 은선', '2026-12-12 조회, 판매가',
   'https://www.idus.com/v2/product/ca88739d-3c51-49cf-9f89-9cb13df48f28', '원문 확인', '각인 +10,000원'),
  ('b-204', 'goods', '와디즈 MUN 전통 창살 무드등 (싱글)', '무드등', 69000, 69000, '3D 프린팅(Wood PLA)', '2026-12-12 조회, 2026-12-04 종료된 펀딩의 일반가',
   'https://www.wadiz.kr/web/campaign/detail/427196', '원문 확인', '얼리버드 59,000·64,000원'),
  ('b-205', 'goods', '아이디어스 원목 기둥 한지등 (소)', '무드등', 78000, 78000, '원목·한지, 갓 15×14cm', '2026-12-12 조회, 판매가(정가 90,000원)',
   'https://www.idus.com/v2/product/8c569b3b-f640-4300-9b80-4aa9892974bf', '원문 확인', null),
  ('b-206', 'goods', '아이디어스 전통창살무드등 (작은 것)', '무드등', 87000, 87000, '삼나무, 15×15×23', '2026-12-12 조회, 판매가(정가 90,000원)',
   'https://www.idus.com/v2/product/0965386a-e343-430f-a823-38610e5f1929', '원문 확인', null),
  ('b-207', 'goods', 'K-헤리티지 달항아리 한지조명', '무드등', 110000, 110000, '한지·원목·아크릴, USB', '2026-12-12 조회, 판매가',
   'https://khstore.or.kr/product/%EB%8B%AC%ED%95%AD%EC%95%84%EB%A6%AC-%ED%95%9C%EC%A7%80%EC%A1%B0%EB%AA%85/1696/category/23/display/1/', '원문 확인', null)
on conflict (id) do update set
  kind = excluded.kind, name = excluded.name, field = excluded.field,
  price_min = excluded.price_min, price_max = excluded.price_max, takeaway = excluded.takeaway,
  basis = excluded.basis, source_url = excluded.source_url, check_status = excluded.check_status,
  note = excluded.note, updated_at = now();

-- ===== 확인용 =====
select id, name, price_min, basis from public.ref_benchmarks where id like 'b-2%' order by id;

