-- Выполнить в SQL Editor своего Supabase-проекта.
begin;
create table if not exists public.habits (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null check (length(trim(name)) between 1 and 200),
  flower_type text not null default 'tulip' check (flower_type in ('tulip','daisy','rose')),
  created_date date not null,
  completed_dates date[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key (user_id,id)
);
alter table public.habits enable row level security;
revoke all on public.habits from anon;
grant select, insert, delete on public.habits to authenticated;
-- Отметки меняются только атомарной функцией ниже.
revoke update on public.habits from authenticated;
drop policy if exists own_habits_read on public.habits;
create policy own_habits_read on public.habits for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists own_habits_insert on public.habits;
create policy own_habits_insert on public.habits for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists own_habits_delete on public.habits;
create policy own_habits_delete on public.habits for delete to authenticated using ((select auth.uid()) = user_id);
create or replace function public.complete_habit(habit_id text, local_day date, time_zone text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if local_day <> (now() at time zone time_zone)::date then raise exception 'Only today can be completed'; end if;
  update public.habits set completed_dates = array_append(completed_dates, local_day)
    where user_id = auth.uid() and id = habit_id and created_date <= local_day
    and not (local_day = any(completed_dates));
end;
$$;
revoke all on function public.complete_habit(text,date,text) from public, anon;
grant execute on function public.complete_habit(text,date,text) to authenticated;
commit;
