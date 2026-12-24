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
  add column if not exists langkah jsonb not null default '[]'::jsonb; -- jalan ceritanya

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
  slot  text not null check (slot in ('kaos','topi','kacamata','punggung','tangan','efek')),
  harga integer not null check (harga > 0)
);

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

alter table public.dolan_akun     enable row level security;
alter table public.dolan_sesi     enable row level security;
alter table public.dolan_misi     enable row level security;
alter table public.dolan_tempat   enable row level security;
alter table public.dolan_event    enable row level security;
alter table public.dolan_penumpang enable row level security;
alter table public.dolan_barang   enable row level security;
alter table public.dolan_jalan    enable row level security;
alter table public.dolan_koin_log enable row level security;
alter table public.dolan_gagal    enable row level security;
-- Sengaja tanpa policy: anon / authenticated tidak bisa baca atau tulis langsung.
do $$
declare t text; r text;
begin
  foreach t in array array['dolan_akun','dolan_sesi','dolan_misi','dolan_tempat','dolan_event','dolan_penumpang','dolan_barang','dolan_jalan','dolan_koin_log','dolan_gagal'] loop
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
    "jaga":["nama"],"waktu":[],"tunggu":["detik"],"pesan":["teks"]}';
begin
  if new.id in ('ojek', 'kopi') then return new; end if;            -- ojek dan minigame kopi punya aturan sendiri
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
    if d = 'antar' and (jsonb_typeof(s->'orang') <> 'array' or jsonb_array_length(s->'orang') = 0) then raise exception 'Misi "%", langkah % (antar): orang harus daftar, minimal satu', new.id, i; end if;
    if d in ('ke','naik','cincin') and s ? 'kendaraan' and s->>'kendaraan' not in ('darat','motor','mobil','sport','vespa','jip','balap','pikap','angkot','becak','kuda','heli','jetski') then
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
  {"nama":"Stadion Brawijaya","x":1763,"z":-657.6},
  {"nama":"Taman Tirtoyoso","x":1623.6,"z":-821.9},
  {"nama":"Hutan Joyoboyo","x":2005.4,"z":-613.7},
  {"nama":"Pasar Banjaran","x":2363.5,"z":-1103.7},
  {"nama":"Terminal Lama","x":2428.4,"z":890.5},
  {"nama":"Pasar Gudang Garam","x":734.8,"z":-1352.3},
  {"nama":"Pondok Lirboyo","x":-2444.8,"z":398.7},
  {"nama":"Terminal Tamanan","x":-2764.8,"z":1628.3},
  {"nama":"Pasar Grosir","x":2329.3,"z":2564.9},
  {"nama":"Goa Selomangleng","x":-4431.4,"z":-383.2}
]$isi$::jsonb) as t(nama text, x double precision, z double precision)
on conflict (nama) do nothing;

insert into public.dolan_misi (id, hadiah, detik, jeda) values ('ojek', 0, 10, 0) on conflict (id) do nothing; -- hadiah ojek dihitung dari jarak
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('kopi', 15, 8, 120) on conflict (id) do nothing; -- minigame bikin kopi (kopi.js)

insert into public.dolan_misi (id, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, rahasia, tokoh, langkah)
select id, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, rahasia, tokoh, langkah from jsonb_to_recordset($isi$[
  {"id":"tahu","urut":10,"judul":"Tahu kuning naik ojek","nama":"Bu Tatik Tahu","info":"Antar tahu hangat ke tiga pelanggan yang sudah pegang nasi.","buka":["Tahu kuningku baru matang! Tiga pelanggan sudah pegang nasi, tapi belum ada lauknya.","Tolong antar, ya. Hati-hati, jangan dicicipi. Aku hitung, lho."],"hadiah":35,"detik":15,"jeda":300,"pos":[56,-88],"rahasia":false,"tokoh":{"rupa":{"shirt":"#ffd86b","style":"hijab","scarf":"#e2583e","sleeve":"long","bottom":"skirt","pants":"#8a5f86","apron":"#fff3dc"},"barang":["bando_tahu"]},"langkah":[{"do":"antar","jarak":[130,300],"teks":"Antar tahu ke pelanggan {i} dari {n}","orang":[{"nama":"Pak Joyo","tokoh":{"rupa":{"shirt":"#f2b53c","bottom":"sarong","pants":"#3f6b5a","hat":"peci","shoes":"sandal"}},"kata":["Akhirnya! Nasiku sudah dingin, tapi hatiku hangat."]},{"nama":"Bu Lastri","tokoh":{"rupa":{"shirt":"#e98a9c","style":"hijab","scarf":"#5b7fb8","bottom":"skirt","sleeve":"long","apron":"#fff3dc"}},"kata":["Wah, tahunya kuning. Seperti kaus kakiku."]},{"nama":"Mas Tomo","tokoh":{"rupa":{"shirt":"#7fb352","bottom":"short","style":"side","shoes":"sandal"},"barang":["es_teh"]},"kata":["Ini tahu? Tahu dari mana? Dari Bu Tatik, tahu!"]}]}]},
  {"id":"pecel","urut":20,"judul":"Pecel sebelum melempem","nama":"Mbok Yem","info":"Antar pecel tumpang ke Alun-Alun sebelum kerupuknya melempem.","buka":["Pecel tumpang satu, tujuannya Alun-Alun. Pembelinya Pak Lurah, orangnya sabar, kerupuknya tidak.","Kalau kerupuk melempem, aku yang malu se-Kediri. Cepat, ya!"],"hadiah":30,"detik":12,"jeda":300,"pos":[92,-322],"rahasia":false,"tokoh":{"rupa":{"shirt":"#3f8f83","style":"bun","hair":"#b9b4ae","bottom":"sarong","pants":"#7a3f3a","shoes":"sandal","apron":"#f2b53c"},"barang":["caping"]},"langkah":[{"do":"ke","tempat":[80,735],"nama":"Pak Lurah, Alun-Alun","teks":"Antar pecel sebelum kerupuknya melempem","waktu":{"laju":8,"tambah":25,"gagal":"Kerupuknya melempem. Mbok Yem menghela napas panjang."},"orang":{"nama":"Pak Lurah","tokoh":{"rupa":{"shirt":"#c79a5e","sleeve":"long","pants":"#6b5238","moustache":true,"hat":"peci"}}},"kata":["Kriuk!","Masih bunyi! Ini baru namanya pelayanan publik."]}]},
  {"id":"kucing","urut":30,"judul":"Oyen kabur lagi","nama":"Dik Salma","info":"Kejar kucing oren yang kabur karena mau dimandikan.","buka":["Huaaa! Oyen kabur! Tadi cuma mau kumandikan!","Dia suka lari kalau didekati. Kejar sambil lari, ya, Kak. Jangan pakai motor, nanti dia tambah ngambek."],"hadiah":45,"detik":12,"jeda":600,"pos":[112,-585],"rahasia":false,"tokoh":{"rupa":{"shirt":"#e98a9c","style":"bun","bottom":"skirt","pants":"#5b8fd0","build":{"h":0.72,"w":0.95}},"barang":["kc_hati"]},"langkah":[{"do":"kejar","nama":"Oyen","tokoh":{"khusus":"kucing"},"teks":"Kejar Oyen! Lari pakai Shift","cepat":7.6,"lambat":4.6,"lelah":0.12,"takut":8,"radius":34,"kata":["Oyen ketangkap! Bawa pulang ke Dik Salma."],"bawa":{"oceh":["Meong. (Artinya: ini belum selesai.)","Prrr…"]}},{"do":"ke","tempat":"pemberi","teks":"Bawa Oyen pulang ke Dik Salma","kata":["Oyen! Kamu dari mana saja?","Meong. (Artinya: dari mana-mana, dan akan ke mana-mana lagi.)"]}]},
  {"id":"ayam","urut":40,"judul":"Lima jago lepas","nama":"Pak Jago","info":"Tangkap lima ayam jago yang lepas di Pasar Bandar.","buka":["Waduh, kandangku kebuka! Lima jago keluar semua, dan mereka punya dendam pribadi sama orang pasar.","Tangkap pakai tangan, jangan pakai motor. Mereka tersinggung kalau diklakson."],"hadiah":50,"detik":8,"jeda":600,"pos":[-742,-356],"rahasia":false,"tokoh":{"rupa":{"shirt":"#c0392b","bottom":"sarong","pants":"#24406b","moustache":true,"shoes":"sandal"},"barang":["blangkon"]},"langkah":[{"do":"kejar","nama":"Ayam jago","daftar":[{"khusus":"ayam","warna":"#c8502c"},{"khusus":"ayam","warna":"#fbf6ea"},{"khusus":"ayam","warna":"#3d4658"},{"khusus":"ayam","warna":"#8a5230"},{"khusus":"ayam","warna":"#e0982a"}],"teks":"Tangkap ayam: {dapat} dari {n}","cepat":5.4,"lelah":0,"takut":5.5,"radius":26,"kata":["Petok! Dapat!","Kena! Bulunya lembut, orangnya galak.","Satu lagi masuk kandang.","Petok petok! Dia protes."]},{"do":"bicara","teks":["Lengkap! Lima jago, lima masalah.","Yang putih itu namanya Kapten. Dia titip salam."]}]},
  {"id":"sandal","urut":50,"judul":"Sandal yang tertukar","nama":"Mas Marbot","info":"Cari empat sandal jamaah yang tersebar di sekitar Masjid Agung.","buka":["Sandal jamaah hilang empat, dan semuanya sebelah kiri. Ini bukan pencuri, ini seniman.","Tolong carikan di sekitar sini. Makin dekat, angkanya makin kecil."],"hadiah":40,"detik":10,"jeda":600,"pos":[-36,802],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fafafa","sleeve":"long","bottom":"sarong","pants":"#3f6b5a","hat":"peci","shoes":"sandal"}},"langkah":[{"do":"cari","benda":"sandal","jumlah":4,"warna":["#e2583e","#5b8fd0","#f2b53c","#7fb352"],"jarak":[9,42],"teks":"Sandal {dapat} dari {n}. Yang terdekat {dekat} m","kata":["Ketemu! Masih hangat.","Sandal kiri. Kanan sudah tua.","Ini sandal atau perahu?","Ukuran 47. Hebat."]},{"do":"ke","tempat":"pemberi","teks":"Kembalikan sandalnya ke Mas Marbot","kata":["Alhamdulillah, lengkap. Pelakunya ternyata kucing oren.","Katanya cuma pinjam."]}]},
  {"id":"pocong","urut":60,"judul":"Pocong minta tumpangan","nama":"Pocong Mumun","info":"Mumun capek melompat dan mau pulang. Jangan panik.","buka":["Permisi… jangan lari dulu! Aku cuma mau numpang.","Lompat dari sini ke Pasar Bandar itu jauh, betisku pegal. Antar, ya? Aku ringan, kok."],"hadiah":60,"detik":12,"jeda":600,"pos":[-196,-262],"rahasia":false,"tokoh":{"khusus":"pocong"},"langkah":[{"do":"bonceng","nama":"Mumun","oceh":["Boing. Eh, di motor tidak usah lompat, ya? Enak.","Orang-orang kok pada lari? Aku kan sudah mandi.","Kalau ada tanjakan bilang. Aku tidak bisa pegangan.","Dingin, ya. Padahal aku sudah pakai selimut."]},{"do":"ke","tempat":[-752,-370],"nama":"Pohon beringin Mumun","teks":"Antar Mumun pulang. Dia ikut di belakangmu"},{"do":"turun"},{"do":"bicara","teks":["Boing! Sampai. Baru kali ini ada yang tidak teriak.","Kalau malam Jumat butuh teman ngobrol, panggil saja. Aku libur hari lain."]}]},
  {"id":"jaranan","urut":70,"judul":"Penari jaranan cadangan","nama":"Mbah Barong","info":"Ikuti gerakan Mbah Barong dengan tombol emote 1 sampai 4.","buka":["Penariku sakit perut kebanyakan sambal! Kamu gantikan, ya.","Lihat gerakan yang kusebut, lalu tekan emote yang sama: 1 👋, 2 👍, 3 😊, 4 💃. Enam benar dari delapan sudah kuanggap pro."],"hadiah":40,"detik":10,"jeda":600,"pos":[82,742],"rahasia":false,"tokoh":{"rupa":{"shirt":"#d63b2c","sleeve":"long","pants":"#2a2027","shoes":"sandal"},"barang":["barongan","kuda_lumping"]},"langkah":[{"do":"gerak","jumlah":8,"minimal":6,"gagal":"Benar {ok} dari {n}. Mbah Barong bilang: \"Besok latihan lagi.\""},{"do":"bicara","teks":["Benar {ok} dari {n}! Darah penari mengalir di betismu.","Besok kita pentas di hajatan. Bayarannya nasi kotak."]}]},
  {"id":"selfie","urut":80,"judul":"Juru foto dadakan","nama":"Mbak Selfi","info":"Temani Mbak Selfi berfoto di tiga tempat di sekitar Jalan Dhoho.","buka":["Kak, fotoin aku, dong! Tripod-ku patah, dan pacarku… ya, sama-sama patah.","Tiga tempat saja. Aku ikut Kakak."],"hadiah":30,"detik":10,"jeda":600,"pos":[296,-338],"rahasia":false,"tokoh":{"rupa":{"shirt":"#f08a4b","style":"long","bottom":"short","pants":"#4b6a94","bag":"#c86aa0"},"barang":["kc_hitam","fx_hati"]},"langkah":[{"do":"bonceng","nama":"Mbak Selfi","oceh":["Bajuku cocok sama aspalnya, tidak?","Fotonya jangan pas aku kedip.","Followers-ku naik satu! Oh, itu ibuku."]},{"do":"ke","tempat":[312,-345],"nama":"Stasiun Kediri","teks":"Foto 1 dari 3: Stasiun Kediri"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Menunggu kereta, atau kepastian.\""},{"do":"ke","tempat":[120,-262],"nama":"Hotel Grand Surya","teks":"Foto 2 dari 3: Hotel Grand Surya"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Checkout keranjang, bukan hotel.\""},{"do":"ke","tempat":[46.5,23.8],"nama":"Dolan Mart","teks":"Foto 3 dari 3: Dolan Mart"},{"do":"aksi","tombol":"📸 Cekrek!","teks":"Tekan tombol Cekrek!","foto":true,"besar":"CEKREK!","kata":"Caption: \"Kediri, I'm in love.\""},{"do":"turun"},{"do":"bicara","teks":["Hasilnya bagus semua! Jempol Kakak cuma masuk di dua foto.","Nanti aku tag, ya. Kalau ingat."]}]},
  {"id":"manten","urut":90,"judul":"Manten kesiangan","nama":"Mas Bayu Manten","info":"Antar pengantin pria ke Masjid Agung sebelum penghulunya pulang.","buka":["Tolong! Hari ini aku nikah, dan aku ketiduran di hotel!","Penghulu sudah di Masjid Agung. Kalau aku telat, mertuaku mengganti aku sama kulkas. Naik kendaraan, ya, jangan jalan kaki!"],"hadiah":70,"detik":12,"jeda":600,"pos":[122,-236],"rahasia":false,"tokoh":{"rupa":{"shirt":"#2a2027","sleeve":"long","bottom":"sarong","pants":"#8a5230","trim":"#f2b53c"},"barang":["blangkon","fx_kembang"]},"langkah":[{"do":"bonceng","nama":"Mas Bayu","oceh":["Saya terima nikahnya… aduh, namanya siapa tadi?","Penghulunya sudah minum teh tiga gelas!","Mertua menelepon. Aku pura-pura sinyal jelek.","Kalau telat, aku pindah ke Blitar saja."]},{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan dulu, Mas Bayu ikut"},{"do":"ke","tempat":[-30,800],"nama":"Masjid Agung","teks":"Ngebut ke Masjid Agung!","waktu":{"laju":9,"tambah":30,"gagal":"Penghulunya pulang. Mas Bayu pindah ke Blitar."}},{"do":"turun"},{"do":"bicara","teks":["Sah? Sah! Eh, belum. Tapi sudah sampai!","Kamu kuundang makan. Rendangnya jangan diambil semua."]}]},
  {"id":"balon","urut":100,"judul":"Balon terbang semua","nama":"Om Badut Bejo","info":"Lompat dan tangkap tujuh balon sebelum hilang ke Nganjuk.","buka":["Bersin sekali, balonku lepas semua! Tujuh biji!","Mereka melayang rendah di sekitar sini. Dekati lalu lompat pakai Spasi. Yang merah agak sombong."],"hadiah":45,"detik":8,"jeda":600,"pos":[52,772],"rahasia":false,"tokoh":{"rupa":{"shirt":"#5b8fd0","pants":"#e2583e","hair":"#f2b53c","shoes":"#f2b53c"},"barang":["balon"],"khusus":"badut"},"langkah":[{"do":"cari","benda":"balon","lompat":true,"jumlah":7,"warna":["#e2392e","#f2b53c","#3f9b52","#5b8fd0","#c86aa0","#f08a4b","#8d6cc0"],"jarak":[7,34],"teks":"Balon {dapat} dari {n}. Terdekat {dekat} m, lompat!","kata":["Dapat! Jangan bersin.","Hap!","Satu balon insaf.","Lompatanmu elegan."]},{"do":"bicara","teks":["Lengkap! Sini, kutiupkan satu lagi. Hatsyi!","Aduh."]}]},
  {"id":"bakso","urut":110,"judul":"Bakso jangan tumpah","nama":"Cak Bakso","info":"Antar tiga mangkuk bakso penuh kuah. Ngebut berarti tumpah.","buka":["Gerobakku ban-nya kempes. Tiga mangkuk ini harus sampai, dan kuahnya harus ikut sampai.","Jangan ngebut, jangan nabrak, jangan lompat. Kuah habis, kamu yang jadi pentolnya."],"hadiah":45,"detik":12,"jeda":600,"pos":[46,60],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fff3dc","bottom":"short","pants":"#3d4658","shoes":"sandal","apron":"#5b8fd0","moustache":true}},"langkah":[{"do":"jaga","nama":"Kuah","batas":13,"gagal":"Kuahnya habis di jalan. Tinggal bakso garing."},{"do":"antar","jarak":[120,260],"teks":"Mangkuk {i} dari {n}","orang":[{"nama":"Mbak Rina","tokoh":{"rupa":{"shirt":"#5b8fd0","style":"bun","bottom":"skirt","pants":"#c86aa0","glasses":true}},"kata":["Slurp! Kuahnya masih ada, aku terharu."]},{"nama":"Dik Danu","tokoh":{"rupa":{"shirt":"#e2583e","bottom":"short","build":{"h":0.7,"w":0.95}},"barang":["bando_tahu"]},"kata":["Pentolnya bulat sempurna. Kamu juga."]},{"nama":"Mbah Karto","tokoh":{"rupa":{"shirt":"#f4e3c3","bottom":"sarong","moustache":true,"hair":"#cfcfcf"},"barang":["blangkon"]},"kata":["Sambalnya mana? Oh, di bajumu."]}]}]},
  {"id":"kebut","urut":120,"judul":"Kebut siang bolong","nama":"Bang Kebut","info":"Lewati delapan gerbang dari Stadion Brawijaya sebelum waktu habis.","buka":["Katanya kamu jago nyetir? Buktikan. Delapan gerbang, satu nyawa, nol rupiah.","Ambil kendaraan dulu. Hitungan mulai waktu kamu naik."],"hadiah":60,"detik":10,"jeda":600,"pos":[1716,-628],"rahasia":false,"tokoh":{"rupa":{"shirt":"#e2583e","sleeve":"long","pants":"#2a2f45","trim":"#fff"},"barang":["helm_ojek"]},"langkah":[{"do":"naik","kendaraan":"darat","teks":"Naik kendaraan darat dulu"},{"do":"gerbang","jumlah":8,"jarak":130,"laju":12,"tambah":14,"gagal":"Waktu habis. Bang Kebut menguap."},{"do":"bicara","teks":["Sisa {sisa} detik! Rambutku sampai pindah belahan.","Kamu resmi anggota Geng Kebut. Anggotanya dua orang, termasuk kamu."]}]},
  {"id":"tuyul","urut":130,"judul":"Tuyul pencuri receh","nama":"Bu Juragan","info":"Kejar tuyul yang membawa lari kembalian di Pasar Setono Betek.","buka":["Maling! Eh, tuyul! Kembalianku dibawa lari sama anak kecil botak!","Dia lincah, tapi gampang kehabisan napas. Kejar terus, jangan kasih istirahat!"],"hadiah":55,"detik":6,"jeda":600,"pos":[542,312],"rahasia":false,"tokoh":{"rupa":{"shirt":"#8d6cc0","style":"bun","sleeve":"long","bottom":"skirt","pants":"#f2b53c","bag":"#c0392b"},"barang":["fx_koin"]},"langkah":[{"do":"kejar","nama":"Tuyul","tokoh":{"rupa":{"skin":"#cfe0b8","hair":"#cfe0b8","shirt":"#cfe0b8","bottom":"short","pants":"#fbf8ee","shoes":"sandal","trim":"#cfe0b8"},"khusus":"karung","skala":0.66},"teks":"Kejar tuyulnya!","cepat":9,"lambat":5,"lelah":0.14,"takut":10,"radius":60,"naik":true,"ejek":["Tidak kena!","Receh, receh!","Aku cuma pinjam!","Hosh… hosh… sebentar…"],"menyerah":["Ampun, Kak! Aku cuma mau beli es krim.","Ini kembaliannya. Kurang dua ratus, sudah jadi permen."]},{"do":"ke","tempat":"pemberi","teks":"Kembalikan uangnya ke Bu Juragan","kata":["Kurang dua ratus? Ya sudah, anggap parkir."]}]},
  {"id":"heli","urut":140,"judul":"Patroli udara","nama":"Kapten Surya","info":"Terbangkan helikopter lewat enam cincin dari Bandara Gudang Garam.","buka":["Pilotku cuti karena mabuk udara. Ironis.","Kamu bawa helikopternya, lewati enam cincin, lalu mendarat lagi di helipad. Naik pakai Spasi, turun pakai Shift."],"hadiah":90,"detik":15,"jeda":900,"pos":[-722,-3146],"rahasia":false,"tokoh":{"rupa":{"shirt":"#fafafa","pants":"#24406b","hat":"cap","hatCol":"#24406b","shoes":"#2b2d35"},"barang":["kc_hitam"]},"langkah":[{"do":"naik","kendaraan":"heli","teks":"Naik ke helikopter di helipad"},{"do":"cincin","titik":[[-700,16,-3070],[-640,24,-2970],[-560,31,-2880],[-670,35,-2800],[-765,27,-2890],[-745,18,-3010]]},{"do":"ke","tempat":[-702,-3158],"pas":true,"r":17,"nama":"Helipad","teks":"Mendarat pelan di helipad","kendaraan":"heli"},{"do":"bicara","teks":["Mendarat utuh! Rekor baru untuk bulan ini.","Kalau pilotku tidak pulang, seragamnya buat kamu."]}]},
  {"id":"jetski","urut":145,"judul":"Penjaga sungai takut air","nama":"Cak Banyu","info":"Bonceng Cak Banyu naik jet ski, patroli Kali Brantas lewat sembilan gerbang air.","buka":["Aku penjaga Kali Brantas. Sudah lima tahun. Rahasia ya: aku tidak bisa berenang.","Hari ini wajib patroli sampai lewat bawah Jembatan Brawijaya. Kamu yang nyetir, aku yang merem."],"hadiah":70,"detik":45,"jeda":600,"pos":[-248.4,149.8],"rahasia":false,"tokoh":{"rupa":{"shirt":"#ff7a2a","pants":"#24406b","bottom":"short","hat":"cap","hatCol":"#ff7a2a","shoes":"sandal"}},"langkah":[{"do":"naik","kendaraan":"jetski","teks":"Naik jet ski di dermaga"},{"do":"bonceng","oceh":["Itu tadi ikan atau buaya? Jangan dijawab.","Pelan, topiku baru lunas!","Kalau aku jatuh, bilang ke ibuku aku pemberani.","Airnya masuk hidung. Rasanya seperti kopi tanpa kopi."]},{"do":"waktu","detik":200,"gagal":"Patrolinya kesorean. Buayanya sudah pulang semua."},{"do":"cincin","kendaraan":"jetski","nama":"Gerbang air","titik":[[-330,0.6,120],[-405,0.6,0],[-458,0.6,-120],[-536,0.6,-220],[-588,0.6,-390],[-628,0.6,-690],[-600,0.6,-440],[-486,0.6,-180],[-372,0.6,60]]},{"do":"ke","tempat":"pemberi","r":8,"kendaraan":"jetski","teks":"Antar Cak Banyu kembali ke dermaga"},{"do":"turun"},{"do":"bicara","teks":["Daratan! Aku rindu kamu, daratan.","Laporan patroli: sungai aman, celanaku basah. Ini bagianmu."]}]},
  {"id":"kereta","urut":150,"judul":"Kereta kencana Dewi","nama":"Dewi Sekar","info":"Antar Dewi Sekar dengan kereta kuda ke Taman Sekartaji.","buka":["Kisanak menemukan kereta kudaku! Sudah lama ia sembunyi di hutan.","Antar aku ke Taman Sekartaji. Harus naik kereta kuda. Aku pernah coba angkot, mahkotaku nyangkut di pintu."],"hadiah":100,"detik":15,"jeda":900,"pos":[45,10],"rahasia":true,"tokoh":{"rupa":{"shirt":"#3f9b52","style":"long","bottom":"skirt","pants":"#8a5230","trim":"#f2b53c"},"barang":["mahkota","fx_kembang"]},"langkah":[{"do":"bonceng","nama":"Dewi Sekar","oceh":["Dulu jalan ini sepi. Sekarang banyak yang jual es teh.","Kudanya bernama Panji. Dia suka wortel dan drama.","Rakyatku, minggir! Eh, permisi, maksudnya.","Kereta kencana kok ada klaksonnya, ya?"]},{"do":"naik","kendaraan":"kuda","teks":"Naik kereta kudanya, Dewi ikut di belakang"},{"do":"ke","tempat":[-1035,-799],"nama":"Taman Sekartaji","teks":"Antar Dewi Sekar dengan kereta kuda","kendaraan":"kuda","salah":"Dewi hanya mau turun dari kereta kuda"},{"do":"turun"},{"do":"bicara","teks":["Terima kasih, Kisanak. Perjalanan ini layak masuk relief candi.","Panji juga titip salam. Dan titip wortel."]}]}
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

-- ---------- daftar barang (id dan harga harus sama dengan busana.js) ----------
insert into public.dolan_barang (id, slot, harga) values
  ('kaos_dolan',   'kaos',      60),
  ('kaos_tahu',    'kaos',      70),
  ('kaos_slg',     'kaos',      80),
  ('kaos_jaranan', 'kaos',      90),
  ('jersey_ungu',  'kaos',     120),
  ('batik',        'kaos',     150),
  ('caping',       'topi',      40),
  ('bando_tahu',   'topi',      65),
  ('blangkon',     'topi',      75),
  ('helm_ojek',    'topi',      90),
  ('barongan',     'topi',     180),
  ('mahkota',      'topi',     500),
  ('kc_hitam',     'kacamata',  45),
  ('kc_hati',      'kacamata',  55),
  ('kc_renang',    'kacamata',  60),
  ('ransel',       'punggung',  85),
  ('besek',        'punggung', 130),
  ('sayap',        'punggung', 350),
  ('es_teh',       'tangan',    30),
  ('balon',        'tangan',    50),
  ('payung',       'tangan',    70),
  ('kuda_lumping', 'tangan',   220),
  ('fx_kembang',   'efek',     160),
  ('fx_hati',      'efek',     160),
  ('fx_koin',      'efek',     300)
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
                             'barang', to_jsonb(barang), 'pakai', pakai)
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
  select jsonb_build_object('ok', true, 'kali', dolan__kali(),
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
declare a uuid := dolan__siapa(p_token); j dolan_jalan; m dolan_misi; lama numeric; h int; jarak int; hari int;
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
  h := greatest(least(h, 2500 - hari), 0);                          -- batas 2500 koin per hari
  update dolan_jalan set selesai = now(), hadiah = h where id = j.id;
  update dolan_akun set koin = koin + h, total_koin = total_koin + h, misi_beres = misi_beres + 1 where id = a;
  insert into dolan_koin_log(akun, jumlah, sebab) values (a, h, 'misi:' || m.id);
  return jsonb_build_object('ok', true, 'hadiah', h, 'akun', dolan__kartu(a));
end $$;

-- ---------- Dolan Mart ----------
create or replace function public.dolan_beli(p_token text, p_barang text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare a uuid := dolan__siapa(p_token); b dolan_barang; r dolan_akun;
begin
  if a is null then return jsonb_build_object('ok', false, 'kode', 'sesi_habis'); end if;
  select * into b from dolan_barang where id = p_barang;
  if b.id is null then return jsonb_build_object('ok', false, 'kode', 'barang_tak_ada'); end if;
  select * into r from dolan_akun where id = a for update;          -- kunci: dua klik tidak beli dua kali
  if p_barang = any(r.barang) then return jsonb_build_object('ok', false, 'kode', 'sudah_punya'); end if;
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

create or replace function public.dolan_papan()
returns jsonb language sql stable security definer set search_path = public, extensions, pg_temp as
$$ select jsonb_build_object('ok', true, 'papan', coalesce(jsonb_agg(jsonb_build_object('nama', nama, 'total', total_koin, 'misi', misi_beres)), '[]'::jsonb))
     from (select nama, total_koin, misi_beres from dolan_akun where total_koin > 0
            order by total_koin desc, dibuat limit 10) x $$;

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
