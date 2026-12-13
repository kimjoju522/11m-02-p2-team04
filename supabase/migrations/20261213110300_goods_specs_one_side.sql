-- 같은 상품 안에서 엇갈리던 사양을 하나로 맞춘다 (2026-12-13, 리서치 검증 11-3 3번)
-- 기준: 둥·살빛은 상품 사양(specs)·화면 값, 하향주 용량은 공식 표기 500ml, 원재료는 약재(들국화·인동초·약쑥) 포함.
-- replace() 라 여러 번 돌려도 결과가 같다.

-- 둥: 무게 180g → 250g, 충전 3시간 → 2.5시간, IP67 방수 → 방수 없음
update public.products set
  product_details = replace(replace(replace(product_details::text,
      '약 180g', '약 250g'),
      'USB-C로 약 3시간이면 다 차요', 'USB-C로 약 2.5시간이면 다 차요'),
      '물 1m에서 30분까지 견디는 IP67 방수·방진', '방수 기능은 없어요. 물에 닿지 않게 써 주세요')::jsonb,
  faq = replace(faq::text,
      '비에 젖거나 물에 빠져도 괜찮아요. 물 1m 깊이에서 30분까지 견디는 IP67 방수·방진이에요',
      '방수 기능은 없어요. 물에 닿지 않게 써 주세요')::jsonb,
  updated_at = now()
where id = 'drum-speaker';

-- 살빛: 건전지 → USB-C 전원
update public.products set
  box_contents = replace(replace(replace(box_contents::text,
      '팔각 창살 틀, 뒷면에 황동 걸이와 건전지 칸', '팔각 창살 틀, 뒷면에 황동 걸이, USB-C 전원선(선 중간 스위치)'),
      '건전지 넣기, 걸기, 세우기 안내', '전원 연결, 걸기, 세우기 안내'),
      '{"구성품":"AAA 건전지","설명":"들어 있지 않아요. 따로 준비해 주세요","수량":"0","순서":"-"}',
      '{"구성품":"USB 충전기(어댑터)","설명":"들어 있지 않아요. 집에 있는 휴대폰 충전기(USB-C)를 써 주세요","수량":"0","순서":"-"}')::jsonb,
  updated_at = now()
where id = 'window-lamp';

-- 하향주(향 HYANG): 750ml → 500ml, 원재료에 약재 넣기, 익힘 기간 하나로(4~5개월)
update public.products set
  package_items = array(select replace(x, '750ml', '500ml') from unnest(package_items) as x),
  specs = replace(replace(specs::text, '750ml', '500ml'),
      '찹쌀(국산), 누룩(밀), 정제수', '찹쌀(국산), 누룩(밀), 들국화·인동초·약쑥, 정제수')::jsonb,
  materials = replace(materials, '찹쌀(국산), 누룩(밀), 정제수', '찹쌀(국산), 누룩(밀), 들국화·인동초·약쑥, 정제수'),
  product_details = replace(product_details::text,
      '평균 100일(백일주). 물을 섞지 않은 원주 그대로', '항아리에서 4~5개월 익혀요. 물을 섞지 않은 원주 그대로')::jsonb,
  updated_at = now()
where id = 'hahyang-set';

-- 새김: 손님 화면에 나가던 작업 메모 '[확인 필요: 상자·포장 디자인]' 빼기 (11-3 4번)
update public.products set
  box_contents = replace(box_contents::text, ' `[확인 필요: 상자·포장 디자인]`', '')::jsonb,
  updated_at = now()
where id = 'cardcase';
