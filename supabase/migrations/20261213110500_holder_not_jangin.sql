-- 보유자 이름 뒤의 '장인'을 '보유자'로 바꾼다 (2026-12-13, 리서치 검증 11-3 8번, 용어 통일: 인간문화재·장인 → 무형유산 보유자)
-- 대상: 엄태조·김종문·전연호·이인훈·김용운·박환희·이종한 + '장인'. 조사도 함께 맞춘다(장인이 → 보유자가, 장인은 → 보유자는 …).
-- '큰북을 만드는 장인'처럼 직업을 풀이하는 말과 전생테스트 제목은 그대로 둔다.
-- replace 라서 여러 번 돌려도 결과가 같다. 끝나면 임시 함수를 지운다.

create or replace function pg_temp.holder_term(s text) returns text language sql immutable as $f$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         s,
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인이에요', '\1 보유자예요', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인이([^가-힣]|$)', '\1 보유자가\2', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인은', '\1 보유자는', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인을', '\1 보유자를', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인과', '\1 보유자와', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인으로', '\1 보유자로', 'g'),
         '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인', '\1 보유자', 'g')
$f$;

update public.products set
  description     = pg_temp.holder_term(description),
  story_maker     = pg_temp.holder_term(story_maker),
  story_tradition = pg_temp.holder_term(story_tradition),
  materials       = pg_temp.holder_term(materials),
  maker           = pg_temp.holder_term(maker),
  faq             = pg_temp.holder_term(faq::text)::jsonb,
  selling_points  = pg_temp.holder_term(selling_points::text)::jsonb,
  box_contents    = pg_temp.holder_term(box_contents::text)::jsonb,
  updated_at      = now()
where concat_ws(' ', description, story_maker, story_tradition, materials, maker, faq::text, selling_points::text, box_contents::text)
      ~ '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인';

update public.heritage_items set
  description   = pg_temp.holder_term(description),
  holder_story  = pg_temp.holder_term(holder_story),
  summary       = pg_temp.holder_term(summary),
  image_caption = pg_temp.holder_term(image_caption),
  work_example  = pg_temp.holder_term(work_example),
  work_example_image_caption = pg_temp.holder_term(work_example_image_caption),
  source_links  = pg_temp.holder_term(source_links::text)::jsonb
where concat_ws(' ', description, holder_story, summary, image_caption, work_example, work_example_image_caption, source_links::text)
      ~ '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인';

-- 확인: 0이면 다 바뀐 것
select 'products' as t, count(*) from public.products
 where concat_ws(' ', description, story_maker, faq::text, selling_points::text, box_contents::text) ~ '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인'
union all
select 'heritage_items', count(*) from public.heritage_items
 where concat_ws(' ', description, holder_story, summary, work_example, source_links::text) ~ '(엄태조|김종문|전연호|이인훈|김용운|박환희|이종한) 장인';
