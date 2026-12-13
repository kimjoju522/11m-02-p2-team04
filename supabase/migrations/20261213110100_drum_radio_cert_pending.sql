-- 둥 블루투스 스피커: 전파 인증을 아직 받지 않았으므로 인증번호·인증 완료 문구를 뺀다 (2026-12-13)
-- 바꾸는 곳: products.specs 의 "KC 인증정보", products.faq 5번 답
-- 여러 번 돌려도 같다.

update public.products
   set specs = jsonb_set(specs, '{KC 인증정보}', to_jsonb('전파 인증 정보는 인증을 마친 뒤 안내합니다'::text))
 where id = 'drum-speaker'
   and specs ? 'KC 인증정보'
   and specs->>'KC 인증정보' like '%R-R-%';

update public.products
   set faq = replace(faq::text,
         '"네, 전파법에 따른 인증을 받은 제품이에요. 인증번호는 아래 상품정보 제공고시에서 확인할 수 있어요"',
         '"아직 인증 절차 중이에요. 전파 인증 정보는 인증을 마친 뒤 안내해요"')::jsonb
 where id = 'drum-speaker'
   and faq::text like '%전파법에 따른 인증을 받은 제품이에요%';
