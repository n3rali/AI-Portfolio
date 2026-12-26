-- Devfolio migration 0002
-- 1. Explicit privileges for signed-in users (RLS still restricts rows).
-- 2. Read-only public views for anon.
-- 3. Create profiles/settings when an auth user is created.

-- Private tables: only authenticated users may touch them, and RLS policies
-- from 0001 restrict every row to the owner.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.user_settings,
  public.github_accounts,
  public.repositories,
  public.commits,
  public.pull_requests,
  public.sync_history,
  public.ai_analyses,
  public.achievements,
  public.weekly_reports,
  public.portfolio_projects,
  public.resume_documents,
  public.user_activity
to authenticated;

revoke all on
  public.profiles,
  public.user_settings,
  public.github_accounts,
  public.repositories,
  public.commits,
  public.pull_requests,
  public.sync_history,
  public.ai_analyses,
  public.achievements,
  public.weekly_reports,
  public.portfolio_projects,
  public.resume_documents,
  public.user_activity
from anon;

-- Public profile views are read-only for both roles. They intentionally expose
-- only the columns selected in 0001.
revoke all on public.public_profiles from anon, authenticated;
revoke all on public.public_portfolio_projects from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_portfolio_projects to anon, authenticated;

-- Privileges for tables added later in the public schema.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  revoke all on tables from anon;

-- Create the profile/settings rows for a new auth user, using GitHub metadata
-- when it is available. A conflicting username simply falls back to null.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'user_name', ''),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill users that signed in before the trigger existed.
insert into public.profiles (id, username, full_name, avatar_url)
select
  u.id,
  nullif(u.raw_user_meta_data->>'user_name', ''),
  u.raw_user_meta_data->>'full_name',
  u.raw_user_meta_data->>'avatar_url'
from auth.users u
on conflict do nothing;

insert into public.user_settings (user_id)
select u.id from auth.users u
on conflict do nothing;
