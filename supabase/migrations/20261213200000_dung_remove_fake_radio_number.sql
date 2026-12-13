-- 둥 상품 정보의 「전파법 적합등록 R-R-DOO-DG-01」은 국립전파연구원 인증 조회에서 나오지 않는 번호다.
-- 둥은 공급처가 아직 정해지지 않아 진짜 인증번호가 있을 수 없으므로, 지어낸 번호를 지우고 안내 문구로 바꾼다.
-- 상품이 없으면 아무 일도 일어나지 않는다. 여러 번 돌려도 같은 결과.
update public.products
   set specs = jsonb_set(specs, '{KC 인증정보}', '"전파 인증 정보는 인증을 마친 뒤 안내합니다"'),
       updated_at = now()
 where specs ->> 'KC 인증정보' like '%R-R-DOO-DG-01%';
