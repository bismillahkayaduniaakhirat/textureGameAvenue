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
  misi_tutup: 'Misi ini sudah ditutup. Coba misi lain, ya.',
  misi_tak_ada: 'Misi ini sudah tidak berlaku.',
  terlalu_cepat: 'Cepat amat! Server belum percaya. Coba lagi sebentar.',
  jeda: 'Orangnya masih istirahat. Coba misi lain dulu.',
  barang_tak_ada: 'Barang ini tidak dijual.',
  sudah_punya: 'Barang ini sudah kamu punya.',
  belum_punya: 'Barang ini belum kamu punya.',
  koin_kurang: 'Koinmu belum cukup. Ambil misi lagi, yuk.',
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
export const beli = async (id) => (await dolan('dolan_beli', { p_token: token, p_barang: id })).akun;
export const pakai = async (slot, id) => (await dolan('dolan_pakai', { p_token: token, p_slot: slot, p_barang: id })).akun;
export const papan = async () => (await dolan('dolan_papan')).papan;

/* ---------- toko (supabase/toko.sql) ---------- */
export const shops = () => rpc('game_shops_list');
export const shopDetail = (id) => rpc('game_shop_detail', { p_shop: id });
export const shopSearch = (q) => rpc('game_shop_search', { p_q: q });
export const shopHit = (id, kind) => rpc('game_shop_hit', { p_shop: id, p_kind: kind }).catch(() => {});
// Partner coffee shops (supabase/places.sql). Hits feed the admin's game_place_stats.
export const places = () => rpc('game_places_list');
export const placeHit = (id, kind) => rpc('game_place_hit', { p_place: id, p_kind: kind }).catch(() => {});
