-- Owner-only MCP search. HTML and article bodies never enter the database.
create schema if not exists extensions;
create extension if not exists vector with schema extensions;
grant usage on schema extensions to service_role;

create function public.strategy_terms(input text) returns text
language sql immutable strict parallel safe set search_path = '' as $$
    select regexp_replace(
        regexp_replace(lower(input), '\mcheck[ -]?rais(e[sd]?|ing)\M', 'checkraise', 'g'),
        '\m([3456]|c|pre|node)[ -]?(bet|flop|lock)(s|ting|ted|ing|ed)?\M', '\1\2', 'g')
$$;

create function public.strategy_document(title text, labels text[], excerpt text) returns tsvector
language sql immutable strict parallel safe set search_path = '' as $$
    select setweight(to_tsvector('english',public.strategy_terms(title)), 'A') ||
        setweight(to_tsvector('english',public.strategy_terms(array_to_string(labels,' '))), 'B') ||
        to_tsvector('english',public.strategy_terms(excerpt))
$$;

create table public.strategy_articles (
    id integer generated always as identity primary key,
    source text not null check (source in ('upswing', 'gtowizard')),
    url text unique not null,
    title text not null,
    author text not null,
    excerpt text not null check (length(excerpt) <= 420),
    tags text[] not null,
    derived_tags text[] not null,
    formats text[] not null check (formats <@ array['cash','mtt']),
    format_basis text not null check (format_basis in ('tags','title','body','unknown')),
    revision text,
    indexed_at timestamptz not null default now(),
    -- Exclusions keep only URL and revision for incremental discovery.
    embedding extensions.vector(512),
    document tsvector generated always as
        (public.strategy_document(title, tags || derived_tags, excerpt)) stored,
    check ((embedding is null and title='' and excerpt='') or
           (embedding is not null and title<>'' and excerpt<>'')),
    check ((source = 'upswing' and url ~ '^https://upswingpoker\.com/')
        or (source = 'gtowizard' and url ~ '^https://blog\.gtowizard\.com/'))
);
alter table public.strategy_articles enable row level security;
revoke all on public.strategy_articles from public, anon, authenticated;
grant select on public.strategy_articles to service_role;

-- Exact cosine scan over the small, format-filtered index, with a lexical bonus.
create function public.search_strategy_articles(
    p_query text, p_limit integer default 5, p_game_format text default null, p_embedding real[] default null
) returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
    q tsquery;
    hits jsonb;
begin
    if p_query is null or length(btrim(p_query)) not between 1 and 160
        or p_limit is null or p_limit not between 1 and 8
        or p_game_format not in ('cash','mtt') or cardinality(p_embedding) <> 512 then
        return jsonb_build_object('status','invalid_input');
    end if;
    q := plainto_tsquery('english', public.strategy_terms(p_query));
    with scored as materialized (
        select id, cardinality(formats) as format_count, document @@ q as matched, ts_rank(document,q,32) as lexical,
            1 - (embedding operator(extensions.<=>) p_embedding::extensions.vector) as similarity
        from public.strategy_articles
        where embedding is not null and (p_game_format is null or p_game_format = any(formats))
    ), top_hits as (
        select id,
            case when matched and similarity >= 0.25 then 'hybrid'
                 when matched then 'keyword' else 'semantic' end as match_type,
            coalesce(similarity,0) + case when p_game_format is not null and format_count=1 then 0.06 else 0 end
                + case when matched then 0.10 + 0.35 * lexical else 0 end as score
        from scored
        where matched or similarity >= 0.25
        order by score desc, id limit p_limit
    )
    select jsonb_agg(jsonb_build_object(
        'article_id', a.id, 'title', a.title, 'author', a.author, 'source', a.source,
        'url', a.url, 'indexed_at', a.indexed_at, 'excerpt', a.excerpt,
        'tags', a.tags, 'derived_tags', a.derived_tags, 'formats', a.formats,
        'format_basis', a.format_basis, 'match_type', h.match_type
    ) order by h.score desc, a.id)
    into hits from top_hits h join public.strategy_articles a using (id);
    return jsonb_build_object(
        'status', case when hits is not null then 'ok'
            when exists(select from public.strategy_articles where embedding is not null)
                then 'no_results' else 'empty_index' end,
        'semantic_available', p_embedding is not null, 'results', coalesce(hits, '[]'::jsonb));
end
$$;

revoke execute on function public.strategy_terms(text), public.strategy_document(text,text[],text),
    public.search_strategy_articles(text,integer,text,real[]) from public, anon, authenticated;
grant execute on function public.strategy_terms(text), public.strategy_document(text,text[],text),
    public.search_strategy_articles(text,integer,text,real[]) to service_role;
