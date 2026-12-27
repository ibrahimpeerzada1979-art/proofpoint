-- Reviewer notes and comments added after a check, shown in the review queue and on the reports.
alter table public.claim_checks add column if not exists review_notes text;
alter table public.claim_checks add column if not exists notes_by text;
alter table public.claim_checks add column if not exists notes_at timestamptz;
