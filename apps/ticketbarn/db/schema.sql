-- Ticketbarn schema. Runs unchanged on local PGlite and on the shared Supabase
-- Postgres (every table carries the ticketbarn_ prefix). Idempotent.
-- Money is integer cents. Tax is basis points (1300 = 13% HST).

create table if not exists ticketbarn_organizers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  slug text not null unique,
  bio text not null default '',
  contact_email text,
  contact_phone text,
  website text,
  stripe_account_id text,
  created_at timestamptz not null default now()
);

create table if not exists ticketbarn_events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references ticketbarn_organizers(id) on delete cascade,
  slug text not null unique,
  title text not null,
  tagline text not null default '',
  description text not null default '',
  category text not null default 'Community',
  venue_name text not null default '',
  address text not null default '',
  city text not null default '',
  province text not null default 'ON',
  cover_image text,
  theme text not null default 'barn',
  status text not null default 'draft',          -- draft | published | archived
  fee_mode text not null default 'pass',         -- pass (buyer pays fees) | absorb (organizer pays)
  tax_bp integer not null default 0,
  refund_policy text not null default '',
  important_info text not null default '',
  faqs jsonb not null default '[]',
  timezone text not null default 'America/Toronto',
  scan_token text not null,
  created_at timestamptz not null default now()
);
create index if not exists ticketbarn_events_org_idx on ticketbarn_events(organizer_id);

-- A session is one bookable time: a single show, or one timed-entry slot.
create table if not exists ticketbarn_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz,
  capacity integer not null,
  label text not null default '',
  status text not null default 'open'            -- open | cancelled
);
create index if not exists ticketbarn_sessions_event_idx on ticketbarn_sessions(event_id, starts_at);

create table if not exists ticketbarn_ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  name text not null,
  description text not null default '',
  kind text not null default 'timed',            -- timed | pass | addon
  price_cents integer not null default 0,
  admits integer not null default 1,             -- people let in per ticket (family pack = 4)
  counts_capacity boolean not null default true, -- uses up session capacity
  per_session_limit integer,                     -- e.g. 6 fire tables per time slot
  quantity_total integer,                        -- overall cap across all sessions
  max_per_order integer not null default 10,
  sort integer not null default 0,
  active boolean not null default true
);
create index if not exists ticketbarn_ticket_types_event_idx on ticketbarn_ticket_types(event_id, sort);

create table if not exists ticketbarn_promo_codes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  code text not null,
  kind text not null default 'percent',          -- percent | fixed
  value integer not null,                        -- percent (1-100) or cents
  max_uses integer,
  expires_at timestamptz,
  active boolean not null default true,
  unique (event_id, code)
);

create table if not exists ticketbarn_orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  access_token text not null,
  event_id uuid not null references ticketbarn_events(id),
  session_id uuid references ticketbarn_sessions(id),
  status text not null default 'pending',        -- pending | paid | expired | cancelled | refunded
  buyer_name text not null default '',
  buyer_email text not null default '',
  buyer_phone text not null default '',
  marketing_opt_in boolean not null default false,
  promo_code text,
  subtotal_cents integer not null default 0,
  discount_cents integer not null default 0,
  tax_cents integer not null default 0,
  buyer_fee_cents integer not null default 0,    -- service fee shown to the buyer
  total_cents integer not null default 0,        -- what the card is charged
  platform_fee_cents integer not null default 0, -- Ticketbarn's $1 per paid ticket
  processing_fee_cents integer not null default 0,
  payout_cents integer not null default 0,       -- organizer's share
  payment_provider text,
  payment_ref text,
  expires_at timestamptz not null,
  paid_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ticketbarn_orders_event_idx on ticketbarn_orders(event_id, created_at desc);
create index if not exists ticketbarn_orders_email_idx on ticketbarn_orders(lower(buyer_email));

create table if not exists ticketbarn_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references ticketbarn_orders(id) on delete cascade,
  ticket_type_id uuid not null references ticketbarn_ticket_types(id),
  session_id uuid references ticketbarn_sessions(id),
  qty integer not null,
  unit_price_cents integer not null
);
create index if not exists ticketbarn_order_items_order_idx on ticketbarn_order_items(order_id);
create index if not exists ticketbarn_order_items_session_idx on ticketbarn_order_items(session_id);

create table if not exists ticketbarn_tickets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  order_id uuid not null references ticketbarn_orders(id) on delete cascade,
  event_id uuid not null references ticketbarn_events(id),
  session_id uuid references ticketbarn_sessions(id),
  ticket_type_id uuid not null references ticketbarn_ticket_types(id),
  status text not null default 'valid',          -- valid | void
  checkin_count integer not null default 0,
  last_checkin_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ticketbarn_tickets_order_idx on ticketbarn_tickets(order_id);
create index if not exists ticketbarn_tickets_event_idx on ticketbarn_tickets(event_id);

create table if not exists ticketbarn_waitlist (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  session_id uuid references ticketbarn_sessions(id) on delete cascade,
  email text not null,
  qty integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists ticketbarn_emails (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  subject text not null,
  html text not null,
  sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- version 2
alter table ticketbarn_organizers add column if not exists is_admin boolean not null default false;      -- Ticketbarn staff
alter table ticketbarn_organizers add column if not exists payout_mode text not null default 'weekly';  -- weekly (Ticketbarn remits) | direct (Stripe pays the organizer)
alter table ticketbarn_organizers add column if not exists payout_email text;                           -- where remittances / e-transfers go

alter table ticketbarn_events add column if not exists cover_blur text;                                 -- tiny base64 placeholder for cover_image
alter table ticketbarn_events add column if not exists questions jsonb not null default '[]';            -- [{id,label,type:text|select|checkbox,required,options[]}]
alter table ticketbarn_events add column if not exists waiver_text text not null default '';             -- buyer must tick to accept when not empty

alter table ticketbarn_ticket_types add column if not exists sales_start timestamptz;                    -- early-bird / scheduled sale window
alter table ticketbarn_ticket_types add column if not exists sales_end timestamptz;

alter table ticketbarn_orders add column if not exists channel text not null default 'online';           -- online | door | comp
alter table ticketbarn_orders add column if not exists source text;                                      -- tracking link code (?ref=)
alter table ticketbarn_orders add column if not exists answers jsonb not null default '{}';              -- {questionId: answer}
alter table ticketbarn_orders add column if not exists waiver_accepted boolean not null default false;
alter table ticketbarn_orders add column if not exists refund_reason text;

alter table ticketbarn_tickets add column if not exists holder_name text;                                -- set when a ticket is sent to a friend
alter table ticketbarn_tickets add column if not exists holder_email text;

alter table ticketbarn_waitlist add column if not exists name text not null default '';
alter table ticketbarn_waitlist add column if not exists notified_at timestamptz;

create table if not exists ticketbarn_media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  url text not null,
  blur text not null default '',
  width integer not null default 0,
  height integer not null default 0,
  alt text not null default '',
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists ticketbarn_media_event_idx on ticketbarn_media(event_id, sort);

create table if not exists ticketbarn_tracking_links (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  code text not null,                              -- used as /e/slug?ref=code
  label text not null default '',
  visits integer not null default 0,
  created_at timestamptz not null default now(),
  unique (event_id, code)
);

-- One row per organizer per settlement week, written when Ticketbarn marks the remittance as sent.
create table if not exists ticketbarn_payouts (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references ticketbarn_organizers(id) on delete cascade,
  period_start date not null,                      -- Monday
  period_end date not null,                        -- Sunday
  sales_cents integer not null default 0,          -- organizer's share of online sales paid in the period
  refunds_cents integer not null default 0,        -- organizer's share handed back on refunds in the period
  refund_costs_cents integer not null default 0,   -- card processing not returned by the processor on those refunds
  net_cents integer not null default 0,
  method text not null default '',
  reference text not null default '',
  note text not null default '',
  paid_at timestamptz not null default now(),
  unique (organizer_id, period_start)
);

create table if not exists ticketbarn_messages (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  session_id uuid references ticketbarn_sessions(id) on delete set null,
  subject text not null,
  body text not null,
  recipients integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists ticketbarn_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- version 3: Stripe Connect, weekly payouts by Stripe
-- Organizers are paid by Stripe Connect (Express accounts) on a weekly schedule. Ticketbarn never holds ticket money.
-- payout_mode 'weekly' (Ticketbarn remits by hand) stays as a staff-only fallback.
alter table ticketbarn_organizers alter column payout_mode set default 'direct';
alter table ticketbarn_organizers add column if not exists stripe_charges_enabled boolean not null default false;   -- Stripe lets them take card payments
alter table ticketbarn_organizers add column if not exists stripe_payouts_enabled boolean not null default false;   -- Stripe can pay out to their bank
alter table ticketbarn_organizers add column if not exists stripe_details_submitted boolean not null default false; -- onboarding form finished
alter table ticketbarn_organizers add column if not exists stripe_connected_at timestamptz;

-- Ticket buyers can make an account to see every ticket bought with their email.
-- Orders stay keyed by buyer_email; an account only shows them once the email is confirmed.
create table if not exists ticketbarn_buyers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  name text not null default '',
  email_verified_at timestamptz,
  verify_token text,
  created_at timestamptz not null default now()
);
create unique index if not exists ticketbarn_buyers_email_key on ticketbarn_buyers (lower(email));

-- ---------------------------------------------------------------- version 4: gate and box office staff
-- Organizers add team members who sign in at /staff. A gate member can only scan and check people in;
-- a box office member can also sell at the gate. Neither sees revenue, payouts, exports or settings.
create table if not exists ticketbarn_staff (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references ticketbarn_organizers(id) on delete cascade,
  name text not null,
  email text not null,
  password_hash text,                              -- null until the invite is accepted
  role text not null default 'gate',               -- gate | box_office
  can_comp boolean not null default false,         -- box office only: may hand out free tickets
  all_events boolean not null default true,
  event_ids uuid[] not null default '{}',          -- used when all_events is false
  active boolean not null default true,
  invite_token text,
  invite_expires_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists ticketbarn_staff_email_key on ticketbarn_staff (lower(email));
create index if not exists ticketbarn_staff_org_idx on ticketbarn_staff (organizer_id);

alter table ticketbarn_orders add column if not exists sold_by_staff_id uuid;        -- box office sales: who sold it
alter table ticketbarn_tickets add column if not exists checked_in_by text;          -- link | organizer | staff:<id> (last check-in)

-- Every scan, good or bad, with who did it. Offline scans keep the time the phone scanned them.
create table if not exists ticketbarn_scans (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references ticketbarn_events(id) on delete cascade,
  ticket_id uuid,
  code text not null,
  result text not null,                            -- ok | already | wrong_day | void | not_found
  forced boolean not null default false,           -- "admit anyway"
  staff_id uuid,
  via text not null default 'link',                -- link | staff | organizer | box_office
  offline boolean not null default false,
  scanned_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists ticketbarn_scans_event_idx on ticketbarn_scans (event_id, scanned_at desc);

-- Event photos are stored in the database so they work the same locally and on Vercel (no local disk there).
create table if not exists ticketbarn_media_files (
  path text primary key,                           -- e.g. <eventId>/abc123.jpg, served at /media/<path>
  content_type text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

-- Supabase exposes the public schema through its REST API. Row level security with no policies means the
-- anon and authenticated keys can read nothing here; the app connects as the tables' owner, which is exempt.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = current_schema() and tablename like 'ticketbarn\_%' loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- version 5: hidden events, set-password links
-- A hidden event works by direct link (tickets, door, box office) but never appears in listings, the
-- home page, organizer pages or the sitemap. Used for the demo organizer on the live site.
alter table ticketbarn_events add column if not exists hidden boolean not null default false;

-- One-time links that let someone choose the password for an organizer or buyer account.
create table if not exists ticketbarn_password_links (
  token text primary key,
  kind text not null check (kind in ('organizer', 'buyer')),
  account_id uuid not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table ticketbarn_password_links enable row level security;
