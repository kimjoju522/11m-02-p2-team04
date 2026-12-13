-- 굿즈 상세 '만든 사람' 보유자 사진 — DB 는 바꾸지 않는다 (2026-12-13 고침).
-- 처음에는 products.maker_photo 를 goods/<종목>_artisan.webp 로 바꾸려 했으나,
-- 이 DB 변경은 push 즉시 적용되고 사진 파일은 Vercel 배포 때 올라가서, 배포 전까지 실제 사이트 사진이 깨진다.
-- 사용자 웹(app/user/shop.js HOLDER_PIC)이 종목별 보유자 사진(Minji 브랜치 data/goods/사진)을 DB 값보다 먼저 쓰므로 DB 변경이 필요 없다.
select 1;
