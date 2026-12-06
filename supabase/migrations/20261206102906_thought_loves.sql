-- Matches the applied remote migration version.
begin;

-- Only published articles in this registry may receive votes.
create table public.love_articles (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
insert into public.love_articles (slug) values
  ('my-journey-with-cse-hit-the-grounds'),
  ('behind-the-scenes-of-data-crunch-2025-turning-data-into-a-story'),
  ('battlebots-behind-the-scenes-of-robogames-2024-25');

create table public.thought_loves (
  article_slug text not null references public.love_articles(slug) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_slug, user_id)
);
create index thought_loves_user_id_idx on public.thought_loves(user_id);

create table public.thought_love_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_changed_at timestamptz,
  window_started_at timestamptz not null default now(),
  changes integer not null default 0
);

-- No direct browser access, including to voter identities or limiter state.
-- The narrowly scoped RPCs below are the only public interface.
alter table public.love_articles enable row level security;
alter table public.thought_loves enable row level security;
alter table public.thought_love_limits enable row level security;
revoke all on public.love_articles, public.thought_loves, public.thought_love_limits from anon, authenticated;

create function public.get_thought_loves(p_slugs text[])
returns table (slug text, love_count bigint, loved boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if coalesce(cardinality(p_slugs), 0) > 100 then
    raise exception 'Too many articles' using errcode = '22023';
  end if;
  return query
    select a.slug, count(l.user_id),
      coalesce(bool_or(l.user_id = (select auth.uid())), false)
    from public.love_articles a
    left join public.thought_loves l on l.article_slug = a.slug
    where a.slug = any(p_slugs)
    group by a.slug;
end;
$$;

create function public.set_thought_love(p_slug text, p_loved boolean)
returns table (slug text, love_count bigint, loved boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  visitor uuid := (select auth.uid());
  limiter public.thought_love_limits%rowtype;
  already_loved boolean;
  current_time_at timestamptz := clock_timestamp();
begin
  if visitor is null then
    raise exception 'Sign in anonymously before voting' using errcode = '42501';
  end if;
  if p_loved is null or not exists (select 1 from public.love_articles a where a.slug = p_slug) then
    raise exception 'Unknown article or invalid vote' using errcode = '22023';
  end if;

  insert into public.thought_love_limits(user_id) values (visitor) on conflict do nothing;
  -- Serializes requests per visitor, even across tabs and different articles.
  select * into limiter from public.thought_love_limits where user_id = visitor for update;
  select exists (
    select 1 from public.thought_loves l where l.article_slug = p_slug and l.user_id = visitor
  ) into already_loved;

  -- Setting the same state twice is safe, including retries after a lost response.
  if already_loved is distinct from p_loved then
    if limiter.last_changed_at > current_time_at - interval '2 seconds'
      or (limiter.window_started_at > current_time_at - interval '1 minute' and limiter.changes >= 20) then
      raise exception 'Please wait before voting again' using errcode = 'P0001';
    end if;

    update public.thought_love_limits
    set last_changed_at = current_time_at,
      changes = case when window_started_at <= current_time_at - interval '1 minute' then 1 else changes + 1 end,
      window_started_at = case when window_started_at <= current_time_at - interval '1 minute' then current_time_at else window_started_at end
    where user_id = visitor;

    if p_loved then
      insert into public.thought_loves(article_slug, user_id) values (p_slug, visitor);
    else
      delete from public.thought_loves where article_slug = p_slug and user_id = visitor;
    end if;
  end if;

  return query select * from public.get_thought_loves(array[p_slug]);
end;
$$;

revoke all on function public.get_thought_loves(text[]) from public, anon, authenticated;
revoke all on function public.set_thought_love(text, boolean) from public, anon, authenticated;
grant execute on function public.get_thought_loves(text[]) to anon, authenticated;
grant execute on function public.set_thought_love(text, boolean) to authenticated;

commit;
