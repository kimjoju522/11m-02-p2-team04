-- 원데이 클래스 기획안 에이전트 참고 표의 값 (HYUNHEE, 2026-12-13)
-- 표 만들기: 20261213050000_oneday_agent_tables.sql 을 먼저 돌린다. 설명: one-day-class/db/표_구성안.md
-- 근거: one-day-class 폴더의 조사 md와 기획안 더미 입력(class-plan-agent/examples/seeds). 2026-12-13 Aside 로 출처 주소가 있는 157줄을 원문 대조했다.
--   check_status '원문 확인' = 출처 페이지에서 같은 값을 확인함. '미검증' = 출처 주소가 없거나 값이 다르거나 일부만 맞음(note 에 이유).
-- 이름: 보유자와 교육관 공개 명단의 이름·직함만 넣고 연락처는 넣지 않는다. 보유자의 말은 본인 확인 전이라 후보로만 쓴다.
-- 여러 번 돌려도 같은 결과가 나온다(진행 순서·준비물·비용은 이 파일의 줄로 통째로 바꾼다).
-- 줄 수: 클래스 틀 7, 진행 순서 40, 준비물·안전·차별화 143, 비용 27, 보유자의 말 33, 보유자·운영 인원 16, 설정 8, 비교 사례 갱신 234

-- ===== 1. 클래스 틀 (종목마다 1개) =====
insert into public.oneday_templates (id, item_id, product, level, target_age, tools_method, sort_order, basis, source_url, check_status, note) values
('ot-jogakjang-1', 'jogakjang', '은반지 1개', '입문', '만 13세 이상', '작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다 / 줄과 사포로 은판 가장자리를 갈아낸다 / 각인기를 망치로 쳐서 이니셜을 새긴다 / 반지봉에 은판을 대고 둥글게 구부린다', 1, '난이도·대상 연령·도구는 기획안 더미 입력(조각장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', 'https://www.dgmh.co.kr/~work03/view?article_id=1377', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 49줄 · 도구 출처: 2026-12-13 원문 대조 not_found: Article 1377 has 4 images and no body text. None of them mention a 13+ age limit, a reason for one, or a torch. The 조각장 photo shows a silver ring on a stand bei · 대상 연령 출처 https://yeyak.daegu.go.kr/expr/detail/DSS_INST_00000108/MSM_PRGRM_00000316: 2026-12-13 원문 대조 일치'),
('ot-somokjang-1', 'somokjang', '나무 도마 1개', '입문', '학생 및 일반인', '톱으로 나무를 자른다 / 끌과 방망이로 모서리와 손잡이 부분을 다듬는다 / 사포로 면을 매끄럽게 한다 / 식품에 닿는 면은 오일로 마감한다(식용 가능한 오일 종류 확인 필요)', 1, '난이도·대상 연령·도구는 기획안 더미 입력(소목장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 63줄 · 도구 출처: 출처 주소 없음(md 근거만) · 대상 연령 출처 주소 없음'),
('ot-changhojang-1', 'changhojang', '창살 냄비받침 1개', '입문', '전 연령', '미리 재단한 살대를 손으로 끼워 맞춘다 / 목공용 본드로 이음 부분을 붙인다', 1, '난이도·대상 연령·도구는 기획안 더미 입력(창호장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', 'https://www.dgmh.co.kr/~work03/view?article_id=1379', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 75줄 · 도구 출처: 2026-12-13 원문 대조 partial: Post 1379 is 4 images: a 창호장 heading and session photos, with no explanatory text. Nothing in 1379 or 1358 on how much the 살대 are pre-cut, glue use, curing time · 대상 연령 출처 https://www.dgmh.co.kr/~work03/view?article_id=1358: 2026-12-13 원문 대조 일치'),
('ot-dancheongjang-1', 'dancheongjang', '단청 꽃문양 원형 나무 오브제 1개 (걸이 끈·받침대 포함)', '입문', '전 연령', '밑그림 종이의 꽃문양(연화문·주화문 등)을 원형 원목판에 옮긴다(타분 또는 먹지, 방식은 장인 확인) / 가루 안료(분채)를 아교 물에 개어 붓으로 연한 색부터 칠한다. 납·수은·비소가 든 색(주홍·장단·연백·자황)은 쓰지 않는다 / 가는 붓으로 테두리 먹선과 흰 선을 긋는다 / 마지막에 수성 바니시를 한 번 칠해 물에 번지지 않게 한다 / 받침대에 세우거나 걸이 끈을 단다', 1, '난이도·대상 연령·도구는 기획안 더미 입력(단청장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', 'https://www.dgmh.co.kr/~work03/view?article_id=1380', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 86줄 · 도구 출처: 2026-12-13 원문 대조 partial: 본문 글 없이 이미지 4장뿐. 안료 종류, 주머니 용도, 연령 기준은 글로 안 나옴 · 대상 연령 출처 https://www.dgmh.co.kr/~work03/view?article_id=1365: 2026-12-13 원문 대조 일치'),
('ot-daegojang-1', 'daegojang', '미니 장구 1개', '입문', '전 연령', '장구통 양쪽에 북면(가죽)을 대고 끈을 꿰어 조인다 / 끈의 매듭을 지어 마무리한다 / 채로 두드려 소리를 들으며 끈을 조이거나 풀어 소리를 맞춘다', 1, '난이도·대상 연령·도구는 기획안 더미 입력(대고장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', 'https://www.dgmh.co.kr/~work03/view?article_id=1378', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 98줄 · 도구 출처: 2026-12-13 원문 대조 not_found: The body is 4 images and no text. The ''대고장'' image is photos only, showing participants lacing cords on small drums. Drum material, pre-prepared hide, who does t · 대상 연령 출처 주소 없음'),
('ot-mopiljang-1', 'mopiljang', '붓 1자루', '입문', '전 연령', '털을 쇠빗으로 빗어 고른다 / 종이띠로 털을 말아 실로 묶는다 / 접착제로 붓대에 붙인다 / 달군 송곳으로 붓대에 구멍을 낸다(대구 체험에서 쓰는지 확인 필요)', 1, '난이도·대상 연령·도구는 기획안 더미 입력(모필장.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', 'https://www.dgmh.co.kr/~work03/view?article_id=1381', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 109줄 · 도구 출처: 2026-12-13 원문 대조 not_found: 본문은 포스터 이미지 4장뿐. 모필장 사진에는 놋냄비 갈색 액체, 막대, 목공풀 병, 붉은 실이 보임. 액체 정체, 털 종류, 송곳 사용, 참가자 공정은 글로 없음 · 대상 연령 출처 주소 없음'),
('ot-hahyangju-1', 'hahyangju', '직접 빚은 술(집에서 익힘)', '입문', '성인(만 19세 이상)', '주최 측이 미리 쪄서 식힌 고두밥을 쓴다 / 누룩·물과 고두밥을 손으로 섞어 용기에 담는다 / 용기를 밀봉해 집에서 익힌다', 1, '난이도·대상 연령·도구는 기획안 더미 입력(하향주.seed.json) 기준. 난이도는 조사 근거 없음(담당자가 입문·초급·중급 중 정함)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 121줄 · 도구 출처: 출처 주소 없음(md 근거만) · 대상 연령 출처 주소 없음')
on conflict (id) do update set
  item_id = excluded.item_id, product = excluded.product, level = excluded.level, target_age = excluded.target_age, tools_method = excluded.tools_method, sort_order = excluded.sort_order, basis = excluded.basis, source_url = excluded.source_url, check_status = excluded.check_status, note = excluded.note, updated_at = now();

-- ===== 2. 진행 순서 =====
-- minutes 는 조사 문서에 숫자가 있는 단계만 넣고, 나머지는 basis 의 참고 시간을 본다.
delete from public.oneday_template_steps where template_id like 'ot-%-1';
insert into public.oneday_template_steps (template_id, step_no, stage, content, minutes, basis, source_url, check_status, note) values
('ot-jogakjang-1', 1, '도입', '디자인 고르기, 반지 호수 재기, 공정 설명', null, '참고 시간 10~20분(사례 비율로 나눈 값, 장인 확인 필요). 은반지 원데이 사례 5건(총 50~120분)', null, '미검증', '근거: one-day-class/원데이클래스_조각장_진행순서_조사.md 60줄'),
('ot-jogakjang-1', 2, '시연', '은판 재단·줄질, 각인 방법 시연(땜은 무형유산 보유자가 토치로 진행)', null, '참고 시간 10~20분(사례 비율로 나눈 값, 장인 확인 필요). 은반지 원데이 사례 5건(총 50~120분)', null, '미검증', '근거: one-day-class/원데이클래스_조각장_진행순서_조사.md 61줄'),
('ot-jogakjang-1', 3, '실습', '평평한 상태에서 각인, 반지봉에 대고 성형', null, '참고 시간 50~60분(사례 비율로 나눈 값, 장인 확인 필요). 은반지 원데이 사례 5건(총 50~120분)', null, '미검증', '근거: one-day-class/원데이클래스_조각장_진행순서_조사.md 63줄'),
('ot-jogakjang-1', 4, '실습', '줄·사포 다듬기와 광내기', null, '참고 시간 30~40분(사례 비율로 나눈 값, 장인 확인 필요). 은반지 원데이 사례 5건(총 50~120분)', null, '미검증', '근거: one-day-class/원데이클래스_조각장_진행순서_조사.md 64줄'),
('ot-jogakjang-1', 5, '마무리', '완성품 확인, 정리, 사진', 10, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 은반지 원데이 사례 5건(총 50~120분)', null, '미검증', '근거: one-day-class/원데이클래스_조각장_진행순서_조사.md 65줄'),
('ot-somokjang-1', 1, '도입', '앞치마 착용과 안전 설명, 나무(수종·결) 소개, 판재 고르기', null, '참고 시간 10~20분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 53줄'),
('ot-somokjang-1', 2, '시연', '전통 수공구(톱·대패·끌) 쓰는 법과 재단 시연', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', 'https://dgmh.co.kr/~gallery/view?article_id=1111', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 48줄 · 2026-12-13 원문 대조 일치'),
('ot-somokjang-1', 3, '실습', '밑그림을 그리고 톱으로 형태 따기, 끌로 모서리와 손잡이 다듬기', null, '참고 시간 25~35분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 59줄'),
('ot-somokjang-1', 4, '실습', '거친 사포에서 고운 사포 순으로 면 다듬기', null, '참고 시간 35~45분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 64줄'),
('ot-somokjang-1', 5, '실습', '오일 바르고 닦아 내기', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 60줄'),
('ot-somokjang-1', 6, '마무리', '관리법 안내, 포장, 사진', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 원목 도마 원데이 사례 중 단계별 시간이 적힌 4건(총 80~180분)과 보유자 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 53줄'),
('ot-changhojang-1', 1, '도입', '전통 창호와 문양(아자살·빗살 등)의 뜻 설명', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 창살 소품·구미코 체험 사례 11건 중 단계별 시간이 적힌 2건(총 45~60분)과 대구 교육관 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 163줄'),
('ot-changhojang-1', 2, '시연', '살대를 못 없이 끼워 맞추는 방법 시연', null, '참고 시간 5~10분(사례 비율로 나눈 값, 장인 확인 필요). 창살 소품·구미코 체험 사례 11건 중 단계별 시간이 적힌 2건(총 45~60분)과 대구 교육관 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 163줄'),
('ot-changhojang-1', 3, '실습', '미리 가공한 살대를 순서대로 끼워 맞춰 조립', null, '참고 시간 25~30분(사례 비율로 나눈 값, 장인 확인 필요). 창살 소품·구미코 체험 사례 11건 중 단계별 시간이 적힌 2건(총 45~60분)과 대구 교육관 체험 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 165줄'),
('ot-changhojang-1', 4, '실습', '이음 부분 접착과 사포 마감', null, '참고 시간 5~10분(사례 비율로 나눈 값, 장인 확인 필요). 창살 소품·구미코 체험 사례 11건 중 단계별 시간이 적힌 2건(총 45~60분)과 대구 교육관 체험 사례', 'https://www.kkday.com/ja/product/930025', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 157줄 · 2026-12-13 원문 대조 partial: 접착·사포 공정은 있으나 경화 시간 언급 없음'),
('ot-changhojang-1', 5, '마무리', '완성품 확인, 장인과 질의응답, 사진', 5, '참고 시간 5분(사례 비율로 나눈 값, 장인 확인 필요). 창살 소품·구미코 체험 사례 11건 중 단계별 시간이 적힌 2건(총 45~60분)과 대구 교육관 체험 사례', 'https://toyama.visit-town.com/visittour/kumiko-kawashimatategu', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 154줄 · 2026-12-13 원문 대조 일치'),
('ot-dancheongjang-1', 1, '도입', '단청의 뜻과 오방색, 꽃문양(연화문·주화문)의 뜻, 안료와 아교 소개, 위험한 색을 빼는 이유', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 2, '시연', '밑그림 옮기기, 연한 색부터 칠하는 순서, 먹선·흰 선 긋기 시연', null, '참고 시간 5~10분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 3, '실습', '원형 원목판에 꽃문양 밑그림 옮기기', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 4, '실습', '연한 색부터 칠하고 색을 겹쳐 단계 만들기', null, '참고 시간 30~35분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 5, '실습', '테두리 먹선과 흰 선 긋기', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 6, '마무리', '수성 바니시 한 번 칠하기, 마르는 동안 서로의 작품 보며 문양 이야기', null, '참고 시간 15분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-dancheongjang-1', 7, '마무리', '받침대에 세우거나 걸이 끈 달기, 사진, 포장', null, '참고 시간 5분(사례 비율로 나눈 값, 장인 확인 필요). 단청 채색 체험 사례(총 60~120분) 중 단계별 시간이 적힌 북촌단청공방 90분 수업(설명 20분·채색 60분·포장 10분)을 바탕으로, 수성 바니시가 손에 묻지 않을 만큼 마르는 시간(제품 자료 20~30분)을 마무리 앞에 둠', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-daegojang-1', 1, '도입', '장구의 구조와 재료(통·가죽·줄), 가죽 다루는 과정 설명', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 364줄'),
('ot-daegojang-1', 2, '시연', '가죽 올리기, 줄 꿰기와 조이기, 두드리며 소리 맞추는 방법 시연', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-daegojang-1', 3, '실습', '통에 가죽을 대고 줄을 꿰어 연결', null, '참고 시간 20분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 366줄'),
('ot-daegojang-1', 4, '실습', '줄을 당겨 조이고 매듭 짓기(마지막 조이기는 강사가 확인)', null, '참고 시간 15분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 353줄'),
('ot-daegojang-1', 5, '실습', '채로 두드려 소리를 들으며 줄을 조이거나 풀어 소리 맞추기(강사가 함께 확인)', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-daegojang-1', 6, '실습', '채 잡는 법을 배우고 기본 장단 쳐 보기', null, '참고 시간 10~15분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 356줄'),
('ot-daegojang-1', 7, '마무리', '완성한 소리 확인, 관리법 안내, 사진', null, '참고 시간 5분(사례 비율로 나눈 값, 장인 확인 필요). 미니 장구·북 만들기 체험 사례 10건(총 90~120분). 단계별 시간이 적힌 사례는 없고, 조립만 약 15분이라는 후기 1건. 두드리며 소리 맞추기 단계는 수업 내용으로 추가함(HYUNHEE 결정, 2026-12-13)', null, '미검증', '근거: 기획안 더미 입력 진행 순서 참고'),
('ot-mopiljang-1', 1, '도입', '붓의 구조와 털 종류, 전체 공정 설명', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 붓 만들기 체험 사례 7건(총 30분~2시간). 단계별 시간이 적힌 사례는 없고, 1시간짜리 사례는 모두 마지막 1~2공정만 참가자가 함', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 463줄'),
('ot-mopiljang-1', 2, '시연', '장인의 털 고르기·정렬 시범', null, '참고 시간 5~10분(사례 비율로 나눈 값, 장인 확인 필요). 붓 만들기 체험 사례 7건(총 30분~2시간). 단계별 시간이 적힌 사례는 없고, 1시간짜리 사례는 모두 마지막 1~2공정만 참가자가 함', 'https://brushstory.co.kr/edu/program/view/8', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 455줄 · 2026-12-13 원문 대조 not_found: 필장 시범·시연 언급 없음'),
('ot-mopiljang-1', 3, '실습', '미리 준비된 털을 정렬하고 쇠빗으로 빗기', null, '참고 시간 15~20분(사례 비율로 나눈 값, 장인 확인 필요). 붓 만들기 체험 사례 7건(총 30분~2시간). 단계별 시간이 적힌 사례는 없고, 1시간짜리 사례는 모두 마지막 1~2공정만 참가자가 함', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 463줄'),
('ot-mopiljang-1', 4, '실습', '실로 묶고 붓대에 결합한 뒤 풀 먹이기', null, '참고 시간 15분(사례 비율로 나눈 값, 장인 확인 필요). 붓 만들기 체험 사례 7건(총 30분~2시간). 단계별 시간이 적힌 사례는 없고, 1시간짜리 사례는 모두 마지막 1~2공정만 참가자가 함', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 463줄'),
('ot-mopiljang-1', 5, '마무리', '써 보기, 말리는 방법과 관리법 안내, 사진', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 붓 만들기 체험 사례 7건(총 30분~2시간). 단계별 시간이 적힌 사례는 없고, 1시간짜리 사례는 모두 마지막 1~2공정만 참가자가 함', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 463줄'),
('ot-hahyangju-1', 1, '도입', '하향주의 유래와 술이 익는 원리 설명', null, '참고 시간 15~20분(사례 비율로 나눈 값, 장인 확인 필요). 전통주 빚기 원데이 사례 10건(총 90~120분) 중 단계별 시간이 적힌 4건', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 549줄'),
('ot-hahyangju-1', 2, '시연', '누룩 불리기와 버무리기 시범', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 전통주 빚기 원데이 사례 10건(총 90~120분) 중 단계별 시간이 적힌 4건', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 549줄'),
('ot-hahyangju-1', 3, '실습', '미리 쪄서 식힌 고두밥에 누룩과 물을 넣어 버무리기', null, '참고 시간 30~35분(사례 비율로 나눈 값, 장인 확인 필요). 전통주 빚기 원데이 사례 10건(총 90~120분) 중 단계별 시간이 적힌 4건', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 557줄'),
('ot-hahyangju-1', 4, '실습', '용기에 담고 이름표 붙이기', null, '참고 시간 10분(사례 비율로 나눈 값, 장인 확인 필요). 전통주 빚기 원데이 사례 10건(총 90~120분) 중 단계별 시간이 적힌 4건', 'https://www.sssd.co.kr/m/class/detail/52029', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 543줄 · 2026-12-13 원문 대조 partial: 3단계: 개인별 멸균된 발효통(1L 용량) 지급, 개인 이름표 부착 / 완성작 약 1.5L~1.8L'),
('ot-hahyangju-1', 5, '마무리', '집에서 익히는 방법(젓는 횟수, 거르는 시기) 안내, 포장', null, '참고 시간 15~20분(사례 비율로 나눈 값, 장인 확인 필요). 전통주 빚기 원데이 사례 10건(총 90~120분) 중 단계별 시간이 적힌 4건', 'https://www.frip.co.kr/products/150413', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 539줄 · 2026-12-13 원문 대조 partial: The page supports an in-class explanation of home fermentation and has a ''1:1 문의'' button. The host''s contact is sent by KakaoTalk or text after purchase, for bo')
on conflict (template_id, step_no) do update set
  stage = excluded.stage, content = excluded.content, minutes = excluded.minutes, basis = excluded.basis, source_url = excluded.source_url, check_status = excluded.check_status, note = excluded.note, updated_at = now();

-- ===== 3. 준비물·안전·차별화·기대효과 후보 =====
-- 안전 주의사항은 모두 보유자 확인 필요(needs_holder_check). 대부분 일반 상식이나 다른 공방 사례다.
delete from public.oneday_template_notes where template_id like 'ot-%-1';
insert into public.oneday_template_notes (id, template_id, kind, body, needs_holder_check, sort_order, basis, source_url, check_status, note) values
('on-001', 'ot-jogakjang-1', 'host_supply', '재단된 은판', true, 1, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_조각장_차별화_기대효과_조사.md:92', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/조각장.seed.json 109줄'),
('on-002', 'ot-jogakjang-1', 'host_supply', '반지봉·거치대', false, 2, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/조각장.seed.json 110줄'),
('on-003', 'ot-jogakjang-1', 'host_supply', '각인기·작은 망치', true, 3, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_조각장_차별화_기대효과_조사.md:92', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/조각장.seed.json 111줄'),
('on-004', 'ot-jogakjang-1', 'host_supply', '줄·사포', false, 4, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/조각장.seed.json 112줄'),
('on-005', 'ot-jogakjang-1', 'host_supply', '마감 코팅제', false, 5, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/조각장.seed.json 113줄'),
('on-006', 'ot-jogakjang-1', 'participant_supply', '마스크(선택, 금속 가루가 날릴 수 있음)', true, 6, '서울 공방 준비물 칸(Y316 행의 외부 사례)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 52줄'),
('on-007', 'ot-jogakjang-1', 'safety', '안전상 만 13세 이상부터 가능(교육관 안내문의 유일한 안전 문구)', true, 7, '교육관 통합예약 안내문(A)', 'https://yeyak.daegu.go.kr/expr/detail/DSS_INST_00000108/MSM_PRGRM_00000316', '원문 확인', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 52줄 · 2026-12-13 원문 대조 일치'),
('on-008', 'ot-jogakjang-1', 'safety', '정·각인 펀치를 잡은 손가락 타격', true, 8, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 53줄'),
('on-009', 'ot-jogakjang-1', 'safety', '은판 절단면 베임', true, 9, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 53줄'),
('on-010', 'ot-jogakjang-1', 'safety', '줄·사포 작업의 금속가루', true, 10, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 53줄'),
('on-011', 'ot-jogakjang-1', 'safety', '토치를 쓰면 화상·머리카락 화재', true, 11, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 53줄'),
('on-012', 'ot-jogakjang-1', 'differentiation', '보유자가 직접 지도함. 시중 은반지 클래스 8건의 강사 소개는 주얼리 전공·대회 수상·디자이너 이력 수준이었음', false, 12, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 83줄'),
('on-013', 'ot-jogakjang-1', 'differentiation', '조각장의 전통 금속 조각기법과 문양을 체험에 담음. 시중 은반지 클래스 8건 중 역사·전통 기법 해설을 내세운 곳은 없었음', false, 13, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 84줄'),
('on-014', 'ot-jogakjang-1', 'differentiation', '시중 후기의 아쉬움("직접 하는 공정이 일부뿐", "디자인 선택지가 적음")에 대응해 각인과 성형을 참가자가 직접 함', false, 14, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 85줄'),
('on-015', 'ot-jogakjang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 15, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-016', 'ot-jogakjang-1', 'effect', '보유자 참여 체험에서 만족·재참여 의향이 높게 나온 사례가 있음(전주 공연형 1건, 자체 조사). 일반화하지 않음', false, 16, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 72줄'),
('on-017', 'ot-jogakjang-1', 'effect', '체험이 끝난 뒤 심화반·연계 프로그램 수요가 생길 수 있음(진주 은가락지 체험 참가자 후기)', false, 17, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 88줄'),
('on-018', 'ot-jogakjang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 18, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-019', 'ot-jogakjang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 19, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-020', 'ot-somokjang-1', 'host_supply', '재단된 판재', true, 20, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:100', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/소목장.seed.json 118줄'),
('on-021', 'ot-somokjang-1', 'host_supply', '끌·방망이', true, 21, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:106', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/소목장.seed.json 119줄'),
('on-022', 'ot-somokjang-1', 'host_supply', '사포', false, 22, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/소목장.seed.json 120줄'),
('on-023', 'ot-somokjang-1', 'host_supply', '식용 가능한 마감 오일(종류 확인 필요)', true, 23, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:107', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/소목장.seed.json 121줄'),
('on-024', 'ot-somokjang-1', 'host_supply', '작업용 장갑', true, 24, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:113', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/소목장.seed.json 122줄'),
('on-025', 'ot-somokjang-1', 'safety', '끌·칼은 몸 바깥으로 밀고 반대 손을 날 앞에 두지 않기', true, 25, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 65줄'),
('on-026', 'ot-somokjang-1', 'safety', '톱질 전 클램프로 고정', true, 26, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 65줄'),
('on-027', 'ot-somokjang-1', 'safety', '사포 분진', true, 27, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 65줄'),
('on-028', 'ot-somokjang-1', 'safety', '가시', true, 28, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 65줄'),
('on-029', 'ot-somokjang-1', 'safety', '건성유 오일 마감 시 오일 묻은 천의 자연발화', true, 29, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 65줄'),
('on-030', 'ot-somokjang-1', 'safety', '보안경은 시중 도마 클래스 7곳 모두 언급이 없음', true, 30, '시중 도마 원데이 7곳 집계', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 110줄'),
('on-031', 'ot-somokjang-1', 'safety', '보령 목재문화체험장은 장갑 금지, 보안경·마스크·귀마개를 요구함', true, 31, '보령 목재문화체험장(A)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 112줄'),
('on-032', 'ot-somokjang-1', 'differentiation', '보유자가 직접 지도함. 시중 도마 클래스 7건은 강사의 자격·수상·전공을 적지 않았음', false, 32, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 81줄'),
('on-033', 'ot-somokjang-1', 'differentiation', '전통 수공구(톱·대패·끌)와 소목 기법을 체험에 담음. 시중 7건 중 전통·짜맞춤·소목을 내세운 곳은 없었고 대부분 전동 기계를 씀', false, 33, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 82줄'),
('on-034', 'ot-somokjang-1', 'differentiation', '시중 후기의 아쉬움("거의 8할을 다 해주신")에 대응해 형태 따기와 다듬기를 참가자가 직접 함', true, 34, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://www.sssd.co.kr/m/class/detail/14347', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 74줄 · 2026-12-13 원문 대조 partial: 서울 성수 정근날 원데이 클래스. 참가자가 스케치, 재단, 모따기, 샌딩을 한다고 나옴. 장인 확인은 아님(모바일 화면으로 엶)'),
('on-035', 'ot-somokjang-1', 'effect', '시중 도마 클래스의 만족도가 높아 물건 자체의 수요는 확인됨(플랫폼 후기 88건 중 98% 만족, 105건 평점 4.9). 보유자 체험의 수치는 없음', false, 35, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://www.sssd.co.kr/m/class/detail/14347', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 94줄 · 2026-12-13 원문 대조 일치'),
('on-036', 'ot-somokjang-1', 'effect', '보유자 체험 참가자가 완성품에 애착을 보인 반응이 있음(서울 강남 국가무형유산전수교육관 다반 체험 "뭔가 벅찬 느낌", 1건). 일반화하지 않음', false, 36, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://www.korea.kr/news/policyNewsView.do?newsId=148903287', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 89줄 · 2026-12-13 원문 대조 different: 강남 국가무형문화재전수교육관(선정릉역), 소목장 소병진 오동나무 다반 체험 · 2026-12-13 바로잡음: 기사 장소는 완주가 아니라 서울 강남'),
('on-037', 'ot-somokjang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 37, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-038', 'ot-somokjang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 38, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-039', 'ot-somokjang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 39, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-040', 'ot-changhojang-1', 'host_supply', '재단된 창살 살대', true, 40, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:200', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/창호장.seed.json 114줄'),
('on-041', 'ot-changhojang-1', 'host_supply', '목공용 본드', true, 41, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:205', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/창호장.seed.json 115줄'),
('on-042', 'ot-changhojang-1', 'host_supply', '앞치마', false, 42, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/창호장.seed.json 116줄'),
('on-043', 'ot-changhojang-1', 'safety', '교육관 유의사항은 시간 안내뿐', true, 43, '교육관 통합예약 안내문(A)', 'https://yeyak.daegu.go.kr/expr/detail/DSS_INST_00000108/MSM_PRGRM_00000348', '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 76줄 · 2026-12-13 원문 대조 partial: 안내문 원문은 있으나 안전 관련 문구 없음'),
('on-044', 'ot-changhojang-1', 'safety', '참고: 수원 세살창호 장기 과정은 작업복·안전화 지참, 끌·망치 안전 사용법 설명', true, 44, '수원 세살창호 5회 과정(A)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 76줄'),
('on-045', 'ot-changhojang-1', 'safety', '살대 가시와 모서리', true, 45, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 77줄'),
('on-046', 'ot-changhojang-1', 'safety', '살대를 끼울 때 손가락 끼임', true, 46, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 77줄'),
('on-047', 'ot-changhojang-1', 'safety', '목재 알레르기 경고(Japan House London 구미코 코스터)', true, 47, 'Japan House London(A)', 'https://www.japanhouselondon.uk/venue-hire/cultural-offerings/kumiko-latticework-coaster-workshop', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 217줄 · 2026-12-13 원문 대조 일치'),
('on-048', 'ot-changhojang-1', 'safety', '공방 안에 가공 도구가 있으니 주의(河島建具 안내)', true, 48, '河島建具(A)', 'https://toyama.visit-town.com/visittour/kumiko-kawashimatategu', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 215줄 · 2026-12-13 원문 대조 일치'),
('on-049', 'ot-changhojang-1', 'differentiation', '국내 예약 플랫폼(프립·솜씨당·네이버)에서 창살 소품 원데이 상품을 찾지 못함. 비교할 국내 민간 상품이 없는 종목임', false, 49, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 23줄'),
('on-050', 'ot-changhojang-1', 'differentiation', '보유자가 직접 지도함. 보유자는 대한민국명장(창호제작, 2013)임. 일본 구미코 체험 9곳은 강사의 장인 칭호나 경력을 적지 않았음', false, 50, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://dgmh.co.kr/~changhojang', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 192줄 · 2026-12-13 원문 대조 일치'),
('on-051', 'ot-changhojang-1', 'differentiation', '못을 쓰지 않고 살대를 끼워 맞추는 전통 창호 기법과 문양의 뜻을 설명에 담음', false, 51, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://dgmh.co.kr/~work03/view?article_id=803', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 192줄 · 2026-12-13 원문 대조 일치'),
('on-052', 'ot-changhojang-1', 'differentiation', '해외 후기의 아쉬움("미리 만든 키트 조립일 뿐")에 대응하려면 톱질·망치질 같은 공정 하나를 참가자에게 남겨야 함(장인 확인 필요)', true, 52, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 204줄'),
('on-053', 'ot-changhojang-1', 'effect', '대구 교육관 체험 참가자가 완성품에 만족한 반응이 있음("내가 만든 아자살 창호", 블로그 1건). 일반화하지 않음', false, 53, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://m.blog.naver.com/the_innerlight/223628437353', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 192줄 · 2026-12-13 원문 대조 일치'),
('on-054', 'ot-changhojang-1', 'effect', '일본 구미코 체험은 평점 4.7~5.0을 받지만 후기 수가 1~24건으로 적음', false, 54, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 179줄'),
('on-055', 'ot-changhojang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 55, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-056', 'ot-changhojang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 56, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-057', 'ot-changhojang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 57, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-058', 'ot-dancheongjang-1', 'host_supply', '원형 원목판(지름 약 12cm, 걸이 구멍)', false, 58, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-059', 'ot-dancheongjang-1', 'host_supply', '원목 받침대', false, 59, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-060', 'ot-dancheongjang-1', 'host_supply', '걸이 끈', false, 60, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-061', 'ot-dancheongjang-1', 'host_supply', '꽃문양 밑그림 종이', false, 61, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-062', 'ot-dancheongjang-1', 'host_supply', '분채 안료(납·수은·비소 없는 색)', false, 62, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-063', 'ot-dancheongjang-1', 'host_supply', '아교 물', false, 63, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-064', 'ot-dancheongjang-1', 'host_supply', '채색 붓·선 긋기 붓', false, 64, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 117줄'),
('on-065', 'ot-dancheongjang-1', 'host_supply', '팔레트', false, 65, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 119줄'),
('on-066', 'ot-dancheongjang-1', 'host_supply', '물컵', false, 66, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 120줄'),
('on-067', 'ot-dancheongjang-1', 'host_supply', '수성 바니시와 바니시 붓', false, 67, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 117줄'),
('on-068', 'ot-dancheongjang-1', 'host_supply', '앞치마·팔토시', false, 68, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-069', 'ot-dancheongjang-1', 'host_supply', '물티슈', false, 69, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 121줄'),
('on-070', 'ot-dancheongjang-1', 'host_supply', '테이블 보호 비닐', false, 70, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/단청장.seed.json 122줄'),
('on-071', 'ot-dancheongjang-1', 'host_supply', '포장 주머니', false, 71, null, null, '미검증', '근거: 기획안 더미 입력'),
('on-072', 'ot-dancheongjang-1', 'participant_supply', '물감이 묻어도 되는 옷', true, 72, '기사 속 강사 발언(B)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 87줄'),
('on-073', 'ot-dancheongjang-1', 'safety', '옷에 안료가 묻지 않도록(기사 속 강사 발언)', true, 73, '기사(B)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 87줄'),
('on-074', 'ot-dancheongjang-1', 'safety', '옷·피부 착색', true, 74, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 88줄'),
('on-075', 'ot-dancheongjang-1', 'safety', '어린이가 안료를 입에 넣는 것 주의', true, 75, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 88줄'),
('on-076', 'ot-dancheongjang-1', 'safety', '전통 광물 안료 중 연단(납 화합물) 같은 유해 성분이 있어 실제 쓰는 안료 확인 필요', true, 76, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 88줄'),
('on-077', 'ot-dancheongjang-1', 'differentiation', '보유자가 직접 지도함. 시중 6건 중 강사 개인의 자격을 적은 곳은 1건이었고 나머지는 공방 단위 소개이거나 확인되지 않음', false, 77, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 285줄'),
('on-078', 'ot-dancheongjang-1', 'differentiation', '실제 단청에 쓰는 전통 안료로 채색함. 시중에는 아크릴 물감을 쓰는 곳이 있음(전통 안료 사용 여부는 장인 확인 필요)', true, 78, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 333줄'),
('on-079', 'ot-dancheongjang-1', 'differentiation', '문양의 뜻을 충분히 설명함. 공공 체험 후기에 "문양 설명이 짧아 아쉬움"이 있었음', false, 79, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 303줄'),
('on-080', 'ot-dancheongjang-1', 'differentiation', '밑그림 옮기기(타분)부터 선 긋기까지 단청 순서를 따름. 시중에는 문양이 미리 그려진 바탕에 색만 칠하는 곳이 있음', true, 80, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 334줄'),
('on-081', 'ot-dancheongjang-1', 'effect', '무형유산 보유자에게 직접 배운 점을 좋게 본 후기가 있음(부산전통예술관 "직접 배울 수 있어서 너무 좋은 시간", 공식 후기 게시판). 일반화하지 않음', false, 81, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://btac.co.kr/BoardExecute.do?pageid=BOARD00034&command=View&idx=40', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 321줄 · 2026-12-13 원문 대조 일치'),
('on-082', 'ot-dancheongjang-1', 'effect', '시중 단청 원데이 클래스의 후기는 표본이 적어 수요를 수치로 말하기 어려움(프립·솜씨당 후기 0건)', false, 82, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 296줄'),
('on-083', 'ot-dancheongjang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 83, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-084', 'ot-dancheongjang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 84, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-085', 'ot-dancheongjang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 85, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-086', 'ot-daegojang-1', 'host_supply', '미니 장구 키트(오동나무 통·소가죽 북면·조임 끈·열채)', true, 86, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:420', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/대고장.seed.json 109줄'),
('on-087', 'ot-daegojang-1', 'safety', '끈을 당길 때 손 쓸림', true, 87, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 100줄'),
('on-088', 'ot-daegojang-1', 'safety', '어린이의 끈 감김', true, 88, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 100줄'),
('on-089', 'ot-daegojang-1', 'safety', '북통을 직접 만드는 공정이면 인두·사포가 나와 화상·분진 대비 필요(국내 장구·북 사례에서 안전 안내 확인 못 함)', true, 89, '대전 난타북 과정(B)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 426줄'),
('on-090', 'ot-daegojang-1', 'differentiation', '프립·솜씨당에서 장구·북 만들기 상품을 찾지 못함. 민간 유료 체험은 전국에 3건뿐이고 대구에는 없음', false, 90, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 370줄'),
('on-091', 'ot-daegojang-1', 'differentiation', '대고장 무형유산 보유자가 직접 지도하고 가죽과 조율법을 설명함(강사가 보유자인지 전승교육사인지는 확인 필요)', true, 91, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 419줄'),
('on-092', 'ot-daegojang-1', 'differentiation', '만든 뒤 채 잡는 법과 기본 장단을 배워 직접 쳐 봄. 조립만 하면 약 15분이라는 후기가 있어 설명과 연주로 시간을 채움', false, 92, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 423줄'),
('on-093', 'ot-daegojang-1', 'differentiation', '오동나무 통과 소가죽 같은 실제 장구 재료를 씀. 다른 사례에는 도자기 통을 쓰는 곳이 있음(재료는 장인 확인 필요)', true, 93, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 383줄'),
('on-094', 'ot-daegojang-1', 'effect', '미니 장구 체험의 수요가 확인됨(국립부산국악원 정원 60명에 71명 접수)', false, 94, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://busan.gugak.go.kr/BG/contents/BG0202010000.do?schM=view&seq=408&lecType=family&lecCategory=022', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 413줄 · 2026-12-13 원문 대조 일치'),
('on-095', 'ot-daegojang-1', 'effect', '무형유산 체험 키트 판매가 늘고 있음(케이티풀 6종 합계 2026년 상반기 1,300개 이상, 전년 약 200개). 2차 자료임', false, 95, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 414줄'),
('on-096', 'ot-daegojang-1', 'effect', '어른도 즐겁게 참여했다는 반응이 있음(대구 2021년 체험 후기). 일반화하지 않음', false, 96, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 389줄'),
('on-097', 'ot-daegojang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 97, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-098', 'ot-daegojang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 98, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-099', 'ot-daegojang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 99, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-100', 'ot-mopiljang-1', 'host_supply', '붓털', true, 100, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:491', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/모필장.seed.json 103줄'),
('on-101', 'ot-mopiljang-1', 'host_supply', '종이띠', false, 101, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/모필장.seed.json 104줄'),
('on-102', 'ot-mopiljang-1', 'host_supply', '실', false, 102, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/모필장.seed.json 105줄'),
('on-103', 'ot-mopiljang-1', 'host_supply', '접착제', false, 103, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/모필장.seed.json 106줄'),
('on-104', 'ot-mopiljang-1', 'host_supply', '붓대', true, 104, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:491', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/모필장.seed.json 107줄'),
('on-105', 'ot-mopiljang-1', 'safety', '쇠빗 날', true, 105, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 111줄'),
('on-106', 'ot-mopiljang-1', 'safety', '접착제', true, 106, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 111줄'),
('on-107', 'ot-mopiljang-1', 'safety', '털 날림과 알레르기', true, 107, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 111줄'),
('on-108', 'ot-mopiljang-1', 'safety', '달군 송곳 화상', true, 108, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 111줄'),
('on-109', 'ot-mopiljang-1', 'safety', '창칼로 붓대 깎기·달군 송곳 같은 날붙이·열 도구가 나오는 사례가 있으나 보호구 안내가 있는 사례는 못 찾음', true, 109, '나라붓(M10)·달빛공방(M15) 사례', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 505줄'),
('on-110', 'ot-mopiljang-1', 'differentiation', '프립·솜씨당에서 붓 만들기 클래스를 찾지 못함. 국내 상설 체험은 춘천 붓이야기박물관 1곳이 확인됨', false, 110, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 469줄'),
('on-111', 'ot-mopiljang-1', 'differentiation', '보유자가 직접 지도함. 이인훈 보유자는 할아버지(이달호)·아버지(이상재)에 이어 3대째 붓을 만들며 황모붓·장액붓 같은 전통 붓을 만듦', true, 111, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://news.kbs.co.kr/news/view.do?ncd=5098464', '원문 확인', '2026-12-13 기사 확인: KBS 대구 2021-01-19, 대경일보 2019-07-04, 매일신문 2004-06-30 등 6건. 근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 모필장 차별화'),
('on-112', 'ot-mopiljang-1', 'differentiation', '초보자도 1시간 안에 마칠 수 있게 털 준비를 미리 해 둠. 보유자 체험 후기에 "초보자에겐 너무 어려운 일"이 있었음', true, 112, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 481줄'),
('on-113', 'ot-mopiljang-1', 'differentiation', '만든 붓으로 직접 써 보고 관리법을 배움. 후기에서 좋게 꼽힌 점임("붓 관리하는 방법도")', false, 113, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 481줄'),
('on-114', 'ot-mopiljang-1', 'effect', '보유자에게 배운 경험을 좋게 본 후기가 있음("장인의 포스를 가까이에서 느낄 수 있어 감사", 1건). 일반화하지 않음', false, 114, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://brunch.co.kr/@55035e5cbde9407/135', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 482줄 · 2026-12-13 원문 대조 일치'),
('on-115', 'ot-mopiljang-1', 'effect', '붓 체험의 만족도·참여율 수치는 공개된 것이 없음(춘천 체험의 네이버 예약 평점 5.0, 4명뿐)', false, 115, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://m.booking.naver.com/booking/6/bizes/579281/items/4509643', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 487줄 · 2026-12-13 원문 대조 일치'),
('on-116', 'ot-mopiljang-1', 'effect', '캘리그라피를 하는 2030과 이어질 수 있음(보유자의 2019년 인터뷰 발언). 참가 전환 근거는 없음', false, 116, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://www.dkilbo.com/news/articleView.html?idxno=184858', '원문 확인', '근거: one-day-class/무형유산_보유자_공개발언_조사.md 178줄 · 2026-12-13 원문 대조 일치'),
('on-117', 'ot-mopiljang-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 117, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-118', 'ot-mopiljang-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 118, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-119', 'ot-mopiljang-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 119, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄'),
('on-120', 'ot-hahyangju-1', 'host_supply', '고두밥', true, 120, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:634', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 122줄'),
('on-121', 'ot-hahyangju-1', 'host_supply', '누룩', true, 121, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:630', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 123줄'),
('on-122', 'ot-hahyangju-1', 'host_supply', '물', false, 122, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 124줄'),
('on-123', 'ot-hahyangju-1', 'host_supply', '발효 용기', true, 123, '더미 입력(seed) 준비물 / 조사 근거: 원데이클래스_6종_진행순서_차별화_조사.md:630', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 125줄'),
('on-124', 'ot-hahyangju-1', 'host_supply', '앞치마', false, 124, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 126줄'),
('on-125', 'ot-hahyangju-1', 'host_supply', '일회용 장갑', false, 125, '더미 입력(seed) 준비물', null, '미검증', '근거: one-day-class/class-plan-agent/examples/seeds/하향주.seed.json 127줄'),
('on-126', 'ot-hahyangju-1', 'safety', '음주가 수반될 수 있으니 대중교통 이용(국립대구과학관 막걸리 빚기 안내)', true, 126, '국립대구과학관 안내(A)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 122줄'),
('on-127', 'ot-hahyangju-1', 'safety', '찜기 증기 화상', true, 127, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 123줄'),
('on-128', 'ot-hahyangju-1', 'safety', '밀누룩 알레르기', true, 128, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 123줄'),
('on-129', 'ot-hahyangju-1', 'safety', '손 위생', true, 129, '일반 상식(출처 없음, [추정])', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 123줄'),
('on-130', 'ot-hahyangju-1', 'safety', '청소년보호법 제28조: 청소년에게 주류 제공 금지', true, 130, '법령(A/A*)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 125줄'),
('on-131', 'ot-hahyangju-1', 'safety', '조세범 처벌법 제6조: 무면허 제조·판매 처벌, 개인 자가소비 제조는 제외', true, 131, '법령(A/A*)', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 125줄'),
('on-132', 'ot-hahyangju-1', 'safety', '견과류·밀가루 알레르기 참여 불가를 명시한 사례가 있음(누룩은 밀로 만드는 경우가 많음)', true, 132, '모카클래스(발췌)', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 646줄'),
('on-133', 'ot-hahyangju-1', 'safety', '시음을 넣는다면 신분 확인 방법을 정해야 함', true, 133, '조사 문서 확인 항목', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 642줄'),
('on-134', 'ot-hahyangju-1', 'differentiation', '무형유산 전통주의 보유자가 직접 지도함. 시중 6건의 강사는 양조사·소믈리에·요리사·대회 수상 이력으로 소개됨', false, 134, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 561줄'),
('on-135', 'ot-hahyangju-1', 'differentiation', '하향주의 유래와 제법을 설명에 담음. 대구에서 하향주를 빚어 보는 체험은 지금까지 열린 적이 없음', false, 135, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_도구_안전_준비물_조사.md 119줄'),
('on-136', 'ot-hahyangju-1', 'differentiation', '시중 후기의 아쉬움("고두밥과 누룩 섞기 뿐")에 대응하려면 직접 하는 공정을 늘려야 함(범위는 무형유산 보유자 확인 필요)', true, 136, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 539줄'),
('on-137', 'ot-hahyangju-1', 'differentiation', '집에서 익히는 동안의 관리법을 안내함. 시중 후기에 집 발효 실패("신맛만 강해져서") 사례가 있었음', false, 137, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 589줄'),
('on-138', 'ot-hahyangju-1', 'effect', '전통주 빚기 클래스의 수요가 확인됨(프립 2곳 평점 4.8~5.0, 후기 19~62건)', false, 138, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://frip.co.kr/products/124134', '원문 확인', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 619줄 · 2026-12-13 원문 대조 일치'),
('on-139', 'ot-hahyangju-1', 'effect', '양조장 체험 수요가 늘고 있음(찾아가는 양조장 2025년 예약 4,820건, 전년 대비 31.7% 증가). 농식품부 인용 기사임', false, 139, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', 'https://www.newspim.com/news/view/20260626000815', '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 621줄 · 2026-12-13 원문 대조 partial: This is a press article (B), not the original ministry data; no 농식품부 release or link is cited. A Dailian search snippet (2026-04-23, body not opened) gives 2025'),
('on-140', 'ot-hahyangju-1', 'effect', '집에서 술을 익히는 과정 자체가 재미로 꼽힘(시중 후기 "반려술"). 클래스가 끝난 뒤에도 경험이 이어짐', false, 140, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_6종_진행순서_차별화_조사.md 582줄'),
('on-141', 'ot-hahyangju-1', 'effect', '정원 대비 참여율, 7점 척도 만족도, 추천·재참여 의향으로 성과를 잴 수 있음. 국립무형유산원과 전주 사례가 쓰는 방식임', false, 141, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 86줄'),
('on-142', 'ot-hahyangju-1', 'effect', '2030이 전통 굿즈의 주 구매층이라는 자료가 있어 굿즈 연계 가능성이 있음. 체험 후 구매 전환 근거는 없음', false, 142, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 75줄'),
('on-143', 'ot-hahyangju-1', 'effect', '클래스 개설 수와 2030 참가자 수는 다음 지원사업을 따는 근거가 됨(공명 BM)', false, 143, '더미 입력(seed) 후보 문구, 근거 줄은 조사 문서', null, '미검증', '근거: one-day-class/원데이클래스_조각장_차별화_기대효과_조사.md 90줄')
on conflict (id) do update set
  template_id = excluded.template_id, kind = excluded.kind, body = excluded.body, needs_holder_check = excluded.needs_holder_check, sort_order = excluded.sort_order, basis = excluded.basis, source_url = excluded.source_url, check_status = excluded.check_status, note = excluded.note, updated_at = now();

-- ===== 4. 비용 (에이전트 입력이 지금 쓰는 항목 + 교육관 대관료) =====
-- amount 는 손익 계산에 쓰는 값, amount_low·amount_high 는 조사한 최저·최고. 항목을 바꾼 옛 값(대고장 부품별, 모필장 부품별)과 선택 항목은 넣지 않았다.
delete from public.oneday_costs where id like 'oc-%';
insert into public.oneday_costs (id, item_id, template_id, scope, name, amount, amount_low, amount_high, qty_note, vendor, is_estimate, basis, source_url, check_status, note) values
('oc-001', null, null, 'per_person', '참가자 상해보험 1일', 1000, 500, 5000, '1인 1일', null, true, '2026-12-10~11 조사, 상해형 1일 중간값으로 입력 1,000원', 'edu-safety.org/edu/business/deduction/1', '원문 확인', '근거: one-day-class/원데이클래스_7번_보강_조사.md 156줄 · C-002 현장체험학습안전공제 유치원·초·중학생 500원, 고등학생·성인 600원 / 1인(무박 1일): 2026-12-13 원문 대조 일치 / C-004 보험 대리점(lifeins.co.kr) 20대 1,500원 / 40대 2,000원 / 60대 4,000원 / 70대 5,000원 정도: 2026-12-13 원문 대조 일치 / C-005 보험 대리점(lifeins.co.kr) 40대 2,000원: 2026-12-13 원문 대조 일치 / C-006 보험 대리점(lifeins.co.kr) 70대 5,000원: 2026-12-13 원문 대조 일치 · 중간값 범위 1,000~2,000원 중 1,000원 선택. 판매처 하나의 값이 아님'),
('oc-002', null, null, 'per_session', '교육관 대관료 (공동강의실 1회, 면제 가정)', 0, 0, 44000, '회당 1회(3시간 단위: 09~12 / 14~17 / 18~21시)', '대구무형유산전수교육관(대구광역시 조례 별표)', false, '조례 2025-12-10 개정 기준. 보유자·단체 개최 무형유산 행사는 사용료 면제(제10조)라 입력 0원', 'https://www.law.go.kr/자치법규/대구광역시무형유산전수교육관설치및운영조례', '원문 확인', '근거: one-day-class/원데이클래스_7번_보강_조사.md 9줄 · C-008 대구무형유산전수교육관(대구광역시 조례 별표) 40,000원 / 1회, 부가세 별도(포함 44,000원): 2026-12-13 원문 대조 일치 · 공방·예능교육실 사용료 못 찾음. 영리 목적 사용 명시 규정 못 찾음. seed fixed에는 대관료 항목 자체가 없음(0원 취급)'),
('oc-003', null, null, 'per_session', '다과 (음료·간식, 회당)', 20000, null, null, '회당 1회, 인원 무관', null, true, 'HYUNHEE 결정 2026-12-11, 근거 사례 없는 가정값', null, '미검증', '근거: one-day-class/더미값_정리.md 164줄 ·  · 가정값(근거 사례 없음)'),
('oc-004', 'jogakjang', 'ot-jogakjang-1', 'per_person', '925 은 판재선 폭 3mm 약 5cm', 12700, 7056, 32940, '약 5cm (두께 1.5mm·폭 3mm)', '영진재료(종로)', true, '2026-12-10, 소매, A 등급', 'youngtool.com/product/detail.html?product_no=35790', '원문 확인', '근거: one-day-class/조각장_원데이클래스_재료비_조사.md 76줄 · C-010 영진재료(종로) 12,700원 / 5cm (1m 256,000원): 2026-12-13 원문 대조 일치 · 반지 길이 5~6cm 가정[추정]. 은판 VAT 포함 여부 미확인. amount_low/high는 문서 계산식(3g×2,352 / 6g×5,490)을 곱한 값으로 문서에 품목별 금액 표기는 없음'),
('oc-005', 'jogakjang', 'ot-jogakjang-1', 'per_person', '사포바', 2000, null, null, '1개', '삼정재료', false, '2026-12-10, 소매, A 등급', null, '미검증', '근거: one-day-class/조각장_원데이클래스_재료비_조사.md 76줄 · C-013 삼정재료 2,000원 / 1개: 출처 주소 없음(md 근거만) · URL 없음'),
('oc-006', 'jogakjang', 'ot-jogakjang-1', 'per_person', '니트릴장갑 2장', 291, null, null, '2장', '마미손', true, '2026-12-10, 소매, A 등급', null, '미검증', '근거: one-day-class/조각장_원데이클래스_재료비_조사.md 76줄 · C-014 마미손 14,540원 / 100매 (장당 약 145원): 출처 주소 없음(md 근거만) · 1인 2장은 계산식에서 나온 값(291원). seed는 290원·''일회용 장갑 2장''으로 표기. URL 없음'),
('oc-007', 'somokjang', 'ot-somokjang-1', 'per_person', '도마 판재 1장 (아울림 느티 도마재)', 27500, 16500, 32000, '1장, 약 400×250×25mm [추정]', '아울림', false, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 부가세 포함 환산', 'https://aullim.shop/product/detail.html?product_no=1236', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 98줄 · C-017 아울림 25,000원 / 1장 (부가세 별도, 포함 환산 27,500원), 25T×240~250×450: 2026-12-13 원문 대조 일치 · 판재 규격 [추정](메이커아카데미 키트 참고). 배송 개별용달 착불 25,000원부터'),
('oc-008', 'somokjang', 'ot-somokjang-1', 'per_person', '천사포 사각사포 6장', 1200, 540, 4320, '6장 (최저 경우 3장)', '디지우드', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'https://digiwood.co.kr/product/detail.html?product_no=84', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 99줄 · C-020 디지우드 200원 / 1장 (1박스 200개입 36,000원): 2026-12-13 원문 대조 일치 · 사용량은 키트 구성 수량(나무도적 6매)'),
('oc-009', 'somokjang', 'ot-somokjang-1', 'per_person', '도마용 미네랄오일 20mL', 520, 300, 1123, '20mL', 'MESSA(라미공방)', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'https://ramygongbang.co.kr/75?idx=155', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 100줄 · C-023 MESSA(라미공방) 13,000원 / 500mL (26원/mL): 2026-12-13 원문 대조 일치 · 사용량은 나무도적 키트 구성(미네랄오일 20ml). 식품등급 표기 여부 문서에 없음'),
('oc-010', 'somokjang', 'ot-somokjang-1', 'per_person', '반코팅 장갑 1켤레', 238, 200, 400, '1켤레 [추정: 1인 1켤레 지급 가정]', '잡템마켓', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'https://jobitem.co.kr/product/%EA%B5%AD%EC%82%B0-%EB%B9%A8%EA%B0%84%EB%B0%98%EC%BD%94%ED%8C%85%EC%9E%A5%EA%B0%91-10%EC%BC%A4%EB%A0%88/62', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 101줄 · C-026 잡템마켓 2,380원 / 10켤레: 2026-12-13 원문 대조 일치 · [추정] 1인 1켤레'),
('oc-011', 'changhojang', 'ot-changhojang-1', 'per_person', '살대 1.6m (훞파인 20×20 각재)', 3520, 450, 7466, '1.6m [추정] (울거미 4 + 살 3+3, 손실 10%)', '목봉우드', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 부가세 포함 환산', 'mokbongwood.com/각재가격', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 186줄 · C-029 목봉우드 2,000원 / 1m, 부가세 별도 (포함 환산 2,200원/m): 2026-12-13 원문 대조 일치 · 살대 사용량은 일본 구미코 코스터 키트 참고 [추정]. 완성 크기 15×15cm 정자살 가정 [추정]. 재단·홈 가공 인건비 제외'),
('oc-012', 'changhojang', 'ot-changhojang-1', 'per_person', '목공 본드 오공205 3g', 11, 4, 200, '3g (최저 1g / 최고 6g)', '11번가 판매자(오공205 단품)', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', '11st.co.kr/products/1909952593', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 186줄 · C-032 11번가 판매자(오공205 단품) 2,900원 / 800g (배송비 3,000원), 3.63원/g: 2026-12-13 원문 대조 일치 · 본드 사용량 계산값 0.6g, 3g은 가정. URL은 문서에 ''위와 같음''으로 L171 주소를 가리킴'),
('oc-013', 'changhojang', 'ot-changhojang-1', 'per_person', '사포 220방 반 장', 245, 123, 490, '1/2장 (최저 1/4 · 최고 1장) [추정]', 'woodworker.co.kr', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'woodworker.co.kr/product/detail.html?product_no=4523', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 186줄 · C-035 woodworker.co.kr 4,900원 / 종이사포 10장 (490원/장): 2026-12-13 원문 대조 일치 · 제공 여부 미확인, 사용량 [추정]'),
('oc-014', 'changhojang', 'ot-changhojang-1', 'per_person', '일회용 부직포 앞치마 1매', 59, 0, 59, '1매 (최저는 재사용 가정 0원)', 'pack2u', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'pack2u.co.kr/product/…/3958', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 186줄 · C-036 pack2u 5,900원 / 100매 (59원/매): 2026-12-13 원문 대조 일치 · URL 중간 생략(…)'),
('oc-015', 'dancheongjang', 'ot-dancheongjang-1', 'per_person', '컵받침 바탕 1개 (단청 문양 컵받침 DIY키트)', 2200, 850, 3000, '1개', '에듀팜몰', false, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'edufarmmall.co.kr/product/…/29173', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 266줄 · C-039 에듀팜몰 2,200원 / 1개: 2026-12-13 원문 대조 일치 · 키트를 바탕으로 간주 [추정]. 구성품은 이미지라 확인 못 함. URL 중간 생략(…)'),
('oc-016', 'dancheongjang', 'ot-dancheongjang-1', 'per_person', '안료 3g (가일전통안료 장단)', 300, 13, 2400, '6색 총 3g [추정]', '가일전통안료', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'kcolor.co.kr/product/detail.html?product_no=1119', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 267줄 · C-042 가일전통안료 100,000원 / 1kg (100원/g): 2026-12-13 원문 대조 일치 · 안료 사용량 근거 없음 [추정]'),
('oc-017', 'dancheongjang', 'ot-dancheongjang-1', 'per_person', '아교 0.18g', 10, 0, 104, '0.18g [추정] (최저 0, 최고 1.8g)', '가일전통안료', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'kcolor.co.kr/product/detail.html?product_no=170', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 268줄 · C-045 가일전통안료 58,000원 / 1kg (58원/g): 2026-12-13 원문 대조 일치 · [추정] 아교 기준은 검색 발췌(요약만 확인)'),
('oc-018', 'dancheongjang', 'ot-dancheongjang-1', 'per_person', '물티슈 3매', 36, 24, 60, '3매 [추정] (최저 2, 최고 5)', '컬리', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'kurly.com/goods/5138446', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 269줄 · C-046 컬리 12,100원~ / 100매×10팩 (1매당 12원): 2026-12-13 원문 대조 일치 · 사용량 근거 자료 없음 [추정]'),
('oc-019', 'dancheongjang', 'ot-dancheongjang-1', 'per_person', '테이블 보호 비닐 (4인 1매)', 38, 25, 150, '180×180cm 1매를 4인 사용 [추정]', '다담아', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'dadama.org/product/…/3780', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 270줄 · C-047 다담아 1,500원 / 10매, 부가세 포함: 2026-12-13 원문 대조 일치 · 사용량 근거 자료 없음 [추정]. URL 중간 생략(…)'),
('oc-020', 'daegojang', 'ot-daegojang-1', 'per_person', '미니 장구 재료 (교육관 2021년 체험 재료비)', 20000, null, null, '1개 (통·가죽·열채)', '대구무형유산전수교육관(2021 활성화사업 기능체험)', false, '2021년 체험 포스터 이미지, A 등급. 2026-12-11 입력값으로 채택(임시)', 'https://dgmh.co.kr/~work03/view?article_id=787', '원문 확인', '근거: one-day-class/원데이클래스_7번_보강_조사.md 96줄 · C-048 대구무형유산전수교육관(2021 활성화사업 기능체험) 재료비 장식용 장구 20,000원 / 딸랑이 북 10,000원: 2026-12-13 원문 대조 일치 · 임시값, 장인 확인 필요(더미값_정리.md L166). 판매가가 아니라 2021년 체험 재료비. 7번 보강 조사 요약(L11)에는 아직 29,000원으로 적혀 있음'),
('oc-021', 'mopiljang', 'ot-mopiljang-1', 'per_person', '붓 재료 한 벌 (털·붓대·실·접착제)', 10000, null, null, '1인 1벌', '서울 성북문화원 필장 일일체험(재료비)', false, '2026-11-27 체험 공지(2026-11-03 등록), A 등급. 2026-12-11 입력값으로 채택(임시)', 'kculture.or.kr', '원문 확인', '근거: one-day-class/모필장_원데이클래스_재료비_조사.md 151줄 · C-062 서울 성북문화원 필장 일일체험(재료비) 재료비 10,000원 / 1인 (계좌이체, 10명): 2026-12-13 원문 대조 일치 · 임시값, 장인 확인 필요. 판매가가 아니라 다른 지역 체험이 받는 재료비(원가는 더 낮을 수 있음). URL은 도메인만 있음. 원데이클래스_재료비_조사.md 5장(244원)과 7번 보강(붓털 48원)을 대체'),
('oc-022', 'hahyangju', 'ot-hahyangju-1', 'per_person', '찹쌀 400g (생쌀)', 1272, 1196, 2360, '400g [추정] (고두밥 550g 환산)', '현대농산(국산 찹쌀 5kg)', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 중간은 확인 단가 5개의 중앙값', 'https://hdns.co.kr/category/%EC%B0%B9%EC%8C%80%C2%B7%ED%98%84%EB%AF%B8%EC%B0%B9%EC%8C%80/31', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 564줄 · C-068 현대농산(국산 찹쌀 5kg) 15,900원 / 5kg (3,180원/kg): 2026-12-13 원문 대조 일치 · [추정] 사용량(찌면 1.35배 가정). 실제 하향주 제법(밑술+덧술, 약재) 아님. 키트 기준이면 1kg'),
('oc-023', 'hahyangju', 'ot-hahyangju-1', 'per_person', '누룩 150g (확인 단가 중앙값)', 878, 600, 1170, '150g (수업 글 기준)', null, true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 중간은 확인 단가 4개의 중앙값', 'http://noolook.kr/shop/item.php?it_id=1610462752', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 565줄 · C-072 금정산성(noolook.kr) 24,000원 / 6kg (4,000원/kg): 2026-12-13 원문 대조 일치 / C-073 식초몰(송학곡자) 4,700원 / 1kg: 2026-12-13 원문 대조 일치 / C-074 금정산성(noolook.kr) 21,000원 / 3kg (7,000원/kg): 2026-12-13 원문 대조 일치 / C-075 식초몰(송학곡자) 7,800원 / 1kg: 2026-12-13 원문 대조 일치 · 판매처 하나의 값이 아님(송학곡자 미국밀·금정산성 국내산의 중앙값). 실제 하향주가 누룩 원가 미확인'),
('oc-024', 'hahyangju', 'ot-hahyangju-1', 'per_person', '물 550mL (생수)', 176, 0, 176, '550mL (최저는 끓여 식힌 수돗물 0원 [추정])', '동원몰(동원샘물)', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함', 'https://www.dongwonmall.com/product/detail.do?productId=001387769', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 566줄 · C-076 동원몰(동원샘물) 3,850원 / 2L×6병 (밴드플러스 회원가 3,460원), 321원/L: 2026-12-13 원문 대조 일치 · 물 양이 참고 글 안에서 550mL와 1L 이상으로 엇갈림'),
('oc-025', 'hahyangju', 'ot-hahyangju-1', 'per_person', '발효 용기 PET 3L 1개', 1283, 1283, 49000, '1개 (3~4L)', '대경페트', true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 박스 단위(대량)', 'https://dkpet.kr/product/3l-60%EA%B0%9C/83', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 572줄 · C-077 대경페트 77,000원 / 3L PET 60개 박스 (1,283원/개): 2026-12-13 원문 대조 일치 · 문서 중간값은 16,400원(용기 단가 중앙값)이나 입력은 ''PET 용기로 고정할 때'' 행(3,827원)을 씀'),
('oc-026', 'hahyangju', 'ot-hahyangju-1', 'per_person', '일회용 앞치마 1매 (확인 단가 중앙값)', 78, 42, 333, '1매 [추정]', null, true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 중간은 확인 단가 4개의 중앙값', 'https://morglad.co.kr/product/%EC%9D%BC%ED%9A%8C%EC%9A%A9-%EC%95%9E%EC%B9%98%EB%A7%88100%EB%A7%A4/74', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 568줄 · C-082 모올글래드 4,200원 / 100매: 2026-12-13 원문 대조 일치 / C-083 11번가 판매자 7,500원 / 100매: 2026-12-13 원문 대조 일치 / C-084 뉴월드키친 8,000원 / 흰색 100매: 2026-12-13 원문 대조 일치 / C-085 다이소몰 1,000원 / 3매: 2026-12-13 원문 대조 일치 · 판매처 하나의 값이 아님. 사용량 수치 근거 없음 [추정]'),
('oc-027', 'hahyangju', 'ot-hahyangju-1', 'per_person', '일회용 장갑 2매 (확인 단가 중앙값)', 140, 40, 240, '2매(1켤레) [추정]', null, true, '2026-12-10 판매 페이지 본문 확인(조사 에이전트), 소매가, 배송비 제외, 원문 재대조 안 함, 중간은 확인 단가 2개의 중앙값', 'https://www.daisomall.co.kr/pd/pdr/SCR_PDR_0001?pdNo=1025270', '원문 확인', '근거: one-day-class/원데이클래스_재료비_조사.md 569줄 · C-087 다이소몰(3M 프레시 실속) 2,000원 / 100매: 2026-12-13 원문 대조 일치 / C-088 11번가 판매자(3M) 12,000원 / 100매: 2026-12-13 원문 대조 일치 · 판매처 하나의 값이 아님. 사용량 수치 근거 없음 [추정]')
on conflict (id) do update set
  item_id = excluded.item_id, template_id = excluded.template_id, scope = excluded.scope, name = excluded.name, amount = excluded.amount, amount_low = excluded.amount_low, amount_high = excluded.amount_high, qty_note = excluded.qty_note, vendor = excluded.vendor, is_estimate = excluded.is_estimate, basis = excluded.basis, source_url = excluded.source_url, check_status = excluded.check_status, note = excluded.note, updated_at = now();

-- ===== 5. 보유자의 말 후보 (본인 확인 전) =====
insert into public.holder_quotes (id, item_id, holder_name, quote, quote_type, topic, media, published, holder_confirmed, source_url, note) values
('hq-001', 'jogakjang', '김용운', '"장인은 절대 부자가 될 수 없습니다. 그저 만드는 것이 재미있어야 지속할 수 있습니다. 그런 뚝심있는 젊은이들이 많았으면 좋겠습니다."', '직접 인용', '젊은 세대, 전승', '영남일보 [이사람]', '2018-01-19 (URL 번호 기준. 본문의 날짜는 확인 못 함)', false, 'http://www.yeongnam.com/mnews/newsview.do?mode=newsView&newskey=20180119.010350801030001', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (문답형 인터뷰의 답변) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 40줄 · 본인 확인 전에는 후보로만 씀'),
('hq-002', 'jogakjang', '김용운', '"아직도 저는 작업을 할 때가 가장 행복하고 작업하지 않고 있는 시간이 오히려 힘이 듭니다."', '직접 인용', '이 일을 하는 이유', '영남일보', '2018-01-19 (URL 번호 기준, 문서 표기: 위와 같음)', false, 'http://www.yeongnam.com/mnews/newsview.do?mode=newsView&newskey=20180119.010350801030001', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (문답형 인터뷰의 답변) / 출처 URL 칸은 "위와 같음"(40행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 41줄 · 본인 확인 전에는 후보로만 씀'),
('hq-003', 'jogakjang', '김용운', '"전통 조각기법을 제대로 전수해 오랫동안 기법이 남아 저 멀리 서양까지 퍼질 수 있도록 힘을 쏟겠다"', '직접 인용', '전승·계승', '매일신문', '2020-10-11 (URL 번호 기준. 본문에는 "9일 … 만난"이라고만 나옴)', false, 'https://www.imaeil.com/page/view/2020101115413319072', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (따옴표 안의 말) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 42줄 · 본인 확인 전에는 후보로만 씀'),
('hq-004', 'jogakjang', '김용운', '"부처님과 마찬가지라고 여기는 사리를 담는데 정성을 쏟지 않을 수 없다" / "손수 만든 은제사리합에 성물이 담겨 후대에 전해진다면 오히려 영광"', '직접 인용', '작업에 임하는 태도', '불교신문', '2018-01-12 입력', false, 'http://www.ibulgyo.com/news/articleView.html?idxno=163221', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (따옴표 안의 말) / 발언 두 개를 " / "로 이어 한 칸에 적음. 사진 설명의 이름 오기("김윤용")는 문서가 화자 확인함 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 43줄 · 본인 확인 전에는 후보로만 씀'),
('hq-005', 'somokjang', '엄태조', '"그렇다 보니 기술을 가르치고 싶어도 배우려는 사람이 없다"며 "좀 더 많은 사람이 관심을 가져줘야 전통의 맥도 이어질 수 있다"', '직접 인용', '전승, 대중의 관심', '매일신문 [나는 대한민국 명장이다] 24회', '2017년 6월 (URL 기준 6월 13일)', false, 'https://www.imaeil.com/page/view/2017061300073155530', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 / 따옴표 두 개를 기자가 "~며"로 이은 문장 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 68줄 · 본인 확인 전에는 후보로만 씀'),
('hq-006', 'somokjang', '엄태조', '"이 일을 하면서 후회한 적은 없어요. 다만 후배와 제자들이 더 좋은 여건에서 일할 수 있는 기회를 만들지 못한 게 아쉽죠."', '직접 인용', '이 일을 하는 이유, 계승', '월간원광 ''전통과 삶'' (김아영 기자)', '2021-10-13', false, 'http://www.m-wonkwang.org/news/articleView.html?idxno=5120', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 69줄 · 본인 확인 전에는 후보로만 씀'),
('hq-007', 'somokjang', '엄태조', '"나무를 다루는 것은 지독한 인내를 필요로 한다"', '직접 인용', '작업에 임하는 태도', '매일신문', '2017년 6월', false, 'https://www.imaeil.com/page/view/2017061300073155530', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 / 출처 URL 칸은 "1번과 같음"(68행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 70줄 · 본인 확인 전에는 후보로만 씀'),
('hq-008', 'somokjang', '엄태조', '"우리 조상의 얼이 담긴 전통가구를 전승하기 위해 한평생을 바쳐 온 데 대해 자부심을 느낀다"', '직접 인용', '전승, 일을 하는 이유', '매일신문', '2017년 6월', false, 'https://www.imaeil.com/page/view/2017061300073155530', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 / 출처 URL 칸은 "1번과 같음"(68행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 71줄 · 본인 확인 전에는 후보로만 씀'),
('hq-009', 'changhojang', '이종한', '"아름다운 전통 창호들이 사라지게 해서는 안 됩니다. (…) 제가 그 역할을 조금이나마 할 수 있기를 바라고 그렇게 되도록 하는데 남은 인생을 바칠 생각입니다."', '직접 인용', null, '영남일보 [우리시대 인물열전 .16]', '2006-02-06', false, 'https://www.yeongnam.com/web/view.php?key=20060207.010280805040001', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **직접 인용.** 바로 뒤에 "전통 창호 제작자 이종한씨(...)의 바람이다"라는 문장이 붙어 있습니다. 원문은 세 문장이고, 가운데 문장은 제가 (…)로 줄였습니다. / 가운데 문장을 조사자가 (…)로 줄임. 2012년 보유자 지정 전 기사 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 94줄 · 본인 확인 전에는 후보로만 씀'),
('hq-010', 'changhojang', '이종한', '"목재를 구해 작품을 구상하고 수많은 문창살 조각을 다듬어 짜 맞출 때가 가장 행복하고, 창호가 마무리되면서 완벽한 조화의 미를 이룰 때 가장 큰 희열을 느낀다"', '직접 인용', null, '영남일보', '2006-02-06', false, 'https://www.yeongnam.com/web/view.php?key=20060207.010280805040001', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **따옴표 인용.** 기사에는 ''이씨는 "…"고 말한다''로 나옵니다. 끝맺음이 기사체("느낀다")라 기자가 다듬었을 수 있습니다. / 문서는 "따옴표 인용"으로 적고 기자가 다듬었을 수 있다고 함. 출처 URL 칸은 "위와 같음"(94행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 95줄 · 본인 확인 전에는 후보로만 씀'),
('hq-011', 'changhojang', '이종한', '"나는 평생 이것밖에 다른 것을 안 해요. 아무것도 다른 것을 해본적도 없고 이 일만 계속 이제까지 했어요."', '직접 인용', null, '오마이뉴스(CPN문화재방송국 제공) [이 시대의 匠人] 이종한 장인', '2009-09-02', false, 'https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0001208951', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **직접 인용.** 기사 안 [이종한 장인 인터뷰] 문답에서 기자 질문에 답한 말입니다. 구어체 그대로 실려 있습니다. / 인터뷰 문답 속 답변, 구어체 그대로 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 97줄 · 본인 확인 전에는 후보로만 씀'),
('hq-012', 'changhojang', '이종한', '"이런 세세한 부분들은 하나하나 다 손으로 조각하는 겁니다"', '직접 인용', '손작업 태도', '오마이뉴스(CPN문화재방송국 제공)', '2009-09-02', false, 'https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0001208951', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "다른 직접 인용". 매체·날짜·URL은 97행 같은 기사에서 채움 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 105줄 · 본인 확인 전에는 후보로만 씀'),
('hq-013', 'changhojang', '이종한', '"금이나 은보다도 나는 더 소중하다고 그렇게 생각합니다"', '직접 인용', '나무를 소중히 여기는 말', '오마이뉴스(CPN문화재방송국 제공)', '2009-09-02', false, 'https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0001208951', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "다른 직접 인용". 매체·날짜·URL은 97행 같은 기사에서 채움 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 105줄 · 본인 확인 전에는 후보로만 씀'),
('hq-014', 'dancheongjang', '전연호', '"전통미술은 현대미술과 달리 옛것을 이어받으면서 조금씩 시대에 맞게 발전시켜 나가는 미술이죠. 윗대의 작업을 이어가지만 오늘의 시대를 반영해 나가는 것이 저의 역할이기도 합니다"', '직접 인용', '계승, 이 일을 하는 이유', '대경일보', '2019-08-01 (김다정 기자)', false, 'https://www.dkilbo.com/news/articleView.html?idxno=187606', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 기사가 따옴표 뒤에 "전연호 단청장 전수조교의 말"이라고 밝힘 / 기사 당시 직함 "단청장 전수조교"(보유자 인정 2020년 2월) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 119줄 · 본인 확인 전에는 후보로만 씀'),
('hq-015', 'dancheongjang', '전연호', '"남은 세월 동안 후진 양성을 통해 옛것을 잃어버리지 않도록 노력하겠다"', '직접 인용', '전승', '매일신문', '2021-08-22 (이통원 기자)', false, 'https://www.imaeil.com/page/view/2021082208565051049', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 ("전 씨는 ...고 강조했다") / 불화에 대한 말 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 120줄 · 본인 확인 전에는 후보로만 씀'),
('hq-016', 'dancheongjang', '전연호', '"백년이 지나서 불교미술의 수준이 과거보다 못하면 얼마나 안타깝겠어요. 앞으로는 고려나 조선의 불화수준을 뛰어넘는 작품이 나와야죠. 그러려면 스승을 뛰어넘는 제자들이 많이 나와야지요."', '직접 인용', '전승, 후배', '불교신문', '2006-11 (2279호, 11월18일자, 안직수 기자)', false, 'http://www.ibulgyo.com/news/articleView.html?idxno=77289', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (전연호 작업실 인터뷰 기사 속 따옴표 발언) / 보유자 되기 전 발언, 불화에 대한 말 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 121줄 · 본인 확인 전에는 후보로만 씀'),
('hq-017', 'dancheongjang', '전연호', '"불화를 그린다는 것은 결국엔 자기 마음수행이다. 불화를 그리는 것은 다른 일반 미술과는 달리 마음으로 그리는 것이고 정성으로 그리는 것이고 신심으로 그리는 것이다."', '직접 인용', '작업 태도', 'BBS 불교방송', '2015-10-14 (문정용 기자)', false, 'https://news.bbsi.co.kr/news/articleView.html?idxno=705622', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용 (방송 인서트, "[인서트/전연호/본연불화연구소 소장]") / 보유자 되기 전 발언(당시 "본연불화연구소 소장"), 불화에 대한 말 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 122줄 · 본인 확인 전에는 후보로만 씀'),
('hq-018', 'dancheongjang', '전연호', '"자신이 그린 불화가 어떤 의미인지 누구에게든 설명할 수 있어야 그것이 진정한 자신의 불화가 된다"', '직접 인용', null, '현대불교', '2025-06-09', false, null, '2026-12-13 원문 대조: 출처 주소 없음 · 표 밖 "표에 넣지 않은 다른 직접 인용". 문서에 URL 없음 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 134줄 · 본인 확인 전에는 후보로만 씀'),
('hq-019', 'dancheongjang', '전연호', '"우리나라의 전통미술인 이 불화는 영원히 이어져 나가고 계승돼 나갈 것입니다."', '직접 인용', null, 'BBS', '2025-06-10', false, null, '2026-12-13 원문 대조: 출처 주소 없음 · 표 밖 "다른 직접 인용". 직함 "대구무형유산 단청장 보유자". 문서에 URL 없음 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 135줄 · 본인 확인 전에는 후보로만 씀'),
('hq-020', 'daegojang', '김종문', '"큰 북은 작은 북보다 사람의 마음을 트이게 한다. 내 성질이 한 가지를 하면 그것 하나만 하다 보니, 옛날 전통방식으로 북을 만드는 것을 지금까지도 고집하고 있다."', '직접 인용', null, '강북인터넷뉴스(대구강북신문) 공식 블로그, [기자가 만난 사람]', '2015-07-03', false, 'https://blog.naver.com/kbinews/220409203493', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 블로그에 올라온 기사 발췌본이고, 신문 기사 전문은 열지 못했습니다. 같은 글의 "대고는 200년 정도는 수명이 보장되어야 한다"는 홑따옴표로 처리된 문장이라 요약에 가깝습니다. / 블로그 기사 발췌본, 신문 전문은 못 엶 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 148줄 · 본인 확인 전에는 후보로만 씀'),
('hq-021', 'daegojang', '김종문', '"하나하나 안되면 다시 뜯어서 만들고 그렇지 그냥 내보내지 않습니다. 출고시키지 않습니다."', '직접 인용', null, 'YTN ''북에 바친 한 평생''', '2006-12-23', false, 'https://www.ytn.co.kr/_ln/0933_200612231353215338', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용([인터뷰:김종문 대고장] 표기). 20년 전 발언입니다. · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 149줄 · 본인 확인 전에는 후보로만 씀'),
('hq-022', 'daegojang', '김종문', '"땡겨서 조여보니까 늘어져서 팽팽히 소리가 나는거에요. 아, 북은 이렇게 만드는구나..."', '직접 인용', null, 'YTN', '2006-12-23', false, 'https://www.ytn.co.kr/_ln/0933_200612231353215338', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 17살 때 마을 풍물패의 고장 난 북을 고치다 처음 북을 알게 된 순간을 말한 대목입니다. / 출처 URL 칸은 "2번과 같음"(149행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 150줄 · 본인 확인 전에는 후보로만 씀'),
('hq-023', 'daegojang', '김종문', '"예전에는 북 하나만 만들어도 수입이 좋았는데 지금은 활성화는 됐지만 만드는 업자는 많아지고 부속품 값도 올라가고 그런데 제품값이 안 올라가서.."', '직접 인용', null, 'KTV 국민리포트', '2015-04-13', false, 'https://www.ktv.go.kr/content/view?content_id=503352', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "발언으로 치지 않은 것(참고용)" 단락의 직접 인용. 문서는 생계 어려움 내용이라 기획안 인용으로 맞지 않다고 함 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 156줄 · 본인 확인 전에는 후보로만 씀'),
('hq-024', 'mopiljang', '이인훈', '"장인이 되려면 평생 배워도 끝이 없다는 생각을 가져야 한다"', '직접 인용', '전승', '매일신문 「문화와 사람-모필장 기능보유자 이인훈씨」', '2004.06.30', false, 'https://n.news.naver.com/mnews/article/088/0000001867?sid=102', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **직접 인용** (기사는 이 말을 "후진들에게 충고했다"고 적음. 전승) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 176줄 · 본인 확인 전에는 후보로만 씀'),
('hq-025', 'mopiljang', '이인훈', '"좋은 붓은 가는 털을 다루는 손 기술에 달려있다"며 "무엇보다 자기와의 싸움에서 이겨야 가능하다"', '직접 인용', '작업 태도', '매일신문', '2004.06.30', false, 'https://n.news.naver.com/mnews/article/088/0000001867?sid=102', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **직접 인용** (작업 태도) / 출처 URL 칸은 "위와 같음"(176행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 177줄 · 본인 확인 전에는 후보로만 씀'),
('hq-026', 'mopiljang', '이인훈', '"캘리그라피를 통해 젊은 세대가 붓을 잊지않고 찾아주니 기쁩니다."', '문답 답변', '젊은 세대', '대경일보 「[무형문화재 전승자를 찾아서] ④ 모필장 이인훈」', '2019.07.04', false, 'https://www.dkilbo.com/news/articleView.html?idxno=184858', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **문답 인터뷰 속 1인칭 답변** (따옴표 없음. 젊은 세대) / 따옴표 없는 1인칭 답변이라 기자가 다듬었을 수 있음 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 178줄 · 본인 확인 전에는 후보로만 씀'),
('hq-027', 'mopiljang', '이인훈', '"좋은 붓을 만들고 싶습니다. 조금 느리더라도 부지런하게 전통을 그대로 이어갈 수 있는 붓을 만들고 싶습니다."', '문답 답변', '태도·계승', '대경일보', '2019.07.04', false, 'https://www.dkilbo.com/news/articleView.html?idxno=184858', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: **문답 인터뷰 속 1인칭 답변** (따옴표 없음. 태도·계승) / 따옴표 없는 1인칭 답변. 출처 URL 칸은 "위와 같음"(178행 URL로 채움) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 179줄 · 본인 확인 전에는 후보로만 씀'),
('hq-028', 'mopiljang', '이인훈', '"붓을 찾는 사람은 많지만 붓을 만드는 사람은 거의 없습니다."', '직접 인용', '계승이 어렵다는 맥락', '매일신문', '2004', false, 'https://n.news.naver.com/mnews/article/088/0000001867?sid=102', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "같은 기사에서 더 쓸 만한 문장"(따옴표 인용). URL은 176행 같은 기사에서 채움 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 182줄 · 본인 확인 전에는 후보로만 씀'),
('hq-029', 'mopiljang', '이인훈', '"붓 하나에도 정성을 담아 전통을 이어 수백년이 지나도 우리 전통의 美를 품고 있는 붓이 남겨질 수 있도록 할 것 입니다."', '문답 답변', null, '대경일보', '2019', false, 'https://www.dkilbo.com/news/articleView.html?idxno=184858', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "같은 기사에서 더 쓸 만한 문장"(1인칭 답변). URL은 178행 같은 기사에서 채움 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 183줄 · 본인 확인 전에는 후보로만 씀'),
('hq-030', 'mopiljang', '이인훈', '"그러나 완성된 붓을 통해 만족감을 느끼는 사람들의 모습을 보면 기쁨을 느꼈고 그래서 연구에 연구를 거듭하게 된 것 같습니다."', '문답 답변', '이 일을 하는 이유에 가까운 말', '대경일보', '2019', false, 'https://www.dkilbo.com/news/articleView.html?idxno=184858', '2026-12-13 원문 대조: 글자 그대로 일치 · 표 밖 "같은 기사에서 더 쓸 만한 문장"(1인칭 답변). URL은 178행 같은 기사에서 채움 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 184줄 · 본인 확인 전에는 후보로만 씀'),
('hq-031', 'hahyangju', '박환희', '“제대로 된 술맛을 내기가 쉽지 않죠. 만들수록 어렵습니다”', '직접 인용', null, '경향신문', '2006-05-09', false, 'https://www.khan.co.kr/article/200605091446551', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 당시 직함은 ''하향주 이수자''(보유자는 어머니 김필순 님) / 당시 직함 ''하향주 이수자''(보유자는 어머니 김필순) · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 206줄 · 본인 확인 전에는 후보로만 씀'),
('hq-032', 'hahyangju', '박환희', '“하향주는 전통주에 대한 조상의 지혜와 고집의 결정체”', '직접 인용', null, '세계일보', '2014-10-09', false, 'https://www.segye.com/print/20141009002237', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 기사 속 직함은 ''하향주의 전수자'' / 기사 속 직함 ''하향주의 전수자'' · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 207줄 · 본인 확인 전에는 후보로만 씀'),
('hq-033', 'hahyangju', '박환희', '“전통주 복원을 위한 정부 예산 지원도 도가가 아닌 대학과 관련 연구원에 집중돼 전통주 도가들의 어려움은 갈수록 가중되고 있으며, 전수자마저 사라지고 있다”', '직접 인용', null, '서울신문', '2021-05-27 지면 (온라인 05-26)', false, 'https://www.seoul.co.kr/news/society/2021/05/27/20210527027028', '2026-12-13 원문 대조: 글자 그대로 일치 · 문서 구분 칸: 직접 인용. 전승이 어렵다는 쪽의 발언 / 전승의 어려움에 대한 무거운 발언 · 근거: one-day-class/무형유산_보유자_공개발언_조사.md 209줄 · 본인 확인 전에는 후보로만 씀')
on conflict (id) do update set
  item_id = excluded.item_id, holder_name = excluded.holder_name, quote = excluded.quote, quote_type = excluded.quote_type, topic = excluded.topic, media = excluded.media, published = excluded.published, holder_confirmed = excluded.holder_confirmed, source_url = excluded.source_url, note = excluded.note, updated_at = now();

-- ===== 6. 보유자·당일 운영 인원 (교육관 공개 명단, 연락처 없음) =====
insert into public.artisans (item_id, name, role_title, is_holder, on_site, public_consent, sort_order, source_url, note) values
('jogakjang', '김용운', '보유자', true, true, false, 1, 'https://dgmh.co.kr/~jogakjang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(51행)와 seed heritage.masterName(class-plan-agent/examples/seeds/조각장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지: 국가무형유산 보유자(더미값 79행). 계승자 없음 → 보유자가 진행(더미값 51행) · 근거: one-day-class/더미값_정리.md 51줄'),
('somokjang', '엄태조', '보유자', true, true, false, 2, 'https://dgmh.co.kr/~somokjang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(52행)와 seed heritage.masterName(class-plan-agent/examples/seeds/소목장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지: 국가무형유산 보유자(더미값 79행) · 근거: one-day-class/더미값_정리.md 52줄'),
('changhojang', '이종한', '보유자', true, true, false, 3, 'https://dgmh.co.kr/~changhojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(53행)와 seed heritage.masterName(class-plan-agent/examples/seeds/창호장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지 분류만 대구무형유산, 지정 문구 없음(더미값 81행) · 근거: one-day-class/더미값_정리.md 53줄'),
('dancheongjang', '전연호', '보유자', true, true, false, 4, 'https://dgmh.co.kr/~dancheongjang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(54행)와 seed heritage.masterName(class-plan-agent/examples/seeds/단청장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지 분류만 대구무형유산, 지정 문구 없음(더미값 81행). 공개발언 조사 189행: 2024년 기준 대구무형유산연합회 이사장이기도 함 · 근거: one-day-class/더미값_정리.md 54줄'),
('daegojang', '김종문', '보유자', true, true, false, 5, 'https://dgmh.co.kr/~daegojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(55행)와 seed heritage.masterName(class-plan-agent/examples/seeds/대고장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지 분류만 대구무형유산, 지정 문구 없음(더미값 81행). 2021 대구시 블로그의 "故" 표기는 오기, 생존 확인(더미값 204행, HYUNHEE 확인 2026-12-11) · 근거: one-day-class/더미값_정리.md 55줄'),
('mopiljang', '이인훈', '보유자', true, true, false, 6, 'https://dgmh.co.kr/~mopiljang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(56행)와 seed heritage.masterName(class-plan-agent/examples/seeds/모필장.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지: 대구시 무형유산 보유자 (제15호)(더미값 80행) · 근거: one-day-class/더미값_정리.md 56줄'),
('hahyangju', '박환희', '보유자', true, true, false, 7, 'https://dgmh.co.kr/~hahyangju', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(57행)와 seed heritage.masterName(class-plan-agent/examples/seeds/하향주.seed.json 4행, masterTitle "보유자") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행, 조회 2026-12-10). 교육관 페이지 분류만 대구무형유산, 지정 문구 없음(더미값 81행). 2021~2022 보도에서 보유자 자격 반납 의사(영남일보 2022-07-05). 대구시 현황(2026.8.24 기준)에는 보유자로 남아 있어 표기 유지(HYUNHEE 결정). 반납 처리 여부 미확인 · 근거: one-day-class/더미값_정리.md 57줄'),
('somokjang', '엄동환', '이수자', false, true, false, 8, null, '출처 주소 없음 · 더미값 1번 표(52행) "계승자(당일 운영 인원)"와 seed staff(class-plan-agent/examples/seeds/소목장.seed.json 139행, role "강사 보조 (장인이 직접 데려옴 · 이수자(계승자), 예상)") 일치. 교육관 페이지 명단에 없음, research/2차/대구_무형유산_계승자.md의 언론 확인값(더미값 77행, 그 문서에도 URL 없음). 참고: 원데이클래스_6종_진행순서_차별화_조사.md 88행의 강사 소개 원문은 "대구광역시 무형유산 제10호 소목장 전승교육사 / 국가무형유산 제55호 소목장 이수자"([H6] https://daeguartfactory.kr/front/board/view.php?code=notice&lang=ENG&no=3188&page=5, 135행) → 직함이 이수자/전승교육사로 갈림. 보유자의 아들 · 근거: one-day-class/더미값_정리.md 52줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('changhojang', '이민우', '이수자', false, true, false, 9, 'https://dgmh.co.kr/~changhojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(53행) "계승자(당일 운영 인원)"와 seed staff(class-plan-agent/examples/seeds/창호장.seed.json 133행, role "강사 보조 (장인이 직접 데려옴 · 이수자(계승자), 예상)") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행) · 근거: one-day-class/더미값_정리.md 53줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('dancheongjang', '박현수', '전승교육사', false, true, false, 10, 'https://dgmh.co.kr/~dancheongjang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(54행) "계승자(당일 운영 인원)"와 seed staff(class-plan-agent/examples/seeds/단청장.seed.json 141행, role "강사 보조 (장인이 직접 데려옴 · 전승교육사(계승자), 예상)") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행) · 근거: one-day-class/더미값_정리.md 54줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('daegojang', '김기웅', '전승교육사', false, true, false, 11, 'https://dgmh.co.kr/~daegojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(55행) "계승자(당일 운영 인원)"와 seed staff(class-plan-agent/examples/seeds/대고장.seed.json 126행, role "강사 보조 (장인이 직접 데려옴 · 전승교육사(계승자), 예상)") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행). 공개발언 조사 156행: 2015 KTV 기사 당시 "이수자인 아들 김기웅 전수조교" · 근거: one-day-class/더미값_정리.md 55줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('mopiljang', '윤경숙', '전승교육사', false, true, false, 12, 'https://dgmh.co.kr/~mopiljang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 더미값 1번 표(56행) "계승자(당일 운영 인원)"와 seed staff(class-plan-agent/examples/seeds/모필장.seed.json 124행, role "강사 보조 (장인이 직접 데려옴 · 전승교육사(계승자), 예상)") 일치. 이름 출처는 교육관 종목 페이지(더미값 75~76행) · 근거: one-day-class/더미값_정리.md 56줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('daegojang', '권태숙', '전승교육사', false, false, false, 13, 'https://dgmh.co.kr/~daegojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 교육관 명단에 있으나 당일 운영 인원에서 뺀 계승자(더미값 82행, 계승자는 종목당 1명 규칙) · 근거: one-day-class/더미값_정리.md 82줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('daegojang', '김사라', '이수자', false, false, false, 14, 'https://dgmh.co.kr/~daegojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 교육관 명단에 있으나 당일 운영 인원에서 뺀 계승자(더미값 82행, 계승자는 종목당 1명 규칙) · 근거: one-day-class/더미값_정리.md 82줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('daegojang', '이상호', '전수장학생', false, false, false, 15, 'https://dgmh.co.kr/~daegojang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 교육관 명단에 있으나 당일 운영 인원에서 뺀 계승자(더미값 82행, 계승자는 종목당 1명 규칙) · 근거: one-day-class/더미값_정리.md 82줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)'),
('mopiljang', '이석현', '전승교육사', false, false, false, 16, 'https://dgmh.co.kr/~mopiljang', '2026-12-13 원문 대조: 교육관 페이지에 이름·직함 있음 · 교육관 명단에 있으나 당일 운영 인원에서 뺀 계승자(더미값 82행, 계승자는 종목당 1명 규칙) · 근거: one-day-class/더미값_정리.md 82줄 · 전승교육사·이수자 이름을 기획안에 쓸지는 팀 결정 전(D-06 범위)')
on conflict (item_id, name) do update set
  role_title = excluded.role_title, is_holder = excluded.is_holder, on_site = excluded.on_site, sort_order = excluded.sort_order, source_url = excluded.source_url, note = excluded.note, updated_at = now();

-- ===== 7. 팀 공통 설정 (환불 기준은 policies.refund_class 를 읽는다) =====
insert into public.oneday_settings (key, value, label, note) values
('platform_fee_rate', '5'::jsonb, '공명 수수료율(%)', '기획안 3-5. 무료(보조금) 클래스는 0%'),
('pg_fee_rate', '3'::jsonb, 'PG 결제 수수료율(%)', '기획안 3-5, 약 3%(계약마다 다름)'),
('holder_share_rate', '{"default":65}'::jsonb, '보유자 몫 비율(%)', '기획안 3-5: 종목마다 입력값. 기본 65%(팀 결정 2026-12-13). 종목별로 다르게 두려면 {"default":65,"jogakjang":70} 처럼 종목 id 를 더한다'),
('material_included', 'true'::jsonb, '참가비에 재료비 포함', '팀 결정'),
('place', '{"name":"대구무형유산전수교육관","address":"대구광역시 북구 호암로 51 (침산동) 대구삼성창조캠퍼스 기숙사E동","directions":"지하철 1호선 대구역 하차 후 중앙로 버스정류장에서 349번(시민운동장 맞은편 하차, 도보 5~7분). 지하철 3호선 북구청역 1번 출구에서 323번(오페라하우스 맞은편 하차). 주차 안내는 미확인. (교육관 공식 안내 기준, 2026-12-10 확인)"}'::jsonb, '장소 기본값', '호실은 종목마다 다름(기획안에서 고침)'),
('apply_method', '"공명 홈페이지(사용자 웹)에서 신청"'::jsonb, '신청 방법', '임시. 기획안 부록 B 1번(사용자 웹에서 받을지, 기존 예약처로 넘길지) 결정 전'),
('apply_deadline_days', '3'::jsonb, '신청 마감(클래스 며칠 전)', '팀 결정 2026-12-13'),
('contact', '"공명 홈페이지 문의 (운영 매니저가 응대, 임시)"'::jsonb, '문의처', '임시')
on conflict (key) do update set
  value = excluded.value, label = excluded.label, note = excluded.note, updated_at = now();

-- ===== 8. 비교 사례(ref_benchmarks b-301~b-538)에 종목·갈래 채우기 =====
-- 최종조사_1212/sql/onedayclass_benchmarks.sql 을 먼저 돌려야 한다(행이 없으면 아무것도 안 바뀜).
-- 갈래는 근거확대 조사의 갈래, 없으면 에이전트 사례 목록(reference/cases.json)의 갈래. 사례 목록에 있는 줄만 운영처·강사 구분·운영 형태·연령·계산에 쓸 칸을 채운다.
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'A', org = '대구무형유산전수교육관', instructor = '대구장인', format = '행사', target_age = null, use_for = '{"capacity"}', unverified = '{}', updated_at = now() where id = 'b-301';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'C', updated_at = now() where id = 'b-302';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'C', org = '국가무형유산전수교육관 (서울)', instructor = '타지역장인', format = '박물관초청', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-303';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'D', updated_at = now() where id = 'b-304';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', org = '서울무형유산교육전시장 (이수자 지도)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-305';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', updated_at = now() where id = 'b-306';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', updated_at = now() where id = 'b-307';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', org = '펭귄마을공예거리 은꽃 (광주)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"price"}', unverified = '{}', updated_at = now() where id = 'b-308';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', org = 'KIMZISTUDIO', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-309';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', updated_at = now() where id = 'b-310';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'G', org = '실버애로우 (명동)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-311';
update public.ref_benchmarks set item_id = 'jogakjang', tier = null, updated_at = now() where id = 'b-312';
update public.ref_benchmarks set item_id = 'jogakjang', tier = 'C', org = '국가무형유산전수교육관 (서울)', instructor = '타지역장인', format = '박물관초청', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-313';
update public.ref_benchmarks set item_id = 'jogakjang', tier = null, updated_at = now() where id = 'b-314';
update public.ref_benchmarks set item_id = 'jogakjang', tier = null, updated_at = now() where id = 'b-315';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'A', updated_at = now() where id = 'b-316';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'A', updated_at = now() where id = 'b-317';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'A', updated_at = now() where id = 'b-318';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'B', updated_at = now() where id = 'b-319';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'B', updated_at = now() where id = 'b-320';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'B', updated_at = now() where id = 'b-321';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'B', updated_at = now() where id = 'b-322';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'B', org = '청주무형유산전수교육관 (충북 소목장 보유자)', instructor = '타지역장인', format = '정기강습환산', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-323';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'C', updated_at = now() where id = 'b-324';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'C', updated_at = now() where id = 'b-325';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'C', updated_at = now() where id = 'b-326';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', updated_at = now() where id = 'b-327';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', updated_at = now() where id = 'b-328';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', updated_at = now() where id = 'b-329';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', updated_at = now() where id = 'b-330';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', updated_at = now() where id = 'b-331';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', org = '네이처위드 (여주, 소목장 이수자)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-332';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'F', org = '와플목공방 (성수, 프립)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-333';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'F', updated_at = now() where id = 'b-334';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'F', updated_at = now() where id = 'b-335';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'D', updated_at = now() where id = 'b-336';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'G', updated_at = now() where id = 'b-337';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'G', updated_at = now() where id = 'b-338';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'G', updated_at = now() where id = 'b-339';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'G', updated_at = now() where id = 'b-340';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'F', org = '대경팔공공예사업협동조합 (동구 공예전시장)', instructor = '미확인', format = '상설유료', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-341';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-342';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', org = '송주공방 (경주)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-343';
update public.ref_benchmarks set item_id = 'somokjang', tier = 'E', org = '송주공방 (경주)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-344';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-345';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-346';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-347';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-348';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-349';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-350';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-351';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-352';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-353';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-354';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-355';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-356';
update public.ref_benchmarks set item_id = 'somokjang', tier = null, updated_at = now() where id = 'b-357';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'A', org = '대구무형유산전수교육관', instructor = '대구장인', format = '행사', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-358';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'A', org = '대구무형유산전수교육관', instructor = '대구장인', format = '행사', target_age = null, use_for = '{"capacity"}', unverified = '{}', updated_at = now() where id = 'b-359';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'A', updated_at = now() where id = 'b-360';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'A', updated_at = now() where id = 'b-361';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'B', updated_at = now() where id = 'b-362';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'B', updated_at = now() where id = 'b-363';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'B', updated_at = now() where id = 'b-364';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'B', updated_at = now() where id = 'b-365';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'F', updated_at = now() where id = 'b-366';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'F', updated_at = now() where id = 'b-367';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'D', updated_at = now() where id = 'b-368';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'G', org = '화성시생활문화센터 × 잔결 목공예 공방', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-369';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'G', org = '리무드목공방 (대구)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-370';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-371';
update public.ref_benchmarks set item_id = 'changhojang', tier = 'F', org = '목연 윤순일 (대전·옥천)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{}', unverified = '{}', updated_at = now() where id = 'b-372';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-373';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-374';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-375';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-376';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-377';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-378';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-379';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-380';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-381';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-382';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-383';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-384';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-385';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-386';
update public.ref_benchmarks set item_id = 'changhojang', tier = null, updated_at = now() where id = 'b-387';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'B', updated_at = now() where id = 'b-388';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'C', updated_at = now() where id = 'b-389';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'C', updated_at = now() where id = 'b-390';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'C', updated_at = now() where id = 'b-391';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'C', updated_at = now() where id = 'b-392';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', org = '북촌단청공방 (프립)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-393';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-394';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-395';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-396';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-397';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-398';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-399';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-400';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-401';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', updated_at = now() where id = 'b-402';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'D', updated_at = now() where id = 'b-403';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'G', updated_at = now() where id = 'b-404';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'G', updated_at = now() where id = 'b-405';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'A', org = '대구무형유산전수교육관', instructor = '대구장인', format = '행사', target_age = '전 연령', use_for = '{}', unverified = '{}', updated_at = now() where id = 'b-406';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-407';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', org = '서울시 50플러스 (불화장 이수자)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-408';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = 'F', org = '북촌전통공예체험관 선불화공방 (서울)', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-409';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-410';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-411';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-412';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-413';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-414';
update public.ref_benchmarks set item_id = 'dancheongjang', tier = null, updated_at = now() where id = 'b-415';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'A', updated_at = now() where id = 'b-416';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'A', updated_at = now() where id = 'b-417';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'A', updated_at = now() where id = 'b-418';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'A', updated_at = now() where id = 'b-419';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'B', updated_at = now() where id = 'b-420';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'B', updated_at = now() where id = 'b-421';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'B', updated_at = now() where id = 'b-422';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'B', updated_at = now() where id = 'b-423';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'C', updated_at = now() where id = 'b-424';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'C', updated_at = now() where id = 'b-425';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'G', updated_at = now() where id = 'b-426';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-427';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-428';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-429';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'E', org = '김포국악원', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"price","duration"}', unverified = '{}', updated_at = now() where id = 'b-430';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-431';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-432';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-433';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-434';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-435';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-436';
update public.ref_benchmarks set item_id = 'daegojang', tier = 'C', org = '대구방짜유기박물관', instructor = '미확인', format = '박물관초청', target_age = null, use_for = '{"duration","capacity"}', unverified = '{"minutes","maxPeople"}', updated_at = now() where id = 'b-437';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-438';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-439';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-440';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-441';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-442';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-443';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-444';
update public.ref_benchmarks set item_id = 'daegojang', tier = null, updated_at = now() where id = 'b-445';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'B', updated_at = now() where id = 'b-446';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'B', updated_at = now() where id = 'b-447';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'B', updated_at = now() where id = 'b-448';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'B', updated_at = now() where id = 'b-449';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'B', updated_at = now() where id = 'b-450';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'C', updated_at = now() where id = 'b-451';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'C', updated_at = now() where id = 'b-452';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'C', updated_at = now() where id = 'b-453';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'D', org = '부산광역시 (울산 모필장)', instructor = '타지역장인', format = '행사', target_age = null, use_for = '{"duration"}', unverified = '{}', updated_at = now() where id = 'b-454';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'F', updated_at = now() where id = 'b-455';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'F', updated_at = now() where id = 'b-456';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'G', updated_at = now() where id = 'b-457';
update public.ref_benchmarks set item_id = 'mopiljang', tier = 'A', org = '대구무형유산전수교육관', instructor = '대구장인', format = '행사', target_age = '전 연령', use_for = '{}', unverified = '{}', updated_at = now() where id = 'b-458';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-459';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-460';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-461';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-462';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-463';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-464';
update public.ref_benchmarks set item_id = 'mopiljang', tier = null, updated_at = now() where id = 'b-465';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'F', updated_at = now() where id = 'b-466';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-467';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '서울무형유산교육전시장 (서울송절주 이수자)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-468';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-469';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-470';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '서울역사박물관 (송절주 이수자)', instructor = '이수자', format = '박물관초청', target_age = null, use_for = '{"duration","capacity"}', unverified = '{}', updated_at = now() where id = 'b-471';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-472';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '면천두견주보존회 (당진)', instructor = '타지역장인', format = '상설유료', target_age = null, use_for = '{}', unverified = '{}', updated_at = now() where id = 'b-473';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-474';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '민속주 안동소주', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-475';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'D', updated_at = now() where id = 'b-476';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'D', updated_at = now() where id = 'b-477';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'D', updated_at = now() where id = 'b-478';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '한산소곡주체험장', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-479';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '한산소곡주체험장', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-480';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', updated_at = now() where id = 'b-481';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '면천두견주보존회 (당진)', instructor = '타지역장인', format = '상설유료', target_age = null, use_for = '{}', unverified = '{}', updated_at = now() where id = 'b-482';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-483';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '서울무형유산교육전시장 (서울송절주 이수자)', instructor = '이수자', format = '상설유료', target_age = null, use_for = '{"duration","price","capacity"}', unverified = '{}', updated_at = now() where id = 'b-484';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-485';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '전통주갤러리 (서울)', instructor = '업자', format = '상설유료', target_age = '만 19세 이상', use_for = '{"duration","price","capacity"}', unverified = '{"maxPeople"}', updated_at = now() where id = 'b-486';
update public.ref_benchmarks set item_id = 'hahyangju', tier = 'G', org = '한산소곡주체험장', instructor = '업자', format = '상설유료', target_age = null, use_for = '{"duration","price"}', unverified = '{}', updated_at = now() where id = 'b-487';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-488';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-489';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-490';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-491';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-492';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-493';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-494';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-495';
update public.ref_benchmarks set item_id = 'hahyangju', tier = null, updated_at = now() where id = 'b-496';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-501';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-502';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-503';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-504';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-505';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-506';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-507';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-508';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-509';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-510';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-511';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-512';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-513';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-514';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-515';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-516';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-517';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-518';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-519';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-520';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-521';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-522';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-523';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-524';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-525';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-526';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-527';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-528';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-529';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-530';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-531';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-532';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-533';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-534';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-535';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-536';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-537';
update public.ref_benchmarks set item_id = null, tier = null, updated_at = now() where id = 'b-538';

-- 확인
select 'oneday_templates' t, count(*) from public.oneday_templates
union all select 'oneday_template_steps', count(*) from public.oneday_template_steps
union all select 'oneday_template_notes', count(*) from public.oneday_template_notes
union all select 'oneday_costs', count(*) from public.oneday_costs
union all select 'holder_quotes', count(*) from public.holder_quotes
union all select 'artisans', count(*) from public.artisans
union all select 'oneday_settings', count(*) from public.oneday_settings
union all select 'ref_benchmarks 종목 채움', count(*) from public.ref_benchmarks where item_id is not null;
