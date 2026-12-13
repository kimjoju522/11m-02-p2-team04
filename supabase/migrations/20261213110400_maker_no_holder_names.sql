-- 굿즈 '만든 곳'(maker) 칸에서 보유자 이름을 뺀다 (2026-12-13, 리서치 검증 11-3 9번)
-- D-06: "굿즈 '만든 사람' 칸처럼 참여로 읽히는 곳에는 이름을 붙이지 않음". 보유자가 실제로 참여했다는 근거가 없다.
-- 짜임·살빛·둥은 D-22(migration 20261213080000)에서 이미 뺐고, 남은 3개를 같은 꼴로 맞춘다.
-- 보유자 이야기(story_maker)의 실명은 그대로 둔다 (실명 표기 12/13 결정).

update public.products set maker = '조각: 대구 조각장 보유자 [기획 예시] · 무늬: 대나무·매화 · 기획: 공명', updated_at = now() where id = 'cardcase';
update public.products set maker = '제작: 제작처 정하는 중 · 기획: 공명', updated_at = now() where id = 'lotus-bookmark';
update public.products set maker = '제작: 제작처 정하는 중 · 기획: 공명', updated_at = now() where id = 'brush-keyring';
