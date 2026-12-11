-- 손 7종목 상세 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline heritage_items(7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 종목 행은 update만 한다.
-- '내부 MVP 시연용' 사진은 외부 공개 전 재사용 허락 확인. 이미지 경로는 지금 저장소 경로.
-- 아직 supabase/migrations·seed에 넣지 않음.
begin;

-- ===== hand7/단청장_공개데이터.md =====
update public.heritage_items set
  description = '단청장은 처마와 기둥에 놓일 무늬를 그리고, 나무에 옮겨 색을 입히는 장인이에요. 단청은 목재를 비바람에서 보호하는 역할도 해요.',
  detail_title = '처마 밑에 색을 입히다',
  holder_name = '전연호',
  holder_story = '어릴 때 만화를 그리던 전연호는 건물에 단청을 그리는 모습을 보고 이 일을 배우기 시작했어요. 대구 단청장 보유자가 된 그는 스승의 불화 밑그림을 작업에 참고했고, 자신이 그린 단청 밑그림도 보관해 왔어요.',
  image_caption = '율곡사 대웅전 처마 밑, 나란히 뻗은 나무마다 붉고 푸른 무늬가 반복돼요.',
  image_credit = '국가유산청, 산청 율곡사 대웅전 처마(2015)',
  image_license = '공공누리 제1유형',
  image_path = 'data/hand7/사진/단청장/국가유산청_산청율곡사대웅전_처마.jpg',
  image_source_url = 'https://www.kogl.or.kr/recommend/recommendDivView.do?division=img&recommendIdx=613',
  motif_image_caption = '가운데 활짝 핀 연꽃에서 양옆으로 말려 퍼지는 덩굴을 따라가 보세요.',
  motif_image_credit = '한국문화정보원 문화포털, 명주사 극락전 단청(82022)',
  motif_image_license = '공공누리 제1유형',
  motif_image_path = 'data/hand7/사진/단청장/문화포털_명주사극락전단청_82022_원시문양.png',
  motif_image_source_url = 'https://www.culture.go.kr/portal/cltKnw/usePtt/viewOrigin.do?did=82022&gubun=&menuNo=200059&reffer=shape',
  summary = '전통 건축의 처마와 기둥에 색과 무늬를 그리는 장인',
  video_label = '단청 무늬 그리기 영상 보기',
  video_url = 'https://www.youtube.com/watch?v=77zvFIJADI4',
  work_example = '상주 남장사의 괘불탱화 복원에 참여했어요. 괘불탱화는 사찰에서 의식을 치를 때 걸었던 큰 불화예요.',
  work_example_image_caption = '상주 남장사에 전하는 괘불도 중 하나인 1788년 영산회 괘불도예요.',
  work_example_image_credit = '경상북도, 상주 남장사 영산회 괘불도',
  work_example_image_license = '공공누리 제3유형(출처표시·변경금지). 원본 그대로 표시',
  work_example_image_path = 'data/hand7/사진/단청장/경상북도_상주남장사_영산회괘불도_1788.jpg',
  work_example_image_source_url = 'https://www.gb.go.kr/Main/open_contents/section/farm/page.do?cmd=2&id=002592&mnu_uid=15676',
  source_links = '[{"name":"대구역사문화대전 단청장","url":"https://daegu.grandculture.net/daegu/toc/GC40002145"},{"name":"대구무형유산전수교육관 전연호 장인 약력","url":"https://dgmh.co.kr/~dancheongjang"},{"name":"대구교육박물관 단청장 전시","url":"https://www.dge.go.kr/emuseum/cm/cntnts/cntntsView.do?cntntsId=4106&mi=4255"},{"name":"KTV 전연호 장인 인터뷰","url":"https://m.ktv.go.kr/program/again/view?content_id=635075"},{"name":"매일신문 전연호 장인 인터뷰","url":"https://www.imaeil.com/page/view/2021082208565051049"},{"name":"국립무형유산원 무형유산지식새김, 단청장 기록영상(2001) · 공공누리 제4유형","url":"https://www.iha.go.kr/service/search_all_item_view.nihc?contentid=10382&filetypeid=83136&isyoutube=N&itemid=12259&media_type=video"}]'::jsonb
where id = 'dancheongjang';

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

-- ===== hand7/대고장_공개데이터.md =====
update public.heritage_items set
  description = '대고장은 나무 조각을 둥글게 맞추고 가죽을 팽팽하게 당겨 큰북을 만드는 장인이에요. 두드리면 팽팽한 가죽이 떨리고 나무통에서 소리가 울려요.',
  detail_title = '나무 조각이 큰북이 되기까지',
  holder_name = '김종문',
  holder_story = '풍물 소리를 좋아하던 김종문은 마을 풍물패의 고장 난 북을 고치며 북 만드는 일에 흥미를 느꼈어요. 북에 가죽을 씌우는 법을 두고 “옳은 음이 나도록 정도를 맞춰서 당겨줘야지”라고 했어요.',
  image_caption = '2023년 대구 무형문화재 제전에 전시된 김종문 장인의 큰북이에요.',
  image_credit = '뉴시스 이무열 기자, 2023 대구광역시 무형문화재 제전(2023-11-21)',
  image_license = '내부 MVP 시연용. 웹 공개 재사용 허락 미확인.',
  image_path = 'data/hand7/사진/대고장/뉴시스_2023대구무형문화재제전_김종문_큰북_MVP.jpg',
  image_source_url = 'https://www.newsis.com/view/NISI20231121_0020137127',
  summary = '나무로 통을 짜고 가죽을 씌워 큰북을 만드는 장인',
  video_label = '김종문 장인의 대고장 실연 보기',
  video_url = 'https://www.youtube.com/watch?v=_FX8g0XEiLI',
  source_links = '[{"name":"한국민족문화대백과사전 대고장","url":"https://encykorea.aks.ac.kr/Article/E0014014"},{"name":"대구무형유산전수교육관 김종문 장인 약력","url":"https://dgmh.co.kr/~daegojang"},{"name":"대구 북구청 대고장 안내","url":"https://www.buk.daegu.kr/tour/index.do?menu_id=00002833"},{"name":"YTN 김종문 장인 인터뷰","url":"https://www.ytn.co.kr/_ln/0933_200612231353215338"},{"name":"대구MBC 문화요, 김종문 대고장 북 메우기","url":"https://www.youtube.com/watch?v=W522zLi5AGk"}]'::jsonb
where id = 'daegojang';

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
commit;
