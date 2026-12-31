-- =====================================================================
-- MALL ALUN-ALUN + PENGAJUAN TOKO + ADMIN (Dolan Kediri)
-- Jalankan SETELAH dolan.sql dan toko.sql. Aman dijalankan berulang kali.
--
-- Alurnya:
--   1. Pemain yang sudah masuk mengajukan toko di jalan (jenis 'jalan') atau tenant mall (jenis 'mall').
--   2. Admin menyetujui atau menolak dari dalam game. Kalau disetujui, tokonya langsung buka.
--   3. Pemilik mengisi sendiri barang jualannya dari dalam game.
-- Toko jalan dan tenant mall sama-sama baris di game_shops. Tenant mall punya lantai dan unit.
-- Pembeli tetap pesan lewat WhatsApp; tidak ada pembayaran lewat game atau database ini.
-- Pesanan pemain yang masuk akunnya diberi kode; sesudah penjual menekan "Sudah dibayar", pembeli dapat koin game.
--
-- Menjadikan sebuah akun game sebagai admin (SQL Editor, sekali saja):
--   insert into public.dolan_admin (akun) select id from public.dolan_akun where nama_kunci = 'nama akun huruf kecil';
-- Mencabutnya: delete from public.dolan_admin where akun = (select id from public.dolan_akun where nama_kunci = '...');
--
-- Kategori tiap lantai diatur di tabel dolan_lantai.
-- =====================================================================

create table if not exists public.dolan_admin (
  akun  uuid primary key references public.dolan_akun(id) on delete cascade,
  sejak timestamptz not null default now()
);

create table if not exists public.dolan_lantai (   -- satu lantai = satu kategori
  no         smallint primary key check (no between 1 and 5),
  nama       text not null check (char_length(nama) between 2 and 40),
  keterangan text not null default '',
  ikon       text not null default '🛍️',
  warna      text not null default '#2f7f75' check (warna ~ '^#[0-9a-fA-F]{6}$'),
  unit       smallint not null default 12 check (unit between 1 and 12)
);
insert into public.dolan_lantai (no, nama, keterangan, ikon, warna) values
  (1, 'Fashion',              'Baju, hijab, sepatu, tas',              '👕', '#b8405e'),
  (2, 'Kecantikan & Aksesori', 'Skincare, parfum, perhiasan, jam',     '💄', '#8e5aa8'),
  (3, 'Elektronik & HP',      'HP, casing, charger, komputer',         '📱', '#2c6fae'),
  (4, 'Rumah, Hobi & Anak',   'Perabot, mainan, buku, tanaman',        '🧸', '#3c8a57'),
  (5, 'Kuliner',              'Makanan, minuman, camilan, oleh-oleh',  '🍜', '#cf6a2c')
on conflict (no) do nothing;

alter table public.game_shops add column if not exists pemilik uuid references public.dolan_akun(id) on delete set null; -- akun game pemiliknya
create index if not exists game_shops_pemilik on public.game_shops (pemilik);
create unique index if not exists game_shops_unit on public.game_shops (lantai, unit) where active and lantai is not null;

create table if not exists public.dolan_aju (
  id        bigint generated always as identity primary key,
  akun      uuid not null references public.dolan_akun(id) on delete cascade,
  jenis     text not null check (jenis in ('mall', 'jalan', 'lapor', 'iklan')), -- lapor = data peta salah, toko pindah atau tutup; iklan = minta pasang iklan
  nama      text not null check (char_length(nama) between 2 and 60),
  kategori  text,
  deskripsi text,
  wa        text,
  instagram text,
  alamat    text,
  jam       text,
  lantai    smallint references public.dolan_lantai(no),
  unit      smallint,
  lat       double precision,
  lon       double precision,
  catatan   text,
  status    text not null default 'tunggu' check (status in ('tunggu', 'setuju', 'tolak', 'batal')),
  alasan    text,
  toko      bigint references public.game_shops(id) on delete set null,
  dibuat    timestamptz not null default now(),
  diputus   timestamptz,
  oleh      uuid references public.dolan_akun(id) on delete set null
);
alter table public.dolan_aju drop constraint if exists dolan_aju_jenis_check;
alter table public.dolan_aju add constraint dolan_aju_jenis_check check (jenis in ('mall', 'jalan', 'lapor', 'iklan'));
create index if not exists dolan_aju_akun on public.dolan_aju (akun, dibuat desc);
create index if not exists dolan_aju_antre on public.dolan_aju (dibuat) where status = 'tunggu';

-- ---------- pesanan dan koin belanja: tabel ----------
-- Pesanan hanya mencatat nama akun game, isi keranjang, dan totalnya. Nomor WhatsApp dan alamat pembeli sengaja tidak disimpan.
alter table public.game_shops add column if not exists koin_beku boolean not null default false; -- admin menghentikan koin belanja di toko ini
create table if not exists public.dolan_pesanan (
  id      bigint generated always as identity primary key,
  kode    text not null unique,
  akun    uuid not null references public.dolan_akun(id) on delete cascade,
  toko    bigint not null references public.game_shops(id) on delete cascade,
  isi     jsonb not null,                       -- salinan [{id, nama, harga, n}] saat memesan; harga null = tanya harga
  total   bigint not null check (total >= 0),   -- dihitung server dari harga di database
  status  text not null default 'tunggu' check (status in ('tunggu', 'dibayar', 'batal', 'hangus')),
  dibuat  timestamptz not null default now(),
  diputus timestamptz,
  bayar   bigint,                               -- total yang dikonfirmasi penjual, tidak pernah melebihi total
  koin    integer not null default 0 check (koin between 0 and 100),
  cair    timestamptz                           -- kapan koinnya masuk ke pembeli
);
create index if not exists dolan_pesanan_akun on public.dolan_pesanan (akun, dibuat desc);
create index if not exists dolan_pesanan_toko on public.dolan_pesanan (toko, status, dibuat desc);
create index if not exists dolan_pesanan_antre on public.dolan_pesanan (akun, diputus) where status = 'dibayar' and cair is null and koin > 0;

-- stan bazar malam: toko mana ikut pada malam apa
create table if not exists public.dolan_bazar (
  malam  date not null,
  toko   bigint not null references public.game_shops(id) on delete cascade,
  dibuat timestamptz not null default now(),
  primary key (malam, toko)
);
alter table public.dolan_bazar  enable row level security;
alter table public.dolan_pesanan enable row level security;
alter table public.dolan_admin  enable row level security;
alter table public.dolan_lantai enable row level security;
alter table public.dolan_aju    enable row level security;
-- Sengaja tanpa policy: browser hanya boleh lewat fungsi di bawah.
do $$
declare t text; r text;
begin
  foreach t in array array['dolan_admin', 'dolan_lantai', 'dolan_aju', 'dolan_pesanan', 'dolan_bazar'] loop
    execute format('revoke all on public.%I from public', t);
    foreach r in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then execute format('revoke all on public.%I from %I', t, r); end if;
    end loop;
  end loop;
end $$;

-- ---------- pembantu (tidak bisa dipanggil browser) ----------
create or replace function public.dolan__admin(p_akun uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select p_akun is not null and exists (select 1 from dolan_admin where akun = p_akun) $$;

create or replace function public.dolan__teks(p text, p_maks integer) returns text   -- rapikan isian; kosong jadi null
language sql immutable set search_path = public, extensions, pg_temp as
$$ select nullif(btrim(left(btrim(regexp_replace(coalesce(p, ''), '[[:cntrl:]\s]+', ' ', 'g')), p_maks)), '') $$;

create or replace function public.dolan__wa(p text) returns text                     -- 0812.. / +62 812.. / 812.. jadi 62812..; salah jadi null
language sql immutable set search_path = public, extensions, pg_temp as
$$ select case when n ~ '^62[0-9]{8,13}$' then n end
     from (select regexp_replace(regexp_replace(regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g'), '^0', '62'), '^8', '628') n) x $$;

create or replace function public.dolan__lapak(p_akun uuid, p_toko bigint) returns boolean -- toko ini milik akun ini dan masih buka
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select p_akun is not null and exists (select 1 from game_shops where id = p_toko and pemilik = p_akun and active) $$;

create or replace function public.dolan__lapak_json(s public.game_shops) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category, 'description', s.description, 'wa', s.wa, 'instagram', s.instagram,
     'hours', s.hours, 'address', s.address, 'color', s.color, 'lantai', s.lantai, 'unit', s.unit, 'active', s.active,
     'products', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'description', p.description, 'price', p.price,
         'unit', p.unit, 'icon', p.icon, 'ready', p.ready) order by p.sort, p.id) from game_shop_products p where p.shop_id = s.id and p.active), '[]'::jsonb)) $$;

-- ---------- untuk semua pemain ----------
create or replace function public.dolan_mall() returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('ok', true,
     'lantai', (select coalesce(jsonb_agg(jsonb_build_object('no', no, 'nama', nama, 'ket', keterangan, 'ikon', ikon, 'warna', warna, 'unit', unit) order by no), '[]'::jsonb) from dolan_lantai),
     'tenant', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'slug', s.slug, 'name', s.name, 'category', s.category, 'lantai', s.lantai, 'unit', s.unit, 'color', s.color,
         'ikon', (select coalesce(jsonb_agg(x.icon), '[]'::jsonb) from (select icon from game_shop_products p where p.shop_id = s.id and p.active and p.icon is not null order by sort, id limit 6) x)) order by s.lantai, s.unit), '[]'::jsonb)
       from game_shops s where s.lantai is not null and game_shop_open(s))) $$;

-- ---------- pengajuan ----------
-- p_data: {jenis, nama, kategori, deskripsi, wa, instagram, alamat, jam, lantai, unit, lat, lon, catatan}
create or replace function public.dolan_aju_kirim(p_token text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); j text := p_data->>'jenis'; n text := dolan__teks(p_data->>'nama', 60); w text := dolan__wa(p_data->>'wa');
        l smallint; u smallint; la double precision; lo double precision; i bigint;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if j is null or j not in ('mall', 'jalan', 'lapor', 'iklan') then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end if;
  if n is null or char_length(n) < 2 then return jsonb_build_object('ok', false, 'kode', 'nama_toko'); end if;
  if j <> 'lapor' and w is null then return jsonb_build_object('ok', false, 'kode', 'wa_salah'); end if;
  begin
    l := (p_data->>'lantai')::smallint; u := (p_data->>'unit')::smallint; la := (p_data->>'lat')::double precision; lo := (p_data->>'lon')::double precision;
  exception when others then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end;
  perform 1 from dolan_akun where id = a for update;   -- satu per satu per akun, supaya batas di bawah tidak bisa dilompati
  if (select count(*) from dolan_aju where akun = a and status = 'tunggu') >= 3 then return jsonb_build_object('ok', false, 'kode', 'aju_penuh'); end if;
  if (select count(*) from dolan_aju where akun = a and dibuat > now() - interval '1 day') >= 10 then return jsonb_build_object('ok', false, 'kode', 'aju_sering'); end if;
  if j = 'mall' then
    if l is null or u is null or u < 1 or not exists (select 1 from dolan_lantai where no = l and u <= unit) then return jsonb_build_object('ok', false, 'kode', 'unit_salah'); end if;
    if exists (select 1 from game_shops s where s.lantai = l and s.unit = u and game_shop_open(s)) then return jsonb_build_object('ok', false, 'kode', 'unit_terisi'); end if;
    la := null; lo := null;
  elsif j = 'iklan' then
    l := null; u := null; la := null; lo := null;
  else
    l := null; u := null;
    if la is null or lo is null or not (la between -7.90 and -7.75 and lo between 111.93 and 112.10) then return jsonb_build_object('ok', false, 'kode', 'titik_salah'); end if;
  end if;
  insert into dolan_aju (akun, jenis, nama, kategori, deskripsi, wa, instagram, alamat, jam, lantai, unit, lat, lon, catatan)
  values (a, j, n, dolan__teks(p_data->>'kategori', 40), dolan__teks(p_data->>'deskripsi', 400), w, dolan__teks(p_data->>'instagram', 60), dolan__teks(p_data->>'alamat', 160),
          dolan__teks(p_data->>'jam', 60), l, u, la, lo, dolan__teks(p_data->>'catatan', 400))
  returning id into i;
  return jsonb_build_object('ok', true, 'id', i);
end $$;

-- pengajuan dan toko milik sendiri; sekalian memberi tahu apakah akun ini admin
create or replace function public.dolan_aju_saya(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); m boolean;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  m := dolan__admin(a);
  return jsonb_build_object('ok', true, 'admin', m, 'antre', case when m then (select count(*) from dolan_aju where status = 'tunggu') else 0 end,
    'aju', coalesce((select jsonb_agg(to_jsonb(x)) from (select id, jenis, nama, lantai, unit, alamat, status, alasan, dibuat from dolan_aju where akun = a order by dibuat desc limit 20) x), '[]'::jsonb),
    'toko', coalesce((select jsonb_agg(dolan__lapak_json(s) order by s.id) from game_shops s where s.pemilik = a), '[]'::jsonb));
end $$;

create or replace function public.dolan_aju_batal(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  update dolan_aju set status = 'batal', diputus = now() where id = p_id and akun = a and status = 'tunggu';
  if not found then return jsonb_build_object('ok', false, 'kode', 'aju_selesai'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- pemilik toko ----------
create or replace function public.dolan_lapak_ubah(p_token text, p_toko bigint, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); w text := dolan__wa(p_data->>'wa'); c text := p_data->>'color';
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if not dolan__lapak(a, p_toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  if w is null then return jsonb_build_object('ok', false, 'kode', 'wa_salah'); end if;
  update game_shops set description = dolan__teks(p_data->>'description', 400), wa = w, instagram = dolan__teks(p_data->>'instagram', 60),
         hours = dolan__teks(p_data->>'hours', 60), color = case when c ~ '^#[0-9a-fA-F]{6}$' then c else color end where id = p_toko;
  return jsonb_build_object('ok', true);
end $$;

-- p_id kosong = barang baru
create or replace function public.dolan_lapak_barang(p_token text, p_toko bigint, p_id bigint, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); n text := dolan__teks(p_data->>'name', 100); h integer; ik text := dolan__teks(p_data->>'icon', 8); i bigint;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if not dolan__lapak(a, p_toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  if n is null or char_length(n) < 2 then return jsonb_build_object('ok', false, 'kode', 'nama_barang'); end if;
  begin h := (nullif(p_data->>'price', ''))::integer; exception when others then return jsonb_build_object('ok', false, 'kode', 'harga_salah'); end;
  if h < 0 then return jsonb_build_object('ok', false, 'kode', 'harga_salah'); end if;
  if p_id is null then
    perform 1 from game_shops where id = p_toko for update;
    if (select count(*) from game_shop_products where shop_id = p_toko) >= 60 then return jsonb_build_object('ok', false, 'kode', 'barang_penuh'); end if;
    insert into game_shop_products (shop_id, name, description, price, unit, icon, ready)
    values (p_toko, n, dolan__teks(p_data->>'description', 600), h, coalesce(dolan__teks(p_data->>'unit', 12), 'pcs'), ik, coalesce(p_data->>'ready', 'true') <> 'false') returning id into i;
  else
    update game_shop_products set name = n, description = dolan__teks(p_data->>'description', 600), price = h, unit = coalesce(dolan__teks(p_data->>'unit', 12), 'pcs'),
           icon = ik, ready = coalesce(p_data->>'ready', 'true') <> 'false', updated_at = now() where id = p_id and shop_id = p_toko returning id into i;
    if i is null then return jsonb_build_object('ok', false, 'kode', 'barang_hilang'); end if;
  end if;
  return jsonb_build_object('ok', true, 'id', i);
end $$;

create or replace function public.dolan_lapak_buang(p_token text, p_toko bigint, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if not dolan__lapak(a, p_toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  delete from game_shop_products where id = p_id and shop_id = p_toko;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- admin ----------
create or replace function public.dolan_admin_daftar(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  return jsonb_build_object('ok', true,
    'antre', coalesce((select jsonb_agg(to_jsonb(x)) from (select j.id, j.jenis, j.nama, j.kategori, j.deskripsi, j.wa, j.instagram, j.alamat, j.jam, j.lantai, j.unit, j.lat, j.lon, j.catatan, j.dibuat, k.nama as akun,
        (j.jenis = 'mall' and exists (select 1 from game_shops s where s.lantai = j.lantai and s.unit = j.unit and game_shop_open(s))) as terisi
      from dolan_aju j join dolan_akun k on k.id = j.akun where j.status = 'tunggu' order by j.dibuat limit 100) x), '[]'::jsonb),
    'riwayat', coalesce((select jsonb_agg(to_jsonb(x)) from (select j.id, j.jenis, j.nama, j.lantai, j.unit, j.status, j.alasan, j.diputus, k.nama as akun
      from dolan_aju j join dolan_akun k on k.id = j.akun where j.status in ('setuju', 'tolak') order by j.diputus desc limit 30) x), '[]'::jsonb),
    'toko', coalesce((select jsonb_agg(to_jsonb(x)) from (select s.id, s.name, s.address, s.lantai, s.unit, s.active, s.paid_until, k.nama as akun,
        (select e.sampai from dolan_event e where e.id = 'sponsor_' || s.id and dolan__event_buka(e.id)) as sponsor,
        exists (select 1 from dolan_bazar b where b.toko = s.id and b.malam = dolan__bazar_malam()) as bazar
      from game_shops s left join dolan_akun k on k.id = s.pemilik order by s.active desc, s.id desc limit 300) x), '[]'::jsonb));
end $$;

-- p_unit: pindahkan ke unit lain di lantai yang sama kalau unit yang diminta sudah terisi
create or replace function public.dolan_admin_putus(p_token text, p_id bigint, p_setuju boolean, p_alasan text default null, p_unit integer default null) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); j dolan_aju; u smallint; t bigint; w text;
begin
  if not dolan__admin(a) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  select * into j from dolan_aju where id = p_id and status = 'tunggu' for update;
  if not found then return jsonb_build_object('ok', false, 'kode', 'aju_selesai'); end if;
  if not coalesce(p_setuju, false) then
    update dolan_aju set status = 'tolak', alasan = dolan__teks(p_alasan, 200), diputus = now(), oleh = a where id = p_id;
    return jsonb_build_object('ok', true, 'status', 'tolak');
  end if;
  if j.jenis = 'mall' then
    u := coalesce(p_unit, j.unit);
    select warna into w from dolan_lantai where no = j.lantai and u between 1 and unit;
    if not found then return jsonb_build_object('ok', false, 'kode', 'unit_salah'); end if;
    update game_shops s set active = false where s.lantai = j.lantai and s.unit = u and s.active and not game_shop_open(s); -- masa sewanya sudah lewat
  end if;
  if j.jenis in ('mall', 'jalan') then
    begin
      insert into game_shops (slug, name, category, description, wa, instagram, address, hours, lat, lon, color, active, pemilik, lantai, unit, note)
      values ('t' || j.id || '-' || substr(md5(random()::text), 1, 6), j.nama, coalesce(j.kategori, (select nama from dolan_lantai where no = j.lantai)), j.deskripsi, j.wa, j.instagram,
              case when j.jenis = 'mall' then 'Mall Alun-Alun Kediri lantai ' || j.lantai || ' unit ' || u else j.alamat end, j.jam,
              coalesce(j.lat, -7.82672), coalesce(j.lon, 112.01106), coalesce(w, '#b3262a'), true, j.akun, j.lantai, u, 'Dari pengajuan nomor ' || j.id)
      returning id into t;
    exception when unique_violation then return jsonb_build_object('ok', false, 'kode', 'unit_terisi'); end;
  end if;
  update dolan_aju set status = 'setuju', alasan = dolan__teks(p_alasan, 200), diputus = now(), oleh = a, toko = t, unit = u where id = p_id;
  return jsonb_build_object('ok', true, 'status', 'setuju', 'toko', t);
end $$;

create or replace function public.dolan_admin_toko(p_token text, p_toko bigint, p_aktif boolean) returns jsonb -- tutup atau buka lagi sebuah toko
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  begin update game_shops set active = coalesce(p_aktif, false) where id = p_toko;
  exception when unique_violation then return jsonb_build_object('ok', false, 'kode', 'unit_terisi'); end;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- misi sponsor ----------
-- Satu toko, satu misi: datang ke tokonya dan lihat tiga barang. Muncul p_hari hari; dipanggil lagi = ditambah. 0 = berhenti.
create or replace function public.dolan_admin_sponsor(p_token text, p_toko bigint, p_hari integer default 14) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s game_shops; k text := 'sponsor_' || p_toko; n int; t timestamptz;
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  if coalesce(p_hari, 0) <= 0 then update dolan_event set aktif = false where id = k; return jsonb_build_object('ok', true); end if;
  select * into s from game_shops where id = p_toko;
  if s.id is null or not game_shop_open(s) then return jsonb_build_object('ok', false, 'kode', 'toko_tutup'); end if;
  if not exists (select 1 from game_shop_products where shop_id = p_toko and active) then return jsonb_build_object('ok', false, 'kode', 'toko_kosong'); end if;
  perform pg_advisory_xact_lock(hashtext('dolan_sponsor'));
  select count(*) into n from dolan_event where id like 'sponsor\_%' and id <> k and dolan__event_buka(id);
  if n >= 5 then return jsonb_build_object('ok', false, 'kode', 'sponsor_penuh'); end if;
  insert into dolan_event as e (id, judul, info, mulai, sampai) values (k, 'Misi sponsor', 'Misi dari ' || s.name, now(), now() + make_interval(days => least(p_hari, 60)))
    on conflict (id) do update set info = excluded.info, aktif = true, mulai = case when dolan__event_buka(e.id) then e.mulai else now() end,
      sampai = case when dolan__event_buka(e.id) then e.sampai else now() end + make_interval(days => least(p_hari, 60))
    returning sampai into t;
  insert into dolan_misi (id, urut, judul, nama, info, buka, hadiah, detik, jeda, event, pos, tokoh, langkah)
  values (k, 5, 'Mampir ke ' || s.name, 'Mas Brosur', 'Misi sponsor. Datangi ' || s.name || ' dan lihat isi tokonya.',
    jsonb_build_array('Kak, ada toko yang titip salam: ' || s.name || '. Ini misi sponsor, jadi memang mereka yang bayar brosurnya.', 'Cukup datang dan lihat tiga barangnya. Tidak wajib beli.'),
    40, 20, 86400, k, jsonb_build_array(60 + (p_toko % 5) * 3, 735), '{"rupa":{"shirt":"#f2b53c","sleeve":"long"}}'::jsonb,
    jsonb_build_array(jsonb_build_object('do', 'mampir', 'toko', p_toko, 'lihat', 3), jsonb_build_object('do', 'bicara', 'teks', jsonb_build_array('Matur nuwun sudah mampir ke ' || s.name || '. Brosurku berkurang satu, bebanku juga.'))))
  on conflict (id) do update set judul = excluded.judul, info = excluded.info, buka = excluded.buka, langkah = excluded.langkah, pos = excluded.pos, aktif = true;
  return jsonb_build_object('ok', true, 'sampai', t);
end $$;

-- ---------- bazar malam ----------
-- Tiap Sabtu jam 18.00 sampai 22.00 WIB. Sabtu berikutnya mulai dihitung setelah bazar minggu ini tutup.
create or replace function public.dolan__bazar_malam(p_kini timestamptz default now()) returns date
language sql stable set search_path = public, extensions, pg_temp as
$$ select ((p_kini at time zone 'Asia/Jakarta') + interval '2 hours')::date
     + ((6 - extract(dow from (p_kini at time zone 'Asia/Jakarta') + interval '2 hours')::int + 7) % 7) $$;

create or replace function public.dolan_bazar() returns jsonb -- tamu juga boleh; hanya toko yang sedang buka
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select jsonb_build_object('ok', true, 'mulai', (m + time '18:00') at time zone 'Asia/Jakarta', 'sampai', (m + time '22:00') at time zone 'Asia/Jakarta',
    'stan', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'category', s.category, 'description', s.description, 'color', s.color) order by b.dibuat, s.id), '[]')
               from dolan_bazar b join game_shops s on s.id = b.toko where b.malam = m and game_shop_open(s)))
    from (select dolan__bazar_malam() m) x $$;

create or replace function public.dolan_admin_bazar(p_token text, p_toko bigint, p_ikut boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s game_shops; m date := dolan__bazar_malam();
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  if not coalesce(p_ikut, false) then delete from dolan_bazar where malam = m and toko = p_toko; return jsonb_build_object('ok', true); end if;
  select * into s from game_shops where id = p_toko;
  if s.id is null or not game_shop_open(s) then return jsonb_build_object('ok', false, 'kode', 'toko_tutup'); end if;
  perform pg_advisory_xact_lock(hashtext('dolan_bazar'));
  if (select count(*) from dolan_bazar where malam = m and toko <> p_toko) >= 12 then return jsonb_build_object('ok', false, 'kode', 'bazar_penuh'); end if;
  insert into dolan_bazar(malam, toko) values (m, p_toko) on conflict do nothing;
  return jsonb_build_object('ok', true, 'malam', m);
end $$;

-- ---------- pesanan dan koin belanja ----------
-- Pembeli memesan lewat WhatsApp seperti biasa; database hanya mencatat isi dan totalnya dengan sebuah kode.
-- Penjual menekan "Sudah dibayar", lalu 24 jam kemudian koin masuk ke pembeli: 1 koin tiap Rp1.000.
-- Batas: 100 koin per pesanan, 2 pesanan berkoin per minggu untuk pembeli dan toko yang sama, 1.000 koin per toko per bulan,
-- 100 koin per hari dan 500 per bulan untuk tiap pembeli. Akun pembeli berumur 3 hari dan sudah membereskan 5 misi.
-- Ini koin hiasan di dalam game: tidak bisa diuangkan, dan tidak masuk total_koin (papan juara).
create or replace function public.dolan__pesanan_hangus() returns void
language sql security definer set search_path = public, extensions, pg_temp as
$$ update dolan_pesanan set status = 'hangus', diputus = now() where status = 'tunggu' and dibuat < now() - interval '14 days' $$;

create or replace function public.dolan__belanja_syarat(p_akun uuid) returns text -- null = boleh dapat koin
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select case when dibuat > now() - interval '3 days' then 'akun_baru' when misi_beres < 5 then 'misi_kurang' end from dolan_akun where id = p_akun $$;

-- koin untuk sebuah pesanan kalau dikonfirmasi sekarang: {koin, kenapa}
create or replace function public.dolan__belanja_hitung(p_akun uuid, p_toko bigint, p_total bigint) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare k text := dolan__belanja_syarat(p_akun); n int := least(100, p_total / 1000)::int; sisa int;
begin
  if k is not null then return jsonb_build_object('koin', 0, 'kenapa', k); end if;
  if (select koin_beku from game_shops where id = p_toko) then return jsonb_build_object('koin', 0, 'kenapa', 'beku'); end if;
  if n = 0 then return jsonb_build_object('koin', 0, 'kenapa', 'kecil'); end if;
  if (select count(*) from dolan_pesanan where akun = p_akun and toko = p_toko and status = 'dibayar' and koin > 0 and diputus > now() - interval '7 days') >= 2 then
    return jsonb_build_object('koin', 0, 'kenapa', 'mingguan'); end if;
  select 1000 - coalesce(sum(koin), 0) into sisa from dolan_pesanan where toko = p_toko and status = 'dibayar'
     and diputus >= date_trunc('month', dolan__hari()::timestamp) at time zone 'Asia/Jakarta';
  if sisa <= 0 then return jsonb_build_object('koin', 0, 'kenapa', 'toko_penuh'); end if;
  return jsonb_build_object('koin', least(n, sisa));
end $$;

-- masukkan koin yang sudah lewat 24 jam. Pesanan yang tidak muat di batas harian atau bulanan pembeli menunggu gilirannya
create or replace function public.dolan__belanja_bayar(p_akun uuid) returns integer
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare r record; hari int; bulan int; n int := 0;
begin
  if not exists (select 1 from dolan_pesanan where akun = p_akun and status = 'dibayar' and cair is null and koin > 0 and diputus < now() - interval '24 hours') then return 0; end if;
  perform 1 from dolan_akun where id = p_akun for update;
  select coalesce(sum(koin) filter (where (cair at time zone 'Asia/Jakarta')::date = dolan__hari()), 0), coalesce(sum(koin), 0) into hari, bulan
    from dolan_pesanan where akun = p_akun and cair >= date_trunc('month', dolan__hari()::timestamp) at time zone 'Asia/Jakarta';
  for r in select p.id, p.koin from dolan_pesanan p join game_shops s on s.id = p.toko
            where p.akun = p_akun and p.status = 'dibayar' and p.cair is null and p.koin > 0 and p.diputus < now() - interval '24 hours' and not s.koin_beku
            order by p.diputus, p.id for update of p loop
    exit when hari + r.koin > 100 or bulan + r.koin > 500;
    update dolan_pesanan set cair = now() where id = r.id;
    insert into dolan_koin_log(akun, jumlah, sebab) values (p_akun, r.koin, 'belanja:' || r.id);
    hari := hari + r.koin; bulan := bulan + r.koin; n := n + r.koin;
  end loop;
  update dolan_akun set koin = koin + n where id = p_akun;
  return n;
end $$;

-- p_isi: [{id, n}]. Harga dan nama barang diambil dari database, bukan dari browser
create or replace function public.dolan_pesan(p_token text, p_toko bigint, p_isi jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); s game_shops; i jsonb; t bigint; k text; b bytea; r dolan_pesanan;
        huruf constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into s from game_shops where id = p_toko;
  if not found or not game_shop_open(s) then return jsonb_build_object('ok', false, 'kode', 'toko_tutup'); end if;
  if s.pemilik is null then return jsonb_build_object('ok', false, 'kode', 'toko_tanpa_akun'); end if;
  if s.pemilik = a then return jsonb_build_object('ok', false, 'kode', 'toko_sendiri'); end if;
  if jsonb_typeof(p_isi) is distinct from 'array' or jsonb_array_length(p_isi) not between 1 and 40 then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end if;
  begin
    select jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.name, 'harga', p.price, 'n', x.n) order by p.id), coalesce(sum(p.price::bigint * x.n), 0) into i, t
      from (select (e->>'id')::bigint id, least(99, sum((e->>'n')::int))::int n from jsonb_array_elements(p_isi) e where (e->>'n')::int between 1 and 99 group by 1) x
      join game_shop_products p on p.id = x.id and p.shop_id = p_toko and p.active;
  exception when others then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end;
  if i is null then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end if;
  perform 1 from dolan_akun where id = a for update;   -- satu per satu per akun, supaya batas di bawah tidak bisa dilompati
  perform dolan__pesanan_hangus();
  select * into r from dolan_pesanan where akun = a and toko = p_toko and status = 'tunggu' and isi = i order by id desc limit 1; -- tombol ditekan dua kali: kode yang sama
  if not found then
    if (select count(*) from dolan_pesanan where akun = a and status = 'tunggu') >= 8
       or (select count(*) from dolan_pesanan where akun = a and toko = p_toko and dibuat > now() - interval '1 day') >= 5 then return jsonb_build_object('ok', false, 'kode', 'pesanan_penuh'); end if;
    loop
      b := gen_random_bytes(5);
      select 'DK-' || string_agg(substr(huruf, 1 + get_byte(b, g) % length(huruf), 1), '' order by g) into k from generate_series(0, 4) g;
      begin
        insert into dolan_pesanan(kode, akun, toko, isi, total) values (k, a, p_toko, i, t) returning * into r;
        exit;
      exception when unique_violation then null;       -- kebetulan sama dengan kode lain: buat lagi
      end;
    end loop;
  end if;
  return jsonb_build_object('ok', true, 'nomor', r.kode, 'total', r.total) || dolan__belanja_hitung(a, p_toko, r.total);
end $$;

create or replace function public.dolan_pesanan(p_token text) returns jsonb -- pesanan milik pembeli
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  perform dolan__pesanan_hangus();
  perform dolan__belanja_bayar(a);
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a), 'syarat', dolan__belanja_syarat(a),
    'bulan', (select coalesce(sum(koin), 0) from dolan_pesanan where akun = a and cair >= date_trunc('month', dolan__hari()::timestamp) at time zone 'Asia/Jakarta'),
    'pesanan', coalesce((select jsonb_agg(to_jsonb(x)) from (select p.id, p.kode, p.isi, p.total, p.bayar, p.status, p.koin, p.dibuat, p.diputus, p.cair, s.name as toko
      from dolan_pesanan p join game_shops s on s.id = p.toko where p.akun = a order by p.dibuat desc limit 30) x), '[]'::jsonb));
end $$;

create or replace function public.dolan_pesanan_batal(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  update dolan_pesanan set status = 'batal', diputus = now() where id = p_id and akun = a and status = 'tunggu';
  if not found then return jsonb_build_object('ok', false, 'kode', 'pesanan_selesai'); end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.dolan_lapak_pesanan(p_token text, p_toko bigint) returns jsonb -- pesanan yang masuk ke toko
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if not dolan__lapak(a, p_toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  perform dolan__pesanan_hangus();
  return jsonb_build_object('ok', true, 'beku', (select koin_beku from game_shops where id = p_toko),
    'kunjungan', (select jsonb_build_object('masuk', coalesce(sum(n) filter (where kind = 'masuk'), 0), 'misi', coalesce(sum(n) filter (where kind = 'misi'), 0),
        'pesan', coalesce(sum(n) filter (where kind = 'wa_pesan'), 0)) from game_shop_hits where shop_id = p_toko and day > dolan__hari() - 30),
    'pesanan', coalesce((select jsonb_agg(to_jsonb(x)) from (select p.id, p.kode, p.isi, p.total, p.bayar, p.status, p.koin, p.dibuat, p.diputus, p.cair, k.nama as akun,
        (p.status = 'dibayar' and p.cair is null and p.diputus > now() - interval '24 hours') as bisa_urung
      from dolan_pesanan p join dolan_akun k on k.id = p.akun where p.toko = p_toko order by (p.status = 'tunggu') desc, p.dibuat desc limit 60) x), '[]'::jsonb));
end $$;

-- Laporan toko 30 hari: hanya jumlah, tanpa nama atau data pemain. orang = pengunjung yang dihitung sekali per hari
create or replace function public.dolan_lapak_laporan(p_token text, p_toko bigint) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); awal date := dolan__hari() - 29;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if not dolan__lapak(a, p_toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  return jsonb_build_object('ok', true,
    'jumlah', (select jsonb_build_object('masuk', coalesce(sum(n) filter (where kind = 'masuk'), 0), 'misi', coalesce(sum(n) filter (where kind = 'misi'), 0), 'lihat', coalesce(sum(n) filter (where kind = 'lihat'), 0),
        'pesan', coalesce(sum(n) filter (where kind = 'wa_pesan'), 0), 'tanya', coalesce(sum(n) filter (where kind = 'wa_tanya'), 0)) from game_shop_hits where shop_id = p_toko and day >= awal),
    'orang', (select count(*) from game_shop_tamu where shop_id = p_toko and kind = 'masuk' and day >= awal),
    'harian', (select jsonb_agg(jsonb_build_object('hari', h::date, 'n', coalesce(t.n, 0)) order by h) from generate_series(awal, dolan__hari(), interval '1 day') h
      left join game_shop_hits t on t.shop_id = p_toko and t.kind = 'masuk' and t.day = h::date),
    'barang', coalesce((select jsonb_agg(to_jsonb(x)) from (select p.name as nama, sum(t.n) as n from game_shop_tamu t join game_shop_products p on p.id = t.item
      where t.shop_id = p_toko and t.kind = 'lihat' and t.day >= awal group by p.id, p.name order by sum(t.n) desc, p.id limit 10) x), '[]'::jsonb),
    'jual', (select jsonb_build_object('n', count(*), 'rp', coalesce(sum(bayar), 0)) from dolan_pesanan where toko = p_toko and status = 'dibayar' and diputus > now() - interval '30 days'));
end $$;

-- p_lunas true = sudah dibayar (p_total boleh lebih kecil dari total, tidak boleh lebih besar); false = batal, juga untuk membatalkan salah tekan sebelum 24 jam
create or replace function public.dolan_lapak_putus(p_token text, p_id bigint, p_lunas boolean, p_total bigint default null) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_pesanan; h jsonb;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  perform dolan__pesanan_hangus();
  select * into r from dolan_pesanan where id = p_id;
  if not found or not dolan__lapak(a, r.toko) then return jsonb_build_object('ok', false, 'kode', 'bukan_pemilik'); end if;
  perform 1 from game_shops where id = r.toko for update;  -- batas bulanan toko dihitung satu per satu
  select * into r from dolan_pesanan where id = p_id for update;
  if not coalesce(p_lunas, false) then
    if not (r.status = 'tunggu' or (r.status = 'dibayar' and r.cair is null and r.diputus > now() - interval '24 hours')) then return jsonb_build_object('ok', false, 'kode', 'pesanan_selesai'); end if;
    update dolan_pesanan set status = 'batal', diputus = now(), koin = 0 where id = p_id;
    return jsonb_build_object('ok', true, 'status', 'batal');
  end if;
  if r.status <> 'tunggu' then return jsonb_build_object('ok', false, 'kode', 'pesanan_selesai'); end if;
  if coalesce(p_total, r.total) not between 0 and r.total then return jsonb_build_object('ok', false, 'kode', 'total_salah'); end if;
  h := dolan__belanja_hitung(r.akun, r.toko, coalesce(p_total, r.total));
  if r.akun = a then h := '{"koin":0,"kenapa":"toko_sendiri"}'; end if;  -- toko bisa berpindah pemilik sesudah dipesan
  update dolan_pesanan set status = 'dibayar', diputus = now(), bayar = coalesce(p_total, r.total), koin = (h->>'koin')::int where id = p_id;
  return jsonb_build_object('ok', true, 'status', 'dibayar') || h;
end $$;

-- untuk admin: pasangan pembeli dan toko yang sering berulang, dan toko yang koinnya dibekukan
create or replace function public.dolan_admin_belanja(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  return jsonb_build_object('ok', true,
    'pasangan', coalesce((select jsonb_agg(to_jsonb(x)) from (select s.id as toko, s.name, k.nama as akun, count(*) as n, sum(p.koin) as koin, sum(p.bayar) as bayar
      from dolan_pesanan p join game_shops s on s.id = p.toko join dolan_akun k on k.id = p.akun
      where p.status = 'dibayar' and p.diputus > now() - interval '30 days' group by s.id, s.name, k.id, k.nama order by count(*) desc, sum(p.koin) desc limit 50) x), '[]'::jsonb),
    'toko', coalesce((select jsonb_agg(to_jsonb(x)) from (select s.id, s.name, s.koin_beku as beku,
        (select coalesce(sum(p.koin), 0) from dolan_pesanan p where p.toko = s.id and p.status = 'dibayar' and p.diputus > now() - interval '30 days') as koin
      from game_shops s where s.pemilik is not null and s.active order by s.koin_beku desc, 4 desc limit 200) x), '[]'::jsonb));
end $$;

create or replace function public.dolan_admin_beku(p_token text, p_toko bigint, p_beku boolean) returns jsonb -- yang dibekukan juga menahan koin yang belum cair
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not dolan__admin(dolan__siapa(p_token)) then return jsonb_build_object('ok', false, 'kode', 'bukan_admin'); end if;
  update game_shops set koin_beku = coalesce(p_beku, true) where id = p_toko;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- izin: hanya fungsi publik yang boleh dipanggil browser ----------
do $$
declare f record; r text;
begin
  for f in select p.oid::regprocedure::text sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname like 'dolan\_%' loop
    execute 'revoke all on function ' || f.sig || ' from public';
    foreach r in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute 'revoke all on function ' || f.sig || ' from ' || r;
        if f.proname not like 'dolan\_\_%' then execute 'grant execute on function ' || f.sig || ' to ' || r; end if;
      end if;
    end loop;
  end loop;
end $$;

notify pgrst, 'reload schema';
