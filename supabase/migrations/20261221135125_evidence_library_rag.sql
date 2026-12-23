create table public.evidence_documents (
  doc_id text primary key,
  title text not null,
  doc_type text not null check (doc_type in ('certificate','assurance','audit','regulator','other')),
  source_file text not null,
  issuer text,
  linked_refs text[] not null default '{}',
  created_at timestamptz not null default now()
);
create table public.evidence_chunks (
  id bigint generated always as identity primary key,
  doc_id text not null references public.evidence_documents(doc_id) on delete cascade,
  page int not null default 1,
  section text not null,
  content text not null,
  tsv tsvector generated always as (to_tsvector('english', section || ' ' || content)) stored
);
create index evidence_chunks_tsv_idx on public.evidence_chunks using gin (tsv);
create index evidence_documents_refs_idx on public.evidence_documents using gin (linked_refs);
alter table public.evidence_documents enable row level security;
alter table public.evidence_chunks enable row level security;
revoke all on public.evidence_documents, public.evidence_chunks from anon, authenticated;
comment on table public.evidence_chunks is 'ProofPoint RAG: searchable passages from evidence PDFs (fictional demo documents)';

-- Retrieval: full-text relevance, boosted when a document is linked to a reference in the question (PO, vendor ref, certificate ID)
create or replace function public.search_evidence(q text, refs text[] default '{}', k int default 5)
returns table (doc_id text, title text, doc_type text, source_file text, page int, section text, content text, snippet text, score real)
language sql stable security invoker set search_path = public as $$
  with query as (select websearch_to_tsquery('english', coalesce(q, '')) as tq,
                        to_tsquery('english', array_to_string(array(select quote_literal(w) from regexp_split_to_table(lower(coalesce(q,'')), '[^a-z0-9]+') w where length(w) > 2), ' | ')) as anyq)
  select c.doc_id, d.title, d.doc_type, d.source_file, c.page, c.section, c.content,
         ts_headline('english', c.content, query.anyq, 'MaxWords=30, MinWords=12, StartSel=«, StopSel=»') as snippet,
         (ts_rank_cd(c.tsv, query.anyq) + 2 * ts_rank_cd(c.tsv, query.tq)
          + case when d.linked_refs && refs then 0.6 else 0 end
          + case when exists (select 1 from unnest(refs) r where c.content ilike '%' || r || '%') then 0.8 else 0 end)::real as score
  from public.evidence_chunks c join public.evidence_documents d using (doc_id), query
  where c.tsv @@ query.anyq or d.linked_refs && refs
  order by score desc
  limit greatest(1, least(k, 10));
$$;
revoke all on function public.search_evidence(text, text[], int) from public, anon, authenticated;
