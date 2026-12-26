# Devfolio — Turn Your Work Into Your Worth

AI-powered developer progress tracking & portfolio platform. Devfolio connects to GitHub, analyzes development activity, and turns it into measurable progress, professional achievements, weekly reports, a portfolio, and a resume — in **Kazakh (default)**, **English**, and **Russian**.

## Features

- **Landing page** — hero with a live product preview, problem/solution, features, how-it-works, pricing (placeholder), FAQ, footer, language switcher.
- **Authentication** — GitHub OAuth + email magic-link through Supabase Auth (when configured), logout, protected app routes. Without Supabase the app runs in a clearly labeled **demo mode**.
- **Real accounts** — signed-in users get their own persisted Supabase data (profile, settings, repositories, commits, pull requests, analyses, reports, portfolio, resume). The **Demo data** badge appears only in demo mode.
- **Dashboard** — total projects/commits, weekly & monthly activity, project contribution distribution, detected skills, recent achievements, latest AI report.
- **GitHub sync** — connect via GitHub OAuth (`read:user repo`), import repositories, track selected repos, and incrementally sync commits and pull requests (metadata + changed file names; no source code). Private repos are accessible only through the user's token.
- **Projects & activity** — tracked repositories (track/untrack persists), commit and pull-request timeline.
- **AI insights** — provider-agnostic structured analysis (summary, objectives, technologies, features, contributions, milestones, achievements, resume bullets, skills).
- **Weekly reports** — activity totals, commits, features, fixes, AI summary, achievements, motivation; neutral "Rest / Study Break" when there is no activity.
- **Portfolio** — project cards generated from analyzed projects, inline editing, Markdown copy, public/private visibility, public profile at `/u/[username]`.
- **Resume** — Harvard-style one-page template with contact, education, experience, projects and skills. AI generates the summary/projects/skills from GitHub evidence; everything is editable, copyable, job-description adaptable, and printable to PDF at `/resume/print`.
- **Settings** — profile, username, avatar, visibility, notifications, GitHub status, account actions.
- **i18n** — `next-intl` with `messages/kk.json`, `messages/en.json`, `messages/ru.json`; default `kk`; selection persisted in a cookie.
- **Demo mode** — `lib/demo/*` holds a clearly labeled sample dataset (3 repositories in different languages, commits, PRs, analysis, report, portfolio, resume). Demo actions persist in `public.demo_state` when Supabase is configured (so the demo stays consistent across serverless instances); without Supabase they use an in-memory store. Demo mode is entered explicitly with **Enter demo mode** and left with **Exit demo mode**; signed-in users are redirected away from the login page.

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
  resume/print/page.tsx            standalone print/PDF view
  u/[username]/page.tsx            public profile
  actions/*                        server actions (persist for real accounts, mutate demo store in demo mode)
components/
  brand/Logo.tsx                   PNG logo or "DEVFOLIO" fallback
  layout/{LandingNav, Footer, AppShell}
  landing/*, dashboard/*, portfolio/*, resume/*, insights/*, reports/*, settings/*, projects/*
  github/*                         GitHub connect + sync buttons
  resume/HarvardResume.tsx         Harvard-style resume layout
  ui/*                             Button, Card, Badge, Input, EmptyState, Skeleton
lib/
  i18n/locale.ts                   locales, cookie name, names
  auth/safe-redirect.ts            allowlisted internal redirect paths
  date/week.ts                     UTC week anchoring
  demo/{dataset,store,queries,types}.ts
  demo/cookie.ts                   explicit demo-session cookie
  data/{mappers,user-state,public-profile}.ts   Supabase row mapping + reads
  resume/{model,evidence,text}.ts               structured resume model + AI evidence
  github/{client,sync,account,token}.ts         OAuth token storage + incremental sync
  ai/{provider,demo,openai,schemas}.ts
  utils.ts
i18n/request.ts                    next-intl request config (cookie locale)
messages/{kk,en,ru}.json
supabase/migrations/0001_init.sql  schema + indexes + RLS + public views
supabase/migrations/0002_auth_grants_and_bootstrap.sql
                                  authenticated grants + profile trigger
supabase/migrations/0003_robust_profile_bootstrap.sql
                                  collision-safe trigger + public view guard
supabase/migrations/0004_persistent_demo_state.sql
                                  persistent shared demo store
supabase/migrations/0005_resume_structured_payload.sql
                                  structured resume payload column
tests/*.test.ts                    Vitest unit tests
middleware.ts                      Supabase session refresh + route protection
```

## Install & run locally

```bash
npm install
cp .env.example .env.local   # optional: leave Supabase/AI blank for demo mode
npm run dev                  # http://localhost:3000
```

Without any keys the app boots in demo mode automatically: `/` → "Get Started" → `/login` → "Enter demo mode" → `/dashboard`. With Supabase keys configured, use the same button to opt into the labeled demo session; the header shows a **Demo data** badge and the demo profile is `/u/demo`. Signed-in users use their own data and do not see the badge.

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
| `AI_BASE_URL` | OpenAI-compatible endpoint; `.env.example` and Vercel use `https://api.deepseek.com` |
| `AI_MODEL` | Model name; `.env.example` and Vercel use `deepseek-chat` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |
| `TOKEN_ENCRYPTION_KEY` | 32-byte base64 key for AES-256-GCM encryption of stored GitHub tokens. Required in production; in development, a missing key logs a warning and stores tokens unencrypted. |

## Configure GitHub OAuth

1. Create a GitHub OAuth App; callback URL `https://<project-ref>.supabase.co/auth/v1/callback`.
2. In Supabase: **Authentication → Providers → GitHub**, paste Client ID/Secret.
3. Add redirect URL `https://<domain>/auth/callback`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Apply all migrations in order: `0001_init.sql`, `0002_auth_grants_and_bootstrap.sql`, `0003_robust_profile_bootstrap.sql`, `0004_persistent_demo_state.sql`, `0005_resume_structured_payload.sql` (Supabase SQL editor or `supabase db push`).
6. Set `TOKEN_ENCRYPTION_KEY` in the app environment.

Migration 0002 is required for real accounts: it grants authenticated access to the private tables (RLS still restricts rows to the owner) and creates profiles/settings when a user signs up. Migration 0003 makes the signup trigger collision-safe, backfills profiles skipped by the old trigger, and keeps unnamed profiles out of the public project view. Migration 0004 adds the persistent shared demo store, and 0005 stores the structured resume payload while keeping the old columns readable. Once Supabase is configured, `middleware.ts` enforces a session for `/dashboard`, `/portfolio`, `/resume`, `/settings` unless the explicit demo cookie is present.

## Configure the AI provider

Set `AI_API_KEY` to use an OpenAI-compatible chat-completions endpoint. The included `.env.example` and Vercel configuration point at DeepSeek (`AI_BASE_URL=https://api.deepseek.com`, `AI_MODEL=deepseek-chat`); adding a DeepSeek API key is the only missing value. Without `AI_API_KEY`, the demo provider runs deterministically on the supplied metadata: it never invents features and reports a rest break for empty weeks. The same provider powers AI resume generation.

## Use the Harvard resume

1. From the dashboard, run AI analysis and generate at least one portfolio project (or sync and analyze tracked repositories).
2. Open **Resume**. Contact, education, experience and skills are editable; AI fills the summary, projects and skills from repository evidence.
3. Click **Generate resume**. With `AI_API_KEY` set this calls the configured provider (DeepSeek in the included setup); otherwise it uses the deterministic demo provider.
4. Review the live Harvard-style preview, edit any section, then **Export PDF (print)**. This saves the resume and opens `/resume/print`, which auto-opens the browser print dialog for saving as PDF. **Copy text** copies a plain-text version of the template.

## Use GitHub sync

1. Enable the GitHub provider in Supabase and set `TOKEN_ENCRYPTION_KEY`.
2. Sign in with GitHub from `/login`. Devfolio requests `read:user repo`, stores the provider token server-side, and returns you to the dashboard.
3. Open **My Projects**, click **Sync now**, then track the repositories you want. Tracking persists, and subsequent syncs only fetch commits newer than the last stored commit for each tracked repo (pull requests are refreshed on each sync). Sync imports up to 1,000 repositories, 1,000 recent commits per tracked repository, and 1,000 pull requests per tracked repository.
4. Run AI analysis from **AI insights** for tracked projects, then generate the portfolio and resume.

The token is encrypted with AES-256-GCM when `TOKEN_ENCRYPTION_KEY` is configured (production refuses to store a token without it). Use **Reconnect** in Settings if the grant or token stops working. Repository metadata, commit messages, changed file names, PR titles/bodies, and README text (truncated) are stored and sent to the AI provider; full source code is never downloaded.

## Deploy

1. Push the repo to GitHub.
2. Create a Vercel project, add the env vars above (`NEXT_PUBLIC_SITE_URL` = production URL).
3. Deploy. The app works without keys in demo mode; with Supabase keys, auth is enforced.
4. Optionally run migrations through the Supabase GitHub integration.

## Test status (verified in this environment)

- `npm run build` — passes (18 routes including `/resume/print`, TypeScript clean).
- `npm run lint` — passes with 0 warnings.
- `npm test` — 37 Vitest tests pass (i18n key parity, demo AI grounding, demo dataset/store, weekly/monthly activity, row mappers, resume normalization/evidence/generation, token encryption, GitHub pagination/rate-limit/empty-repo handling, safe redirects, UTC week anchoring).
- `npm run test:e2e` — 10 Playwright tests pass against `npm start -p 3100` (landing, language switch, login, public profile, demo entry → dashboard → all app pages, demo public-visibility toggle, demo exit, Supabase protected-route redirects, Harvard resume preview/print route). Run the server on port 3100 first (or set `E2E_BASE_URL`) and install browsers with `npx playwright install chromium`.

## Notes & limitations

- Real GitHub OAuth/sync and the persistent Supabase data path are implemented but were **not verified against live credentials** in this environment (the Supabase GitHub provider was disabled and no authenticated test session was available). The demo provider and demo flow are the verified paths; the GitHub client itself has unit tests for pagination, incremental cursors, and rate limits.
- Migrations 0002, 0003, 0004, and 0005 must be applied to the Supabase project. Re-running 0002 is safe if it was already applied.
- In development without `TOKEN_ENCRYPTION_KEY`, GitHub provider tokens are stored unencrypted with a warning. Production fails closed.
- **Delete account data** removes all Devfolio rows for the signed-in user and signs them out; it does not delete the underlying Supabase auth identity.
- Payments are placeholders (Free $0 / Pro $19 / Premium $49); no payment provider is wired.
- Without Supabase env, the demo store is in-memory and changes reset on restart. With Supabase env, demo changes are stored in the shared `demo_state` row so they survive serverless instance changes.
- The PNG logo is expected at `public/images/devfolio-logo.png`; until it is added, the `DEVFOLIO` text placeholder is shown.
- DeepSeek/OpenAI resume generation has not been exercised with a live API key in this environment; the deterministic provider path and the Harvard template are verified.
