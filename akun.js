/* =========================================================
   Dolan Kediri - akun dan dompet koin.
   Tamu: koin disimpan di browser ini saja dan tidak bisa belanja di Dolan Mart.
   Masuk: koin, barang dan misi disimpan server (supabase/dolan.sql).
   Akun ini milik Dolan Kediri sendiri, bukan akun Tex Avenue.
   ========================================================= */
import { bersih } from './busana.js?v=1.10.0';

export function createAkun(d) {
  const { $, NET, save, persist, esc, fmt, toast, ask } = d;
  const tamu = save.tamu = Object.assign({ koin: 0, total: 0, beres: 0, jeda: {} }, save.tamu || {});
  const A = { me: null, siap: false, kali: 1 }; // kali = pengali hadiah dari event (diisi misi.js; server menghitung sendiri)
  const berubah = () => { gambar(); d.onChange?.(); };

  /* ---------- isi dompet ---------- */
  A.masuk = () => !!A.me;
  A.koin = () => (A.me ? A.me.koin : tamu.koin);
  A.total = () => (A.me ? A.me.total : tamu.total);
  A.beres = () => (A.me ? A.me.misi : tamu.beres);
  A.nama = () => A.me?.nama || '';
  A.punya = () => A.me?.barang || [];
  A.pakai = () => bersih(A.me?.pakai);
  A.muat = async () => {
    try { A.me = NET?.punyaSesi() ? await NET.saya() : null; } catch (e) { console.warn('akun', e?.message || e); A.me = null; if (NET) toast(NET.errText(e), 3500); }
    A.siap = true; berubah(); return A.me;
  };

  /* ---------- misi ---------- */
  // sisa jeda (detik) sebelum misi yang sama boleh diulang; server tetap yang menentukan untuk akun
  A.sisaJeda = (id) => Math.max(0, Math.ceil(((tamu.jeda[id] || 0) - Date.now()) / 1000));
  const catatJeda = (id, s) => { for (const k in tamu.jeda) if (tamu.jeda[k] < Date.now()) delete tamu.jeda[k]; if (s > 0) tamu.jeda[id] = Date.now() + s * 1000; persist(); };
  // mulai: hasilnya "tiket" yang dipakai lagi saat selesai
  A.mulai = async (m) => {
    if (!A.me) return { m, t: Date.now() };
    try { return { m, jalan: await NET.misiMulai(m.id), t: Date.now() }; }
    catch (e) { if (e.kode === 'jeda') catatJeda(m.id, e.sisa); if (e.kode === 'sesi_habis') { A.me = null; berubah(); } throw e; }
  };
  A.selesai = async (tiket, jarak = 0) => {
    const { m } = tiket;
    if (tiket.jalan && A.me) {
      const r = await NET.misiSelesai(tiket.jalan, jarak);
      A.me = r.akun; catatJeda(m.id, m.jeda); berubah(); return r.hadiah;
    }
    const h = Math.floor((m.id === 'ojek' ? 10 + Math.floor(Math.min(jarak, 4000) / 40) : m.hadiah) * A.kali);
    if (tamu.koin <= 100 && tamu.koin + h > 100) setTimeout(() => toast('Koin tamu yang bisa dibawa ke akun paling banyak 100. Bikin akun sekarang biar koin berikutnya aman.', 5000), 3600);
    tamu.koin += h; tamu.total += h; tamu.beres++; catatJeda(m.id, m.jeda); berubah(); return h;
  };

  /* ---------- belanja (wajib masuk) ---------- */
  A.beli = async (id) => { A.me = await NET.beli(id); berubah(); };
  A.setPakai = async (slot, id) => { A.me = await NET.pakai(slot, id); berubah(); };

  /* ---------- layar ---------- */
  let mode = 'masuk', selesaiCb = null, sibuk = false;
  const JUDUL = {
    daftar: ['Bikin akun Dolan', 'Cukup nama dan password. Tidak perlu email atau nomor HP. Nama tampil di papan juara.', 'Daftar'],
    masuk: ['Masuk', 'Pakai akun Dolan Kediri kamu.', 'Masuk'],
    lupa: ['Lupa password', 'Isi nama, kode pemulihan yang muncul waktu daftar, dan password baru.', 'Ganti password'],
    kode: ['Simpan kode ini', 'Kode ini satu-satunya cara masuk lagi kalau lupa password. Foto atau catat sekarang, karena tidak akan ditampilkan lagi.', 'Sudah kucatat'],
  };
  const pesan = (t = '', jelek = false) => { $('akMsg').textContent = t; $('akMsg').className = jelek ? 'err' : 'muted'; };
  function ganti(m, kode) {
    mode = m; const [j, t, b] = JUDUL[m];
    $('akJudul').textContent = j; $('akTeks').textContent = t + (m === 'daftar' && tamu.koin > 0 ? (tamu.koin > 100 ? ` Koin tamu yang ikut pindah paling banyak 100, sisanya hangus. Koinmu sekarang ${fmt(tamu.koin)}.` : ` ${fmt(tamu.koin)} koin tamumu ikut pindah.`) : ''); $('akGo').textContent = b; pesan();
    const lihat = (id, on) => $(id).classList.toggle('hidden', !on);
    lihat('akTabs', m === 'daftar' || m === 'masuk'); lihat('akNama', m !== 'kode'); lihat('akKode', m === 'lupa'); lihat('akSandiBox', m !== 'kode'); lihat('akBesar', m === 'kode');
    lihat('akLupa', m === 'masuk'); lihat('akBalik', m === 'lupa'); lihat('akBatal', m !== 'kode');
    $('akSandi').placeholder = m === 'masuk' ? 'Password' : m === 'lupa' ? 'Password baru (min. 6 karakter)' : 'Buat password (min. 6 karakter)';
    $('akSandi').autocomplete = m === 'masuk' ? 'current-password' : 'new-password';
    for (const b2 of $('akTabs').children) b2.classList.toggle('on', b2.dataset.m === m);
    if (kode) $('akBesar').textContent = kode;
  }
  A.buka = (m = 'masuk', cb = null) => {
    if (!NET) return toast('Masuk butuh koneksi internet.', 3000);
    selesaiCb = cb; d.releaseInput?.(); ganti(m); $('auth').classList.remove('hidden');
    if (!d.isTouch) setTimeout(() => $('akNama').focus(), 50);
  };
  A.terbuka = () => !$('auth').classList.contains('hidden') || !$('papan').classList.contains('hidden') || !$('dompet').classList.contains('hidden');
  const tutup = () => { $('auth').classList.add('hidden'); $('akSandi').value = ''; $('akKode').value = ''; };
  async function kirim() {
    if (sibuk) return;
    if (mode === 'kode') { tutup(); const cb = selesaiCb; selesaiCb = null; cb?.(); return; }
    const nama = $('akNama').value.trim(), sandi = $('akSandi').value;
    if (nama.length < 3) { pesan('Isi namanya dulu, minimal 3 huruf.', true); $('akNama').focus(); return; }
    if (sandi.length < (mode === 'masuk' ? 1 : 6)) { pesan(mode === 'masuk' ? 'Isi passwordnya dulu.' : 'Password minimal 6 karakter.', true); $('akSandi').focus(); return; }
    sibuk = true; $('akGo').disabled = true; pesan('Sebentar…');
    try {
      const bawa = tamu.koin;
      const r = mode === 'daftar' ? await NET.daftar(nama, sandi, bawa) : mode === 'lupa' ? await NET.pulihkan(nama, $('akKode').value.trim(), sandi) : await NET.masuk(nama, sandi);
      A.me = r.akun;
      if (mode === 'daftar') Object.assign(tamu, { koin: 0, total: 0, beres: 0 }); // koin tamu sudah pindah ke akun (maks. 100)
      tamu.jeda = {}; persist(); d.onMasuk?.(); berubah(); $('akSandi').value = '';
      if (r.pemulihan) ganti('kode', r.pemulihan);
      else { tutup(); toast(`Halo, ${A.me.nama}! Koinmu ${fmt(A.me.koin)}.`, 3000); const cb = selesaiCb; selesaiCb = null; cb?.(); }
    } catch (e) { pesan(NET.errText(e), true); }
    sibuk = false; $('akGo').disabled = false;
  }
  $('akGo').onclick = kirim;
  $('akBatal').onclick = () => { selesaiCb = null; tutup(); };
  for (const b of $('akTabs').children) b.onclick = () => ganti(b.dataset.m);
  $('akLupa').onclick = () => ganti('lupa'); $('akBalik').onclick = () => ganti('masuk');
  $('akMata').onclick = () => { const i = $('akSandi'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; $('akMata').textContent = on ? 'Tutup' : 'Lihat'; };
  for (const id of ['akNama', 'akSandi', 'akKode']) $(id).addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') kirim(); });
  A.keluar = async () => {
    if (!(await ask('Keluar dari akun?', 'Koin dan barangmu aman. Masuk lagi kapan saja dengan nama dan password yang sama.', 'Keluar'))) return;
    await NET?.keluar(); A.me = null; $('dompet').classList.add('hidden'); berubah(); toast('Sudah keluar. Kamu main sebagai tamu.', 3000);
  };

  /* ---------- dompet dan papan juara ---------- */
  A.bukaDompet = () => { d.releaseInput?.(); gambar(); $('dompet').classList.remove('hidden'); };
  $('dpTutup').onclick = () => $('dompet').classList.add('hidden');
  $('dpMasuk').onclick = () => { if (A.me) A.keluar(); else { $('dompet').classList.add('hidden'); A.buka('daftar'); } };
  $('dpPapan').onclick = async () => {
    $('dompet').classList.add('hidden'); $('papan').classList.remove('hidden'); $('ppList').innerHTML = '<li class="muted">Memuat…</li>';
    try {
      if (!NET) throw new Error('fetch');
      const r = await NET.papan();
      $('ppList').innerHTML = r.length ? r.map((x) => `<li class="${x.nama === A.me?.nama ? 'aku' : ''}"><b>${esc(x.nama)}</b><span>${fmt(x.total)} koin · ${fmt(x.misi)} misi</span></li>`).join('') : '<li class="muted">Belum ada juara. Kamu bisa jadi yang pertama.</li>';
    } catch (e) { $('ppList').innerHTML = `<li class="muted">${esc(NET ? NET.errText(e) : 'Papan juara butuh internet.')}</li>`; }
  };
  $('ppTutup').onclick = () => $('papan').classList.add('hidden');
  function gambar() {
    $('dpKoin').textContent = fmt(A.koin()); $('dpInfo').textContent = A.me ? `${A.me.nama} · ${fmt(A.me.misi)} misi beres · ${fmt(A.me.barang.length)} barang`
      : `Tamu · ${fmt(tamu.beres)} misi beres. Koin tamu cuma ada di browser ini. Waktu bikin akun, sampai 100 koin ikut pindah.`;
    $('dpMasuk').textContent = A.me ? 'Keluar akun' : 'Bikin akun / masuk';
    $('acct').innerHTML = A.me ? `Main sebagai <b>${esc(A.me.nama)}</b> · ${fmt(A.me.koin)} koin` : '';
    $('btnLogin').textContent = A.me ? 'Ganti akun' : 'Masuk / daftar';
  }
  $('btnLogin').onclick = () => (A.me ? A.keluar() : A.buka('daftar'));
  gambar();
  return A;
}
