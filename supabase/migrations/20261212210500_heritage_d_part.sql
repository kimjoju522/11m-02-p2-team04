-- 민주(minju) 자료조사/스키마/D파트.sql 을 옮김 (2026-12-12). 종목 화면 칸 더하기 + 조각장 과정 4단계 + 종목 대표 사진·문양·하향주 상태

-- 공명 · 자료조사 D파트 (종목 화면) → Supabase
-- D1~D9 조사 결과를 한 파일에 모았어요. 1) 표 만들기 → 2) 종목 행 → 3) 항목별 값.
-- 순서: 00_공통.sql 먼저 실행 → 그다음 이 파일. 여러 번 실행해도 안전하게 썼어요 (if not exists · on conflict).

-- =====================================================
-- 1. 표 만들기
-- =====================================================
create table if not exists heritage_items (
  id          text primary key,              -- jogakjang ...
  name        text not null,
  sort_order  int default 0
);

alter table heritage_items
  add column if not exists summary               text,
  add column if not exists description           text,
  add column if not exists holder_name           text,
  add column if not exists image_path            text,
  add column if not exists image_alt             text,
  add column if not exists image_caption         text,
  add column if not exists image_credit          text,
  add column if not exists image_source_url      text,
  add column if not exists image_license         text,
  add column if not exists motif_name            text,
  add column if not exists motif_meaning         text,
  add column if not exists motif_image_path      text,
  add column if not exists motif_image_license   text,
  add column if not exists motif_source_url      text,
  add column if not exists work_example          text,
  add column if not exists work_example_image_path    text,
  add column if not exists work_example_image_license text,
  add column if not exists video_url             text,
  add column if not exists video_label           text,
  add column if not exists status_note           text,   -- 종목 상태 안내 (하향주: 지금은 맛볼 수 없어요)
  add column if not exists is_sellable           boolean default true;  -- 굿즈·체험 판매를 열지

create table if not exists heritage_steps (
  item_id          text not null references heritage_items(id) on delete cascade,
  step_no          int  not null,
  easy_title       text not null,             -- 쉬운 제목 (밑그림 준비)
  term             text,                      -- 전통 용어 (조이, 상감)
  body             text,                      -- 한 줄 설명
  image_path       text,                      -- Storage 경로
  image_alt        text,
  image_credit     text,
  image_source_url text,
  image_license    text,
  video_url        text,
  video_label      text,
  primary key (item_id, step_no)
);
alter table heritage_steps enable row level security;
drop policy if exists "heritage_steps_read_all" on heritage_steps;
create policy "heritage_steps_read_all" on heritage_steps for select using (true);   -- 사용자 웹에서 읽기

-- 공공누리 값 통일 (이미 값이 있으면 먼저 확인 후 실행)
-- '제1유형','제2유형','제3유형','제4유형','허락 미확인','직접 촬영(동의)'

-- =====================================================
-- 2. 종목 행 (없으면 만들고, 있으면 그대로 둠)
-- =====================================================
-- 옮기며 고침: 지금 heritage_items 는 level 칸이 꼭 있어야 해서(not null) 원래의 'insert … on conflict do nothing' 이 실패한다.
-- 5종목은 이미 있으니, 없는 종목만 넣도록 바꿨다(지금은 넣을 행이 없음).
insert into heritage_items (id, name, sort_order)
select v.id, v.name, v.sort_order
from (values
  ('jogakjang',   '조각장', 1),
  ('daegojang',   '대고장', 2),
  ('mopiljang',   '모필장', 3),
  ('changhojang', '창호장', 4),
  ('hahyangju',   '하향주', 5)
) as v(id, name, sort_order)
where not exists (select 1 from heritage_items h where h.id = v.id);
-- 나머지 종목은 D6에서 더해요

-- =====================================================
-- D1 · 조각장 대표 사진 + 과정 4단계 (공공누리 제1유형)
-- =====================================================
update heritage_items set
  image_path       = 'heritage/jogakjang/1623179.jpg',
  image_alt        = '정을 망치로 두드려 무늬를 새기는 손',
  image_credit     = '국가유산청, 조각장 촛정으로평조각하는무늬새기기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623179&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ',
  image_license    = '공공누리 제1유형'
where id = 'jogakjang';

insert into heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license) values
('jogakjang', 1, '밑그림 준비', null,   '금속판에 흰 가루를 칠하고, 그 위에 새길 무늬를 그려요.',      'heritage/jogakjang/1623178.jpg', '금속판 표면에 흰 가루를 칠하는 손',   '국가유산청, 조각장 금속판표면에백분칠하기',       'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623178&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 2, '무늬 새기기', '조이', '끝이 뾰족한 정을 망치로 톡톡 두드려 선을 새겨요.',            'heritage/jogakjang/1623179.jpg', '정을 망치로 두드려 무늬를 새기는 손', '국가유산청, 조각장 촛정으로평조각하는무늬새기기', 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623179&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 3, '은실 넣기',   '상감', '새긴 홈에 다른 색 금속(은실 등)을 눌러 넣으면, 바탕과 다른 색의 선이 생겨요.',  'heritage/jogakjang/1623182.jpg', '검은 선 무늬를 넣은 은 주발과 대접', '국가유산청, 조각장 오동입사은주발과대접',         'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623182&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형'),
('jogakjang', 4, '표면 다듬기', null,   '줄로 표면을 고르게 갈아 은실과 바탕을 매끈하게 맞춰요.',       'heritage/jogakjang/1623180.jpg', '줄로 금속 표면을 고르게 다듬는 모습', '국가유산청, 조각장 입사된표면을줄질하기',         'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623180&ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형')
on conflict (item_id, step_no) do update set
  easy_title = excluded.easy_title, term = excluded.term, body = excluded.body,
  image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url, image_license = excluded.image_license;

-- =====================================================
-- D2 · 조각장 문양(수복문) + 작품 예시
-- =====================================================
update heritage_items set
  motif_name          = '수복문 (壽 글자와 박쥐)',
  motif_meaning       = '박쥐의 ''복(蝠)''은 복 ''福''과 소리가 같아요. 壽 글자와 함께 새겨 ''오래 살고 복을 받으라''는 뜻을 담아요.',
  motif_image_path    = 'heritage/jogakjang/motif_subok.png',
  motif_image_license = '공공누리 제1유형',
  motif_source_url    = 'https://www.culture.go.kr/portal/cltKnw/dsignPtt/userView.do?menuNo=200057&seq=1004248&did=110869',
  work_example        = '은 화병에는 검은 선으로 덩굴과 대나무를, 검은 호리병에는 금빛 선으로 사슴과 소나무, 壽 글자를 새겼어요. 홈을 파고 다른 색 금속을 넣어 무늬가 또렷하게 보여요.',
  work_example_image_path    = 'heritage/jogakjang/1623181.jpg',
  work_example_image_license = '공공누리 제1유형'
where id = 'jogakjang';

-- =====================================================
-- D3 · 대고장·모필장·창호장·하향주 대표 사진 (제1유형 대체, 캡션에 출처 종목 밝힘 · 결정 D-09)
-- =====================================================
update heritage_items set
  image_path = 'heritage/daegojang/1623217.jpg',
  image_alt = '큰 북통에 가죽을 꿰매는 손',
  image_caption = '국가무형유산 악기장 기록 사진이에요. 대구 대고장의 작업 사진은 아니에요.',
  image_credit = '국가유산청, 악기장 북의가죽꿰매기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623217&ccbaKdcd=17&ccbaAsno=0000420000000&ccbaCtcd=ZZ',
  image_license = '공공누리 제1유형'
where id = 'daegojang';

update heritage_items set
  image_path = 'heritage/mopiljang/emuseum_cheonan_937.jpg',
  image_alt = '筆 글자가 적힌 종이 싸개와 크고 작은 붓',
  image_caption = '조선시대 붓 유물이에요 (천안박물관 소장).',
  image_credit = '천안박물관, 붓 (기증 937), e뮤지엄',
  image_source_url = 'https://www.emuseum.go.kr (검색: 붓 / 천안박물관 기증 937)',
  image_license = '공공누리 제1유형'
where id = 'mopiljang';

update heritage_items set
  image_path = 'heritage/changhojang/5055275.jpg',
  image_alt = '격자와 꽃무늬가 짜인 두 짝 나무 창살문',
  image_caption = '경기도 무형유산 소목장(창호)의 꽃교살문이에요. 대구 창호장의 작품은 아니에요.',
  image_credit = '국가유산청, 경기도 무형유산 소목장(창호) 꽃교살문',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=5055275&ccbaKdcd=22&ccbaAsno=0000140000100&ccbaCtcd=31',
  image_license = '공공누리 제1유형'
where id = 'changhojang';

update heritage_items set
  image_path = 'heritage/hahyangju/1623324.jpg',
  image_alt = '항아리 안에서 거품을 내며 익어 가는 술',
  image_caption = '국가무형유산 문배주의 술 빚기 기록 사진이에요. 하향주 사진은 아니에요.',
  image_credit = '국가유산청, 문배주 향토술담그기',
  image_source_url = 'https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=1623324&ccbaKdcd=17&ccbaAsno=0000860000100&ccbaCtcd=31',
  image_license = '공공누리 제1유형'
where id = 'hahyangju';

-- =====================================================
-- D7 · 하향주 지금 상태 (2020 봄 생산 중단 · 2022.7 양조장 매각 · 재개 근거 없음)
-- =====================================================
update heritage_items set
  status_note = '지금은 맛볼 수 없어요. 하향주는 2020년 봄 생산을 멈췄고, 2022년 7월 양조장이 문을 닫았어요. 공명은 하향주의 이야기와 빚는 법만 소개해요.',
  is_sellable = false
where id = 'hahyangju';

-- =====================================================
-- D4 · D5 · D6 · D8 · D9 (조사하면 여기에 이어서 붙여요)
-- =====================================================
-- D9 비교값 → 기존 ref_benchmarks 표
-- 칸 이름은 data/reference/schema.sql 기준으로 맞춰서 넣기
-- insert into ref_benchmarks (kind, name, platform, price, duration_min, capacity, region, source_url, check_status)
-- values ('class', '나무 도마 원데이', '프립', 55000, 180, 6, '대구', 'https://...', '원문 확인');
