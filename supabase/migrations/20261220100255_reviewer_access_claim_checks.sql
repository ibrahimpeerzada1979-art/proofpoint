-- Allow-list of reviewer emails
create table public.reviewers (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);
alter table public.reviewers enable row level security;
revoke all on public.reviewers from anon, authenticated;
grant select on public.reviewers to authenticated;
create policy "Reviewers can see their own entry" on public.reviewers
  for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

-- claim_checks: read for allow-listed reviewers; update review columns only
revoke all on public.claim_checks from anon, authenticated;
grant select on public.claim_checks to authenticated;
grant update (review_status, reviewer, reviewed_at) on public.claim_checks to authenticated;

create policy "Reviewers can read claim checks" on public.claim_checks
  for select to authenticated
  using (exists (select 1 from public.reviewers r where r.email = lower(auth.jwt() ->> 'email')));

create policy "Reviewers can record a decision" on public.claim_checks
  for update to authenticated
  using (exists (select 1 from public.reviewers r where r.email = lower(auth.jwt() ->> 'email')))
  with check (
    review_status in ('approved','rejected')
    and lower(reviewer) = lower(auth.jwt() ->> 'email')
    and reviewed_at is not null
  );
