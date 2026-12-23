alter table public.reviewers drop constraint reviewers_pkey;
alter table public.reviewers add column id bigint generated always as identity primary key;
alter table public.reviewers alter column email drop not null;
alter table public.reviewers add constraint reviewers_email_key unique (email);
alter table public.reviewers add column claude_user_id text unique;
alter table public.reviewers add column display_name text;
alter table public.reviewers add constraint reviewers_identity_chk check (email is not null or claude_user_id is not null);
comment on column public.reviewers.claude_user_id is 'Opaque claude.ai viewer id (user.id() in the ProofPoint app); used when the platform withholds email';
