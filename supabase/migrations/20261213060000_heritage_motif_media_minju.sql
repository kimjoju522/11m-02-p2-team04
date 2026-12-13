-- 민주 자료조사/스키마/D_media.sql (12/13 13:52) 중 종목 칸(대표 사진·작품·문양·영상)만. 만드는 과정(heritage_steps)은 지금 DB 값을 그대로 둔다(사용자 결정 12/13).

-- ===== D1 · 조각장 대표 사진 =====
update public.heritage_items set
  image_path       = 'data/hand7/사진/조각장/국가유산청_1623179.jpg',
  image_caption    = '국가무형유산 조각장 기록 사진이에요. 정을 망치로 두드려 무늬를 새기고 있어요.',
  image_credit     = '국가유산청, 조각장 촛정으로평조각하는무늬새기기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623179&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ',
  image_license    = '공공누리 제1유형'
where id = 'jogakjang';

-- ===== D2 · 작품 예시 (문양은 아래 D6과 함께) =====
update public.heritage_items set
  work_example = '은 화병에는 검은 선으로 덩굴과 대나무를, 검은 호리병에는 금빛 선으로 사슴과 소나무, 壽 글자를 새겼어요. 홈을 파고 다른 색 금속을 넣어 무늬가 또렷하게 보여요.',
  work_example_image_path = 'data/hand7/사진/조각장/국가유산청_1623181.jpg',
  work_example_image_caption = '오동입사 은제화병과 표형병',
  work_example_image_credit = '국가유산청, 조각장 오동입사은제화병과표형병',
  work_example_image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623181&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ',
  work_example_image_license = '공공누리 제1유형'
where id = 'jogakjang';

update public.heritage_items set work_example = '김종문 보유자는 큰북(대고)을 만들어 1992년 달구벌 축제와 1999년 일본 히로시마에 기증했어요. 1988년에는 줄로 가죽을 조이는 사물북(로프쐐기북)을 처음 고안했어요.' where id = 'daegojang';

-- ===== D3 · 대고장·모필장·창호장·하향주 대표 사진 (제1유형 대체, 캡션에 출처 종목 밝힘 · 결정 D-09) =====
update public.heritage_items set
  image_path = 'data/hand7/사진/대고장/국가유산청_1623217.jpg',
  image_caption = '국가무형유산 악기장 기록 사진이에요. 대구 대고장의 작업 사진은 아니에요.',
  image_credit = '국가유산청, 악기장 북의가죽꿰매기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623217&ccbaKdcd=17&ccbaAsno=0000420000000&ccbaCtcd=ZZ',
  image_license = '공공누리 제1유형'
where id = 'daegojang';

update public.heritage_items set
  image_path = 'data/hand7/사진/모필장/emuseum_cheonan_937.jpg',
  image_caption = '조선시대 붓 유물이에요 (천안박물관 소장).',
  image_credit = '천안박물관, 붓 (기증 937), e뮤지엄',
  image_source_url = 'https://www.emuseum.go.kr',
  image_license = '공공누리 제1유형'
where id = 'mopiljang';

update public.heritage_items set
  image_path = 'data/hand7/사진/창호장/국가유산청_5055275.jpg',
  image_caption = '경기도 무형유산 소목장(창호)의 꽃교살문이에요. 대구 창호장의 작품은 아니에요.',
  image_credit = '국가유산청, 경기도 무형유산 소목장(창호) 꽃교살문',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=5055275&ccbaKdcd=22&ccbaAsno=0000140000100&ccbaCtcd=31',
  image_license = '공공누리 제1유형'
where id = 'changhojang';

update public.heritage_items set
  image_path = 'data/hand7/사진/하향주/국가유산청_1623324.jpg',
  image_caption = '국가무형유산 문배주의 술 빚기 기록 사진이에요. 하향주 사진은 아니에요.',
  image_credit = '국가유산청, 문배주 향토술담그기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623324&ccbaKdcd=17&ccbaAsno=0000860000100&ccbaCtcd=31',
  image_license = '공공누리 제1유형'
where id = 'hahyangju';

-- ===== D2·D6 · 문양 (조각장만 그림 있음 · 나머지는 글만, 그림 칸은 그대로 둠) =====
update public.heritage_items set
  motif_image_path = coalesce('data/hand7/사진/조각장/motif_subok.png', motif_image_path), motif_image_caption = '수복문 (壽 글자와 박쥐). 박쥐의 ''복(蝠)''은 복 ''福''과 소리가 같아요. 壽 글자와 함께 새겨 ''오래 살고 복을 받으라''는 뜻을 담아요.',
  motif_image_credit = '문화포털 전통문양', motif_image_source_url = 'https://www.culture.go.kr/portal/cltKnw/dsignPtt/userView.do?menuNo=200057&seq=1004248&did=110869', motif_image_license = coalesce('공공누리 제1유형', motif_image_license)
where id = 'jogakjang';
update public.heritage_items set
  motif_image_path = coalesce(null, motif_image_path), motif_image_caption = '나뭇결 무늬. 칠로 덮지 않고, 나무가 가진 무늬를 그대로 살려 가구의 멋으로 삼아요.',
  motif_image_credit = '국가유산포털 소목장', motif_image_source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', motif_image_license = coalesce(null, motif_image_license)
where id = 'somokjang';
update public.heritage_items set
  motif_image_path = coalesce(null, motif_image_path), motif_image_caption = '꽃살. 문살에 꽃을 새겨요. 절의 꽃살문은 부처님께 꽃을 바치는 마음과 깨달음을 뜻해요.',
  motif_image_credit = '국가유산청 월간 국가유산사랑', motif_image_source_url = 'https://www.khs.go.kr/cop/bbs/selectBoardArticle.do?nttId=6015&bbsId=BBSMSTR_1008&mn=NS_01_09_01', motif_image_license = coalesce(null, motif_image_license)
where id = 'changhojang';
update public.heritage_items set
  motif_image_path = coalesce(null, motif_image_path), motif_image_caption = '북통 단청. 가죽을 씌운 나무 북통에 단청을 칠해 꾸며요. 북은 옛날 하늘에 제사 지내는 행사(영고)에도 쓰인 오래된 악기예요.',
  motif_image_credit = '국가유산포털 대구 대고장', motif_image_source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200120000', motif_image_license = coalesce(null, motif_image_license)
where id = 'daegojang';
update public.heritage_items set
  motif_image_path = coalesce(null, motif_image_path), motif_image_caption = '좋은 붓의 네 가지 조건. 붓끝이 뾰족하고, 털이 가지런하고, 묶은 부분이 둥글고, 오래 써도 힘이 있어야 좋은 붓이에요.',
  motif_image_credit = '국가유산포털 대구 모필장', motif_image_source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200150000', motif_image_license = coalesce(null, motif_image_license)
where id = 'mopiljang';
update public.heritage_items set
  motif_image_path = coalesce(null, motif_image_path), motif_image_caption = '연꽃 향기 (荷香). 연꽃 향기가 난다고 붙은 이름이에요. 연꽃을 넣지 않고, 직접 빚은 누룩에서 향이 나요.',
  motif_image_credit = '국가유산포털 대구 하향주', motif_image_source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200110000', motif_image_license = coalesce(null, motif_image_license)
where id = 'hahyangju';

-- ===== D1·D4 · 만드는 과정 =====
-- 팀 seed 의 단계 수와 달라 섞이지 않게, 이 파일이 맡는 4종목은 단계를 지우고 다시 넣는다.
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=-D1OvMNT5KI', video_label = '창호장 이종한 실연 (2021 대구무형문화재제전)' where id = 'changhojang';
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=-t4wONaca_U', video_label = '모필장 이인훈 실연 (2021 대구무형문화재제전)' where id = 'mopiljang';
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=9cAnnRYMl9w', video_label = '하향주 박환희 실연, 2021년 기록 (대구무형문화재제전)' where id = 'hahyangju';
