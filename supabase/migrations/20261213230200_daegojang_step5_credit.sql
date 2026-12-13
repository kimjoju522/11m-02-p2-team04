-- 대고장 '만드는 과정' 5단계 사진에 비어 있던 출처·이용 조건을 채운다 (2026-12-13)
-- 사진: 국가유산청 대고장 작업 사진(ccimId=1643485), 공공누리 제4유형. 교육용 시제품이라 출처 표시·무변경 조건으로 사용
-- 이미 채워져 있으면 아무것도 하지 않는다.

update public.heritage_steps
   set image_credit     = '국가유산청, 대구 대고장 작업 사진(사진 1643485)',
       image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1643485&ccbaKdcd=22&ccbaAsno=0000120000000&ccbaCtcd=22',
       image_license    = '공공누리 제4유형 · 출처표시·비상업·변경금지'
 where item_id = 'daegojang'
   and step_no = 5
   and image_credit is null;
