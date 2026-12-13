-- 하향주 상태 문구를 팀 기준값에 맞춤 (2026-12-13)
-- 기준: 2020년 봄 생산 중단, 보유자 박환희 유지, 지금은 재개·판매 준비 중, 2027년 재개 예고
-- "다시 하향주를 빚기 시작했어요/했습니다"는 사실과 달라 "다시 빚을 준비를 하고 있어요/있습니다"로 바꾼다.
-- 이미 바뀐 값이면 아무것도 하지 않는다 (여러 번 돌려도 같음).

update public.heritage_items
   set holder_story = replace(holder_story,
         '새 제조 시설을 마련해 다시 하향주를 빚기 시작했어요.',
         '지금은 새 제조 시설을 마련해 다시 빚을 준비를 하고 있어요.')
 where holder_story like '%다시 하향주를 빚기 시작했어요.%';

update public.products
   set story_maker = replace(story_maker,
         '새 제조장을 마련해 다시 하향주를 빚기 시작했습니다.',
         '지금은 새 제조장을 마련해 다시 빚을 준비를 하고 있습니다.')
 where story_maker like '%다시 하향주를 빚기 시작했습니다.%';
