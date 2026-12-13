-- 손 7종목 '만드는 과정' 값 (A-8). 원본: data/hand7/seed.sql 의 heritage_steps (Minji, 2026-12-12)
-- 조각장(jogakjang)은 minju 자료조사 D파트가 이미 4단계를 넣어 두어서(20261212210500) 여기서 뺀다. 덮어쓰지 않는다.
-- 넣는 것: 소목장·창호장·단청장·대고장·모필장·하향주 6종목 28단계. 여러 번 돌려도 같은 결과(on conflict do update).
-- 주의: image_path 는 아직 저장소 안 경로(data/hand7/사진/...)다. 화면이 이 표를 읽게 만들 때 Storage 에 올리고 경로를 바꾼다.
--       지금은 두 웹 어디도 heritage_steps 를 읽지 않아서 화면에는 변화가 없다(DB 준비).

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 1, '밑그림 그리기', '출초', '종이에 단청 무늬를 그려요.', 'data/hand7/사진/단청장/단청장_2001_출초_MVP.jpg', '종이에 밑그림 그리는 모습', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=169', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 2, '작은 구멍 뚫기', '천초', '흰 가루가 지나갈 수 있도록 무늬의 선을 따라 바늘로 구멍을 뚫어요.', 'data/hand7/사진/단청장/단청장_2001_천초_MVP.jpg', '종이에 구멍을 뚫는 모습', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=169', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 3, '무늬 옮기기', '타초', '나무에 댄 종이 위로 흰 가루를 톡톡 두드려요. 종이를 떼면 흰 점선이 남아요.', 'data/hand7/사진/단청장/단청장_2001_타초_MVP.jpg', '종이 위로 가루를 두드리는 손', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=170', '재사용 허락 미확인 · 내부 MVP 시연용', 'https://craft.nihc.go.kr:9444/new_vod/2018-11-07_video_3d77e6fb62f54bbc9cad671f5181c6bc.mp4#t=388,399', '종이를 떼는 순간 보기 · 11초')
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 4, '색 입히기', '채화', '파랑·빨강·노랑·하양·검정을 기본으로 무늬에 색을 입혀요.', 'data/hand7/사진/단청장/국립문화유산연구원_춘천청평사_단청채색_손과붓.png', '춘천 청평사 회전문 단청 채색 작업', '국립문화유산연구원, 춘천 청평사 회전문 단청에 동록 안료 적용 모습', 'https://www.nrich.go.kr/kor/boardView.do?bbs_idx=47948&bbscd=33&menuIdx=283', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 1, '가죽 불리기', null, '소금에 절여 둔 소가죽을 물에 불려 털을 뽑아요.', 'data/hand7/사진/대고장/국립무형유산원_윤종국_가죽불리기.jpg', '물에 담긴 법고용 가죽', '국가유산청 무형유산기록관, 윤종국 악기장 ‘가죽 불리기’(사진 30352)', 'https://www.iha.go.kr/service/search_all_item_view.nihc?content_type_=GT01000001&contentid=10376&filetypeid=257537&itemid=30352&media_type=image', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 2, '가죽 다듬기', null, '도구로 가죽 안쪽의 기름을 긁어내요.', 'data/hand7/사진/대고장/국악방송_북제작_가죽기름제거_MVP.jpg', '가죽 안쪽의 기름을 긁어내는 손', '국악방송 《우리악기 톺아보기 · 북》, PDF 26쪽 ‘기름 떼는 과정’', 'https://www.igbf.kr/DataFiles/App/PDF/buk_kr_link.pdf#page=26', '자료집에 실린 사진을 추출해 내부 MVP 시연용으로 저장. 개별 사진의 웹 공개 재사용 허락 미확인.', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 3, '북의 몸통 짜기', '살잡기와 통세우기', '말린 나무 조각을 맞춰 둥근 북통을 만들어요.', 'data/hand7/사진/대고장/대구북구_대고장_작업실.png', '가죽을 씌우기 전의 북통', '대구광역시 북구, 시도문화유산 사진의 대고장 사진', 'https://www.data.go.kr/data/15114010/fileData.do', '공공데이터포털 이용허락범위 제한 없음. 사진 촬영일은 미확인.', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 4, '북통 마감하기', null, '북통 표면을 매끈하게 다듬고 색과 무늬를 입혀요.', 'data/hand7/사진/대고장/국립무형유산원_윤종국_북통단청.jpg', '북통 무늬에 색을 입히는 손', '국가유산청 무형유산기록관, 윤종국 악기장 ‘단청 하기’(사진 30405)', 'https://www.iha.go.kr/service/search_all_item_view.nihc?content_type_=GT01000001&contentid=10376&filetypeid=257564&itemid=30405&media_type=image', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 5, '가죽 씌우기', '북 메우기', '불린 가죽을 북통에 얹고 가장자리를 팽팽하게 당겨 조여요.', 'data/hand7/사진/대고장/국가유산_01.jpg', '북면의 가죽 가장자리를 손질하는 모습', null, null, null, 'https://www.youtube.com/watch?v=W522zLi5AGk&t=137s', '북소리 듣기')
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 1, '털 고르기', null, '붓에 쓸 털을 골라 필요한 길이로 자르고 섞어요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 2, '털 다듬기', null, '털을 물에 적시고 결이 거꾸로 난 털을 골라낸 뒤 말려요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 3, '붓촉 만들기', null, '속털, 중간털, 겉털을 차례로 겹쳐 붓끝의 모양을 잡아요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 4, '붓대에 꽂기', null, '삐져나온 털을 정리하고 대나무 붓대에 촉을 끼워요.', 'data/hand7/사진/모필장/전수교육관_02.jpg', '붓대에 촉을 끼워 완성한 붓 네 자루', '대구무형유산전수교육관, 모필장 페이지 완성한 붓 네 자루', 'https://dgmh.co.kr/~mopiljang', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 1, '나무판 만들기', null, '나뭇결을 살펴보고 톱으로 얇게 켜요.', 'data/hand7/사진/소목장/국가유산_13.jpg', '톱으로 나무판을 켜는 손', '국가유산청, 소목장 ‘쌈질켜기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 2, '표면 다듬기', null, '톱으로 켠 판을 대패로 평평하게 다듬어요.', 'data/hand7/사진/소목장/국가유산_14.jpg', '대패로 판 가장자리를 다듬는 손', '국가유산청, 소목장 ‘둥글게 두루마리 대패질 하기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 3, '나무 짜 맞추기', null, '판끼리 맞물리도록 가장자리를 깎아 끼워요.', 'data/hand7/사진/소목장/국가유산_15.jpg', '비스듬히 깎은 두 나무를 맞춰 보는 손', '국가유산청, 소목장 ‘연귀 맞추기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 4, '조여서 고정하기', null, '맞춘 부분이 움직이지 않도록 조임쇠로 잡아 둬요.', 'data/hand7/사진/소목장/국가유산_18.jpg', '짜 맞춘 가구를 조임쇠로 잡아 둔 모습', '국가유산청, 소목장 ‘조임쇠로 고정’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 5, '쇠 장식 달기', '장석', '손잡이로 쓰는 고리 같은 쇠 장식을 달아요.', 'data/hand7/사진/소목장/국가유산_16.jpg', '나무판에 쇠고리를 끼우는 손', '국가유산청, 소목장 ‘고리달기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 1, '나무 자르기', null, '잘 말린 나무를 문이나 창의 치수에 맞춰 잘라요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 2, '바깥 틀 짜기', null, '틀의 모서리가 서로 꼭 맞도록 홈과 끼울 부분을 깎아요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 3, '문살 다듬기', null, '살의 두께를 맞춰 다듬고, 꽃살문을 만들 때는 무늬를 새겨요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 4, '문살과 틀 조립하기', null, '가로세로 살을 맞물리게 짜고 바깥 틀에 끼워요.', 'data/hand7/사진/창호장/국가유산_01.jpg', '작업대 위에서 꽃살을 맞추는 모습', '국가유산청 국가유산포털, 창호장 이종한', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200170000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지) · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 5, '문 달고 한지 바르기', null, '완성한 문짝을 달고 창호지를 발라요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 1, '누룩 띄우기', null, '술을 발효시키는 데 쓸 누룩을 만들어 띄워요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 2, '첫 술 담그기', '밑술', '쌀과 누룩으로 발효를 시작해요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 3, '찹쌀 보태기', '덧술', '발효 중인 밑술에 찹쌀을 더해 한 번 더 담가요.', 'data/hand7/사진/하향주/하향주누리집_고두밥_MVP.jpg', '찐 쌀을 손으로 헤치는 모습', '하향주 누리집(hahyang-ju.imweb.me) OUR ORIGIN 사진', 'https://hahyang-ju.imweb.me/', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 4, '술 익히기', null, '술이 충분히 익을 때까지 시간을 두고 숙성해요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 5, '맑은 술 떠내기', null, '술이 익으면 위쪽의 맑은 부분을 떠내요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
