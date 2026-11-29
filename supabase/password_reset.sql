-- Forgot password (v1.4.4)
-- The game asks this first, so it can say "email belum terdaftar" before asking Supabase Auth
-- to email a reset link (supabase-js resetPasswordForEmail; Auth itself never says whether an
-- email exists). Returns only true/false.
-- Trade-off: anyone can check whether an email has a game account.
create or replace function public.game_email_registered(p_email text)
returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users where lower(email) = lower(btrim(coalesce(p_email, ''))));
$$;
revoke all on function public.game_email_registered(text) from public;
grant execute on function public.game_email_registered(text) to anon, authenticated;

-- Also needed in the Supabase dashboard (not SQL):
--   Authentication > URL Configuration > Redirect URLs: https://texturecoffee.id/grandtexavenue/**
--   Authentication > Emails > SMTP: custom SMTP, otherwise reset emails only reach project team members.
--   Authentication > Emails > Templates > Reset Password: Indonesian text (optional).
