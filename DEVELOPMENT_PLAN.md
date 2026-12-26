# Devfolio — Development Plan

> AI-Powered Developer Progress Tracking & Portfolio Platform

## 1. Project Overview & Objectives

**Devfolio** turns everyday coding activity into career assets: it connects to GitHub, tracks selected repositories, analyzes development activity with AI (grounded in real repository metadata), and generates portfolio cases, weekly reports, and resume bullets.

**Objectives**
- Give developers a live, visual view of their progress (activity indicators — never "lines of code = skill").
- Convert GitHub metadata into portfolio and resume content in Kazakh, English, and Russian.
- Publish a recruiter-friendly public profile (`/u/[username]`) showing only explicitly public data.
- Always demoable: a clearly labeled demo mode works without OAuth or AI keys.

**Success criteria**
- All core flows work end-to-end, with real integrations when credentials exist and a labeled demo mode otherwise.
- No fake claims: sample data is always tagged; AI content is labeled as interpretation and is editable.
- Localized interface (kk default, en, ru) across every page.

## 2. Feature Breakdown

### MVP (must work)
| Module | Features |
|---|---|
| Landing | Hero, problem, solution, features, how it works, pricing (placeholder), FAQ, footer, language switcher |
| Auth | GitHub OAuth, email magic-link (if enabled), logout, protected app routes, error/loading states |
| Dashboard | Overview metrics, weekly/monthly activity chart, commit history, project contribution distribution, detected skills, recent achievements, latest report |
| GitHub | Connect account, list repos, select tracked repos, incremental sync (since-last-sync), metadata only (no source code), commit/PR views |
| AI | Modular provider abstraction; structured JSON analysis: summary, objectives, technologies, features, contributions, milestones, achievements, resume bullets, skills; edit & regenerate; graceful errors |
| Reports | Weekly digest: activity totals, repos, important commits, features, fixes, new tech, summary, portfolio achievements; neutral "Rest / Study Break" status |
| Portfolio | Generate cards from analyzed projects, edit, preview, public/private toggle, copy Markdown, public profile `/u/[username]` |
| Resume | Professional summary, experience descriptions, project bullets, skills, edit, copy, print-to-PDF, optional job-vacancy adaptation |
| Settings | Profile, username, avatar, GitHub connection status, tracked repos, notification prefs, privacy, account management |
| i18n | kk (default) / en / ru, `messages/*.json`, persistent selection, all UI strings via keys |
| Demo | Labeled demo account with sample repos, commits, achievements, report, portfolio — clearly separated from real data |

### Optional (deferred; only after MVP works)
Telegram notifications, Excel/CSV export, advanced resume adaptation, custom domain, real payments.

## 3. Architecture

- **Next.js App Router** (one deployable: pages, route handlers, server components).
- **Supabase**: PostgreSQL, Auth (GitHub OAuth + email), RLS.
- **next-intl** for localization; route segment `[locale]`? — decided: cookie + `NEXT_PUBLIC_DEFAULT_LOCALE=kk` via next-intl without locale prefix, keeping URLs clean (`/dashboard`, `/portfolio`, `/u/[username]`); selector writes locale cookie.
- **Data flow**: Browser → Server Components / route handlers → Supabase (server client) → Postgres with RLS. Credentials and tokens never reach the browser.
- **Demo mode**: a dedicated seeded demo dataset (JSON + in-memory store). Without Supabase env it is implicit; with Supabase env the login page opts in via a `devfolio_demo` cookie so real auth and demo mode can coexist. UI shows a "Demo data" badge everywhere sample data appears.

## 4. Technology Stack

- Next.js 16 (App Router), React 19, TypeScript strict.
- Tailwind CSS v4, Lucide icons.
- Recharts for charts.
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`) + SQL migrations.
- next-intl + `messages/{kk,en,ru}.json`.
- AI: provider abstraction (`AiProvider` interface) with OpenAI-compatible HTTP implementation; `DEMO` provider returns deterministic grounded output when no key.
- Tests: Vitest (unit) + Playwright (e2e smokes).
- Deployment: Vercel + Supabase.

## 5. Frontend Component Structure

```
app/
  (marketing)/page.tsx             # landing
  login/page.tsx, register/page.tsx, auth/callback/route.ts
  (app)/dashboard/page.tsx
  (app)/portfolio/page.tsx
  (app)/resume/page.tsx
  (app)/settings/page.tsx
  u/[username]/page.tsx            # public profile
  api/...                          # route handlers
components/
  brand/Logo.tsx                   # PNG or DEVFOLIO placeholder
  layout/AppSidebar, MobileNav, LandingNav, Footer
  ui/Button, Card, Badge, Input, Select, Dialog, Toast, Skeleton, EmptyState
  dashboard/StatCard, ActivityChart, ContributionChart, AchievementsList
  portfolio/ProjectCard, MarkdownCopy
  resume/ResumeEditor
lib/
  supabase/{client,server,admin}.ts
  auth/session.ts, auth/guards.ts
  demo/dataset.ts, demo/store.ts
  github/{client,sync,types}.ts
  ai/{provider,demo,openai,schemas,prompts}.ts
  i18n/request.ts
messages/{kk,en,ru}.json
supabase/migrations/*.sql
```

## 6. Backend Architecture

- Route handlers are thin: validate (zod) → authorize (session + ownership) → call service → return typed JSON.
- Services: `githubSync`, `aiAnalyzer`, `reports`, `portfolio`, `resume`.
- Auth: Supabase session cookie; middleware refreshes session; app layout redirects unauthenticated users to `/login`.
- Demo mode: requests from the demo session are served from the in-memory demo store so every button has a real effect; changes reset on restart.

## 7. Database Schema (Postgres, RLS on all tables)

- `profiles` (id = auth.users.id, username unique, full_name, avatar_url, headline, locale, public_visibility)
- `user_settings` (user_id, notification flags, privacy flags, theme)
- `github_accounts` (id, user_id, github_user_id, login, encrypted_token, scopes, connected_at)
- `repositories` (id, user_id, github_id, name, full_name, description, language, languages jsonb, html_url, is_private, tracked, default_branch, stargazers, updated_at)
- `commits` (id, repository_id, user_id, sha, message, author_login, committed_at, changed_files jsonb, url)
- `pull_requests` (id, repository_id, user_id, number, title, body, state, merged_at, url)
- `sync_history` (id, user_id, repository_id, started_at, finished_at, status, items_synced, cursor)
- `ai_analyses` (id, user_id, repository_id, language, payload jsonb, status, provider, created_at)
- `achievements` (id, user_id, repository_id, title, detail, evidence jsonb, source, created_at)
- `weekly_reports` (id, user_id, week_start, language, payload jsonb, status, created_at)
- `portfolio_projects` (id, user_id, repository_id, title, description, goals, features, contribution, achievements, technologies, github_url, demo_url, is_public, position)
- `resume_documents` (id, user_id, language, summary, experience, bullets, skills, target_role, updated_at)
- `user_activity` (id, user_id, type, payload jsonb, created_at)

Relationships: everything hangs off `user_id` (FK → auth.users); repository-scoped rows also FK → `repositories(id)` with `on delete cascade`. RLS: `auth.uid() = user_id` for all; public profile read is via a `security definer` view exposing only rows where `is_public` and user `public_visibility = true`.

## 8. Authentication Strategy

- GitHub OAuth through Supabase Auth; callback at `/auth/callback`.
- Email magic link optional (hidden unless provider enabled).
- Logout clears session.
- Middleware protects `(app)` routes, `/auth/callback` exchanges code for session.
- API routes re-check session server-side (never trust the client).
- Demo mode provides a clearly labeled demo session without Supabase.

## 9. GitHub Integration Strategy

- OAuth token stored server-side only (encrypted at rest in `github_accounts`; never sent to client).
- List repos with pagination; user selects tracked repos.
- Incremental sync: per repo cursor = last successful commit timestamp; only fetch newer commits, PRs updated since cursor; fetch README + dependency manifests (truncated), never full source.
- Respect rate limits (handle 403 + `x-ratelimit-reset`, back off, surface friendly error, log in `sync_history`).
- Private repos: allowed only through the user's own OAuth token; never exposed publicly.
- Implemented: GitHub OAuth requests `read:user repo`; the provider token is stored server-side (AES-256-GCM when `TOKEN_ENCRYPTION_KEY` is set), repositories are upserted, and tracked repos sync commits (incrementally by last commit timestamp, with changed file names for recent commits) and pull requests. Full source code is never downloaded.

## 10. AI Integration Strategy

- `AiProvider` interface: `generateStructured<T>(prompt, schema) -> T`.
- Providers: `OpenAICompatibleProvider` (base URL, key, model from env) and `DemoProvider` (deterministic, grounded in supplied metadata).
- Prompts pin the output language (kk/en/ru) and enforce: only claims supported by input evidence; clearly mark interpretation.
- Output validated with zod; invalid/partial output → error state with retry, never silently show junk.
- All AI results editable; regeneration available.

## 11. Page-by-Page Implementation Plan

1. `/` — landing with all sections + product dashboard preview (in-page interactive preview component).
2. `/login`, `/register` — auth screens; `/auth/callback` handler.
3. `/dashboard` — overview with stats, charts, achievements, latest report.
4. `/dashboard/projects` — tracked repo list, demo/GitHub data, add/select repos, sync.
5. `/dashboard/activity` — commits and PRs timeline; `/dashboard/insights` — AI analyses.
6. `/dashboard/reports` — weekly reports.
7. `/portfolio` — portfolio editor/preview/copy Markdown/visibility.
8. `/resume` — resume builder/editor/copy/print PDF; vacancy adaptation.
9. `/settings` — profile, GitHub status, prefs, privacy, account.
10. `/u/[username]` — public profile (only public data).

## 12. UI/UX Design System

- **Palette (dark-first):** bg `#09090B`, surface `#111114`, card `#18181B`, border `#27272A`, accent `#8B5CF6`, accent-2 `#6366F1`, text `#FAFAFA`, muted `#A1A1AA`. Light theme derived with same accent.
- **Typography:** Inter (UI) + JetBrains Mono for code/data; clear scale, max ~72ch body.
- **Layout:** sidebar app shell (72px icons on mobile / 240px desktop), sticky topbar, content max-width 1200px; landing = left-aligned editorial hero with product preview panel, restrained borders, no excessive gradients/glows.
- **Components:** consistent 12px radius cards, 8px controls, 1px borders, focus rings, hover states, skeletons, empty states, toasts, confirm dialogs.
- **Accessibility:** keyboard nav, labeled controls, contrast AA, `prefers-reduced-motion`.
- **Logo:** `components/brand/Logo.tsx` reads `/public/images/devfolio-logo.png`; fallback text "DEVFOLIO"; used in navbar, sidebar, login, footer.

## 13. Security Considerations

- Secrets only via env vars; `.env.example` lists all.
- Server-side authorization on every route handler; RLS in Postgres.
- Input validation (zod) on every mutation.
- Encrypted GitHub tokens at rest; never in client bundle or logs.
- Public profile only exposes explicitly public fields.
- Rate limiting on sync/AI endpoints (simple in-memory token bucket + Supabase fallback).
- Safe error messages; no stack traces to client.
- CSRF-safe auth flows via Supabase OAuth + PKCE; cookies httpOnly/secure.

## 14. Testing Strategy

- **Unit (Vitest):** i18n key parity, AI schema validation + demo grounding, GitHub incremental sync range logic, report "rest/study break" status logic, visibility filtering.
- **E2E (Playwright):** landing nav, demo login, protected redirect, dashboard render, portfolio edit + public profile, resume generation, settings, language switch across all pages, mobile viewport.
- Manual: responsive checks at 375/768/1280, all 3 languages.

## 15. Deployment Instructions

1. Create Supabase project, run `supabase/migrations/*.sql`.
2. Enable GitHub OAuth provider in Supabase; set redirect URL `https://<domain>/auth/callback`.
3. Copy `.env.example` → `.env.local`; fill Supabase, GitHub, and AI vars.
4. `npm install && npm run build`.
5. Deploy on Vercel; add env vars; set `NEXT_PUBLIC_SITE_URL`.
6. Without env vars the app boots in demo mode automatically.

## 16. Milestones & Priorities

- **P1 (Analysis):** this plan.
- **P2 (Foundation):** scaffold Next.js, Tailwind, design tokens, Logo, UI primitives, i18n skeleton, demo store.
- **P3 (Public):** landing complete in 3 languages.
- **P4 (Application):** auth architecture, dashboard/projects/activity/insights, settings, demo mode.
- **P5 (Integrations):** GitHub OAuth + incremental sync, AI provider + demo provider, weekly reports.
- **P6 (Career Tools):** portfolio generator, public profile, resume builder.
- **P7 (Finalization):** tests, responsive, performance, README, `.env.example`, migrations, screenshots.

## 17. Key Decisions

- Routes: `/dashboard` (overview), `/dashboard/projects`, `/dashboard/activity`, `/dashboard/insights`, `/dashboard/reports`, `/portfolio`, `/resume`, `/resume/print`, `/settings`, `/u/[username]` — all app pages except `/u/[username]` and `/resume/print` share one sidebar shell.
- Pricing placeholder: Free $0, Pro $19, Premium $49 per month; no payments.
- Default locale `kk`, selectable `en`/`ru`; locale stored in cookie.
- Signed-in users read/write real Supabase rows (RLS owner policies, explicit authenticated grants in migration 0002). The demo dataset is never mixed into a real account; signed-in users do not see the demo badge.
- Migrations 0002, 0003, 0004, and 0005 are required: table grants, a collision-safe signup trigger, read-only public profile views, a persistent shared demo store for serverless hosting, and a structured resume payload.
- Resume layout follows the Harvard-style one-page format (name/contact, summary, education, experience, projects, skills), with a standalone print route and AI-generated summary/projects/skills. DeepSeek is configured through the existing OpenAI-compatible provider settings.

## 18. Implementation Status

- **Done and verified in this environment:** landing, i18n (kk/en/ru), demo entry with and without Supabase env, dashboard/projects/activity/insights/reports/portfolio/resume/settings UI, public profile visibility toggle, Supabase route protection, Harvard-style resume template with print route, build/lint/unit/e2e.
- **Demo isolation (0006):** each demo visitor gets a private copy keyed by a random cookie id; RLS exposes only the row matching the `x-demo-session` header.
- **Implemented, pending live credentials:** real Supabase persistence, GitHub OAuth + repo/commit/PR sync, AI provider (`OpenAICompatibleProvider`, including resume generation). Migrations 0002–0005 have been applied to the project; the Supabase GitHub provider was disabled and no authenticated test session was available. DeepSeek endpoint/model are preconfigured; only `AI_API_KEY` is missing.
