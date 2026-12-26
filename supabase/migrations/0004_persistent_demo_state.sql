-- Devfolio migration 0004
-- Stores the shared interactive demo dataset in Postgres. On serverless
-- hosting (Vercel) an in-memory demo store would reset between requests.
create table if not exists public.demo_state (
  id text primary key check (id = 'default'),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.demo_state enable row level security;

drop policy if exists demo_state_select on public.demo_state;
create policy demo_state_select on public.demo_state
  for select using (true);

drop policy if exists demo_state_insert on public.demo_state;
create policy demo_state_insert on public.demo_state
  for insert with check (id = 'default');

drop policy if exists demo_state_update on public.demo_state;
create policy demo_state_update on public.demo_state
  for update using (id = 'default') with check (id = 'default');

grant select, insert, update on public.demo_state to anon, authenticated;

drop trigger if exists demo_state_touch on public.demo_state;
create trigger demo_state_touch before update on public.demo_state
  for each row execute function public.touch_updated_at();
