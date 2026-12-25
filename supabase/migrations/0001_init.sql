-- Devfolio initial schema (PostgreSQL / Supabase)
-- Run with: supabase db push  (or paste into the Supabase SQL editor)

-- Utilities -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Profiles ------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  headline text,
  bio text,
  locale text not null default 'kk' check (locale in ('kk','en','ru')),
  public_visibility boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notifications boolean not null default true,
  theme text not null default 'dark',
  updated_at timestamptz not null default now()
);

-- GitHub --------------------------------------------------------------------
create table if not exists public.github_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  github_user_id text not null,
  login text not null,
  -- Token is stored server-side only; encrypt at rest with Vault/KMS in production.
  token text not null,
  scopes text,
  connected_at timestamptz not null default now(),
  unique (user_id, github_user_id)
);

create table if not exists public.repositories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  github_id text not null,
  name text not null,
  full_name text not null,
  description text,
  language text,
  languages jsonb not null default '{}'::jsonb,
  html_url text,
  is_private boolean not null default false,
  tracked boolean not null default false,
  default_branch text,
  stargazers integer not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, github_id)
);

create table if not exists public.commits (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references public.repositories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sha text not null,
  message text not null,
  author_login text,
  committed_at timestamptz not null,
  changed_files jsonb not null default '[]'::jsonb,
  url text,
  created_at timestamptz not null default now(),
  unique (repository_id, sha)
);

create table if not exists public.pull_requests (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references public.repositories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  number integer not null,
  title text not null,
  body text,
  state text not null,
  merged_at timestamptz,
  url text,
  created_at timestamptz not null default now(),
  unique (repository_id, number)
);

create table if not exists public.sync_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repository_id uuid references public.repositories(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null,
  items_synced integer not null default 0,
  cursor timestamptz
);

-- AI + career tools ---------------------------------------------------------
create table if not exists public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repository_id uuid not null references public.repositories(id) on delete cascade,
  language text not null default 'kk',
  payload jsonb not null,
  status text not null default 'ready',
  provider text not null default 'demo',
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repository_id uuid references public.repositories(id) on delete cascade,
  title text not null,
  detail text,
  evidence jsonb not null default '[]'::jsonb,
  source text not null default 'ai',
  created_at timestamptz not null default now()
);

create table if not exists public.weekly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  language text not null default 'kk',
  payload jsonb not null,
  status text not null default 'ready',
  created_at timestamptz not null default now(),
  unique (user_id, week_start, language)
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repository_id uuid references public.repositories(id) on delete set null,
  title text not null,
  description text,
  goals jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  contribution text,
  achievements jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  github_url text,
  demo_url text,
  is_public boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resume_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null default 'kk',
  summary text,
  experience jsonb not null default '[]'::jsonb,
  bullets jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  target_role text,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes -------------------------------------------------------------------
create index if not exists idx_repositories_user on public.repositories(user_id);
create index if not exists idx_commits_repo_date on public.commits(repository_id, committed_at desc);
create index if not exists idx_commits_user on public.commits(user_id);
create index if not exists idx_pr_repo on public.pull_requests(repository_id);
create index if not exists idx_sync_user on public.sync_history(user_id, started_at desc);
create index if not exists idx_analyses_user on public.ai_analyses(user_id);
create index if not exists idx_achievements_user on public.achievements(user_id);
create index if not exists idx_reports_user on public.weekly_reports(user_id, week_start desc);
create index if not exists idx_portfolio_user on public.portfolio_projects(user_id);
create index if not exists idx_resume_user on public.resume_documents(user_id);
create index if not exists idx_activity_user on public.user_activity(user_id, created_at desc);

-- Row Level Security --------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.github_accounts enable row level security;
alter table public.repositories enable row level security;
alter table public.commits enable row level security;
alter table public.pull_requests enable row level security;
alter table public.sync_history enable row level security;
alter table public.ai_analyses enable row level security;
alter table public.achievements enable row level security;
alter table public.weekly_reports enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.resume_documents enable row level security;
alter table public.user_activity enable row level security;

-- Owner-only access: a user can only read/write their own rows.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','user_settings','github_accounts','repositories','commits',
    'pull_requests','sync_history','ai_analyses','achievements',
    'weekly_reports','portfolio_projects','resume_documents','user_activity'
  ] loop
    execute format(
      'create policy %I on public.%I for all using (auth.uid() = %I) with check (auth.uid() = %I)',
      t || '_owner', t,
      case when t = 'profiles' then 'id' else 'user_id' end,
      case when t = 'profiles' then 'id' else 'user_id' end
    );
  end loop;
end $$;

-- Public profile read: only public portfolio items for public profiles.
create or replace view public.public_profiles as
select p.id, p.username, p.full_name, p.avatar_url, p.headline, p.bio, p.locale
from public.profiles p
where p.public_visibility = true and p.username is not null;

create or replace view public.public_portfolio_projects as
select pp.id, pp.user_id, pp.title, pp.description, pp.goals, pp.features,
       pp.contribution, pp.achievements, pp.technologies, pp.github_url,
       pp.demo_url, pp.position
from public.portfolio_projects pp
join public.profiles p on p.id = pp.user_id
where pp.is_public = true and p.public_visibility = true;

grant select on public.public_profiles to anon, authenticated;
grant select on public.public_portfolio_projects to anon, authenticated;

-- Keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger portfolio_touch before update on public.portfolio_projects
  for each row execute function public.touch_updated_at();
create trigger resume_touch before update on public.resume_documents
  for each row execute function public.touch_updated_at();
