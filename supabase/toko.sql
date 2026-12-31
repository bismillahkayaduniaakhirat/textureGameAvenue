-- =====================================================================
-- TOKO: shops inside the game (Kota Kediri), with products, promos and missions per shop.
-- Run after schema.sql. Safe to re-run. Does not touch the existing game_ tables.
--
-- Admin (Table Editor):
--   1. game_shops: one row per paying shop. lat/lon = Google Maps right-click on the pin.
--      active = true puts it in the game. paid_until empty = paid once, stays forever.
--      wa = WhatsApp of the shop's admin, digits only, 62xxxx.
--   2. owner_id = the shop owner's user id (Authentication > Users). The owner can then manage
--      their own products, promos and missions, never another shop's.
--   note is internal (price, contact, deal); the game and the owner never see it.
-- Players order through WhatsApp; no payment goes through the game or this database.
-- =====================================================================

create table if not exists public.game_shops (
  id          bigint generated always as identity primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  name        text not null check (char_length(name) between 2 and 60),
  category    text,
  description text check (char_length(description) <= 400),
  wa          text check (wa ~ '^62[0-9]{8,13}$'),
  instagram   text,
  address     text,
  hours       text,
  lat         double precision not null check (lat between -7.90 and -7.75),
  lon         double precision not null check (lon between 111.93 and 112.10),
  color       text not null default '#b3262a' check (color ~ '^#[0-9a-fA-F]{6}$'),
  logo_url    text check (logo_url ~ '^https://'),
  active      boolean not null default false,
  owner_id    uuid references auth.users(id) on delete set null,
  paid_at     date,
  paid_until  date,
  note        text,
  created_at  timestamptz not null default now()
);

-- Mall tenants (mall.sql) are shops with a floor and a unit number; both stay empty for a shop on the street.
alter table public.game_shops add column if not exists lantai smallint;
alter table public.game_shops add column if not exists unit smallint;

create table if not exists public.game_shop_products (
  id          bigint generated always as identity primary key,
  shop_id     bigint not null references public.game_shops(id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 100),
  category    text,
  description text check (char_length(description) <= 600),
  keywords    text,                                   -- other words buyers type: "casan, charger, cas"
  price       int check (price >= 0),                 -- Rupiah; empty = "tanya harga"
  unit        text not null default 'pcs',
  image_url   text check (image_url ~ '^https://'),
  icon        text,                                   -- emoji shown when there is no photo
  ready       boolean not null default true,          -- false = stock is out
  active      boolean not null default true,
  sort        int not null default 0,
  updated_at  timestamptz not null default now()
);
create index if not exists game_shop_products_shop on public.game_shop_products (shop_id, sort, id);

-- Promos and missions, set up by each shop.
--   task: info   = just an announcement
--         datang = done when the player walks into the shop
--         lihat  = look at `target` different products
--         belanja = put at least Rp `target` in the cart
-- When a task is done the player gets `code`, which is added to the WhatsApp order. The shop decides and hands out
-- the reward itself. The code is readable by anyone who looks at the network traffic, so do not use it as a secret.
create table if not exists public.game_shop_promos (
  id          bigint generated always as identity primary key,
  shop_id     bigint not null references public.game_shops(id) on delete cascade,
  title       text not null check (char_length(title) between 2 and 80),
  body        text check (char_length(body) <= 400),
  task        text not null default 'info' check (task in ('info', 'datang', 'lihat', 'belanja')),
  target      int not null default 1 check (target > 0),
  reward      text,
  code        text,
  starts_at   timestamptz not null default now(),
  ends_at     timestamptz,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
create index if not exists game_shop_promos_shop on public.game_shop_promos (shop_id);

create table if not exists public.game_shop_hits (
  shop_id bigint not null references public.game_shops(id) on delete cascade,
  day     date not null default (now() at time zone 'Asia/Jakarta')::date,
  kind    text not null check (kind in ('masuk', 'wa_pesan', 'wa_tanya', 'misi')), -- misi = kunjungan karena misi, juga tercatat sebagai masuk
  n       int not null default 0,
  primary key (shop_id, day, kind)
);
alter table public.game_shop_hits drop constraint if exists game_shop_hits_kind_check;
alter table public.game_shop_hits add constraint game_shop_hits_kind_check check (kind in ('masuk', 'lihat', 'wa_pesan', 'wa_tanya', 'misi'));
-- Untuk laporan toko: pengunjung harian dan barang yang dilihat. tamu = kunci acak yang dibuat browser dan diganti tiap hari,
-- tidak disambungkan ke akun, nama, atau alamat jaringan. Baris yang lebih tua dari 31 hari dihapus sendiri.
create table if not exists public.game_shop_tamu (
  shop_id bigint not null references public.game_shops(id) on delete cascade,
  day     date not null default (now() at time zone 'Asia/Jakarta')::date,
  kind    text not null,
  item    bigint not null default 0,  -- id barang untuk 'lihat', selain itu 0
  tamu    text not null check (char_length(tamu) between 1 and 32),
  n       int not null default 1,
  primary key (shop_id, day, kind, item, tamu)
);

-- ---------- access ----------
alter table public.game_shops         enable row level security;
alter table public.game_shop_products enable row level security;
alter table public.game_shop_promos   enable row level security;
alter table public.game_shop_hits     enable row level security;
alter table public.game_shop_tamu     enable row level security; -- tanpa policy: hanya lewat fungsi
revoke all on public.game_shops, public.game_shop_products, public.game_shop_promos, public.game_shop_hits, public.game_shop_tamu from public, anon, authenticated;

create or replace function public.game_owns_shop(p_shop bigint) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.game_shops where id = p_shop and owner_id = auth.uid()) $$;

-- Owners: own rows only. Columns they may not change (active, paid_until, owner_id, slug, lat, lon) are not granted.
grant select (id, slug, name, category, description, wa, instagram, address, hours, lat, lon, color, logo_url, active, paid_until) on public.game_shops to authenticated;
grant update (name, category, description, wa, instagram, address, hours, color, logo_url) on public.game_shops to authenticated;
grant select, insert, update, delete on public.game_shop_products, public.game_shop_promos to authenticated;
grant select on public.game_shop_hits to authenticated;

drop policy if exists game_shops_owner_read on public.game_shops;
create policy game_shops_owner_read on public.game_shops for select to authenticated using (owner_id = auth.uid());
drop policy if exists game_shops_owner_edit on public.game_shops;
create policy game_shops_owner_edit on public.game_shops for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists game_shop_products_owner on public.game_shop_products;
create policy game_shop_products_owner on public.game_shop_products for all to authenticated using (public.game_owns_shop(shop_id)) with check (public.game_owns_shop(shop_id));
drop policy if exists game_shop_promos_owner on public.game_shop_promos;
create policy game_shop_promos_owner on public.game_shop_promos for all to authenticated using (public.game_owns_shop(shop_id)) with check (public.game_owns_shop(shop_id));
drop policy if exists game_shop_hits_owner on public.game_shop_hits;
create policy game_shop_hits_owner on public.game_shop_hits for select to authenticated using (public.game_owns_shop(shop_id));

-- ---------- public API (the game) ----------
create or replace function public.game_shop_open(s public.game_shops) returns boolean
language sql stable set search_path = public as
$$ select s.active and (s.paid_until is null or s.paid_until >= (now() at time zone 'Asia/Jakarta')::date) $$;

create or replace function public.game_shops_list() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', s.id, 'slug', s.slug, 'name', s.name, 'category', s.category, 'address', s.address,
           'lat', s.lat, 'lon', s.lon, 'color', s.color) order by s.id), '[]')
    from public.game_shops s where public.game_shop_open(s) and s.lantai is null
$$;

create or replace function public.game_shop_detail(p_shop bigint) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', s.id, 'slug', s.slug, 'name', s.name, 'category', s.category, 'description', s.description, 'wa', s.wa,
    'instagram', s.instagram, 'address', s.address, 'hours', s.hours, 'color', s.color, 'logo_url', s.logo_url,
    'koin', to_jsonb(s)->>'pemilik' is not null and coalesce(to_jsonb(s)->>'koin_beku', 'false') <> 'true', -- belanja di sini bisa memberi koin (kolomnya dari mall.sql)
    'products', coalesce((select json_agg(json_build_object('id', p.id, 'name', p.name, 'category', p.category, 'description', p.description,
        'keywords', p.keywords, 'price', p.price, 'unit', p.unit, 'image_url', p.image_url, 'icon', p.icon, 'ready', p.ready) order by p.sort, p.id)
      from public.game_shop_products p where p.shop_id = s.id and p.active), '[]'),
    'promos', coalesce((select json_agg(json_build_object('id', q.id, 'title', q.title, 'body', q.body, 'task', q.task, 'target', q.target,
        'reward', q.reward, 'code', q.code, 'ends_at', q.ends_at) order by q.id)
      from public.game_shop_promos q where q.shop_id = s.id and q.active and q.starts_at <= now() and (q.ends_at is null or q.ends_at > now())), '[]'))
    from public.game_shops s where s.id = p_shop and public.game_shop_open(s)
$$;

-- "Which shop in Kediri sells this?" Every word must appear somewhere in the product or shop name.
create or replace function public.game_shop_search(p_q text) returns json
language sql stable security definer set search_path = public as $$
  with w as (select array_agg('%' || replace(replace(replace(x, '\', '\\'), '%', '\%'), '_', '\_') || '%') as pats
               from (select x from regexp_split_to_table(lower(btrim(left(coalesce(p_q, ''), 60))), '\s+') x where x <> '' limit 6) t),
  hit as (
    select p.id, p.name, p.price, p.unit, p.icon, p.image_url, p.ready, s.id as shop_id, s.name as shop, s.address, s.lantai, s.unit
      from public.game_shop_products p join public.game_shops s on s.id = p.shop_id, w
     where w.pats is not null and p.active and public.game_shop_open(s)
       and lower(concat_ws(' ', p.name, p.category, p.keywords, s.name)) like all (w.pats)
     order by p.ready desc, p.price nulls last, p.id limit 40)
  select coalesce(json_agg(hit), '[]') from hit
$$;

-- Batas supaya angka tidak mudah digelembungkan: 10 per pengunjung per hari untuk tiap jenis (dan tiap barang), 5.000 per toko per hari.
-- p_tamu kosong = halaman game versi lama; semuanya dihitung sebagai satu pengunjung dengan batas yang lebih longgar.
-- shortcut: orang yang sengaja mengganti kunci masih bisa menambah angka; pasang batas per jaringan kalau tarif nanti dihitung per kunjungan.
drop function if exists public.game_shop_hit(bigint, text);
create or replace function public.game_shop_hit(p_shop bigint, p_kind text, p_item bigint default null, p_tamu text default null) returns void
language plpgsql security definer set search_path = public as $$
declare hari date := (now() at time zone 'Asia/Jakarta')::date; k text := coalesce(p_tamu, 'lama');
begin
  if p_kind is null or p_kind not in ('masuk', 'lihat', 'wa_pesan', 'wa_tanya', 'misi') or k !~ '^[a-z0-9]{4,32}$' then return; end if;
  if not exists (select 1 from public.game_shops where id = p_shop and active) then return; end if;
  if p_kind = 'lihat' and not exists (select 1 from public.game_shop_products where id = p_item and shop_id = p_shop) then return; end if;
  if (select coalesce(sum(n), 0) from public.game_shop_hits where shop_id = p_shop and day = hari) >= 5000 then return; end if;
  insert into public.game_shop_tamu (shop_id, day, kind, item, tamu) values (p_shop, hari, p_kind, case when p_kind = 'lihat' then p_item else 0 end, k)
  on conflict (shop_id, day, kind, item, tamu) do update set n = game_shop_tamu.n + 1 where game_shop_tamu.n < case when p_tamu is null then 500 else 10 end;
  if not found then return; end if;
  insert into public.game_shop_hits (shop_id, day, kind, n) values (p_shop, hari, p_kind, 1)
  on conflict (shop_id, day, kind) do update set n = game_shop_hits.n + 1;
  delete from public.game_shop_tamu where shop_id = p_shop and day < hari - 31;
end $$;

revoke all on function public.game_owns_shop(bigint), public.game_shop_open(public.game_shops), public.game_shops_list(), public.game_shop_detail(bigint),
  public.game_shop_search(text), public.game_shop_hit(bigint, text, bigint, text) from public, anon, authenticated;
grant execute on function public.game_owns_shop(bigint) to authenticated;
grant execute on function public.game_shops_list(), public.game_shop_detail(bigint), public.game_shop_search(text), public.game_shop_hit(bigint, text, bigint, text) to anon, authenticated;

-- ---------- first shop (inactive until the owner agrees and wa + products are filled in) ----------
insert into public.game_shops (slug, name, category, address, lat, lon, color, active, note)
values ('indo-perdana', 'Indo Perdana Aksesoris', 'Aksesori HP', 'Jl. W.R. Supratman No. 04, Pocanan, Kota Kediri', -7.81202898, 112.01232172, '#0b5fa5', false, 'Contoh pertama. Titik dari Overture Maps, cek lagi di lapangan.')
on conflict (slug) do nothing;
