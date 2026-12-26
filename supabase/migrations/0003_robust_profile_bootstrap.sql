-- Devfolio migration 0003
-- Replaces the signup trigger with collision-safe username handling and
-- ensures public portfolio projects only appear for named public profiles.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  candidate text;
  fallback text := 'user-' || left(replace(new.id::text, '-', ''), 8);
begin
  candidate := nullif(new.raw_user_meta_data->>'user_name', '');
  if candidate is null then
    candidate := nullif(split_part(coalesce(new.email, ''), '@', 1), '');
  end if;
  candidate := lower(candidate);
  candidate := nullif(regexp_replace(coalesce(candidate, ''), '[^a-z0-9_-]', '', 'g'), '');
  candidate := left(candidate, 32);

  begin
    insert into public.profiles (id, username, full_name, avatar_url)
    values (
      new.id,
      coalesce(candidate, fallback),
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'avatar_url'
    )
    on conflict (id) do nothing;
  exception when unique_violation then
    begin
      insert into public.profiles (id, username, full_name, avatar_url)
      values (
        new.id,
        fallback,
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'avatar_url'
      )
      on conflict (id) do nothing;
    exception when unique_violation then
      insert into public.profiles (id, username, full_name, avatar_url)
      values (
        new.id,
        null,
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'avatar_url'
      )
      on conflict (id) do nothing;
    end;
  end;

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

-- Backfill profiles that the previous trigger skipped because of a username
-- collision. Existing username values are never rewritten.
do $$
declare
  u record;
  candidate text;
  fallback text;
begin
  for u in
    select a.id, a.email, a.raw_user_meta_data
    from auth.users a
    where not exists (
      select 1 from public.profiles p where p.id = a.id
    )
  loop
    candidate := nullif(u.raw_user_meta_data->>'user_name', '');
    if candidate is null then
      candidate := nullif(split_part(coalesce(u.email, ''), '@', 1), '');
    end if;
    candidate := nullif(
      left(regexp_replace(lower(coalesce(candidate, '')), '[^a-z0-9_-]', '', 'g'), 32),
      ''
    );
    fallback := 'user-' || left(replace(u.id::text, '-', ''), 8);

    begin
      insert into public.profiles (id, username, full_name, avatar_url)
      values (
        u.id,
        coalesce(candidate, fallback),
        u.raw_user_meta_data->>'full_name',
        u.raw_user_meta_data->>'avatar_url'
      )
      on conflict (id) do nothing;
    exception when unique_violation then
      begin
        insert into public.profiles (id, username, full_name, avatar_url)
        values (
          u.id,
          fallback,
          u.raw_user_meta_data->>'full_name',
          u.raw_user_meta_data->>'avatar_url'
        )
        on conflict (id) do nothing;
      exception when unique_violation then
        null;
      end;
    end;
  end loop;
end;
$$;

-- A public portfolio row is only meaningful when the owner has a public,
-- named profile.
create or replace view public.public_portfolio_projects as
select pp.id, pp.user_id, pp.title, pp.description, pp.goals, pp.features,
       pp.contribution, pp.achievements, pp.technologies, pp.github_url,
       pp.demo_url, pp.position
from public.portfolio_projects pp
join public.profiles p on p.id = pp.user_id
where pp.is_public = true
  and p.public_visibility = true
  and p.username is not null;

grant select on public.public_portfolio_projects to anon, authenticated;
