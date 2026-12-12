-- 현희(HYUNHEE) research/최종조사_1212/C_SQL_초안.sql 을 옮김 (2026-12-12, 사용자 요청: 새김 부분은 빼고 등록)
-- 1) 굿즈 비교 상품 b-201~207 → ref_benchmarks  3) 살빛(window-lamp) 보유자 디자인 기획·배송·재고
-- 뺀 것: 2) 새김(cardcase) 값 — 이미 20261212170000·180000 에서 정한 값을 덮지 않게. 여러 번 돌려도 같은 결과.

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
  ('b-204', 'goods', '와디즈 MUN 전통 창살 무드등 (싱글)', '무드등', 69000, 69000, '3D 프린팅(Wood PLA), 10×10×14cm', '2026-12-12 조회, 펀딩가',
   'https://www.wadiz.kr/web/campaign/detail/427196', '원문 확인', null),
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

-- ===== 3. 살빛: 보유자 디자인 기획 + 배송·재고 =====
update public.products set
  subtitle = '대구 창호장 보유자가 디자인한 팔각 창살 벽 무드등 [기획 예시]',
  maker = '디자인: 대구 창호장 보유자(이름은 동의 후) · 제작: 협력 공장 · 기획: 공명',
  ship_fee = 0,
  lead_days = 3,             -- 시연용 가상 값
  stock = 30,                -- 시연용 가상 값
  updated_at = now()
where id = 'window-lamp';
