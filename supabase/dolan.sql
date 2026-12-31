-- =====================================================================
-- DOLAN KEDIRI: akun, koin, misi, event dan Dolan Mart
-- =====================================================================
-- Dijalankan di proyek Supabase khusus Dolan Kediri, TERPISAH total dari Tex Avenue:
--   * tidak memakai Supabase Auth (auth.users milik Tex Avenue),
--   * tidak membaca atau mengubah tabel game_* milik Tex Avenue,
--   * semua nama di sini berawalan dolan_.
--
-- Cara pasang: buka project Supabase game > SQL Editor > tempel file ini > Run.
-- Aman dijalankan ulang: akun, koin dan barang pemain tidak dihapus, dan misi yang
-- sudah kamu ubah di database tidak ditimpa.
-- Cara menambah misi atau event: baca MISI.md.
--
-- Tabel tidak bisa disentuh langsung dari browser. Semua lewat fungsi di
-- bawah, dan harga serta hadiah dihitung di sini, bukan di browser.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- tabel ----------
create table if not exists public.dolan_akun (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null,
  nama_kunci  text not null unique,             -- huruf kecil, biar "Budi" = "budi"
  sandi       text not null,                    -- bcrypt
  pemulihan   text not null,                    -- bcrypt dari kode pemulihan
  koin        integer not null default 0 check (koin >= 0),
  total_koin  integer not null default 0,       -- total yang pernah didapat (papan juara)
  misi_beres  integer not null default 0,
  barang      text[] not null default '{}',
  pakai       jsonb not null default '{}'::jsonb,
  dibuat      timestamptz not null default now()
);
-- penampilan pemain: angka pilihan dari rupa.js, null = belum pernah memilih
alter table public.dolan_akun add column if not exists rupa jsonb;

create table if not exists public.dolan_sesi (
  token   text primary key,                     -- sha256, bukan token aslinya
  akun    uuid not null references public.dolan_akun(id) on delete cascade,
  sampai  timestamptz not null
);
create index if not exists dolan_sesi_akun on public.dolan_sesi(akun);

create table if not exists public.dolan_tempat ( -- tempat yang boleh dipakai misi, dan tujuan ojek
  nama text primary key,
  x    double precision not null,               -- koordinat game, lihat MISI.md
  z    double precision not null,
  ojek boolean not null default true            -- boleh jadi tujuan ojek acak
);

create table if not exists public.dolan_event ( -- musim atau acara: mengatur kapan misinya muncul
  id      text primary key,
  judul   text not null,
  info    text not null default '',
  pengali numeric not null default 1 check (pengali between 1 and 5), -- pengali hadiah SEMUA misi selama event
  aktif   boolean not null default true,
  mulai   timestamptz not null default now(),
  sampai  timestamptz,                          -- kosong = tanpa batas
  check (sampai is null or sampai > mulai)
);

create table if not exists public.dolan_misi (
  id     text primary key,
  hadiah integer not null check (hadiah between 0 and 1000),
  detik  integer not null default 8,            -- waktu main paling cepat yang masuk akal
  jeda   integer not null default 600           -- detik sebelum boleh diulang
);
-- isi cerita misi (kolom tambahan, supaya tabel versi lama ikut diperbarui)
alter table public.dolan_misi
  add column if not exists aktif   boolean not null default true,
  add column if not exists event   text references public.dolan_event(id) on update cascade, -- kosong = selalu ada
  add column if not exists urut    integer not null default 1000,
  add column if not exists rahasia boolean not null default false, -- baru muncul setelah kereta kuda ditemukan
  add column if not exists judul   text,
  add column if not exists nama    text,        -- nama pemberi misi
  add column if not exists info    text not null default '',
  add column if not exists buka    jsonb not null default '[]'::jsonb, -- kalimat pembuka
  add column if not exists pos     jsonb,       -- [x, z] atau "Nama Tempat"
  add column if not exists tokoh   jsonb not null default '{}'::jsonb, -- rupa pemberi misi
  add column if not exists langkah jsonb not null default '[]'::jsonb, -- jalan ceritanya
  add column if not exists bab     smallint;    -- wilayah untuk titipan harian: 1 = pusat kota, 2 sampai 4 = wilayah lain, kosong = tidak ikut

create table if not exists public.dolan_penumpang ( -- penumpang dan titipan ojek
  id      text primary key,
  nama    text not null,
  gaya    text not null default 'biasa' check (gaya in ('biasa','telat','pelan')), -- telat = ada batas waktu, pelan = jangan ngebut
  ucap    text not null,
  oceh    jsonb not null default '[]'::jsonb check (jsonb_typeof(oceh) = 'array'),
  tamat   text not null,
  titipan boolean not null default false,       -- true = barang atau hewan, bukan orang
  tokoh   jsonb not null default '{}'::jsonb check (jsonb_typeof(tokoh) = 'object'),
  aktif   boolean not null default true,
  event   text references public.dolan_event(id) on update cascade
);

create table if not exists public.dolan_barang (
  id    text primary key,
  slot  text not null check (slot in ('kaos','kostum','topi','kacamata','punggung','tangan','efek')),
  harga integer not null check (harga > 0)
);
alter table public.dolan_barang drop constraint if exists dolan_barang_slot_check; -- database lama belum kenal slot kostum
alter table public.dolan_barang add constraint dolan_barang_slot_check check (slot in ('kaos','kostum','topi','kacamata','punggung','tangan','efek'));

create table if not exists public.dolan_jalan (  -- misi yang sedang / sudah dikerjakan
  id      bigint generated always as identity primary key,
  akun    uuid not null references public.dolan_akun(id) on delete cascade,
  misi    text not null references public.dolan_misi(id),
  mulai   timestamptz not null default now(),
  selesai timestamptz,
  hadiah  integer
);
create index if not exists dolan_jalan_akun on public.dolan_jalan(akun, misi, selesai desc);

create table if not exists public.dolan_koin_log (
  id    bigint generated always as identity primary key,
  akun  uuid not null references public.dolan_akun(id) on delete cascade,
  waktu timestamptz not null default now(),
  jumlah integer not null,
  sebab text not null
);
create index if not exists dolan_koin_log_akun on public.dolan_koin_log(akun, waktu desc);

create table if not exists public.dolan_gagal (  -- percobaan sandi / kode yang salah
  id         bigint generated always as identity primary key,
  nama_kunci text not null,
  waktu      timestamptz not null default now()
);
create index if not exists dolan_gagal_nama on public.dolan_gagal(nama_kunci, waktu desc);

-- titipan harian: satu baris per akun per hari (WIB) yang ketiga tugasnya beres
create table if not exists public.dolan_harian (
  akun    uuid not null references public.dolan_akun(id) on delete cascade,
  tanggal date not null,
  waktu   timestamptz not null default now(),
  primary key (akun, tanggal)
);

-- ajak teman: satu teman hanya punya satu pengajak
alter table public.dolan_akun add column if not exists kode_ajak text unique; -- dibuat saat layar Ajak teman pertama dibuka
create table if not exists public.dolan_ajakan (
  teman    uuid primary key references public.dolan_akun(id) on delete cascade,
  pengajak uuid not null references public.dolan_akun(id) on delete cascade,
  waktu    timestamptz not null default now(),
  check (teman <> pengajak)
);
create index if not exists dolan_ajakan_pengajak on public.dolan_ajakan(pengajak, waktu desc);
create table if not exists public.dolan_ajak_gaji ( -- tahap yang syaratnya sudah terpenuhi; dibayar kosong = masih antre
  teman    uuid not null references public.dolan_ajakan(teman) on delete cascade,
  tahap    smallint not null check (tahap in (1, 2)),
  pengajak uuid not null references public.dolan_akun(id) on delete cascade,
  syarat   timestamptz not null default now(),
  dibayar  timestamptz,
  primary key (teman, tahap)
);
create index if not exists dolan_ajak_gaji_pengajak on public.dolan_ajak_gaji(pengajak, tahap, dibayar);

-- milik pemain yang tidak dibeli di Dolan Mart: motor langka, kereta kuda yang ditemukan, dan stempel
create table if not exists public.dolan_punya (
  akun  uuid not null references public.dolan_akun(id) on delete cascade,
  apa   text not null check (apa in ('jago', 'pakdhe', 'kumpeni', 'kuda', 'teladan', 'rakitan', 'sepedaku')),
  waktu timestamptz not null default now(),
  primary key (akun, apa)
);
alter table public.dolan_punya drop constraint if exists dolan_punya_apa_check; -- database lama belum kenal kendaraan rakitan
alter table public.dolan_punya add constraint dolan_punya_apa_check check (apa in ('jago', 'pakdhe', 'kumpeni', 'kuda', 'teladan', 'rakitan', 'sepedaku'));

-- motor dan sepeda rakitan: bagian yang sudah dibeli, dan yang sedang terpasang (dolan_akun.rakit)
alter table public.dolan_akun add column if not exists rakit jsonb not null default '{}'::jsonb;
create table if not exists public.dolan_rakit_punya (
  akun   uuid not null references public.dolan_akun(id) on delete cascade,
  bagian text not null,
  waktu  timestamptz not null default now(),
  primary key (akun, bagian)
);

-- rumah pemain di Griya Panji Asri dan perabot game. Satu akun satu rumah; 24 kavling per blok, blok baru dibuka sendiri
create table if not exists public.dolan_rumah (
  akun    uuid primary key references public.dolan_akun(id) on delete cascade,
  tipe    text not null check (tipe in ('kos', 't36', 't45')),
  blok    int  not null check (blok >= 0),
  kavling int  not null check (kavling between 0 and 23),
  warna   int  not null default 0 check (warna between 0 and 7),
  isi     jsonb not null default '[]',        -- [[barang, x, z, putar], ...] dalam kotak 0,5 m
  diubah  timestamptz not null default now(),
  unique (blok, kavling)
);
create table if not exists public.dolan_perabot (
  akun   uuid not null references public.dolan_akun(id) on delete cascade,
  barang text not null,
  jumlah int  not null default 1 check (jumlah between 1 and 20),
  primary key (akun, barang)
);
-- HP dalam game (hp.js): teman, blokir, ojek ke teman
alter table public.dolan_akun
  add column if not exists dewasa        boolean,                    -- kosong = belum ditanya. Tahun lahirnya tidak disimpan
  add column if not exists umur_dicek    date,
  add column if not exists jangan_ganggu boolean not null default false,
  add column if not exists terlihat      timestamptz,                -- terakhir online
  add column if not exists ruang         text;                       -- ruang siaran posisi, hanya diberikan ke teman
create table if not exists public.dolan_teman ( -- satu baris per pasangan
  a      uuid not null references public.dolan_akun(id) on delete cascade,
  b      uuid not null references public.dolan_akun(id) on delete cascade,
  dari   uuid not null,                         -- yang meminta
  status text not null default 'minta' check (status in ('minta', 'teman', 'tolak')),
  waktu  timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists dolan_teman_b on public.dolan_teman(b);
create table if not exists public.dolan_blokir (
  akun  uuid not null references public.dolan_akun(id) on delete cascade,
  siapa uuid not null references public.dolan_akun(id) on delete cascade,
  primary key (akun, siapa)
);
create table if not exists public.dolan_jemput ( -- minta ojek ke teman; titiknya hangus dalam 2 menit
  id     bigint generated always as identity primary key,
  dari   uuid not null references public.dolan_akun(id) on delete cascade,
  ke     uuid not null references public.dolan_akun(id) on delete cascade,
  status text not null default 'minta' check (status in ('minta', 'boleh', 'tolak')),
  x      double precision,
  z      double precision,
  dibuat timestamptz not null default now(),
  sampai timestamptz not null default now() + interval '2 minutes'
);
create index if not exists dolan_jemput_ke on public.dolan_jemput(ke);
create index if not exists dolan_jemput_dari on public.dolan_jemput(dari);
alter table public.dolan_teman    enable row level security;
alter table public.dolan_blokir   enable row level security;
alter table public.dolan_jemput   enable row level security;

alter table public.dolan_rumah    enable row level security;
alter table public.dolan_perabot  enable row level security;

alter table public.dolan_punya    enable row level security;
alter table public.dolan_harian   enable row level security;
alter table public.dolan_ajakan   enable row level security;
alter table public.dolan_ajak_gaji enable row level security;
alter table public.dolan_akun     enable row level security;
alter table public.dolan_sesi     enable row level security;
alter table public.dolan_misi     enable row level security;
alter table public.dolan_tempat   enable row level security;
alter table public.dolan_event    enable row level security;
alter table public.dolan_penumpang enable row level security;
alter table public.dolan_barang   enable row level security;
alter table public.dolan_jalan    enable row level security;
alter table public.dolan_koin_log enable row level security;
alter table public.dolan_rakit_punya enable row level security;
alter table public.dolan_gagal    enable row level security;
-- Sengaja tanpa policy: anon / authenticated tidak bisa baca atau tulis langsung.
do $$
declare t text; r text;
begin
  foreach t in array array['dolan_akun','dolan_sesi','dolan_misi','dolan_tempat','dolan_event','dolan_penumpang','dolan_barang','dolan_jalan','dolan_koin_log','dolan_gagal','dolan_harian','dolan_ajakan','dolan_ajak_gaji','dolan_punya','dolan_rumah','dolan_perabot','dolan_teman','dolan_blokir','dolan_jemput','dolan_rakit_punya'] loop
    execute format('revoke all on public.%I from public', t);
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute format('revoke all on public.%I from %I', t, r);
      end if;
    end loop;
  end loop;
end $$;

-- ---------- penjaga isi misi: salah tulis ditolak di sini, bukan rusak di game ----------
create or replace function public.dolan__cek_misi() returns trigger
language plpgsql set search_path = public, extensions, pg_temp as $$
declare
  s jsonb; i int := 0; d text; k text;
  wajib constant jsonb := '{"bicara":["teks"],"ke":["tempat"],"antar":["orang"],"bonceng":[],"turun":[],
    "naik":["kendaraan"],"kejar":[],"cari":["benda"],"aksi":["tombol"],"gerak":[],"gerbang":[],"cincin":["titik"],
    "jaga":["nama"],"waktu":[],"tunggu":["detik"],"pesan":["teks"],"mampir":[],"dikejar":[],"bergilir":["daftar"],"lomba":["lintas","lawan"],"penalti":["bola","gawang"]}';
begin
  if new.id in ('ojek', 'kopi', 'barista', 'pentol') then return new; end if; -- pekerjaan dan minigame punya aturan sendiri
  if new.id !~ '^[a-z0-9_]{2,40}$' then raise exception 'id misi "%" harus huruf kecil, angka atau garis bawah', new.id; end if;
  if btrim(coalesce(new.judul,'')) = '' or btrim(coalesce(new.nama,'')) = '' then raise exception 'Misi "%": judul dan nama wajib diisi', new.id; end if;
  if jsonb_typeof(new.buka) <> 'array' or jsonb_array_length(new.buka) = 0 then raise exception 'Misi "%": buka harus daftar kalimat, contoh ["Halo!", "Tolong, ya."]', new.id; end if;
  if jsonb_typeof(new.tokoh) <> 'object' then raise exception 'Misi "%": tokoh harus objek {...}', new.id; end if;
  if not dolan__titik_sah(new.pos) then raise exception 'Misi "%": pos harus [x, z] atau nama di tabel dolan_tempat', new.id; end if;
  if jsonb_typeof(new.langkah) <> 'array' or jsonb_array_length(new.langkah) = 0 then raise exception 'Misi "%": langkah harus daftar, minimal satu', new.id; end if;
  for s in select value from jsonb_array_elements(new.langkah) loop
    i := i + 1; d := s->>'do';
    if d is null or not wajib ? d then
      raise exception 'Misi "%", langkah %: "do" tidak dikenal (%). Pilihan: %', new.id, i, coalesce(d, 'kosong'), (select string_agg(x, ', ' order by x) from jsonb_object_keys(wajib) x);
    end if;
    for k in select jsonb_array_elements_text(wajib->d) loop
      if s->k is null then raise exception 'Misi "%", langkah % (%): "%" wajib diisi', new.id, i, d, k; end if;
    end loop;
    if d = 'ke' and s->>'tempat' <> 'pemberi' and not dolan__titik_sah(s->'tempat') then
      raise exception 'Misi "%", langkah %: tempat harus "pemberi", [x, z] atau nama di tabel dolan_tempat', new.id, i; end if;
    if d = 'kejar' and s->'tokoh' is null and s->'daftar' is null then raise exception 'Misi "%", langkah % (kejar): isi tokoh atau daftar', new.id, i; end if;
    if d = 'bergilir' and (jsonb_typeof(s->'daftar') <> 'array' or jsonb_array_length(s->'daftar') = 0 or exists (select 1 from jsonb_array_elements(s->'daftar') g
        where jsonb_typeof(g) <> 'array' or jsonb_array_length(g) = 0 or exists (select 1 from jsonb_array_elements(g) x where x->>'do' is null or not wajib ? (x->>'do') or x->>'do' = 'bergilir'
          or (x->>'do' = 'ke' and x->>'tempat' <> 'pemberi' and not dolan__titik_sah(x->'tempat'))))) then
      raise exception 'Misi "%", langkah % (bergilir): daftar harus berisi daftar langkah, dan tiap langkahnya harus dikenal', new.id, i; end if;
    if d = 'antar' and (jsonb_typeof(s->'orang') <> 'array' or jsonb_array_length(s->'orang') = 0) then raise exception 'Misi "%", langkah % (antar): orang harus daftar, minimal satu', new.id, i; end if;
    if d in ('ke','naik','cincin') and s ? 'kendaraan' and s->>'kendaraan' not in ('darat','motor','mobil','sport','vespa','jip','balap','pikap','angkot','becak','bus','kelinci','pemadam','kuda','heli','jetski','onthel','duatak') then
      raise exception 'Misi "%", langkah %: kendaraan "%" tidak ada', new.id, i, s->>'kendaraan'; end if;
  end loop;
  return new;
end $$;

create or replace function public.dolan__titik_sah(p jsonb) returns boolean
language sql stable set search_path = public, extensions, pg_temp as
$$ select coalesce(case jsonb_typeof(p)
     when 'string' then exists (select 1 from dolan_tempat where nama = p #>> '{}')
     when 'array' then jsonb_array_length(p) = 2 and jsonb_typeof(p->0) = 'number' and jsonb_typeof(p->1) = 'number'
     else false end, false) $$;

drop trigger if exists dolan_cek_misi on public.dolan_misi;
create trigger dolan_cek_misi before insert or update on public.dolan_misi
  for each row execute function public.dolan__cek_misi();

-- ---------- isi awal misi ----------
-- Bagian ini dibuat otomatis dari assets/misi.json oleh tools/misi_sql.mjs. Hanya mengisi
-- yang belum ada, jadi perubahanmu di database aman saat file ini dijalankan lagi.
-- <isi-misi>
insert into public.dolan_tempat (nama, x, z)
select nama, x, z from jsonb_to_recordset($isi$[
  {"nama":"Alun-Alun Kediri","x":69.8,"z":759.5},
  {"nama":"Masjid Agung","x":-45.9,"z":813.4},
  {"nama":"Dhoho Plaza","x":88.4,"z":870},
  {"nama":"Stasiun Kediri","x":312,"z":-352},
  {"nama":"Pasar Setono Betek","x":555.7,"z":327.7},
  {"nama":"Pasar Pahing","x":1170,"z":167.1},
  {"nama":"Pasar Bandar","x":-752.5,"z":-370.5},
  {"nama":"Hotel Grand Surya","x":157.6,"z":-244.5},
  {"nama":"Setono Gedong","x":-54.2,"z":-330.3},
  {"nama":"Taman Sekartaji","x":-1035.2,"z":-799.3},
  {"nama":"Dolan Mart","x":46.5,"z":23.8},
  {"nama":"Texture Coffee","x":24,"z":4},
  {"nama":"Stadion Brawijaya","x":1852,"z":-640},
  {"nama":"Taman Tirtoyoso","x":1623.6,"z":-821.9},
  {"nama":"Hutan Joyoboyo","x":2005.4,"z":-613.7},
  {"nama":"Pasar Banjaran","x":2363.5,"z":-1103.7},
  {"nama":"Terminal Lama","x":2428.4,"z":890.5},
  {"nama":"Pasar Gudang Garam","x":734.8,"z":-1352.3},
  {"nama":"Pondok Lirboyo","x":-2444.8,"z":398.7},
  {"nama":"Terminal Tamanan","x":-2764.8,"z":1628.3},
  {"nama":"Pasar Grosir","x":2329.3,"z":2564.9},
  {"nama":"Goa Selomangleng","x":-4466.8,"z":-464.7}
]$isi$::jsonb) as t(nama text, x double precision, z double precision)
on conflict (nama) do nothing;

insert into public.dolan_misi (id, hadiah, detik, jeda) values ('ojek', 0, 10, 0) on conflict (id) do nothing; -- hadiah ojek dihitung dari jarak
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('kopi', 15, 8, 120) on conflict (id) do nothing; -- minigame bikin kopi (kopi.js)
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('barista', 45, 25, 900) on conflict (id) do nothing; -- shift barista, empat pesanan (kopi.js)
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('pentol', 35, 25, 600) on conflict (id) do nothing; -- tukang pentol (pentol.js)

insert into public.dolan_misi (id, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, rahasia, tokoh, langkah)
select id, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, rahasia, tokoh, langkah from jsonb_to_recordset($isi$[
  {"id":"tahu","urut":10,"judul":"Tahu kuning naik ojek","nama":"Bu Tatik Tahu","info":"Antar tahu hangat ke tiga pelanggan yang sudah pegang nasi.","buka":["Tahu kuningku baru matang! Tiga pelanggan sudah pegang nasi, tapi belum ada lauknya.","Tolong antar, ya. Hati-hati, jangan dicicipi. Aku hitung, lho."],"hadiah":35,"detik":15,"jeda":300,"pos":[56,-88],"rahasia":false,"tokoh":{"rupa":{"shirt":"#ffd86b","style":"hijab","scarf":"#e2583e","sleeve":"long","bottom":"skirt","pants":"#8a5f86","apron":"#fff3dc"},"barang":["bando_tahu"]},"langkah":[{"do":"antar","jarak":[130,300],"teks":"Antar tahu ke pelanggan {i} dari {n}","orang":[{"nama":"Pak Joyo","tokoh":{"rupa":{"shirt":"#f2b53c","bottom":"sarong","pants":"#3f6b5a","hat":"peci","shoes":"sandal"}},"kata":["Akhirnya! Nasiku sudah dingin, tapi hatiku hangat."]},{"nama":"Bu Lastri","tokoh":{"rupa":{"shirt":"#e98a9c","style":"hijab","scarf":"#5b7fb8","bottom":"skirt","sleeve":"long","apron":"#fff3dc"}},"kata":["Wah, tahunya kuning. Seperti kaus kakiku."]},{"nama":"Mas Tomo","tokoh":{"rupa":{"shirt":"#7fb352","bottom":"short","style":"side","shoes":"sandal"},"barang":["es_teh"]},"kata":["Ini tahu? Tahu dari mana? Dari Bu Tatik, tahu!"]}]}]},
  {"id":"pecel","urut":20,"judul":"Pecel sebelum melempem","nama":"Mbok Yem","info":"Antar pecel tumpang ke Alun-Alun sebelum kerupuknya melempem.","buka":["Pecel tumpang satu, tujuannya Alun-Alun. Pembelinya Pak Lurah, orangnya sabar, kerupuknya tidak.","Kalau kerupuk melempem, aku yang malu se-Kediri. Cepat, ya!"],"hadiah":30,"detik":12,"jeda":300,"pos":[92,-322],"rahasia":false,"tokoh":{"rupa":{"shirt":"#3f8f83","style":"bun","hair":"#b9b4ae","bottom":"sarong","pants":"#7a3f3a","shoes":"sandal","apron":"#f2b53c"},"barang":["caping"]},"langkah":[{"do":"ke","tempat":[80,735],"nama":"Pak Lurah, Alun-Alun","teks":"Antar pecel sebelum kerupuknya melempem","waktu":{"laju":8,"tambah":25,"gagal":"Kerupuknya melempem. Mbok Yem menghela napas panjang."},"orang":{"nama":"Pak Lurah","tokoh":{"rupa":{"shirt":"#c79a5e","sleeve":"long","pants":"#6b5238","moustache":true,"hat":"peci"}}},"kata":["Kriuk!","Masih bunyi! Ini baru namanya pelayanan publik."]}]},
  {"id":"kucing","urut":30,"judul":"Oyen kabur lagi","nama":"Dik Salma","info":"Kejar kucing oren yang kabur karena mau dimandikan.","buka":["Huaaa! Oyen kabur! Tadi cuma mau kumandikan!","Dia suka lari kalau didekati. Kejar sambil lari, ya, Kak. Jangan pakai motor, nanti dia tambah ngambek."],"hadiah":45,"detik":12,"jeda":600,"pos":[112,-585],"rahasia":false,"tokoh":{"rupa":{"shirt":"#e98a9c","style":"bun","bottom":"skirt","pants":"#5b8fd0","build":{"h":0.72,"w":0.95}},"barang":["kc_hati"]},"langkah":[{"do":"kejar","nama":"Oyen","tokoh":{"khusus":"kucing"},"teks":"Kejar Oyen! Lari pakai Shift","cepat":7.6,"lambat":4.6,"lelah":0.12,"takut":8,"radius":34,"kata":["Oyen ketangkap! Bawa pulang ke Dik Salma."],"bawa":{"oceh":["Meong. (Artinya: ini belum selesai.)","Prrr…"]}},{"do":"ke","tempat":"pemberi","teks":"Bawa Oyen pulang ke Dik Salma","kata":["Oyen! Kamu dari mana saja?","Meong. (Artinya: dari mana-mana, dan akan ke mana-mana lagi.)"]}]},
  {"id":"ayam","urut":40,"judul":"Lima jago lepas","nama":"Pak Jago","info":"Tangkap lima ayam jago yang lepas di Pasar Bandar.","buka":["Waduh, kandangku kebuka! Lima jago keluar semua, dan mereka punya dendam pribadi sama orang pasar.","Tangkap pakai tangan, jangan pakai motor. Mereka tersinggung kalau diklakson."],"hadiah":50,"detik":8,"jeda":600,"pos":[-742,-356],"rahasia":false,"tokoh":{"rupa":{"shirt":"#c0392b","bottom":"sarong","pants":"#24406b","moustache":true,"shoes":"sandal"},"barang":["blangkon"]},"langkah":[{"do":"kejar","nama":"Ayam jago","daftar":[{"khusus":"ayam","warna":"#c8502c"},{"khusus":"ayam","warna":"#fbf6ea"},{"khusus":"ayam","warna":"#3d4658"},{"khusus":"ayam","warna":"#8a5230"},{"khusus":"ayam","warna":"#e0982a"}],"teks":"Tangkap ayam: {dapat} dari {n}","cepat":5.4,"lelah":0,"takut":5.5,"radius":26,"kata":["Petok! Dapat!","Kena! Bulunya lembut, orangnya galak.","Satu lagi masuk kandang.","Petok petok! Dia protes."]},{"do":"bicara","teks":["Lengkap! Lima jago, lima masalah.","Yang putih itu namanya Kapten. Dia titip salam."]}]},
  {"id":"sandal","urut":50,"judul":"Sandal yang tertukar","nama":"Mas Marbot","info":"Cari empat sandal jamaah yang tersebar di sekitar Masjid Agung.","buka":["Sandal jamaah hilang empat, dan semuanya sebelah kiri. Ini bukan pencuri, ini seniman.","Tolong carikan di sekitar sini. Makin dekat, angkanya makin kecil."],"hadiah":40,"detik":10,"jeda":600,"pos":[-9,820],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fafafa","sleeve":"long","bottom":"sarong","pants":"#3f6b5a","hat":"peci","shoes":"sandal"}},"langkah":[{"do":"cari","benda":"sandal","jumlah":4,"warna":["#e2583e","#5b8fd0","#f2b53c","#7fb352"],"jarak":[9,42],"teks":"Sandal {dapat} dari {n}. Yang terdekat {dekat} m","kata":["Ketemu! Masih hangat.","Sandal kiri. Kanan sudah tua.","Ini sandal atau perahu?","Ukuran 47. Hebat."]},{"do":"ke","tempat":"pemberi","teks":"Kembalikan sandalnya ke Mas Marbot","kata":["Alhamdulillah, lengkap. Pelakunya ternyata kucing oren.","Katanya cuma pinjam."]}]},
  {"id":"pocong","urut":60,"judul":"Pocong minta tumpangan","nama":"Pocong Mumun","info":"Mumun capek melompat dan mau pulang. Jangan panik.","buka":["Permisi… jangan lari dulu! Aku cuma mau numpang.","Lompat dari sini ke Pasar Bandar itu jauh, betisku pegal. Antar, ya? Aku ringan, kok."],"hadiah":60,"detik":12,"jeda":600,"pos":[-196,-262],"rahasia":false,"tokoh":{"khusus":"pocong"},"langkah":[{"do":"bonceng","nama":"Mumun","oceh":["Boing. Eh, di motor tidak usah lompat, ya? Enak.","Orang-orang kok pada lari? Aku kan sudah mandi.","Kalau ada tanjakan bilang. Aku tidak bisa pegangan.","Dingin, ya. Padahal aku sudah pakai selimut."]},{"do":"ke","tempat":[-752,-370],"nama":"Pohon beringin Mumun","teks":"Antar Mumun pulang. Dia ikut di belakangmu"},{"do":"turun"},{"do":"bicara","teks":["Boing! Sampai. Baru kali ini ada yang tidak teriak.","Kalau malam Jumat butuh teman ngobrol, panggil saja. Aku libur hari lain."]}]},
  {"id":"jaranan","urut":70,"judul":"Penari jaranan cadangan","nama":"Mbah Barong","info":"Ikuti gerakan Mbah Barong dengan tombol emote 1 sampai 4.","buka":["Penariku sakit perut kebanyakan sambal! Kamu gantikan, ya.","Lihat gerakan yang kusebut, lalu tekan emote yang sama: 1 👋, 2 👍, 3 😊, 4 💃. Enam benar dari delapan sudah kuanggap pro."],"hadiah":40,"detik":10,"jeda":600,"pos":[82,742],"rahasia":false,"tokoh":{"rupa":{"shirt":"#d63b2c","sleeve":"long","pants":"#2a2027","shoes":"sandal"},"barang":["barongan","kuda_lumping"]},"langkah":[{"do":"gerak","jumlah":8,"minimal":6,"gagal":"Benar {ok} dari {n}. Mbah Barong bilang: \"Besok latihan lagi.\""},{"do":"bicara","teks":["Benar {ok} dari {n}! Darah penari mengalir di betismu.","Besok kita pentas di hajatan. Bayarannya nasi kotak."]}]},
  {"id":"selfie","urut":80,"judul":"Juru foto dadakan","nama":"Mbak Selfi","info":"Temani Mbak Selfi berfoto di tiga tempat di sekitar Jalan Dhoho.","buka":["Kak, fotoin aku, dong! Tripod-ku patah, dan pacarku… ya, sama-sama patah.","Tiga tempat saja. Aku ikut Kakak."],"hadiah":30,"detik":10,"jeda":600,"pos":[296,-338],"rahasia":false,"tokoh":{"rupa":{"shirt":"#f08a4b","style":"long","bottom":"short","pants":"#4b6a94","bag":"#c86aa0"},"barang":["kc_hitam","fx_hati"]},"langkah":[{"do":"bonceng","nama":"Mbak Selfi","oceh":["Bajuku cocok sama aspalnya, tidak?","Fotonya jangan pas aku kedip.","Followers-ku naik satu! Oh, itu ibuku."]},{"do":"ke","tempat":[312,-345],"nama":"Stasiun Kediri","teks":"Foto 1 dari 3: Stasiun Kediri"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Menunggu kereta, atau kepastian.\""},{"do":"ke","tempat":[120,-262],"nama":"Hotel Grand Surya","teks":"Foto 2 dari 3: Hotel Grand Surya"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Checkout keranjang, bukan hotel.\""},{"do":"ke","tempat":[46.5,23.8],"nama":"Dolan Mart","teks":"Foto 3 dari 3: Dolan Mart"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Kediri, I'm in love.\""},{"do":"turun"},{"do":"bicara","teks":["Hasilnya bagus semua! Jempol Kakak cuma masuk di dua foto.","Nanti aku tag, ya. Kalau ingat."]}]},
  {"id":"manten","urut":90,"judul":"Manten kesiangan","nama":"Mas Bayu Manten","info":"Antar pengantin pria ke Masjid Agung sebelum penghulunya pulang.","buka":["Tolong! Hari ini aku nikah, dan aku ketiduran di hotel!","Penghulu sudah di Masjid Agung. Kalau aku telat, mertuaku mengganti aku sama kulkas. Naik kendaraan, ya, jangan jalan kaki!"],"hadiah":70,"detik":12,"jeda":600,"pos":[122,-236],"rahasia":false,"tokoh":{"rupa":{"shirt":"#2a2027","sleeve":"long","bottom":"sarong","pants":"#8a5230","trim":"#f2b53c"},"barang":["blangkon","fx_kembang"]},"langkah":[{"do":"bonceng","nama":"Mas Bayu","oceh":["Saya terima nikahnya… aduh, namanya siapa tadi?","Penghulunya sudah minum teh tiga gelas!","Mertua menelepon. Aku pura-pura sinyal jelek.","Kalau telat, aku pindah ke Blitar saja."]},{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan dulu, Mas Bayu ikut"},{"do":"ke","tempat":"Masjid Agung","nama":"Masjid Agung","teks":"Ngebut ke Masjid Agung!","waktu":{"laju":9,"tambah":30,"gagal":"Penghulunya pulang. Mas Bayu pindah ke Blitar."}},{"do":"turun"},{"do":"bicara","teks":["Sah? Sah! Eh, belum. Tapi sudah sampai!","Kamu kuundang makan. Rendangnya jangan diambil semua."]}]},
  {"id":"balon","urut":100,"judul":"Balon terbang semua","nama":"Om Badut Bejo","info":"Lompat dan tangkap tujuh balon sebelum hilang ke Nganjuk.","buka":["Bersin sekali, balonku lepas semua! Tujuh biji!","Mereka melayang rendah di sekitar sini. Dekati lalu lompat pakai Spasi. Yang merah agak sombong."],"hadiah":45,"detik":8,"jeda":600,"pos":[52,772],"rahasia":false,"tokoh":{"rupa":{"shirt":"#5b8fd0","pants":"#e2583e","hair":"#f2b53c","shoes":"#f2b53c"},"barang":["balon"],"khusus":"badut"},"langkah":[{"do":"cari","benda":"balon","lompat":true,"jumlah":7,"warna":["#e2392e","#f2b53c","#3f9b52","#5b8fd0","#c86aa0","#f08a4b","#8d6cc0"],"jarak":[7,34],"teks":"Balon {dapat} dari {n}. Terdekat {dekat} m, lompat!","kata":["Dapat! Jangan bersin.","Hap!","Satu balon insaf.","Lompatanmu elegan."]},{"do":"bicara","teks":["Lengkap! Sini, kutiupkan satu lagi. Hatsyi!","Aduh."]}]},
  {"id":"bakso","urut":110,"judul":"Bakso jangan tumpah","nama":"Cak Bakso","info":"Antar tiga mangkuk bakso penuh kuah. Ngebut berarti tumpah.","buka":["Gerobakku ban-nya kempes. Tiga mangkuk ini harus sampai, dan kuahnya harus ikut sampai.","Jangan ngebut, jangan nabrak, jangan lompat. Kuah habis, kamu yang jadi pentolnya."],"hadiah":45,"detik":12,"jeda":600,"pos":[46,60],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fff3dc","bottom":"short","pants":"#3d4658","shoes":"sandal","apron":"#5b8fd0","moustache":true}},"langkah":[{"do":"jaga","nama":"Kuah","batas":13,"gagal":"Kuahnya habis di jalan. Tinggal bakso garing."},{"do":"antar","jarak":[120,260],"teks":"Mangkuk {i} dari {n}","orang":[{"nama":"Mbak Rina","tokoh":{"rupa":{"shirt":"#5b8fd0","style":"bun","bottom":"skirt","pants":"#c86aa0","glasses":true}},"kata":["Slurp! Kuahnya masih ada, aku terharu."]},{"nama":"Dik Danu","tokoh":{"rupa":{"shirt":"#e2583e","bottom":"short","build":{"h":0.7,"w":0.95}},"barang":["bando_tahu"]},"kata":["Pentolnya bulat sempurna. Kamu juga."]},{"nama":"Mbah Karto","tokoh":{"rupa":{"shirt":"#f4e3c3","bottom":"sarong","moustache":true,"hair":"#cfcfcf"},"barang":["blangkon"]},"kata":["Sambalnya mana? Oh, di bajumu."]}]}]},
  {"id":"kebut","urut":120,"judul":"Kebut siang bolong","nama":"Bang Kebut","info":"Lewati delapan gerbang dari Stadion Brawijaya sebelum waktu habis.","buka":["Katanya kamu jago nyetir? Buktikan. Delapan gerbang, satu nyawa, nol rupiah.","Ambil kendaraan dulu. Hitungan mulai waktu kamu naik."],"hadiah":60,"detik":10,"jeda":600,"pos":[1716,-628],"rahasia":false,"tokoh":{"rupa":{"shirt":"#e2583e","sleeve":"long","pants":"#2a2f45","trim":"#fff"},"barang":["helm_ojek"]},"langkah":[{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan darat dulu"},{"do":"gerbang","jumlah":8,"jarak":130,"laju":12,"tambah":14,"gagal":"Waktu habis. Bang Kebut menguap."},{"do":"bicara","teks":["Sisa {sisa} detik! Rambutku sampai pindah belahan.","Kamu resmi anggota Geng Kebut. Anggotanya dua orang, termasuk kamu."]}]},
  {"id":"tuyul","urut":130,"judul":"Tuyul pencuri receh","nama":"Bu Juragan","info":"Kejar tuyul yang membawa lari kembalian di Pasar Setono Betek.","buka":["Maling! Eh, tuyul! Kembalianku dibawa lari sama anak kecil botak!","Dia lincah, tapi gampang kehabisan napas. Kejar terus, jangan kasih istirahat!"],"hadiah":55,"detik":6,"jeda":600,"pos":[542,312],"rahasia":false,"tokoh":{"rupa":{"shirt":"#8d6cc0","style":"bun","sleeve":"long","bottom":"skirt","pants":"#f2b53c","bag":"#c0392b"},"barang":["fx_koin"]},"langkah":[{"do":"kejar","nama":"Tuyul","tokoh":{"rupa":{"skin":"#cfe0b8","hair":"#cfe0b8","shirt":"#cfe0b8","bottom":"short","pants":"#fbf8ee","shoes":"sandal","trim":"#cfe0b8"},"khusus":"karung","skala":0.66},"teks":"Kejar tuyulnya!","cepat":9,"lambat":5,"lelah":0.14,"takut":10,"radius":60,"naik":true,"ejek":["Tidak kena!","Receh, receh!","Aku cuma pinjam!","Hosh… hosh… sebentar…"],"menyerah":["Ampun, Kak! Aku cuma mau beli es krim.","Ini kembaliannya. Kurang dua ratus, sudah jadi permen."]},{"do":"ke","tempat":"pemberi","teks":"Kembalikan uangnya ke Bu Juragan","kata":["Kurang dua ratus? Ya sudah, anggap parkir."]}]},
  {"id":"heli","urut":140,"judul":"Patroli udara","nama":"Kapten Surya","info":"Terbangkan helikopter lewat enam cincin dari Bandara Gudang Garam.","buka":["Pilotku cuti karena mabuk udara. Ironis.","Kamu bawa helikopternya, lewati enam cincin, lalu mendarat lagi di helipad. Naik pakai Spasi, turun pakai Shift."],"hadiah":90,"detik":15,"jeda":900,"pos":[-722,-3146],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fafafa","pants":"#24406b","hat":"cap","hatCol":"#24406b","shoes":"#2b2d35"},"barang":["kc_hitam"]},"langkah":[{"do":"naik","kendaraan":"heli","teks":"Naik ke helikopter di helipad"},{"do":"cincin","titik":[[-700,16,-3070],[-640,24,-2970],[-560,31,-2880],[-670,35,-2800],[-765,27,-2890],[-745,18,-3010]]},{"do":"ke","tempat":[-702,-3158],"pas":true,"r":17,"nama":"Helipad","teks":"Mendarat pelan di helipad","kendaraan":"heli"},{"do":"bicara","teks":["Mendarat utuh! Rekor baru untuk bulan ini.","Kalau pilotku tidak pulang, seragamnya buat kamu."]}]},
  {"id":"jetski","urut":145,"judul":"Penjaga sungai takut air","nama":"Cak Banyu","info":"Bonceng Cak Banyu naik jet ski, patroli Kali Brantas lewat sembilan gerbang air.","buka":["Aku penjaga Kali Brantas. Sudah lima tahun. Rahasia ya: aku tidak bisa berenang.","Hari ini wajib patroli sampai lewat bawah Jembatan Brawijaya. Kamu yang nyetir, aku yang merem."],"hadiah":70,"detik":45,"jeda":600,"pos":[-248.4,149.8],"rahasia":false,"tokoh":{"rupa":{"shirt":"#ff7a2a","pants":"#24406b","bottom":"short","hat":"cap","hatCol":"#ff7a2a","shoes":"sandal"}},"langkah":[{"do":"naik","kendaraan":"jetski","teks":"Naik jet ski di dermaga"},{"do":"bonceng","oceh":["Itu tadi ikan atau buaya? Jangan dijawab.","Pelan, topiku baru lunas!","Kalau aku jatuh, bilang ke ibuku aku pemberani.","Airnya masuk hidung. Rasanya seperti kopi tanpa kopi."]},{"do":"waktu","detik":200,"gagal":"Patrolinya kesorean. Buayanya sudah pulang semua."},{"do":"cincin","kendaraan":"jetski","nama":"Gerbang air","titik":[[-330,0.6,120],[-405,0.6,0],[-458,0.6,-120],[-536,0.6,-220],[-588,0.6,-390],[-628,0.6,-690],[-600,0.6,-440],[-486,0.6,-180],[-372,0.6,60]]},{"do":"ke","tempat":"pemberi","r":8,"kendaraan":"jetski","teks":"Antar Cak Banyu kembali ke dermaga"},{"do":"turun"},{"do":"bicara","teks":["Daratan! Aku rindu kamu, daratan.","Laporan patroli: sungai aman, celanaku basah. Ini bagianmu."]}]},
  {"id":"kereta","urut":150,"judul":"Kereta kencana Dewi","nama":"Dewi Sekar","info":"Antar Dewi Sekar dengan kereta kuda ke Taman Sekartaji.","buka":["Kisanak menemukan kereta kudaku! Sudah lama ia sembunyi di hutan.","Antar aku ke Taman Sekartaji. Harus naik kereta kuda. Aku pernah coba angkot, mahkotaku nyangkut di pintu."],"hadiah":100,"detik":15,"jeda":900,"pos":[45,10],"rahasia":true,"tokoh":{"rupa":{"shirt":"#3f9b52","style":"long","bottom":"skirt","pants":"#8a5230","trim":"#f2b53c"},"barang":["mahkota","fx_kembang"]},"langkah":[{"do":"bonceng","nama":"Dewi Sekar","oceh":["Dulu jalan ini sepi. Sekarang banyak yang jual es teh.","Kudanya bernama Panji. Dia suka wortel dan drama.","Rakyatku, minggir! Eh, permisi, maksudnya.","Kereta kencana kok ada klaksonnya, ya?"]},{"do":"naik","kendaraan":"kuda","teks":"Naik kereta kudanya, Dewi ikut di belakang"},{"do":"ke","tempat":[-1035,-799],"nama":"Taman Sekartaji","teks":"Antar Dewi Sekar dengan kereta kuda","kendaraan":"kuda","salah":"Dewi hanya mau turun dari kereta kuda"},{"do":"turun"},{"do":"bicara","teks":["Terima kasih, Kisanak. Perjalanan ini layak masuk relief candi.","Panji juga titip salam. Dan titip wortel."]}]},
  {"id":"koper","urut":160,"judul":"Koper isi gethuk","nama":"Mbak Peron","info":"Kumpulkan isi koper yang tumpah di Stasiun Kediri, lalu antar ke pemiliknya.","buka":["Koperku tertukar di kereta! Dibuka malah tumpah semua, isinya gethuk.","Pungut lima bungkus, ya. Pemiliknya menunggu di Hotel Grand Surya."],"hadiah":35,"detik":8,"jeda":600,"pos":[332,-366],"rahasia":false,"tokoh":{"rupa":{"shirt":"#3f8f83","style":"hijab","scarf":"#f4e3c3","sleeve":"long","pants":"#2a2d3a"}},"langkah":[{"do":"cari","benda":"🍠","jumlah":5,"jarak":[6,26],"teks":"Gethuk {dapat} dari {n}. Terdekat {dekat} m","kata":["Masih terbungkus, aman.","Belum lima menit.","Yang ini agak gepeng."]},{"do":"bicara","teks":["Lengkap lima! Titip antar, ya. Aku menunggu koperku yang asli di sini."]},{"do":"ke","tempat":"Hotel Grand Surya","teks":"Antar gethuk ke Pak Koper di Hotel Grand Surya","orang":{"nama":"Pak Koper","tokoh":{"rupa":{"shirt":"#fff3dc","pants":"#4a3b30","moustache":true,"glasses":true}}},"kata":["Baju saya mana?","Bajunya sudah berangkat ke Blitar. Gethuknya setia, ya.","Ya sudah. Besok saya rapat pakai gethuk."]}]},
  {"id":"rantang","urut":170,"judul":"Rantang untuk Lirboyo","nama":"Mbok Rantang","info":"Antar rantang sayur dari Pasar Bandar ke Pondok Lirboyo. Jangan sampai tumpah.","buka":["Anakku mondok di Lirboyo. Dia bilang kangen aku, padahal kangen rantangnya.","Tolong antar, ya. Pelan-pelan saja, tutup rantangnya suka lepas."],"hadiah":75,"detik":38,"jeda":900,"pos":[-775,-392],"rahasia":false,"tokoh":{"rupa":{"shirt":"#c86aa0","style":"bun","hair":"#8d8d8d","bottom":"sarong","pants":"#5a3a2a","apron":"#fff3dc","shoes":"sandal"}},"langkah":[{"do":"jaga","nama":"Sayur","batas":15,"gagal":"Sayurnya tumpah semua. Tinggal rantang dan penyesalan."},{"do":"ke","tempat":"Pondok Lirboyo","teks":"Antar rantang ke Pondok Lirboyo","orang":{"nama":"Kang Santri","tokoh":{"rupa":{"shirt":"#f7f7f5","hat":"peci","bottom":"sarong","pants":"#2f6b4f","shoes":"sandal"}}},"kata":["Alhamdulillah, rantang Ibu! Isinya apa?","Sayur lodeh? Yang kemarin juga lodeh.","Oh, ini yang kemarin."]}]},
  {"id":"gema","urut":180,"judul":"Gema Selomangleng","nama":"Mas Pemandu","info":"Uji gema di Goa Selomangleng, lalu bersihkan botol di sekitarnya.","buka":["Goa ini punya gema paling sopan se-Kediri. Ditanya, pasti dijawab.","Coba teriak tiga kali. Setelah itu bantu aku memungut botol, ya."],"hadiah":45,"detik":8,"jeda":900,"pos":[-4478.5,-484.3],"rahasia":false,"tokoh":{"rupa":{"shirt":"#5b7a3a","pants":"#4a4030","hat":"bucket"}},"langkah":[{"do":"aksi","tombol":"📣 HALO!","teks":"Teriak ke arah goa","besar":"HALO!","kata":"…halo… halo… lo…"},{"do":"aksi","tombol":"📣 SIAPA DI SANA?","teks":"Teriak sekali lagi","besar":"SIAPA DI SANA?","kata":"…di sana… sana… na…"},{"do":"aksi","tombol":"📣 SUDAH MAKAN?","teks":"Tanya yang penting","besar":"SUDAH MAKAN?","kata":"…belum."},{"do":"bicara","teks":["Lho. Gemanya kok lapar?","Nanti kita cari. Sekarang pungut botolnya dulu."]},{"do":"cari","benda":"🧴","jumlah":6,"jarak":[6,30],"teks":"Botol {dapat} dari {n}. Terdekat {dekat} m","kata":["Masuk karung!","Goanya ikut lega.","Yang ini isinya hujan."]},{"do":"ke","tempat":"pemberi","teks":"Kembali ke Mas Pemandu","kata":["Bersih! Oh, gemanya sudah ketemu. Itu temanku, dari tadi duduk di sebelah.","Dia titip salam. Dia masih lapar."]}]},
  {"id":"kelompok","urut":190,"judul":"Kerja kelompok","nama":"Dik Raka","info":"Kejar tiga teman sekelompok yang kabur dari tugas di SMAN 1.","buka":["Kak, tolong! Tugas kelompok dikumpulkan hari ini, dan kelompokku lari semua.","Tangkap mereka, ya. Aku jaga laptopnya. Laptopnya juga mau lari."],"hadiah":50,"detik":8,"jeda":600,"pos":[-1173.1,-725.4],"rahasia":false,"tokoh":{"rupa":{"shirt":"#f7f7f5","pants":"#7d8791","glasses":true,"build":{"h":0.93,"w":0.92}}},"langkah":[{"do":"kejar","nama":"Teman kelompok","daftar":[{"rupa":{"shirt":"#f7f7f5","pants":"#7d8791","style":"side","build":{"h":0.94,"w":0.95}}},{"rupa":{"shirt":"#f7f7f5","sleeve":"long","style":"hijab","scarf":"#f7f7f5","bottom":"skirt","pants":"#7d8791","build":{"h":0.92,"w":0.92}}},{"rupa":{"shirt":"#f7f7f5","pants":"#7d8791","build":{"h":0.96,"w":1.1}}}],"teks":"Teman kelompok: {dapat} dari {n}","cepat":6,"lambat":4.2,"lelah":0.2,"radius":30,"ejek":["Aku bagian doa!","Aku bagian semangat!","Kuotaku habis, Kak!"],"kata":["\"Iya, iya, aku bagian sampul.\"","\"Ketahuan. Aku bagian print.\"","\"Aku cuma mau beli cilok!\""]},{"do":"ke","tempat":"pemberi","teks":"Kembali ke Dik Raka","kata":["Lengkap! Sekarang kita bagi tugas.","Aku mengetik, mereka menonton aku mengetik. Seperti biasa."]}]},
  {"id":"kencan","urut":200,"judul":"Kencan buta","nama":"Mas Panji","info":"Carikan Mas Panji pasangan kencan butanya di sekitar Taman Sekartaji.","buka":["Aku janjian sama orang yang belum pernah kulihat. Katanya dia pakai baju merah.","Aku gugup. Kakak saja yang tanya, ya."],"hadiah":40,"detik":8,"jeda":600,"pos":"Taman Sekartaji","rahasia":false,"tokoh":{"rupa":{"shirt":"#24406b","pants":"#2a2027","style":"side"},"barang":["fx_kembang"]},"langkah":[{"do":"antar","jarak":[50,130],"teks":"Tanya orang berbaju merah: {i} dari {n}","orang":[{"nama":"Bu Payung","tokoh":{"rupa":{"shirt":"#c0392b","style":"bun","bottom":"skirt","pants":"#4a3b30"}},"kata":["Kencan buta? Bukan, saya jual payung.","Kalau kencannya gagal, biasanya hujan. Saya tunggu di sini."]},{"nama":"Pak Merah","tokoh":{"rupa":{"shirt":"#c0392b","pants":"#26282c","moustache":true}},"kata":["Saya memang pakai merah, tapi saya sudah punya cucu.","Bilang ke dia, sabar."]},{"nama":"Mbak Ratna","tokoh":{"rupa":{"shirt":"#c0392b","style":"hijab","scarf":"#f4e3c3","sleeve":"long","bottom":"skirt","pants":"#5a2030"}},"kata":["Iya, aku yang janjian! Namanya siapa? Panji?","Panji anaknya Bude Sri? Itu sepupuku!"]}]},{"do":"ke","tempat":"Taman Sekartaji","teks":"Kabari Mas Panji","kata":["Sepupuku?! Pantas fotonya mirip Bude.","Ya sudah, sekalian arisan keluarga. Terima kasih, Kak."]}]},
  {"id":"suporter","urut":210,"judul":"Suporter salah jalan","nama":"Cak Suporter","info":"Bonceng suporter yang nyasar dari Terminal Lama ke Stadion Brawijaya.","buka":["Kak, stadion sebelah mana? Aku turun di terminal yang salah, tapi semangatnya sudah benar.","Bonceng, ya. Aku nyanyi, Kakak yang nyetir."],"hadiah":75,"detik":40,"jeda":900,"pos":"Terminal Lama","rahasia":false,"tokoh":{"rupa":{"shirt":"#6a3fa0","pants":"#26282c"}},"langkah":[{"do":"bonceng","nama":"Cak Suporter","oceh":["Ayo, ayo, ayo! Lupa lanjutannya.","Peluitnya sudah bunyi! Oh, itu tukang parkir.","Aku sudah hafal semua nama pemain cadangan."]},{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan dulu, Cak Suporter ikut"},{"do":"ke","tempat":"Stadion Brawijaya","teks":"Antar Cak Suporter ke Stadion Brawijaya","waktu":{"laju":8,"tambah":40,"gagal":"Pertandingannya selesai. Cak Suporter ikut pulang bareng penonton."},"kata":["Sampai! Lho, kok sepi?","Oalah, mainnya besok. Ya sudah, aku dapat tempat paling depan."]}]},
  {"id":"mbahbecak","urut":220,"judul":"Mbah naik becak","nama":"Mbah Karto","info":"Antar Mbah Karto naik becak dari Setono Gedong ke Pasar Setono Betek.","buka":["Dulu aku narik becak tiga puluh tahun. Sekarang gantian, aku yang duduk di depan.","Becaknya sudah kusiapkan. Pelan saja, aku yang jadi klaksonnya."],"hadiah":55,"detik":14,"jeda":900,"pos":[-60,-338],"rahasia":false,"tokoh":{"rupa":{"shirt":"#f4e3c3","bottom":"sarong","pants":"#5a3a2a","hair":"#cfcfcf","moustache":true,"shoes":"sandal"},"barang":["blangkon"]},"langkah":[{"do":"naik","kendaraan":"becak","teks":"Naik becak yang disiapkan Mbah Karto"},{"do":"bonceng","nama":"Mbah Karto","oceh":["Kiri kosong! Eh, itu tembok.","Dulu jalan ini masih sawah. Atau aku salah jalan.","Tring tring! Itu aku, bukan belnya."]},{"do":"ke","tempat":"Pasar Setono Betek","kendaraan":"becak","salah":"Mbah Karto maunya naik becak","teks":"Antar Mbah Karto ke Pasar Setono Betek","kata":["Sampai! Ongkosnya kupotong diskon mantan tukang becak.","Lho, aku ke sini mau beli apa, ya?"]}]},
  {"id":"trayek","urut":230,"judul":"Angkot terakhir","nama":"Cak Trayek","info":"Gantikan sopir angkot: dari Terminal Tamanan ke Lirboyo, lalu ke Pasar Bandar.","buka":["Aku sakit perut, padahal masih ada dua penumpang. Kakak bisa nyetir angkot?","Aturannya satu: kalau ada yang bilang kiri, berhenti. Kalau bilang kanan, dia bingung."],"hadiah":110,"detik":60,"jeda":1200,"pos":"Terminal Tamanan","rahasia":false,"tokoh":{"rupa":{"shirt":"#f08a4b","pants":"#3d4658","shoes":"sandal","hat":"cap"}},"langkah":[{"do":"naik","kendaraan":"angkot","teks":"Naik angkot milik Cak Trayek"},{"do":"bonceng","nama":"Bu Guru","tokoh":{"rupa":{"shirt":"#8a6f4a","style":"hijab","scarf":"#5a4632","sleeve":"long","bottom":"skirt","pants":"#4a3b30","glasses":true}},"oceh":["Jangan ngebut. Saya bawa nilai ulangan.","Duduknya geser sedikit. Oh, saya sendirian."]},{"do":"ke","tempat":"Pondok Lirboyo","kendaraan":"angkot","salah":"Penumpang menunggu di angkot","teks":"Antar Bu Guru ke Lirboyo naik angkot","siapa":"Bu Guru","kata":["Kiri, Pir! Wah, pas sekali berhentinya. Nilaimu delapan.","Yang dua lagi hilang di tikungan."]},{"do":"bonceng","nama":"Pak Pisang","tokoh":{"rupa":{"shirt":"#7fb352","bottom":"short","pants":"#3d4658","shoes":"sandal","moustache":true}},"oceh":["Pisangnya jangan diduduki. Itu juga penumpang.","Kiri, Pir! Eh, sudah lewat. Terus saja."]},{"do":"ke","tempat":"Pasar Bandar","kendaraan":"angkot","salah":"Penumpang menunggu di angkot","teks":"Antar Pak Pisang ke Pasar Bandar naik angkot","siapa":"Pak Pisang","kata":["Kiri, Pir! Nah, sekarang benar.","Ongkosnya pisang boleh? Bercanda. Setengah bercanda."]},{"do":"turun"}]},
  {"id":"kernet","urut":240,"judul":"Kernet dadakan","nama":"Pak Sopir Bus","info":"Bawa bus kota dari Terminal Lama ke Stadion Brawijaya, lalu ke Stasiun Kediri.","buka":["Kernetku pulang kampung, dan aku baru sadar: selama ini dia yang hafal jalannya.","Kamu yang nyetir, ya. Kalau ada yang tanya AC, bilang jendelanya bisa dibuka."],"hadiah":135,"detik":80,"jeda":1200,"pos":"Terminal Lama","rahasia":false,"tokoh":{"rupa":{"shirt":"#5b8fd0","sleeve":"long","pants":"#26282c","hat":"cap","hatCol":"#24406b","moustache":true}},"langkah":[{"do":"naik","kendaraan":"bus","teks":"Naik bus milik Pak Sopir"},{"do":"bonceng","nama":"Bu Kipas","tokoh":{"rupa":{"shirt":"#c86aa0","style":"bun","bottom":"skirt","pants":"#5a3a5a","glasses":true}},"oceh":["Pir, AC-nya mana? Oh, ini jendela.","Aku duduk di belakang sopir, biar kelihatan penting.","Busnya besar. Belokannya jangan ikut kecil."]},{"do":"ke","tempat":"Stadion Brawijaya","kendaraan":"bus","salah":"Penumpang menunggu di bus","teks":"Antar penumpang bus ke Stadion Brawijaya","siapa":"Bu Kipas","kata":["Sampai! Kipasku tidak kepakai, anginnya sudah dari jendela.","Lho, kernetnya mana? Oh, merangkap. Hemat, ya."]},{"do":"bonceng","nama":"Pak Koper","tokoh":{"rupa":{"shirt":"#d8c49a","sleeve":"long","pants":"#4a3b30","hat":"peci"}},"oceh":["Keretaku jam tiga. Sekarang jam berapa? Jangan dijawab.","Koperku satu kursi sendiri. Dia mabuk darat.","Kalau lihat rel, berarti sudah dekat. Atau sudah salah."]},{"do":"ke","tempat":"Stasiun Kediri","kendaraan":"bus","salah":"Penumpang menunggu di bus","teks":"Antar Pak Koper ke Stasiun Kediri naik bus","siapa":"Pak Koper","kata":["Pas! Keretanya belum datang, jadi yang telat bukan aku.","Bilang ke Pak Sopir: kernet barunya lebih hafal jalan daripada dia."]},{"do":"turun"}]},
  {"id":"tk","urut":250,"judul":"Rombongan TK","nama":"Bu Guru Tini","info":"Antar rombongan TK naik kereta kelinci. Es krimnya jangan sampai tumpah.","buka":["Dua puluh anak, dua puluh es krim, satu guru. Doakan saya.","Tolong setirkan kereta kelincinya, ya. Pelan-pelan, semuanya pegang es krim."],"hadiah":60,"detik":15,"jeda":900,"pos":[1612,-934],"rahasia":false,"tokoh":{"rupa":{"shirt":"#7fb352","style":"hijab","scarf":"#f2b53c","sleeve":"long","bottom":"skirt","pants":"#3f6b5a","glasses":true}},"langkah":[{"do":"naik","kendaraan":"kelinci","teks":"Naik kereta kelinci"},{"do":"bonceng","nama":"Bu Guru Tini","oceh":["Bu, Dimas pipis.","Dimas yang mana?","Semua.","Anak-anak, itu bukan kelinci. Itu mesin."]},{"do":"jaga","nama":"Es krim","batas":6,"gagal":"Es krimnya jatuh semua. Dua puluh anak menangis dengan nada yang sama."},{"do":"ke","tempat":"Hutan Joyoboyo","kendaraan":"kelinci","salah":"Anak-anak menunggu di kereta kelinci","teks":"Antar rombongan ke Hutan Joyoboyo, pelan-pelan","siapa":"Bu Guru Tini","kata":["Turun dulu, anak-anak. Yang mau pipis, angkat tangan.","Turunkan tangannya, Dimas. Bu Guru sudah tahu."]},{"do":"ke","tempat":"Stadion Brawijaya","kendaraan":"kelinci","salah":"Anak-anak menunggu di kereta kelinci","teks":"Antar rombongan ke Stadion Brawijaya, pelan-pelan","siapa":"Bu Guru Tini","kata":["Sampai! Saya hitung dulu. Delapan belas, sembilan belas, dua puluh satu.","Dua puluh satu? Ya sudah, lebih baik daripada kurang."]},{"do":"turun"}]},
  {"id":"damkar","urut":260,"judul":"Panggilan damkar","nama":"Pak Damkar","info":"Setir mobil damkar ke Pasar Setono Betek. Ada cincin yang tidak mau lepas.","buka":["Panggilan darurat! Bukan kebakaran, cincin nyangkut di jari.","Sopirku lagi menurunkan kucing dari pohon. Kamu yang setir, ya."],"hadiah":50,"detik":16,"jeda":900,"pos":"Alun-Alun Kediri","rahasia":false,"tokoh":{"rupa":{"shirt":"#2a2f45","sleeve":"long","pants":"#2a2f45","hat":"cap","hatCol":"#c4161c","shoes":"#26282c"}},"langkah":[{"do":"naik","kendaraan":"pemadam","teks":"Naik mobil damkar"},{"do":"bonceng","nama":"Pak Damkar","oceh":["Minggu ini: tiga cincin, dua kucing, satu sarang tawon.","Slangnya lima puluh meter. Jarinya lima senti.","Tetap tenang. Yang boleh panik cuma cincinnya."]},{"do":"ke","tempat":"Pasar Setono Betek","kendaraan":"pemadam","salah":"Pak Damkar menunggu di mobil damkar","teks":"Setir mobil damkar ke Pasar Setono Betek","waktu":{"laju":9,"tambah":45,"gagal":"Cincinnya lepas sendiri sebelum kita sampai. Pak Damkar kecewa."},"orang":{"nama":"Bu Cincin","tokoh":{"rupa":{"shirt":"#e98a9c","style":"bun","bottom":"skirt","pants":"#5a3a2a","apron":"#fff3dc"}}},"siapa":"Pak Damkar","kata":["Sudah pakai sabun, Bu?","Kata ibunya: sudah, Pak. Sabunnya ikut nyangkut.","Beres! Cincinnya lepas, jarinya masih lima."]},{"do":"turun"}]},
  {"id":"lidah","urut":270,"judul":"Juri lidah","nama":"Pak Lidah","info":"Jadi mata untuk juri kuliner yang lidahnya sedang sariawan.","buka":["Saya juri kuliner. Lidah saya sudah mencicipi seluruh Kediri. Sekarang dia sariawan.","Tolong masuk ke satu tempat makan, lihat tiga menunya, lalu lapor. Saya yang menulis nilainya."],"hadiah":50,"detik":25,"jeda":86400,"pos":[88,895],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fff3dc","bottom":"long","pants":"#3d4658","glasses":true,"moustache":true}},"langkah":[{"do":"mampir","lihat":3,"jenis":"kuliner","teks":"Lihat {butuh} menu di {toko}"},{"do":"ke","tempat":"pemberi","teks":"Lapor ke Pak Lidah"},{"do":"bicara","teks":["{barang}? Bagus. Tulis saja: rasanya seperti kelihatannya.","Lidah saya setuju. Dia tidak bisa membantah."]}]},
  {"id":"lupa","urut":280,"judul":"Kado Pak Lupa","nama":"Pak Lupa","info":"Bantu Pak Lupa mencari ide kado yang seharusnya dibeli bertahun-tahun lalu.","buka":["Istri saya minta kado. Dia sudah bilang mau apa. Saya mengangguk. Saya tidak mendengar.","Tolong lihat empat barang di satu toko, lalu sebutkan. Siapa tahu wajah saya ingat."],"hadiah":50,"detik":25,"jeda":86400,"pos":[37,766],"rahasia":false,"tokoh":{"rupa":{"shirt":"#7a9ec4","bottom":"long","pants":"#5a4636","style":"side","glasses":true}},"langkah":[{"do":"mampir","lihat":4,"jenis":"bebas","teks":"Lihat {butuh} barang di {toko}"},{"do":"ke","tempat":"pemberi","teks":"Kembali ke Pak Lupa"},{"do":"bicara","teks":["{barang}! Itu yang dia minta. Tahun 2019.","Sekarang saya tinggal ingat ulang tahunnya kapan."]}]},
  {"id":"kempling","urut":290,"judul":"Bebek yang Tercerai","nama":"Cak Kempling","info":"Tagih empat onderdil yang dipinjam tetangga, lalu uji motornya lewat gerbang. Langkah pertama menuju Jago 150.","buka":["Ini Jago 150. Dua tak, 150 kosong, dulu paling ditakuti sekecamatan.","Sekarang tinggal rangka. Onderdilnya dipinjam tetangga. Pinjamnya tahun lalu, balikinnya kapan-kapan."],"hadiah":75,"detik":70,"jeda":86400,"pos":"Pasar Banjaran","rahasia":false,"tokoh":{"rupa":{"shirt":"#3f4c63","bottom":"long","pants":"#2b2d35","style":"short","apron":"#5a4636"}},"langkah":[{"do":"antar","teks":"Tagih onderdil ke {nama} ({i} dari {n})","jarak":[90,220],"orang":[{"nama":"Pak Sepuh","kata":["Karburator? Oh, ini. Saya pakai buat tempat pensil."]},{"nama":"Bu Jamu","kata":["Knalpotnya enak buat corong. Tapi ya sudah, ambil."]},{"nama":"Mas Kos","kata":["Busi itu? Kukira gantungan kunci."]},{"nama":"Mbak Laundry","kata":["Rantainya sudah saya cuci. Pakai pewangi."]}]},{"do":"ke","tempat":"pemberi","teks":"Bawa onderdilnya ke Cak Kempling"},{"do":"bicara","teks":["Lengkap! Sebentar. Baut sisa tiga, berarti normal.","Coba lewat gerbang di jalan itu. Kalau ada yang copot, catat jatuhnya di mana."],"siapa":"Cak Kempling"},{"do":"naik","kendaraan":"duatak","teks":"Naik motor dua tak buat uji jalan"},{"do":"gerbang","jumlah":7,"laju":11,"tambah":18,"gagal":"Kelamaan. Mesinnya keburu dingin."},{"do":"ke","tempat":"pemberi","teks":"Kembali ke Cak Kempling"},{"do":"bicara","teks":["Mantap! Suaranya sampai sini. Dan sampai rumah Pak RT.","Kalau kamu rajin ngojek dua puluh kali, motor ini boleh dibalik nama. Lihat di Garasi."],"siapa":"Cak Kempling"}]},
  {"id":"napaktilas","urut":300,"judul":"Napak Tilas Pakdhe","nama":"Pakdhe Romantis","info":"Bonceng Pakdhe naik vespa ke tempat-tempat pacarannya dulu. Pelan saja, kenangannya gampang jatuh.","buka":["Dulu saya pacaran naik vespa keliling Kediri. Bensin seliter, cukup sampai jadian.","Tolong antar saya lewat tempat-tempat itu lagi. Budhe jangan sampai tahu."],"hadiah":70,"detik":80,"jeda":86400,"pos":"Taman Tirtoyoso","rahasia":false,"tokoh":{"rupa":{"shirt":"#a9552f","bottom":"long","pants":"#5a4636","hat":"blangkon","glasses":true,"moustache":true}},"langkah":[{"do":"naik","kendaraan":"vespa","teks":"Naik vespa dulu. Pakdhe tidak mau yang lain"},{"do":"bonceng","oceh":["Budhe di belakang? Mana mungkin. Eh, itu siapa?","Dulu jalan ini masih sepi. Yang ramai jantung saya.","Pelan. Umur saya tidak ada suku cadangnya."]},{"do":"jaga","nama":"Kenangan","batas":14,"gagal":"Kenangannya tercecer di jalan. Pakdhe turun sambil cemberut."},{"do":"ke","tempat":"Stadion Brawijaya","teks":"Antar Pakdhe ke Stadion Brawijaya","kendaraan":"vespa","kata":["Di sini saya pertama kali menggandeng tangannya. Alasannya takut hilang.","Eh, vespa hijau itu dari tadi ikut terus."],"siapa":"Pakdhe Romantis"},{"do":"ke","tempat":"Pasar Pahing","teks":"Antar Pakdhe ke Pasar Pahing","kendaraan":"vespa","kata":["Di sini saya membelikannya cincin. Batunya hilang seminggu kemudian. Cintanya tidak."],"siapa":"Pakdhe Romantis"},{"do":"ke","tempat":"Alun-Alun Kediri","teks":"Antar Pakdhe ke Alun-Alun","kendaraan":"vespa"},{"do":"turun"},{"do":"bicara","teks":["Sudah kuduga! Dari tadi kuikuti naik vespa!"],"siapa":"Budhe"},{"do":"bicara","teks":["Lho, Bu? Tempat terakhir ini memang mau kutunjukkan ke kamu."],"siapa":"Pakdhe Romantis"},{"do":"bicara","teks":["Ya sudah. Belikan es degan. Dua. Untukku semua."],"siapa":"Budhe"}]},
  {"id":"kumpeni","urut":310,"judul":"Onthel Kumpeni","nama":"Mbah Arsip","info":"Cari satu bagian sepeda tua. Setiap hari ada satu petunjuk baru, sembilan bagian semuanya.","buka":["Sepeda kakek saya dulu dibongkar supaya tidak disita kumpeni. Terlalu semangat, dibongkar jadi sembilan.","Saya cuma sanggup membaca satu petunjuk per hari. Kacamatanya gantian sama istri."],"hadiah":45,"detik":15,"jeda":72000,"pos":"Setono Gedong","rahasia":false,"tokoh":{"rupa":{"shirt":"#e8dfc8","bottom":"sarong","pants":"#4a3b2c","glasses":true,"hair":"#d9d5cc"}},"langkah":[{"do":"bergilir","daftar":[[{"do":"bicara","teks":["Bel sepedanya dipakai penjual bumbu buat memanggil pembeli."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Pasar Setono Betek","teks":"Cari bel sepeda di Pasar Setono Betek"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari belnya di sekitar sini. {dekat} m lagi","kata":"Dapat belnya!"},{"do":"bicara","siapa":"Warga","teks":["Kring! Ini belnya. Penjual bumbunya sekarang tepuk tangan saja."]}],[{"do":"bicara","teks":["Lampunya tertinggal di loket. Dulu kakek saya naik sepeda sambil mengejar kereta."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Stasiun Kediri","teks":"Cari lampu sepeda di Stasiun Kediri"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari lampunya di sekitar sini. {dekat} m lagi","kata":"Dapat lampunya!"},{"do":"bicara","siapa":"Warga","teks":["Lampunya ketemu di barang temuan. Tertulis: 1941, belum diambil."]}],[{"do":"bicara","teks":["Sadelnya dipajang di lobi, dikira karya seni."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Hotel Grand Surya","teks":"Cari sadel sepeda di Hotel Grand Surya"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari sadelnya di sekitar sini. {dekat} m lagi","kata":"Dapat sadelnya!"},{"do":"bicara","siapa":"Warga","teks":["Sadelnya boleh dibawa. Tamunya baru sadar itu bukan patung."]}],[{"do":"bicara","teks":["Rantainya jadi jemuran di belakang pasar."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Pasar Pahing","teks":"Cari rantai sepeda di Pasar Pahing"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari rantainya di sekitar sini. {dekat} m lagi","kata":"Dapat rantainya!"},{"do":"bicara","siapa":"Warga","teks":["Rantainya lepas dari jemuran. Dua handuk ikut, sudah dikembalikan."]}],[{"do":"bicara","teks":["Pedalnya dipakai mengganjal lapak di seberang kali."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Pasar Bandar","teks":"Cari pedal sepeda di Pasar Bandar"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari pedalnya di sekitar sini. {dekat} m lagi","kata":"Dapat pedalnya!"},{"do":"bicara","siapa":"Warga","teks":["Pedalnya dapat. Lapaknya sekarang miring sedikit, katanya lebih artistik."]}],[{"do":"bicara","teks":["Dinamonya dititipkan ke penjaga sandal, dan lupa diambil sejak zaman dulu."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Masjid Agung","teks":"Cari dinamo sepeda di Masjid Agung"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari dinamonya di sekitar sini. {dekat} m lagi","kata":"Dapat dinamonya!"},{"do":"bicara","siapa":"Warga","teks":["Dinamonya dibungkus koran lama. Beritanya masih hangat, waktu itu."]}],[{"do":"bicara","teks":["Setangnya dipakai suporter jadi tiang bendera."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Stadion Brawijaya","teks":"Cari setang sepeda di Stadion Brawijaya"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari setangnya di sekitar sini. {dekat} m lagi","kata":"Dapat setangnya!"},{"do":"bicara","siapa":"Warga","teks":["Setangnya kembali. Benderanya pindah ke gagang sapu."]}],[{"do":"bicara","teks":["Bannya jadi ayunan di taman."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Taman Sekartaji","teks":"Cari ban sepeda di Taman Sekartaji"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari bannya di sekitar sini. {dekat} m lagi","kata":"Dapat bannya!"},{"do":"bicara","siapa":"Warga","teks":["Bannya sudah turun. Anak-anak setuju, asal diganti perosotan."]}],[{"do":"bicara","teks":["Yang terakhir, rangkanya. Kakek menyembunyikannya di goa, supaya tidak disita kumpeni."],"siapa":"Mbah Arsip"},{"do":"ke","tempat":"Goa Selomangleng","teks":"Cari rangka sepeda di Goa Selomangleng"},{"do":"cari","benda":"🔧","jumlah":1,"jarak":[4,22],"teks":"Cari rangkanya di sekitar sini. {dekat} m lagi","kata":"Dapat rangkanya!"},{"do":"bicara","siapa":"Warga","teks":["Rangkanya masih utuh! Kakekmu menyembunyikannya terlalu pintar."]}]]},{"do":"pesan","teks":"Bagiannya disimpan Mbah Arsip. Hitungannya ada di Garasi."}]},
  {"id":"pakpol","urut":320,"judul":"Dikejar Pak Pol","nama":"Mbak Bensin","info":"Ada motor polisi yang dari tadi mengejarmu. Kabur atau berhenti, terserah.","buka":["Mas, Mbak, sudah isi bensin? Bagus. Soalnya ada Pak Pol dari tadi teriak-teriak ke arahmu.","Aku tidak tahu salahmu apa. Kalau aku jadi kamu, aku mulai mengingat-ingat."],"hadiah":60,"detik":20,"jeda":43200,"pos":"Terminal Lama","rahasia":false,"tokoh":{"rupa":{"shirt":"#c8313a","bottom":"long","pants":"#2b2d35","style":"pony","hat":"cap","hatCol":"#c8313a"}},"langkah":[{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan apa saja"},{"do":"dikejar","teks":"Kabur dari Pak Pol, atau berhenti baik-baik"},{"do":"bicara","teks":["Akhirnya! Hah. Hah. Sebentar, napas dulu.","Dompetmu jatuh dari tadi, Dik!","Isinya masih utuh. Dua ribu dan kartu anggota perpustakaan."],"siapa":"Pak Pol"}]},
  {"id":"renangpagora","urut":330,"judul":"Lomba renang Pagora","nama":"Coach Kecipak","info":"Dua kali panjang kolam Pagora melawan tiga perenang. Finis pertama yang menang.","buka":["Kolamnya kosong, peluitnya ada. Tinggal satu lajur, dan itu lajurmu.","Dua kali panjang kolam. Shift untuk ngebut, tapi napasmu ada batasnya. Atur, jangan dihabiskan di depan."],"hadiah":90,"detik":24,"jeda":900,"pos":[2115.4,-763.4],"rahasia":false,"tokoh":{"rupa":{"shirt":"#e8443a","pants":"#26282c","bottom":"short","hat":"cap","hatCol":"#ffffff"}},"langkah":[{"do":"lomba","lintas":"pagora","bolak":2,"juara":1,"gagal":"Finis nomor {juara} dari {n}. Napasnya dihemat dulu, ngebutnya di belakang.","lawan":[{"nama":"Dimas Gaya Batu","laju":2.05,"tokoh":{"rupa":{"shirt":"#2f6fb5","pants":"#1f2a44","bottom":"short"}}},{"nama":"Mbak Lumba","laju":2.45,"tokoh":{"rupa":{"shirt":"#3f8f83","style":"bun","pants":"#26282c","sleeve":"long","bottom":"long"}}},{"nama":"Pak RT","laju":2.2,"tokoh":{"rupa":{"shirt":"#f2b53c","pants":"#5a4636","bottom":"short","moustache":true}}}]},{"do":"bicara","teks":["Juara satu dalam {detik} detik! Pak RT minta tanding ulang. Katanya tadi pemanasan."]}]},
  {"id":"bebek","urut":340,"judul":"Bebek karet lepas","nama":"Mas Penjaga Kolam","info":"Ambil delapan bebek karet yang hanyut di kolam Tirtoyoso.","buka":["Bebek karetnya lepas semua, sekandang. Delapan ekor, dan tidak ada yang mau menepi.","Aku yang jaga kolam, tapi bajuku baru disetrika. Kamu saja yang nyebur."],"hadiah":50,"detik":12,"jeda":900,"pos":[1810.4,-806.6],"rahasia":false,"tokoh":{"rupa":{"shirt":"#f08a4b","pants":"#2b4a78","bottom":"short","hat":"bucket"}},"langkah":[{"do":"cari","benda":"🦆","jumlah":8,"kolam":"tirtoyoso","teks":"Bebek {dapat} dari {n}. Terdekat {dekat} m, nyebur!","kata":["Kwek!","Yang ini pura-pura tidur.","Dapat, licin.","Bebek ini sudah hafal gaya dada."]},{"do":"ke","tempat":"pemberi","teks":"Naik dari kolam, antar bebeknya ke Mas Penjaga"},{"do":"bicara","teks":["Lengkap delapan. Sembilan, dengan kamu yang basah kuyup."]}]},
  {"id":"penalti","urut":350,"judul":"Lima penalti","nama":"Cak Kiper","info":"Cetak minimal tiga gol dari lima tendangan di Stadion Brawijaya.","buka":["Sudah sepuluh tahun gawang ini kujaga. Kebobolannya tidak kuhitung, supaya tetap semangat.","Lima tendangan. Tiga masuk, kamu menang. Ikut aku ke titik putih di sisi selatan."],"hadiah":70,"detik":15,"jeda":900,"pos":[1839.6,-654.5],"rahasia":false,"tokoh":{"rupa":{"shirt":"#7fb352","sleeve":"long","pants":"#26282c","bottom":"short"}},"langkah":[{"do":"ke","tempat":[1802,-661],"nama":"Gerbang merah stadion","teks":"Masuk stadion lewat gerbang merah","r":3,"pas":true},{"do":"ke","tempat":[1759.6,-624.5],"nama":"Titik penalti","teks":"Jalan ke titik penalti di sisi selatan","r":3,"pas":true},{"do":"penalti","bola":[1759.6,-626.2],"gawang":[1757.8,-615.3],"jumlah":5,"minimal":3,"kiper":{"rupa":{"shirt":"#7fb352","sleeve":"long","pants":"#26282c","bottom":"short"}},"ejek":["Sudah kubaca arahnya.","Itu tadi pemanasan.","Gawangnya sengaja kubesarkan, lho."],"gagal":"Cuma {gol} gol dari {n}. Cak Kiper joget di garis gawang."},{"do":"bicara","teks":["{gol} gol dari {n}. Oke, kuakui. Tapi yang dua itu silau."],"siapa":"Cak Kiper"}]},
  {"id":"joging","urut":360,"judul":"Lomba lari Joyoboyo","nama":"Bu Senam","info":"Satu putaran lintasan joging Hutan Joyoboyo, sekitar 520 meter. Kalahkan dua lawan.","buka":["Satu putaran, lewat bawah jembatan tajuk, balik lagi ke sini. Yang jalan kaki kusuruh ulang.","Pak Tono bilang lututnya sakit. Jangan percaya, dia bilang begitu tiap minggu."],"hadiah":80,"detik":50,"jeda":900,"pos":[1876.5,-466],"rahasia":false,"tokoh":{"rupa":{"shirt":"#c86aa0","sleeve":"long","style":"hijab","scarf":"#2f6f78","bottom":"long","pants":"#2b2d35"}},"langkah":[{"do":"lomba","lintas":[[1872,-470],[1890,-464],[1912,-462],[1930,-476],[1945,-500],[1958,-522],[1972,-545],[1985,-567],[1991,-590],[1982,-612],[1983,-632],[1973,-648],[1952,-654],[1935,-647],[1930,-631],[1931,-612],[1922,-594],[1900,-586],[1878,-583],[1870,-564],[1872,-545],[1875,-520],[1868,-495],[1872,-470]],"juara":1,"gagal":"Finis nomor {juara} dari {n}. Tahan Shift supaya lari.","lawan":[{"nama":"Pak Tono","laju":7.5,"tokoh":{"rupa":{"shirt":"#5b8fd0","pants":"#26282c","bottom":"short","glasses":true}}},{"nama":"Mbak Maraton","laju":7.8,"tokoh":{"rupa":{"shirt":"#f2b53c","pants":"#26282c","style":"pony","bottom":"long"}}}]},{"do":"bicara","teks":["{detik} detik! Pak Tono langsung ingat lututnya."]}]},
  {"id":"masinis","urut":370,"judul":"Masinis kecil","nama":"Adik Gerbong","info":"Antar anak yang tergila-gila kereta melihat lokomotif tua dan peron Stasiun Kediri.","buka":["Kak, di depan stasiun ada lokomotif tua, namanya C1140! Ibu bilang boleh lihat asal ada yang menemani.","Habis itu ke peron, ya. Aku mau dadah ke masinisnya."],"hadiah":40,"detik":14,"jeda":600,"pos":[311,-349],"rahasia":false,"tokoh":{"rupa":{"shirt":"#2b4a78","pants":"#26282c","bottom":"short","build":{"h":0.7,"w":0.95},"hat":"cap","hatCol":"#e2583e"}},"langkah":[{"do":"bonceng","nama":"Adik Gerbong","oceh":["Tuuut! Tuuut! Itu aku, bukan keretanya.","Stasiun ini dibuka tahun 1882, Kak. Kakekku saja belum lahir.","Kalau besar aku mau jadi masinis. Atau jadi keretanya."]},{"do":"ke","tempat":[310.6,-352.5],"nama":"Lokomotif C1140","teks":"Temani melihat lokomotif C1140 di depan stasiun","pas":true,"r":4},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Foto Adik Gerbong dengan lokomotif","foto":true,"besar":"CEKREK!","kata":"Keretanya diam, adiknya yang tidak."},{"do":"ke","tempat":[340,-356],"nama":"Peron","teks":"Antar ke peron lewat pintu stasiun","pas":true,"r":4},{"do":"aksi","tombol":"👋 Dadah!","teks":"Lambaikan tangan ke masinis","besar":"TUUUT!","kata":"Masinisnya membalas."},{"do":"ke","tempat":[311,-349],"nama":"Ibu","teks":"Kembalikan ke ibunya di depan stasiun","pas":true,"r":4,"orang":{"nama":"Ibu Gerbong","tokoh":{"rupa":{"shirt":"#3f6b5a","style":"hijab","scarf":"#f4e3c3","sleeve":"long","bottom":"skirt"}}},"kata":["Terima kasih, ya. Semalam dia tidur sambil bilang tuuut."]},{"do":"turun"}]},
  {"id":"menara","urut":380,"judul":"Kerja bakti di bawah menara","nama":"Pak Takmir","info":"Bantu menyapu halaman Pondok Wali Barokah, lalu lihat Menara Asmaul Husna dari dekat.","buka":["Sore ini banyak tamu. Halaman kami penuh daun, padahal pohonnya cuma satu.","Bantu kumpulkan enam tumpuk daun, ya. Setelah itu kuajak melihat menara dari dekat."],"hadiah":50,"detik":14,"jeda":900,"pos":[1583.8,80],"rahasia":false,"tokoh":{"rupa":{"shirt":"#ffffff","sleeve":"long","bottom":"sarong","pants":"#3f6b5a","hat":"peci"}},"langkah":[{"do":"cari","benda":"🍂","jumlah":6,"jarak":[5,24],"teks":"Tumpuk daun {dapat} dari {n}. Terdekat {dekat} m","kata":["Masuk karung.","Bersih.","Satu tumpuk lagi beres."]},{"do":"ke","tempat":[1589.1,-1.7],"nama":"Menara Asmaul Husna","teks":"Jalan ke halaman menara di utara masjid","pas":true,"r":4},{"do":"aksi","tombol":"📸 Foto menara","teks":"Geser layar ke atas untuk melihat puncaknya, lalu foto","foto":true,"besar":"99 METER","kata":"Sembilan puluh sembilan, sama dengan jumlah Asmaul Husna."},{"do":"bicara","teks":["Terima kasih sudah membantu. Halaman bersih, tamu pun betah."]}]},
  {"id":"bibit","urut":390,"judul":"Bibit dari Pak Babinsa","nama":"Pak Babinsa","info":"Antar bibit pohon dari Kodim 0809 ke Hutan Joyoboyo, lalu tanam tiga batang.","buka":["Pagi. Ada bibit trembesi yang harus ditanam hari ini di Hutan Joyoboyo.","Bawa pelan, daunnya masih muda. Setelah ditanam, laporkan jumlahnya."],"hadiah":75,"detik":35,"jeda":900,"pos":[1935,-996],"rahasia":false,"tokoh":{"rupa":{"shirt":"#5f6b3f","sleeve":"long","bottom":"long","pants":"#4d5634","hat":"cap","hatCol":"#4d5634","shoes":"#1d1d1f"}},"langkah":[{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan darat, bibitnya ikut"},{"do":"jaga","nama":"Bibit","batas":15,"gagal":"Bibitnya rontok kena angin. Ambil lagi, bawa lebih pelan."},{"do":"ke","tempat":[1882,-446],"nama":"Gerbang Hutan Joyoboyo","teks":"Antar bibit ke gerbang Hutan Joyoboyo","pas":true,"r":8},{"do":"ke","tempat":[1886,-497],"nama":"Lubang tanam 1","teks":"Lubang tanam 1 dari 3","pas":true,"r":3},{"do":"aksi","tombol":"🌱 Tanam","teks":"Tanam bibitnya","besar":"SATU!","kata":"Tegak."},{"do":"ke","tempat":[1905,-520],"nama":"Lubang tanam 2","teks":"Lubang tanam 2 dari 3","pas":true,"r":3},{"do":"aksi","tombol":"🌱 Tanam","teks":"Tanam bibitnya","besar":"DUA!","kata":"Sedikit miring, tapi niatnya lurus."},{"do":"ke","tempat":[1888,-531],"nama":"Lubang tanam 3","teks":"Lubang tanam 3 dari 3","pas":true,"r":3},{"do":"aksi","tombol":"🌱 Tanam","teks":"Tanam bibitnya","besar":"TIGA!","kata":"Tinggal disiram hujan."},{"do":"bicara","teks":["Tiga batang tertanam, diterima. Sepuluh tahun lagi kita berteduh di sana."],"siapa":"Pak Babinsa lewat telepon"}]}
]$isi$::jsonb) as t(id text, urut int, judul text, nama text, info text, buka jsonb, hadiah int, detik int, jeda int, pos jsonb, rahasia boolean, tokoh jsonb, langkah jsonb)
on conflict (id) do update set urut = excluded.urut, judul = excluded.judul, nama = excluded.nama, info = excluded.info, buka = excluded.buka, hadiah = excluded.hadiah, detik = excluded.detik, jeda = excluded.jeda, pos = excluded.pos, rahasia = excluded.rahasia, tokoh = excluded.tokoh, langkah = excluded.langkah
  where dolan_misi.judul is null; -- hanya baris dari versi lama yang belum punya cerita

insert into public.dolan_penumpang (id, nama, gaya, ucap, oceh, tamat, titipan, tokoh)
select id, nama, gaya, ucap, oceh, tamat, titipan, tokoh from jsonb_to_recordset($isi$[
  {"id":"mbah_darmo","nama":"Mbah Darmo","gaya":"pelan","ucap":"Le, Nduk, antarkan Mbah. Pelan-pelan saja, gigi palsu Mbah agak longgar.","oceh":["Zaman Mbah dulu, jalan ini masih sawah.","Alon-alon waton kelakon.","Lho, gigiku mana? Oh, masih."],"tamat":"Matur nuwun. Gigi Mbah utuh.","titipan":false,"tokoh":{"rupa":{"shirt":"#f4e3c3","bottom":"sarong","pants":"#7a3f3a","hat":"peci","hair":"#d8d8d8","moustache":true,"shoes":"sandal"}}},
  {"id":"rara_telat","nama":"Rara Telat","gaya":"telat","ucap":"Kak, tolong! Lima menit lagi gerbang ditutup. Aku sudah telat tiga hari berturut-turut!","oceh":["Aku sarapan di jalan, ya.","Kalau ditanya, bilang ban bocor.","PR-ku ketinggalan. Lanjut saja!"],"tamat":"Masih kebuka! Kakak pahlawan!","titipan":false,"tokoh":{"rupa":{"shirt":"#fafafa","bottom":"skirt","pants":"#8d99a8","style":"long","bag":"#e2583e"}}},
  {"id":"bu_arisan","nama":"Bu Arisan","gaya":"biasa","ucap":"Mas, Mbak, antar ke arisan. Giliranku yang dapat, jangan sampai telat!","oceh":["Kemarin Bu Yanti beli kulkas dua pintu.","Eh, jangan bilang siapa-siapa, ya.","Rem dulu! Itu tadi ada diskon panci."],"tamat":"Nanti kalau dapat, kubelikan es. Kalau ingat.","titipan":false,"tokoh":{"rupa":{"shirt":"#c9586a","style":"hijab","scarf":"#f0c9a8","bottom":"skirt","pants":"#8a5f86","sleeve":"long","bag":"#f2b53c"}}},
  {"id":"mas_gamer","nama":"Mas Gamer","gaya":"biasa","ucap":"Bro, antar pulang. Jangan lewat polisi tidur, aku lagi war.","oceh":["Push! Push! Bukan kamu, timku.","Sinyal hilang! Mundur dikit!","Lag dikit, bukan salahmu."],"tamat":"Kalah juga. Tapi ojeknya bintang lima.","titipan":false,"tokoh":{"rupa":{"shirt":"#2a2f45","pants":"#3d4658","hair":"#1d1512"},"barang":["kc_hitam","es_teh"]}},
  {"id":"mr_bob","nama":"Mr. Bob","gaya":"biasa","ucap":"Hello! Saya mau cari tahu kuning. Tahu yang mana? Tahu saja, kata orang.","oceh":["Everybody say \"monggo\". Who is Monggo?","Jalan ini bagus sekali, very mulus!","Saya sudah bisa bahasa Jawa: enak tenan!"],"tamat":"Matur nuwun, my friend!","titipan":false,"tokoh":{"rupa":{"shirt":"#f2b53c","bottom":"short","pants":"#9a7a55","skin":"#f3c9a8","hair":"#d9a54a","hat":"bucket","build":{"h":1.08,"w":1.02}},"barang":["ransel"]}},
  {"id":"mbak_ratna_koplo","nama":"Mbak Ratna Koplo","gaya":"telat","ucap":"Mas, Mbak, aku manggung sebentar lagi! Penontonnya sudah goyang, penyanyinya belum datang!","oceh":["Tes, tes, satu dua tiga. Suaraku aman.","Tarik, Mas! Maksudku gasnya.","Kendangnya sudah bunyi dari sini!"],"tamat":"Tepat waktu! Hak e, hak e!","titipan":false,"tokoh":{"rupa":{"shirt":"#c86aa0","style":"long","bottom":"skirt","pants":"#8d6cc0","sleeve":"long"},"barang":["kc_hati","fx_kembang"]}},
  {"id":"pak_tani_slamet","nama":"Pak Tani Slamet","gaya":"biasa","ucap":"Nak, antar ke pasar. Ini cabaiku, harganya lagi lebih mahal dari motormu.","oceh":["Cabainya jangan sampai jatuh. Satu biji seribu.","Kalau mata pedas, itu bukan sedih.","Musim hujan bagus buat padi, jelek buat jemuran."],"tamat":"Ini kukasih satu cabai. Simpan di brankas.","titipan":false,"tokoh":{"rupa":{"shirt":"#5a5f52","pants":"#3d4658","shoes":"sandal","moustache":true},"barang":["caping","besek"]}},
  {"id":"astronot_nyasar","nama":"Astronot Nyasar","gaya":"biasa","ucap":"Permisi, ini bulan? Kok ada yang jual pecel?","oceh":["Gravitasi di sini kuat sekali.","Houston, kami melewati tukang bakso.","Satu langkah kecil, dua lubang jalan."],"tamat":"Misi berhasil. Kembali ke orbit. Atau ke kos.","titipan":false,"tokoh":{"rupa":{"shirt":"#f2f2f2","sleeve":"long","pants":"#e6e6e6","shoes":"#d0d4d8"},"khusus":"astronot"}},
  {"id":"robot_kardus","nama":"Robot Kardus","gaya":"biasa","ucap":"BIP. BUP. Aku ikut lomba kostum. Jangan lewat hujan. Aku kardus.","oceh":["BIP. Baterai: dua kerupuk.","BUP. Mataku melorot. Lanjut saja.","Kardus bekas kulkas. Premium."],"tamat":"BIP. Terima kasih. Ini koin, bukan baut.","titipan":false,"tokoh":{"rupa":{"shirt":"#c79a5e","sleeve":"long","pants":"#b58548"},"khusus":"kardus"}},
  {"id":"badut_cemberut","nama":"Badut Cemberut","gaya":"telat","ucap":"Aku badut ulang tahun. Anaknya sudah nangis duluan, dan aku belum datang!","oceh":["Aku lucu, lho. Percaya, ya.","Hidungku asli. Bohong.","Balonnya jangan ditusuk helm."],"tamat":"Hore! Anaknya nangis lagi, tapi ketawa.","titipan":false,"tokoh":{"rupa":{"shirt":"#f2b53c","pants":"#8d6cc0","hair":"#e2583e","trim":"#3f8f83","shoes":"#e2583e"},"barang":["balon","fx_koin"],"khusus":"badut"}},
  {"id":"mbak_kun","nama":"Mbak Kun","gaya":"biasa","ucap":"Hihihi… antar aku pulang, ya. Capek terbang, anginnya kencang.","oceh":["Hihihi. Maaf, kebiasaan.","Lihat spion? Jangan.","Rambutku kena angin. Sampo berapa, ya?"],"tamat":"Hihihi. Kalau butuh teman jaga malam, panggil saja.","titipan":false,"tokoh":{"rupa":{"shirt":"#f7f7f2","sleeve":"long","style":"long","bottom":"skirt","pants":"#f7f7f2","skin":"#e6eee2","hair":"#141014"}}},
  {"id":"kambing_pak_slamet","nama":"Kambing Pak Slamet","gaya":"biasa","ucap":"Pak Slamet titip kambing. Tulisannya: \"Antar, jangan dimakan. Dia suka makan karcis.\"","oceh":["Mbeeek!","Mbek. (Dia makan stikermu.)","Mbeeek mbek! Katanya belok kiri."],"tamat":"Mbek! Diterima dengan selamat, minus satu stiker.","titipan":true,"tokoh":{"khusus":"kambing"}},
  {"id":"kiriman_galon","nama":"Kiriman Galon","gaya":"pelan","ucap":"Bu Kos titip galon. Katanya anak kos sudah minum air es batu.","oceh":["Blub.","Blub blub. (Airnya goyang.)","Blub. Galonnya melirik tikungan."],"tamat":"Anak kos selamat. Mereka langsung masak mi.","titipan":true,"tokoh":{"khusus":"galon"}},
  {"id":"peri_gigi","nama":"Peri Gigi","gaya":"biasa","ucap":"Sayapku cuma hiasan, jadi naik ojek. Ada gigi yang harus dijemput!","oceh":["Kamu sikat gigi, kan? Aku tahu, lho.","Gigi hari ini harganya naik.","Pegangan! Eh, aku yang pegangan."],"tamat":"Cling! Senyummu dapat bonus.","titipan":false,"tokoh":{"rupa":{"shirt":"#ffd1dd","style":"bun","bottom":"skirt","pants":"#c86aa0"},"barang":["sayap","mahkota"]}},
  {"id":"mas_kurir","nama":"Mas Kurir","gaya":"biasa","ucap":"Bro, motorku mogok. Sekali-sekali kurir diantar kurir.","oceh":["Belok situ! Eh, itu jalan buntu. Pengalaman.","Aku biasa di depan, ternyata di belakang ngeri.","Bintang limanya jangan lupa. Kebalik, ya?"],"tamat":"Sesama aspal, matur nuwun!","titipan":false,"tokoh":{"rupa":{"shirt":"#3f9b52","sleeve":"long","pants":"#3d4658"},"barang":["helm_ojek"]}},
  {"id":"dik_bimo","nama":"Dik Bimo","gaya":"biasa","ucap":"Kak, antar beli layangan. Uangku pas, cuma kurang ongkosnya. Ayah yang bayar!","oceh":["Kakak bisa standing? Jangan, ya. Kata Ayah.","Kak, awan itu mirip nasi goreng.","Sudah sampai? Sudah sampai? Sudah?"],"tamat":"Hore! Layanganku gambar tahu!","titipan":false,"tokoh":{"rupa":{"shirt":"#fafafa","bottom":"short","pants":"#c0392b","build":{"h":0.72,"w":0.95},"bag":"#5b8fd0"}}},
  {"id":"pakdhe_penyamar","nama":"Pakdhe Penyamar","gaya":"biasa","ucap":"Ssst. Aku lagi menyamar. Jangan bilang aku Pak RT sebelah.","oceh":["Bersikap biasa. Jangan lambai-lambai.","Itu tadi istriku. Tunduk!","Kumisku asli, sebelah."],"tamat":"Kamu tidak pernah melihatku. Terima kasih, dari bukan siapa-siapa.","titipan":false,"tokoh":{"rupa":{"shirt":"#3d4658","sleeve":"long","pants":"#2a2f45","moustache":true,"hat":"cap","hatCol":"#2a2f45"},"barang":["kc_hitam"]}},
  {"id":"atlet_renang","nama":"Atlet Renang","gaya":"telat","ucap":"Lombanya sebentar lagi mulai, dan aku malah latihan di Brantas! Cepat!","oceh":["Aku sudah pemanasan sambil dibonceng.","Kalau hujan aku senang.","Kacamata ini anti debu juga, ternyata."],"tamat":"Byur! Doakan juara!","titipan":false,"tokoh":{"rupa":{"shirt":"#5b8fd0","bottom":"short","pants":"#24406b","shoes":"sandal"},"barang":["kc_renang"]}},
  {"id":"mas_barongan","nama":"Mas Barongan","gaya":"biasa","ucap":"Grrr! Maaf, topengnya susah dilepas. Antar aku ke tempat pentas.","oceh":["Grrr! Itu tadi batuk.","Aku tidak bisa lihat. Lurus saja, ya?","Kudaku ikut, tidak bayar, kan?"],"tamat":"Grrr! Artinya terima kasih.","titipan":false,"tokoh":{"rupa":{"shirt":"#d63b2c","sleeve":"long","pants":"#2a2027"},"barang":["barongan","kuda_lumping"]}},
  {"id":"bu_payung","nama":"Bu Payung","gaya":"pelan","ucap":"Jangan ngebut, ya. Terakhir kali aku ngebut sambil bawa payung, aku mendarat di Nganjuk.","oceh":["Angin! Pelan!","Payung ini sudah tiga kali terbang.","Kulit saya sensitif sama matahari dan mantan."],"tamat":"Mendarat dengan selamat. Tidak di Nganjuk.","titipan":false,"tokoh":{"rupa":{"shirt":"#3f8f83","style":"hijab","scarf":"#c9586a","sleeve":"long","bottom":"skirt","pants":"#4a4f86"},"barang":["payung"]}}
]$isi$::jsonb) as t(id text, nama text, gaya text, ucap text, oceh jsonb, tamat text, titipan boolean, tokoh jsonb)
on conflict (id) do nothing;
-- </isi-misi>

-- ---------- acara musiman ----------
-- Awalan id (tahun_baru, hari_jadi, agustusan) menentukan hiasan kota di acara.js. Hanya mengisi yang belum ada.
-- Tahun depan: salin barisnya dengan tahun dan tanggal baru.
insert into public.dolan_event (id, judul, info, pengali, mulai, sampai) values
  ('tahun_baru_2027', 'Tahun Baru di Kediri', 'Semua hadiah misi naik setengah. Malam hari ada kembang api di Alun-Alun.', 1.5, '2026-12-27 00:00+07', '2027-01-04 00:00+07'),
  ('hari_jadi_2027',  'Hari Jadi Kota Kediri', 'Kota berulang tahun 27 Juli. Semua hadiah misi naik setengah.', 1.5, '2027-07-24 00:00+07', '2027-08-01 00:00+07'),
  ('agustusan_2027',  'Agustusan', 'Merdeka! Semua hadiah misi naik setengah.', 1.5, '2027-08-10 00:00+07', '2027-08-21 00:00+07')
on conflict (id) do nothing;

insert into public.dolan_misi (id, event, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, tokoh, langkah) values
  ('terompet_2027', 'tahun_baru_2027', 1, 'Terompet jangan sampai telat', 'Cak Tet', 'Kumpulkan terompet yang terbang tertiup angin, lalu antar ke dua pemesan.',
   '["Terompet kertasku diterbangkan angin! Lima biji, padahal sudah dipesan orang.", "Tolong kumpulkan, lalu antar. Tahun baru tidak bisa diundur."]',
   50, 20, 600, '[92, 733]',
   '{"rupa": {"shirt": "#5b8fd0", "pants": "#3d4658", "shoes": "sandal", "hat": "bucket", "moustache": true}}',
   '[{"do": "cari", "benda": "🎺", "jumlah": 5, "jarak": [9, 40], "teks": "Terompet {dapat} dari {n}. Yang terdekat {dekat} m", "kata": ["Teeet! Masih bunyi.", "Agak penyok, malah merdu.", "Ini sudah sempat dicoba burung.", "Satu lagi selamat.", "Lengkap!"]},
     {"do": "antar", "jarak": [60, 160], "teks": "Terompet {i} dari {n} untuk {nama}", "orang": [
       {"nama": "Dik Rafi", "tokoh": {"rupa": {"shirt": "#e2583e", "bottom": "short"}, "skala": 0.78}, "kata": ["Teeet! Mama pasti senang sekali."]},
       {"nama": "Bu RT", "tokoh": {"rupa": {"shirt": "#c86aa0", "style": "hijab", "scarf": "#fff3dc", "bottom": "skirt"}}, "kata": ["Buat warga satu gang. Tidurnya nanti saja, bareng-bareng."]}]},
     {"do": "ke", "tempat": "pemberi", "teks": "Lapor ke Cak Tet"},
     {"do": "bicara", "teks": ["Beres sebelum jam dua belas! Matur nuwun.", "Selamat tahun baru. Resolusiku tetap sama: terompetnya diikat."]}]'),
  ('tumpeng_2027', 'hari_jadi_2027', 1, 'Tumpeng ulang tahun kota', 'Bu Lurah Yati', 'Bawa tumpeng dari Setono Gedong ke Alun-Alun tanpa ambruk.',
   '["Kotanya ulang tahun, tumpengnya setinggi harapan warga.", "Antar ke Alun-Alun, ya. Jangan ngebut. Tumpeng ambruk itu namanya nasi kuning."]',
   60, 25, 600, '[-50, -318]',
   '{"rupa": {"shirt": "#8a3a4a", "style": "hijab", "scarf": "#f2b53c", "bottom": "skirt", "pants": "#5a3a2a"}}',
   '[{"do": "jaga", "nama": "Tumpeng", "batas": 13, "gagal": "Tumpengnya ambruk. Sekarang resmi jadi nasi kuning."},
     {"do": "ke", "tempat": "Alun-Alun Kediri", "nama": "Panggung Hari Jadi", "teks": "Bawa tumpeng ke Alun-Alun, pelan saja", "orang": {"nama": "Pak Camat", "tokoh": {"rupa": {"shirt": "#d8c49a", "sleeve": "long", "hat": "peci", "moustache": true}}}},
     {"do": "bicara", "siapa": "Pak Camat", "teks": ["Utuh! Pucuknya masih menunjuk langit.", "Sugeng ambal warsa, Kediri. Pidatoku kupotong, biar cepat makan."]}]'),
  ('pinang_2027', 'agustusan_2027', 1, 'Hadiah panjat pinang', 'Mas Karang Taruna', 'Lompat dan ambil hadiah lomba yang tergantung.',
   '["Pohon pinangnya batal dilicinkan, olinya habis buat motor.", "Hadiahnya sudah telanjur digantung. Lompat, ambil enam, lalu balik ke sini."]',
   55, 20, 600, '[92, 733]',
   '{"rupa": {"shirt": "#d3281e", "pants": "#fffaf0", "shoes": "sandal"}}',
   '[{"do": "cari", "benda": "🎁", "jumlah": 6, "jarak": [9, 40], "lompat": true, "teks": "Hadiah {dapat} dari {n}. Lompat! Yang terdekat {dekat} m", "kata": ["Dapat panci!", "Dapat ember. Selalu ember.", "Handuk bergambar naga!", "Sandal, tapi sebelah.", "Kipas angin mini!", "Sabun colek satu renteng!"]},
     {"do": "ke", "tempat": "pemberi", "teks": "Bawa hadiahnya ke Mas Karang Taruna"},
     {"do": "bicara", "teks": ["Merdeka! Enam-enamnya selamat.", "Embernya buat kamu. Bercanda, buat lomba balap karung."]}]')
on conflict (id) do nothing;
-- titik lama Stadion Brawijaya ada di dalam bangunan; hanya dipindah kalau belum pernah diubah pemilik
update public.dolan_tempat set x = 1852, z = -640 where nama = 'Stadion Brawijaya' and x = 1763 and z = -657.6;
-- Goa Selomangleng: titiknya dulu di taman pinggir jalan, sekarang di kaki tangga goa dan di mulut goa
update public.dolan_tempat set x = -4466.8, z = -464.7 where nama = 'Goa Selomangleng' and x = -4431.4 and z = -383.2;
update public.dolan_misi set pos = '[-4478.5, -484.3]' where id = 'gema' and pos = '[-4377.6, -375.9]'::jsonb;

-- wilayah misi (bab 1 sampai 4 di Buku Dolan, kerja.js); hanya diisi kalau masih kosong.
-- Pinggir kota sengaja tidak ikut: terlalu jauh untuk tugas harian.
update public.dolan_misi m set bab = b.bab from (values
  (1, array['tahu','pecel','jaranan','balon','sandal','bakso']),
  (2, array['selfie','manten','kucing','jetski','koper','mbahbecak']),
  (3, array['ayam','pocong','kencan','kelompok','rantang','trayek']),
  (4, array['kebut','tuyul','suporter','kernet','tk','damkar'])) as b(bab, isi)
  where m.id = any(b.isi) and m.bab is null;

-- ---------- daftar barang (id dan harga harus sama dengan busana.js) ----------
insert into public.dolan_barang (id, slot, harga) values
  ('kaos_dolan',   'kaos',    60),
  ('kaos_tahu',    'kaos',   140),
  ('kaos_slg',     'kaos',   160),
  ('kaos_jaranan', 'kaos',   180),
  ('jersey_ungu',  'kaos',   360),
  ('batik',        'kaos',   450),
  ('tenun_ikat',   'kaos',   500),
  ('jaket_ojek',     'kaos',   450),
  ('flanel',         'kaos',   360),
  ('hoodie',         'kaos',   450),
  ('varsity',        'kaos',   600),
  ('kaos_band',      'kaos',   600),
  ('setelan_krem',   'kaos',   660),
  ('beskap',         'kaos',   840),
  ('kebaya',         'kaos',   840),
  ('rompi_jins',     'kaos',   840),
  ('rompi_pendekar', 'kaos',   900),
  ('jaket_kulit',    'kaos',  1050),
  ('setelan_panji',  'kaos',  1050),
  ('seragam_jurus',  'kaos',  1200),
  ('jubah_senja',    'kaos',  2400),
  ('caping',       'topi',    40),
  ('bando_tahu',   'topi',   130),
  ('blangkon',     'topi',   150),
  ('helm_ojek',    'topi',   180),
  ('helm_batok',   'topi',    40),
  ('helm_bogo',    'topi',   360),
  ('helm_full',    'topi',   600),
  ('barongan',     'topi',   540),
  ('mahkota',      'topi',  2000),
  ('kc_hitam',     'kacamata',    45),
  ('kc_hati',      'kacamata',    55),
  ('kc_renang',    'kacamata',    60),
  ('ransel',       'punggung',   170),
  ('besek',        'punggung',   390),
  ('sayap',        'punggung',  1050),
  ('es_teh',       'tangan',    30),
  ('balon',        'tangan',    50),
  ('payung',       'tangan',   140),
  ('kuda_lumping', 'tangan',   660),
  ('fx_kembang',   'efek',   480),
  ('fx_hati',      'efek',   480),
  ('fx_koin',      'efek',   900),
  ('kos_ayam',     'kostum',  3200),
  ('kos_kambing',  'kostum',  3200),
  ('kos_kucing',   'kostum',  3600),
  ('kos_galon',    'kostum',  3600),
  ('kos_pocong',   'kostum',  4800)
on conflict (id) do update set slot = excluded.slot, harga = excluded.harga;

-- ---------- pembantu (tidak dibuka ke browser) ----------
create or replace function public.dolan__hash(p text) returns text
language sql immutable set search_path = public, extensions, pg_temp as
$$ select encode(digest(p, 'sha256'), 'hex') $$;

create or replace function public.dolan__siapa(p_token text) returns uuid
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select akun from dolan_sesi where token = dolan__hash(coalesce(p_token, '')) and sampai > now() $$;

create or replace function public.dolan__kartu(p_akun uuid) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('nama', nama, 'koin', koin, 'total', total_koin, 'misi', misi_beres,
                             'barang', to_jsonb(barang), 'pakai', pakai, 'rupa', rupa, 'rakit', rakit,
                             'ajak', (select coalesce(sum(jumlah), 0) from dolan_koin_log where akun = p_akun and sebab like 'ajak:%'), -- gaji ajakan sejauh ini
                             'belanja', (select coalesce(sum(jumlah), 0) from dolan_koin_log where akun = p_akun and sebab like 'belanja:%'), -- koin dari belanja di toko sejauh ini
                             'punya', (select coalesce(jsonb_agg(apa order by waktu, apa), '[]') from dolan_punya where akun = p_akun), -- motor langka dan stempel
                             'selesai', (select coalesce(jsonb_object_agg(misi, n), '{}'::jsonb) from -- berapa kali tiap misi beres: pangkat dan Buku Dolan
                                          (select misi, count(*) n from dolan_jalan where akun = p_akun and hadiah is not null group by misi) s))
     from dolan_akun where id = p_akun $$;

create or replace function public.dolan__sesi(p_akun uuid) returns text
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare t text := encode(gen_random_bytes(32), 'hex');
begin
  delete from dolan_sesi where sampai < now();
  insert into dolan_sesi(token, akun, sampai) values (dolan__hash(t), p_akun, now() + interval '60 days');
  -- paling banyak 8 perangkat per akun
  delete from dolan_sesi where token in (
    select token from dolan_sesi where akun = p_akun order by sampai desc offset 8);
  return t;
end $$;

create or replace function public.dolan__kode() returns text
language sql volatile set search_path = public, extensions, pg_temp as
$$ select upper(substr(h,1,4) || '-' || substr(h,5,4) || '-' || substr(h,9,4))
     from (select encode(gen_random_bytes(6), 'hex') h) x $$;

create or replace function public.dolan__terkunci(p_kunci text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select count(*) >= 5 from dolan_gagal where nama_kunci = p_kunci and waktu > now() - interval '15 minutes' $$;

-- ---------- daftar / masuk / keluar ----------
create or replace function public.dolan_daftar(p_nama text, p_sandi text, p_koin_tamu integer default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare n text := btrim(regexp_replace(coalesce(p_nama,''), '\s+', ' ', 'g')); a uuid; k text; modal int;
begin
  if n !~ '^[A-Za-z0-9 _.]{3,16}$' then return jsonb_build_object('ok', false, 'kode', 'nama_aneh'); end if;
  if length(coalesce(p_sandi,'')) < 6 or octet_length(p_sandi) > 72 then return jsonb_build_object('ok', false, 'kode', 'sandi_pendek'); end if;
  if (select count(*) from dolan_akun where dibuat > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'kode', 'ramai');
  end if;
  k := dolan__kode();
  modal := least(greatest(coalesce(p_koin_tamu, 0), 0), 100);
  insert into dolan_akun(nama, nama_kunci, sandi, pemulihan, koin, total_koin)
    values (n, lower(n), crypt(p_sandi, gen_salt('bf', 8)), crypt(k, gen_salt('bf', 8)), modal, modal)
    on conflict (nama_kunci) do nothing returning id into a;
  if a is null then return jsonb_build_object('ok', false, 'kode', 'nama_dipakai'); end if;
  if modal > 0 then insert into dolan_koin_log(akun, jumlah, sebab) values (a, modal, 'bawaan tamu'); end if;
  return jsonb_build_object('ok', true, 'token', dolan__sesi(a), 'pemulihan', k, 'akun', dolan__kartu(a));
end $$;

create or replace function public.dolan_masuk(p_nama text, p_sandi text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare kunci text := lower(btrim(regexp_replace(coalesce(p_nama,''), '\s+', ' ', 'g'))); r dolan_akun;
begin
  if dolan__terkunci(kunci) then return jsonb_build_object('ok', false, 'kode', 'terkunci'); end if;
  select * into r from dolan_akun where nama_kunci = kunci;
  if r.id is null or r.sandi <> crypt(coalesce(p_sandi,''), r.sandi) then
    delete from dolan_gagal where waktu < now() - interval '1 day';
    insert into dolan_gagal(nama_kunci) values (left(kunci, 40));
    return jsonb_build_object('ok', false, 'kode', 'salah');
  end if;
  delete from dolan_gagal where nama_kunci = kunci;
  return jsonb_build_object('ok', true, 'token', dolan__sesi(r.id), 'akun', dolan__kartu(r.id));
end $$;

create or replace function public.dolan_keluar(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  delete from dolan_sesi where token = dolan__hash(coalesce(p_token,''));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.dolan_saya(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  perform dolan__ajak_bayar(a);                       -- gaji ajakan yang antre
  if to_regprocedure('public.dolan__belanja_bayar(uuid)') is not null then perform dolan__belanja_bayar(a); end if; -- koin belanja yang sudah waktunya (mall.sql)
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

-- Lupa sandi: pakai kode pemulihan yang ditunjukkan sekali waktu daftar.
create or replace function public.dolan_pulihkan(p_nama text, p_kode text, p_sandi text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare kunci text := lower(btrim(regexp_replace(coalesce(p_nama,''), '\s+', ' ', 'g'))); r dolan_akun; k text;
begin
  if length(coalesce(p_sandi,'')) < 6 or octet_length(p_sandi) > 72 then return jsonb_build_object('ok', false, 'kode', 'sandi_pendek'); end if;
  if dolan__terkunci(kunci) then return jsonb_build_object('ok', false, 'kode', 'terkunci'); end if;
  select * into r from dolan_akun where nama_kunci = kunci;
  if r.id is null or r.pemulihan <> crypt(upper(btrim(coalesce(p_kode,''))), r.pemulihan) then
    insert into dolan_gagal(nama_kunci) values (left(kunci, 40));
    return jsonb_build_object('ok', false, 'kode', 'kode_salah');
  end if;
  k := dolan__kode();
  update dolan_akun set sandi = crypt(p_sandi, gen_salt('bf', 8)), pemulihan = crypt(k, gen_salt('bf', 8)) where id = r.id;
  delete from dolan_sesi where akun = r.id;           -- semua perangkat lama keluar
  delete from dolan_gagal where nama_kunci = kunci;
  return jsonb_build_object('ok', true, 'token', dolan__sesi(r.id), 'pemulihan', k, 'akun', dolan__kartu(r.id));
end $$;

-- Hapus akun untuk selamanya. Password diketik ulang; semua baris milik akun ikut terhapus (on delete cascade).
-- Toko miliknya ditutup dan kontaknya dikosongkan. Barisnya tetap ada karena pesanan pembeli lain menunjuk ke sana.
create or replace function public.dolan_hapus(p_token text, p_sandi text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into r from dolan_akun where id = a for update;
  if dolan__terkunci(r.nama_kunci) then return jsonb_build_object('ok', false, 'kode', 'terkunci'); end if;
  if r.sandi <> crypt(coalesce(p_sandi,''), r.sandi) then
    insert into dolan_gagal(nama_kunci) values (r.nama_kunci);
    return jsonb_build_object('ok', false, 'kode', 'sandi_salah');
  end if;
  if to_regclass('public.dolan_admin') is not null then -- tabel mall.sql
    if exists (select 1 from dolan_admin where akun = a) then return jsonb_build_object('ok', false, 'kode', 'admin_dulu'); end if;
    update dolan_event set aktif = false where id in (select 'sponsor_' || id from game_shops where pemilik = a);
    update game_shops set active = false, wa = null, instagram = null, note = null where pemilik = a;
  end if;
  delete from dolan_gagal where nama_kunci = r.nama_kunci;
  delete from dolan_akun where id = a;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- misi ----------
-- event sedang berjalan? tanpa event = selalu ya
create or replace function public.dolan__event_buka(p_event text) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select p_event is null or exists (select 1 from dolan_event
     where id = p_event and aktif and mulai <= now() and (sampai is null or sampai > now())) $$;

-- pengali hadiah: diambil dari event berjalan yang paling besar
create or replace function public.dolan__kali() returns numeric
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select coalesce(max(pengali), 1) from dolan_event where dolan__event_buka(id) $$;

-- semua isi misi untuk game. Terbuka untuk tamu; tidak berisi data pemain.
create or replace function public.dolan_misi_daftar()
returns jsonb language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select jsonb_build_object('ok', true, 'kali', dolan__kali(), 'hp', true, -- hp: server ini sudah punya fungsi teman dan ojek
    'ojek', (select jsonb_build_object('detik', detik) from dolan_misi where id = 'ojek' and aktif),
    'tempat', (select coalesce(jsonb_agg(to_jsonb(t) order by nama), '[]') from dolan_tempat t),
    'event', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'judul', judul, 'info', info, 'pengali', pengali, 'sampai', sampai) order by mulai, id), '[]')
                from dolan_event where dolan__event_buka(id)),
    'misi', (select coalesce(jsonb_agg(to_jsonb(m) - 'aktif' order by urut, id), '[]') from dolan_misi m
              where id <> 'ojek' and aktif and dolan__event_buka(event) and jsonb_array_length(langkah) > 0),
    'penumpang', (select coalesce(jsonb_agg(to_jsonb(p) - 'aktif' order by id), '[]') from dolan_penumpang p
              where aktif and dolan__event_buka(event)))
$$;

create or replace function public.dolan_misi_mulai(p_token text, p_misi text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); m dolan_misi; j bigint; akhir timestamptz;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into m from dolan_misi where id = p_misi;
  if m.id is null then return jsonb_build_object('ok', false, 'kode', 'misi_tak_ada'); end if;
  if not m.aktif or not dolan__event_buka(m.event) then return jsonb_build_object('ok', false, 'kode', 'misi_tutup'); end if;
  select max(selesai) into akhir from dolan_jalan where akun = a and misi = p_misi and hadiah is not null;
  if akhir is not null and akhir + make_interval(secs => m.jeda) > now() then
    return jsonb_build_object('ok', false, 'kode', 'jeda',
      'sisa', ceil(extract(epoch from akhir + make_interval(secs => m.jeda) - now())));
  end if;
  delete from dolan_jalan where akun = a and selesai is null;      -- satu misi sekali jalan
  insert into dolan_jalan(akun, misi) values (a, p_misi) returning id into j;
  return jsonb_build_object('ok', true, 'jalan', j);
end $$;

create or replace function public.dolan_misi_selesai(p_token text, p_jalan bigint, p_jarak integer default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); j dolan_jalan; m dolan_misi; lama numeric; h int; jarak int; hari int; bonus jsonb;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into j from dolan_jalan where id = p_jalan and akun = a and selesai is null for update;
  if j.id is null then return jsonb_build_object('ok', false, 'kode', 'misi_tak_ada'); end if;
  select * into m from dolan_misi where id = j.misi;
  lama := extract(epoch from now() - j.mulai);
  if lama < m.detik then return jsonb_build_object('ok', false, 'kode', 'terlalu_cepat'); end if;
  if lama > 7200 then
    delete from dolan_jalan where id = j.id;
    return jsonb_build_object('ok', false, 'kode', 'misi_tak_ada');
  end if;
  h := m.hadiah;
  if m.id = 'ojek' then                                             -- 10 + 1 koin tiap 40 meter
    jarak := least(greatest(coalesce(p_jarak, 0), 0), (lama * 36)::int, 4000);
    h := 10 + jarak / 40;
  end if;
  h := floor(h * dolan__kali());                                    -- bonus event
  select coalesce(sum(jumlah), 0) into hari from dolan_koin_log
    where akun = a and jumlah > 0 and sebab like 'misi:%' and waktu > now() - interval '1 day';
  h := greatest(least(h, 1500 - hari), 0);                          -- batas 1500 koin per hari
  update dolan_jalan set selesai = now(), hadiah = h where id = j.id;
  update dolan_akun set koin = koin + h, total_koin = total_koin + h, misi_beres = misi_beres + 1 where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, h, 'misi:' || m.id);
  bonus := dolan__harian_beri(a) || dolan__ajak_cek(a);             -- titipan harian dan ajakan, [{sebab, koin}, ...]
  perform dolan__ajak_bayar(a);
  return jsonb_build_object('ok', true, 'hadiah', h, 'bonus', bonus, 'akun', dolan__kartu(a));
end $$;

-- ---------- titipan hari ini ----------
create or replace function public.dolan__hari() returns date -- hari menurut WIB
language sql stable set search_path = public, extensions, pg_temp as
$$ select (now() at time zone 'Asia/Jakarta')::date $$;

-- tiga tugas untuk satu tanggal, sama untuk semua pemain: misi pusat kota, misi wilayah lain, tugas ringan.
-- Bergiliran, jadi misi yang sama tidak muncul dua hari berturut-turut.
create or replace function public.dolan__harian_tugas(p_tgl date) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare n int := abs(p_tgl - date '2026-01-01'); pusat text[]; luar text[]; ringan text[]; hasil jsonb := '[]';
begin
  select array_agg(id order by md5(id)) filter (where bab = 1), array_agg(id order by md5(id)) filter (where bab between 2 and 4)
    into pusat, luar from dolan_misi where aktif and event is null and not rahasia and jsonb_array_length(langkah) > 0
      and not langkah @> '[{"do":"mampir"}]';            -- misi mampir hanya ada kalau ada toko buka, jadi tidak boleh jadi tugas harian
  select array_agg(id order by id) into ringan from dolan_misi where aktif and id in ('ojek', 'pentol');
  if pusat is not null then hasil := hasil || jsonb_build_object('jenis', 'misi', 'id', pusat[1 + n % cardinality(pusat)], 'butuh', 1); end if;
  if luar is not null then hasil := hasil || jsonb_build_object('jenis', 'misi', 'id', luar[1 + n % cardinality(luar)], 'butuh', 1); end if;
  if ringan is not null then
    hasil := hasil || case ringan[1 + n % cardinality(ringan)] when 'ojek' then '{"jenis":"ojek","butuh":2}'::jsonb else '{"jenis":"kerja","butuh":1}'::jsonb end;
  end if;
  return hasil;
end $$;

-- tugas hari ini beserta hitungannya. Misi yang lewat tengah malam dihitung di hari selesainya
create or replace function public.dolan__harian_isi(p_akun uuid) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce(jsonb_agg(t || jsonb_build_object('sudah', least((t->>'butuh')::int, (
      select count(*) from dolan_jalan j where j.akun = p_akun and j.hadiah is not null
        and j.selesai >= dolan__hari()::timestamp at time zone 'Asia/Jakarta'
        and case t->>'jenis' when 'misi' then j.misi = t->>'id' when 'ojek' then j.misi = 'ojek' else j.misi in ('pentol', 'barista') end)),
      'judul', (select judul from dolan_misi where id = t->>'id')) order by no), '[]')
    from jsonb_array_elements(dolan__harian_tugas(dolan__hari())) with ordinality x(t, no)
$$;

create or replace function public.dolan__harian_minggu(p_akun uuid) returns integer -- hari beres minggu ini, mulai Senin
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select count(*)::int from dolan_harian where akun = p_akun and tanggal between date_trunc('week', dolan__hari())::date and dolan__hari() $$;

-- dipanggil sesudah satu misi beres; baris akun sudah terkunci di sana
create or replace function public.dolan__harian_beri(p_akun uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare isi jsonb := dolan__harian_isi(p_akun); hasil jsonb := '[]';
begin
  if jsonb_array_length(isi) = 0 or exists (select 1 from jsonb_array_elements(isi) t where (t->>'sudah')::int < (t->>'butuh')::int) then return hasil; end if;
  insert into dolan_harian(akun, tanggal) values (p_akun, dolan__hari()) on conflict do nothing;
  if not found then return hasil; end if;
  hasil := hasil || jsonb_build_object('sebab', 'harian', 'koin', 40);
  if dolan__harian_minggu(p_akun) = 4 then hasil := hasil || jsonb_build_object('sebab', 'mingguan', 'koin', 100); end if;
  insert into dolan_koin_log(akun, jumlah, sebab) select p_akun, (t->>'koin')::int, 'titipan:' || (t->>'sebab') from jsonb_array_elements(hasil) t;
  update dolan_akun set koin = koin + x.n, total_koin = total_koin + x.n from (select sum((t->>'koin')::int)::int n from jsonb_array_elements(hasil) t) x where id = p_akun;
  return hasil;
end $$;

-- untuk layar Misi. Tamu boleh melihat tugasnya, hitungannya selalu nol
create or replace function public.dolan_harian(p_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null and p_token is not null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  return jsonb_build_object('ok', true, 'tugas', dolan__harian_isi(a), 'bonus', 40,
    'beres', exists (select 1 from dolan_harian where akun = a and tanggal = dolan__hari()),
    'minggu', jsonb_build_object('hari', dolan__harian_minggu(a), 'butuh', 4, 'bonus', 100),
    'sisa', ceil(extract(epoch from (dolan__hari() + 1)::timestamp at time zone 'Asia/Jakarta' - now())));
end $$;

-- ---------- ajak teman ----------
-- Pengajak 100 koin per tahap, teman 50 koin di tahap 1. Semua syarat dihitung dari dolan_jalan.
-- Tahap 1: 5 misi berbeda, 2 hari berbeda, 20 menit di dalam misi. Tahap 2: 15 misi, 5 hari berbeda.
create or replace function public.dolan__ajak_maju(p_teman uuid) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('misi', count(*), 'beda', count(distinct misi), 'hari', count(distinct (selesai at time zone 'Asia/Jakarta')::date),
     'menit', coalesce(floor(sum(least(extract(epoch from selesai - mulai), 600)) / 60), 0)) -- satu misi dihitung paling lama 10 menit, supaya tiket yang dibiarkan tidak menambah
     from dolan_jalan where akun = p_teman and hadiah is not null $$;

-- bayar yang antre: tiap tahap paling banyak 3 teman per hari dan 5 per bulan, sisanya menunggu.
-- Gaji ajakan tidak masuk total_koin, jadi papan juara tetap soal rajin main.
create or replace function public.dolan__ajak_bayar(p_akun uuid) returns integer
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare k int; jatah int; n int; jumlah_koin int := 0;
begin
  if not exists (select 1 from dolan_ajak_gaji where pengajak = p_akun and dibayar is null) then return 0; end if;
  perform 1 from dolan_akun where id = p_akun for update;           -- kunci: dua perangkat tidak dibayar dua kali
  for k in 1..2 loop
    select least(3 - count(*) filter (where (dibayar at time zone 'Asia/Jakarta')::date = dolan__hari()), 5 - count(*)) into jatah
      from dolan_ajak_gaji where pengajak = p_akun and tahap = k and dibayar >= date_trunc('month', dolan__hari()::timestamp) at time zone 'Asia/Jakarta';
    update dolan_ajak_gaji set dibayar = now() where tahap = k and teman in (
      select teman from dolan_ajak_gaji where pengajak = p_akun and tahap = k and dibayar is null order by syarat, teman limit greatest(jatah, 0));
    get diagnostics n = row_count;
    if n > 0 then
      insert into dolan_koin_log(akun, jumlah, sebab) values (p_akun, n * 100, 'ajak:tahap' || k);
      jumlah_koin := jumlah_koin + n * 100;
    end if;
  end loop;
  update dolan_akun set koin = koin + jumlah_koin where id = p_akun;
  return jumlah_koin;
end $$;

-- dipanggil sesudah satu misi teman beres
create or replace function public.dolan__ajak_cek(p_teman uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare p uuid; m jsonb; hasil jsonb := '[]';
begin
  select pengajak into p from dolan_ajakan where teman = p_teman;
  if p is null or (select count(*) from dolan_ajak_gaji where teman = p_teman) = 2 then return hasil; end if;
  m := dolan__ajak_maju(p_teman);
  if (m->>'beda')::int >= 5 and (m->>'hari')::int >= 2 and (m->>'menit')::int >= 20 then
    insert into dolan_ajak_gaji(teman, tahap, pengajak) values (p_teman, 1, p) on conflict do nothing;
    if found then
      update dolan_akun set koin = koin + 50 where id = p_teman;
      insert into dolan_koin_log(akun, jumlah, sebab) values (p_teman, 50, 'ajak:teman');
      hasil := hasil || jsonb_build_object('sebab', 'ajak', 'koin', 50);
    end if;
    if (m->>'misi')::int >= 15 and (m->>'hari')::int >= 5 then
      insert into dolan_ajak_gaji(teman, tahap, pengajak) values (p_teman, 2, p) on conflict do nothing;
    end if;
    perform dolan__ajak_bayar(p);                     -- pengajak selalu akun yang lebih tua, jadi urutan kunci tidak pernah melingkar
  end if;
  return hasil;
end $$;

-- layar Ajak teman: kode milik pemain, siapa pengajaknya, dan kemajuan teman-temannya
create or replace function public.dolan_ajakan(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun; k text; b bytea; huruf constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into r from dolan_akun where id = a for update;
  while r.kode_ajak is null loop
    b := gen_random_bytes(6);
    select string_agg(substr(huruf, 1 + get_byte(b, i) % length(huruf), 1), '' order by i) into k from generate_series(0, 5) i;
    begin
      update dolan_akun set kode_ajak = k where id = a;
      r.kode_ajak := k;
    exception when unique_violation then null;        -- kebetulan sama dengan kode lain: buat lagi
    end;
  end loop;
  perform dolan__ajak_bayar(a);
  return jsonb_build_object('ok', true, 'kode_ajak', r.kode_ajak, 'akun', dolan__kartu(a),
    'dari', (select x.nama from dolan_ajakan j join dolan_akun x on x.id = j.pengajak where j.teman = a),
    'sisa_isi', greatest(0, ceil(extract(epoch from r.dibuat + interval '24 hours' - now()))),
    'jumlah', (select count(*) from dolan_ajakan where pengajak = a),
    'teman', (select coalesce(jsonb_agg(y.isi order by y.waktu desc), '[]') from (
      select j.waktu, dolan__ajak_maju(j.teman) || jsonb_build_object('nama', x.nama,
          'tahap', (select count(*) from dolan_ajak_gaji g where g.teman = j.teman),
          'antre', (select count(*) from dolan_ajak_gaji g where g.teman = j.teman and g.dibayar is null)) as isi
        from dolan_ajakan j join dolan_akun x on x.id = j.teman where j.pengajak = a order by j.waktu desc limit 50) y));
end $$;

create or replace function public.dolan_ajak_isi(p_token text, p_kode text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun; p dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into r from dolan_akun where id = a for update;
  if exists (select 1 from dolan_ajakan where teman = a) then return jsonb_build_object('ok', false, 'kode', 'ajak_sudah'); end if;
  if r.dibuat < now() - interval '24 hours' then return jsonb_build_object('ok', false, 'kode', 'ajak_lewat'); end if;
  select * into p from dolan_akun where kode_ajak = upper(regexp_replace(coalesce(p_kode, ''), '[^A-Za-z0-9]', '', 'g'));
  if p.id is null then return jsonb_build_object('ok', false, 'kode', 'ajak_salah'); end if;
  if p.id = a then return jsonb_build_object('ok', false, 'kode', 'ajak_sendiri'); end if;
  if p.dibuat >= r.dibuat then return jsonb_build_object('ok', false, 'kode', 'ajak_baru'); end if; -- mencegah dua akun saling mengajak
  insert into dolan_ajakan(teman, pengajak) values (a, p.id);
  return jsonb_build_object('ok', true, 'dari', p.nama);
end $$;

-- ---------- Dolan Mart ----------
-- p_harga = harga yang dilihat pembeli. Kalau beda dari harga sekarang (halaman lama masih terbuka), pembelian ditolak, bukan dipotong diam-diam
drop function if exists public.dolan_beli(text, text);
create or replace function public.dolan_beli(p_token text, p_barang text, p_harga integer default null)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); b dolan_barang; r dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into b from dolan_barang where id = p_barang;
  if b.id is null then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  select * into r from dolan_akun where id = a for update;          -- kunci: dua klik tidak beli dua kali
  if p_barang = any(r.barang) then return jsonb_build_object('ok', false, 'kode', 'sudah_punya'); end if;
  if p_harga is distinct from b.harga then return jsonb_build_object('ok', false, 'kode', 'harga_berubah'); end if;
  if r.koin < b.harga then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  update dolan_akun set koin = koin - b.harga, barang = array_append(barang, b.id),
         pakai = pakai || jsonb_build_object(b.slot, b.id) where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, -b.harga, 'beli:' || b.id);
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

create or replace function public.dolan_pakai(p_token text, p_slot text, p_barang text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if p_barang is null then
    update dolan_akun set pakai = pakai - p_slot where id = a;
  else
    update dolan_akun set pakai = pakai || jsonb_build_object(p_slot, p_barang)
      where id = a and p_barang = any(barang)
        and exists (select 1 from dolan_barang where id = p_barang and slot = p_slot);
    if not found then return jsonb_build_object('ok', false, 'kode', 'belum_punya'); end if;
  end if;
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

-- ---------- motor langka ----------
-- Tidak dijual dan tidak diundi. Syaratnya dihitung dari dolan_jalan, lalu ada biaya balik nama.
create or replace function public.dolan__motor_syarat(p_akun uuid, p_motor text) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with j as (select misi, selesai from dolan_jalan where akun = p_akun and hadiah is not null),
  bab as (select id from dolan_misi where aktif and id in ('tahu','pecel','jaranan','balon','sandal','bakso','lupa','selfie','manten','kucing','jetski','koper','mbahbecak','lidah')), -- Bab 1 dan 2 di kerja.js
  s(motor, no, teks, sudah, butuh) as (values
    ('jago', 1, 'Tamatkan cerita Cak Kempling di Pasar Banjaran', (select count(*) from j where misi = 'kempling'), 1),
    ('jago', 2, 'Sesudah itu, ngojek 20 kali', (select count(*) from j where misi = 'ojek' and selesai > (select min(selesai) from j where misi = 'kempling')), 20),
    ('pakdhe', 1, 'Tamatkan Bab 1 dan Bab 2 di Buku Dolan', (select count(distinct misi) from j where misi in (select id from bab)), (select count(*)::int from bab)),
    ('pakdhe', 2, 'Antar Pakdhe napak tilas di Taman Tirtoyoso', (select count(*) from j where misi = 'napaktilas'), 1),
    ('kumpeni', 1, 'Kumpulkan 9 bagian sepeda, satu petunjuk per hari', (select count(*) from j where misi = 'kumpeni'), 9))
  select coalesce(jsonb_agg(jsonb_build_object('teks', teks, 'sudah', least(sudah, butuh), 'butuh', butuh) order by no), '[]') from (
    select no, teks, sudah, butuh from s where motor = p_motor
    union all select 9, 'Menyelesaikan misi di 4 hari berbeda', (select count(distinct (selesai at time zone 'Asia/Jakarta')::date) from j), 4) x
$$;

-- layar Garasi. Tamu boleh melihat syaratnya, hitungannya nol
create or replace function public.dolan_motor(p_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null and p_token is not null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  return jsonb_build_object('ok', true, 'biaya', 1500, 'motor', (select jsonb_agg(jsonb_build_object('id', m, 'syarat', dolan__motor_syarat(a, m),
    'punya', exists (select 1 from dolan_punya where akun = a and apa = m)) order by no) from unnest(array['jago', 'pakdhe', 'kumpeni']) with ordinality x(m, no)));
end $$;

create or replace function public.dolan_motor_ambil(p_token text, p_motor text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if p_motor is null or p_motor not in ('jago', 'pakdhe', 'kumpeni') then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  select * into r from dolan_akun where id = a for update;          -- kunci: dua klik tidak bayar dua kali
  if exists (select 1 from dolan_punya where akun = a and apa = p_motor) then return jsonb_build_object('ok', false, 'kode', 'sudah_punya'); end if;
  if exists (select 1 from jsonb_array_elements(dolan__motor_syarat(a, p_motor)) t where (t->>'sudah')::int < (t->>'butuh')::int) then return jsonb_build_object('ok', false, 'kode', 'syarat_kurang'); end if;
  if r.koin < 1500 then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  insert into dolan_punya(akun, apa) values (a, p_motor);
  update dolan_akun set koin = koin - 1500 where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, -1500, 'motor:' || p_motor);
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

-- ---------- motor dan sepeda rakitan ----------
-- harga tiap bagian. Bagian bawaan tidak ada di daftar karena gratis. Sama dengan BAGIAN di rakit.js
create or replace function public.dolan__rakit() returns table(jenis text, slot text, pilih text, harga int)
language sql immutable set search_path = public, extensions, pg_temp as
$$ values ('rakitan','rangka','ada',2500), ('sepedaku','rangka','ada',800),
          ('rakitan','warna','biru',150), ('rakitan','warna','hijau',150), ('rakitan','warna','kuning',150), ('rakitan','warna','hitam',150), ('rakitan','warna','ungu',250),
          ('rakitan','garis','hitam',100), ('rakitan','garis','emas',200), ('rakitan','garis','toska',100),
          ('rakitan','jok','cokelat',200), ('rakitan','jok','merah',200),
          ('rakitan','pelek','jari',400), ('rakitan','pelek','emas',500),
          ('rakitan','knalpot','krom',500), ('rakitan','boks','ada',450),
          ('sepedaku','warna','merah',80), ('sepedaku','warna','biru',80), ('sepedaku','warna','kuning',80), ('sepedaku','warna','hitam',80), ('sepedaku','warna','ungu',120),
          ('sepedaku','sadel','hitam',60), ('sepedaku','ban','putih',150), ('sepedaku','keranjang','rotan',250) $$;

create or replace function public.dolan_rakit(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  return jsonb_build_object('ok', true, 'punya', (select coalesce(jsonb_agg(bagian order by bagian), '[]') from dolan_rakit_punya where akun = a),
    'pasang', (select rakit from dolan_akun where id = a));
end $$;

-- pilih satu bagian: dibeli kalau belum punya, lalu langsung terpasang. p_pilih kosong = kembali ke bawaan
create or replace function public.dolan_rakit_pasang(p_token text, p_jenis text, p_slot text, p_pilih text default null, p_harga integer default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun; h int; b text := p_jenis || '.' || p_slot || '.' || p_pilih;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into r from dolan_akun where id = a for update;          -- kunci: dua klik tidak bayar dua kali
  if p_pilih is null then
    if not exists (select 1 from dolan__rakit() where jenis = p_jenis and slot = p_slot and slot <> 'rangka') then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  else
    select harga into h from dolan__rakit() where jenis = p_jenis and slot = p_slot and pilih = p_pilih;
    if h is null then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  end if;
  if p_slot = 'rangka' then
    if exists (select 1 from dolan_punya where akun = a and apa = p_jenis) then return jsonb_build_object('ok', false, 'kode', 'sudah_punya'); end if;
  elsif not exists (select 1 from dolan_punya where akun = a and apa = p_jenis) then return jsonb_build_object('ok', false, 'kode', 'belum_punya'); end if;
  if p_pilih is not null and not exists (select 1 from dolan_rakit_punya where akun = a and bagian = b) then
    if p_harga is distinct from h then return jsonb_build_object('ok', false, 'kode', 'harga_berubah'); end if;
    if r.koin < h then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
    update dolan_akun set koin = koin - h where id = a;
    insert into dolan_koin_log(akun, jumlah, sebab) values (a, -h, 'rakit:' || b);
    if p_slot = 'rangka' then insert into dolan_punya(akun, apa) values (a, p_jenis);
    else insert into dolan_rakit_punya(akun, bagian) values (a, b); end if;
  end if;
  if p_slot <> 'rangka' then
    update dolan_akun set rakit = case when p_pilih is null then rakit #- array[p_jenis, p_slot]
      else rakit || jsonb_build_object(p_jenis, coalesce(rakit->p_jenis, '{}'::jsonb) || jsonb_build_object(p_slot, p_pilih)) end where id = a;
  end if;
  return dolan_rakit(p_token) || jsonb_build_object('akun', dolan__kartu(a));
end $$;

-- kereta kuda yang ditemukan dan stempel Warga Teladan: tidak bernilai koin, jadi cukup dicatat
create or replace function public.dolan_temu(p_token text, p_apa text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if p_apa is null or p_apa not in ('kuda', 'teladan') then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  insert into dolan_punya(akun, apa) values (a, p_apa) on conflict do nothing;
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

-- ---------- Griya Panji Asri: rumah, perabot, berkunjung ----------
-- ukuran ruang dalam kotak 0,5 m. sz = garis sekat depan-belakang, sx = garis sekat kiri-kanan di bagian belakang. Sama dengan TIPE di rumah.js
create or replace function public.dolan__tipe() returns table(id text, no int, harga int, w int, d int, sz int, sx int, maks int)
language sql immutable set search_path = public, extensions, pg_temp as
$$ values ('kos', 1, 1000, 6, 6, null::int, null::int, 8), ('t36', 2, 6000, 12, 12, 7, null, 25), ('t45', 3, 15000, 15, 12, 7, 7, 60) $$;

-- lapis: 0 = berdiri di lantai, 1 = tikar (boleh ditindih), 2 = menempel di dinding. Sama dengan PERABOT di rumah.js
create or replace function public.dolan__perabot() returns table(id text, harga int, w int, d int, lapis int)
language sql immutable set search_path = public, extensions, pg_temp as
$$ values ('tikar', 40, 4, 3, 1), ('kursi', 60, 1, 1, 0), ('jam', 150, 1, 1, 2), ('foto', 200, 2, 1, 2), ('tanaman', 300, 1, 1, 0),
          ('kipas', 400, 1, 1, 0), ('lampu', 500, 1, 1, 0), ('galon', 600, 1, 1, 0), ('kasur', 700, 2, 4, 0), ('meja', 800, 2, 2, 0),
          ('rak', 900, 2, 1, 0), ('akuarium', 1000, 2, 1, 0), ('lemari', 1200, 3, 1, 0), ('kompor', 1400, 2, 1, 0), ('tv', 1600, 2, 1, 0),
          ('meja_makan', 1900, 3, 2, 0), ('dipan', 2200, 3, 4, 0), ('sofa', 2600, 4, 2, 0), ('kulkas', 3000, 1, 1, 0), ('karaoke', 4500, 2, 1, 0) $$;

-- null = tata letak sah; selain itu kode salahnya
create or replace function public.dolan__rumah_cek(p_akun uuid, p_tipe text, p_isi jsonb) returns text
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare t record;
begin
  select * into t from dolan__tipe() where id = p_tipe;
  if p_isi is null or jsonb_typeof(p_isi) <> 'array' then return 'tata_salah'; end if;
  if jsonb_array_length(p_isi) > t.maks then return 'rumah_penuh'; end if;
  if exists (select 1 from jsonb_array_elements(p_isi) e where case when jsonb_typeof(e) <> 'array' then true when jsonb_array_length(e) <> 4 then true
       else jsonb_typeof(e->0) <> 'string' or (e->>1) !~ '^[0-9]{1,2}$' or (e->>2) !~ '^[0-9]{1,2}$' or (e->>3) !~ '^[0-3]$' end) then return 'tata_salah'; end if;
  if exists (select 1 from (select e->>0 b, count(*) n from jsonb_array_elements(p_isi) e group by 1) x
              left join dolan_perabot p on p.akun = p_akun and p.barang = x.b where coalesce(p.jumlah, 0) < x.n) then return 'perabot_kurang'; end if;
  if exists (
    with k as (select o.no, q.lapis l, (e->>1)::int x, (e->>2)::int z, (e->>3)::int r,
                      case when (e->>3)::int % 2 = 0 then q.w else q.d end w, case when (e->>3)::int % 2 = 0 then q.d else q.w end d
                 from jsonb_array_elements(p_isi) with ordinality o(e, no) join dolan__perabot() q on q.id = e->>0)
    select 1 from k where x + w > t.w or z + d > t.d                                                    -- keluar dari ruangan
      or (l = 2 and not ((r = 0 and z + d = t.d) or (r = 1 and x + w = t.w) or (r = 3 and x = 0)))      -- harus menempel di dinding luar
      or (l < 2 and t.sz is not null and z < t.sz and z + d > t.sz)                                     -- menembus sekat
      or (l < 2 and t.sx is not null and z >= t.sz and x < t.sx and x + w > t.sx)
      or (l = 0 and z < 2 and x < t.w / 2 + 1 + t.w % 2 and x + w > t.w / 2 - 1)                         -- menutup pintu depan
      or (l = 0 and t.sz is not null and z < t.sz + 1 and z + d > t.sz - 1 and                          -- menutup pintu kamar
          ((x < 10 and x + w > 8 and t.sx is null) or (t.sx is not null and ((x < 4 and x + w > 2) or (x < 13 and x + w > 11)))))
      or exists (select 1 from k o where o.no > k.no and o.l = k.l and o.x < k.x + k.w and k.x < o.x + o.w and o.z < k.z + k.d and k.z < o.z + o.d)
  ) then return 'tata_salah'; end if;
  return null;
end $$;

create or replace function public.dolan__rumahku(p_akun uuid) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('rumah', (select jsonb_build_object('tipe', tipe, 'blok', blok, 'kavling', kavling, 'warna', warna, 'isi', isi) from dolan_rumah where akun = p_akun),
                             'perabot', (select coalesce(jsonb_object_agg(barang, jumlah), '{}') from dolan_perabot where akun = p_akun)) $$;

-- satu blok perumahan: tanpa p_blok = blok rumah pemain, atau blok terakhir untuk tamu
create or replace function public.dolan_rumah(p_token text default null, p_blok int default null)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); b int; n int;
begin
  if a is null and p_token is not null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select coalesce(max(blok), 0) into n from dolan_rumah;
  b := least(n, greatest(0, coalesce(p_blok, (select blok from dolan_rumah where akun = a), n)));
  return jsonb_build_object('ok', true, 'blok', b, 'terakhir', n, 'warga', (select count(*) from dolan_rumah),
    'tipe', (select jsonb_agg(jsonb_build_object('id', id, 'harga', harga, 'maks', maks) order by no) from dolan__tipe()),
    'barang', (select jsonb_agg(jsonb_build_object('id', id, 'harga', harga) order by harga, id) from dolan__perabot()),
    'isi', (select coalesce(jsonb_agg(jsonb_build_object('kavling', r.kavling, 'tipe', r.tipe, 'warna', r.warna, 'nama', k.nama, 'aku', r.akun = a) order by r.kavling), '[]')
              from dolan_rumah r join dolan_akun k on k.id = r.akun where r.blok = b)) || dolan__rumahku(a);
end $$;

-- beli rumah pertama, atau pindah ke tipe yang lebih besar dengan membayar selisihnya. Pindahan: semua perabot masuk gudang dulu
create or replace function public.dolan_rumah_beli(p_token text, p_tipe text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun; t record; lama record; bayar int; urut int;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into t from dolan__tipe() where id = p_tipe;
  if not found then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  select * into r from dolan_akun where id = a for update;
  select h.*, q.no, q.harga into lama from dolan_rumah h join dolan__tipe() q on q.id = h.tipe where h.akun = a;
  if lama.akun is not null and lama.no >= t.no then return jsonb_build_object('ok', false, 'kode', 'rumah_turun'); end if;
  bayar := t.harga - coalesce(lama.harga, 0);
  if r.koin < bayar then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  if lama.akun is not null then
    update dolan_rumah set tipe = t.id, isi = '[]', diubah = now() where akun = a;
  else
    perform pg_advisory_xact_lock(hashtext('dolan_rumah'));                    -- dua pembeli bersamaan tidak mendapat kavling yang sama
    select g into urut from generate_series(0, (select count(*) from dolan_rumah)::int) g
      where not exists (select 1 from dolan_rumah h where h.blok * 24 + h.kavling = g) order by g limit 1;
    insert into dolan_rumah(akun, tipe, blok, kavling, warna) values (a, t.id, urut / 24, urut % 24, urut % 8);
  end if;
  update dolan_akun set koin = koin - bayar where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, -bayar, 'rumah:' || t.id);
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a)) || dolan__rumahku(a);
end $$;

create or replace function public.dolan_perabot_beli(p_token text, p_barang text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun; h int;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select harga into h from dolan__perabot() where id = p_barang;
  if h is null then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  select * into r from dolan_akun where id = a for update;
  if (select jumlah from dolan_perabot where akun = a and barang = p_barang) >= 20 then return jsonb_build_object('ok', false, 'kode', 'perabot_penuh'); end if;
  if r.koin < h then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  insert into dolan_perabot(akun, barang) values (a, p_barang) on conflict (akun, barang) do update set jumlah = dolan_perabot.jumlah + 1;
  update dolan_akun set koin = koin - h where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, -h, 'perabot:' || p_barang);
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a)) || dolan__rumahku(a);
end $$;

create or replace function public.dolan_rumah_simpan(p_token text, p_isi jsonb, p_warna int default null)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); t text; salah text;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select tipe into t from dolan_rumah where akun = a for update;
  if t is null then return jsonb_build_object('ok', false, 'kode', 'rumah_belum'); end if;
  salah := dolan__rumah_cek(a, t, p_isi);
  if salah is not null then return jsonb_build_object('ok', false, 'kode', salah); end if;
  if p_warna not between 0 and 7 then return jsonb_build_object('ok', false, 'kode', 'tata_salah'); end if;
  update dolan_rumah set isi = p_isi, warna = coalesce(p_warna, warna), diubah = now() where akun = a;
  return jsonb_build_object('ok', true) || dolan__rumahku(a);
end $$;

-- berkunjung: hanya melihat isi rumah. Tamu tanpa akun juga boleh
create or replace function public.dolan_rumah_lihat(p_blok int, p_kavling int)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare h jsonb;
begin
  select jsonb_build_object('nama', k.nama, 'tipe', r.tipe, 'warna', r.warna, 'isi', r.isi) into h from dolan_rumah r join dolan_akun k on k.id = r.akun where r.blok = p_blok and r.kavling = p_kavling;
  if h is null then return jsonb_build_object('ok', false, 'kode', 'rumah_kosong'); end if;
  return jsonb_build_object('ok', true, 'rumah', h);
end $$;

-- penampilan gratis: hanya angka pilihan yang dikenal rupa.js yang disimpan, isi lain ditolak
create or replace function public.dolan_rupa(p_token text, p_rupa jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare
  a uuid := dolan__siapa(p_token);
  batas constant jsonb := '{"b":6,"k":8,"r":3,"w":8,"j":13,"p":2,"s":8,"l":2,"c":4,"d":10,"a":3,"t":2,"m":2,"g":2}';
  hasil jsonb := '{"v":1}'; x record;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  for x in select key, value::int as banyak from jsonb_each_text(batas) loop
    if coalesce(p_rupa ->> x.key, '') !~ '^[0-9]{1,2}$' or (p_rupa ->> x.key)::int >= x.banyak then
      return jsonb_build_object('ok', false, 'kode', 'rupa_salah');
    end if;
    hasil := hasil || jsonb_build_object(x.key, (p_rupa ->> x.key)::int);
  end loop;
  update dolan_akun set rupa = hasil where id = a;
  return jsonb_build_object('ok', true, 'akun', dolan__kartu(a));
end $$;

create or replace function public.dolan_papan()
returns jsonb language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('ok', true, 'papan', coalesce(jsonb_agg(jsonb_build_object('nama', nama, 'total', total_koin, 'misi', misi_beres)), '[]'::jsonb))
     from (select nama, total_koin, misi_beres from dolan_akun where total_koin > 0
            order by total_koin desc, dibuat limit 10) x $$;

-- papan minggu ini (Senin 00.00 WIB sampai Minggu malam): hanya koin dari misi dan titipan.
-- Koin belanja, ajakan dan bawaan tamu tidak dihitung, jadi papan ini tidak bisa dibeli.
create index if not exists dolan_koin_log_waktu on public.dolan_koin_log (waktu);
create or replace function public.dolan__papan_antara(p_dari timestamptz, p_sampai timestamptz)
returns table (akun uuid, nama text, koin bigint, misi bigint, urut bigint)
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select a.id, a.nama, s.koin, s.misi, row_number() over (order by s.koin desc, s.akhir, a.dibuat)
     from (select l.akun, sum(l.jumlah) koin, count(*) filter (where l.sebab like 'misi:%') misi, max(l.waktu) akhir from dolan_koin_log l
            where l.waktu >= p_dari and l.waktu < p_sampai and l.jumlah > 0 and (l.sebab like 'misi:%' or l.sebab like 'titipan:%') group by l.akun) s
     join dolan_akun a on a.id = s.akun $$;

create or replace function public.dolan_papan_minggu(p_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare
  a uuid := dolan__siapa(p_token); -- tamu juga boleh lihat
  senin timestamptz := date_trunc('week', dolan__hari())::date::timestamp at time zone 'Asia/Jakarta';
begin
  return (with p as (select * from dolan__papan_antara(senin, senin + interval '7 days'))
    select jsonb_build_object('ok', true,
      'papan', (select coalesce(jsonb_agg(jsonb_build_object('nama', nama, 'koin', koin, 'misi', misi, 'aku', coalesce(akun = a, false)) order by urut), '[]') from p where urut <= 10),
      'aku', (select jsonb_build_object('urut', urut, 'koin', koin, 'misi', misi) from p where akun = a),
      'lalu', (select jsonb_build_object('nama', nama, 'koin', koin) from dolan__papan_antara(senin - interval '7 days', senin) where urut = 1),
      'sisa', extract(epoch from senin + interval '7 days' - now())::int));
end $$;

-- ---------- HP dalam game: teman dan Ojek Dolan (hp.js) ----------
-- Teman hanya jadi kalau dua-duanya setuju. Tidak ada chat. Posisi pemain tidak disimpan, kecuali satu titik
-- yang diberikan sendiri waktu menjawab "Boleh", dan titik itu hangus dalam 2 menit.

-- Tahun lahir tidak disimpan, hanya cukup umur atau belum. Hanya tahun yang ditanya, jadi yang ulang tahun ke-18
-- tahun ini dianggap belum. Jawaban tidak bisa diganti; yang belum cukup umur boleh mengisi lagi setahun kemudian.
create or replace function public.dolan_umur(p_token text, p_tahun integer)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); th int := extract(year from dolan__hari());
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if p_tahun is null or p_tahun < th - 110 or p_tahun > th - 3 then return jsonb_build_object('ok', false, 'kode', 'tahun_salah'); end if;
  update dolan_akun set dewasa = (th - p_tahun > 18), umur_dicek = dolan__hari()
    where id = a and (dewasa is null or (not dewasa and umur_dicek <= dolan__hari() - 365));
  return dolan__hp(a);
end $$;

-- syarat fitur teman; null = boleh. Alasannya hanya ditunjukkan ke pemilik akun
create or replace function public.dolan__kontak_kode(p_akun uuid) returns text
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select case when dewasa is null then 'umur_kosong' when not dewasa then 'umur_belum'
               when dibuat > now() - interval '7 days' or misi_beres < 10 then 'akun_baru' end
     from dolan_akun where id = p_akun $$;

create or replace function public.dolan__ojek_gratis(p_akun uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select not exists (select 1 from dolan_koin_log where akun = p_akun and sebab like 'ojekdolan:%'
     and waktu >= dolan__hari()::timestamp at time zone 'Asia/Jakarta') $$;

create or replace function public.dolan__berteman(p_a uuid, p_b uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select exists (select 1 from dolan_teman where a = least(p_a, p_b) and b = greatest(p_a, p_b) and status = 'teman') $$;

-- koin yang dikirim ("kirim") atau diterima ("terima") dari teman hari ini
create or replace function public.dolan__koin_teman(p_akun uuid, p_arah text) returns integer
language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select coalesce(sum(abs(jumlah)), 0)::int from dolan_koin_log where akun = p_akun and sebab like p_arah || ':%'
     and waktu >= dolan__hari()::timestamp at time zone 'Asia/Jakarta' $$;

-- semua isi layar HP. "ruang" = nama ruang rahasia tempat seorang pemain menyiarkan posisinya; hanya temannya yang diberi tahu
create or replace function public.dolan__hp(p_akun uuid) returns jsonb
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select jsonb_build_object('ok', true, 'akun', dolan__kartu(p_akun), 'kunci', dolan__kontak_kode(p_akun),
    'hari', floor(extract(epoch from now() - r.dibuat) / 86400), 'ganggu', r.jangan_ganggu, 'ruang', r.ruang,
    'gratis', dolan__ojek_gratis(p_akun), 'kirim', 50 - dolan__koin_teman(p_akun, 'kirim'),
    'teman', (select coalesce(jsonb_agg(jsonb_build_object('nama', y.nama, 'online', y.aktif, 'ruang', case when y.aktif then y.ruang end) order by y.aktif desc, y.nama), '[]')
       from (select x.nama, x.ruang, (not x.jangan_ganggu and coalesce(x.terlihat > now() - interval '110 seconds', false)) as aktif from dolan_teman t
             join dolan_akun x on x.id = case when t.a = p_akun then t.b else t.a end where p_akun in (t.a, t.b) and t.status = 'teman') y),
    'masuk', (select coalesce(jsonb_agg(x.nama order by t.waktu), '[]') from dolan_teman t join dolan_akun x on x.id = t.dari
       where p_akun in (t.a, t.b) and t.dari <> p_akun and t.status = 'minta' and t.waktu > now() - interval '14 days'),
    'keluar', (select coalesce(jsonb_agg(x.nama order by t.waktu), '[]') from dolan_teman t join dolan_akun x on x.id = case when t.a = p_akun then t.b else t.a end
       where t.dari = p_akun and t.status <> 'teman' and t.waktu > now() - interval '14 days'), -- yang ditolak tetap tampak menunggu
    'blokir', (select coalesce(jsonb_agg(x.nama order by x.nama), '[]') from dolan_blokir q join dolan_akun x on x.id = q.siapa where q.akun = p_akun),
    'jemput', (select coalesce(jsonb_agg(jsonb_build_object('id', j.id, 'nama', x.nama) order by j.id), '[]') from dolan_jemput j join dolan_akun x on x.id = j.dari
       where j.ke = p_akun and j.status = 'minta' and j.sampai > now()),
    'tumpang', (select jsonb_build_object('id', j.id, 'nama', x.nama, 'status', j.status, 'sisa', ceil(extract(epoch from j.sampai - now()))) from dolan_jemput j join dolan_akun x on x.id = j.ke
       where j.dari = p_akun and j.status in ('minta', 'boleh', 'tolak') and j.sampai > now() order by j.id desc limit 1))
  from dolan_akun r where r.id = p_akun $$;

-- dipanggil berkala selama bermain: tanda masih online, sekaligus mengambil kabar baru
create or replace function public.dolan_hp(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  update dolan_akun set terlihat = now(), ruang = coalesce(ruang, encode(gen_random_bytes(16), 'hex')) where id = a;
  return dolan__hp(a);
end $$;

create or replace function public.dolan_ganggu(p_token text, p_jangan boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  update dolan_akun set jangan_ganggu = coalesce(p_jangan, false) where id = a;
  return dolan__hp(a);
end $$;

-- Nama yang tidak ada, belum cukup umur, akun baru, dan yang memblokir dijawab sama, supaya tidak bisa dipakai mencari tahu.
create or replace function public.dolan_teman_minta(p_token text, p_nama text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
#variable_conflict use_variable
declare a uuid := dolan__siapa(p_token); b uuid; k text; t dolan_teman;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  k := dolan__kontak_kode(a);
  if k is not null then return jsonb_build_object('ok', false, 'kode', k); end if;
  perform 1 from dolan_akun where id = a for update;                -- dua perangkat tidak melewati batas
  if (select count(*) from dolan_koin_log where akun = a and sebab = 'cari teman' and waktu > now() - interval '1 day') >= 20 then
    return jsonb_build_object('ok', false, 'kode', 'teman_sering');
  end if;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, 0, 'cari teman'); -- nama yang salah juga dihitung, supaya nama orang tidak bisa ditebak-tebak
  select id into b from dolan_akun where nama_kunci = lower(btrim(regexp_replace(coalesce(p_nama, ''), '\s+', ' ', 'g')));
  if b = a then return jsonb_build_object('ok', false, 'kode', 'teman_sendiri'); end if;
  if b is null or dolan__kontak_kode(b) is not null or exists (select 1 from dolan_blokir where (akun = b and siapa = a) or (akun = a and siapa = b)) then
    return jsonb_build_object('ok', false, 'kode', 'teman_tak_bisa');
  end if;
  select * into t from dolan_teman where dolan_teman.a = least(a, b) and dolan_teman.b = greatest(a, b) for update;
  if t.status = 'teman' then return jsonb_build_object('ok', false, 'kode', 'teman_sudah'); end if;
  if t.status = 'minta' and t.dari = b and t.waktu > now() - interval '14 days' then return dolan_teman_jawab(p_token, p_nama, 'terima'); end if; -- dia sudah minta duluan: dua-duanya setuju
  if t.dari = a and t.waktu > now() - interval '14 days' then return dolan__hp(a); end if; -- sudah diminta; ditolak pun tidak diberitahukan
  if (select count(*) from dolan_teman x where a in (x.a, x.b) and x.status = 'teman') >= 50 then return jsonb_build_object('ok', false, 'kode', 'teman_penuh'); end if;
  insert into dolan_teman(a, b, dari) values (least(a, b), greatest(a, b), a)
    on conflict on constraint dolan_teman_pkey do update set dari = excluded.dari, status = 'minta', waktu = now();
  return dolan__hp(a);
end $$;

-- p_apa: terima, tolak, hapus, blokir, buka (batal blokir)
create or replace function public.dolan_teman_jawab(p_token text, p_nama text, p_apa text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
#variable_conflict use_variable
declare a uuid := dolan__siapa(p_token); b uuid; k text;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select id into b from dolan_akun where nama_kunci = lower(btrim(regexp_replace(coalesce(p_nama, ''), '\s+', ' ', 'g')));
  if b is null or b = a then return jsonb_build_object('ok', false, 'kode', 'teman_tak_bisa'); end if;
  if p_apa = 'terima' then
    k := dolan__kontak_kode(a);
    if k is not null then return jsonb_build_object('ok', false, 'kode', k); end if;
    if exists (select 1 from unnest(array[a, b]) s(id) where (select count(*) from dolan_teman x where s.id in (x.a, x.b) and x.status = 'teman') >= 50) then
      return jsonb_build_object('ok', false, 'kode', 'teman_penuh');
    end if;
    update dolan_teman t set status = 'teman', waktu = now()
      where t.a = least(a, b) and t.b = greatest(a, b) and t.dari = b and t.status = 'minta' and t.waktu > now() - interval '14 days';
    if not found then return jsonb_build_object('ok', false, 'kode', 'teman_tak_bisa'); end if;
  elsif p_apa = 'tolak' then
    update dolan_teman t set status = 'tolak' where t.a = least(a, b) and t.b = greatest(a, b) and t.dari = b and t.status = 'minta';
  elsif p_apa in ('hapus', 'blokir') then
    if p_apa = 'blokir' then insert into dolan_blokir(akun, siapa) values (a, b) on conflict do nothing; end if;
    delete from dolan_teman t where t.a = least(a, b) and t.b = greatest(a, b) and (p_apa = 'blokir' or t.status = 'teman');
    if found then update dolan_akun set ruang = encode(gen_random_bytes(16), 'hex') where id in (a, b); end if; -- ruang lama ditinggal, jadi posisi tidak bisa diintip lagi
    delete from dolan_jemput where (dari = a and ke = b) or (dari = b and ke = a);
  elsif p_apa = 'buka' then
    delete from dolan_blokir where akun = a and siapa = b;
  else return jsonb_build_object('ok', false, 'kode', 'isian_salah');
  end if;
  return dolan__hp(a);
end $$;

-- kirim koin ke teman: paling banyak 50 sehari, dan yang menerima juga paling banyak 50 sehari
create or replace function public.dolan_koin_kirim(p_token text, p_nama text, p_jumlah integer)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s uuid := dolan__siapa(p_token); r dolan_akun; saya dolan_akun; k text;
begin
  if s is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  k := dolan__kontak_kode(s);
  if k is not null then return jsonb_build_object('ok', false, 'kode', k); end if;
  if p_jumlah is null or p_jumlah < 1 or p_jumlah > 50 then return jsonb_build_object('ok', false, 'kode', 'kirim_batas'); end if;
  select * into r from dolan_akun where nama_kunci = lower(btrim(coalesce(p_nama, '')));
  if r.id is null or not dolan__berteman(s, r.id) then return jsonb_build_object('ok', false, 'kode', 'teman_tak_bisa'); end if;
  perform 1 from dolan_akun where id in (s, r.id) order by id for update; -- urutan tetap, supaya dua kiriman berlawanan tidak saling kunci
  select * into saya from dolan_akun where id = s;
  if dolan__koin_teman(s, 'kirim') + p_jumlah > 50 then return jsonb_build_object('ok', false, 'kode', 'kirim_batas'); end if;
  if dolan__koin_teman(r.id, 'terima') + p_jumlah > 50 then return jsonb_build_object('ok', false, 'kode', 'terima_batas'); end if;
  if saya.koin < p_jumlah then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  update dolan_akun set koin = koin - p_jumlah where id = s;
  update dolan_akun set koin = koin + p_jumlah where id = r.id;
  insert into dolan_koin_log(akun, jumlah, sebab) values (s, -p_jumlah, 'kirim:' || r.nama), (r.id, p_jumlah, 'terima:' || saya.nama);
  return dolan__hp(s);
end $$;

-- 10 koin, gratis sekali sehari (WIB). false = koin kurang
create or replace function public.dolan__ojek_bayar(p_akun uuid, p_ke text) returns boolean
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare r dolan_akun; h int;
begin
  select * into r from dolan_akun where id = p_akun for update;
  h := case when dolan__ojek_gratis(p_akun) then 0 else 10 end;
  if r.koin < h then return false; end if;
  update dolan_akun set koin = koin - h where id = p_akun;
  insert into dolan_koin_log(akun, jumlah, sebab) values (p_akun, -h, 'ojekdolan:' || p_ke);
  return true;
end $$;

create or replace function public.dolan_ojek(p_token text, p_tempat text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); t dolan_tempat;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into t from dolan_tempat where nama = p_tempat and ojek;
  if t.nama is null then return jsonb_build_object('ok', false, 'kode', 'tempat_tak_ada'); end if;
  if not dolan__ojek_bayar(a, t.nama) then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  return dolan__hp(a) || jsonb_build_object('x', t.x, 'z', t.z);
end $$;

-- ojek ke teman: minta, temannya menjawab "Boleh" sambil memberi satu titik, lalu titik itu bisa dipakai sekali dalam 2 menit
create or replace function public.dolan_jemput_minta(p_token text, p_nama text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); r dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  perform 1 from dolan_akun where id = a for update;
  select * into r from dolan_akun where nama_kunci = lower(btrim(coalesce(p_nama, '')));
  if r.id is null or not dolan__berteman(a, r.id) then return jsonb_build_object('ok', false, 'kode', 'teman_tak_bisa'); end if;
  if r.jangan_ganggu or r.terlihat is null or r.terlihat < now() - interval '110 seconds' then return jsonb_build_object('ok', false, 'kode', 'teman_sibuk'); end if;
  if exists (select 1 from dolan_jemput where dari = a and ke = r.id and status in ('minta', 'boleh') and sampai > now()) then return dolan__hp(a); end if;
  delete from dolan_jemput where dibuat < now() - interval '1 day';
  if (select count(*) from dolan_jemput where dari = a and ke = r.id and dibuat > now() - interval '1 hour') >= 5 then
    return jsonb_build_object('ok', false, 'kode', 'teman_sering');
  end if;
  insert into dolan_jemput(dari, ke) values (a, r.id);
  return dolan__hp(a);
end $$;

create or replace function public.dolan_jemput_jawab(p_token text, p_id bigint, p_boleh boolean, p_x double precision default null, p_z double precision default null)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token);
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  if p_boleh and not coalesce(abs(p_x) < 20000 and abs(p_z) < 20000, false) then return jsonb_build_object('ok', false, 'kode', 'isian_salah'); end if;
  update dolan_jemput set status = case when p_boleh then 'boleh' else 'tolak' end, x = case when p_boleh then p_x end, z = case when p_boleh then p_z end,
      sampai = now() + interval '2 minutes'
    where id = p_id and ke = a and status = 'minta' and sampai > now();
  if not found then return jsonb_build_object('ok', false, 'kode', 'jemput_lewat'); end if;
  return dolan__hp(a);
end $$;

create or replace function public.dolan_jemput_naik(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); j dolan_jemput;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into j from dolan_jemput where id = p_id and dari = a and status = 'boleh' and sampai > now() for update;
  if j.id is null or not dolan__berteman(a, j.ke) then return jsonb_build_object('ok', false, 'kode', 'jemput_lewat'); end if;
  if not dolan__ojek_bayar(a, 'teman') then return jsonb_build_object('ok', false, 'kode', 'koin_kurang'); end if;
  delete from dolan_jemput where id = j.id;                          -- titiknya tidak disimpan lebih lama
  return dolan__hp(a) || jsonb_build_object('x', j.x, 'z', j.z);
end $$;

-- ---------- izin: hanya fungsi publik yang boleh dipanggil browser ----------
do $$
declare f record; r text;
begin
  for f in select p.oid::regprocedure::text sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname like 'dolan\_%' loop
    execute 'revoke all on function ' || f.sig || ' from public';
    foreach r in array array['anon','authenticated'] loop
      if exists (select 1 from pg_roles where rolname = r) then
        execute 'revoke all on function ' || f.sig || ' from ' || r;
        if f.proname not like 'dolan\_\_%' then
          execute 'grant execute on function ' || f.sig || ' to ' || r;
        end if;
      end if;
    end loop;
  end loop;
end $$;

-- minta PostgREST membaca ulang daftar fungsi
notify pgrst, 'reload schema';
