-- Resonate Lighting quote requests
-- Run in the shared LCF Supabase project (symgxmokposzjcgikgnz). Writes arrive via the
-- shared forms-submit Worker (hostname resonatelighting.com -> this table).

create table if not exists public.resonatelighting_quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  organization text,
  phone text not null,
  email text not null,
  city text,
  venue_type text,
  package text,
  message text,
  -- budget planner (all optional)
  budget integer,
  estimate_total integer,
  props text,
  province text
);

-- If the table was created before the planner columns existed:
alter table public.resonatelighting_quote_requests add column if not exists budget integer;
alter table public.resonatelighting_quote_requests add column if not exists estimate_total integer;
alter table public.resonatelighting_quote_requests add column if not exists props text;
alter table public.resonatelighting_quote_requests add column if not exists province text;

-- Lead source (2026-12): "plan-my-show" (home page quick form) or "show-checklist" (popup
-- email signup). /api/lead sends it and falls back to the base columns until this exists.
alter table public.resonatelighting_quote_requests add column if not exists source text;
-- The quick form asks for "email or phone" and the popup asks for email only, so the
-- missing ones arrive as ''. Optional: allow nulls instead.
-- alter table public.resonatelighting_quote_requests alter column phone drop not null;
-- alter table public.resonatelighting_quote_requests alter column name drop not null;

create index if not exists resonatelighting_quote_requests_created_at_idx
  on public.resonatelighting_quote_requests (created_at desc);

alter table public.resonatelighting_quote_requests enable row level security;

-- Convention across sites: anon can INSERT only; service_role has full access.
drop policy if exists "anon insert" on public.resonatelighting_quote_requests;
create policy "anon insert" on public.resonatelighting_quote_requests
  for insert to anon with check (true);
