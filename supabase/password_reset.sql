-- Forgot password without email (v1.4.4)
-- Step 1: game_email_registered says whether the email has an account ("email belum terdaftar").
-- Step 2: game_reset_password sets a new password when the phone number saved in the player
--         profile matches. Max 5 wrong phone numbers per email per hour.
-- Trade-off (chosen by the owner): anyone who knows a player's email AND phone number can set a
-- new password for that account. No reset email is sent.

create or replace function public.game_email_registered(p_email text)
returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users where lower(email) = lower(btrim(coalesce(p_email, ''))));
$$;
revoke all on function public.game_email_registered(text) from public;
grant execute on function public.game_email_registered(text) to anon, authenticated;

-- Wrong phone numbers, for the 5-per-hour limit. Only the functions below touch it.
create table if not exists public.game_reset_fails (
  email text not null,
  at    timestamptz not null default now()
);
create index if not exists game_reset_fails_idx on public.game_reset_fails (email, at);
alter table public.game_reset_fails enable row level security;

-- Returns 'OK' or an error code (AKUN_TIDAK_ADA, AKUN_BELUM_LENGKAP, NOMOR_HP_TIDAK_COCOK,
-- RESET_TERKUNCI, PASSWORD_PENDEK). Codes are returned, not raised, so a wrong phone
-- number is still recorded for the limit.
create or replace function public.game_reset_password(p_email text, p_phone text, p_password text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  em  text := lower(btrim(coalesce(p_email, '')));
  ph  text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  uid uuid;
  saved text;
begin
  if ph like '0%' then ph := '62' || substr(ph, 2); elsif ph like '8%' then ph := '62' || ph; end if;
  if length(coalesce(p_password, '')) < 6 then return 'PASSWORD_PENDEK'; end if;
  if (select count(*) from public.game_reset_fails where email = em and at > now() - interval '1 hour') >= 5 then
    return 'RESET_TERKUNCI';
  end if;
  select id into uid from auth.users where lower(email) = em;
  if uid is null then return 'AKUN_TIDAK_ADA'; end if;
  select phone into saved from public.game_players where id = uid;
  if saved is null then return 'AKUN_BELUM_LENGKAP'; end if;
  if saved <> ph then
    insert into public.game_reset_fails (email) values (em);
    return 'NOMOR_HP_TIDAK_COCOK';
  end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now() where id = uid;
  delete from auth.sessions where user_id = uid;   -- other phones are logged out
  delete from public.game_reset_fails where email = em;
  return 'OK';
end $$;
revoke all on function public.game_reset_password(text, text, text) from public;
grant execute on function public.game_reset_password(text, text, text) to anon, authenticated;

-- Nickname must not be (part of) the email: it is shown on the leaderboard and to other players.
-- Same as schema.sql game_save_profile, plus the NAMA_SALAH / NAMA_SEPERTI_EMAIL checks.
create or replace function public.game_save_profile(p_name text, p_phone text, p_email text default null)
returns public.game_players
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  nm  text := btrim(coalesce(p_name, ''));
  ph  text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  em  text := coalesce(nullif(auth.jwt() ->> 'email', ''), nullif(lower(btrim(p_email)), ''));
  row public.game_players;
begin
  if uid is null then raise exception 'BELUM_LOGIN'; end if;
  if char_length(nm) < 2 or char_length(nm) > 24 then raise exception 'NAMA_SALAH'; end if;
  if position('@' in nm) > 0 or lower(nm) = split_part(lower(coalesce(em, '')), '@', 1) then
    raise exception 'NAMA_SEPERTI_EMAIL';
  end if;
  if ph like '0%' then ph := '62' || substr(ph, 2); end if;
  if ph !~ '^62[0-9]{8,13}$' then raise exception 'NOMOR_HP_SALAH'; end if;
  if em is not null and (length(em) > 120 or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'EMAIL_SALAH'; end if;
  if exists (select 1 from public.game_players where phone = ph and id <> uid) then
    raise exception 'NOMOR_HP_DIPAKAI';
  end if;
  insert into public.game_players (id, name, phone, email)
  values (uid, nm, ph, em)
  on conflict (id) do update set name = excluded.name, phone = excluded.phone, email = excluded.email
  returning * into row;
  return row;
end $$;
