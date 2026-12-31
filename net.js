/* =========================================================
   Dolan Kediri - lapisan online (Supabase).
   Akun, koin, misi dan Dolan Mart: fungsi dolan_* (supabase/dolan.sql).
   Toko: fungsi game_shop* (supabase/toko.sql).
   Proyek Supabase-nya khusus Dolan Kediri, terpisah dari Tex Avenue. Akun Dolan
   punya tabel dan sesi sendiri dan tidak memakai Supabase Auth,
   jadi login Tex Avenue tidak berlaku di sini dan sebaliknya.
   ========================================================= */

// Public by design: the publishable key only reaches what RLS and the functions allow.
export const SUPABASE_URL = 'https://yegiscdmcxlkkdwqvdot.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_Ht1KBVmOMcsloGQ6Td3jTA_glsKSibg';

// Realtime only (melihat pemain lain). Tanpa ini game tetap jalan.
export let sb = null;
try {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'dolan_kediri_rt' },
  });
} catch (e) { console.warn('realtime tidak tersedia', e); }

const MSG = {
  nama_aneh: 'Nama 3-16 karakter: huruf, angka, spasi, titik atau garis bawah.',
  nama_dipakai: 'Nama itu sudah dipakai. Coba nama lain.',
  sandi_pendek: 'Password minimal 6 karakter.',
  salah: 'Nama atau password salah.',
  kode_salah: 'Nama atau kode pemulihan salah.',
  terkunci: 'Terlalu banyak percobaan salah. Coba lagi 15 menit lagi.',
  ramai: 'Pendaftaran lagi ramai. Coba lagi sebentar.',
  sesi_habis: 'Sesi habis. Masuk lagi, ya.',
  sandi_salah: 'Password salah.',
  admin_dulu: 'Akun ini masih admin. Cabut dulu hak adminnya di database, baru bisa dihapus.',
  toko_kosong: 'Toko ini belum punya barang, jadi belum ada yang bisa dilihat pemain.', sponsor_penuh: 'Sudah ada 5 misi sponsor. Tunggu salah satunya selesai.', bazar_penuh: 'Stan malam itu sudah 12. Tunggu Sabtu berikutnya.',
  rupa_salah: 'Pilihan penampilan ini tidak dikenal server. Muat ulang halaman, lalu coba lagi.',
  misi_tutup: 'Misi ini sudah ditutup. Coba misi lain, ya.',
  misi_tak_ada: 'Misi ini sudah tidak berlaku.',
  terlalu_cepat: 'Cepat amat! Server belum percaya. Coba lagi sebentar.',
  jeda: 'Orangnya masih istirahat. Coba misi lain dulu.',
  barang_tak_ada: 'Barang ini tidak dijual.',
  sudah_punya: 'Barang ini sudah kamu punya.',
  rumah_turun: 'Kamu sudah punya rumah yang sama atau lebih besar.', rumah_belum: 'Kamu belum punya rumah.', rumah_kosong: 'Kavling ini masih kosong.', rumah_penuh: 'Rumahnya sudah penuh. Masukkan sebagian perabot ke gudang.',
  tata_salah: 'Ada perabot yang menutup pintu, bertumpuk, atau keluar ruangan.', perabot_kurang: 'Perabotnya tidak cukup di gudang.', perabot_penuh: 'Satu macam perabot paling banyak 20.',
  syarat_kurang: 'Syaratnya belum lengkap. Lihat daftarnya di Garasi.',
  belum_punya: 'Barang ini belum kamu punya.',
  koin_kurang: 'Koinmu belum cukup. Ambil misi lagi, yuk.',
  harga_berubah: 'Harga barang ini baru berubah. Muat ulang gamenya dulu, ya.',
  isian_salah: 'Ada isian yang belum benar. Cek lagi, ya.',
  nama_toko: 'Isi nama tokonya dulu.',
  wa_salah: 'Nomor WhatsApp belum benar. Contoh: 081234567890.',
  unit_salah: 'Unit itu tidak ada. Pilih unit lain.',
  unit_terisi: 'Unit itu sudah terisi. Pilih unit lain.',
  titik_salah: 'Letaknya di luar Kota Kediri.',
  aju_penuh: 'Masih ada 3 pengajuanmu yang menunggu. Tunggu keputusannya dulu, ya.',
  aju_sering: 'Sudah 10 pengajuan hari ini. Lanjut besok, ya.',
  toko_tutup: 'Tokonya sedang tutup.',
  toko_sendiri: 'Ini tokomu sendiri, jadi pesanannya tidak dicatat.',
  pesanan_penuh: 'Pesananmu yang menunggu sudah banyak. Tunggu toko memutuskan, atau batalkan yang lama.',
  pesanan_selesai: 'Pesanan ini sudah diputuskan.',
  total_salah: 'Total hanya boleh diturunkan, tidak bisa dinaikkan.',
  aju_selesai: 'Pengajuan ini sudah diputuskan atau dibatalkan.',
  bukan_pemilik: 'Toko ini bukan milik akunmu, atau sedang ditutup admin.',
  nama_barang: 'Isi nama barangnya dulu.',
  harga_salah: 'Harganya belum benar. Isi angka saja.',
  barang_penuh: 'Rak sudah penuh, maksimal 60 barang.',
  barang_hilang: 'Barang ini sudah dihapus.',
  bukan_admin: 'Akun ini bukan admin.',
  ajak_salah: 'Kode ajakan itu tidak ada. Cek lagi hurufnya, ya.',
  ajak_sendiri: 'Itu kodemu sendiri. Kasih ke teman, ya.',
  ajak_sudah: 'Akun ini sudah punya pengajak.',
  ajak_lewat: 'Kode ajakan cuma bisa diisi 24 jam sejak akun dibuat.',
  ajak_baru: 'Akun temanmu lebih baru dari akunmu, jadi dia tidak bisa jadi pengajakmu.',
  umur_kosong: 'Isi tahun lahirmu dulu di HP, aplikasi Teman.', umur_belum: 'Fitur teman belum bisa dibuka untuk akun ini.', tahun_salah: 'Tahun lahirnya belum benar.',
  akun_baru: 'Teman terbuka setelah akunmu 7 hari dan 10 misi.',
  teman_tak_bisa: 'Nama itu tidak ditemukan, atau belum bisa ditambah.', teman_sendiri: 'Itu namamu sendiri.', teman_sudah: 'Kalian sudah berteman.', teman_penuh: 'Daftar teman sudah penuh, maksimal 50.',
  teman_sering: 'Sudah terlalu sering. Coba lagi nanti, ya.', teman_sibuk: 'Temanmu sedang tidak bisa didatangi.', jemput_lewat: 'Waktunya sudah lewat. Minta izin lagi, ya.', tempat_tak_ada: 'Ojeknya belum bisa ke tempat itu.',
  kirim_batas: 'Kirim koin paling banyak 50 sehari.', terima_batas: 'Temanmu sudah menerima 50 koin hari ini. Coba lagi besok.',
  server_belum: 'Server akun Dolan belum aktif. Main sebagai tamu dulu, ya.',
};
export function errText(e) {
  const k = e?.kode || String(e?.message || e || '');
  if (MSG[k]) return MSG[k];
  if (/fetch|network|abort/i.test(k)) return 'Koneksi gagal. Cek internet kamu.';
  return 'Ada yang salah di server. Coba lagi sebentar.';
}

async function rpc(fn, args = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', body: JSON.stringify(args), signal: AbortSignal.timeout?.(12000),
    headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    // PGRST202 = fungsi belum ada: supabase/dolan.sql belum dijalankan
    const e = new Error(j?.code === 'PGRST202' || r.status === 404 ? 'server_belum' : j?.message || `HTTP ${r.status}`);
    e.kode = e.message; throw e;
  }
  return j;
}
// Fungsi dolan_* selalu menjawab { ok, kode?, ... }
async function dolan(fn, args) {
  const r = await rpc(fn, args);
  if (!r?.ok) { const e = new Error(r?.kode || 'gagal'); e.kode = r?.kode; e.sisa = r?.sisa; throw e; }
  return r;
}

/* ---------- akun ---------- */
const T_KEY = 'dolan_kediri_sesi';
let token = null; try { token = localStorage.getItem(T_KEY); } catch {}
const simpan = (t) => { token = t; try { t ? localStorage.setItem(T_KEY, t) : localStorage.removeItem(T_KEY); } catch {} };
export const punyaSesi = () => !!token;
export async function daftar(nama, sandi, koinTamu) { const r = await dolan('dolan_daftar', { p_nama: nama, p_sandi: sandi, p_koin_tamu: koinTamu | 0 }); simpan(r.token); return r; }
export async function masuk(nama, sandi) { const r = await dolan('dolan_masuk', { p_nama: nama, p_sandi: sandi }); simpan(r.token); return r; }
export async function pulihkan(nama, kode, sandi) { const r = await dolan('dolan_pulihkan', { p_nama: nama, p_kode: kode, p_sandi: sandi }); simpan(r.token); return r; }
export async function keluar() { const t = token; simpan(null); if (t) await rpc('dolan_keluar', { p_token: t }).catch(() => {}); }
export async function saya() {
  if (!token) return null;
  try { return (await dolan('dolan_saya', { p_token: token })).akun; }
  catch (e) { if (e.kode === 'sesi_habis') { simpan(null); return null; } throw e; }
}
export const misiDaftar = () => dolan('dolan_misi_daftar', {}); // cerita, tokoh dan event; tamu juga boleh
export const misiMulai = async (id) => (await dolan('dolan_misi_mulai', { p_token: token, p_misi: id })).jalan;
export const misiSelesai = (jalan, jarak) => dolan('dolan_misi_selesai', { p_token: token, p_jalan: jalan, p_jarak: Math.round(jarak || 0) });
export const beli = async (id, harga) => (await dolan('dolan_beli', { p_token: token, p_barang: id, p_harga: harga })).akun;
export const pakai = async (slot, id) => (await dolan('dolan_pakai', { p_token: token, p_slot: slot, p_barang: id })).akun;
// motor langka (Garasi) dan temuan tanpa koin: kereta kuda, stempel Warga Teladan
export const motor = () => dolan('dolan_motor', { p_token: token });
// hapus akun untuk selamanya (akun.js); password diketik ulang
export const hapus = async (sandi) => { const r = await dolan('dolan_hapus', { p_token: token, p_sandi: sandi }); simpan(null); return r; };
// motor dan sepeda rakitan (rakit.js): { punya: ['rakitan.jok.merah'], pasang: { rakitan: { jok: 'merah' } } }
export const rakit = () => dolan('dolan_rakit', { p_token: token });
export const rakitPasang = (jenis, slot, pilih, harga) => dolan('dolan_rakit_pasang', { p_token: token, p_jenis: jenis, p_slot: slot, p_pilih: pilih, p_harga: harga });
// bazar malam Sabtu (bazar.js) dan misi sponsor
export const bazar = () => dolan('dolan_bazar', {});
export const adminBazar = (toko, ikut) => dolan('dolan_admin_bazar', { p_token: token, p_toko: toko, p_ikut: ikut });
export const adminSponsor = (toko, hari) => dolan('dolan_admin_sponsor', { p_token: token, p_toko: toko, p_hari: hari });
export const motorAmbil = async (id) => (await dolan('dolan_motor_ambil', { p_token: token, p_motor: id })).akun;
// rumah di Griya Panji Asri (rumah.js). Harga dan sah tidaknya tata letak ditentukan server
export const rumah = (blok = null) => dolan('dolan_rumah', { p_token: token, p_blok: blok });
export const rumahBeli = (tipe) => dolan('dolan_rumah_beli', { p_token: token, p_tipe: tipe });
export const rumahSimpan = (isi, warna) => dolan('dolan_rumah_simpan', { p_token: token, p_isi: isi, p_warna: warna });
export const rumahLihat = async (blok, kavling) => (await dolan('dolan_rumah_lihat', { p_blok: blok, p_kavling: kavling })).rumah;
export const perabotBeli = (id) => dolan('dolan_perabot_beli', { p_token: token, p_barang: id });
export const temu = async (apa) => (await dolan('dolan_temu', { p_token: token, p_apa: apa })).akun;
export const rupa = async (r) => (await dolan('dolan_rupa', { p_token: token, p_rupa: r })).akun; // penampilan pemain (rupa.js)
export const harian = () => dolan('dolan_harian', { p_token: token }); // titipan hari ini; tamu juga boleh lihat
export const ajakan = () => dolan('dolan_ajakan', { p_token: token }); // kode ajakan sendiri dan kemajuan teman
export const ajakIsi = async (kode) => (await dolan('dolan_ajak_isi', { p_token: token, p_kode: kode })).dari;
export const hp = () => dolan('dolan_hp', { p_token: token }); // teman, permintaan, dan ojek (hp.js); juga tanda masih online
export const umur = (tahun) => dolan('dolan_umur', { p_token: token, p_tahun: tahun });
export const ganggu = (jangan) => dolan('dolan_ganggu', { p_token: token, p_jangan: jangan });
export const temanMinta = (nama) => dolan('dolan_teman_minta', { p_token: token, p_nama: nama });
export const temanJawab = (nama, apa) => dolan('dolan_teman_jawab', { p_token: token, p_nama: nama, p_apa: apa });
export const koinKirim = (nama, jumlah) => dolan('dolan_koin_kirim', { p_token: token, p_nama: nama, p_jumlah: jumlah });
export const ojek = (tempat) => dolan('dolan_ojek', { p_token: token, p_tempat: tempat });
export const jemputMinta = (nama) => dolan('dolan_jemput_minta', { p_token: token, p_nama: nama });
export const jemputJawab = (id, boleh, x = null, z = null) => dolan('dolan_jemput_jawab', { p_token: token, p_id: id, p_boleh: boleh, p_x: x, p_z: z });
export const jemputNaik = (id) => dolan('dolan_jemput_naik', { p_token: token, p_id: id });
export const papan = async () => (await dolan('dolan_papan')).papan;
export const papanMinggu = () => dolan('dolan_papan_minggu', { p_token: token }); // juara minggu ini; tamu juga boleh lihat

/* ---------- toko (supabase/toko.sql) ---------- */
export const shops = () => rpc('game_shops_list');
export const shopDetail = (id) => rpc('game_shop_detail', { p_shop: id });
export const shopSearch = (q) => rpc('game_shop_search', { p_q: q });
// kunci acak untuk menghitung pengunjung toko sekali per hari; diganti tiap hari (WIB) dan tidak disambungkan ke akun
function tamuHari() {
  const h = new Date(Date.now() + 252e5).toISOString().slice(0, 10); let t = null;
  try { t = JSON.parse(localStorage.getItem('dolan_kediri_tamu')); } catch {}
  if (t?.h !== h) { t = { h, k: Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('') }; try { localStorage.setItem('dolan_kediri_tamu', JSON.stringify(t)); } catch {} }
  return t.k;
}
export const shopHit = (id, kind, item = null) => rpc('game_shop_hit', { p_shop: id, p_kind: kind, p_item: item, p_tamu: tamuHari() }).catch(() => {});
/* ---------- Mall Alun-Alun, pengajuan, lapak pemain, admin (supabase/mall.sql) ---------- */
export const mall = () => dolan('dolan_mall', {});
export const ajuKirim = (data) => dolan('dolan_aju_kirim', { p_token: token, p_data: data });
export const ajuSaya = () => dolan('dolan_aju_saya', { p_token: token });
export const ajuBatal = (id) => dolan('dolan_aju_batal', { p_token: token, p_id: id });
export const lapakUbah = (toko, data) => dolan('dolan_lapak_ubah', { p_token: token, p_toko: toko, p_data: data });
export const lapakBarang = (toko, id, data) => dolan('dolan_lapak_barang', { p_token: token, p_toko: toko, p_id: id, p_data: data });
export const lapakBuang = (toko, id) => dolan('dolan_lapak_buang', { p_token: token, p_toko: toko, p_id: id });
// pesanan lewat WhatsApp yang dicatat dengan kode, supaya pembeli dapat koin game sesudah toko mengonfirmasi
export const pesan = (toko, isi) => dolan('dolan_pesan', { p_token: token, p_toko: toko, p_isi: isi });
export const pesanan = () => dolan('dolan_pesanan', { p_token: token });
export const pesananBatal = (id) => dolan('dolan_pesanan_batal', { p_token: token, p_id: id });
export const lapakPesanan = (toko) => dolan('dolan_lapak_pesanan', { p_token: token, p_toko: toko });
export const lapakLaporan = (toko) => dolan('dolan_lapak_laporan', { p_token: token, p_toko: toko });
export const lapakPutus = (id, lunas, total) => dolan('dolan_lapak_putus', { p_token: token, p_id: id, p_lunas: lunas, p_total: total ?? null });
export const adminBelanja = () => dolan('dolan_admin_belanja', { p_token: token });
export const adminBeku = (toko, beku) => dolan('dolan_admin_beku', { p_token: token, p_toko: toko, p_beku: beku });
export const adminDaftar = () => dolan('dolan_admin_daftar', { p_token: token });
export const adminPutus = (id, setuju, alasan, unit) => dolan('dolan_admin_putus', { p_token: token, p_id: id, p_setuju: setuju, p_alasan: alasan || null, p_unit: unit });
export const adminToko = (toko, aktif) => dolan('dolan_admin_toko', { p_token: token, p_toko: toko, p_aktif: aktif });
// Partner coffee shops (supabase/places.sql). Hits feed the admin's game_place_stats.
export const places = () => rpc('game_places_list');
export const placeHit = (id, kind) => rpc('game_place_hit', { p_place: id, p_kind: kind }).catch(() => {});
