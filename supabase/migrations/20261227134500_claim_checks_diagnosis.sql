-- Why a check scored what it did, in plain words (one entry per kind of problem), shown on the result.
alter table public.claim_checks add column if not exists diagnosis jsonb not null default '[]'::jsonb;
