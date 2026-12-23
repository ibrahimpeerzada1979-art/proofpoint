alter table public.claim_checks
  add column if not exists email_to text[] not null default '{}',
  add column if not exists reviewer_email text,
  add column if not exists email_status text not null default 'not_requested'
    check (email_status in ('not_requested','waiting_for_approval','queued','sending','sent','failed')),
  add column if not exists email_sent_to text[] not null default '{}',
  add column if not exists emailed_at timestamptz,
  add column if not exists email_error text;
create index if not exists claim_checks_email_queue_idx on public.claim_checks (email_status) where email_status = 'queued';
comment on column public.claim_checks.email_status is 'Report email: waiting_for_approval -> queued (on human approval) -> sending -> sent/failed. Picked up by the n8n "ProofPoint: email approved reports" workflow.';
