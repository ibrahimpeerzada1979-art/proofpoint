create table public.claim_checks (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  claim_text text not null,
  claimant text not null,
  site text not null,
  reporting_year int not null,
  claimed_mwh numeric(12,3) not null check (claimed_mwh > 0),
  verified_mwh numeric(12,3) not null check (verified_mwh >= 0),
  score_pct numeric(5,1) not null,
  verdict text not null check (verdict in ('Supported','Partly supported','Not supported')),
  test_results jsonb not null,
  line_results jsonb not null,
  governance_flags jsonb,
  ai_summary text,
  ai_recommended_wording text,
  ai_model text,
  review_status text not null default 'pending_human_review' check (review_status in ('pending_human_review','approved','rejected')),
  reviewer text,
  reviewed_at timestamptz
);
alter table public.claim_checks enable row level security;
comment on table public.claim_checks is 'ProofPoint: one row per claim check run by n8n; AI text stays pending until a human reviews it';
