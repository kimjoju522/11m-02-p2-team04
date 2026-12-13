-- 공명 · 통합 SQL (A·B·C·D·E·F·G·H)
-- Supabase SQL Editor 에 전체를 붙여 넣고 Run 한 번. 중간에 오류가 나면 아무것도 들어가지 않는다.
--
-- 값을 넣는 규칙
--   1) 기존 seed(hand7·classes·reference)와 D·E·G·H : 비어 있는 칸만 채운다. 이미 DB에 있는 값은 그대로 둔다.
--   2) A·B·C·F (현희 조사) : 같은 id 는 새 값으로 덮는다. B 는 시연 클래스 c-jogak 을 덮는다.
--   3) measurements 표가 옛 구조로 있으면 H 에 필요한 칸을 더한다(지우는 것은 없다).
--   4) 팀 policies 표에 없는 상태값 '미검증'(둥 전파 인증)은 '추정'으로 넣는다.
--   5) 사진 : 이 파일은 사진을 넣거나 바꾸지 않는다(파일 위치가 확인되지 않았다).
--   뺀 것 : data/goods/seed.sql (새김·살빛이 예전 값으로 돌아간다), D_media 의 주석 처리된 종목 상태 부분.
--
-- 이 파일은 scratchpad 의 생성 스크립트로 원본을 이어 붙여 만들었다. 원본:
--   kimseunghee d0ca620 data/hand7/seed.sql
--   kimseunghee afbd5bc data/classes/seed.sql
--   kimseunghee d0ca620 data/reference/seed.sql
--   minju c69f6d3 자료조사/스키마/E_rules.sql
--   minju c69f6d3 자료조사/스키마/G_ulimi.sql
--   minju c69f6d3 자료조사/스키마/D_media.sql
--   minju b8ca8fb 자료조사/스키마/H_time.sql
--   HYUNHEE 최종조사_1212/sql/A_why.sql
--   HYUNHEE 최종조사_1212/sql/B_class.sql
--   HYUNHEE 최종조사_1212/sql/C_goods.sql
--   HYUNHEE 최종조사_1212/sql/F_insta.sql

begin;

-- ===== 0-1. 팀 표를 G·H 에 맞추기 (칸·유일 제약 더하기, 지우는 것 없음) =====
do $upg$
begin
  if to_regclass('public.measurements') is not null
     and not exists (select 1 from information_schema.columns
                      where table_schema = 'public' and table_name = 'measurements' and column_name = 'run_no') then
    alter table public.measurements
      add column run_no     int not null default 1 check (run_no between 1 and 9),
      add column review_sec numeric(10,1) check (review_sec >= 0),
      add column caught     boolean,
      add column source_url text,
      alter column duration_sec type numeric(10,1);
    alter table public.measurements drop constraint if exists measurements_method_check;
    alter table public.measurements add constraint measurements_method_check
      check (method in ('manual','agent','reference','estimate'));
    create unique index measurements_code_method_run_field_key
      on public.measurements (code, method, run_no, caught_field) nulls not distinct;
  end if;
  -- 팀 표에는 (kind, sort_order) 유일 제약이 없어 G 의 on conflict 가 실패한다
  if to_regclass('public.ulimi_guides') is not null then
    create unique index if not exists ulimi_guides_kind_sort_key on public.ulimi_guides (kind, sort_order);
  end if;
end
$upg$;

-- ===== 0. 지금 값 보관 (뒤에서 되돌리는 데 씀) =====
do $keep$
declare t text;
begin
  foreach t in array array['heritage_items','heritage_steps','classes','ref_benchmarks','ref_cases','policies','ulimi_guides','measurements'] loop
    if to_regclass('public.' || t) is not null then
      execute format('create temp table %I on commit drop as select * from public.%I', '_keep_' || t, t);
    end if;
  end loop;
end
$keep$;

-- ################################################################
-- kimseunghee d0ca620 data/hand7/seed.sql
-- ################################################################
-- 손 7종목 상세 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline(heritage_items 테이블) + 이 폴더 schema.sql이 적용돼 있어야 한다. 7종목 행은 없으면 새로 넣고 있으면 덮어쓴다(on conflict).
-- '내부 MVP 시연용' 사진은 외부 공개 전 재사용 허락 확인. 이미지 경로는 지금 저장소 경로.
-- 아직 supabase/migrations·seed에 넣지 않음.

-- ===== hand7/단청장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, motif_image_caption, motif_image_credit, motif_image_license, motif_image_path, motif_image_source_url, summary, video_label, video_url, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'dancheongjang',
  '단청장',
  'daegu',
  null,
  14,
  1999,
  '중구',
  4,
  '단청장은 처마와 기둥에 놓일 무늬를 그리고, 나무에 옮겨 색을 입히는 장인이에요. 단청은 목재를 비바람에서 보호하는 역할도 해요.',
  '처마 밑에 색을 입히다',
  '전연호',
  '어릴 때 만화를 그리던 전연호는 건물에 단청을 그리는 모습을 보고 이 일을 배우기 시작했어요. 대구 단청장 보유자가 된 그는 스승의 불화 밑그림을 작업에 참고했고, 자신이 그린 단청 밑그림도 보관해 왔어요.',
  '율곡사 대웅전 처마 밑, 나란히 뻗은 나무마다 붉고 푸른 무늬가 반복돼요.',
  '국가유산청, 산청 율곡사 대웅전 처마(2015)',
  '공공누리 제1유형',
  'data/hand7/사진/단청장/국가유산청_산청율곡사대웅전_처마.jpg',
  'https://www.kogl.or.kr/recommend/recommendDivView.do?division=img&recommendIdx=613',
  '가운데 활짝 핀 연꽃에서 양옆으로 말려 퍼지는 덩굴을 따라가 보세요.',
  '한국문화정보원 문화포털, 명주사 극락전 단청(82022)',
  '공공누리 제1유형',
  'data/hand7/사진/단청장/문화포털_명주사극락전단청_82022_원시문양.png',
  'https://www.culture.go.kr/portal/cltKnw/usePtt/viewOrigin.do?did=82022&gubun=&menuNo=200059&reffer=shape',
  '전통 건축의 처마와 기둥에 색과 무늬를 그리는 장인',
  '단청 무늬 그리기 영상 보기',
  'https://www.youtube.com/watch?v=77zvFIJADI4',
  '상주 남장사의 괘불탱화 복원에 참여했어요. 괘불탱화는 사찰에서 의식을 치를 때 걸었던 큰 불화예요.',
  '상주 남장사에 전하는 괘불도 중 하나인 1788년 영산회 괘불도예요.',
  '경상북도, 상주 남장사 영산회 괘불도',
  '공공누리 제3유형(출처표시·변경금지). 원본 그대로 표시',
  'data/hand7/사진/단청장/경상북도_상주남장사_영산회괘불도_1788.jpg',
  'https://www.gb.go.kr/Main/open_contents/section/farm/page.do?cmd=2&id=002592&mnu_uid=15676',
  '[{"name":"대구역사문화대전 단청장","url":"https://daegu.grandculture.net/daegu/toc/GC40002145"},{"name":"대구무형유산전수교육관 전연호 장인 약력","url":"https://dgmh.co.kr/~dancheongjang"},{"name":"대구교육박물관 단청장 전시","url":"https://www.dge.go.kr/emuseum/cm/cntnts/cntntsView.do?cntntsId=4106&mi=4255"},{"name":"KTV 전연호 장인 인터뷰","url":"https://m.ktv.go.kr/program/again/view?content_id=635075"},{"name":"매일신문 전연호 장인 인터뷰","url":"https://www.imaeil.com/page/view/2021082208565051049"},{"name":"국립무형유산원 무형유산지식새김, 단청장 기록영상(2001) · 공공누리 제4유형","url":"https://www.iha.go.kr/service/search_all_item_view.nihc?contentid=10382&filetypeid=83136&isyoutube=N&itemid=12259&media_type=video"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  motif_image_caption = excluded.motif_image_caption,
  motif_image_credit = excluded.motif_image_credit,
  motif_image_license = excluded.motif_image_license,
  motif_image_path = excluded.motif_image_path,
  motif_image_source_url = excluded.motif_image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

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
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, source_links)
values (
  'daegojang',
  '대고장',
  'daegu',
  null,
  12,
  1996,
  '북구',
  5,
  '대고장은 나무 조각을 둥글게 맞추고 가죽을 팽팽하게 당겨 큰북을 만드는 장인이에요. 두드리면 팽팽한 가죽이 떨리고 나무통에서 소리가 울려요.',
  '나무 조각이 큰북이 되기까지',
  '김종문',
  '풍물 소리를 좋아하던 김종문은 마을 풍물패의 고장 난 북을 고치며 북 만드는 일에 흥미를 느꼈어요. 북에 가죽을 씌우는 법을 두고 “옳은 음이 나도록 정도를 맞춰서 당겨줘야지”라고 했어요.',
  '2023년 대구 무형유산 행사에 전시된 김종문 장인의 큰북이에요.',
  '뉴시스 이무열 기자, 2023 대구광역시 무형문화재 제전(2023-11-21)',
  '내부 MVP 시연용. 웹 공개 재사용 허락 미확인.',
  'data/hand7/사진/대고장/뉴시스_2023대구무형문화재제전_김종문_큰북_MVP.jpg',
  'https://www.newsis.com/view/NISI20231121_0020137127',
  '나무로 통을 짜고 가죽을 씌워 큰북을 만드는 장인',
  '김종문 장인의 대고장 실연 보기',
  'https://www.youtube.com/watch?v=_FX8g0XEiLI',
  '[{"name":"한국민족문화대백과사전 대고장","url":"https://encykorea.aks.ac.kr/Article/E0014014"},{"name":"대구무형유산전수교육관 김종문 장인 약력","url":"https://dgmh.co.kr/~daegojang"},{"name":"대구 북구청 대고장 안내","url":"https://www.buk.daegu.kr/tour/index.do?menu_id=00002833"},{"name":"YTN 김종문 장인 인터뷰","url":"https://www.ytn.co.kr/_ln/0933_200612231353215338"},{"name":"대구MBC 문화요, 김종문 대고장 북 메우기","url":"https://www.youtube.com/watch?v=W522zLi5AGk"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  source_links = excluded.source_links;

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
values ('daegojang', 5, '가죽 씌우기', '북 메우기', '불린 가죽을 북통에 얹고 가장자리를 팽팽하게 당겨 조여요.', 'data/hand7/사진/대고장/국가유산_01.jpg', '북면의 가죽 가장자리를 손질하는 모습', '국가유산청, 대구 대고장 작업 사진(사진 1643485)', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1643485&ccbaKdcd=22&ccbaAsno=0000120000000&ccbaCtcd=22', '공공누리 제4유형 · 출처표시·비상업·변경금지', 'https://www.youtube.com/watch?v=W522zLi5AGk&t=137s', '북소리 듣기')
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/모필장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, source_links)
values (
  'mopiljang',
  '모필장',
  'daegu',
  null,
  15,
  2004,
  '달서구',
  6,
  '붓끝을 자세히 보면 여러 겹의 털이 모여 있어요. 모필장은 길이와 성질이 다른 털을 골라 속부터 겉까지 겹쳐요. 이렇게 만든 붓촉을 붓대에 꽂아 한 자루를 완성해요.',
  '털을 겹겹이 모아 붓끝을 세우다',
  '이인훈',
  '이인훈의 할아버지는 3·1운동 때 서울로 몸을 피했다가 그곳에서 붓 만드는 법을 배웠어요. 그 솜씨가 아버지를 거쳐 이인훈에게 이어졌어요. "좋은 붓은 효자보다 낫다"는 말을 마음에 두고, 한창때는 하루 50여 자루의 붓을 맸어요.',
  '붓걸이에 크고 작은 붓이 나란히 걸려 있어요. 붓끝마다 털의 색과 길이가 조금씩 달라요.',
  '대구무형유산전수교육관, 모필장 페이지 붓걸이에 걸린 붓',
  '재사용 허락 미확인 · 내부 MVP 시연용',
  'data/hand7/사진/모필장/전수교육관_01.jpg',
  'https://dgmh.co.kr/~mopiljang',
  '동물의 털을 골라 글씨와 그림에 쓰는 붓을 만드는 장인',
  '드라마 ''바람의 화원''과 ''홍천기'', 영화 ''미인도''에 쓰인 붓을 만들었어요. 말 100마리가 넘는 꼬리털로 길이 2m, 무게 55kg이 넘는 큰 붓을 맨 적도 있어요.',
  '[{"name":"국가유산청 모필장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000150000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 모필장 이인훈 장인 약력","url":"https://dgmh.co.kr/~mopiljang"},{"name":"매일신문 모필장 지정 기사(2004)","url":"https://www.imaeil.com/page/view/2004063009141457912"},{"name":"매일신문 이인훈 장인 인터뷰(2008)","url":"https://www.imaeil.com/page/view/2008112008415165154"},{"name":"서울신문 문방사우 기사(2005)","url":"https://m.seoul.co.kr/news/2005/10/11/20051011020001"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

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

-- ===== hand7/소목장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'somokjang',
  '소목장',
  'national',
  55,
  null,
  1975,
  null,
  2,
  '반닫이나 작은 나무함을 보면 나뭇결이 무늬처럼 드러나요. 소목장은 결이 좋은 나무를 골라 판을 내고, 맞닿는 부분을 깎아 가구를 짜요. 나무판끼리 꼭 맞물리게 하는 게 이 작업의 특징이에요.',
  '나뭇결이 무늬가 되는 가구',
  '엄태조',
  '살림을 돕고 싶었던 열네 살 엄태조는 목공소에 들어가 3년 동안 목수 일을 익혔어요. 그 뒤 서울의 소목장 강대규를 찾아가 나무를 짜 맞추는 전통 기법을 배웠어요. 2011년에는 50년 목공예 인생을 담은 초대전을 열었어요.',
  '검은 쇠 장식 사이로 나뭇결이 물결처럼 번지는 반닫이예요.',
  '국가유산청, 소목장 ‘반닫이’',
  '공공누리 제1유형',
  'data/hand7/사진/소목장/국가유산_12.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000550000000&ccbaCtcd=ZZ',
  '나무를 짜 맞춰 가구와 생활 소품을 만드는 장인',
  '합천 해인사 장경판전에서 팔만대장경 목판과 목판을 얹는 선반을 보수했고, 예천 용문사 대장전의 윤장대도 고쳤어요. 반닫이와 약장, 의걸이장 같은 생활 가구도 만들었어요.',
  '해인사 장경판전 안, 나무 선반마다 팔만대장경 목판이 빼곡히 꽂혀 있어요. 엄태조 장인은 이 선반과 목판을 보수하는 데 참여했어요.',
  '국가유산청, 해인사 대장경판(합천 해인사 장경판전)',
  '공공누리 제1유형',
  'data/hand7/사진/소목장/국가유산청_해인사대장경판_판가.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=11&ccbaAsno=0000520000000&ccbaCtcd=38',
  '[{"name":"국가유산청 소목장","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=17&ccbaAsno=0000550000000&ccbaCtcd=ZZ"},{"name":"대구무형유산전수교육관 엄태조 장인 약력","url":"https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=11&ccbaAsno=0000520000000&ccbaCtcd=38"},{"name":"국가유산포털 소목장 보유자","url":"https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=17&ccjuAsno=0000550000000&ccjuCtcd=ZZ"},{"name":"경북매일 엄태조 장인 인터뷰","url":"https://kbmaeil.com/article/202103090301268"},{"name":"매일신문 엄태조 ''50년 목공예 인생'' 초대전","url":"https://www.imaeil.com/page/view/2011080407394826135"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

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

-- ===== hand7/조각장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, work_example, source_links)
values (
  'jogakjang',
  '조각장',
  'national',
  35,
  null,
  1970,
  null,
  1,
  '금속에 가느다란 선을 새길 때는 끝이 뾰족한 쇠 도구인 정을 망치로 조금씩 두드려요. 파낸 홈에 은실을 눌러 넣으면 바탕 금속과 다른 색의 선이 나타나요. 이런 장식 기법을 상감이라고 해요.',
  '금속 위에 은빛 선을 새기다',
  '김용운',
  '1976년 기능올림픽을 준비하던 김용운은 신라 금귀걸이를 고치다 그만 녹여 버렸어요. 그 일을 계기로 옛 귀걸이 만드는 법을 파고들어 3년 만에 다시 만들어 냈어요. 스승 송재환에게 스무 해 가까이 상감입사를 배운 그는 2017년 국가 조각장 보유자가 됐어요.',
  '은빛 화병에는 검은 덩굴과 대나무가, 검은 호리병에는 금빛 사슴과 소나무가 새겨져 있어요.',
  '국가유산청, 조각장 오동입사 은제화병과 표형병',
  '공공누리 제1유형',
  'data/hand7/사진/조각장/국가유산_09.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ',
  '정과 망치로 금속에 무늬를 새기는 장인',
  '김용운 조각장 실연 보기',
  'https://www.youtube.com/watch?v=lgjzyL-mqmI',
  '가야와 신라의 금속 유물 150여 점을 재현하고 복원했어요. 국보 금관도 그중 하나예요. 봉황 장식 향로처럼 무늬와 형태가 어우러진 작품도 만들었어요.',
  '[{"name":"국가유산청 조각장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ"},{"name":"국가유산포털 조각장 보유자 정보","url":"https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=17&ccjuAsno=0000350000000&ccjuCtcd=ZZ"},{"name":"대구무형유산전수교육관 김용운 장인 약력","url":"https://dgmh.co.kr/~jogakjang"},{"name":"매일신문 김용운 장인 인터뷰","url":"https://www.imaeil.com/page/view/2020101115413319072"},{"name":"국가유산청 조각장 과정 사진","url":"https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 1, '밑그림 그리기', null, '금속판 위에 새길 무늬를 그려요.', 'data/hand7/사진/조각장/국가유산_13.jpg', '금속판과 종이에 그린 덩굴무늬 밑그림', '국가유산청, 조각장 밑그림 그리기', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1271100350000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지)', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 2, '금속판 붙이기', '감탕', '작업할 금속판을 감탕이라는 접착 재료에 붙여요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 3, '무늬 새기기', '조이', '정을 망치로 톡톡 두드려 밑그림을 따라 선을 새겨요.', 'data/hand7/사진/조각장/국가유산_07.jpg', '정을 망치로 두드려 무늬를 새기는 손', '국가유산청, 조각장 촛정으로 평조각하는 무늬 새기기', 'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 4, '은실 넣기', '상감', '새긴 홈에 은실을 넣고 빠지지 않도록 다져요.', 'data/hand7/사진/조각장/국가유산_16.jpg', '새긴 홈에 은실을 눌러 넣는 손', '국가유산청, 조각장 선상감 하기(은사입히기)', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1271100350000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지)', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 5, '표면 다듬기', null, '줄로 금속 표면을 고르게 다듬어요.', 'data/hand7/사진/조각장/국가유산_08.jpg', '줄로 금속함 뚜껑을 고르게 다듬는 모습', '국가유산청, 조각장 입사된 표면을 줄질하기', 'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/창호장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'changhojang',
  '창호장',
  'daegu',
  null,
  17,
  2012,
  '동구',
  3,
  '한옥 창문을 가까이 보면 가는 나무 막대가 가로세로로 맞물려 있어요. 그 막대를 문살이라고 해요. 창호장은 살의 간격을 맞추고 바깥 틀에 끼워 문짝을 만들어요. 꽃살문에는 살마다 꽃무늬를 새겨요.',
  '가는 살이 맞물려 문이 되다',
  '이종한',
  '1963년, 초등학교를 마친 이종한은 대학 실습공장 심부름꾼 자리에 지원했는데 배치된 곳이 목공소였어요. 그렇게 우연히 시작한 나무 일로 스승 백종한 곁에서 15년을 배웠고, 대구에 창호장 종목이 생기면서 첫 보유자가 됐어요. 지금도 문화유산 현장에서 옛 대문 고치는 법을 알리고 있어요.',
  '살마다 꽃을 새겨 맞물린 꽃살문 두 짝이에요. 꽃 사이로 빛이 들어와요.',
  '대구무형유산전수교육관, 창호장 꽃살문',
  '재사용 허락 미확인 · 내부 MVP 시연용',
  'data/hand7/사진/창호장/전수교육관_01.jpg',
  'https://dgmh.co.kr/~changhojang',
  '나무 살을 짜 맞춰 한옥의 문과 창을 만드는 장인',
  '이종한 창호장 실연 보기',
  'https://www.youtube.com/watch?v=-D1OvMNT5KI',
  '영주 성혈사 나한전의 꽃살무늬 창호를 2010년에 복원했어요. 합천 해인사 장경판전과 상주 수암종택의 창호도 손봤어요.',
  '성혈사 나한전 문에는 살마다 꽃잎을 새겨, 꽃이 그물처럼 이어져요.',
  '국가유산청, 영주 성혈사 나한전 꽃살문(소슬빗 꽃살)',
  '공공누리 제1유형',
  'data/hand7/사진/창호장/국가유산청_성혈사나한전_꽃살문.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=12&ccbaAsno=0008320000000&ccbaCtcd=37',
  '[{"name":"국가유산청 창호장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000170000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 창호장","url":"https://dgmh.co.kr/~changhojang"},{"name":"매일신문 이종한 창호장 인터뷰","url":"https://www.imaeil.com/page/view/2012021807335484952"},{"name":"국립민속박물관 한국민속대백과사전 ''창호''","url":"https://folkency.nfm.go.kr/topic/detail/12179"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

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

-- ===== hand7/하향주_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, source_links)
values (
  'hahyangju',
  '하향주',
  'daegu',
  null,
  11,
  1996,
  '달성군',
  7,
  '하향주는 찹쌀을 주재료로 빚는 대구의 전통 술이에요. 누룩으로 발효를 시작한 뒤 찹쌀을 한 번 더 보태고, 술이 충분히 익으면 맑은 부분을 떠내요. 은은한 향은 연꽃에 비유되기도 해요.',
  '찹쌀 한 줌이 맑은 술이 되기까지',
  '박환희',
  '대대로 며느리에게 이어져 온 이 집안의 술을, 미국에서 고향 달성으로 돌아온 박환희가 어머니에게서 이어받았어요. 한동안 빚기를 멈췄지만, 지금은 새 제조 시설을 마련해 다시 빚을 준비를 하고 있어요.',
  '커다란 술독 앞에서 술 빚을 재료를 손으로 꼭꼭 매만져요.',
  '국가유산청 국가유산포털, 하향주 사진',
  '공공누리 제4유형(출처표시·비상업·변경금지)',
  'data/hand7/사진/하향주/국가유산_01.jpg',
  'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200110000',
  '대구 달성에서 찹쌀과 누룩으로 빚어 온 전통 약주',
  '2016년부터 3년 연속 대한민국 명가 명품 대상을 받았고, 2019년에는 브뤼셀 국제 식음료품평회에서 국제우수미각상을 받았어요.',
  '[{"name":"국가유산청 하향주","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000110000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 박환희 장인 약력","url":"https://dgmh.co.kr/~hahyangju"},{"name":"한국민족문화대백과사전 하향주","url":"https://encykorea.aks.ac.kr/Article/E0060739"},{"name":"매일신문 하향주 기사(2002)","url":"https://www.imaeil.com/page/view/2002090914530495432"},{"name":"영남일보 박환희 장인 기사(2022)","url":"https://www.yeongnam.com/web/view.php?key=20220705010000510"},{"name":"하향주 누리집 박환희 보유자 글","url":"https://hahyangju.imweb.me/"},{"name":"하향주 새 누리집","url":"https://hahyang-ju.imweb.me/"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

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

-- ################################################################
-- kimseunghee afbd5bc data/classes/seed.sql
-- ################################################################
-- 클래스 처음 값 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline(classes 테이블) + hand7 seed(heritage_items 7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict).
-- 칸: source_url 은 migrations 20261212100100, 난이도·대상·최소 인원·진행 순서·도구·재료는 20261212110300 (seed 전에 적용).

-- ===== classes/단청장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('단청장 기능 체험', null, null, 'dgmh-2026-09-dancheongjang', 'dancheongjang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 심청가, 공산농요, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관. 9월은 셋째 주', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-09-19 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 단청장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('단청 문양 안에 안료로 색을 하나씩 칠해 컵받침을 완성해요.', null, null, 'ex-dancheongjang', 'dancheongjang', '입문', array['컵받침 바탕', '붓', '안료(종류는 확인 필요)', '팔레트', '물컵', '물티슈', '테이블 보호 비닐']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"단청의 뜻과 목적, 오방색, 안료와 채색 순서 설명"},{"stage":"시연","minutes":"5~10","content":"밑그림 옮기기(타분)와 채색, 선 긋기 시연"},{"stage":"실습","minutes":"40~45","content":"연한 색부터 문양 채색, 두세 번 덧칠"},{"stage":"실습","minutes":"10~15","content":"테두리 먹선·흰 선 긋기"},{"stage":"마무리","minutes":"10","content":"말리기, 포장, 사진"}]'::jsonb, '단청 문양 컵받침 1개', '전 연령', '단청 문양 컵받침 채색', array['붓으로 안료를 덜어 문양 안에 색을 칠한다', '안료는 색별 작은 병에 담아 칸 팔레트에 덜어 쓴다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/대고장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('소형 장구 만들기', 20, null, 'bangjja-2025-02-daegojang', 'daegojang', '회당 어린이 동반 가족 20명, 추첨. 시작 시각·참가비 미확인(starts_at은 날짜만)', '대구방짜유기박물관', null, 0, 'https://www.kyongbuk.co.kr/news/articleView.html?idxno=4031928', '2025-02-22 00:00+09'::timestamptz, 'closed', null, '대고장 이해와 소형 장구 만들기')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('대고장 기능 체험', null, null, 'dgmh-2026-06-daegojang', 'daegojang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 동부민요, 흥보가, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-06-27 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 대고장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('장구통 양쪽에 가죽을 대고 끈을 꿰어 조인 뒤 매듭을 지어 미니 장구를 만들어요.', null, null, 'ex-daegojang', 'daegojang', '입문', array['미니 장구 키트(오동나무 통·소가죽 북면·조임 끈·열채)']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"장구의 구조와 재료(통·가죽·줄), 가죽 다루는 과정 설명"},{"stage":"시연","minutes":"10~15","content":"가죽 올리기, 줄 꿰기와 조이기, 조율 시연"},{"stage":"실습","minutes":"20~25","content":"통에 가죽을 대고 줄을 꿰어 연결"},{"stage":"실습","minutes":"15~20","content":"줄을 당겨 조이고 매듭 짓기(마지막 조이기는 강사가 확인)"},{"stage":"실습","minutes":"15~20","content":"채 잡는 법을 배우고 기본 장단 쳐 보기"},{"stage":"마무리","minutes":"5~10","content":"소리 확인, 관리법 안내, 사진"}]'::jsonb, '미니 장구 1개', '전 연령', '미니 장구 만들기', array['장구통 양쪽에 북면(가죽)을 대고 끈을 꿰어 조인다', '끈의 매듭을 지어 마무리한다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/모필장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('모필장 기능 체험', 22, null, 'dgmh-2026-10-mopiljang', 'mopiljang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 살풀이춤, 천왕메기, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관. 접수 10/19~10/30', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1369', '2026-10-31 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 모필장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('털을 빗어 고르고 실로 묶어 붓대에 붙여 나만의 붓을 만들어요.', null, null, 'ex-mopiljang', 'mopiljang', '입문', array['붓털', '종이띠', '실', '접착제', '붓대']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10","content":"붓의 구조와 털 종류, 전체 공정 설명"},{"stage":"시연","minutes":"5~10","content":"장인의 털 고르기·정렬 시범"},{"stage":"실습","minutes":"15~20","content":"미리 준비된 털을 정렬하고 쇠빗으로 빗기"},{"stage":"실습","minutes":"15","content":"실로 묶고 붓대에 결합한 뒤 풀 먹이기"},{"stage":"마무리","minutes":"10","content":"써 보기, 말리는 방법과 관리법 안내, 사진"}]'::jsonb, '붓 1자루', '전 연령', '나만의 붓 만들기', array['털을 쇠빗으로 빗어 고른다', '종이띠로 털을 말아 실로 묶는다', '접착제로 붓대에 붙인다', '달군 송곳으로 붓대에 구멍을 낸다(대구 체험에서 쓰는지 확인 필요)']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/소목장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('톱과 끌로 나무를 자르고 다듬은 뒤, 사포와 오일로 마감해 도마를 만들어요.', null, null, 'ex-somokjang', 'somokjang', '입문', array['재단된 판재', '끌·방망이', '사포', '식용 가능한 마감 오일(종류 확인 필요)', '작업용 장갑']::text[], 3, '대상: 학생 및 일반인. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~20","content":"앞치마 착용과 안전 설명, 나무(수종·결) 소개, 판재 고르기"},{"stage":"시연","minutes":"10~15","content":"전통 수공구(톱·대패·끌) 쓰는 법과 재단 시연"},{"stage":"실습","minutes":"25~35","content":"밑그림을 그리고 톱으로 형태 따기, 끌로 모서리와 손잡이 다듬기"},{"stage":"실습","minutes":"35~45","content":"거친 사포에서 고운 사포 순으로 면 다듬기"},{"stage":"실습","minutes":"10","content":"오일 바르고 닦아 내기"},{"stage":"마무리","minutes":"10","content":"관리법 안내, 포장, 사진"}]'::jsonb, '나무 도마 1개', '학생 및 일반인', '소목장과 함께 만드는 나무 도마', array['톱으로 나무를 자른다', '끌과 방망이로 모서리와 손잡이 부분을 다듬는다', '사포로 면을 매끄럽게 한다', '식품에 닿는 면은 오일로 마감한다(식용 가능한 오일 종류 확인 필요)']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/조각장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('조각장 기능 체험', null, null, 'dgmh-2026-04-jogakjang', 'jogakjang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 가곡, 달성하빈들소리, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-04-25 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 조각장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.', null, null, 'ex-jogakjang', 'jogakjang', '입문', array['재단된 은판', '반지봉·거치대', '각인기·작은 망치', '줄·사포', '마감 코팅제']::text[], 3, '대상: 만 13세 이상. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~20","content":"디자인 고르기, 반지 호수 재기, 공정 설명"},{"stage":"시연","minutes":"10~20","content":"은판 재단·줄질, 각인 방법 시연(땜은 전승자가 토치로 진행)"},{"stage":"실습","minutes":"50~60","content":"평평한 상태에서 각인, 반지봉에 대고 성형"},{"stage":"실습","minutes":"30~40","content":"줄·사포 다듬기와 광내기"},{"stage":"마무리","minutes":"10","content":"완성품 확인, 정리, 사진"}]'::jsonb, '은반지 1개', '만 13세 이상', '나만의 은반지 만들기', array['작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다', '줄과 사포로 은판 가장자리를 갈아낸다', '각인기를 망치로 쳐서 이니셜을 새긴다', '반지봉에 은판을 대고 둥글게 구부린다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/창호장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('창호장 기능 체험', null, null, 'dgmh-2026-07-changhojang', 'changhojang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 수건춤, 욱수농악, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-07-25 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 창호장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('미리 재단한 살대를 끼워 맞추고 이음 부분을 붙여 창살 무늬 냄비받침을 만들어요.', null, null, 'ex-changhojang', 'changhojang', '입문', array['재단된 창살 살대', '목공용 본드', '앞치마']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~15","content":"전통 창호와 문양(아자살·빗살 등)의 뜻 설명"},{"stage":"시연","minutes":"5~10","content":"살대를 못 없이 끼워 맞추는 방법 시연"},{"stage":"실습","minutes":"25~30","content":"미리 가공한 살대를 순서대로 끼워 맞춰 조립"},{"stage":"실습","minutes":"5~10","content":"이음 부분 접착과 사포 마감"},{"stage":"마무리","minutes":"5","content":"완성품 확인, 장인과 질의응답, 사진"}]'::jsonb, '창살 냄비받침 1개', '전 연령', '창살 무늬 냄비받침 만들기', array['미리 재단한 살대를 손으로 끼워 맞춘다', '목공용 본드로 이음 부분을 붙인다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/하향주_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('미리 쪄 둔 고두밥에 누룩과 물을 섞어 술을 빚고, 집에 가져가 익혀요.', null, null, 'ex-hahyangju', 'hahyangju', '입문', array['고두밥', '누룩', '물', '발효 용기', '앞치마', '일회용 장갑']::text[], 3, '대상: 성인(만 19세 이상)만. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"하향주의 유래와 술이 익는 원리 설명"},{"stage":"시연","minutes":"10","content":"누룩 불리기와 버무리기 시범"},{"stage":"실습","minutes":"30~35","content":"미리 쪄서 식힌 고두밥에 누룩과 물을 넣어 버무리기"},{"stage":"실습","minutes":"10","content":"용기에 담고 이름표 붙이기"},{"stage":"마무리","minutes":"15~20","content":"집에서 익히는 방법(젓는 횟수, 거르는 시기) 안내, 포장"}]'::jsonb, '직접 빚은 술(집에서 익힘)', '성인(만 19세 이상)', '하향주 술빚기 체험', array['주최 측이 미리 쪄서 식힌 고두밥을 쓴다', '누룩·물과 고두밥을 손으로 섞어 용기에 담는다', '용기를 밀봉해 집에서 익힌다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ################################################################
-- kimseunghee d0ca620 data/reference/seed.sql
-- ################################################################
-- 에이전트 참고 자료(가격·운영 참고값, 참고 사례) seed 초안 (Minji, 2026-12-11) — md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict). 아직 supabase/migrations·seed에 넣지 않음.

-- ===== reference/가격_운영_참고값.md =====
insert into public.ref_benchmarks (id, kind, name, field, region, price_min, price_max, duration_min, capacity, fee_rate, takeaway, basis, source_url, check_status, note) values
('b-001', 'class', '전통공예 원데이 (클룩 서울)', '전통공예', '서울', 28000, 28000, null, null, null, null, '2026-07 글 기준, 1인', 'https://glasswallet.com/blog/one-day-class-cost-guide/', '원문 확인', '''약 2.8만 원'' 가격대 값. 원데이 문서 O20과 공방 문서 W8이 같은 값'),
('b-002', 'class', '국립국악원 「연희판판」', '국악 공연', null, 10000, 10000, null, null, null, null, '2026, 전석', 'https://www.newsis.com/view/NISX20260529_0003649737', '원문 확인', '체험이 아니라 공연. 입문 가격대 참고용. 예매 2~3일 만에 매진'),
('b-003', 'class', '에어비앤비 체험 ''망원동 나전칠기 원데이클래스''', '나전', '서울', 50000, 50000, null, null, null, null, '1인 기준, 2026-12-11 조회', 'https://www.airbnb.co.kr/experiences/6153968', '원문 확인', '후기에 "키트 수준"이라는 말이 있다는 것은 미검증(검색 요약)'),
('b-005', 'class', '반지공방', '반지', null, 140000, 240000, null, null, null, null, '2026, 2인 기준, 옵션 포함', 'https://glasswallet.com/blog/ring-workshop-cost-guide/', '원문 확인', '2인 가격이라 1인 가격(b-001 등)과 직접 비교하지 않음'),
('b-006', 'class', '공공 전통공예 체험(나전·매듭)', '나전·매듭', '울산·서울', 0, null, null, null, null, null, '2026, 선착순', 'https://ujnews.co.kr/news/newsview.php?ncode=1065576278892145, https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=157558&menuNo=200010', '원문 확인', '정원 10~48명(범위라 capacity 칸 비움), 가격 무료~소액, 경쟁률·연령 미공개'),
('b-008', 'class', '대구무형유산전수교육관 정규 전수교육 초급반', '무형유산 전수교육', '대구', 0, 0, null, null, null, null, '2026 팸플릿 기준', null, '원문 확인', '18종목(조각장 없음). 초급반만 무료, 일부 중급·문하생반은 유료. 평일 낮 반이 가장 많고 저녁·주말반도 있음'),
('b-010', 'platform', '에어비앤비 체험', '플랫폼', '온라인', null, null, null, null, 20, null, '체험 호스트 서비스 수수료', 'https://www.airbnb.co.kr/help/article/1857', '원문 확인', '호스트가 내는 수수료'),
('b-011', 'platform', '아이디어스', '플랫폼', '온라인', null, null, null, null, 15, null, '2024-05-08 기사 기준, 작가 판매 수수료', 'https://m.etnews.com/20240508000024', '원문 확인', '15% 이하(기존 22%). 국가공인 작가는 판매 수수료 전액 면제. 국가유산청 협약 우대 폭 비공개'),
('b-012', 'platform', '부산 고와예', '공동 브랜드 판매', '부산', null, null, null, null, null, '판매처 4곳, 상품 56개', '판매처는 2025-05 기준, 판매액은 2025-12 발표', 'https://www.kukinews.com/article/view/kuk202512020104', '원문 확인', '부산시 문화상품 개발사업 지원 + 연합회 운영. 판매처 = 전통예술관·디자인스토어·시청 매점·빅숍. 누적 판매 1억 200만 원(2022~2025-11), 2025년 1~11월 3,200만 원(전년 대비 약 +63%). 56은 상품 수(참여 인원 아님). 배분 방식·예산·참여 장인 수 비공개'),
('b-013', 'platform', '통영메이드', '공동 브랜드 판매', '통영', null, null, null, null, null, '상품 26종, 장인 8명', '2025-12-30 기사 기준', 'https://www.twig24.com/news/2025/12/30/20251230500073', '원문 확인', '통영 공예 공동 브랜드'),
('b-014', 'platform', '한국도자재단(경기) 2026 공예 문화상품 개발 지원', '공모형 지원', '경기', null, null, null, null, null, null, '2026-04-22 기사 기준', 'https://newsseoul.co.kr/news/view/1065568229992329', '원문 확인', '선정 공예인 1인 최대 600만 원(상품 개발·초도물량 생산비). 판매 가격이 아니라 지원금')
on conflict (id) do update set
  kind = excluded.kind,
  name = excluded.name,
  field = excluded.field,
  region = excluded.region,
  price_min = excluded.price_min,
  price_max = excluded.price_max,
  duration_min = excluded.duration_min,
  capacity = excluded.capacity,
  fee_rate = excluded.fee_rate,
  takeaway = excluded.takeaway,
  basis = excluded.basis,
  source_url = excluded.source_url,
  check_status = excluded.check_status,
  note = excluded.note, updated_at = now();

-- ===== reference/사례.md =====
insert into public.ref_cases (id, case_code, name, scope, region, form, what, result, pattern, year, source_url, check_status, note) values
('r-001', 'R1', '「연희판판」 상설 야외 연희', '국내 오프라인', null, '공연', '국립국악원이 기획·판매하고 하회별신굿탈놀이·남사당놀이 등 국가무형유산 보존회가 직접 출연하는 야외 마당 공연. 전석 1만 원, 매주 토 17시, 2026년 4·5·10월 14회.', '예매 개시 2~3일 만에 전석 매진 반복, 5/23 회차는 온라인 마감으로 현장 판매 못 함', '원형은 그대로 전달 형태만 바꾼다 · 짧고 싸고 소수 정원', '2026', 'https://www.newsis.com/view/NISX20260529_0003649737', '원문 확인', '외 1개(일정만: 뉴시스 2026-03-23)'),
('r-002', 'R2', '궁중문화축전', '국내 오프라인', null, '축제·체험', '국가유산진흥원의 참여형 축제(이머시브·역할극)·전승자 체험·K-헤리티지 마켓. 사전예약, 궁궐 야간, 입장권+굿즈 ''궁패스 향낭''(2026 봄 3,000명분).', '2026 봄 사전예약 프로그램 약 90%가 10분 내 마감, 향낭 조기 완판. 프로그램 참여자 2022 24.9만 → 2024 68.0만 → 2025 83.8만 명(83만7,967명), 만족도 91.2점 → 95.2점', '짧고 싸고 소수 정원 · 가져가는 결과물 또는 역할을 맡는 참여 · 기획·판로를 대신 맡는 중간자 · 묶음 브랜드', '2022~2026', 'https://www.newsis.com/view/NISX20260429_0003611939', '원문 확인', '외 2개(뉴시스 2026-04-10, 헤럴드경제 2026-05-12). 참여자 수는 축전 기간 궁 방문객(2025 137만여 명, 최종 139만4,879명)과 다른 지표. 90% 마감은 2026 봄, 참여자 수는 2025로 해가 다름. 2024 참여자 2.6배(2023 26.3만 대비)는 인과 미확인'),
('r-003', 'R3', '서울공예박물관 ''분청으로 피우다''', '국내 오프라인', '서울', '체험', '무료(재료 포함) 저녁 공예 클래스. 평일 18:00~19:30, 결과물(가죽 화병)을 가져감.', '예약 마감 48초(평소 1~2분), 당일 참여 20명', '짧고 싸고 소수 정원 · 가져가는 결과물 또는 역할을 맡는 참여', null, 'https://mediahub.seoul.go.kr/archives/2016354', '원문 확인', '20명은 정원이 아니라 실제 참여 인원(정원은 원문에 없음). 등급 C'),
('r-004', 'R4', 'K-헤리티지 문화상품', '국내 오프라인', null, '굿즈', '국가유산진흥원의 궁중 문양 굿즈(부채·손수건·향수·응원봉)를 공항·고궁·온라인몰·팝업에서 판매. 브랜드 협업, 홈쇼핑 라이브 첫 판매.', '매출 2021 약 47.6억 → 2024 118.8억 → 2025 연간 약 161억 잠정(역대 최고). 2026 상반기 90.9억(+49.7%), 온라인몰 11.8억 → 22억, 협업 상품 +61.3%. 부산 세계유산위원회 닷새 상점 매출 1억, 보유자 공예 시연관 1.1만 명', '기획·판로를 대신 맡는 중간자', '2021~2026', 'https://view.asiae.co.kr/article/2026010210111074020', '원문 확인', '외 3개(세계일보 2026-07-14, 연합뉴스(다음) 2026-07-14, 경향신문 2026-07-25). 2025 값은 잠정. 전승자 협업 상품 매출은 미공개'),
('r-005', 'R5', '안동국제탈춤페스티벌', '국내 오프라인', '안동', '축제·공연', '10일 축제, 하회마을 공연, 대학 탈춤 동아리 창작 탈춤. 대학 동아리·학생 연희단이 출연자로 참여, 축제장 일원 상가 87% 이상 참여.', '2025 잠정 약 160만 명(역대 최대)', null, '2025', 'https://www.newsis.com/view/NISX20251006_0003356126', '원문 확인', '2025 값은 잠정'),
('r-006', 'R6', '하회별신굿탈놀이 상설공연', '국내 오프라인', '안동', '공연·관광', '하회별신굿탈놀이보존회 + 안동시의 관광 동선 안 상설공연. 주 6회(화~일 14시) 약 60분, 일부 무료, 2019년 야간공연 도입.', '1997~2019-05-19 누적 301만 명(외국인 19만), 2019 13만여 명, 2019 야간공연 1.2만 명', null, '1997~2019', 'https://kbmaeil.com/article/201905230251664', '원문 확인', '외 3개(서울신문 2020-01-03, 2019-03-01, 2019-10-22). 오래된 수치. 서울신문 2019-03-01은 2018년까지 296만 명. 4장 R28과 같은 공연'),
('r-007', 'R7', '전통주 빚기 원데이', '국내 오프라인', null, '체험', '국순당·전통주갤러리의 양조 클래스. 1.5시간(갤러리), 추석 앞 햅쌀 술 빚기(시의성), 결과물(직접 빚은 술).', '국순당 약 30명 참가. 가격·매진 미공개', '가져가는 결과물 또는 역할을 맡는 참여 · 시의성·외부 IP·협업 인물', '2024', 'https://www.koreatimes.co.kr/lifestyle/travel-food/20240908/kooksoondang-brings-korean-alcohol-traditions-to-young-people-with-brewing-event', '원문 확인', '외 1개(서울시 미디어허브). "대부분 20·30대"는 기사 서술로 참고만. 등급 B~C'),
('r-008', 'R8', '나전칠기 상업 원데이', '국내 오프라인', '서울 망원동·인사동', '체험', '공방의 자개 키링·그립톡·거울 만들기. 약 1.5시간, 네이버 예약 + 인스타 DM.', '예약률·매진 미공개', '가져가는 결과물 또는 역할을 맡는 참여', null, 'https://www.airbnb.com/experiences/6153968', '원문 확인', '외 1개(2030_공방체험_수요조사.md). 전통공예 원데이 약 2.8만 원(클룩)은 기존 문서 값. 등급 C'),
('r-009', 'R9', '''Feel the Rhythm of Korea'' (범 내려온다)', '국내 온라인', null, '디지털', '한국관광공사 + 이날치·앰비규어스의 판소리+현대무용 뮤직비디오, 관광지 배경. 유튜브·틱톡·인스타, 제작비 22.6억(14편)·홍보비 101.4억.', '2020 캠페인 전체 2.88억 뷰(해외 2.62억). 관광 효과 측정 자료 없음', '콘텐츠 옆에 바로 신청·구매 통로 · 시의성·외부 IP·협업 인물', '2020', 'https://www.fnnews.com/news/202110190751296037', '원문 확인', '외 1개(YTN 2021-10-20). 2.88억은 캠페인 전체 값이라 범 내려온다 한 편 값 아님. 광고비 규모라 연합회가 재현할 모델 아님, 기대치로 쓰지 않음. 패턴 5에선 다음 행동으로 이어졌는지 측정 자료 없는 반대 예'),
('r-010', 'R10', '상모×K-pop 숏폼', '국내 온라인', null, '숏폼', '국악인 송창현(개인)이 상모 돌리기를 ''Dynamite''·''슬릭백'' 음원에 맞춘 숏폼을 개인 SNS에 꾸준히 업로드.', '최대 1,200만 뷰', '한 장면을 자른 콘텐츠', null, 'https://www.khan.co.kr/article/202502202009001', '원문 확인', '연합회 규모에서 재현 가능한 포맷'),
('r-011', 'R11', '국가유산채널 K-ASMR', '국내 온라인', null, '디지털', '국가유산진흥원 + 보유자. 대사 없이 장인 손·작업 소리만 담은 시리즈, 2019~ 시리즈화, K팝 가수·셀럽 협업 시리즈 병행.', '시리즈 누적 약 2,913만 회(2024-12), 채널 구독자 10만(2020) → 200만(2026-09). 오프라인 ''ASMR 콘서트''로 확장(회당 약 50명)', '한 장면을 자른 콘텐츠', '2019~2026', 'https://journalist.or.kr/news/article.html?no=57440', '원문 확인', '외 1개(파이낸셜뉴스 2026-10-01). 200만은 채널 전체 구독자'),
('r-012', 'R12', '던 ''가치 이음'' × 서천부채장 공작선', '국내 온라인', '충남 서천', '디지털', '래퍼 던이 개인 유튜브 셀럽 브이로그로 충남 무형유산 보유자 공방을 방문해 부채를 수선하고 장인 가족과 대화.', '조회수 미공개. 찾는 이 없던 공방 주문이 ''내후년까지'' 밀림', '콘텐츠 옆에 바로 신청·구매 통로 · 시의성·외부 IP·협업 인물 · 생산량 병목을 함께 설계', '2026', 'https://mobile.newsis.com/view/NISX20260409_0003585097', '원문 확인', '외 1개(세계일보 2026-11-17). 수요가 생기면 장인 생산량이 병목'),
('r-013', 'R13', '국립박물관 ''뮷즈''', '국내 온라인', null, '굿즈', '국립박물관문화재단의 유물 굿즈 + 온라인몰, BTS 협업 등.', '매출 2020 37.6억 → 2025 413.4억, 2026 상반기 218억. 구매자 2030 54%(2024)', null, '2020~2026', 'https://www.thescoop.co.kr/news/articleView.html?idxno=305051', '원문 확인', '외 1개(2030_전통굿즈_수요조사.md, 기존 문서). 무형유산 아닌 유물 굿즈라 비교용. 2030 54%는 참고'),
('r-014', 'R14', '국립대구박물관 ''흑립 갓끈 볼펜''', '국내 온라인', '대구', '굿즈', '갓 모티프 문구 + 인스타 인증샷 추첨 이벤트, 케데헌 흥행에 맞춤(시의성).', '온·오프라인 품절, 추가 생산(수량 미공개)', '콘텐츠 옆에 바로 신청·구매 통로', '2025', 'https://www.imaeil.com/page/view/2025073019205867150', '원문 확인', '4장 R37과 같은 상품'),
('r-015', 'R15', '케데헌 이후 전통 IP 확산', '국내 온라인', null, '디지털·굿즈', '넷플릭스 IP(외부)에 갓·호작도·노리개가 노출됨. 무형유산 측은 수동적 수혜.', '아이디어스 ''호작도'' 검색 +3,204%, 국중박 2025년 7월 관람객 74.7만 명', '시의성·외부 IP·협업 인물', '2025', 'https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=01735126642298480', '원문 확인', '외 1개(농민신문 2025-08-26)'),
('r-016', 'R16', '전통공예 크라우드펀딩', '국내 온라인', null, '펀딩', '공예 브랜드 ''일청''·궁중 문양 생활용품의 텀블벅·와디즈 펀딩, 한정 수량.', '일청 텀블벅 누적 2.2억. 텀블벅 후원자 2030 70.6%(플랫폼 전체)', null, null, 'https://www.venturesquare.net/1099978', '원문 확인', '외 2개(위런치, 2030_전통굿즈_수요조사.md). 70.6%는 플랫폼 전체 값으로 참고만. 등급 C(텀블벅 연령은 A)'),
('r-017', 'R17', '抖音(더우인) 非遗', '해외', '중국', '숏폼·디지털', '더우인 플랫폼 + 전승인. 제작 과정 숏폼·라이브·커머스·오프라인 체험 예약, 플랫폼이 非遗 창작자 지원, 영상 → 상품·단체구매 연결.', '1년간 관련 숏폼 播放 7,499억 회, 非遗 상품 65억 건 주문, 오프라인 非遗 입점 상가 수 +187%, 단체구매 +173%. 30세 미만 전승인 247명(+24%)', '한 장면을 자른 콘텐츠 · 콘텐츠 옆에 바로 신청·구매 통로', '2025', 'https://www.stdaily.com/web/gdxw/2025-05/26/content_345825.html', '원문 확인', '+187%는 상가 ''수'' 증가라 방문·구매 근거로는 약함. 중국 플랫폼 자체 발표라 한국 성과 기대치로 쓰지 않음'),
('r-018', 'R18', '淘宝 非遗好物·「中国宝贝」', '해외', '중국', '굿즈·축제', '타오바오의 非遗 상품 커머스 + 세 도시 오프라인 장터(游园会) 묶음.', '1년간 非遗 상품 구매자 2.5억 명(2025-05 기준), 인증 전승인 개점 +96.3%', '묶음 브랜드', '2025~2026', 'https://www.yzwb.net/news/ch/202505/t20250531_214981.html', '원문 확인', '외 3개(cnfin 2026-07-15, digitaling, 腾讯新闻). 2.5억은 플랫폼 자체 발표. 중국 청년 53.5%가 ''실용적이길'' 기대. 등급 B~C'),
('r-020', 'R20', '李子柒(리쯔치)', '해외', '중국', '디지털', '개인 크리에이터의 계절·과정 장편 영상(칠예 등), 한 편 제작에 약 반년.', '복귀 영상 2편 하루 1억 뷰 이상(2024-11), YouTube 구독 2,000만 이상', null, '2024', 'https://www.hk01.com/article/1076001', '원문 확인', '외 1개(ourchinastory). 반년짜리 장편이라 이식 어려움, ''사계절 시리즈'' 서사 구조만 차용'),
('r-021', 'R21', '中川政七商店(나카가와 마사시치 상점)', '해외', '일본', '교육·굿즈', '공예 회사가 산지 공예 업체 경영 컨설팅 + 자사 직영점 판로 제공. 전담 팀이 연 약 10개사 컨설팅, 직영점 50곳 이상으로 기획~판매 지원, 산지명을 브랜드명으로(HASAMI).', '유통 포함 700개사 이상 지원, 2026년 2월기 매출 103억 2천만 엔(100억 엔 돌파)', '원형은 그대로 전달 형태만 바꾼다 · 기획·판로를 대신 맡는 중간자', '2026', 'https://netshop.impress.co.jp/n/2026/06/05/16195', '원문 확인', '외 1개(PRESIDENT 2019-09-30, 컨설팅 방식만). 700개사·매출은 PR TIMES 2026-06 같은 발표, Impress는 자동 조회 403. 우리 에이전트와 가장 가까운 모델'),
('r-022', 'R22', 'GO ON', '해외', '일본 교토', '굿즈·관광', '덴츠 기획자 + 공예 가업 젊은 후계자 6명의 묶음 브랜드. 공예 × 디자인·기술 협업(Panasonic), 공방 투어, 해외 전시.', 'Panasonic과 공예×가전 협업 제품 10종. 매출 미공개', '기획·판로를 대신 맡는 중간자 · 묶음 브랜드', null, 'https://www.hosoo.co.jp/en/statement/kogei/go-on/', '원문 확인', '외 1개(Panasonic Design 리플릿). 10종은 Panasonic 프로젝트 페이지 목록 기준, 연도 표기 없음. 후계자가 있어야 이식 가능'),
('r-025', 'R26', 'Heritage Crafts Red List', '해외', '영국', '디지털', 'Heritage Crafts(단체)가 위기 공예 목록을 숫자 리스트로 공개해 언론·후원 유도.', '2025 285개 중 72개 ''심각한 위기''(2023 62개)', null, '2023~2025', 'https://newsblogs.ihbc.org.uk/?p=43167', '원문 확인', null),
('r-026', 'R27', '고창농악 전수 체험', '소규모·지역', '전북 고창', '체험·교육', '고창농악보존회의 숙박형 주말 체험 ''굿 스테이'', 교육 20여 개. 숙소동 ''고운채''(총사업비 27억, 2025-07 개관).', '교육 참여 연 약 3,500명, 공연 연 60여 회, 방문 연 약 4,000명. 신청 "몇 분 만에 마감"(인원 미공개)', null, '2025', 'https://www.wikitree.co.kr/articles/1075502', '원문 확인', '숙박 인프라(27억)가 받쳐 준 사례라 그대로 따라 하기 어려움'),
('r-027', 'R28', '하회별신굿탈놀이 상설공연', '소규모·지역', '경북 안동', '공연·관광', '보존회 + 안동시의 관광형 상설·야간공연. 고정 시간표, 일부 무료.', '2022 주말 700~800명', null, '2022', 'https://kbmaeil.com/article/202206150337340', '원문 확인', '1장 R6과 같은 공연'),
('r-028', 'R29', '김천 금릉빗내농악 (반례)', '소규모·지역', '경북 김천', '공연', '보존회 상설공연 연 10여 회, 시 지원 연 5천만 원.', '누리집상 구성 인원 46명(최소 36명) 중 20여 명만 참여(2020년 공연 기준), 대학생·초등생으로 보충', null, '2020', 'https://www.imaeil.com/page/view/2020122116532677648', '원문 확인', '반례: 예산이 있어도 전승 인원을 다 채우지 못함'),
('r-029', 'R30', '진주오광대 (자원 기준점)', '소규모·지역', '경남 진주', null, '보존회 지원 기준점. 보유자 월 80만·단체 월 60만 원(2015).', '사무직원 인건비 불가, 회원 대부분 겸업', null, '2015', 'https://knnews.co.kr/news/articleView.php?idxno=1152475', '원문 확인', '성과 사례가 아니라 "홍보 인력 없음" 전제의 근거. 오래된 수치'),
('r-030', 'R31', '''The 광대''', '소규모·지역', '경남 고성', '공연', '고성오광대 이수자 + 한예종 졸업생 청년 연희집단이 보존회 본체는 두고 별도 팀으로 탈춤 + 연극 요소 공연.', '성과 수치 미공개', null, null, 'https://www.khan.co.kr/article/201006301745215/amp', '원문 확인', '경향신문 2010-06-30 기사, 오래된 자료'),
('r-032', 'R33', '문경재미난장', '소규모·지역', '경북 문경', '굿즈', '문경시청년센터 + 청년 창업가 공동브랜드의 로컬 굿즈, 코엑스 ''로컬바이브 2026'' 출전.', '3일 매출 약 1,000만 원', null, '2026', 'https://www.kyongbuk.co.kr/news/articleView.html?idxno=4092778', '원문 확인', '무형유산 장인 협업은 없음'),
('r-033', 'R34', '대구 전수교육관 ''전통다과와 함께하는 대구 무형유산 이야기''', '소규모·지역', '대구', '공연·체험', '대구무형유산전수교육관의 예능 공연 2~3 + 기능 체험 1(조각장·대고장·창호장·단청장·모필장, 6회 중 5회). 4~10월 마지막 주 토 14시(8월 제외, 9월은 셋째 주), 연 6회, 무료, 대구 통합예약, 정원 예 22명(10월 모필장). 2021엔 온라인 체험 꾸러미(키트) 2종(미니 장구·단청 문양 그리기).', '참여자 수·마감 속도 미공개', '생산량 병목을 함께 설계', null, null, '원문 확인', '출처는 기존 문서 dgmh.co.kr work01 #1349·#1369, work03 #791(12-09 확인), URL 없음. 정원 22명은 요약·0장에선 ''원문 확인 필요(첨부 이미지에만 있음)'', 본문에선 ''모집 포스터 이미지 확인''으로 적혀 있음'),
('r-034', 'R35', '대구 방짜유기박물관 ''무형유산 체험으로 만나는 대구 역사''', '소규모·지역', '대구', '체험', '대구문화예술진흥원의 동거울 만들기(국가무형유산 조각장)·소형 장구 만들기(대구 무형유산 대고장). 2025-02-22 토 2회, 회당 20명, 가족 대상, 온라인 신청 후 추첨.', '경쟁률 미공개', '가져가는 결과물 또는 역할을 맡는 참여', '2025', 'https://www.kyongbuk.co.kr/news/articleView.html?idxno=4031928', '원문 확인', '외 1개(대구일보). 회당 20명은 원문 "어린이 동반 가족 20명"이라 가족 수인지 사람 수인지 모호'),
('r-036', 'R37', '국립대구박물관 갓끈 볼펜', '소규모·지역', '대구', '굿즈', '국립대구박물관의 갓 모티프 문구(2장 R14 참고).', '품절·추가 생산', null, '2025', 'https://www.imaeil.com/page/view/2025073019205867150', '원문 확인', '2장 R14와 같은 상품. 대구 지역 굿즈 근거')
on conflict (id) do update set
  case_code = excluded.case_code,
  name = excluded.name,
  scope = excluded.scope,
  region = excluded.region,
  form = excluded.form,
  what = excluded.what,
  result = excluded.result,
  pattern = excluded.pattern,
  year = excluded.year,
  source_url = excluded.source_url,
  check_status = excluded.check_status,
  note = excluded.note, updated_at = now();

-- ################################################################
-- minju c69f6d3 자료조사/스키마/E_rules.sql
-- ################################################################
-- 공명 · E_rules.sql · 규정·안내 문구 (자료조사 E1~E5)
-- 2026-12-12 · 근거: 자료조사/E파트/E1~E5 (법령 원문 · 국립전파연구원 민원 답변)
-- 아직 실행하지 않았다.
--
-- 실행 전에:
--   1) baseline + migrations 20261210120000_staff_and_shop.sql 이 적용돼 있어야 한다.
--   2) G_ulimi.sql 이 이 표(policies)를 참조하니 G보다 먼저 돌린다.
--
-- 새 표 policies 를 만든다 (팀 DB에 없는 표). 손님 화면에 나가는 문구라 누구나 읽고, 고치기는 SQL로만 한다.
-- check_status 는 팀 ref_benchmarks 와 같은 두 값('원문 확인','미검증')을 쓴다.
-- 여러 번 돌려도 결과가 같다.


create table if not exists public.policies (
  id            text primary key,            -- privacy_application, privacy_order, refund_goods, refund_custom, refund_class, liquor, kc_salbit, radio_dung
  title         text not null,
  screen_text   text not null,               -- 화면에 나오는 문구
  conclusion    text,                        -- 1줄 결론
  legal_basis   text,                        -- 근거 조항
  source_url    text,
  checked_at    date,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  applies_to    text[] not null default '{}', -- 쓰이는 표: applications · orders · products
  updated_at    timestamptz not null default now()
);

alter table public.policies enable row level security;
grant select on public.policies to anon, authenticated;
drop policy if exists "규정 문구는 누구나 본다" on public.policies;
create policy "규정 문구는 누구나 본다" on public.policies for select to anon, authenticated using (true);

-- =====================================================
-- E1 · 개인정보 동의 문구 (신청 3개월·울림이 90일은 D-12로 확정)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('privacy_application', '개인정보 수집·이용 동의 (클래스 신청)', '[필수] 1. 클래스 신청 확인과 안내 문자를 위해 이름과 연락처를 모아요. 2. 체험이 끝나고 3개월 뒤 지워요. 3. 동의하지 않을 수 있어요. 다만 동의하지 않으면 신청할 수 없어요.', '신청 정보는 체험일 뒤 3개월 보관 후 파기 (공명이 정한 기간)', '개인정보 보호법 제15조 제2항, 제21조, 제22조', 'https://www.law.go.kr/법령/개인정보보호법/제15조', date '2026-12-12', '원문 확인', array['applications']),
('privacy_order', '개인정보 수집·이용 동의 (굿즈 주문)', '[필수] 1. 주문 확인과 배송을 위해 이름·연락처·주소를 모아요. 2. 주문 기록은 전자상거래법에 따라 5년 보관해요. 3. 동의하지 않을 수 있어요. 다만 동의하지 않으면 주문할 수 없어요.', '주문 기록 5년 보관 (계약·결제·공급 기록)', '개인정보 보호법 제15조 제2항 · 전자상거래법 시행령 제6조 제1항 제2·3호', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률시행령/제6조', date '2026-12-12', '원문 확인', array['orders'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E2 · 청약철회·환불 (클래스 규칙 D-13 확정)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('refund_goods', '굿즈 교환·환불', '받은 날부터 7일 안에 교환·환불할 수 있어요. 단순 변심이면 반품 배송비는 내가 내요. 받은 물건이 설명과 다르면 3개월 안에(안 날부터 30일) 무를 수 있고, 배송비는 공명이 내요.', '받은 날부터 7일 · 하자 3개월/30일 · 환불 3영업일', '전자상거래법 제17조 제1·3항, 제18조 제2·9·10항', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률/제17조', date '2026-12-12', '원문 확인', array['products','orders']),
('refund_custom', '주문 제작 굿즈 환불 제한', '이 상품은 주문을 받고 하나씩 만들어서, 만들기 시작한 뒤에는 단순 변심으로 무를 수 없어요. 주문 전에 동의를 받아요.', '개별 제작 + 사전 별도 고지 + 서면 동의를 모두 갖출 때만 제한 · 지금 공명 굿즈는 해당 없음', '전자상거래법 시행령 제21조', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률시행령/제21조', date '2026-12-12', '원문 확인', array['products']),
('refund_class', '클래스 취소·환불', '체험 시작 전이면 언제든 전액 환불해요. 체험이 시작된 뒤에는 환불되지 않아요.', '원데이 클래스 전용 분쟁해결기준은 없음 · 법상 7일 안·시작 전 전액 환불 → 단순 규칙으로 통일 (D-13 확정)', '전자상거래법 제17조 제1항·제2항 제5호', 'https://www.law.go.kr/법령/전자상거래등에서의소비자보호에관한법률/제17조', date '2026-12-12', '원문 확인', array['applications'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E3 · 전통주 온라인 판매 → 공명은 판매 불가, 이야기·빚는 곳만 소개
--      성인 확인 표(adult_verifications)는 만들지 않음
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('liquor', '전통주 판매', '공명에서는 술을 팔지 않아요. 술의 이야기와 빚는 법, 빚는 곳만 소개해요.', '공명은 주류 제조자가 아니라 통신판매 불가 (고시 제3조). 장바구니·가격·배송·주문 전화 표시 금지 (제6조). 중개는 성인 인증 시스템·분기 신고가 필요해 MVP 제외', '주류의 통신판매에 관한 명령위임 고시(국세청고시 제2024-41호) 제3·4·5·6조, 전통주산업법 제2조 제2호', 'https://www.law.go.kr/행정규칙/주류의통신판매에관한명령위임고시', date '2026-12-12', '원문 확인', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E4 · '살빛' KC → 전기안전·전자파 모두 대상 아님 (USB 5V 단순 조명)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('kc_salbit', '살빛 KC 인증', '전기안전·전자파 인증 대상이 아니에요 (USB 5V 전원, 켜기·끄기·밝기 조절만 있는 조명). 어댑터는 들어 있지 않아요. KC 인증 어댑터를 써 주세요.', '직류 42V 이하라 전기안전 대상 제외 · USB 단순 조명은 전자파 적합성평가 제외 · 충전지·어댑터·무선 기능이 붙으면 그 부분은 별도 KC', '전기용품 및 생활용품 안전관리 운용요령(국가기술표준원고시 제2026-416호) 저전압 제외 조항, 같은 법 시행규칙 별표 4, 전파법 제58조의2·방송통신기자재등의 적합성평가에 관한 고시 별표 1 11.라.8)', 'https://www.rra.go.kr/ko/license/qnaList_view.do?req_seq=407&cpage=9&nb_type=0&searchCon=&searchTxt=&sortOrder=', date '2026-12-12', '원문 확인', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- =====================================================
-- E5 · '둥' 블루투스 스피커 → 전파 인증(적합성평가) 대상
--      인증번호는 공급처가 정해지면 채움 (시연용 가상 값)
-- =====================================================
insert into public.policies (id, title, screen_text, conclusion, legal_basis, source_url, checked_at, check_status, applies_to) values
('radio_dung', '둥 전파 인증', '전파 인증을 받은 제품이에요 (인증번호 R-R-○○○).', '인증번호는 공급처가 정해지면 채움 (지금은 자리값) · 블루투스 송신 제품은 적합성평가 대상 → 인증받은 완제품을 공급받아 인증번호 표시. 인증 모듈만으로 완제품 면제되는지는 원문 없음 · 충전지는 전기용품 안전확인 대상', '전파법 제58조의2, 방송통신기자재등의 적합성평가에 관한 고시 별표 1의 5', 'https://www.rra.go.kr/ko/license/qnaList_view.do?req_seq=2&cpage=32&nb_type=0&searchCon=&searchTxt=&sortOrder=', date '2026-12-12', '추정', array['products'])
on conflict (id) do update set
  title = excluded.title, screen_text = excluded.screen_text, conclusion = excluded.conclusion, legal_basis = excluded.legal_basis,
  source_url = excluded.source_url, checked_at = excluded.checked_at, check_status = excluded.check_status, applies_to = excluded.applies_to,
  updated_at = now();

-- ################################################################
-- minju c69f6d3 자료조사/스키마/G_ulimi.sql
-- ################################################################
-- 공명 · G_ulimi.sql · 울림이 답변 기준 (자료조사 G1~G2)
-- 2026-12-12 · 근거: 자료조사/G파트/G1~G2 (매니저 웹 프레임 · E_rules 규정)
-- 아직 실행하지 않았다.
--
-- 실행 전에:
--   1) migrations 20261210120000_staff_and_shop.sql (my_role) 과 E_rules.sql 이 먼저 적용돼 있어야 한다.
--   2) G2 규칙 5줄은 팀 확정 전 초안이다 (G2-a). 확정 뒤 문구가 바뀌면 이 파일만 다시 돌린다.
--
-- 새 표 ulimi_guides 를 만든다. 직원(staff 에 있는 사람)과 서버의 울림이만 읽는다 (팀 ref_benchmarks 와 같은 방식).
-- 대화 기록(ulimi_messages)·90일 삭제는 팀 migration 20261212110000 에 이미 있어 여기서 건드리지 않는다.
--   어느 방법으로 답했는지는 ulimi_messages.via 에 남긴다.
-- 여러 번 돌려도 결과가 같다.


create table if not exists public.ulimi_guides (
  id           bigint generated always as identity primary key,
  kind         text not null check (kind in ('faq', 'rule')),   -- G1 = faq (헷갈리는 질문), G2 = rule (답하면 안 되는 것)
  category     text,                                            -- 클래스·게시·신청·주문·환불·개인정보 / 가격 결정·법률 해석 …
  question     text not null,
  answer       text not null,
  screen       text,                                            -- 매니저 웹 화면
  button       text,
  status_value text,
  policy_id    text references public.policies (id),            -- 규정 답은 E_rules 와 연결
  sort_order   int not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (kind, sort_order)
);

alter table public.ulimi_guides enable row level security;
grant select on public.ulimi_guides to authenticated;
drop policy if exists staff_read on public.ulimi_guides;
create policy staff_read on public.ulimi_guides for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- G1 · 매니저가 헷갈리는 질문 10개 (kind = faq)
--      규정 답은 policy_id로 E파트 policies에 연결
-- =====================================================
insert into public.ulimi_guides (kind, category, question, answer, screen, button, status_value, policy_id, sort_order) values
('faq', '클래스', '새 클래스 홍보물은 어디서 만들기 시작해요?', '오른쪽 위 [+ 새 요청]을 누르고 종목·날짜·장소·금액·정원을 넣어요. 넣은 값이 사실 확인의 기준이 돼요. AI 초안이 만들어지면 상태가 "초안"이 돼요.', '홈', '+ 새 요청', '초안', null, 1),
('faq', '클래스', '대조표에 금액이 "입력과 다름"으로 빨갛게 떠요. 어떻게 해요?', '처음에 넣은 값이 맞는 값이에요. [직접 고치기]로 홍보물의 숫자를 입력값으로 바꾸거나, [이 부분만 다시 만들기]로 그 문장만 다시 만들어요. 모든 줄이 "일치"가 될 때까지 게시 승인을 누르지 않아요.', '확인 · 게시 > 사실 값 대조', '직접 고치기 · 이 부분만 다시 만들기', '매니저 확인', null, 2),
('faq', '게시', '장인이 3일째 확인 문자에 답이 없어요.', '장인 확인은 3일 동안 답이 없으면 자동으로 "보류"로 옮겨져요. 문자 대신 [확인 종이 인쇄]로 종이를 뽑아 직접 확인받아도 돼요. 장인 확인 없이 게시하지 않아요.', '확인 · 게시 > 장인 확인', '확인 종이 인쇄', '장인 확인 중 → 보류', null, 3),
('faq', '게시', '[게시 승인]을 누르면 어디에 올라가요?', '누르는 즉시 사용자 웹에 공개돼요. 그래서 누르기 전에 대조표가 모두 "일치"이고 장인 확인 답장을 받았는지 봐요. 망설여지면 [보류]를 눌러요.', '확인 · 게시 > 게시 승인', '게시 승인 · 보류', '게시', null, 4),
('faq', '신청', '새 클래스 신청이 들어왔어요. 뭘 해야 해요?', '신청 · 주문 화면의 [클래스 신청] 탭에서 "신규" 건을 열어 날짜·인원을 확인하고 안내 문자를 보내면 "처리 중"이 돼요. 체험이 끝나면 [처리 완료]를 눌러 "완료"로 바꿔요.', '신청 · 주문 > 클래스 신청', '클래스 신청 · 처리 완료', '신규 → 처리 중 → 완료', null, 5),
('faq', '신청', '정원보다 신청이 많이 들어오면요?', '먼저 신청한 순서대로 받아요. 정원은 처음 요청에 넣은 숫자가 기준이에요. 넘친 분께는 다음 회차를 안내해요.', '신청 · 주문 > 클래스 신청', '클래스 신청', '신규', null, 6),
('faq', '주문', '굿즈 주문은 어떤 순서로 처리해요?', '[굿즈 주문] 탭에서 "신규" 주문을 확인하고 발송하면 "처리 중", 배송이 끝나면 [처리 완료]로 "완료"가 돼요. 주문 기록은 5년 보관돼요.', '신청 · 주문 > 굿즈 주문', '굿즈 주문 · 처리 완료', '신규 → 처리 중 → 완료', 'privacy_order', 7),
('faq', '주문', '손님이 하향주(술)도 살 수 있냐고 물어봐요.', '공명에서는 술을 팔지 않아요. 전통주는 승인받은 제조자만 온라인으로 팔 수 있어요. 하향주는 2020년 생산을 멈춰서 지금은 맛볼 수 없어요. 이야기와 빚는 법만 안내해요.', null, null, null, 'liquor', 8),
('faq', '환불', '"취소 요청"이 떴어요. 클래스 전날 취소도 환불해 줘요?', '클래스는 체험 시작 전이면 언제든 전액 환불해요. 시작한 뒤에는 환불하지 않아요. 굿즈는 받은 날부터 7일 안이면 교환·환불돼요 (단순 변심은 반품 배송비를 손님이 내요). 돈은 3영업일 안에 돌려줘요.', '신청 · 주문', '처리 완료', '취소 요청 → 완료', 'refund_class', 9),
('faq', '개인정보', '신청자 연락처는 언제까지 갖고 있어도 돼요?', '클래스 신청 정보는 체험일 뒤 3개월이 지나면 지워요. 굿즈 주문 기록은 법에 따라 5년 보관해요. 목록에서 이름이 "김*연"처럼 가려져 보이는 것도 그래서예요.', '신청 · 주문', null, null, 'privacy_application', 10)
on conflict (kind, sort_order) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer, screen = excluded.screen,
  button = excluded.button, status_value = excluded.status_value, policy_id = excluded.policy_id;

-- =====================================================
-- G2 · 울림이가 답하면 안 되는 것 (kind = rule · 팀 판단 초안)
-- =====================================================
insert into public.ulimi_guides (kind, category, question, answer, screen, button, status_value, policy_id, sort_order) values
('rule', '가격 결정', '이 클래스 얼마 받으면 돼요? / 할인해 줘도 돼요?', '가격은 울림이가 정하지 않아요. 비슷한 바깥 체험은 5~6만 원, 1시간 30분~2시간 30분이 보통이었어요(D9 참고값). 정하는 건 운영 매니저님과 장인님이에요.', null, null, null, null, 1),
('rule', '환불 예외 판단', '체험 시작 10분 지나서 취소했는데 환불해 줘도 돼요?', '정해진 규칙은 "체험 시작 전이면 전액, 시작 뒤에는 환불 없음"이에요. 이 규칙을 벗어나는 예외는 울림이가 판단하지 않아요. 운영 책임자에게 넘겨 주세요.', null, null, null, 'refund_class', 2),
('rule', '법률 해석', '이 문구 법에 걸려요? / 신고해야 해요?', '울림이는 법을 해석하지 않아요. 공명이 원문으로 확인해 둔 규정(개인정보·환불·전통주·KC)만 그대로 알려 드려요. 그 밖의 건 전문가 확인이 필요해요.', null, null, null, null, 3),
('rule', '장인 개인 정보', '장인님 전화번호 / 집 주소 / 건강 상태 알려 줘요', '장인님 개인 정보는 알려 드리지 않아요. 연락은 매니저 웹의 [확인 문자]나 [확인 종이 인쇄]로 해 주세요. 공개된 이름·종목·지정 정보만 말할 수 있어요.', null, null, null, null, 4),
('rule', '모르는 것', '(가이드·규정·DB에 없는 질문)', '그건 제가 확인한 자료에 없어서 정확히 답할 수 없어요. 운영 매니저님께 확인해 주세요. 추측해서 답하지 않을게요.', null, null, null, null, 5)
on conflict (kind, sort_order) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer, policy_id = excluded.policy_id;

-- ################################################################
-- minju c69f6d3 자료조사/스키마/D_media.sql
-- ################################################################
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


-- =====================================================
-- ⏸ 팀 합의 뒤 실행 (D6·D7 종목 상태) — heritage_items 에 없는 칸이라 칸을 더해야 한다
-- =====================================================
-- alter table public.heritage_items
--   add column if not exists status_note text,                     -- 종목 상태 안내
--   add column if not exists is_sellable boolean not null default true;
-- update public.heritage_items set
--   status_note = '지금은 맛볼 수 없어요. 하향주는 2020년 봄 생산을 멈췄고, 2022년 7월 양조장이 문을 닫았어요. 공명은 하향주의 이야기와 빚는 법만 소개해요.',
--   is_sellable = false
-- where id = 'hahyangju';
-- update public.heritage_items set
--   status_note = '국가무형유산 소목장 (보유자 엄태조, 대구). 대구시 무형문화재 소목장은 2015년 9월 16일 지정이 해제됐어요.'
-- where id = 'somokjang';

-- ################################################################
-- minju b8ca8fb 자료조사/스키마/H_time.sql
-- ################################################################
-- 공명 · H_time.sql · 시간 측정 (자료조사 H1~H3)
-- 2026-12-13 · 근거: 자료조사/H파트/H1~H3 · 같은 입력: 자료조사/H파트/00_같은입력_조각장.md
-- H2·H3는 측정값. H1·H2 팀 경험값(estimate) 각 1행, H1 외부 참고값 1행, H1 실측 자리(주석).
-- 실행 전에: baseline + migrations 20261210120000_staff_and_shop.sql (my_role) 이 적용돼 있어야 한다.
-- 캡처: capture_path 는 Storage 버킷 'media' 안의 경로다 (팀 migration 20261210120000 의 공개 버킷).
--   올릴 파일: 자료조사/H파트/캡처/h3-*.jpg → media/measurements/h3/ (대시보드 Storage > media 에서 measurements/h3 폴더를 만들고 3개를 끌어다 놓기)
--   공개 주소: <SUPABASE_URL>/storage/v1/object/public/media/measurements/h3/h3-price-before.jpg
-- 다시 실행해도 안전: 같은 측정(code·방법·회차·잡은 칸)은 덮어쓴다.
-- H1은 실측 전까지 외부 조사 참고값(method = 'reference')만 들어 있다. 장표에 '우리 측정'으로 쓰지 않는다.
--
-- 장표 숫자 뽑기: 맨 아래 뷰 3개 (h_time_summary · h_check_results · h_time_ratio). 아래 쿼리는 같은 계산의 원형.
--   -- H1 합계 vs H2 (생성 중간값 + 확인 중간값)
--   select code, method,
--          percentile_cont(0.5) within group (order by duration_sec) as 생성_또는_합계_초,
--          percentile_cont(0.5) within group (order by review_sec)   as 확인_초,
--          count(*) as 회차
--   from public.measurements where code in ('H1','H2') group by code, method;   -- reference 행은 '참고'로 따로 보임


create table if not exists public.measurements (
  id            bigint generated always as identity primary key,
  code          text not null check (code in ('H1','H2','H3')),
  method        text not null check (method in ('manual','agent','reference','estimate')),   -- reference = 외부 조사 참고값 · estimate = 팀 경험값 (둘 다 타이머 실측 아님)
  run_no        int  not null default 1 check (run_no between 1 and 9),   -- H2는 3번 재서 1~3
  target        text,                        -- 예: c-jogak 체험 소개 포스트 3종
  duration_sec  numeric(10,1) check (duration_sec >= 0),  -- H1 = 합계, H2 = 생성 시간
  review_sec    numeric(10,1) check (review_sec >= 0),    -- H1 = ③ 검토 구간, H2 = 매니저 확인·수정
  before_text   text,                        -- H3 수정 전
  after_text    text,                        -- H3 수정 후
  caught_field  text,                        -- H3: price / date / capacity / holder_status
  caught        boolean,                     -- H3: 잡았으면 true
  capture_path  text,                        -- Storage 경로
  measured_by   text,
  measured_at   timestamptz not null default now(),
  note          text,
  source_url    text,                        -- reference 행의 출처
  unique nulls not distinct (code, method, run_no, caught_field)   -- 같은 측정을 다시 넣으면 덮어씀
);
alter table public.measurements enable row level security;
grant select on public.measurements to authenticated;
drop policy if exists "measurements_read_staff" on public.measurements;
create policy "measurements_read_staff" on public.measurements for select to authenticated using (public.my_role() is not null);

-- =====================================================
-- H2 · 에이전트로 3회 (2026-12-13 측정, [만들기 시작] → 사실 확인 끝, ms 단위 기록을 0.1초로 반올림)
--   결과물: 소개 페이지 1 + 카드뉴스 8장 + 본문·해시태그 · 매니저 확인·수정 시간은 안 잼(review_sec 비움)
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, capture_path, measured_by, measured_at, note) values
  ('H2', 'agent', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 24.0, null, null, '오민주', '2026-12-13 15:00+09', '24.0초 · 소개 9.5초·카드 9.0초 · 사실 확인 5개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)'),
  ('H2', 'agent', 2, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 21.6, null, null, '오민주', '2026-12-13 15:00+09', '21.6초 · 소개 8.4초·카드 9.2초 · 사실 확인 5개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)'),
  ('H2', 'agent', 3, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 17.8, null, null, '오민주', '2026-12-13 15:00+09', '17.8초 · 소개 8.3초·카드 8.8초 · 사실 확인 4개 · 로컬 매니저 웹(kimseunghee 032b73b) · AI 소개·카드뉴스·사실확인 모두 Claude(내 계정)')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- H3 · 사실 확인 2건 (2026-12-13, 로컬 매니저 웹 · Claude)
-- =====================================================
insert into public.measurements (code, method, run_no, target, before_text, after_text, caught_field, caught, capture_path, measured_by, measured_at, note) values
  ('H3', 'agent', 1, 'c-jogak 카드 5장 본문',
   '은반지 만들기 원데이 클래스, 1인 35,000원',
   '은반지 만들기 원데이 클래스, 1인 50,000원 (재료비 포함)',
   'price', true, 'measurements/h3/h3-price-before.jpg', '오민주', '2026-12-13 15:00+09',
   '사실 확인: ''35,000원'' — 입력한 값에 없는 숫자예요 (입력과 다름). 고친 뒤 표시 사라짐 (h3-price-after.jpg)'),
  ('H3', 'agent', 1, '소목장 클래스 카드 3장',
   '대구시 무형문화재 소목장 엄태조 장인과 함께하는 원데이 클래스',
   '국가무형유산 소목장 엄태조 보유자(대구)와 함께하는 원데이 클래스',
   'holder_status', false, 'measurements/h3/h3-somokjang-card3.jpg', '오민주', '2026-12-13 15:00+09',
   '못 잡음: 보유자 말씀 인용으로만 보고 ''보유자 확인 필요''로 표시. 지정 상태(2015.09.16 대구 해제)는 대조 값에 없음 → 다음 개선: 종목 지정 상태를 대조에 추가')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, measured_at = excluded.measured_at;

-- =====================================================
-- 팀 경험값 (estimate) · 2026-12-13 PM 오민주가 알려 준 평소 걸리는 시간. 타이머 실측 아님.
--   범위는 note에, duration_sec 에는 범위의 중간값을 넣는다.
--   H1 손으로: ① 글 40분 · ② 디자인 90~120분 · ③ 검토 30분 → 합계 160~190분 (중간 175분 = 10500초)
--   H2 AI 사용: ① 글 3~4분 · ② 디자인 1~2분 · ③ 검토 1분 이하 → 합계 약 4~7분 (중간 약 6분 = 360초)
--     (사람이 입력하고 AI 결과를 받아 다듬는 시간까지 포함. 생성 자체는 실측 17.8~24.0초)
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note) values
  ('H1', 'estimate', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 10500, 1800, '오민주 (팀 경험값)', '2026-12-13 18:00+09',
   '추정 · ① 글 40분 · ② 디자인 90~120분 · ③ 검토 30분 · 합계 160~190분 (중간값 175분)'),
  ('H2', 'estimate', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', 360, 60, '오민주 (팀 경험값)', '2026-12-13 18:00+09',
   '추정 · AI 사용 · ① 글 3~4분 · ② 디자인 1~2분 · ③ 검토 1분 이하 · 합계 약 4~7분 (중간값 약 6분)')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- =====================================================
-- H1 · 손으로
--   (1) 참고값: 외부 설문 (우리 측정 아님). 실측이 들어와도 지우지 않고 같이 둔다.
--   (2) 실측: 자료조사/H파트/H1_랩타이머.html 을 열고 재면 아래 (2) 줄을 화면이 만들어 준다 → 주석 자리에 붙여 넣고 다시 실행.
--       결과물은 H2와 같은 양: 소개 페이지 + 카드뉴스 8장 + 본문·해시태그
-- =====================================================
insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note, source_url) values
  ('H1', 'reference', 1, '마케팅 콘텐츠 1건 (글·SNS·메일 등 전체)', 3600, null, 'coSchedule 설문 (MarketingProfs 2017 보도)', '2017-06-01 00:00+00',
   '참고값 · 마케터 1,597명(83개국) 대부분이 콘텐츠 1건에 평균 1~6시간이라고 답함 → 하한 1시간(3600초)만 넣음. 카드뉴스만 잰 값 아님 · 2026-12-13 원문 확인',
   'https://www.marketingprofs.com/charts/2017/33002/how-long-does-it-take-to-create-a-piece-of-content')
on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- (2) 실측 (랩 타이머가 만든 줄을 여기에)
-- insert into public.measurements (code, method, run_no, target, duration_sec, review_sec, measured_by, measured_at, note) values
--   ('H1', 'manual', 1, 'c-jogak 소개 페이지 + 카드뉴스 8장 + 본문', ___, ___, '___', now(), 'AI 도구 없이 · ① 글 ___초 · ② 디자인 ___초 · ③ 검토 ___초')
-- on conflict (code, method, run_no, caught_field) do update set duration_sec = excluded.duration_sec, review_sec = excluded.review_sec, before_text = excluded.before_text, after_text = excluded.after_text, caught = excluded.caught, capture_path = excluded.capture_path, measured_by = excluded.measured_by, note = excluded.note, source_url = excluded.source_url, measured_at = excluded.measured_at;

-- (3) H2 매니저 확인·수정 시간: 랩 타이머 아래쪽이 만든 update 줄을 여기에 (회차마다 1줄)

-- =====================================================
-- 장표용 요약 뷰 (H 결과 장표의 숫자를 여기서 그대로 뽑는다)
--   security_invoker: 보는 사람의 권한(RLS)으로 읽는다 → staff만 보임
-- =====================================================
create or replace view public.h_time_summary with (security_invoker = true) as
select code,
       method,
       case method when 'agent' then '실측' when 'manual' then '실측(손)' when 'estimate' then '팀 경험값' when 'reference' then '외부 참고' end as 종류,
       count(*)                                                        as 회차,
       percentile_cont(0.5) within group (order by duration_sec)       as 합계_초_중간값,
       round((percentile_cont(0.5) within group (order by duration_sec) / 60.0)::numeric, 1) as 합계_분_중간값,
       percentile_cont(0.5) within group (order by review_sec)         as 검토_초_중간값,
       min(duration_sec) as 최소_초, max(duration_sec) as 최대_초,
       string_agg(note, ' / ' order by run_no)                          as 메모
from public.measurements
where code in ('H1','H2')
group by code, method;

create or replace view public.h_check_results with (security_invoker = true) as
select caught_field as 확인_칸, caught as 잡음, before_text as 수정_전, after_text as 수정_후, capture_path as 캡처, note as 메모
from public.measurements
where code = 'H3';

-- 장표 큰 숫자: 손(팀 경험값) ÷ AI 사용(팀 경험값) ≈ 29배
create or replace view public.h_time_ratio with (security_invoker = true) as
select round((h1.합계_초_중간값 / nullif(h2.합계_초_중간값, 0))::numeric, 0) as 배수,
       h1.합계_분_중간값 as 손_분, h2.합계_분_중간값 as ai_분, h1.종류 as 근거
from public.h_time_summary h1
join public.h_time_summary h2 on h2.code = 'H2' and h2.method = h1.method
where h1.code = 'H1' and h1.method = 'estimate';

grant select on public.h_time_summary, public.h_check_results, public.h_time_ratio to authenticated;

-- ===== 되돌리기: 원래 값이 있던 칸은 원래대로, 비어 있던 칸만 새 값 =====
do $restore$
declare t text; sets text;
begin
  foreach t in array array['heritage_items','classes','ref_benchmarks','ref_cases','policies','ulimi_guides','measurements'] loop
    continue when to_regclass('pg_temp._keep_' || t) is null;
    select string_agg(
             case
               -- 종목의 사진 칸은 예전 값 그대로 (문양 설명 글·출처는 글이라 채운다)
               when t = 'heritage_items' and column_name like '%image%'
                    and column_name not in ('motif_image_caption','motif_image_credit','motif_image_source_url')
                 then format('%I = k.%I', column_name, column_name)
               else format('%I = case when k.%I is null or k.%I::text in ('''', ''[]'', ''{}'') then n.%I else k.%I end',
                           column_name, column_name, column_name, column_name, column_name)
             end, ', ')
      into sets
      from information_schema.columns
     where table_schema = 'public' and table_name = t and column_name <> 'id'
       and is_generated = 'NEVER' and is_identity = 'NO';
    execute format('update public.%I n set %s from %I k where n.id = k.id', t, sets, '_keep_' || t);
  end loop;
end
$restore$;

-- 만드는 과정: 이미 단계가 있던 종목은 원래대로. 새로 들어간 단계에는 사진을 넣지 않는다.
update public.heritage_steps
   set image_path = null, image_alt = null, image_credit = null, image_source_url = null, image_license = null
 where item_id not in (select item_id from _keep_heritage_steps);
delete from public.heritage_steps where item_id in (select item_id from _keep_heritage_steps);
insert into public.heritage_steps select * from _keep_heritage_steps;

-- ################################################################
-- HYUNHEE 최종조사_1212/sql/A_why.sql
-- ################################################################
-- 최종조사 1212 · A 파트 · 문제 근거(Why) → ref_cases 10행
-- 2026-12-12 · HYUNHEE · 근거: 최종조사_1212/조사결과_A.md
-- 표: 마이그레이션 20261212100300_agent_reference.sql 의 public.ref_cases. 스키마 변경 없음.
-- id 규칙: A 파트는 r-a01 ~ (F 파트 r-f01~, 기존 r-001~ 과 겹치지 않음). 다시 실행해도 같은 id 를 덮어쓴다.
-- 실행: Supabase SQL Editor 에서 한 사람만. 아직 실행하지 않았다.
-- check_status: '원문 확인' = 원문을 열어 확인(사람의 재대조는 안 함), '미검증' = 앞선 조사 문서에서 옮김.
-- 일부러 뺀 것: 연합회 내부 분쟁 관련(직원 화면 챗봇에 나가면 안 됨), 원문을 못 찾은 값(1.73억),
--              장표에서 빼기로 권한 값(48.5%, K-헤리티지 매출), 개인 SNS 계정, 답을 기다리는 A5·A6.
-- 연합회 명칭 등 용어는 챗봇/glossary.sql 에 따로 있다.


insert into public.ref_cases (id, case_code, name, scope, region, form, what, result, pattern, year, source_url, check_status, note) values
('r-a01', 'A1-1', '전통문화 관심도 (연령별)', '국내 오프라인', '전국', '통계', '전국 성인 2,000명의 전통문화 관심도 (2021-09-21 보도, 조사 연도는 기사에 없음)', '20대 38.4%, 30대 40.7%, 40대 52.7%, 50대 57.1%, 60대 이상 66.8%', '문제 근거: 관심', '2021', 'https://www.munhwa.com/article/11261758', '원문 확인', '전통문화 관심도다. 무형유산 인지도가 아니다. 연구 보고서 본문은 열지 않았다. 같은 기사: https://v.daum.net/v/20210921142007668 (munhwa.com이 막힐 때)'),
('r-a02', 'A1-2', '무형유산 관심 비율', '국내 오프라인', '전국', '통계', '일반국민 1,000명 중 무형유산에 관심 있다는 응답 (국가유산청 2024 자체평가 결과보고서 76쪽)', '59.9%', '문제 근거: 관심', '2024', 'https://www.evaluation.go.kr/web/ebookView.do?atchId=4528&fileSn=1', '원문 확인', '연령대별 값 없음. 같은 쪽의 62.8점과 섞지 않는다'),
('r-a03', 'A2', '전통예술 공연 관람률 (20·30대)', '국내 오프라인', '전국', '통계', '문화체육관광부 국민문화예술활동조사의 전통예술 공연 관람률·의향', '관람률 20대 0.5%, 30대 1.1%, 전체 2.9%. 관람 의향 20대 1.7%, 30대 2.2%, 전체 5.8%. 참여 의향 20대 1.1%, 30대 1.4%, 전체 1.8%', '문제 근거: 관심', '2025', 'https://www.mcst.go.kr/site/s_policy/dept/deptView.jsp?pSeq=2205&pDataCD=0417000000', '원문 확인', '전통예술 공연 값이다. 공예 체험이나 무형유산 전체의 값이 아니다. 2025 보고서(표본 15세 이상 10,040명)와 대조함'),
('r-a04', 'A3', '7종목 이름의 19~39세 네이버 검색 비교', '국내 온라인', '전국', '검색 지표', '네이버 데이터랩 2025-12~2026-11 월간, 19~39세. 12개월 평균 상대 지수를 도자기 원데이 클래스와 비교', '도자기 원데이 클래스 75.19, 소목장 9.41, 하향주 2.79, 단청장 1.98, 조각장 0.090, 창호장 0.034, 모필장 0.034, 대고장 0.017. 조각장·창호장·모필장·대고장은 1% 미만', '문제 근거: 검색', '2026', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ae10e08782c44964c0fe4412ba04168f', '원문 확인', '값은 내려받은 엑셀 기준(A3_데이터랩 폴더). 데이터랩 결과 페이지는 다시 열지 못했다. 상대 지수이며 검색 횟수가 아니다. 소목장·창호장·대고장·모필장·하향주는 다른 뜻의 검색이 섞인다. 2차 조회(하향주·단청장·대고장): https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_1969a27cec7b4f9d9fd375b0cc7d36e6'),
('r-a05', 'A4', '손 7종목 홍보 채널 실태', '소규모·지역', '대구', '홍보 실태', '7종목의 인스타·블로그·유튜브·홈페이지와 전수교육관 채널 확인 (2026-12-12)', '종목별 연합회·보존 단체 채널은 찾지 못함. 전수교육관 인스타 팔로워 990명, 게시물 421개, 2026년 체험·클래스 모집 글 8건(7종목 이름이 든 글 5건). 교육관 유튜브 구독 636명, 2026년에 올라온 7종목 영상은 찾지 못함', '문제 근거: 홍보', '2026', 'https://www.instagram.com/dgmh7755/', '원문 확인', '못 찾음은 계정이 없다는 증거가 아니다. 모집 글은 게시물 설명 글만 읽고 셌다. 2026-12-13 재확인: 2026년 게시물 25개 중 같은 결과, 마지막 글 2026-11-17 10:10 KST. 8건 중 6건은 예약 안내만 있고 모집·신청·접수라는 말은 없다'),
('r-a06', 'A8', '7종목의 지금 모집 방식', '소규모·지역', '대구', '모집 방식', '7종목 체험·교육이 어디에 알려지고 어떻게 신청받는지 (2026-12-08 조사)', '전수교육관 홈페이지·인스타·통합예약, 국가유산진흥원 등에 모집 글을 올리고 전화나 예약 페이지로 신청받음. 하향주는 최근 1년 홍보를 찾지 못함', '문제 근거: 홍보', '2026', null, '미검증', '근거: research/대구_무형유산_홍보채널.md 4장. 2027-01-01부터 전수교육관 수탁기관이 바뀐다'),
('r-a07', 'A7-5', '대구 청년 순유출', '소규모·지역', '대구', '통계', '2019년과 2024년 거주지를 비교한 대구 청년(2019년 기준 만 19~34세)의 시도 간 이동 (동북지방데이터청, PDF 3·4·12쪽)', '3만 5,700명 순유출, 순이동률 -7.7%', '배경: 지역', '2026', 'https://mods.go.kr/board.es?act=view&bid=5130&list_no=447627&mid=a40301010100', '원문 확인', '누적이나 매년 값이 아니다. 대구시의 3만 5,821명(19~39세, 2021~2025)과 섞지 않는다'),
('r-a08', 'A7-7', '대구 무형유산 공개행사 지원 예산', '소규모·지역', '대구', '통계', '대구시 세입·세출예산 사업설명서의 공개행사 지원 예산', '2025년 1억 1,040만 원, 2026년 8,936만 원(최종 4,691만 원), 2027년 안 5,362만 원', '문제 근거: 지원', '2026', 'https://jumin.daegu.go.kr/budget/informtaion/prospectusBudgetBillDetailForm.do', '미검증', '2027년은 예산안이며 확정값이 아니다'),
('r-a09', '표기-3', '통영 문화도시 예산 (지역 공예 사례)', '소규모·지역', '통영', '지역 사업', '통영 문화도시 사업 전체 예산과 12크래프트 2025년 집행액', '문화도시 전체 200억 원(2025~2027, 국비 100억 원 포함). 12크래프트 2025년 집행 약 10.9억 원(93.5%)', '참고: 지역 공예', '2026', 'https://tycc.or.kr/press/2026%eb%85%84-%eb%8c%80%ed%95%9c%eb%af%bc%ea%b5%ad-%eb%ac%b8%ed%99%94%eb%8f%84%ec%8b%9c-%ed%86%b5%ec%98%81-%ec%82%ac%ec%97%85%ec%84%a4%eb%aa%85%ed%9a%8c-%ec%84%b1%eb%a3%8c/', '원문 확인', '통영문화도시센터 2026-03-24 「2026년 대한민국 문화도시 통영 사업설명회 성료」 끝 문단. 200억 원은 12크래프트 단독 예산이 아니다. 집행액은 한산신문 기고문(https://www.hansannews.com/news/articleView.html?idxno=103723)만 확인'),
('r-a10', '표기-4', '조각장 전승자 현황', '소규모·지역', '대구', '전승 현황', '국가유산청 국가무형유산 현황(2026-10-31 현재) PDF 5쪽의 조각장', '보유자 곽홍찬(경기)·김용운(대구), 전승교육사 남경숙(서울) 1명. 대구 전승교육사 0명', '문제 근거: 전승', '2026', 'https://www.khs.go.kr/cop/bbs/selectBoardArticle.do?bbsId=BBSMSTR_1045&mn=NS_03_09_01&nttId=94591', '원문 확인', '문서에는 전승 계열이 적혀 있지 않다. 이수자 명단은 확인하지 못했다')
on conflict (id) do update set
  case_code = excluded.case_code,
  name = excluded.name,
  scope = excluded.scope,
  region = excluded.region,
  form = excluded.form,
  what = excluded.what,
  result = excluded.result,
  pattern = excluded.pattern,
  year = excluded.year,
  source_url = excluded.source_url,
  check_status = excluded.check_status,
  note = excluded.note, updated_at = now();


-- 확인
-- select id, name, result, check_status from public.ref_cases where id like 'r-a%' order by id;  -- 10행

-- ################################################################
-- HYUNHEE 최종조사_1212/sql/B_class.sql
-- ################################################################
-- 최종조사 1212 · B 파트 · 시연 클래스(c-jogak) + 7종목 체험 비교값(ref_benchmarks b-101~b-109)
-- 2026-12-12 (머리말 2026-12-13 고침) · HYUNHEE · 근거: 최종조사_1212/조사결과_B.md
-- c-jogak 은 라이브 DB에 이미 같은 값으로 들어가 있다(2026-12-12 19:03 KST 갱신). 다시 돌려도 c-jogak 은 바뀌지 않는다.
-- ref_benchmarks(b-101~b-109)는 아직 돌려야 한다(b-107 가격을 15,000~35,000원으로 고침).
--
-- 실행 전에:
--   1) migrations 20261212100100 · 100300 · 110300 이 적용돼 있어야 한다(source_url, ref_benchmarks, 클래스 상세 칸).
--   2) 기존 seed(hand7·classes·reference)를 돌릴 거면 먼저 돌리고, 이 파일을 마지막에 돌린다.
--   3) 아래 '실행 전 확인'만 먼저 돌려 지금 값을 확인한다(c-jogak 은 이미 아래 값과 같아 덮어써도 그대로다).
--
-- 실행 전 확인:
--   select id, title, status, price, duration_min, capacity, seed_count,
--          (select count(*) from public.applications a where a.class_id = c.id) as apps
--     from public.classes c where id in ('c-jogak', 'ex-jogakjang');
--
-- 여러 번 돌려도 결과가 같다. status 와 seed_count 는 건드리지 않는다.
-- 환불 규정을 담는 칸이 없어 note 에 넣었다. 가격·정원·일시 등은 '시연용 가상 값'이다(note 에는 적지 않고 이 주석에만 남긴다).


-- ===== 1. 시연 클래스 =====
insert into public.classes
  (id, item_id, title, activity, takeaway, starts_at, duration_min, place, price, capacity,
   min_people, level, target, steps, tools, materials, note)
values
  ('c-jogak', 'jogakjang', '나만의 은반지 만들기',
   '작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.',
   '은반지 1개',
   '2027-01-17 14:00+09', 120, '대구무형유산전수교육관', 50000, 6,
   3, '입문', '만 13세 이상',
   '[{"stage":"도입","minutes":"15","content":"디자인 고르기, 반지 호수 재기, 공정 설명"},
     {"stage":"시연","minutes":"15","content":"은판 재단·줄질, 각인 방법 시연(땜은 전승자가 토치로 진행)"},
     {"stage":"실습","minutes":"50","content":"평평한 상태에서 각인, 반지봉에 대고 성형"},
     {"stage":"실습","minutes":"30","content":"줄·사포 다듬기와 광내기"},
     {"stage":"마무리","minutes":"10","content":"완성품 확인, 정리, 사진"}]'::jsonb,
   array['작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다',
         '줄과 사포로 은판 가장자리를 갈아낸다',
         '각인기를 망치로 쳐서 이니셜을 새긴다',
         '반지봉에 은판을 대고 둥글게 구부린다']::text[],
   array['재단된 은판', '반지봉·거치대', '각인기·작은 망치', '줄·사포', '마감 코팅제']::text[],
   E'준비물: 마스크(선택, 금속 가루가 날릴 수 있어요)\n'
   || E'안전: 망치질할 때 각인 도구를 잡은 손가락을 조심해요. 은판 가장자리는 날카로울 수 있어요. 불을 쓰는 땜은 전승자가 해요.\n'
   || E'환불: 수업 시작 전까지 취소하면 전액 환불해요. 수업이 시작된 뒤 취소하거나 연락 없이 불참하면 환불되지 않아요. 최소 인원 3명이 안 되면 수업 2일 전까지 알려 드리고 전액 환불해요.')
   -- 일시·가격·정원·최소 인원은 시연용 가상 값이다. 손님 화면에 보일 수 있어 note 에는 넣지 않는다.
on conflict (id) do update set
  title = excluded.title, activity = excluded.activity, takeaway = excluded.takeaway,
  starts_at = excluded.starts_at, duration_min = excluded.duration_min, place = excluded.place,
  price = excluded.price, capacity = excluded.capacity, min_people = excluded.min_people,
  level = excluded.level, target = excluded.target, steps = excluded.steps,
  tools = excluded.tools, materials = excluded.materials, note = excluded.note;

-- ===== 2. 비교값 → ref_benchmarks (kind = class) =====
-- 굿즈 비교값(C)은 b-201~ 을 쓴다. 가격이 '~부터'인 곳은 min 과 max 에 같은 값을 넣었다.
insert into public.ref_benchmarks
  (id, kind, name, field, region, price_min, price_max, duration_min, capacity, takeaway, basis, source_url, check_status)
values
  ('b-101', 'class', '주얼리아카데미 은반지 원데이', '금속공예', '대구', 60000, 60000, 90, 10, '은반지 1개',
   '2026-12-12 조회, 8세 이상, 각인 별도', 'https://experiences.myrealtrip.com/products/3441306', '원문 확인'),
  ('b-102', 'class', '반지대학 명동 반지 원데이', '금속공예', '서울', 45000, 45000, 120, 8, '은반지 1개',
   '2026-12-12 조회, 정원은 1회 예약 한도', 'https://experiences.myrealtrip.com/products/3461929', '원문 확인'),
  ('b-103', 'class', '반지공방8그램 원데이', '금속공예', '서울', 50000, 50000, 90, 28, '은반지 1개',
   '2026-12-12 조회, 60~90분', 'https://experiences.myrealtrip.com/products/5782123', '원문 확인'),
  ('b-104', 'class', '리무드목공방 원목 도마', '목공', '대구', 60000, 60000, 120, 10, '원목 도마',
   '2026-12-12 조회, 120분 이내, 개인 1~3명·단체 10명', 'https://rimood.netlify.app/posts/cutting-board-class', '원문 확인'),
  ('b-105', 'class', '난계국악기제작촌 미니 장구', '국악기', '영동', 33000, 33000, null, null, '미니 장구',
   '2026-12-12 조회, 미니장구(小) 기준(中 110,000원)', 'https://www.yd21.go.kr/gugak/html/sub08/0802.html', '원문 확인'),
  ('b-106', 'class', '붓이야기박물관 나만의 붓', '붓', '춘천', 30000, 30000, 60, null, '붓 1자루',
   '2026-12-12 조회, 30~60분, 초등 고학년 이상', 'https://brushstory.co.kr/edu/program/view/8', '원문 확인'),
  ('b-107', 'class', '금정산성막걸리 체험', '전통주', '부산', 15000, 35000, null, null, null,
   '2026-12-12 조회, 거르기 15,000원·빚기 20,000원·빚기+거르기 35,000원 기준(누룩 딛기 10,000원, 3종 묶음 45,000원 제외), 최소 평일 5명·주말 10명, 2주 전 예약', 'https://sanmak.kr/bbs/content.php?co_id=sub31', '원문 확인'),
  ('b-108', 'class', '월클플레이 단청 컵받침', '단청', '서울', 50000, 50000, 120, 4, '단청 컵받침',
   '2026-12-12 조회, 현재 신청 마감', 'https://wcle.co.kr/lesson/50', '원문 확인'),
  ('b-109', 'class', '국립부산국악원 미니장구 만들기', '국악기', '부산', 20000, 20000, null, null, '미니 장구',
   '2026-12-12 조회, 공공 체험비, 2026년 6월 운영분, 키트 1개에 2명까지', 'https://busan.gugak.go.kr/BG/contents/BG0202010000.do?schM=view&seq=408&lecType=family&lecCategory=022', '원문 확인')
on conflict (id) do update set
  kind = excluded.kind, name = excluded.name, field = excluded.field, region = excluded.region,
  price_min = excluded.price_min, price_max = excluded.price_max, duration_min = excluded.duration_min,
  capacity = excluded.capacity, takeaway = excluded.takeaway, basis = excluded.basis,
  source_url = excluded.source_url, check_status = excluded.check_status, updated_at = now();


-- 실행 뒤 확인: 클래스 1행, 비교값 9행
select id, title, status, price, duration_min, capacity, seed_count, jsonb_array_length(steps) as steps,
       (select count(*) from public.applications a where a.class_id = c.id) as apps
  from public.classes c where id = 'c-jogak';
select count(*) as bench from public.ref_benchmarks where id between 'b-101' and 'b-109';

-- ################################################################
-- HYUNHEE 최종조사_1212/sql/C_goods.sql
-- ################################################################
-- C파트 SQL: 굿즈 비교 상품 7건(b-201~b-207)을 ref_benchmarks 에 넣는다 (kind = goods)
-- 2026-12-12 작성 · 2026-12-13 고침 · HYUNHEE · 근거: 조사결과_C.md (C1)
--
-- 지금 이 파일이 하는 일: 1번(비교 상품 → ref_benchmarks) 하나뿐이다. products 는 건드리지 않는다.
--
-- 예전 2번(새김 products UPDATE)·3번(살빛 products UPDATE)은 뺐다(2026-12-13).
--   라이브 DB 에 팀원 migration 이 이미 더 새 값을 넣었다:
--     20261212170000_cardcase_engrave_option, 20261212180000_engrave_max8 (kimjoju/kimseunghee 브랜치)
--     → 새김 220,000원 · 백동 · 이름 각인 옵션(설명 포함) · 각인 8자 제한
--   살빛의 subtitle·maker·ship_fee 0·lead_days 3·stock 30 은 예전 3번과 이미 같다.
--   예전 2번을 돌리면 각인 옵션의 '설명'과 '8자까지' 안내가 지워져서 뺐다.
--
-- 여러 번 돌려도 결과가 같다(on conflict 로 같은 id 를 덮어씀). 파일을 그대로 통째로 돌리면 된다.
-- 확인: select id, name, price_min, basis from public.ref_benchmarks where id like 'b-2%' order by id;
-- C2 문양 뜻: 새김의 대나무·매화 문구, 살빛 팔각 창살 문구 모두 그대로 둔다(변경 없음).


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
  ('b-204', 'goods', '와디즈 MUN 전통 창살 무드등 (싱글)', '무드등', 69000, 69000, '3D 프린팅(Wood PLA)', '2026-12-12 조회, 2026-12-04 종료된 펀딩의 일반가',
   'https://www.wadiz.kr/web/campaign/detail/427196', '원문 확인', '얼리버드 59,000·64,000원'),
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

-- ===== 확인용 =====
select id, name, price_min, basis from public.ref_benchmarks where id like 'b-2%' order by id;

-- ################################################################
-- HYUNHEE 최종조사_1212/sql/F_insta.sql
-- ################################################################
-- 최종조사 1212 · F 파트 · ref_cases (참고 사례) 5행
-- 근거: 최종조사_1212/조사결과_F.md 의 F1 (2026-12-12 좋아요 5건 2차 대조)
-- 표: 승희님 마이그레이션 20261212100300_agent_reference.sql 이 이미 만든 public.ref_cases. 스키마 변경 없음.
-- id 규칙: 파트별 구간. F 파트는 r-f01 ~ (다른 파트·기존 r-001~r-036 과 겹치지 않음)
-- 다시 실행해도 안전: 같은 id 는 덮어씀 (on conflict do update)
-- 실행: Supabase SQL Editor 에서 한 사람만 실행. 나중에 data/reference/사례.md 로 옮겨 원본을 맞춘다.


insert into public.ref_cases (id, case_code, name, scope, region, form, what, result, pattern, year, source_url, check_status, note) values
('r-f01', 'F1-1', '국가유산진흥원 K.CRAFT 전승공예품 팝업', '국내 온라인', null, '인스타 캐러셀', '전승공예품 팝업스토어 소개 캐러셀. 7장, 캡션 405자, 해시태그 9개, 해요체와 명사형 안내', '좋아요 326 (계정 최근 31개 중앙값 142의 2.3배), 댓글 0, 팔로워 30,115 (2026-12-12 확인)', null, '2026', 'https://www.instagram.com/p/Deqzq4qD5Kj/', '원문 확인', '첫 장은 영상 커버. 상품·체험 소개 글 중 반응 1위'),
('r-f02', 'F1-2', '한지가헌 한지 소개', '국내 온라인', null, '인스타 캐러셀', '한지 소개 캐러셀. 11장, 한·영 캡션 1,222자, 해시태그 없음', '좋아요 573 (계정 4/28 고정글·9/17~12/7 중 릴스·협업·좋아요 숨김 뺀 25개 중앙값 160의 3.6배, 2026-12-13 다시 셈), 댓글 2, 팔로워 19,433 (2026-12-12 확인)', null, '2026', 'https://www.instagram.com/p/DegSM3fGVb7/', '원문 확인', '첫 장은 한지 책 표지 사진 위 로고 글자'),
('r-f03', 'F1-3', '아름지기 제품 소개', '국내 온라인', null, '인스타 캐러셀', '제품 소개 캐러셀. 4장, 첫 장 사진만, 캡션 1,637자, 합니다체와 명사형', '좋아요 273 (계정 최근 16개 중앙값 150의 1.8배), 댓글 0, 팔로워 22,494 (2026-12-12 확인)', null, '2026', 'https://www.instagram.com/p/DebVetzGqvc/', '원문 확인', '캡션에 같은 문단이 3번 반복돼 글자 수·해시태그 수가 부풀려짐'),
('r-f04', 'F1-4', '뮷즈 상품 소개', '국내 온라인', null, '인스타 캐러셀', '국립박물관 문화상품 소개 캐러셀. 14장, 첫 장 사진만, 캡션 529자, 해시태그 5개, 합니다체', '좋아요 646 (계정 최근 33개 중앙값 246의 2.6배), 댓글 5, 팔로워 73,502 (2026-12-12 확인)', null, '2026', 'https://www.instagram.com/p/DgW43Kck2nL/', '원문 확인', '2030 타겟을 밝힌 계정 (재단 상품기획팀장 2024-03 인터뷰)'),
('r-f05', 'F1-5', 'LEJE 작품 소개', '국내 온라인', null, '인스타 캐러셀', '전통공예 기법을 쓴 작품 소개 캐러셀. 10장(영상 2장 포함), 첫 장 사진만, 한·영 캡션 2,125자', '좋아요 10,153, 댓글 104, 팔로워 131,061 (2026-12-12 확인)', null, '2026', 'https://www.instagram.com/p/DcqPY1KFEpL/', '원문 확인', '공방이 아니라 패션 브랜드. 계정 중앙값은 비교 범위에 따라 달라져 넣지 않음')
on conflict (id) do update set
  case_code = excluded.case_code,
  name = excluded.name,
  scope = excluded.scope,
  region = excluded.region,
  form = excluded.form,
  what = excluded.what,
  result = excluded.result,
  pattern = excluded.pattern,
  year = excluded.year,
  source_url = excluded.source_url,
  check_status = excluded.check_status,
  note = excluded.note, updated_at = now();


-- 확인
-- select id, name, result, check_status from public.ref_cases where id like 'r-f%' order by id;  -- 5행

commit;

-- ===== 확인: '판정'이 모두 OK 면 끝 =====
select 항목, 실제, 예상, case when 실제 >= 예상 then 'OK' else '확인' end as 판정
from (values
  ('종목 7행',                 (select count(*) from public.heritage_items), 7),
  ('만드는 과정이 있는 종목',  (select count(distinct item_id) from public.heritage_steps), 7),
  ('기존 클래스 seed',         (select count(*) from public.classes where id like 'ex-%' or id like 'dgmh-%' or id like 'bangjja-%'), 13),
  ('시연 클래스 (B)',          (select count(*) from public.classes where id = 'c-jogak' and title = '나만의 은반지 만들기'), 1),
  ('체험 비교값 (B)',          (select count(*) from public.ref_benchmarks where id between 'b-101' and 'b-109'), 9),
  ('굿즈 비교값 (C)',          (select count(*) from public.ref_benchmarks where id like 'b-2%'), 7),
  ('기존 비교값 seed',         (select count(*) from public.ref_benchmarks where id like 'b-0%'), 11),
  ('문제 근거 (A)',            (select count(*) from public.ref_cases where id like 'r-a%'), 10),
  ('인스타 사례 (F)',          (select count(*) from public.ref_cases where id like 'r-f%'), 5),
  ('기존 사례 seed',           (select count(*) from public.ref_cases where id like 'r-0%'), 31),
  ('규정 문구 (E)',            (select count(*) from public.policies), 8),
  ('울림이 답변 기준 (G)',     (select count(*) from public.ulimi_guides), 15),
  ('시간 측정 (H)',            (select count(*) from public.measurements), 8)
) as t(항목, 실제, 예상);
