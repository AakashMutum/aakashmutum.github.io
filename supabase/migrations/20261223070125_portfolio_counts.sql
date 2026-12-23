create schema if not exists private;
create table private.portfolio_visitors (
  browser_id uuid primary key,
  unlocked boolean not null default false
);
alter table private.portfolio_visitors enable row level security;
revoke all on private.portfolio_visitors from public, anon, authenticated;

-- Null is a read-only request. Returning visitors can only promote their flag.
create function public.portfolio_counts(visitor uuid, completed boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if visitor is not null then
    insert into private.portfolio_visitors as v (browser_id, unlocked)
    values (visitor, coalesce(completed, false))
    on conflict (browser_id) do update set unlocked = true
    where excluded.unlocked and not v.unlocked;
  end if;
  return (select jsonb_build_object(
    'visitors', count(*), 'unlocks', count(*) filter (where unlocked)
  ) from private.portfolio_visitors);
end;
$$;
revoke all on function public.portfolio_counts(uuid, boolean) from public, authenticated;
grant execute on function public.portfolio_counts(uuid, boolean) to anon;
