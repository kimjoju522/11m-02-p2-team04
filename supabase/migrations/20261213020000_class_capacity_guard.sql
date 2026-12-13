-- 정원을 넘는 클래스 신청을 DB가 막는다 (B-8). 화면은 남은 자리가 없으면 버튼을 끄지만,
-- 두 사람이 동시에 신청하면 정원을 넘을 수 있어서 DB에서도 한 번 더 막는다.
-- 센 자리 = classes.seed_count + 취소 아닌 신청의 people 합 (남은 자리 숫자 public_counts 와 같은 계산).
-- classes.capacity 가 비어 있으면 제한하지 않는다. 이미 넘어 있는 기존 신청은 그대로 두고, 새 신청·인원 늘리기·취소 되살리기만 막는다.

create or replace function public.guard_class_capacity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cap  int;
  seed int;
  used int;
begin
  if new.status = 'canceled' then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if old.status <> 'canceled' and old.class_id = new.class_id and old.people = new.people then
      return new;   -- 이미 자리를 차지하던 신청의 상태만 바뀌는 경우
    end if;
  end if;

  -- 같은 클래스에 동시에 들어오는 신청을 한 줄씩 처리하려고 클래스 줄을 잠근다
  select c.capacity, c.seed_count into cap, seed
    from public.classes c
   where c.id = new.class_id
   for update;

  if cap is null then
    return new;
  end if;

  select coalesce(sum(a.people), 0) into used
    from public.applications a
   where a.class_id = new.class_id
     and a.status <> 'canceled'
     and a.id is distinct from new.id;

  if coalesce(seed, 0) + used + new.people > cap then
    raise exception '정원이 다 찼어요 (남은 자리 %명)', greatest(cap - coalesce(seed, 0) - used, 0)
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_class_capacity() from public;

drop trigger if exists applications_capacity on public.applications;
create trigger applications_capacity
  before insert or update of status, people, class_id on public.applications
  for each row execute function public.guard_class_capacity();
