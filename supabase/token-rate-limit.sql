-- Maatklaar: rate limit op statistiek-tokenpogingen (lek-verharding 30-12-2026).
-- Plak in Supabase → SQL Editor → Run. Idempotent: mag vaker worden uitgevoerd.
-- Vereist dat analytics.sql, reviews.sql en beveiliging.sql al zijn uitgevoerd
-- (private.rate en private.client_sleutel() bestaan al).
--
-- Wat dit doet: na 20 foute tokenpogingen per uur vanaf hetzelfde IP (gehasht
-- opgeslagen, geen ruw IP) geeft elke tokenfunctie een uur lang "geen toegang",
-- ook met het juiste token vanaf dat IP. Raden naar het token wordt daarmee
-- praktisch onmogelijk. De dagelijkse cijfers van Maatje gebruiken het juiste
-- token en tellen niet mee.
-- Terugdraaien: analytics.sql en reviews.sql opnieuw draaien herstelt de oude
-- functies zonder limiet.

-- Centrale tokencontrole met limiet op foute pogingen.
create or replace function private.stats_token_ok(p_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare k text := private.client_sleutel();
begin
  if (select count(*) from private.rate
      where bucket = 'stats_fout' and sleutel = k and ts > now() - interval '1 hour') >= 20 then
    return false;
  end if;
  if p_token is not null and exists (select 1 from private.settings where key = 'stats_token' and value = p_token) then
    return true;
  end if;
  insert into private.rate (bucket, sleutel) values ('stats_fout', k);
  return false;
end $$;
revoke all on function private.stats_token_ok(text) from public, anon, authenticated;

-- weekly_stats: zelfde inhoud als analytics.sql, alleen de tokencontrole via de limiet.
create or replace function public.weekly_stats(p_token text, p_since timestamptz default now() - interval '7 days', p_until timestamptz default now(), p_site text default 'main')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if not private.stats_token_ok(p_token) then
    raise exception 'geen toegang' using errcode = '42501';
  end if;
  with e as (select * from public.events where created_at >= p_since and created_at < p_until and site = p_site)
  select jsonb_build_object(
    'van', p_since, 'tot', p_until, 'site', p_site,
    'totaal', (select count(*) from e),
    'per_event', coalesce((select jsonb_object_agg(name, n) from (select name, count(*) n from e group by name) x), '{}'::jsonb),
    'dagsessies', (select count(distinct (session, (created_at at time zone 'Europe/Amsterdam')::date)) from e where session is not null),
    'mobiel', (select count(distinct session) from e where device = 'mobile'),
    'desktop', (select count(distinct session) from e where device = 'desktop'),
    'inapp', (select count(distinct session) from e where inapp),
    'top_paden', coalesce((select jsonb_agg(jsonb_build_object('pad', path, 'n', n)) from (select path, count(*) n from e where name = 'page_view' group by path order by n desc limit 10) x), '[]'::jsonb),
    'top_bronnen', coalesce((select jsonb_agg(jsonb_build_object('bron', referrer_host, 'n', n)) from (select referrer_host, count(*) n from e where referrer_host is not null group by referrer_host order by n desc limit 5) x), '[]'::jsonb),
    'funnel', coalesce((select jsonb_object_agg(name, n) from (select name, count(distinct (session, (created_at at time zone 'Europe/Amsterdam')::date)) n from e
       where session is not null and name in ('page_view','project_created','opmeten_gestart','maat_ingevuld','offerte_bekeken','offerte_shared','snelstart_gestart','snelstart_offerte_klaar','whatsapp_klik','bel_klik') group by name) x), '{}'::jsonb),
    'onbeantwoord', coalesce((select jsonb_agg(jsonb_build_object('vraag', d, 'n', n)) from (select lower(detail) d, count(*) n from e where name = 'chat_question_unanswered' and detail is not null group by lower(detail) order by n desc limit 10) x), '[]'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.weekly_stats(text, timestamptz, timestamptz, text) from public;
grant execute on function public.weekly_stats(text, timestamptz, timestamptz, text) to anon, authenticated;

-- pending_reviews en approve_review: zelfde inhoud als reviews.sql, tokencontrole via de limiet.
create or replace function public.pending_reviews(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not private.stats_token_ok(p_token) then
    raise exception 'geen toegang' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at) from public.reviews r where not r.approved), '[]'::jsonb);
end $$;
revoke all on function public.pending_reviews(text) from public;
grant execute on function public.pending_reviews(text) to anon, authenticated;

create or replace function public.approve_review(p_token text, p_id bigint, p_ok boolean default true)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not private.stats_token_ok(p_token) then
    raise exception 'geen toegang' using errcode = '42501';
  end if;
  update public.reviews set approved = p_ok where id = p_id;
  return found;
end $$;
revoke all on function public.approve_review(text, bigint, boolean) from public;
grant execute on function public.approve_review(text, bigint, boolean) to anon, authenticated;
