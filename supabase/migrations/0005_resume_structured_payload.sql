-- Devfolio migration 0005
-- Stores the structured Harvard-style resume shape. Legacy flat columns stay
-- for backward compatibility and are still populated by the app.
alter table public.resume_documents
  add column if not exists payload jsonb;
