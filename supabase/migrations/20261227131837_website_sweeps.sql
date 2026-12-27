-- Website sweeps: a scan of a company's website for green claims, with a dated copy of each page read.
create table public.website_sweeps (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  start_url text not null check (start_url ~ '^https?://'),
  mode text not null check (mode in ('quick', 'deep')),
  status text not null default 'queued' check (status in ('queued', 'crawling', 'done', 'failed')),
  requested_by text,
  max_pages int not null default 50 check (max_pages between 1 and 200),
  pages_read int not null default 0,
  claims_found int not null default 0,
  note text,
  error text,
  started_at timestamptz,
  finished_at timestamptz
);
comment on table public.website_sweeps is 'ProofPoint website sweeps. quick = Claude web search from the app; deep = n8n crawl of the site.';

create table public.sweep_pages (
  id bigint generated always as identity primary key,
  sweep_id bigint not null references public.website_sweeps(id) on delete cascade,
  url text not null,
  title text,
  fetched_at timestamptz not null default now(),
  http_status int,
  content_text text,          -- deep: the page text as read; quick: the excerpt found by search
  content_sha256 text,
  copy_kind text not null default 'full_text' check (copy_kind in ('full_text', 'search_excerpt'))
);
create index on public.sweep_pages (sweep_id);

create table public.sweep_claims (
  id bigint generated always as identity primary key,
  sweep_id bigint not null references public.website_sweeps(id) on delete cascade,
  page_id bigint references public.sweep_pages(id) on delete set null,
  page_url text not null,
  page_title text,
  claim_text text not null,
  claimed_mwh numeric,
  reporting_year int,
  site text,
  claimant text,
  risk_flags text[] not null default '{}',
  verbatim boolean,
  check_id bigint references public.claim_checks(id) on delete set null,
  found_at timestamptz not null default now()
);
create index on public.sweep_claims (sweep_id);

alter table public.website_sweeps enable row level security;
alter table public.sweep_pages enable row level security;
alter table public.sweep_claims enable row level security;
grant select, insert, update, delete on public.website_sweeps, public.sweep_pages, public.sweep_claims to service_role;
grant usage, select on all sequences in schema public to service_role;;
