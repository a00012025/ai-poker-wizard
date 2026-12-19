-- Preserve the two existing sources, article IDs, grants and RLS during rollout.
alter table public.strategy_articles
    drop constraint strategy_articles_source_check,
    drop constraint strategy_articles_check1,
    drop constraint strategy_articles_format_basis_check,
    drop constraint strategy_articles_check,
    add column study_tags text[] not null default '{}',
    add column classifier text,
    add column published_at date,
    add column link_only boolean not null default false,
    add constraint strategy_source_url check (case source
        when 'upswing' then url ~ '^https://upswingpoker\.com/[-_a-zA-Z0-9]+/$'
        when 'gtowizard' then url ~ '^https://blog\.gtowizard\.com/[-_a-zA-Z0-9]+/$'
        when 'pokercoaching' then url ~ '^https://pokercoaching\.com/blog/([-_a-zA-Z0-9]|%[Ee]2%99%[Aa][0356])+/$'
        when 'redchip' then url ~ '^https://redchippoker\.com/[-_a-zA-Z0-9]+/$'
        when 'bbz' then url ~ '^https://bbzpoker\.com/[-_a-zA-Z0-9]+/$'
        when 'crushlivepoker' then url ~ '^https://crushlivepoker\.com/articles/[-_a-zA-Z0-9]+$'
        when 'blackrain79' then url ~ '^https://www\.blackrain79\.com/[0-9]{4}/[0-9]{2}/[-_a-zA-Z0-9]+\.html$'
        when 'pokercode' then url ~ '^https://www\.pokercode\.com/blog/[-_a-zA-Z0-9]+$'
        when 'pokerstars' then url ~ '^https://www\.pokerstars\.com/poker/learn/strategies/[-_a-zA-Z0-9]+/$'
        when 'hand2note' then url ~ '^https://hand2note\.com/Blog/(Features|Databases|Guides)/[-_a-zA-Z0-9]+$'
        else false end),
    add constraint strategy_format_basis check (format_basis in ('tags','title','body','unknown','model')),
    add constraint strategy_excerpt_policy check (
        (embedding is null and title='' and excerpt='') or
        (embedding is not null and title<>'' and (link_only = (excerpt='')) and
            (source not in ('pokercoaching','pokercode','pokerstars') or link_only))),
    drop column document;

alter table public.strategy_articles add column document tsvector generated always as
    (public.strategy_document(title, tags || derived_tags || study_tags, excerpt)) stored;

-- Defaults keep existing clients working and avoid ambiguous PostgREST overloads.
drop function public.search_strategy_articles(text, integer, text, real[]);
create function public.search_strategy_articles(
    p_query text, p_limit integer default 5, p_game_format text default null,
    p_embedding real[] default null, p_tags text[] default null, p_source text default null
) returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
    tags_only boolean := btrim(p_query) = '';
    q tsquery;
    hits jsonb;
begin
    if p_query is null or length(p_query) > 160 or (tags_only and p_tags is null)
        or p_limit is null or p_limit not between 1 and 8
        or p_game_format not in ('cash','mtt') or cardinality(p_embedding) <> 512
        or cardinality(p_tags) not between 1 and 6
        or exists (select 1 from unnest(p_tags) t where t is null or t !~ '^[a-z0-9-]{1,40}$')
        or p_source !~ '^[a-z0-9]{1,32}$' then
        return jsonb_build_object('status','invalid_input');
    end if;
    if not tags_only then
        q := plainto_tsquery('english', public.strategy_terms(p_query));
    end if;
    with scored as materialized (
        select id, published_at, cardinality(formats) as format_count,
            document @@ q as matched, ts_rank(document,q,32) as lexical,
            case when not tags_only and p_embedding is not null
                then 1 - (embedding operator(extensions.<=>) p_embedding::extensions.vector)
            end as similarity
        from public.strategy_articles
        where embedding is not null and (p_game_format is null or p_game_format = any(formats))
            and (p_tags is null or study_tags @> p_tags)
            and (p_source is null or source = p_source)
    ), top_hits as (
        select id, published_at,
            case when tags_only then 'tags'
                 when matched and similarity >= 0.25 then 'hybrid'
                 when matched then 'keyword' else 'semantic' end as match_type,
            coalesce(similarity,0) + case when p_game_format is not null and format_count=1 then 0.06 else 0 end
                + case when matched then 0.10 + 0.35 * lexical else 0 end as score
        from scored
        where tags_only or matched or similarity >= 0.25
        order by score desc, published_at desc nulls last, id limit p_limit
    )
    select jsonb_agg(jsonb_build_object(
        'article_id', a.id, 'title', a.title, 'author', a.author, 'source', a.source,
        'title_basis', case when a.source in ('pokercode','pokerstars') then 'url' else 'publisher' end,
        'url', a.url, 'indexed_at', a.indexed_at, 'excerpt', a.excerpt, 'link_only', a.link_only,
        'tags', a.tags, 'derived_tags', a.derived_tags, 'formats', a.formats,
        'study_tags', a.study_tags, 'classifier', a.classifier, 'published_at', a.published_at,
        'format_basis', a.format_basis, 'match_type', h.match_type
    ) order by h.score desc, h.published_at desc nulls last, a.id)
    into hits from top_hits h join public.strategy_articles a using (id);
    return jsonb_build_object(
        'status', case when hits is not null then 'ok'
            when exists(select from public.strategy_articles where embedding is not null)
                then 'no_results' else 'empty_index' end,
        'semantic_available', not tags_only and p_embedding is not null,
        'results', coalesce(hits, '[]'::jsonb));
end
$$;
revoke execute on function public.search_strategy_articles(text,integer,text,real[],text[],text)
    from public, anon, authenticated;
grant execute on function public.search_strategy_articles(text,integer,text,real[],text[],text)
    to service_role;
