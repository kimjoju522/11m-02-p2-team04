-- 현희 one-day-class/class-plan-agent/examples/seeds (12/13)에서 공개 중인 클래스의 빈 칸만 채운다. c-jogak과 같은 방식(시간은 범위의 가운데 값).
-- c-daego는 seed가 '미니 장구 만들기'라 지금 제목 '작은 북 메우기'와 달라서 난이도·대상·최소 인원만 넣고, 진행 순서·도구·재료는 현희 확인 뒤 넣는다.
update public.classes set
  level = coalesce(level, '입문'),
  target = coalesce(target, '전 연령'),
  min_people = coalesce(min_people, 3),
  steps = case when steps is null or steps = '[]'::jsonb then '[{"stage": "도입", "minutes": "20", "content": "단청의 뜻과 목적, 오방색, 안료와 채색 순서 설명"}, {"stage": "시연", "minutes": "10", "content": "밑그림 옮기기(타분)와 채색, 선 긋기 시연"}, {"stage": "실습", "minutes": "40", "content": "연한 색부터 문양 채색, 두세 번 덧칠"}, {"stage": "실습", "minutes": "10", "content": "테두리 먹선·흰 선 긋기"}, {"stage": "마무리", "minutes": "10", "content": "말리기, 포장, 사진"}]'::jsonb else steps end,
  tools = case when tools is null or tools = '{}' then array['붓으로 안료를 덜어 문양 안에 색을 칠한다','안료는 색별 작은 병에 담아 칸 팔레트에 덜어 쓴다']::text[] else tools end,
  materials = case when materials is null or materials = '{}' then array['컵받침 바탕','붓','안료','팔레트','물컵','물티슈','테이블 보호 비닐']::text[] else materials end
where id = 'c-dancheong';
update public.classes set
  level = coalesce(level, '입문'),
  target = coalesce(target, '전 연령'),
  min_people = coalesce(min_people, 3),
  steps = case when steps is null or steps = '[]'::jsonb then '[{"stage": "도입", "minutes": "10", "content": "붓의 구조와 털 종류, 전체 공정 설명"}, {"stage": "시연", "minutes": "10", "content": "보유자의 털 고르기·정렬 시범"}, {"stage": "실습", "minutes": "20", "content": "미리 준비된 털을 정렬하고 쇠빗으로 빗기"}, {"stage": "실습", "minutes": "15", "content": "실로 묶고 붓대에 결합한 뒤 풀 먹이기"}, {"stage": "마무리", "minutes": "10", "content": "써 보기, 말리는 방법과 관리법 안내, 사진"}]'::jsonb else steps end,
  tools = case when tools is null or tools = '{}' then array['털을 쇠빗으로 빗어 고른다','종이띠로 털을 말아 실로 묶는다','접착제로 붓대에 붙인다']::text[] else tools end,
  materials = case when materials is null or materials = '{}' then array['붓털','종이띠','실','접착제','붓대']::text[] else materials end
where id = 'c-mopil';
update public.classes set
  level = coalesce(level, '입문'),
  target = coalesce(target, '전 연령'),
  min_people = coalesce(min_people, 3)
where id = 'c-daego';
