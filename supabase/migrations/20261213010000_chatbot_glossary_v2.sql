-- 현희(HYUNHEE) 챗봇/glossary.sql (연합회 전체 명칭 줄 추가) 을 옮김 (2026-12-13)
-- 2026-12-13 01시 SQL 편집기로 실제 DB에 먼저 적용함. 여러 번 돌려도 같은 결과라 push 때 다시 돌아도 괜찮다.

-- 챗봇 용어 통일 테이블
-- 여러 번 실행해도 같은 결과가 나오도록 만들었습니다.

create table if not exists public.chatbot_glossary (
  id            bigint generated always as identity primary key,
  standard_term text   not null unique,          -- 통일 후 용어 (답변에 쓰는 말)
  old_terms     text[] not null,                 -- 통일 전 표현 (쓰지 않는 말)
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.chatbot_glossary is '챗봇 용어 통일표. old_terms는 알아듣기만 하고 답변은 standard_term으로 한다.';

-- 예전 표현으로 검색할 때 쓰는 인덱스
create index if not exists chatbot_glossary_old_terms_idx
  on public.chatbot_glossary using gin (old_terms);

insert into public.chatbot_glossary (standard_term, old_terms, note) values
  ('무형유산',        array['무형문화재'],                       null),
  ('무형유산 보유자', array['인간문화재', '공명인'],             '인간문화재와 공명인은 같은 대상을 가리킴'),
  ('연합회',          array['보존회'],                           null),
  ('(사)대구광역시무형유산연합회', array['대구광역시무형문화재연합회', '(사)대구광역시무형문화재연합회'], '연합회의 전체 명칭'),
  ('전생테스트',      array['MBTI 테스트', 'mbti 테스트'],       null)
on conflict (standard_term) do update
  set old_terms  = excluded.old_terms,
      note       = excluded.note,
      updated_at = now();

-- 접근 권한: RLS를 켜고 로그인한 사용자는 읽기만 가능하게 했습니다.
-- 운영매니저 웹의 권한 방식이 다르면 아래 정책을 바꿔 주세요.
alter table public.chatbot_glossary enable row level security;

drop policy if exists "chatbot_glossary_read" on public.chatbot_glossary;
create policy "chatbot_glossary_read"
  on public.chatbot_glossary for select
  to authenticated
  using (true);
