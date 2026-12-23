alter table public.claim_checks add column if not exists ai_sources jsonb not null default '[]'::jsonb;
comment on column public.claim_checks.ai_sources is 'Passages from evidence_chunks the AI explanation cites: id, doc_id, title, section, source_file, quote (verified word for word against the passage)';
