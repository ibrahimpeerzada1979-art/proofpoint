-- Lets the n8n workflows (Supabase service-role credential) run the evidence search.
grant execute on function public.search_evidence(text, text[], int) to service_role;
grant select on public.evidence_documents, public.evidence_chunks to service_role;
