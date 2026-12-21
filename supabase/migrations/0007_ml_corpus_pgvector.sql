-- ============================================================================
-- Lezgica — Migration 0007: pgvector ML Corpus Retrieval Index
-- Moves the 56-dim Int8/Float32 dual-encoder corpus index out of the
-- Cloudflare Worker bundle into Supabase Postgres (`pgvector` HNSW).
-- ============================================================================

create extension if not exists vector with schema extensions;

create table if not exists public.ml_corpus_entries (
  id integer primary key,
  ru text not null,
  lez text not null,
  transcription_ru text,
  source_kind text not null default 'corpus',
  ru_emb extensions.vector(56) not null,
  lez_emb extensions.vector(56) not null,
  updated_at timestamptz not null default now()
);

create index if not exists ml_corpus_entries_ru_emb_hnsw_idx
  on public.ml_corpus_entries
  using hnsw (ru_emb extensions.vector_cosine_ops);

create index if not exists ml_corpus_entries_lez_emb_hnsw_idx
  on public.ml_corpus_entries
  using hnsw (lez_emb extensions.vector_cosine_ops);

alter table public.ml_corpus_entries enable row level security;

drop policy if exists "Public read access for ml_corpus_entries" on public.ml_corpus_entries;
create policy "Public read access for ml_corpus_entries"
  on public.ml_corpus_entries
  for select
  to anon, authenticated
  using (true);

grant select on table public.ml_corpus_entries to anon, authenticated;
grant all on table public.ml_corpus_entries to service_role;

create or replace function public.match_ml_corpus(
  query_emb extensions.vector(56),
  direction text default 'ru_to_lez',
  match_count integer default 12
)
returns table (
  id integer,
  ru text,
  lez text,
  transcription_ru text,
  source_kind text,
  cross_sim double precision,
  self_sim double precision,
  combined double precision
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with tgt_candidates as (
    select e.id
    from public.ml_corpus_entries e
    order by
      case when direction = 'ru_to_lez' then e.lez_emb <=> query_emb else e.ru_emb <=> query_emb end asc
    limit 40
  ),
  src_candidates as (
    select e.id
    from public.ml_corpus_entries e
    order by
      case when direction = 'ru_to_lez' then e.ru_emb <=> query_emb else e.lez_emb <=> query_emb end asc
    limit 40
  ),
  merged_ids as (
    select id from tgt_candidates
    union
    select id from src_candidates
  ),
  scored as (
    select
      e.id,
      e.ru,
      e.lez,
      e.transcription_ru,
      e.source_kind,
      1.0 - (case when direction = 'ru_to_lez' then e.lez_emb <=> query_emb else e.ru_emb <=> query_emb end) as cross_sim,
      1.0 - (case when direction = 'ru_to_lez' then e.ru_emb <=> query_emb else e.lez_emb <=> query_emb end) as self_sim
    from public.ml_corpus_entries e
    join merged_ids m on m.id = e.id
  )
  select
    s.id,
    s.ru,
    s.lez,
    s.transcription_ru,
    s.source_kind,
    s.cross_sim,
    s.self_sim,
    (0.62 * s.cross_sim + 0.38 * s.self_sim) as combined
  from scored s
  order by combined desc
  limit greatest(1, least(coalesce(match_count, 12), 50));
$$;

grant execute on function public.match_ml_corpus(extensions.vector(56), text, integer) to anon, authenticated, service_role;
