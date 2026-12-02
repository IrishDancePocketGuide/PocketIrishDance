-- Dress "look" for the avatar try-on (update 80).
-- Sellers pick a style and colours for their dress, so buyers can see it on their dancer's cartoon avatar.
-- Safe to run more than once. Run after market.sql.

alter table public.market_listings add column if not exists look jsonb
  check (look is null or (jsonb_typeof(look) = 'object' and pg_column_size(look) < 600));

-- Only these keys and plain short words are kept, so nothing else can be stored here.
create or replace function public.market_set_look(lid uuid, look jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare clean jsonb := '{}'::jsonb; k text;
begin
  perform public.require_profile();
  if not exists (select 1 from public.market_listings where id = lid and seller_id = auth.uid() and status not in ('hidden', 'removed')) then
    raise exception 'That listing isn''t yours';
  end if;
  foreach k in array array['style', 'main', 'accent', 'trim', 'pattern', 'sleeves', 'collar', 'bling'] loop
    if look ? k and (look->>k) ~ '^[a-z]{1,12}$' then clean := clean || jsonb_build_object(k, look->>k); end if;
  end loop;
  update public.market_listings set look = case when clean = '{}'::jsonb then null else clean end where id = lid;
end;
$$;

revoke all on function public.market_set_look(uuid, jsonb) from public, anon;
grant execute on function public.market_set_look(uuid, jsonb) to authenticated;
