-- 사용자 승인(12/13): 술 상품 가격 비움 제약(no_liquor_sale)을 주문 때 성인 인증 확인으로 바꾸고, 향 HYANG 가격 100,000원(D-17, 시연용 가상 값)
-- D-17·D-19 (12/13): 하향주 세트는 성인 인증한 손님에게 판다. 술에 가격을 막던 옛 제약(12/10, '술은 팔지 않음') 대신
-- 주문할 때 성인 인증(1년 안)을 확인한다. 시안(is_sample)이면 지금처럼 주문 자체가 막힌다.
alter table public.products drop constraint if exists no_liquor_sale;
create or replace function public.order_adult_check() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.products p where p.id = new.product_id and (p.item_id = 'hahyangju' or p.product_type = '술'))
     and not public.is_adult() then
    raise exception '술은 성인 인증을 마친 분만 주문할 수 있어요';
  end if;
  return new;
end $$;
revoke all on function public.order_adult_check() from public, anon, authenticated;
drop trigger if exists orders_adult on public.orders;
create trigger orders_adult before insert on public.orders
  for each row execute function public.order_adult_check();

update public.products set price = 100000, updated_at = now() where id = 'hahyang-set';
