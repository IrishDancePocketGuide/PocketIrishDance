-- Pocket Irish Dance: the dress marketplace.
--
-- Run this AFTER schema.sql, schools.sql and teacher-emails.sql.
-- Paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- It only ADDS new tables, functions and a photo bucket. It doesn't change anything that's already there.
--
-- How it works (and the rules this file enforces):
--   * Pocket is a noticeboard. Families list dresses and talk to each other. Pocket never holds
--     a dress or the money, and isn't part of the sale.
--   * Anyone signed in can browse. Only real dance families can sell:
--       - signed in, 18+, with a dancer whose school is in the app's school list, and
--       - results from at least 1 feis saved in the app.
--   * Pocket Verified is an extra, paid badge: results from 2 feiseanna, checked by hand by the app
--     team, with the school confirmed. The team ticks each check (payment too) before verifying.
--     If the school is on an organization's official list, selling opens straight away.
--     If the parent added the school themselves, the app team checks it first.
--   * Buyers see the seller's first name, school, region and badges. Never their email or phone.
--   * Buyers and sellers talk in the app. Each new message sends a short "you have a message"
--     email (no message text in it), at most once an hour per conversation.
--   * Listings end after 60 days unless the seller renews them, so nothing goes stale.
--   * Any report emails the app team. A listing reported by 3 different people hides itself
--     until the app team looks at it.
--   * Only the buyer the seller marked as "sold to" can leave a review.
--   * Every read and change goes through the functions below. Nobody can read the tables directly.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.market_sellers (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  first_name  text not null check (char_length(btrim(first_name)) between 1 and 30),
  school_id   uuid not null references public.schools (id),
  region      text not null check (char_length(btrim(region)) between 2 and 60),
  country     text not null check (char_length(btrim(country)) between 2 and 40),
  -- What the app checked on the parent's phone: one row per feis (name, date, results photo or not).
  evidence    jsonb not null default '[]' check (jsonb_typeof(evidence) = 'array' and pg_column_size(evidence) < 8000),
  feis_count  smallint not null default 0,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'banned')),
  note        text check (char_length(note) <= 300),
  created_at  timestamptz not null default now(),
  decided_at  timestamptz
);

create table public.market_listings (
  id           uuid primary key,
  seller_id    uuid not null references public.market_sellers (user_id) on delete cascade,
  category     text not null check (category in ('solo', 'boys', 'other')),
  title        text not null check (char_length(btrim(title)) between 3 and 80),
  designer     text check (char_length(designer) <= 60),
  colours      text check (char_length(colours) <= 80),
  condition    text not null check (condition in ('new', 'like_new', 'good', 'fair')),
  age_guide    text check (char_length(age_guide) <= 20),
  -- Measurements of the dress itself, in inches (the app converts from cm).
  chest        numeric(4,1) check (chest between 10 and 70),
  waist        numeric(4,1) check (waist between 10 and 70),
  hips         numeric(4,1) check (hips between 10 and 70),
  bodice       numeric(4,1) check (bodice between 5 and 40),   -- back neck to waist
  sleeve       numeric(4,1) check (sleeve between 5 and 40),
  shoulders    numeric(4,1) check (shoulders between 5 and 30),
  skirt        numeric(4,1) check (skirt between 5 and 40),
  front_length numeric(4,1) check (front_length between 10 and 70),  -- base of neck to hem, at the front
  -- Let-outs (width) and let-downs (length): how many times it's been done, and how much is left, in inches.
  let_out_times  smallint not null default 0 check (let_out_times between 0 and 10),
  let_out        numeric(3,1) check (let_out between 0 and 6),
  let_down_times smallint not null default 0 check (let_down_times between 0 and 10),
  let_down       numeric(3,1) check (let_down between 0 and 6),
  price        numeric(8,2) not null check (price > 0 and price < 100000),
  currency     text not null check (currency in ('USD', 'CAD', 'MXN', 'GBP', 'EUR', 'AUD', 'NZD')),
  shipping     text not null check (shipping in ('included', 'extra', 'pickup')),
  ships_from   text not null check (char_length(btrim(ships_from)) between 2 and 40),
  ships_abroad boolean not null default false,
  returns      text not null check (returns in ('none', '3_days', '7_days')),
  includes     text check (char_length(includes) <= 200),
  description  text check (char_length(description) <= 1500),
  photos       text[] not null check (array_length(photos, 1) between 3 and 8),
  -- A fresh photo of the dress with a handwritten note saying "Pocket" and the date.
  proof_photo  text not null check (char_length(proof_photo) <= 200),
  status       text not null default 'active' check (status in ('active', 'sold', 'removed', 'hidden')),
  hidden_why   text check (char_length(hidden_why) <= 200),
  sold_to      uuid references public.profiles (id) on delete set null,
  sold_at      timestamptz,
  expires_at   timestamptz not null default now() + interval '60 days',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index market_listings_feed_idx on public.market_listings (status, expires_at desc);
create index market_listings_seller_idx on public.market_listings (seller_id);

create table public.market_threads (
  id             uuid primary key default gen_random_uuid(),
  listing_id     uuid not null references public.market_listings (id) on delete cascade,
  buyer_id       uuid not null references public.profiles (id) on delete cascade,
  seller_id      uuid not null references public.profiles (id) on delete cascade,
  created_at     timestamptz not null default now(),
  last_at        timestamptz not null default now(),
  buyer_seen_at  timestamptz not null default now(),
  seller_seen_at timestamptz not null default '1970-01-01',
  buyer_mailed_at  timestamptz,
  seller_mailed_at timestamptz,
  unique (listing_id, buyer_id)
);
create index market_threads_buyer_idx on public.market_threads (buyer_id);
create index market_threads_seller_idx on public.market_threads (seller_id);

create table public.market_messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references public.market_threads (id) on delete cascade,
  sender_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index market_messages_thread_idx on public.market_messages (thread_id, created_at);

create table public.market_reviews (
  listing_id  uuid primary key references public.market_listings (id) on delete cascade,
  seller_id   uuid not null references public.profiles (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  stars       smallint not null check (stars between 1 and 5),
  body        text check (char_length(body) <= 300),
  created_at  timestamptz not null default now()
);
create index market_reviews_seller_idx on public.market_reviews (seller_id);

create table public.market_reports (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid references public.market_listings (id) on delete cascade,
  thread_id   uuid references public.market_threads (id) on delete set null,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason      text not null check (reason in ('scam', 'not_real', 'wrong_info', 'rude', 'off_app_payment', 'other')),
  details     text check (char_length(details) <= 500),
  status      text not null default 'open' check (status in ('open', 'closed')),
  created_at  timestamptz not null default now()
);

-- "Pocket Verified": an extra, optional check. The seller asks, and the app team checks the feis
-- results really are theirs (for example against the published results) and the school, and can
-- ask for anything missing. The badge says what was checked. It doesn't guarantee a sale.
create table public.market_verifications (
  user_id      uuid primary key references public.market_sellers (user_id) on delete cascade,
  -- The dancer's name as it appears in published results. Only the app team sees it.
  dancer_name  text not null check (char_length(btrim(dancer_name)) between 2 and 60),
  -- One row per feis: { feis, date, number, link }
  items        jsonb not null default '[]' check (jsonb_typeof(items) = 'array' and pg_column_size(items) < 12000),
  note         text check (char_length(note) <= 1000),
  status       text not null default 'requested' check (status in ('requested', 'needs_info', 'verified', 'declined')),
  team_note    text check (char_length(team_note) <= 1000),
  -- The team's checklist: { "paid": true, "results": true, "school": true, "review": true }
  checks       jsonb not null default '{}' check (jsonb_typeof(checks) = 'object'),
  requested_at timestamptz not null default now(),
  decided_at   timestamptz
);

alter table public.market_verifications enable row level security;
alter table public.market_sellers  enable row level security;
alter table public.market_listings enable row level security;
alter table public.market_threads  enable row level security;
alter table public.market_messages enable row level security;
alter table public.market_reviews  enable row level security;
alter table public.market_reports  enable row level security;
-- No policies on purpose: the app only uses the functions below.
revoke all on public.market_verifications from anon, authenticated, public;
revoke all on public.market_sellers, public.market_listings, public.market_threads, public.market_messages,
  public.market_reviews, public.market_reports from anon, authenticated, public;

-- ---------------------------------------------------------------------------
-- Photos: a private bucket. Signed-in people can look; approved sellers upload into their own folder.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('dress-photos', 'dress-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do nothing;

create function public.is_approved_seller() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.market_sellers s where s.user_id = auth.uid() and s.status = 'approved');
$$;

create policy "dress photos: signed in can look" on storage.objects for select to authenticated
  using (bucket_id = 'dress-photos');
create policy "dress photos: sellers add their own" on storage.objects for insert to authenticated
  with check (bucket_id = 'dress-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_approved_seller());
create policy "dress photos: sellers remove their own" on storage.objects for delete to authenticated
  using (bucket_id = 'dress-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Emails (same Resend key as the teacher request emails). Never blocks anything if it fails.
-- ---------------------------------------------------------------------------

create function public.market_mail(to_addr text, subject text, html text) returns void
language plpgsql security definer set search_path = '' as $$
declare api_key text;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if api_key is null or to_addr is null then return; end if;
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object('from', 'Pocket Irish Dance <hello@pocketirishdance.com>',
      'to', jsonb_build_array(to_addr), 'subject', subject, 'html', html));
exception when others then
  raise warning 'Marketplace email not sent: %', sqlerrm;
end;
$$;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- What buyers see about a seller.
create function public.market_seller_card(uid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'user_id', s.user_id, 'first_name', s.first_name, 'region', s.region, 'country', s.country,
    'school', sc.name, 'school_town', sc.town, 'school_org', sc.org,
    -- On an organization's official list (not added by a parent).
    'school_official', coalesce(sc.source, '') <> 'Added by a parent',
    -- The school's checked teacher can see this family's shared results: the strongest sign.
    'school_verified', exists (select 1 from public.score_shares x join public.school_claims c on c.id = x.claim_id
                               where x.user_id = s.user_id and x.school_id = s.school_id and c.status = 'approved'),
    'feis_count', s.feis_count,
    'pocket_verified', exists (select 1 from public.market_verifications v where v.user_id = s.user_id and v.status = 'verified'),
    'since', s.created_at,
    'sold', (select count(*) from public.market_listings l where l.seller_id = s.user_id and l.status = 'sold'),
    'reviews', (select count(*) from public.market_reviews r where r.seller_id = s.user_id),
    'stars', (select round(avg(r.stars), 1) from public.market_reviews r where r.seller_id = s.user_id))
  from public.market_sellers s join public.schools sc on sc.id = s.school_id
  where s.user_id = uid;
$$;

create function public.market_listing_json(l public.market_listings) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(l) - 'sold_to' - 'hidden_why'
    || jsonb_build_object('seller', public.market_seller_card(l.seller_id),
                          'mine', l.seller_id = auth.uid(),
                          'bought', l.sold_to = auth.uid());
$$;

create function public.market_can_see(l public.market_listings) returns boolean
language sql stable security definer set search_path = '' as $$
  select l.seller_id = auth.uid() or l.sold_to = auth.uid()
    or (l.status = 'active' and l.expires_at > now()
        and exists (select 1 from public.market_sellers s where s.user_id = l.seller_id and s.status = 'approved'))
    or exists (select 1 from public.market_threads t where t.listing_id = l.id and t.buyer_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Selling: getting verified
-- ---------------------------------------------------------------------------

create function public.market_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'seller', (select jsonb_build_object('status', s.status, 'note', s.note, 'first_name', s.first_name,
                 'region', s.region, 'country', s.country, 'school_id', s.school_id)
               from public.market_sellers s where s.user_id = auth.uid()),
    'verification', (select jsonb_build_object('status', v.status, 'team_note', v.team_note, 'dancer_name', v.dancer_name,
                       'items', v.items, 'note', v.note, 'requested_at', v.requested_at, 'decided_at', v.decided_at)
                     from public.market_verifications v where v.user_id = auth.uid()),
    'admin', public.is_admin(),
    'unread', (select count(*) from public.market_threads t
               where (t.buyer_id = auth.uid() and t.last_at > t.buyer_seen_at
                      and exists (select 1 from public.market_messages m where m.thread_id = t.id and m.sender_id <> auth.uid() and m.created_at > t.buyer_seen_at))
                  or (t.seller_id = auth.uid() and t.last_at > t.seller_seen_at
                      and exists (select 1 from public.market_messages m where m.thread_id = t.id and m.sender_id <> auth.uid() and m.created_at > t.seller_seen_at))));
$$;

-- feis: [{ "feis": "Name", "date": "2026-05-02", "photo": true }, ...] from the parent's phone.
create function public.market_become_seller(fname text, sid uuid, reg text, ctry text, feis jsonb, adult boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare n int; official boolean; st text; cur text;
begin
  perform public.require_profile();
  if adult is not true then raise exception 'Sellers must be a parent or guardian aged 18 or over'; end if;
  select status into cur from public.market_sellers where user_id = auth.uid();
  if cur = 'banned' then raise exception 'This account can''t sell on Pocket. Questions: pocketirishdance@gmail.com'; end if;
  if cur = 'approved' then return cur; end if;
  if not exists (select 1 from public.schools where id = sid) then raise exception 'Please choose your dancer''s school first'; end if;
  if jsonb_typeof(feis) <> 'array' or jsonb_array_length(feis) > 60 then raise exception 'Something went wrong with your results. Please try again.'; end if;
  select count(distinct (lower(btrim(f->>'feis')), f->>'date')) into n
    from jsonb_array_elements(feis) f
    where char_length(btrim(coalesce(f->>'feis', ''))) >= 3
      and (f->>'date') ~ '^\d{4}-\d{2}-\d{2}$' and (f->>'date')::date between date '2010-01-01' and current_date;
  if n < 1 then raise exception 'Add your dancer''s results from at least one feis first'; end if;
  select coalesce(source, '') <> 'Added by a parent' into official from public.schools where id = sid;
  st := case when official then 'approved' else 'pending' end;
  insert into public.market_sellers (user_id, first_name, school_id, region, country, evidence, feis_count, status, decided_at)
    values (auth.uid(), btrim(fname), sid, btrim(reg), btrim(ctry), feis, n, st, case when official then now() end)
  on conflict (user_id) do update set first_name = excluded.first_name, school_id = excluded.school_id, region = excluded.region,
    country = excluded.country, evidence = excluded.evidence, feis_count = excluded.feis_count, status = excluded.status,
    decided_at = excluded.decided_at, note = null, created_at = case when market_sellers.status = 'declined' then now() else market_sellers.created_at end;
  if st = 'pending' then
    perform public.market_mail('pocketirishdance@gmail.com', 'Marketplace: a seller to check',
      '<p>A family wants to sell on the marketplace, but their school was added by a parent, so it needs a check.</p>'
      || '<p><a href="https://pocketirishdance.com/app.html#/market/admin">Open the marketplace checks</a></p>');
  end if;
  return st;
end;
$$;

-- ---------------------------------------------------------------------------
-- Listings
-- ---------------------------------------------------------------------------

-- Everything for sale now. The app filters and sorts on the phone.
create function public.market_feed() returns setof jsonb
language sql stable security definer set search_path = '' as $$
  select public.market_listing_json(l) from public.market_listings l
  where auth.uid() is not null and l.status = 'active' and l.expires_at > now()
    and exists (select 1 from public.market_sellers s where s.user_id = l.seller_id and s.status = 'approved')
  order by l.created_at desc limit 500;
$$;

create function public.market_listing(lid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare l public.market_listings; out jsonb;
begin
  select * into l from public.market_listings where id = lid;
  if l.id is null or not public.market_can_see(l) then return null; end if;
  out := public.market_listing_json(l);
  out := out || jsonb_build_object(
    'reviews', coalesce((select jsonb_agg(jsonb_build_object('stars', r.stars, 'body', r.body, 'created_at', r.created_at) order by r.created_at desc)
                         from (select * from public.market_reviews where seller_id = l.seller_id order by created_at desc limit 5) r), '[]'),
    'my_review', (select to_jsonb(r) from public.market_reviews r where r.listing_id = l.id and r.reviewer_id = auth.uid()),
    'my_thread', (select t.id from public.market_threads t where t.listing_id = l.id and t.buyer_id = auth.uid()),
    'buyers', case when l.seller_id = auth.uid() then
        coalesce((select jsonb_agg(jsonb_build_object('user_id', t.buyer_id, 'name', p.display_name, 'thread', t.id))
                  from public.market_threads t join public.profiles p on p.id = t.buyer_id where t.listing_id = l.id), '[]')
      else null end,
    'sold_to_me', l.sold_to = auth.uid());
  return out;
end;
$$;

create function public.market_my_listings() returns setof jsonb
language sql stable security definer set search_path = '' as $$
  select public.market_listing_json(l) || jsonb_build_object('chats', (select count(*) from public.market_threads t where t.listing_id = l.id))
  from public.market_listings l where l.seller_id = auth.uid() and l.status <> 'removed'
  order by l.created_at desc;
$$;

-- Add (new id) or change (existing id) a listing.
create function public.market_save_listing(lid uuid, d jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cur public.market_listings; photos text[]; proof text; p text;
begin
  perform public.require_profile();
  if not public.is_approved_seller() then raise exception 'Set up to sell first: tap Sell a dress'; end if;
  select array_agg(x) into photos from jsonb_array_elements_text(d->'photos') x;
  proof := d->>'proof_photo';
  -- Photos must be in the seller's own folder.
  foreach p in array coalesce(photos, '{}') || array[coalesce(proof, '')] loop
    if p not like auth.uid()::text || '/' || lid::text || '/%' then raise exception 'Please add the photos again'; end if;
  end loop;
  select * into cur from public.market_listings where id = lid;
  if cur.id is null then
    if (select count(*) from public.market_listings where seller_id = auth.uid() and status = 'active' and expires_at > now()) >= 10 then
      raise exception 'You can have up to 10 dresses listed at a time';
    end if;
    if (select count(*) from public.market_listings where seller_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
      raise exception 'You can list up to 5 dresses a day';
    end if;
  elsif cur.seller_id <> auth.uid() then
    raise exception 'That listing isn''t yours';
  elsif cur.status in ('hidden', 'removed') then
    raise exception 'This listing can''t be changed. Questions: pocketirishdance@gmail.com';
  end if;
  insert into public.market_listings as l (id, seller_id, category, title, designer, colours, condition, age_guide,
      chest, waist, hips, bodice, sleeve, shoulders, skirt, front_length, let_out_times, let_out, let_down_times, let_down, price, currency, shipping, ships_from,
      ships_abroad, returns, includes, description, photos, proof_photo)
    values (lid, auth.uid(), d->>'category', btrim(d->>'title'), nullif(btrim(d->>'designer'), ''), nullif(btrim(d->>'colours'), ''),
      d->>'condition', nullif(btrim(d->>'age_guide'), ''),
      (d->>'chest')::numeric, (d->>'waist')::numeric, (d->>'hips')::numeric, (d->>'bodice')::numeric, (d->>'sleeve')::numeric,
      (d->>'shoulders')::numeric, (d->>'skirt')::numeric, (d->>'front_length')::numeric,
      coalesce((d->>'let_out_times')::smallint, 0), (d->>'let_out')::numeric,
      coalesce((d->>'let_down_times')::smallint, 0), (d->>'let_down')::numeric,
      (d->>'price')::numeric, d->>'currency', d->>'shipping', btrim(d->>'ships_from'), coalesce((d->>'ships_abroad')::boolean, false),
      d->>'returns', nullif(btrim(d->>'includes'), ''), nullif(btrim(d->>'description'), ''), photos, proof)
  on conflict (id) do update set category = excluded.category, title = excluded.title, designer = excluded.designer,
    colours = excluded.colours, condition = excluded.condition, age_guide = excluded.age_guide, chest = excluded.chest,
    waist = excluded.waist, hips = excluded.hips, bodice = excluded.bodice, sleeve = excluded.sleeve, shoulders = excluded.shoulders,
    skirt = excluded.skirt, front_length = excluded.front_length, let_out_times = excluded.let_out_times, let_out = excluded.let_out,
    let_down_times = excluded.let_down_times, let_down = excluded.let_down, price = excluded.price,
    currency = excluded.currency, shipping = excluded.shipping, ships_from = excluded.ships_from,
    ships_abroad = excluded.ships_abroad, returns = excluded.returns, includes = excluded.includes,
    description = excluded.description, photos = excluded.photos, proof_photo = excluded.proof_photo, updated_at = now();
  return lid;
end;
$$;

-- Seller: mark sold (optionally to someone they talked to in the app), renew for 60 days, or take down.
create function public.market_set_status(lid uuid, what text, buyer uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare cur public.market_listings;
begin
  select * into cur from public.market_listings where id = lid;
  if cur.id is null or cur.seller_id <> auth.uid() then raise exception 'That listing isn''t yours'; end if;
  if cur.status = 'hidden' then raise exception 'This listing is being checked by the Pocket team. Questions: pocketirishdance@gmail.com'; end if;
  if what = 'sold' then
    if buyer is not null and not exists (select 1 from public.market_threads where listing_id = lid and buyer_id = buyer) then
      raise exception 'You can only choose someone who messaged you about this dress';
    end if;
    update public.market_listings set status = 'sold', sold_to = buyer, sold_at = now(), updated_at = now() where id = lid;
  elsif what = 'renew' then
    if cur.status = 'removed' then raise exception 'This listing was taken down'; end if;
    update public.market_listings set status = 'active', sold_to = null, sold_at = null,
      expires_at = now() + interval '60 days', updated_at = now() where id = lid;
  elsif what = 'removed' then
    update public.market_listings set status = 'removed', updated_at = now() where id = lid;
  else
    raise exception 'Unknown change';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Messages
-- ---------------------------------------------------------------------------

create function public.market_start_thread(lid uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare l public.market_listings; tid uuid;
begin
  perform public.require_profile();
  select * into l from public.market_listings where id = lid;
  if l.id is null or l.status <> 'active' or l.expires_at < now() then raise exception 'This dress isn''t for sale any more'; end if;
  if l.seller_id = auth.uid() then raise exception 'This is your own listing'; end if;
  if exists (select 1 from public.market_sellers where user_id = auth.uid() and status = 'banned') then
    raise exception 'This account can''t use the marketplace. Questions: pocketirishdance@gmail.com';
  end if;
  select id into tid from public.market_threads where listing_id = lid and buyer_id = auth.uid();
  if tid is not null then return tid; end if;
  if (select count(*) from public.market_threads where buyer_id = auth.uid() and created_at > now() - interval '1 day') >= 15 then
    raise exception 'You can message up to 15 sellers a day';
  end if;
  insert into public.market_threads (listing_id, buyer_id, seller_id) values (lid, auth.uid(), l.seller_id) returning id into tid;
  return tid;
end;
$$;

create function public.market_inbox() returns setof jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', t.id, 'listing_id', t.listing_id, 'title', l.title, 'photo', l.photos[1], 'status', l.status,
    'price', l.price, 'currency', l.currency,
    'i_am', case when t.seller_id = auth.uid() then 'seller' else 'buyer' end,
    'other_name', case when t.seller_id = auth.uid() then bp.display_name else s.first_name end,
    'last_at', t.last_at,
    'last', (select left(m.body, 80) from public.market_messages m where m.thread_id = t.id order by m.created_at desc limit 1),
    'unread', exists (select 1 from public.market_messages m where m.thread_id = t.id and m.sender_id <> auth.uid()
                      and m.created_at > case when t.seller_id = auth.uid() then t.seller_seen_at else t.buyer_seen_at end))
  from public.market_threads t
  join public.market_listings l on l.id = t.listing_id
  join public.market_sellers s on s.user_id = t.seller_id
  join public.profiles bp on bp.id = t.buyer_id
  where t.buyer_id = auth.uid() or t.seller_id = auth.uid()
  order by t.last_at desc limit 200;
$$;

-- One conversation (and mark it read).
create function public.market_thread(tid uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t public.market_threads; l public.market_listings; out jsonb;
begin
  select * into t from public.market_threads where id = tid;
  if t.id is null or auth.uid() not in (t.buyer_id, t.seller_id) then return null; end if;
  select * into l from public.market_listings where id = t.listing_id;
  if t.seller_id = auth.uid() then update public.market_threads set seller_seen_at = now() where id = tid;
  else update public.market_threads set buyer_seen_at = now() where id = tid; end if;
  out := jsonb_build_object(
    'id', t.id, 'i_am', case when t.seller_id = auth.uid() then 'seller' else 'buyer' end,
    'listing', jsonb_build_object('id', l.id, 'title', l.title, 'photo', l.photos[1], 'price', l.price, 'currency', l.currency,
                                  'status', l.status, 'ships_from', l.ships_from),
    'seller', public.market_seller_card(t.seller_id),
    'buyer_name', (select display_name from public.profiles where id = t.buyer_id),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.sender_id = auth.uid(), 'body', m.body, 'at', m.created_at) order by m.created_at)
                          from public.market_messages m where m.thread_id = tid), '[]'));
  return out;
end;
$$;

create function public.market_send(tid uuid, msg text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.market_threads; l public.market_listings; to_id uuid; to_addr text; mailed timestamptz;
begin
  perform public.require_profile();
  select * into t from public.market_threads where id = tid;
  if t.id is null or auth.uid() not in (t.buyer_id, t.seller_id) then raise exception 'That conversation isn''t yours'; end if;
  if exists (select 1 from public.market_sellers where user_id = auth.uid() and status = 'banned') then
    raise exception 'This account can''t use the marketplace. Questions: pocketirishdance@gmail.com';
  end if;
  if (select count(*) from public.market_messages where sender_id = auth.uid() and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Slow down a little: you can send up to 60 messages an hour';
  end if;
  insert into public.market_messages (thread_id, sender_id, body) values (tid, auth.uid(), btrim(msg));
  if t.seller_id = auth.uid() then
    update public.market_threads set last_at = now(), seller_seen_at = now() where id = tid;
    to_id := t.buyer_id; mailed := t.buyer_mailed_at;
  else
    update public.market_threads set last_at = now(), buyer_seen_at = now() where id = tid;
    to_id := t.seller_id; mailed := t.seller_mailed_at;
  end if;
  -- A short nudge by email, at most once an hour per conversation. The message itself stays in the app.
  if mailed is null or mailed < now() - interval '1 hour' then
    select * into l from public.market_listings where id = t.listing_id;
    select email::text into to_addr from auth.users where id = to_id;
    perform public.market_mail(to_addr, 'New message about "' || l.title || '"',
      '<p>You have a new message on the Pocket Irish Dance marketplace about <b>' || public.html_text(l.title) || '</b>.</p>'
      || '<p style="margin:20px 0"><a href="https://pocketirishdance.com/app.html#/market/chat/' || tid
      || '" style="background:#e8735a;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Read it in the app</a></p>'
      || '<p style="font-size:12px;color:#666">For your safety, keep talking in the app, and pay only with PayPal Goods &amp; Services or a credit card. '
      || 'Never pay by Zelle, Venmo, Friends &amp; Family, bank transfer, gift cards or money transfer.</p>');
    if t.seller_id = auth.uid() then update public.market_threads set buyer_mailed_at = now() where id = tid;
    else update public.market_threads set seller_mailed_at = now() where id = tid; end if;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Reviews and reports
-- ---------------------------------------------------------------------------

create function public.market_review(lid uuid, n smallint, msg text) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.market_listings;
begin
  perform public.require_profile();
  select * into l from public.market_listings where id = lid;
  if l.id is null or l.status <> 'sold' or l.sold_to is distinct from auth.uid() then
    raise exception 'Only the family who bought this dress can review it';
  end if;
  insert into public.market_reviews (listing_id, seller_id, reviewer_id, stars, body)
    values (lid, l.seller_id, auth.uid(), n, nullif(btrim(coalesce(msg, '')), ''))
  on conflict (listing_id) do update set stars = excluded.stars, body = excluded.body, created_at = now();
end;
$$;

create function public.market_report(lid uuid, tid uuid, why text, more text) returns void
language plpgsql security definer set search_path = '' as $$
declare title text;
begin
  perform public.require_profile();
  if tid is not null and not exists (select 1 from public.market_threads t where t.id = tid and auth.uid() in (t.buyer_id, t.seller_id)) then
    raise exception 'That conversation isn''t yours';
  end if;
  if (select count(*) from public.market_reports where reporter_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'You can send up to 10 reports a day. For anything urgent, email pocketirishdance@gmail.com';
  end if;
  insert into public.market_reports (listing_id, thread_id, reporter_id, reason, details)
    values (lid, tid, auth.uid(), why, nullif(btrim(coalesce(more, '')), ''));
  -- Three different families reporting the same listing hides it until the app team checks.
  if lid is not null and (select count(distinct reporter_id) from public.market_reports where listing_id = lid and status = 'open') >= 3 then
    update public.market_listings set status = 'hidden', hidden_why = 'Reported by 3 families' where id = lid and status = 'active';
  end if;
  select l.title into title from public.market_listings l where l.id = lid;
  perform public.market_mail('pocketirishdance@gmail.com', 'Marketplace report: ' || why,
    '<p>Someone reported ' || case when title is not null then 'the listing <b>' || public.html_text(title) || '</b>' else 'a conversation' end
    || ' (' || public.html_text(why) || ').</p><p>' || public.html_text(coalesce(more, '')) || '</p>'
    || '<p><a href="https://pocketirishdance.com/app.html#/market/admin">Open the marketplace checks</a></p>');
end;
$$;

-- ---------------------------------------------------------------------------
-- Pocket Verified
-- ---------------------------------------------------------------------------

-- items: [{ "feis": "Name", "date": "2026-05-02", "number": "123", "link": "https://..." }]
create function public.market_request_verification(dname text, items jsonb, msg text) returns text
language plpgsql security definer set search_path = '' as $$
declare cur text;
begin
  perform public.require_profile();
  if not public.is_approved_seller() then raise exception 'Get set up to sell first, then ask for Pocket Verified'; end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) < 2 or jsonb_array_length(items) > 40 then
    raise exception 'Please include at least 2 feiseanna';
  end if;
  select status into cur from public.market_verifications where user_id = auth.uid();
  if cur = 'verified' then return cur; end if;
  if cur = 'requested' and (select requested_at from public.market_verifications where user_id = auth.uid()) > now() - interval '1 hour' then
    raise exception 'We''ve got your request. You can change it again in an hour.';
  end if;
  insert into public.market_verifications (user_id, dancer_name, items, note)
    values (auth.uid(), btrim(dname), items, nullif(btrim(coalesce(msg, '')), ''))
  on conflict (user_id) do update set dancer_name = excluded.dancer_name, items = excluded.items, note = excluded.note,
    status = 'requested', requested_at = now(), decided_at = null;
  perform public.market_mail('pocketirishdance@gmail.com', 'Pocket Verified request',
    '<p>A seller asked for the Pocket Verified badge' || case when cur = 'needs_info' then ', with the extra details you asked for' else '' end || '.</p>'
    || '<p><a href="https://pocketirishdance.com/app.html#/market/admin">Open the marketplace checks</a></p>');
  return 'requested';
end;
$$;

-- ---------------------------------------------------------------------------
-- The app team
-- ---------------------------------------------------------------------------

create function public.market_admin_queue() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only the app team can do that'; end if;
  return jsonb_build_object(
    'sellers', coalesce((select jsonb_agg(jsonb_build_object('user_id', s.user_id, 'first_name', s.first_name, 'region', s.region,
        'country', s.country, 'status', s.status, 'evidence', s.evidence, 'created_at', s.created_at, 'email', u.email,
        'school', sc.name, 'school_town', sc.town, 'school_country', sc.country, 'school_website', sc.website, 'school_source', sc.source)
        order by s.created_at)
      from public.market_sellers s join public.schools sc on sc.id = s.school_id left join auth.users u on u.id = s.user_id
      where s.status = 'pending'), '[]'),
    'reports', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'reason', r.reason, 'details', r.details, 'created_at', r.created_at,
        'listing_id', r.listing_id, 'title', l.title, 'listing_status', l.status, 'seller_id', l.seller_id,
        'seller_name', s.first_name, 'thread_id', r.thread_id,
        'messages', case when r.thread_id is null then null else
          (select jsonb_agg(jsonb_build_object('from', case when m.sender_id = t.seller_id then 'Seller' else 'Buyer' end, 'body', m.body, 'at', m.created_at) order by m.created_at)
           from public.market_messages m join public.market_threads t on t.id = m.thread_id where m.thread_id = r.thread_id) end)
        order by r.created_at desc)
      from public.market_reports r left join public.market_listings l on l.id = r.listing_id
      left join public.market_sellers s on s.user_id = l.seller_id
      where r.status = 'open'), '[]'),
    'verifications', coalesce((select jsonb_agg(jsonb_build_object('user_id', v.user_id, 'dancer_name', v.dancer_name, 'items', v.items,
        'note', v.note, 'status', v.status, 'team_note', v.team_note, 'checks', v.checks, 'requested_at', v.requested_at, 'first_name', s.first_name,
        'region', s.region, 'country', s.country, 'email', u.email, 'school', sc.name, 'school_town', sc.town,
        'school_website', sc.website, 'school_source', sc.source, 'evidence', s.evidence) order by v.requested_at)
      from public.market_verifications v join public.market_sellers s on s.user_id = v.user_id
      join public.schools sc on sc.id = s.school_id left join auth.users u on u.id = v.user_id
      where v.status = 'requested'), '[]'),
    'hidden', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'title', l.title, 'why', l.hidden_why)) from public.market_listings l where l.status = 'hidden'), '[]'));
end;
$$;

-- what: approve, decline, ban (sellers); hide, show (listings); close (reports);
--       check (tick or untick one item: why = paid, results, school or review), verify, ask, refuse, unverify (Pocket Verified)
create function public.market_admin(what text, target uuid, why text) returns void
language plpgsql security definer set search_path = '' as $$
declare to_addr text;
begin
  if not public.is_admin() then raise exception 'Only the app team can do that'; end if;
  if what = 'check' then
    if why not in ('paid', 'results', 'school', 'review') then raise exception 'Unknown check'; end if;
    update public.market_verifications
      set checks = checks || jsonb_build_object(why, not coalesce((checks->>why)::boolean, false)) where user_id = target;
    return;
  end if;
  if what = 'verify' and exists (select 1 from public.market_verifications v where v.user_id = target
      and not (coalesce((v.checks->>'paid')::boolean, false) and coalesce((v.checks->>'results')::boolean, false)
               and coalesce((v.checks->>'school')::boolean, false) and coalesce((v.checks->>'review')::boolean, false))) then
    raise exception 'Tick all four checks first (payment, results, school and full profile review)';
  end if;
  if what in ('verify', 'ask', 'refuse', 'unverify') then
    if what = 'ask' and char_length(btrim(coalesce(why, ''))) < 3 then raise exception 'Say what you need from them'; end if;
    update public.market_verifications set status = case what when 'verify' then 'verified' when 'ask' then 'needs_info' else 'declined' end,
      team_note = nullif(btrim(coalesce(why, '')), ''), decided_at = now() where user_id = target;
    select email::text into to_addr from auth.users where id = target;
    perform public.market_mail(to_addr,
      case what when 'verify' then 'You''re Pocket Verified' when 'ask' then 'Pocket Verified: we need a little more' else 'About your Pocket Verified request' end,
      case what when 'verify' then '<p>We''ve checked your feis results and school. The Pocket Verified badge now shows on your listings.</p>'
                when 'ask' then '<p>Thanks for asking to be Pocket Verified. To finish checking, we need:</p><p><b>' || public.html_text(why) || '</b></p>'
                else '<p>We couldn''t verify your details this time.' || coalesce(' ' || public.html_text(why), '') || '</p>' end
      || '<p><a href="https://pocketirishdance.com/app.html#/market/verify">Open it in the app</a></p>');
    return;
  end if;
  if what in ('approve', 'decline', 'ban') then
    update public.market_sellers set status = case what when 'approve' then 'approved' when 'decline' then 'declined' else 'banned' end,
      note = nullif(btrim(coalesce(why, '')), ''), decided_at = now() where user_id = target;
    if what = 'ban' then
      update public.market_listings set status = 'hidden', hidden_why = 'Seller banned' where seller_id = target and status = 'active';
    end if;
  elsif what = 'hide' then
    update public.market_listings set status = 'hidden', hidden_why = coalesce(nullif(btrim(why), ''), 'Hidden by the app team') where id = target;
  elsif what = 'show' then
    update public.market_listings set status = 'active', hidden_why = null where id = target and status = 'hidden';
    update public.market_reports set status = 'closed' where listing_id = target;
  elsif what = 'close' then
    update public.market_reports set status = 'closed' where id = target;
  else
    raise exception 'Unknown change';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can run what
-- ---------------------------------------------------------------------------

revoke all on function public.is_approved_seller(), public.market_mail(text, text, text), public.market_seller_card(uuid),
  public.market_listing_json(public.market_listings), public.market_can_see(public.market_listings),
  public.market_me(), public.market_become_seller(text, uuid, text, text, jsonb, boolean), public.market_feed(),
  public.market_listing(uuid), public.market_my_listings(), public.market_save_listing(uuid, jsonb),
  public.market_set_status(uuid, text, uuid), public.market_start_thread(uuid), public.market_inbox(),
  public.market_thread(uuid), public.market_send(uuid, text), public.market_review(uuid, smallint, text),
  public.market_report(uuid, uuid, text, text), public.market_admin_queue(), public.market_admin(text, uuid, text),
  public.market_request_verification(text, jsonb, text)
  from anon, authenticated, public;
grant execute on function public.is_approved_seller(),
  public.market_me(), public.market_become_seller(text, uuid, text, text, jsonb, boolean), public.market_feed(),
  public.market_listing(uuid), public.market_my_listings(), public.market_save_listing(uuid, jsonb),
  public.market_set_status(uuid, text, uuid), public.market_start_thread(uuid), public.market_inbox(),
  public.market_thread(uuid), public.market_send(uuid, text), public.market_review(uuid, smallint, text),
  public.market_report(uuid, uuid, text, text), public.market_admin_queue(), public.market_admin(text, uuid, text),
  public.market_request_verification(text, jsonb, text)
  to authenticated;
