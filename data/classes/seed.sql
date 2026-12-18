-- 클래스 처음 값 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline(classes 테이블) + hand7 seed(heritage_items 7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict).
-- 아직 supabase/migrations·seed에 넣지 않음.
begin;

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
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('단청 문양 안에 안료로 색을 하나씩 칠해 나무판 오브제를 완성해요.', null, null, 'ex-dancheongjang', 'dancheongjang', '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '단청 문양 나무판 오브제 1개', '단청 문양 나무판 채색')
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
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('장구통 양쪽에 가죽을 대고 끈을 꿰어 조인 뒤 매듭을 지어 미니 장구를 만들어요.', null, null, 'ex-daegojang', 'daegojang', '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '미니 장구 1개', '미니 장구 만들기')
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
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('털을 빗어 고르고 실로 묶어 붓대에 붙여 나만의 붓을 만들어요.', null, null, 'ex-mopiljang', 'mopiljang', '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '붓 1자루', '나만의 붓 만들기')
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

-- ===== classes/소목장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('톱과 끌로 나무를 자르고 다듬은 뒤, 사포와 오일로 마감해 도마를 만들어요.', null, null, 'ex-somokjang', 'somokjang', '대상: 학생 및 일반인. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '나무 도마 1개', '소목장과 함께 만드는 나무 도마')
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
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.', null, null, 'ex-jogakjang', 'jogakjang', '대상: 만 13세 이상. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '은반지 1개', '나만의 은반지 만들기')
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
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('미리 재단한 살대를 끼워 맞추고 이음 부분을 붙여 창살 무늬 냄비받침을 만들어요.', null, null, 'ex-changhojang', 'changhojang', '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '창살 냄비받침 1개', '창살 무늬 냄비받침 만들기')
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

-- ===== classes/하향주_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('미리 쪄 둔 고두밥에 누룩과 물을 섞어 술을 빚고, 집에 가져가 익혀요.', null, null, 'ex-hahyangju', 'hahyangju', '대상: 성인(만 19세 이상)만. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '직접 빚은 술(집에서 익힘)', '하향주 술빚기 체험')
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
commit;
