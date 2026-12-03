-- Maatklaar: duurzame limiet voor de Edge Function hulp-melding (per IP en in totaal). Idempotent.
-- Plak in Supabase → SQL Editor → Run. Vereist beveiliging.sql (private.rate + private.settings).
-- De functie is ALLEEN aanroepbaar met de service-role (dus alleen door de Edge Function, nooit vanuit de browser).
-- Limiet: per IP max 1 per minuut en 5 per uur; in totaal max 15 per uur.
-- Retourneert true = toegestaan (en geteld), false = te vaak.

create or replace function public.hulp_limiet(p_ip text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  k := 'hulp:' || encode(extensions.digest(coalesce(nullif(left(trim(p_ip), 64), ''), 'onbekend') || (select value from private.settings where key = 'rate_salt'), 'sha256'), 'hex');
  if (select count(*) from private.rate where bucket = 'hulp' and sleutel = k and ts > now() - interval '1 minute') >= 1 then return false; end if;
  if (select count(*) from private.rate where bucket = 'hulp' and sleutel = k and ts > now() - interval '1 hour') >= 5 then return false; end if;
  if (select count(*) from private.rate where bucket = 'hulp' and ts > now() - interval '1 hour') >= 15 then return false; end if;
  insert into private.rate (bucket, sleutel) values ('hulp', k);
  return true;
end $$;
revoke all on function public.hulp_limiet(text) from public, anon, authenticated;
grant execute on function public.hulp_limiet(text) to service_role;
