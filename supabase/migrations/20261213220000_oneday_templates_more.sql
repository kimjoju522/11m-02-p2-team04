-- 원데이 클래스 기획안 에이전트 표에 칸 더하기 (HYUNHEE, 2026-12-13)
-- main 순서: 20261213050200_oneday_agent_tables → 20261213210000_oneday_agent_tables_v2 → 20261213210100_oneday_agent_values 다음, 값 넣는 20261213220100_oneday_agent_values_v2 앞에 돌린다.
-- (HYUNHEE 브랜치의 20261213050050_oneday_templates_more.sql 과 같은 내용)
-- 9단계(에이전트가 DB를 읽게 연결)에서 에이전트 입력과 맞춰 보니 표에 없던 칸:
--   클래스 틀: 클래스명 후보, 교육 호실, 진행 순서·차별화·이야기 참고의 근거 문장,
--             팀이 정한 시간·정원·참가비(있으면 사례 기준 제안 대신 이 값을 쓴다)
--   진행 순서: 범위로 적힌 참고 시간("10~20")
--   준비물 등 후보: 보유자에게 확인할 질문(check_question), 이야기 요소(story)
--   (안전 주의사항 중 needs_holder_check = false 인 줄은 팀이 정해 기획안에 그대로 싣는 것)
-- 여러 번 돌려도 같은 결과가 나온다.

alter table public.oneday_templates
  add column if not exists title             text,   -- 클래스명 후보(담당자가 고침)
  add column if not exists place_room        text,   -- 교육관 호실(교육관 2026 팜플렛 기준, 없으면 빈칸)
  add column if not exists timetable_basis   text,   -- 진행 순서 참고의 근거 한 줄
  add column if not exists positioning_basis text,   -- 차별화·기대효과 참고의 근거 한 줄
  add column if not exists story_basis       text,   -- 이야기 요소의 근거 한 줄
  add column if not exists duration_min      int check (duration_min > 0),   -- 팀이 정한 소요 시간(분). 빈칸이면 사례 기준 제안
  add column if not exists max_people        int check (max_people > 0),     -- 팀이 정한 정원. 빈칸이면 사례 기준 제안
  add column if not exists fee_amount        int check (fee_amount >= 0),    -- 팀이 정한 1인 참가비(원). 빈칸이면 사례 기준 제안
  add column if not exists decision_note     text;   -- 위 세 값을 정한 이유

alter table public.oneday_template_steps
  add column if not exists minutes_text text;        -- 참고 시간 원래 표기(범위 포함). minutes 는 숫자일 때만

alter table public.oneday_template_notes drop constraint if exists oneday_template_notes_kind_check;
alter table public.oneday_template_notes add constraint oneday_template_notes_kind_check
  check (kind in ('host_supply', 'participant_supply', 'safety', 'differentiation', 'effect', 'check_question', 'story'));

-- 확인
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'oneday_templates'
  and column_name in ('title', 'place_room', 'timetable_basis', 'positioning_basis', 'story_basis', 'duration_min', 'max_people', 'fee_amount', 'decision_note');
