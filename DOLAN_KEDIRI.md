# Dolan Kediri

Jalan-jalan keliling Kota Kediri dalam bentuk 3D, mampir ke tokonya, lalu pesan
atau tanya-tanya lewat WhatsApp pemilik toko. Bukan game aksi — lebih seperti
e-commerce yang bisa dijelajahi dengan kaki, bergaya *warung simulator* (3D hangat,
dilihat dari atas), bukan GTA.

Dibuat dari basis game lama (Grand Tex Avenue / Kediri Stories) di repo
`textureGameAvenue`. Branch ini — **beda game**.

---

## 1. Ide & model bisnis

Banyak orang Kediri mencari barang yang sebenarnya ada di kota sendiri, tapi tidak
tahu tokonya di mana. Dolan Kediri mempertemukan mereka:

- **Pemain**: jalan-jalan di kota, cari barang/tempat makan/kopi, masuk toko, lihat
  barang, masukkan ke keranjang, lalu checkout atau bertanya — semuanya diarahkan ke
  **WhatsApp admin toko** dengan pesan berisi daftar barang.
- **Toko**: **bayar sekali** untuk masuk peta (passive income buat pemilik game).
  Tiap toko mengatur sendiri promonya. Misi warga (ojek dan misi lucu) milik game.
- **Kunci jualannya: akurasi.** Target pelanggan adalah toko. Kalau tokonya tidak ada
  atau salah tempat di peta, mereka tidak mau pasang. Maka peta harus semirip mungkin
  dengan Kota Kediri asli.

---

## 2. Status terakhir — v1.13.0 (2026-12-27)

Versi dicatat di tiga tempat yang harus selalu seiring: `VERSION`, `GAME_VERSION` di
`main.js`, dan tag `?v=` di `index.html` serta impor antar-modul. Riwayat lengkap ada
di [CHANGELOG.md](CHANGELOG.md).

### Sudah jalan

- **Kota Kediri dari data nyata**, bukan kota rekaan. 4.065 tempat (naik dari 2.922),
  duplikat sudah digabung. ~5.900 bangunan punya jenis dengan bentuk 3D sendiri.
- **Bangunan 3D per jenis** (`gedung.js`): sekolah, kampus, TK, kantor, masjid,
  gereja, klenteng, pura, rumah sakit, mall, pasar, hotel, bank, minimarket, SPBU,
  pabrik, ruko, warung, stasiun. Posisi & denah nyata; tampilan generik per jenis
  (belum meniru fasad asli).
- **Papan nama tempat** menempel di dinding bangunan yang menghadap jalan alamatnya.
  Pemilik gedung besar (hotel, bank, kantor, sekolah, RS) memakai papan di gedungnya;
  pemain bisa buka lokasi aslinya lewat tombol **Google Maps** di kartu tempat.
- **Lapak kaki lima** (nasi goreng, angkringan, lesehan, "dpn ...") digambar sebagai
  **tenda di pinggir jalan**, bukan menempel di gedung di belakangnya.
- **Benda jalanan ikut konteks** (`hidup.js`): jemuran/pohon pisang/ayam hanya dekat
  rumah; gedung umum dapat semak & bunga; gerobak makanan tidak mangkal di depan
  kantor/RS/bank/hotel/mall/SPBU.
- **Pasang toko** (`pasang.js`): pemilik yang tokonya belum ada bisa memasang sendiri
  — berdiri di depan bangunannya atau pakai GPS, lalu kirim pengajuan ke
  admin (harus login). Papannya langsung tampil di perangkatnya sampai admin menyetujui.
- **Toko bisa dimasuki** (`toko.js`): contoh Indo Perdana — masuk, lihat rak barang,
  tambah ke keranjang, checkout/tanya diarahkan ke WhatsApp.
- **Mall Alun-Alun** (`mall.js`): Alun-Alun Kediri menjadi mall lima lantai dengan eskalator,
  dua lift (dinding kiri dan kanan dekat pintu masuk), rooftop,
  dan 60 unit untuk pemain yang berjualan online. Satu lantai satu kategori: Fashion,
  Kecantikan & Aksesori, Elektronik & HP, Rumah/Hobi/Anak, Kuliner. Mall ini karangan; Alun-Alun
  yang asli belum selesai dibangun.
- **Pengajuan dan admin** (`lapak.js`): pemain mengajukan unit mall atau toko di jalan. Admin
  menyetujui atau menolak dari Dompet, Panel admin. Setelah disetujui, pemilik mengisi barang
  dan profil di Dompet, Tokoku. Nama toko dan nomor WhatsApp terlihat semua pemain.
- **Tampilan & suasana**: gaya warung-simulator, kamera dari atas (34°), siang-malam,
  karakter + kendaraan + pohon dibuat di kode (`bentuk.js`), halaman awal dengan
  video pembuka, logo & nama sendiri, peta mini, dan backsound.

- **Misi** (`misi.js`): 40 misi (termasuk kerja dan acara) dan 20 penumpang ojek, isinya dari database (`MISI.md`).
- **Kerja** (`kerja.js`, `pentol.js`, `kopi.js`): ojek, tukang pentol, dan shift barista, masing-masing dengan
  lima pangkat dan seragam. Pangkat tidak menaikkan bayaran. Buku Dolan mengumpulkan cap misi; satu bab penuh memberi gelar.
- **Tempat usaha** (`toko.js`): semua bisa dimasuki; yang belum terdaftar diberi keterangan. Kedai terdaftar punya minigame kopi (`kopi.js`).
  Hadiahnya koin.
- **Dolan Mart** (`mart.js`, `busana.js`): koin dibelanjakan untuk 47 barang (termasuk lima kostum badan penuh) yang bisa
  dipakai karakter. Mencoba gratis, membeli harus login.
- **Rumah** (`rumah.js`): kos, Tipe 36, dan Tipe 45 di satu perumahan. Beli di pos satpam, isi dengan perabot dari
  kios Dolan Perabot di mall lantai 4, lalu tata sendiri. Rumah pemain lain bisa ditamui. Letak perumahan ini karangan.
- **Papan juara** (`akun.js`): mingguan (koin misi dan titipan, diulang tiap Senin WIB) dan sepanjang masa.
- **Acara musiman** (`acara.js`): spanduk, umbul-umbul, kembang api, dan misi khusus untuk Tahun Baru, Hari Jadi Kediri,
  dan Agustusan. Tanggalnya dibaca dari tabel `dolan_event`.
- **Akun Dolan Kediri sendiri** (`akun.js`, `net.js`): memakai proyek Supabase sendiri,
  terpisah sepenuhnya dari game lama (Tex Avenue), yang tidak diubah.
- **Enam landmark** (`landmark.js`): Taman dan Bundaran Sekartaji, Gereja Merah, Monumen
  Kediri Syu, SMAN 1, SMAN 2. Dibuat dari foto pemilik; ukurannya perkiraan dari foto.
- **HP selalu mendatar**: `index.html` memuat game dalam bingkai yang diputar saat HP tegak.
- **Kendaraan** (`wahana.js`): motor, vespa, mobil, jip, angkot, becak, helikopter di
  Bandara Gudang Garam, dan kereta kuda rahasia. Letak bandara di game ini karangan.

### Belum / batasan jujur

- SQL (`dolan.sql`, `toko.sql`, `places.sql`) sudah dijalankan di proyek Supabase
  Dolan Kediri pada 24 Desember 2026. Versi baru `toko.sql` dan `mall.sql` dijalankan di sana pada
  26 Desember 2026. Akun game pemilik sudah diberi hak admin di hari yang sama.
- Versi baru `dolan.sql` (kolom `rupa`, fungsi `dolan_rupa`, delapan misi baru, titik Stadion Brawijaya)
  dijalankan di sana pada 26 Desember 2026.
- Tambahan `dolan.sql` untuk Rilis 2 (kerjaan, tiga helm, misi kernet, TK, dan damkar)
  dijalankan di sana pada 26 Desember 2026.
- Tambahan `dolan.sql` untuk Rilis 3 (titipan hari ini dan ajak teman) dijalankan di sana pada 27 Desember 2026.
- Rilis 4 (koin dari belanja dan misi mampir toko) dijalankan di database live pada 27 Desember 2026.
  Isinya ada di `dolan.sql`, `toko.sql`, dan `mall.sql`.
- Rilis 5 (14 baju gaya) dan Rilis 6 (garasi, empat misi) dijalankan di database live pada 27 Desember 2026. Semuanya ada di `dolan.sql`.
  Tabel barunya `dolan_punya`, berisi kendaraan milik akun. Kendaraan langka hanya didapat dari misi dan 400 koin game.
- Rilis 7 (rumah dan perabot) dijalankan di database live pada 27 Desember 2026. Tabel barunya `dolan_rumah` dan `dolan_perabot`,
  semuanya di `dolan.sql`. Harga dan batas ruangan diperiksa server.
- Rilis 8 (kostum, papan mingguan, acara) dijalankan di database live pada 27 Desember 2026. Semuanya ada di `dolan.sql`.
  Acara Tahun Baru aktif sampai 4 Januari 2027: hadiah semua misi dikali 1,5.
- Pak Pol tidak pernah mengambil koin atau menghentikan misi lain. Razia tidak muncul saat pemain sedang menjalankan misi.
- Koin belanja berupa koin game, bukan uang, dan tidak dihitung di papan juara. Syaratnya: toko punya pemilik yang
  bukan pembelinya, akun pembeli berumur 3 hari dan sudah menyelesaikan 5 misi, paling banyak 2 pesanan per pasangan
  per minggu, 1.000 koin per toko per bulan. Nomor WhatsApp dan alamat pembeli tidak disimpan.
- Titipan hari ini sama untuk semua pemain dan dipilih server dari tanggal (WIB). Bonusnya 40 koin per hari,
  ditambah 100 koin pada hari beres keempat dalam satu minggu.
- Gaji ajakan berupa koin game, bukan uang. Tahap 1: teman menyelesaikan 5 misi berbeda di 2 hari berbeda dengan
  20 menit di dalam misi (satu misi dihitung paling lama 10 menit). Tahap 2: 15 misi di 5 hari berbeda. Tiap tahap
  dibayar paling banyak 3 teman per hari dan 20 per bulan, sisanya antre. Koin ini tidak dihitung di papan juara.
  Kode hanya bisa diisi dalam 24 jam sejak akun dibuat. Satu orang masih bisa membuat akun kedua, karena akun tanpa
  email tidak bisa dibedakan; syarat bermain di atas yang membuatnya tidak sepadan.
- Barang pemain hanya memakai ikon, belum bisa foto.

- **Belum 100% akurat.** Data sekolah rata-rata meleset ~20 m; toko kecil bisa lebih
  jauh. **491 tempat ditandai "belum dicek".** Kantor kelurahan belum lengkap.
- **Fasad generik**, belum meniru bentuk asli tiap bangunan.
- Lapak dikenali dari nama/kategori — warung tenda bernama tak khas masih bisa salah
  terpasang di gedung.
- Akun Dolan Kediri memakai nama dan sandi, tanpa email. Admin ditentukan dari nama akun.

---

## 3. Teknologi

- **Static site, tanpa build step.** Dibuka langsung sebagai file.
- **Three.js 0.160** via importmap dari CDN, modul ES.
- **Supabase** untuk akun pemain, koin, belanjaan, dan toko.
- **Netlify** untuk hosting (`_headers`).
- Jalan lokal: `python3 -m http.server 8123` (lihat `.claude/launch.json`), lalu buka
  `http://localhost:8123`.

---

## 4. Struktur berkas

### Modul game (JS)

| Berkas | Isi |
|---|---|
| `main.js` | Inti: loop, kamera, pemain, input, peta mini, perekat semua modul. `GAME_VERSION` di sini. |
| `bentuk.js` | Geometri yang dibuat di kode: orang, motor, mobil, pohon, properti. |
| `orang.js` | Orang: badan, wajah, rambut, dan baju bertekstur, dengan tiga tingkat kerincian. Kalau berkasnya gagal dimuat, game memakai orang lama di `bentuk.js`. |
| `lalin.js` | Lalu lintas: jalur mobil, motor, dan becak, belokan melengkung, serta giliran di persimpangan. |
| `pejalan.js` | Pejalan kaki: jalan di trotoar, belok di sudut, menyeberang dengan menunggu di tepi, dan saling menghindar supaya tidak tembus. |
| `rambu.js` | Lampu lalu lintas yang bergiliran dan palang pintu kereta, lengkap dengan garis henti untuk lalu lintas, pejalan kaki, dan pemain. |
| `sorot.js` | Sorot lampu depan di permukaan jalan saat malam. |
| `gerak.js` | Gerak orang: diam, jalan, lari, dan duduk di kendaraan dengan tangan di stang dan kaki di pijakan. |
| `lengkung.js` | Pembentuk permukaan melengkung (`loft`, `pipa`, `busur`) untuk motor dan kucing. |
| `motor.js` | Motor, motor bebek, motor sport, vespa, dan becak, beserta letak duduk, stang, dan pijakan (`DUDUK`). |
| `mobil.js` | Badan mobil, jip, sedan, mobil keluarga, angkot, pikap, dan truk dalam ukuran nyata, serta cat dan kaca yang memantulkan langit. |
| `bus.js` | Bus kota, bus pariwisata, dan pemadam kebakaran. |
| `motor2.js` | Onthel, motor bebek baru, motor dua tak, motor laki, dan motor roda tiga. |
| `wisata.js` | Andong dengan kuda berjalan, kereta kelinci bergandengan, dan mobil kayuh lampu. |
| `jalan.js` | Lebar trotoar dan pemotongan denah rumah supaya tidak melewati trotoar. Gedung bernama dan landmark tidak pernah dipotong. |
| `kucing.js` | Kucing: bentuk, corak, jalan, dan duduk. |
| `kereta.js` | Rel, lokomotif, dan gerbong. |
| `krl.js` | KRL yang bergantian dengan kereta diesel. Rel Kediri yang asli tidak berlistrik. |
| `sungai.js` | Air sungai, jembatan, dan tiang jembatan. |
| `kota.js` | Memuat kota dari paket data, bikin mesh tiap petak 256 m, grid tabrakan. |
| `gedung.js` | Menggambar bangunan per jenis (sekolah, hotel, masjid, dll.) + papan nama. |
| `landmark.js` | Enam landmark khusus, menggantikan bangunan otomatis di lokasinya. |
| `hidup.js` | Yang membuat jalanan "hidup": properti jalan, jemuran, gerobak, hewan, siang-malam — semua mengikuti konteks bangunan sekitar. |
| `tempat.js` | Tempat nyata: papan nama (canvas), titik+nama di peta, pencarian, kartu + tombol Google Maps. |
| `toko.js` | Toko yang bisa dimasuki: rak barang, keranjang, checkout WhatsApp. |
| `pasang.js` | Form "Pasang toko" untuk pemilik yang tokonya belum terpetakan. |
| `mall.js` | Bagian dalam Mall Alun-Alun: lantai, eskalator, unit, daftar toko. |
| `lapak.js` | Form pengajuan unit, layar Tokoku untuk pemilik, dan panel admin. |
| `misi.js` | Misi cerita, ojek, tokoh-tokohnya, dan daftar misi. |
| `kerja.js` | Data kerjaan, pangkat, seragam, dan bab Buku Dolan. |
| `pentol.js` | Kerja tukang pentol: gerobak, tempat mangkal, antrean, dan melayani pesanan. |
| `mart.js` | Layar Dolan Mart: pilih, coba, beli, pakai. |
| `busana.js` | Bentuk 3D barang yang dijual. Id dan harga harus sama dengan `supabase/dolan.sql`. |
| `rupa.js` | Layar pilih karakter, daftar pilihan penampilan, dan kode penampilan untuk pemain lain. Batas pilihannya harus sama dengan `dolan_rupa` di `supabase/dolan.sql`. |
| `akun.js` | Daftar, masuk, pemulihan, koin tamu dan koin akun. |
| `bukit.js` | Ketinggian tanah: lereng Gunung Klotok di barat kota. `bukit(x, z)` = tinggi tanah dalam meter. |
| `selomangleng.js` | Kompleks Goa Selomangleng: taman, gerbang, parkir, museum, panggung, goa. |
| `joyoboyo.js`, `stadion.js`, `kolam.js`, `ldii.js`, `stasiun.js`, `kodim.js` | Landmark besar, satu berkas per tempat; dipasang lewat `MODUL` di `landmark.js`. |
| `renang.js` | Berenang di kolam: gerakan, laju, dan napas. |
| `wahana.js` | Semua kendaraan, parkir keliling, bandara, kereta kuda. |
| `net.js` | Panggilan ke Supabase: akun Dolan Kediri, toko, main bareng. |

### Halaman

- `index.html` — game. Satu-satunya halaman; panel admin dan kasir game lama sudah dihapus.

### Data kota (`assets/kota/`)

- `base.json` — kota dasar (jalan, sungai, dsb.).
- `b_<i>_<j>.bin` — paket bangunan per area 2 km.
- `tempat.json` — tempat nyata: `[nama, kategori, detail, x, z, jalan, sumber, papan|0, dicek, lapak?]`.
- `gedung.json` — jenis tiap bangunan + sisi depan menghadap jalan.
- Logo & aset: `logo_dolan.svg`, `cover_kediri.jpg`, `favicon.svg`.

### Alur membangun data (`tools/`)

1. `fetch_kota.py` — unduh sumber ke `tools/kota_src/` (gitignored, dianggap *untrusted*).
2. `build_kota.py` — susun jalan + paket bangunan jadi `assets/kota/`.
3. `build_tempat.py` — gabung semua sumber jadi `tempat.json` + `gedung.json`.
   - `tempat_koreksi.json` — koreksi manual, menang atas semua sumber.
   - Jalankan Python pembangun data dengan flag `-I` (sumber unduhan untrusted).

### Supabase (`supabase/`)

- `dolan.sql` — akun, koin, misi, dan belanja Dolan Kediri (`dolan_*`). Berdiri sendiri,
  tidak menyentuh tabel game lama. Aman dijalankan ulang.
- `schema.sql`, `texcity.sql` — tabel dasar (pemain, dompet, dsb.) warisan game lama.
- `toko.sql` — tabel toko Dolan Kediri (yang bisa dimasuki & dipesan).
- `mall.sql` — pengajuan toko, pemilik toko, unit mall, dan admin. Jalankan setelah `dolan.sql` dan `toko.sql`.
- `places.sql`, `kasir_pin.sql`, `password_reset.sql`, `milestone_notify.sql`,
  `rescale_koin.sql`, `voucher_fisik.sql` — fitur pendukung.
- Jangan terapkan SQL ke Supabase live tanpa izin pemilik.

---

## 5. Sumber data peta & lisensi

| Lapisan | Sumber | Lisensi |
|---|---|---|
| Jalan & bentuk bangunan | OpenStreetMap, Overture Maps | ODbL / CDLA / Apache |
| Sekolah | Kemendikdasmen (Sekolah Kita) | Data publik |
| Kantor, kesehatan, ibadah | [Satu Peta Kota Kediri](https://satupeta.kedirikota.go.id/) (Bappeda) | Data publik |
| Toko, makan, kopi | Overture (Meta, Foursquare, Microsoft) + OSM | CDLA / Apache / ODbL |

**Google Maps / Street View tidak disalin.** Aturan Google melarang datanya dipakai
untuk membuat peta/direktori sendiri — risikonya jatuh ke pemilik game yang jualan
listing. Google hanya dipakai sebagai **tautan keluar** di tombol kartu tempat.

**Model orang:** `assets/orang/` dibuat oleh `tools/orang/bangun.mjs` (bentuk) dan `tools/orang/tekstur.html` (tekstur) dari bahan MakeHuman, lisensi CC0.
Bahan mentahnya (`makehuman_system_assets_cc0.zip` dan berkas dasar dari GitHub `makehumancommunity/makehuman`) tidak ikut di repo.

**Foto jalan (acuan bentuk, bukan data):** dari layanan berlisensi terbuka.
- **KartaView** (CC BY-SA) — punya cakupan Kediri, bisa langsung dipakai tanpa token.
  Jl. Dhoho tercakup penuh tapi rekaman 2020.
- **Mapillary** (Meta, CC BY-SA) — jauh lebih banyak, tapi perlu token gratis.
- Panoramax: hampir tak ada foto Kediri. Wikimedia Commons: sedikit.

---

## 6. Rencana berikutnya — akurasi per koridor

Tidak mengejar seluruh kota sekaligus. Dikerjakan per koridor, urut dari jumlah toko
(total 2.337 toko di 249 ruas jalan):

1. **Jl. Dhoho — 114 toko** ← sedang dikerjakan
2. Jl. Hayam Wuruk — 89
3. Jl. Pattimura — 67
4. Jl. Joyoboyo — 61
5. Jl. Yos Sudarso — 59
6. Jl. Mauni — 58
7. Jl. KH Ahmad Dahlan — 57
8. Jl. KH Agus Salim — 55

Cara kerja tiap koridor: telusuri foto jalan (KartaView/Mapillary) bangunan per
bangunan, betulkan nama & posisi ke `tempat_koreksi.json`, lalu bentuk bangunan khas.
Jl. Dhoho dibuat akurat dulu sebagai contoh untuk menawarkan ke toko.

---

## 7. Yang perlu dari pemilik

- Untuk contoh Indo Perdana: nomor WA, daftar barang & harga asli, alamat yang benar,
  dan izin toko untuk ditampilkan.
- Koreksi lokal: kirim screenshot kalau ada yang salah (seperti kasus jemuran di depan
  sekolah atau papan Hotel Penataran) — kalau polanya sama, perbaikan bisa berlaku
  sekota.
