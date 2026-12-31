# Menambah misi dan event

Misi, event, tempat dan penumpang ojek disimpan di database. Menambah atau mengubahnya cukup lewat
SQL Editor Supabase. Kode game tidak perlu diubah dan game tidak perlu dipasang ulang.

Pemain yang sedang bermain melihat perubahan paling lambat 5 menit kemudian. Pemain yang membuka
ulang halaman langsung melihatnya.

**Syarat:** `supabase/dolan.sql` sudah pernah dijalankan di SQL Editor. File itu aman dijalankan
ulang: misi yang sudah kamu ubah di database tidak ditimpa. Selama file itu belum dijalankan, game
memakai salinan di `assets/misi.json`.

## 1. Contoh: event dengan satu misi baru

Salin, ubah isinya, lalu jalankan di SQL Editor.

```sql
-- contoh-event
-- Selama event, hadiah SEMUA misi dikali 2.
insert into public.dolan_event (id, judul, info, pengali, mulai, sampai) values
  ('festival_jajan', 'Festival Jajan Kediri', 'Semua hadiah koin dobel sampai tahun baru.', 2,
   '2026-12-24 00:00+07', '2027-01-02 00:00+07');

-- Misi ini hanya muncul selama event-nya buka.
insert into public.dolan_misi (id, event, urut, judul, nama, info, buka, hadiah, detik, jeda, pos, tokoh, langkah) values (
  'getuk_dobel', 'festival_jajan', 5,
  'Getuk pisang rebutan', 'Bu Getuk',
  'Antar getuk pisang ke dua pembeli, lalu lapor.',
  '["Getuk pisangku laris!", "Tolong antar dua bungkus, ya."]',
  40, 15, 300,
  '[62, -60]',
  '{"rupa": {"shirt": "#f2b53c", "style": "hijab", "scarf": "#7a3f3a", "bottom": "skirt", "apron": "#fff3dc"}, "barang": ["besek"]}',
  '[
    {"do": "antar", "teks": "Getuk {i} dari {n} untuk {nama}", "orang": [
      {"nama": "Mas Joko", "kata": ["Wah, masih hangat!"]},
      {"nama": "Bu Sri", "kata": ["Pas untuk arisan."]}]},
    {"do": "ke", "tempat": "pemberi", "teks": "Lapor ke Bu Getuk"},
    {"do": "bicara", "teks": ["Ludes semua! Matur nuwun."]}
  ]');
```

Setelah tanggal `sampai`, event dan misinya hilang sendiri dan hadiah kembali normal.

Awalan `id` event menentukan hiasan kota (`acara.js`): `tahun_baru`, `hari_jadi`, atau `agustusan`. Awalan lain tidak
memberi hiasan, tetapi misi dan pengalinya tetap jalan. Event bawaan bertanggal 2027. Untuk tahun berikutnya, salin baris
event dan misinya dengan id baru, misalnya `agustusan_2028`, lalu ganti tanggalnya.

## 2. Contoh lain

```sql
-- contoh-jetski: misi tetap, tanpa event, lewat gerbang di Kali Brantas
insert into public.dolan_misi (id, judul, nama, info, buka, hadiah, detik, jeda, pos, tokoh, langkah) values (
  'patroli_kali', 'Patroli kali', 'Pak Bengawan', 'Keliling tiga gerbang air naik jet ski.',
  '["Tolong cek sungainya, ya."]', 35, 15, 600, '[-245.5, 153.5]',
  '{"rupa": {"shirt": "#5b8fd0", "bottom": "short", "hat": "bucket"}}',
  '[
    {"do": "naik", "kendaraan": "jetski", "teks": "Naik jet ski di dermaga"},
    {"do": "waktu", "detik": 120, "gagal": "Keburu sore."},
    {"do": "cincin", "kendaraan": "jetski", "nama": "Gerbang air",
     "titik": [[-333, 1.5, 117], [-406, 1.5, -2], [-333, 1.5, 117]]},
    {"do": "waktu", "detik": 0}
  ]');
```

```sql
-- contoh-ubah: ganti hadiah, tutup sementara, buka lagi
update public.dolan_misi set hadiah = 50 where id = 'tahu';
update public.dolan_misi set aktif = false where id = 'kebut';
update public.dolan_misi set aktif = true where id = 'kebut';
```

```sql
-- contoh-tempat: tempat baru dan penumpang ojek baru
insert into public.dolan_tempat (nama, x, z) values ('Warung Uji', 60, -120);
insert into public.dolan_penumpang (id, nama, gaya, ucap, oceh, tamat, tokoh) values
  ('mas_telat', 'Mas Telat', 'telat', 'Cepat, Mas, sudah ditunggu!', '["Aduh, lampu merah."]', 'Sampai! Untung kamu ngebut.',
   '{"rupa": {"shirt": "#e2583e"}}');
```

Tutup misi dengan `aktif = false`, jangan dihapus. Misi yang pernah dimainkan tidak bisa dihapus,
karena riwayat koin pemain menunjuk ke sana.

## 3. Kolom misi

| Kolom | Isi |
| --- | --- |
| `id` | Huruf kecil, angka, garis bawah. Jangan diganti setelah dipakai. |
| `judul`, `info` | Teks di daftar Misi. |
| `nama`, `tokoh` | Nama dan rupa pemberi misi (bagian 5). |
| `buka` | Kalimat pembuka, daftar. |
| `pos` | Tempat pemberi misi: `[x, z]` atau nama di `dolan_tempat`, misalnya `"Masjid Agung"`. |
| `hadiah` | Koin, 0 sampai 1000. Dihitung di server. |
| `detik` | Waktu tercepat yang masuk akal. Penyelesaian yang lebih cepat dari ini ditolak server. |
| `jeda` | Detik sebelum pemain boleh mengulang. |
| `langkah` | Jalan ceritanya, dijalankan berurutan (bagian 4). |
| `event` | Kosong berarti selalu ada. |
| `bab` | Wilayah untuk titipan harian: 1 pusat kota, 2 sampai 4 wilayah lain. Kosong berarti tidak ikut diundi. |
| `urut`, `aktif`, `rahasia` | Urutan di database, buka/tutup, dan hanya muncul setelah kereta kuda ditemukan. |

**Mencari koordinat:** buka game dengan tambahan `?koordinat` di alamatnya. Angka `[x, z]` tampil di
pojok kiri bawah, di sebelah nama jalan. Berdirilah di titiknya lalu salin.

## 4. Pilihan `langkah`

Yang **tebal** wajib. Teks boleh memakai `{i}`, `{n}`, `{nama}`, `{dapat}` pada langkah yang menghitung.

| `do` | Yang dilakukan pemain | Isi |
| --- | --- | --- |
| `bicara` | Membaca percakapan | **`teks`** (daftar), `siapa` |
| `ke` | Pergi ke satu tempat | **`tempat`** (`"pemberi"`, `[x, z]` atau nama), `nama`, `teks`, `orang` {`nama`, `tokoh`}, `kata`, `waktu` {`laju`, `tambah`, `gagal`}, `kendaraan`, `salah`, `r` (jarak sampai, meter), `pas` (tepat di titik, bukan di trotoar) |
| `antar` | Mengantar ke beberapa orang di trotoar acak | **`orang`** (daftar {`nama`, `tokoh`, `kata`}), `teks`, `jarak` [min, maks] |
| `bonceng` | Pemberi misi ikut | `oceh`, `nama`, `tokoh` |
| `turun` | Yang membonceng turun | |
| `naik` | Harus naik kendaraan dulu. Jenis tertentu (misalnya `becak`, `angkot`) diparkir di tepi jalan terdekat kalau tidak ada dalam 45 m. Taruh `pos` dekat jalan: jalan yang lebih jauh dari 260 m tidak dicari | **`kendaraan`**, `teks` |
| `kejar` | Menangkap yang kabur | **`tokoh`** atau **`daftar`**, `nama`, `teks`, `kata`, `ejek`, `menyerah`, `bawa` {`oceh`}, `cepat`, `lambat`, `lelah`, `takut`, `radius`, `naik` (boleh dari kendaraan) |
| `cari` | Mengumpulkan benda | **`benda`** (`"sandal"`, `"balon"` atau emoji), `jumlah`, `jarak`, `teks`, `kata`, `warna`, `lompat` (melayang, harus dilompati), `kolam` (id kolam: bendanya mengapung di air) |
| `aksi` | Menekan tombol | **`tombol`**, `teks`, `foto`, `besar`, `kata` |
| `gerak` | Meniru gerakan | `jumlah`, `minimal`, `gagal` |
| `gerbang` | Balapan di jalan | `jumlah`, `jarak`, `laju`, `tambah`, `gagal` |
| `cincin` | Lewat cincin | **`titik`** (daftar `[x, tinggi, z]`), `kendaraan` (bawaan `heli`), `nama` |
| `jaga` | Bawaan rusak kalau ngebut atau nabrak | **`nama`**, `batas` (laju), `gagal` |
| `waktu` | Batas waktu; `detik: 0` mematikannya | `detik`, `gagal` |
| `tunggu` | Jeda | **`detik`** |
| `mampir` | Melihat barang di toko sungguhan yang diundi | `jenis` (`"kuliner"` atau kosong), `lihat` (jumlah barang), `teks`, `toko` (id satu toko; dipakai misi sponsor, tanpa pengganti toko lain). Misinya tersembunyi kalau tidak ada toko yang cocok, dan tidak ikut titipan harian. |
| `pesan` | Pesan singkat | **`teks`** |
| `bergilir` | Satu daftar langkah per giliran: penyelesaian pertama memakai daftar pertama, dan seterusnya | **`daftar`** (daftar berisi daftar `langkah`) |
| `dikejar` | Pak Pol mengejar sampai pemain lolos atau berhenti. Taruh `naik` sebelumnya | `teks` |
| `lomba` | Adu cepat dengan beberapa lawan. `lintas` berisi id kolam (`"pagora"`, `"tirtoyoso"`) untuk renang, atau daftar titik `[x, z]` untuk lari | **`lintas`**, **`lawan`** (daftar {`nama`, `tokoh`, `laju`}), `bolak` (berapa kali panjang kolam, bawaan 2), `juara` (peringkat terburuk yang masih lolos, bawaan 1), `gagal`. Mengisi `{juara}`, `{n}`, `{detik}`. Laju pemain: lari 8,5; renang cepat 3,3 selama napas ada |
| `penalti` | Menendang bola ke gawang yang dijaga | **`bola`** `[x, z]`, **`gawang`** `[x, z]` (tengah garis gawang), `kiper` (rupa), `jumlah` (bawaan 5), `minimal` (bawaan 3), `cukup`, `ejek`, `gagal`. Mengisi `{gol}`, `{n}` |

`kendaraan`: `darat` (apa saja di jalan), `motor`, `mobil`, `sport`, `vespa`, `jip`, `balap`,
`pikap`, `angkot`, `becak`, `bus`, `kelinci` (kereta kelinci), `pemadam`, `kuda`, `heli`, `jetski`. Untuk `jetski`, tinggi di `titik` adalah 1.5
dan semua titik harus di air.

Jenis langkah yang benar-benar baru tetap butuh kode: tambah di `LANGKAH` (`misi.js`) dan di
`dolan__cek_misi()` (`supabase/dolan.sql`).

## 5. Rupa tokoh

`tokoh` berisi `{"rupa": {...}, "barang": [...], "khusus": "...", "skala": 1}`. Semuanya boleh kosong.

- `rupa`: warna `shirt`, `pants`, `skin`, `hair`, `scarf`, `apron`; `style` (`bun`, `hijab`, `long`,
  `side`); `bottom` (`sarong`, `short`, `skirt`); `sleeve` (`long`); `shoes` (`sandal`); `hat`
  (`peci`, `cap`, `bucket`, `caping`, `helmet`); `moustache`, `glasses` (`true`).
- `barang`: barang Dolan Mart, misalnya `caping`, `blangkon`, `barongan`, `besek`, `es_teh`, `payung`.
- `khusus`: `pocong`, `kambing`, `galon`, `kucing`, `ayam`, atau tempelan `astronot`, `kardus`,
  `badut`, `karung`.

## 6. Kalau salah tulis

Database menolak misi yang salah dan menyebut letak salahnya, misalnya
`Misi "x", langkah 2 (naik): "kendaraan" wajib diisi`. Misi yang lolos tetapi tidak dikenal versi
game pemain akan dilewati, misi lain tetap jalan.

## 7. Untuk pengembang

Kerjaan (ojek, tukang pentol, barista) bukan misi berlangkah. Hadiah, `detik`, dan `jeda`-nya ada di
`dolan.sql`, sedangkan pangkat, seragam, dan bab Buku Dolan ada di `kerja.js`. Misi baru baru punya
cap kalau id-nya ditambahkan ke salah satu bab di sana.

`assets/misi.json` adalah salinan cadangan dan sumber isi awal di `supabase/dolan.sql`. Setelah
mengubahnya, jalankan `node tools/misi_sql.mjs`.
