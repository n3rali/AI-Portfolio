-- Devfolio migration 0006
-- 0004 stored one shared demo row that the public anon key could read and
-- overwrite with any JSON. Demo state is now one row per visitor, keyed by a
-- random session id kept in an httpOnly cookie. The server forwards that id as
-- the `x-demo-session` request header, and RLS only exposes the matching row,
-- so the anon key alone can neither list nor modify other visitors' demos.

delete from public.demo_state;

alter table public.demo_state drop constraint if exists demo_state_id_check;
alter table public.demo_state
  add constraint demo_state_id_format
    check (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  add constraint demo_state_payload_size
    check (octet_length(payload::text) < 200000);

create or replace function public.demo_session_id()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-demo-session'
$$;

drop policy if exists demo_state_select on public.demo_state;
create policy demo_state_select on public.demo_state
  for select using (id = public.demo_session_id());

drop policy if exists demo_state_insert on public.demo_state;
create policy demo_state_insert on public.demo_state
  for insert with check (id = public.demo_session_id());

drop policy if exists demo_state_update on public.demo_state;
create policy demo_state_update on public.demo_state
  for update using (id = public.demo_session_id())
  with check (id = public.demo_session_id());
