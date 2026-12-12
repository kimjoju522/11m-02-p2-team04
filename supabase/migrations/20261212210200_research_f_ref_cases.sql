-- 현희(HYUNHEE) research/최종조사_1212/sql/F_ref_cases.sql 을 옮김 (2026-12-12)
-- 참고 사례 r-f01~r-f05 (인스타 캐러셀 5건) → ref_cases. 여러 번 돌려도 같은 결과.

insert into public.ref_cases (id, case_code, name, scope, region, form, what, result, pattern, year, source_url, check_status, note) values
('r-f01', 'F1-1', '국가유산진흥원 K.CRAFT 전승공예품 팝업', '국내 온라인', null, '인스타 캐러셀', '전승공예품 팝업스토어 소개 캐러셀. 7장, 캡션 405자, 해시태그 9개, 해요체와 명사형 안내', '좋아요 326 (계정 최근 31개 중앙값 142의 2.3배), 댓글 0, 팔로워 30,115 (2026-12-12 확인)', '상품·체험 소개를 여러 장 사진으로 보여 줌', '2026', 'https://www.instagram.com/p/Deqzq4qD5Kj/', '원문 확인', '첫 장은 영상 커버. 상품·체험 소개 글 중 반응 1위'),
('r-f02', 'F1-2', '한지가헌 한지 소개', '국내 온라인', null, '인스타 캐러셀', '한지 소개 캐러셀. 11장, 한·영 캡션 1,222자, 해시태그 없음', '좋아요 573 (계정 최근 33개 중앙값 172의 3.3배), 댓글 2, 팔로워 19,433 (2026-12-12 확인)', '재료를 크게 보여 주는 사진 위주', '2026', 'https://www.instagram.com/p/DegSM3fGVb7/', '원문 확인', '첫 장은 로고 글자만'),
('r-f03', 'F1-3', '아름지기 제품 소개', '국내 온라인', null, '인스타 캐러셀', '제품 소개 캐러셀. 4장, 첫 장 사진만, 캡션 1,637자, 합니다체와 명사형', '좋아요 273 (계정 최근 16개 중앙값 150의 1.8배), 댓글 0, 팔로워 22,494 (2026-12-12 확인)', '첫 장 글 없이 제품 사진', '2026', 'https://www.instagram.com/p/DebVetzGqvc/', '원문 확인', '캡션에 같은 문단이 3번 반복돼 글자 수·해시태그 수가 부풀려짐'),
('r-f04', 'F1-4', '뮷즈 상품 소개', '국내 온라인', null, '인스타 캐러셀', '국립박물관 문화상품 소개 캐러셀. 14장, 첫 장 사진만, 캡션 529자, 해시태그 5개, 합니다체', '좋아요 646 (계정 최근 33개 중앙값 246의 2.6배), 댓글 5, 팔로워 73,502 (2026-12-12 확인)', '첫 장 글 없이 제품 사진', '2026', 'https://www.instagram.com/p/DgW43Kck2nL/', '원문 확인', '2030 타겟을 밝힌 계정 (재단 상품기획팀장 2024-03 인터뷰)'),
('r-f05', 'F1-5', 'LEJE 공예 기법 작품 소개', '국내 온라인', null, '인스타 캐러셀', '전통공예 기법을 쓴 작품 소개 캐러셀. 10장(영상 2장 포함), 첫 장 사진만, 한·영 캡션 2,125자', '좋아요 10,153 (계정 최근 33개 중앙값 1,465의 6.9배), 댓글 104, 팔로워 131,061 (2026-12-12 확인)', '첫 장 글 없이 작품 사진', '2026', 'https://www.instagram.com/p/DcqPY1KFEpL/', '원문 확인', '공방이 아니라 패션 브랜드. 고정된 아이돌 협업 글은 비교에서 뺌')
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
