-- 굿즈 상세페이지 양식에서 '만들어지기까지(만드는 과정)' 칸을 뺀다 (2026-12-15 사용자 요청)
-- 사용자 웹 굿즈 상세에도 이 칸을 보이지 않게 했고, 매니저 웹 굿즈 기획(AI가 쓰는 칸·미리보기·고치기)에서도 뺐다.
-- 저장된 양식 글에서 9번 줄을 지우고 뒤 번호(10~13)를 하나씩 당긴다. 담당자가 양식 글을 이미 고쳐 이 줄이 없으면 아무것도 바뀌지 않는다.
-- products.process_steps 에 들어 있던 값은 지우지 않는다(화면에만 안 보임). 여러 번 돌려도 결과가 같다.

update public.page_templates
set body = replace(replace(replace(replace(replace(body,
      E'9. 만들어지기까지(process_steps): 3~5단계 (선택)\n', ''),
      '10. 사용 장면(use_scenes)', '9. 사용 장면(use_scenes)'),
      '11. 이런 분께, 이런 날에(recommend_for)', '10. 이런 분께, 이런 날에(recommend_for)'),
      '12. 자주 묻는 질문(faq)', '11. 자주 묻는 질문(faq)'),
      '13. 한눈에 보는 제품(product_details)', '12. 한눈에 보는 제품(product_details)'),
    updated_at = now()
where kind = 'goods'
  and body like '%9. 만들어지기까지(process_steps)%';
