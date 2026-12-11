-- Pocket Irish Dance: Pocket Verified asks for the dancer's school, their teacher and a photo ID.
--
-- Run this AFTER market.sql, in Supabase > SQL Editor > New query > Run. Safe to run more than once.
--
-- What it changes:
--  * A Pocket Verified request now says which school the dancer is with, and the teacher's name
--    (their email or phone too, if the family wants). If the school isn't the one already in the
--    app, the family types the school's name, city and country.
--  * The app team checks with that teacher by hand before ticking "Checked with the teacher".
--    Nothing is sent to the teacher automatically.
--  * The family adds a photo of a government photo ID (driver's licence or passport). It goes into
--    a private bucket, "verify-ids". Only the family who added it and the app team can open it.
--    The app deletes it as soon as the team verifies or declines the request.
--  * Only the app team sees the teacher's details and the ID. Buyers never do.

alter table public.market_verifications
  add column if not exists other_school    text check (char_length(btrim(other_school)) between 3 and 80),
  add column if not exists other_town      text check (char_length(btrim(other_town)) between 2 and 60),
  add column if not exists other_country   text check (char_length(btrim(other_country)) between 2 and 40),
  add column if not exists teacher_name    text check (char_length(btrim(teacher_name)) between 2 and 60),
  add column if not exists teacher_contact text check (char_length(teacher_contact) <= 120),
  -- Where the photo ID is in the "verify-ids" bucket, until the team decides.
  add column if not exists id_path         text check (char_length(id_path) <= 200);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('verify-ids', 'verify-ids', false, 5242880, array['image/jpeg'])
  on conflict (id) do nothing;
drop policy if exists "verify ids: family adds their own" on storage.objects;
drop policy if exists "verify ids: family and team can look" on storage.objects;
drop policy if exists "verify ids: family and team can remove" on storage.objects;
create policy "verify ids: family adds their own" on storage.objects for insert to authenticated
  with check (bucket_id = 'verify-ids' and (storage.foldername(name))[1] = auth.uid()::text and public.is_approved_seller());
create policy "verify ids: family and team can look" on storage.objects for select to authenticated
  using (bucket_id = 'verify-ids' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "verify ids: family and team can remove" on storage.objects for delete to authenticated
  using (bucket_id = 'verify-ids' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

create or replace function public.market_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'seller', (select jsonb_build_object('status', s.status, 'note', s.note, 'first_name', s.first_name,
                 'region', s.region, 'country', s.country, 'school_id', s.school_id,
                 'school', sc.name, 'school_town', sc.town, 'school_country', sc.country)
               from public.market_sellers s left join public.schools sc on sc.id = s.school_id where s.user_id = auth.uid()),
    'verification', (select jsonb_build_object('status', v.status, 'team_note', v.team_note, 'dancer_name', v.dancer_name,
                       'items', v.items, 'note', v.note, 'requested_at', v.requested_at, 'decided_at', v.decided_at,
                       'other_school', v.other_school, 'other_town', v.other_town, 'other_country', v.other_country,
                       'teacher_name', v.teacher_name, 'teacher_contact', v.teacher_contact, 'has_id', v.id_path is not null)
                     from public.market_verifications v where v.user_id = auth.uid()),
    'admin', public.is_admin(),
    'unread', (select count(*) from public.market_threads t
               where (t.buyer_id = auth.uid() and t.last_at > t.buyer_seen_at
                      and exists (select 1 from public.market_messages m where m.thread_id = t.id and m.sender_id <> auth.uid() and m.created_at > t.buyer_seen_at))
                  or (t.seller_id = auth.uid() and t.last_at > t.seller_seen_at
                      and exists (select 1 from public.market_messages m where m.thread_id = t.id and m.sender_id <> auth.uid() and m.created_at > t.seller_seen_at))));
$$;

-- school: { "same": true } when the dancer is still at the school in the app, or
--         { "same": false, "name": ..., "town": ..., "country": ... } for another school.
--         Always with "teacher" (name) and, optionally, "contact" (the teacher's email or phone).
--         "id": where the app just uploaded the photo ID. Left out when sending again with the same ID.
drop function if exists public.market_request_verification(text, jsonb, text);
create or replace function public.market_request_verification(dname text, items jsonb, msg text, school jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare cur text; same boolean; sname text; stown text; sctry text; tname text; tcontact text; idp text;
begin
  perform public.require_profile();
  if not public.is_approved_seller() then raise exception 'Get set up to sell first, then ask for Pocket Verified'; end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) < 2 or jsonb_array_length(items) > 40 then
    raise exception 'Please include at least 2 feiseanna';
  end if;
  if school is null or jsonb_typeof(school) <> 'object' then raise exception 'Please tell us your dancer''s school'; end if;
  same := coalesce((school->>'same')::boolean, true);
  tname := nullif(btrim(coalesce(school->>'teacher', '')), '');
  tcontact := nullif(btrim(coalesce(school->>'contact', '')), '');
  if tname is null or char_length(tname) not between 2 and 60 then raise exception 'Please add your dancer''s teacher''s name'; end if;
  if char_length(coalesce(tcontact, '')) > 120 then raise exception 'The teacher''s email or phone is too long'; end if;
  if not same then
    sname := btrim(coalesce(school->>'name', '')); stown := btrim(coalesce(school->>'town', '')); sctry := btrim(coalesce(school->>'country', ''));
    if char_length(sname) not between 3 and 80 then raise exception 'Please add the school''s name'; end if;
    if char_length(stown) not between 2 and 60 then raise exception 'Please add the school''s city or town'; end if;
    if char_length(sctry) not between 2 and 40 then raise exception 'Please add the school''s country'; end if;
  end if;
  idp := nullif(btrim(coalesce(school->>'id', '')), '');
  if idp is not null and not (idp like auth.uid()::text || '/%'
      and exists (select 1 from storage.objects o where o.bucket_id = 'verify-ids' and o.name = idp)) then
    raise exception 'Please add the photo of your ID again';
  end if;
  if idp is null then idp := (select id_path from public.market_verifications where user_id = auth.uid()); end if;
  if idp is null then raise exception 'Please add a photo of your driver''s licence or passport'; end if;
  select status into cur from public.market_verifications where user_id = auth.uid();
  if cur = 'verified' then return cur; end if;
  if cur = 'requested' and (select requested_at from public.market_verifications where user_id = auth.uid()) > now() - interval '1 hour' then
    raise exception 'We''ve got your request. You can change it again in an hour.';
  end if;
  insert into public.market_verifications (user_id, dancer_name, items, note, other_school, other_town, other_country, teacher_name, teacher_contact, id_path)
    values (auth.uid(), btrim(dname), items, nullif(btrim(coalesce(msg, '')), ''), sname, stown, sctry, tname, tcontact, idp)
  on conflict (user_id) do update set dancer_name = excluded.dancer_name, items = excluded.items, note = excluded.note,
    other_school = excluded.other_school, other_town = excluded.other_town, other_country = excluded.other_country,
    teacher_name = excluded.teacher_name, teacher_contact = excluded.teacher_contact, id_path = excluded.id_path,
    status = 'requested', requested_at = now(), decided_at = null;
  perform public.market_mail('pocketirishdance@gmail.com', 'Pocket Verified request',
    '<p>A seller asked for the Pocket Verified badge' || case when cur = 'needs_info' then ', with the extra details you asked for' else '' end || '.</p>'
    || '<p><a href="https://pocketirishdance.com/app.html#/market/admin">Open the marketplace checks</a></p>');
  return 'requested';
end;
$$;

create or replace function public.market_admin_queue() returns jsonb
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
        'region', s.region, 'country', s.country, 'email', u.email, 'school', sc.name, 'school_town', sc.town, 'school_country', sc.country,
        'school_website', sc.website, 'school_source', sc.source, 'school_email', sc.contact_email, 'listed_teachers', sc.listed_teachers,
        'other_school', v.other_school, 'other_town', v.other_town, 'other_country', v.other_country,
        'teacher_name', v.teacher_name, 'teacher_contact', v.teacher_contact, 'id_path', v.id_path,
        'pocket_teacher', (select jsonb_build_object('name', c.teacher_name, 'email', cu.email) from public.school_claims c
                           left join auth.users cu on cu.id = c.user_id where c.school_id = s.school_id and c.status = 'approved' limit 1),
        'evidence', s.evidence) order by v.requested_at)
      from public.market_verifications v join public.market_sellers s on s.user_id = v.user_id
      join public.schools sc on sc.id = s.school_id left join auth.users u on u.id = v.user_id
      where v.status = 'requested'), '[]'),
    'hidden', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'title', l.title, 'why', l.hidden_why)) from public.market_listings l where l.status = 'hidden'), '[]'));
end;
$$;

revoke all on function public.market_request_verification(text, jsonb, text, jsonb) from anon, authenticated, public;
grant execute on function public.market_request_verification(text, jsonb, text, jsonb) to authenticated;

-- The team's checklist gains "id" (photo ID checked), and "school" now means "checked with the teacher".
-- Verifying or declining clears the photo ID.
create or replace function public.market_admin(what text, target uuid, why text) returns void
language plpgsql security definer set search_path = '' as $$
declare to_addr text;
begin
  if not public.is_admin() then raise exception 'Only the app team can do that'; end if;
  if what = 'check' then
    if why not in ('paid', 'results', 'id', 'school', 'review') then raise exception 'Unknown check'; end if;
    update public.market_verifications
      set checks = checks || jsonb_build_object(why, not coalesce((checks->>why)::boolean, false)) where user_id = target;
    return;
  end if;
  if what = 'verify' and exists (select 1 from public.market_verifications v where v.user_id = target
      and not (coalesce((v.checks->>'paid')::boolean, false) and coalesce((v.checks->>'results')::boolean, false)
               and coalesce((v.checks->>'id')::boolean, false) and coalesce((v.checks->>'school')::boolean, false) and coalesce((v.checks->>'review')::boolean, false))) then
    raise exception 'Tick all five checks first (payment, results, photo ID, teacher and full profile review)';
  end if;
  if what in ('verify', 'ask', 'refuse', 'unverify') then
    if what = 'ask' and char_length(btrim(coalesce(why, ''))) < 3 then raise exception 'Say what you need from them'; end if;
    update public.market_verifications set status = case what when 'verify' then 'verified' when 'ask' then 'needs_info' else 'declined' end,
      team_note = nullif(btrim(coalesce(why, '')), ''), decided_at = now(),
      -- Once the team decides, the photo ID isn't kept (the app deletes the file just before this).
      id_path = case when what = 'ask' then id_path else null end where user_id = target;
    select email::text into to_addr from auth.users where id = target;
    perform public.market_mail(to_addr,
      case what when 'verify' then 'You''re Pocket Verified' when 'ask' then 'Pocket Verified: we need a little more' else 'About your Pocket Verified request' end,
      case what when 'verify' then '<p>We''ve checked your feis results, your ID, and your dancer''s school with their teacher. The Pocket Verified badge now shows on your listings.</p>'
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
