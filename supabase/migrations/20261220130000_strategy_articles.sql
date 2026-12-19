-- Private, shared by the two owner-only MCP transports. No browser grants.
create table public.strategy_articles (
    id integer generated always as identity primary key,
    source text not null check (source in ('upswing', 'gtowizard')),
    url text unique not null,
    title text not null,
    author text not null,
    revision text,
    indexed_at timestamptz not null default now(),
    excluded boolean not null,
    check ((source = 'upswing' and url ~ '^https://(www\.)?upswingpoker\.com/')
        or (source = 'gtowizard' and url ~ '^https://blog\.gtowizard\.com/'))
);

create table public.strategy_sections (
    article_id integer references public.strategy_articles on delete cascade,
    section integer check (section >= 0),
    body text not null check (length(body) between 1 and 2400),
    document tsvector not null,
    primary key (article_id, section)
);
create index strategy_search on public.strategy_sections using gin(document);
alter table public.strategy_articles enable row level security;
alter table public.strategy_sections enable row level security;
revoke all on public.strategy_articles, public.strategy_sections from public, anon, authenticated;
grant select on public.strategy_articles, public.strategy_sections to service_role;

-- Tokenize common spelling variants the same way in queries and documents.
create function public.strategy_terms(input text) returns text
language sql immutable strict parallel safe set search_path = '' as $$
    select regexp_replace(
        regexp_replace(lower(input), '\mcheck[ -]?rais(e[sd]?|ing)\M', 'checkraise', 'g'),
        '\m([3456]|c|pre|node)[ -]?(bet|flop|lock)(s|ting|ted|ing|ed)?\M', '\1\2', 'g')

$$;

create function public.search_strategy_articles(p_query text, p_limit integer default 5)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
    q tsquery;
    hits jsonb;
begin
    if p_query is null or length(p_query) not between 1 and 160
        or p_limit is null or p_limit not between 1 and 8 then
        return jsonb_build_object('status','invalid_input');
    end if;
    q := plainto_tsquery('english', public.strategy_terms(p_query));
    if numnode(q) = 0 then
        return jsonb_build_object('status','invalid_input');
    end if;
    with best as (
        select distinct on (article_id) article_id, section, ts_rank_cd(document, q, 32) score
        from public.strategy_sections
        where document @@ q
        order by article_id, score desc, section
    ), top_hits as (
        select * from best order by score desc, article_id limit p_limit
    )
    select jsonb_agg(jsonb_build_object(
        'article_id', h.article_id, 'section', h.section, 'title', a.title, 'author', a.author,
        'source', a.source, 'url', a.url, 'indexed_at', a.indexed_at,
        'excerpt', left(ts_headline('english', s.body, q,
            'MaxWords=40, MinWords=15, StartSel="", StopSel=""'), 360)
    ) order by h.score desc, h.article_id)
    into hits
    from top_hits h join public.strategy_articles a on a.id = h.article_id
    join public.strategy_sections s using (article_id, section);
    return jsonb_build_object(
        'status', case when hits is not null then 'ok'
                       when exists(select from public.strategy_sections) then 'no_results'
                       else 'empty_index' end,
        'results', coalesce(hits, '[]'::jsonb));
end
$$;

create function public.read_strategy_article(p_article_id integer, p_section integer default 0)
returns jsonb language sql stable security invoker set search_path = '' as $$
    select case when p_article_id is null or p_article_id <= 0 or p_section is null or p_section < 0
        then jsonb_build_object('status','invalid_input')
        else coalesce((
            select jsonb_build_object('status','ok','article_id',a.id,'source',a.source,
                'url',a.url,'title',a.title,'author',a.author,'indexed_at',a.indexed_at,
                'section',s.section,'text',s.body,'next_section',n.section)
            from public.strategy_articles a
            join public.strategy_sections s on s.article_id = a.id
            left join public.strategy_sections n on n.article_id = a.id and n.section = s.section+1
            where a.id = p_article_id and s.section = p_section
        ), jsonb_build_object('status','not_found')) end
$$;

revoke execute on function public.strategy_terms(text), public.search_strategy_articles(text, integer),
    public.read_strategy_article(integer, integer) from public, anon, authenticated;
grant execute on function public.strategy_terms(text), public.search_strategy_articles(text, integer),
    public.read_strategy_article(integer, integer) to service_role;
