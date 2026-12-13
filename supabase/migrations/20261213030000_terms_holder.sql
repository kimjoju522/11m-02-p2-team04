-- 용어 통일 (현희 챗봇 용어표, 2026-12-13): 사람은 '무형유산 보유자', 제도는 '무형유산'.
-- 사용자 웹에 보이는 DB 글에서 옛 명칭(무형문화재, 전승자)을 바꾼다. replace 라서 여러 번 돌려도 같은 결과.

-- 굿즈 상세 '만든 사람의 이야기' (민주 기획안)
update public.products
   set story_maker = replace(replace(story_maker,
         '1996년 대구시 무형문화재가 되었고', '1996년 대구광역시 무형유산 보유자가 되었고'),
         '국가무형문화재 단청장과 불화장', '국가무형유산 단청장과 불화장')
 where id in ('soban-tray', 'lotus-bookmark')
   and story_maker like '%무형문화재%';

-- 시연 클래스 '나만의 은반지 만들기' (현희 기획안): 땜을 맡는 사람
update public.classes
   set note  = replace(note, '불을 쓰는 땜은 전승자가 해요', '불을 쓰는 땜은 무형유산 보유자가 해요'),
       steps = replace(steps::text, '땜은 전승자가 토치로 진행', '땜은 무형유산 보유자가 토치로 진행')::jsonb
 where id = 'c-jogak'
   and (note like '%전승자%' or steps::text like '%전승자%');

select id, story_maker like '%무형문화재%' as old_left from public.products where id in ('soban-tray', 'lotus-bookmark')
union all
select id, (note || steps::text) like '%전승자%' from public.classes where id = 'c-jogak';
