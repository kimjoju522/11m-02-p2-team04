-- 공명 · D_media.sql · 종목 사진·영상 (자료조사 D1~D7)
-- 2026-12-12 · 근거: 자료조사/D파트/D1~D7 (원문만 · 다른 팀원 자료 대조 없음)
-- 아직 실행하지 않았다.
--
-- 실행 전에:
--   1) migrations 20261212100000_heritage_detail.sql 이 적용돼 있어야 한다 (heritage_items 상세 칸 · heritage_steps).
--   2) data/hand7/seed.sql 을 돌릴 거면 먼저 돌리고, 이 파일을 뒤에 돌린다. (seed는 덮어쓰기라 뒤에 돌린 값이 남는다)
--   3) 사진 파일을 아래 경로(data/hand7/사진/<종목>/)에 먼저 넣는다. 국가유산청 사진은 원본 주소(image_source_url)에서,
--      e뮤지엄 사진은 e뮤지엄에서 직접 내려받는다.
--
-- 바꾸는 것: heritage_items 의 사진·문양·작품·영상 칸, heritage_steps (조각장·창호장·하향주·모필장).
-- 바꾸지 않는 것: 종목 행 자체(이름·지정 번호·요약·설명), 권한(팀 002_access·heritage_detail 그대로).
-- 대표 사진의 대체 글(alt)은 heritage_items 에 칸이 없어 image_caption 에 담았다. 과정 사진은 heritage_steps.image_alt 에 넣는다.
-- 사진은 공공누리 제1유형만 쓴다 (결정 D-08·D-09). 사진 없는 단계는 image 칸을 비운다 (D-11).
-- 여러 번 돌려도 결과가 같다.

begin;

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
delete from public.heritage_steps where item_id in ('jogakjang', 'changhojang', 'hahyangju', 'mopiljang');

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license) values
('jogakjang', 1, '밑그림 준비', null,   '금속판에 흰 가루를 칠하고, 그 위에 새길 무늬를 그려요.',      'data/hand7/사진/조각장/국가유산청_1623178.jpg', '금속판 표면에 흰 가루를 칠하는 손',   '국가유산청, 조각장 금속판표면에백분칠하기',       'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623178&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 2, '무늬 새기기', '조이', '끝이 뾰족한 정을 망치로 톡톡 두드려 선을 새겨요.',            'data/hand7/사진/조각장/국가유산청_1623179.jpg', '정을 망치로 두드려 무늬를 새기는 손', '국가유산청, 조각장 촛정으로평조각하는무늬새기기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623179&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 3, '은실 넣기',   '상감', '새긴 홈에 다른 색 금속(은실 등)을 눌러 넣으면, 바탕과 다른 색의 선이 생겨요.',  'data/hand7/사진/조각장/국가유산청_1623182.jpg', '검은 선 무늬를 넣은 은 주발과 대접', '국가유산청, 조각장 오동입사은주발과대접',         'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623182&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 4, '표면 다듬기', null,   '줄로 표면을 고르게 갈아 은실과 바탕을 매끈하게 맞춰요.',       'data/hand7/사진/조각장/국가유산청_1623180.jpg', '줄로 금속 표면을 고르게 다듬는 모습', '국가유산청, 조각장 입사된표면을줄질하기',         'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623180&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형')
on conflict (item_id, step_no) do update set
  easy_title = excluded.easy_title, term = excluded.term, body = excluded.body,
  image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url, image_license = excluded.image_license;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license) values
('changhojang', 1, '나무 자르기', null, '톱으로 문에 쓸 나무를 알맞은 길이로 잘라요.', 'data/hand7/사진/창호장/emuseum_jnam_2569.jpg', '나무 틀에 톱날을 건 탕개톱 (이 단계에서 쓰는 연장)', '전라남도농업박물관, 탕개톱 (2569), e뮤지엄', 'https://www.emuseum.go.kr', '공공누리 제1유형'),
('changhojang', 2, '나무 다듬기', '모접기·등밀이', '대패로 면을 고르게 밀고, 모서리를 깎아 모양을 내요.', 'data/hand7/사진/창호장/emuseum_jnam_10870.jpg', '나무 몸통에 날을 끼운 대패 (이 단계에서 쓰는 연장)', '전라남도농업박물관, 대패 (10870), e뮤지엄', 'https://www.emuseum.go.kr', '공공누리 제1유형'),
('changhojang', 3, '이음과 맞춤 깎기', '이음·맞춤', '못 없이 끼워 맞출 수 있게 나무 끝을 깎아요.', null, null, null, null, null),
('changhojang', 4, '살 짜기', '꽃살', '가는 살대를 엇갈려 끼워 꽃무늬를 만들어요.', 'data/hand7/사진/창호장/국가유산청_5055274.jpg', '꽃무늬 살이 촘촘히 짜인 두 짝 나무 문', '국가유산청, 경기도 무형유산 소목장(창호) 소슬꽃살문', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=5055274&ccbaKdcd=22&ccbaAsno=0000140000100&ccbaCtcd=31', '공공누리 제1유형'),
('changhojang', 5, '문 완성', null, '살을 문틀에 끼워 한 짝의 문으로 완성해요.', 'data/hand7/사진/창호장/국가유산청_5055275.jpg', '격자와 꽃무늬가 짜인 두 짝 나무 창살문', '국가유산청, 경기도 무형유산 소목장(창호) 꽃교살문', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=5055275&ccbaKdcd=22&ccbaAsno=0000140000100&ccbaCtcd=31', '공공누리 제1유형'),
('hahyangju', 1, '누룩 빚기', '누룩', '가장 더운 삼복에 누룩을 빚어 3주 동안 띄우고 말려요.', null, null, null, null, null),
('hahyangju', 2, '약재 물로 밥 찌기', '고두밥', '감국·약쑥·인동초를 넣은 물로 찹쌀을 쪄요.', 'data/hand7/사진/하향주/국가유산청_1623323.jpg', '큰 그릇에 담긴 술밥을 나무 주걱으로 뒤적이는 모습', '국가유산청, 문배주 향토술담그기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623323&ccbaKdcd=17&ccbaAsno=0000860000100&ccbaCtcd=31', '공공누리 제1유형'),
('hahyangju', 3, '누룩과 섞기', '술밥', '식힌 찹쌀밥에 누룩을 고루 섞어 술독에 담아요.', 'data/hand7/사진/하향주/국가유산청_1624031.jpg', '흰 밥과 누룩을 손으로 섞는 모습', '국가유산청, 경주교동법주 향토술담그기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1624031&ccbaKdcd=17&ccbaAsno=0000860000300&ccbaCtcd=37', '공공누리 제1유형'),
('hahyangju', 4, '100일 익히기', '발효', '술독에서 100일 동안 천천히 익혀요.', 'data/hand7/사진/하향주/국가유산청_1623324.jpg', '항아리 안에서 거품을 내며 익어 가는 술', '국가유산청, 문배주 향토술담그기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623324&ccbaKdcd=17&ccbaAsno=0000860000100&ccbaCtcd=31', '공공누리 제1유형'),
('hahyangju', 5, '숙성하고 담기', '원주', '20일 더 숙성한 뒤, 물을 섞지 않고 그대로 병에 담아요.', 'data/hand7/사진/하향주/국가유산청_1624028.jpg', '용수를 박아 둔 검은 술독', '국가유산청, 경주교동법주 향토술담그기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1624028&ccbaKdcd=17&ccbaAsno=0000860000300&ccbaCtcd=37', '공공누리 제1유형'),
('mopiljang', 1, '털 고르기', '정모', '재로 털의 기름기를 빼고, 휘거나 거친 털을 골라내요.', null, null, null, null, null),
('mopiljang', 2, '붓촉 묶기', '붓촉', '고른 털을 실로 묶고 풀을 먹여 붓 끝 모양을 잡아요.', null, null, null, null, null),
('mopiljang', 3, '붓대 끼우기', null, '대나무를 잘라 붓대를 만들고 붓촉을 끼워요.', null, null, null, null, null),
('mopiljang', 4, '붓 완성', null, '붓끝이 뾰족하고 가지런한지 확인해요.', 'data/hand7/사진/모필장/emuseum_cheonan_937.jpg', '筆 글자가 적힌 종이 싸개와 크고 작은 붓', '천안박물관, 붓 (기증 937), e뮤지엄', 'https://www.emuseum.go.kr', '공공누리 제1유형')
on conflict (item_id, step_no) do update set
  easy_title = excluded.easy_title, term = excluded.term, body = excluded.body,
  image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url, image_license = excluded.image_license;

-- ===== D5 · 종목 영상 (대구 보유자 실연 · 대구무형유산전수교육관 유튜브 · 퍼가기로만 보여 줌) =====
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=-D1OvMNT5KI', video_label = '창호장 이종한 실연 (2021 대구무형문화재제전)' where id = 'changhojang';
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=-t4wONaca_U', video_label = '모필장 이인훈 실연 (2021 대구무형문화재제전)' where id = 'mopiljang';
update public.heritage_items set video_url = 'https://www.youtube.com/watch?v=9cAnnRYMl9w', video_label = '하향주 박환희 실연, 2021년 기록 (대구무형문화재제전)' where id = 'hahyangju';

commit;

-- =====================================================
-- ⏸ 팀 합의 뒤 실행 (D6·D7 종목 상태) — heritage_items 에 없는 칸이라 칸을 더해야 한다
-- =====================================================
-- alter table public.heritage_items
--   add column if not exists status_note text,                     -- 종목 상태 안내
--   add column if not exists is_sellable boolean not null default true;
-- update public.heritage_items set
--   status_note = '하향주는 2020년 봄 생산을 멈췄고, 2022년 옛 양조장을 팔았어요. 박환희 보유자는 지금도 하향주 보유자로, 법인과 제조 시설을 새로 마련하고 2027년 재개를 예고했어요.',   -- 12/13 고침: '지금은 맛볼 수 없어요'·'이야기만 소개' 삭제 (D-10 삭제, D-19)
--   is_sellable = true    -- 12/13: 굿즈샵 술 포함 세트 판매 (D-17)
-- where id = 'hahyangju';
-- update public.heritage_items set
--   status_note = '국가무형유산 소목장 (보유자 엄태조, 대구). 대구시 무형문화재 소목장은 2015년 9월 16일 지정이 해제됐어요.'
-- where id = 'somokjang';
