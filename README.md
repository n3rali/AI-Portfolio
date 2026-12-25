# Devfolio — Turn Your Work Into Your Worth

AI-powered developer progress tracking & portfolio platform. Devfolio connects to GitHub, analyzes development activity, and turns it into measurable progress, professional achievements, weekly reports, a portfolio, and a resume — in **Kazakh (default)**, **English**, and **Russian**.

## Features

- **Landing page** — hero with a live product preview, problem/solution, features, how-it-works, pricing (placeholder), FAQ, footer, language switcher.
- **Authentication** — GitHub OAuth + email magic-link through Supabase Auth (when configured), logout, protected app routes. Without Supabase the app runs in a clearly labeled **demo mode**.
- **Dashboard** — total projects/commits, weekly & monthly activity, project contribution distribution, detected skills, recent achievements, latest AI report.
- **Projects & activity** — tracked repositories (track/untrack has real effect), commit and pull-request timeline.
- **AI insights** — provider-agnostic structured analysis (summary, objectives, technologies, features, contributions, milestones, achievements, resume bullets, skills).
- **Weekly reports** — activity totals, commits, features, fixes, AI summary, achievements, motivation; neutral "Rest / Study Break" when there is no activity.
- **Portfolio** — project cards generated from analyzed projects, inline editing, Markdown copy, public/private visibility, public profile at `/u/[username]`.
- **Resume** — generator, editable summary/experience/bullets/skills, copy, print-to-PDF, adaptation to a job description.
- **Settings** — profile, username, avatar, visibility, notifications, GitHub status, account actions.
- **i18n** — `next-intl` with `messages/kk.json`, `messages/en.json`, `messages/ru.json`; default `kk`; selection persisted in a cookie.
- **Demo mode** — `lib/demo/*` holds a clearly labeled sample dataset (3 repositories in different languages, commits, PRs, analysis, report, portfolio, resume). Demo actions mutate an in-memory store and reset on server restart.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Lucide · Recharts · Supabase (PostgreSQL, RLS, Auth) · next-intl · zod · Vitest · Playwright.

## Project structure

```
app/
  page.tsx                         landing
  (marketing)/login, register      auth screens
  auth/callback/route.ts           OAuth code exchange
  api/auth/magic-link/route.ts     email magic link
  (app)/layout.tsx                 sidebar shell + demo badge
  (app)/dashboard/*                overview, projects, activity, insights, reports
  (app)/portfolio, resume, settings
  u/[username]/page.tsx            public profile
  actions/*                        server actions (real effects in demo mode)
components/
  brand/Logo.tsx                   PNG logo or "DEVFOLIO" fallback
  layout/{LandingNav, Footer, AppShell}
  landing/*, dashboard/*, portfolio/*, resume/*, insights/*, reports/*, settings/*, projects/*
  ui/*                             Button, Card, Badge, Input, EmptyState, Skeleton
lib/
  i18n/locale.ts                   locales, cookie name, names
  demo/{dataset,store,queries,types}.ts
  ai/{provider,demo,openai,schemas}.ts
  github/client.ts                 incremental sync client (metadata only)
  utils.ts
i18n/request.ts                    next-intl request config (cookie locale)
messages/{kk,en,ru}.json
supabase/migrations/0001_init.sql  schema + indexes + RLS + public views
tests/*.test.ts                    Vitest unit tests
middleware.ts                      Supabase session refresh + route protection
```

## Install & run locally

```bash
npm install
cp .env.example .env.local   # optional: leave Supabase/AI blank for demo mode
npm run dev                  # http://localhost:3000
```

Without any keys the app boots in demo mode automatically: `/` → "Get Started" → `/login` → "Enter demo mode" → `/dashboard`. The header shows a **Demo data** badge and the demo profile is `/u/demo`.

```bash
npm run build && npm start   # production build
npm run lint                 # eslint
npm test                     # Vitest unit tests
npm run test:e2e             # Playwright (after installing browsers)
```

## Environment variables

See `.env.example`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (enables auth + session protection) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `AI_API_KEY` | OpenAI-compatible key; empty → deterministic demo provider |
| `AI_BASE_URL` | Default `https://api.openai.com/v1` |
| `AI_MODEL` | Default `gpt-4o-mini` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |

## Configure GitHub OAuth

1. Create a GitHub OAuth App; callback URL `https://<project-ref>.supabase.co/auth/v1/callback`.
2. In Supabase: **Authentication → Providers → GitHub**, paste Client ID/Secret.
3. Add redirect URL `https://<domain>/auth/callback`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Apply the schema: `supabase/migrations/0001_init.sql` (Supabase SQL editor or `supabase db push`).

Once Supabase is configured, `middleware.ts` enforces a session for `/dashboard`, `/portfolio`, `/resume`, `/settings`.

## Configure the AI provider

Set `AI_API_KEY` (and optionally `AI_BASE_URL`, `AI_MODEL`) to use an OpenAI-compatible chat-completions endpoint with JSON output. Without it the demo provider runs deterministically on the supplied metadata: it never invents features and reports a rest break for empty weeks.

## Deploy

1. Push the repo to GitHub.
2. Create a Vercel project, add the env vars above (`NEXT_PUBLIC_SITE_URL` = production URL).
3. Deploy. The app works without keys in demo mode; with Supabase keys, auth is enforced.
4. Optionally run migrations through the Supabase GitHub integration.

## Test status (verified in this environment)

- `npm run build` — passes (17 routes, TypeScript clean).
- `npm run lint` — passes with 0 warnings.
- `npm test` — 12 Vitest tests pass (i18n key parity, demo AI grounding, demo dataset/store, weekly/monthly activity).
- `npm run test:e2e` — 5 Playwright smoke tests pass against `npm start -p 3100` (landing, demo login → dashboard, all app pages render, language switch, public profile visibility toggle). Run the server on port 3100 first (or set `E2E_BASE_URL`).

## Notes & limitations

- Real GitHub sync (`lib/github/client.ts`) and the OpenAI provider are implemented but **not verified against live credentials** in this environment; the demo provider is the verified path.
- Payments are placeholders (Free $0 / Pro $19 / Premium $49); no payment provider is wired.
- Demo store is in-memory; changes reset on restart.
- The PNG logo is expected at `public/images/devfolio-logo.png`; until it is added, the `DEVFOLIO` text placeholder is shown.
