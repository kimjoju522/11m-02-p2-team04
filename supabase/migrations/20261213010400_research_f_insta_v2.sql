-- 현희(HYUNHEE) 최종조사_1212/sql/F_insta.sql (참고 사례 r-f01~r-f05 2차 대조) 을 옮김 (2026-12-13)
-- 2026-12-13 01시 SQL 편집기로 실제 DB에 먼저 적용함. 여러 번 돌려도 같은 결과라 push 때 다시 돌아도 괜찮다.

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
