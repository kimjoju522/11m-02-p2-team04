-- 굿즈 상세 '만든 사람' 칸에 무형유산 보유자 사진을 넣는다 (Minji 브랜치 data/goods/사진/ 의 웹용 webp 7장).
-- 사진: 대구무형유산전수교육관 누리집 프로필 사진. 시연용으로 쓰며, 실제 판매 전에 교육관 이용 허락을 받아야 한다.
-- 파일은 사용자 웹 app/user/goods/<종목>_artisan.webp.
update public.products p set maker_photo = v.photo, maker_photo_credit = v.credit
from (values
  ('cardcase',       'goods/jogakjang_artisan.webp',     '조각장 김용운 무형유산 보유자 · 출처: 대구무형유산전수교육관'),
  ('soban-tray',     'goods/somokjang_artisan.webp',     '소목장 엄태조 무형유산 보유자 · 출처: 대구무형유산전수교육관'),
  ('window-lamp',    'goods/changhojang_artisan.webp',   '창호장 이종한 무형유산 보유자 · 출처: 대구무형유산전수교육관'),
  ('lotus-bookmark', 'goods/dancheongjang_artisan.webp', '단청장 전연호 무형유산 보유자 · 출처: 대구무형유산전수교육관'),
  ('brush-keyring',  'goods/mopiljang_artisan.webp',     '모필장 이인훈 무형유산 보유자 · 출처: 대구무형유산전수교육관'),
  ('hahyang-set',    'goods/hahyangju_artisan.webp',     '하향주 박환희 무형유산 보유자 · 출처: 대구무형유산전수교육관')
) as v(id, photo, credit)
where p.id = v.id;

select id, maker_photo, maker_photo_credit from public.products where id in ('cardcase','soban-tray','window-lamp','lotus-bookmark','brush-keyring','hahyang-set') order by id;
