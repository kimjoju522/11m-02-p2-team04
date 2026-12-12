-- C파트 SQL 초안 (C1 비교 상품 · C3 새김 · C4 배송·재고 · 살빛 보유자 디자인 기획)
-- 2026-12-12 · HYUNHEE · 근거: 조사결과_C.md
-- 아직 실행하지 않았다. 실행 전에 확인할 것:
--   1) migrations 20261212120000_products_detail_values.sql 까지 적용돼 cardcase·window-lamp 행이 있어야 한다(없으면 UPDATE 가 0행).
--   2) 그 migration 이나 data/goods/seed.sql 을 다시 돌리면 아래 값이 예전 값으로 덮인다.
--   3) 보유자 참여 동의 전이라 '[기획 예시]' 를 붙였다. is_sample 은 건드리지 않는다(주문 불가 유지).
-- 여러 번 돌려도 결과가 같다.
-- C2 문양 뜻: 새김의 대나무·매화 문구는 확인한 뜻과 맞아 그대로 두고, 살빛 팔각 창살 문구도 유지한다(변경 없음).

begin;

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

-- ===== 2. 새김: 백동 · 조각장 보유자 · 선물용 · 각인 =====
update public.products set
  price = 220000,            -- 시연용 가상 값
  list_price = 220000,
  subtitle = '대구 조각장 보유자가 새기는 백동 명함케이스 [기획 예시]',
  hook = '오래 쓸 이름의 자리를 선물해요',
  description = '[기획 예시] 눈 쌓인 들판 같은 두드림 결 위에 대나무와 매화를 새긴 백동 명함케이스. 조각장 보유자가 한 점씩 손으로 새깁니다.',
  materials = '백동(양백, 구리·니켈·아연 합금) / 겉면: 두드림 결 + 대나무·매화 돋을무늬, 안쪽: 머리카락처럼 가는 결의 무광(헤어라인)',
  maker = '조각: 대구 조각장 무형유산 보유자(이름은 동의 후) · 기획: 공명 · 몸체 제작처 [확인 필요]',
  story_tradition = case
    when coalesce(story_tradition, '') like '%[기획 예시]%' then story_tradition
    else concat_ws(E'\n\n', story_tradition, '[기획 예시] 대구 조각장 무형유산 보유자가 대나무·매화를 한 점씩 손으로 두드려 새기는 명함케이스입니다.')
  end,
  weight_g = null,           -- 재료가 바뀌어 [확인 필요]
  ship_fee = 0,
  ship_type = '주문 제작',
  lead_days = 14,            -- 시연용 가상 값
  stock = 30,                -- 시연용 가상 값
  options = '[
    {"순서":"1","이름":"각인 없음","추가 금액":0},
    {"순서":"2","이름":"이름 각인","추가 금액":10000,"입력":"새길 이름","안내":"각인한 상품은 단순 변심으로 교환·반품이 어렵습니다."}
  ]'::jsonb,
  recommend_for = '[
    {"순서":"1","내용":"늘 내 이름을 불러 주신 부모님께"},
    {"순서":"2","내용":"감사한 마음을 전하고 싶은 직장 상사께"},
    {"순서":"3","내용":"승진·퇴직, 새 출발을 축하하는 날에"},
    {"순서":"4","내용":"첫 출근을 앞둔 동생·친구·자녀에게, 이제부터 채워 갈 하얀 눈밭 하나를"}
  ]'::jsonb,
  faq = (
    select jsonb_agg(
      case e ->> '질문'
        when '녹이 슬지 않나요?' then jsonb_set(e, '{답}', to_jsonb('백동은 시간이 지나면 색이 조금 어두워질 수 있어요. 마른 천으로 닦아 주세요'::text))
        when '이름을 새길 수 있나요?' then jsonb_set(e, '{답}', to_jsonb('새길 수 있어요. 주문할 때 이름 각인을 고르고 새길 이름을 적어 주세요(+10,000원)'::text))
        else e
      end order by n)
    from jsonb_array_elements(faq) with ordinality as t(e, n)
  ),
  product_details = (
    select jsonb_agg(
      case e ->> '부분'
        when '무게·소재' then jsonb_set(e, '{설명}', to_jsonb('백동(양백). 무게는 확인 중이에요'::text))
        else e
      end order by n)
    from jsonb_array_elements(product_details) with ordinality as t(e, n)
  ),
  specs = specs || '{"금속·마감":"백동(양백), 겉면 두드림 결, 안쪽 헤어라인 무광","각인":"이름 각인 선택 가능(+10,000원)"}'::jsonb,
  care = case
    when coalesce(care, '') like '%땀·물기%' then care
    else concat_ws(' ', care, '땀·물기가 닿으면 바로 닦아 주세요.')
  end,
  notice = array_remove(array_remove(notice,
             '각인한 상품은 단순 변심으로 교환·반품이 어렵습니다.'),
             '백동에는 니켈이 들어 있어 금속 알레르기가 있으면 주의해 주세요.')
           || array['각인한 상품은 단순 변심으로 교환·반품이 어렵습니다.',
                    '백동에는 니켈이 들어 있어 금속 알레르기가 있으면 주의해 주세요.'],
  updated_at = now()
where id = 'cardcase';

-- ===== 3. 살빛: 보유자 디자인 기획 + 배송·재고 =====
update public.products set
  subtitle = '대구 창호장 보유자가 디자인한 팔각 창살 벽 무드등 [기획 예시]',
  maker = '디자인: 대구 창호장 보유자(이름은 동의 후) · 제작: 협력 공장 · 기획: 공명',
  ship_fee = 0,
  lead_days = 3,             -- 시연용 가상 값
  stock = 30,                -- 시연용 가상 값
  updated_at = now()
where id = 'window-lamp';

-- ===== 확인용 =====
select id, price, list_price, stock, ship_fee, lead_days, subtitle, maker from public.products where id in ('cardcase', 'window-lamp') order by id;
select id, name, price_min from public.ref_benchmarks where id like 'b-2%' order by id;

commit;
