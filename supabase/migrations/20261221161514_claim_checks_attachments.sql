alter table public.claim_checks add column if not exists claim_attachments jsonb not null default '[]'::jsonb;
comment on column public.claim_checks.claim_attachments is 'Files the claim was read from (asset_id in the ProofPoint artifact, name, type, size), kept for audit';
