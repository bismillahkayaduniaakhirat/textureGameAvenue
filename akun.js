/* =========================================================
   Dolan Kediri - akun dan dompet koin.
   Tamu: koin disimpan di browser ini saja dan tidak bisa belanja di Dolan Mart.
   Masuk: koin, barang dan misi disimpan server (supabase/dolan.sql).
   Akun ini milik Dolan Kediri sendiri, bukan akun Tex Avenue.
   ========================================================= */
import { bersih } from './busana.js?v=1.13.0';
import { bersihRupa, RUPA0 } from './rupa.js?v=1.13.0';

export function createAkun(d) {
  const { $, NET, save, persist, esc, fmt, toast, ask } = d;
  const tamu = save.tamu = Object.assign({ koin: 0, total: 0, beres: 0, jeda: {}, selesai: {} }, save.tamu || {});
  const A = { me: null, siap: false, kali: 1 }; // kali = pengali hadiah dari event (diisi misi.js; server menghitung sendiri)
  const berubah = () => { gambar(); d.onChange?.(); };

  // link ajakan: ?ajak=KODE. Kodenya diingat di browser ini sampai akun dibuat
  const rapi = (k) => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  { const k = rapi(new URLSearchParams(location.search).get('ajak')); if (k.length === 6) { save.ajak = k; persist(); } }

  /* ---------- isi dompet ---------- */
  A.masuk = () => !!A.me;
  A.koin = () => (A.me ? A.me.koin : tamu.koin);
  A.total = () => (A.me ? A.me.total : tamu.total);
  // berapa kali satu misi selesai; menentukan pangkat kerja dan cap Buku Dolan. Server lama belum mengirim "selesai"
  A.hitung = (id) => (A.me ? A.me.selesai?.[id] : tamu.selesai[id]) || 0;
  A.beres = () => (A.me ? A.me.misi : tamu.beres);
  A.nama = () => A.me?.nama || '';
  A.punya = () => A.me?.barang || [];
  A.garasi = () => A.me?.punya || []; // motor langka, 'kuda', 'teladan'
  A.pakai = () => bersih(A.me?.pakai);
  /* ---------- penampilan (rupa.js) ---------- */
  // tamu: hanya selama halaman ini terbuka. Akun: disimpan server, sama di semua perangkat
  let sesi = null;
  A.rupa = () => (A.me?.rupa || sesi ? bersihRupa(A.me?.rupa || sesi) : RUPA0);
  A.sudahPilih = () => !!(A.me?.rupa || sesi);
  A.setRupa = async (r) => { // true = tersimpan di akun
    const bisa = !!A.me && 'rupa' in A.me; // server lama belum punya kolom ini
    if (bisa) A.me = await NET.rupa(bersihRupa(r)); sesi = bersihRupa(r); berubah(); return bisa;
  };
  // setelah masuk: pilihan tamu ikut ke akun yang belum punya, atau pemain ditawari memilih (sekali per akun di browser ini)
  async function urusRupa() {
    if (!A.me || A.me.rupa) { sesi = null; berubah(); return; }
    if (sesi) { try { await A.setRupa(sesi); } catch (e) { console.warn('rupa', e?.message || e); } return; }
    const l = save.rupaLihat ||= {}; if (l[A.me.nama]) return; l[A.me.nama] = 1; persist(); await d.pilihRupa?.();
  }
  A.tawarRupa = async () => { if (A.me) await urusRupa(); else if (!sesi) await d.pilihRupa?.(); };
  A.muat = async () => {
    try { A.me = NET?.punyaSesi() ? await NET.saya() : null; } catch (e) { console.warn('akun', e?.message || e); A.me = null; if (NET) toast(NET.errText(e), 3500); }
    if (A.me) { save.pernahMasuk = 1; persist(); } A.siap = true; berubah(); cekGaji(); return A.me;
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
    const { m } = tiket; A.bonus = []; // bonus titipan harian dan ajakan dari server, ditampilkan misi.js
    if (tiket.jalan) { // dimulai dengan akun: hadiahnya tidak pernah pindah ke dompet tamu
      if (!A.me) throw Object.assign(new Error('sesi_habis'), { kode: 'sesi_habis' });
      let r; try { r = await NET.misiSelesai(tiket.jalan, jarak); } catch (e) { if (e.kode === 'sesi_habis') { A.me = null; berubah(); } throw e; }
      A.me = r.akun; A.bonus = r.bonus || []; for (const b of A.bonus) if (b.sebab === 'ajak') { const l = save.gajiAjak ||= {}; l[A.me.nama] = (l[A.me.nama] || 0) + b.koin; } // sudah dikabarkan sebagai bonus misi
      catatJeda(m.id, m.jeda); berubah(); cekGaji(); return r.hadiah;
    }
    const h = Math.floor((m.id === 'ojek' ? 10 + Math.floor(Math.min(jarak, 4000) / 40) : m.hadiah) * A.kali);
    tamu.koin += h; tamu.total += h; tamu.beres++; tamu.selesai[m.id] = (tamu.selesai[m.id] || 0) + 1; catatJeda(m.id, m.jeda); berubah(); return h;
  };

  // misi butuh akun supaya koinnya tersimpan: true = sudah masuk (atau game dibuka tanpa server), false = pemain menolak
  A.wajib = async (judul = 'Masuk dulu, ya', teks = 'Misi perlu akun Dolan Kediri, biar koinnya tersimpan. Gratis, cukup nama dan password.') => {
    if (A.me || !NET) return true;
    if (!(await ask(judul, teks, 'Bikin akun / masuk', 'Nanti saja'))) return false;
    await new Promise((ok) => { A.buka(save.pernahMasuk ? 'masuk' : 'daftar', ok); batalCb = ok; });
    return !!A.me;
  };

  /* ---------- belanja (wajib masuk) ---------- */
  A.beli = async (id, harga) => { A.me = await NET.beli(id, harga); berubah(); };
  A.setPakai = async (slot, id) => { A.me = await NET.pakai(slot, id); berubah(); };

  /* ---------- layar ---------- */
  let mode = 'masuk', selesaiCb = null, batalCb = null, sibuk = false;
  const JUDUL = {
    daftar: ['Bikin akun Dolan', 'Tidak perlu email atau nomor HP. Nama tampil di papan juara.', 'Daftar'],
    masuk: ['Masuk', 'Pakai akun Dolan Kediri kamu.', 'Masuk'],
    lupa: ['Lupa password', 'Isi nama, kode pemulihan yang muncul waktu daftar, dan password baru.', 'Ganti password'],
    kode: ['Simpan kode ini', 'Kode ini satu-satunya cara masuk lagi kalau lupa password. Foto atau catat sekarang, karena tidak akan ditampilkan lagi.', 'Sudah kucatat'],
  };
  JUDUL.hapus = ['Hapus akun ini?', 'Koin, barang, rumah, teman, dan riwayat pesananmu hilang untuk selamanya. Kalau punya toko, tokonya ikut ditutup. Ketik passwordmu untuk melanjutkan.', 'Hapus selamanya'];
  const pesan = (t = '', jelek = false) => { $('akMsg').textContent = t; $('akMsg').className = jelek ? 'err' : 'muted'; };
  function ganti(m, kode) {
    mode = m; const [j, t, b] = JUDUL[m];
    $('akJudul').textContent = j; $('akTeks').textContent = t + (m === 'daftar' && tamu.koin > 0 ? (tamu.koin > 100 ? ` Koin tamu yang ikut pindah paling banyak 100, sisanya hangus. Koinmu sekarang ${fmt(tamu.koin)}.` : ` ${fmt(tamu.koin)} koin tamumu ikut pindah.`) : ''); if (m === 'daftar' && save.ajak && A.adaAjak) $('akTeks').textContent += ` Kode ajakan temanmu, ${save.ajak}, ikut terpasang.`; $('akGo').textContent = b; pesan();
    const lihat = (id, on) => $(id).classList.toggle('hidden', !on);
    lihat('akTabs', m === 'daftar' || m === 'masuk'); lihat('akNama', m !== 'kode' && m !== 'hapus'); lihat('akPriv', m === 'daftar'); lihat('akKode', m === 'lupa'); lihat('akSandiBox', m !== 'kode'); lihat('akBesar', m === 'kode'); lihat('akTahunBox', m === 'daftar' && A.adaHp);
    lihat('akLupa', m === 'masuk'); lihat('akBalik', m === 'lupa'); lihat('akBatal', m !== 'kode');
    $('akSandi').placeholder = m === 'masuk' || m === 'hapus' ? 'Password' : m === 'lupa' ? 'Password baru (min. 6 karakter)' : 'Buat password (min. 6 karakter)';
    $('akSandi').autocomplete = m === 'masuk' || m === 'hapus' ? 'current-password' : 'new-password';
    for (const b2 of $('akTabs').children) b2.classList.toggle('on', b2.dataset.m === m);
    if (kode) $('akBesar').textContent = kode;
  }
  A.buka = (m = 'masuk', cb = null) => {
    if (!NET) return toast('Masuk butuh koneksi internet.', 3000);
    selesaiCb = cb; batalCb = null; d.releaseInput?.(); ganti(m); $('auth').classList.remove('hidden');
    if (!d.isTouch) setTimeout(() => $('akNama').focus(), 50);
  };
  A.terbuka = () => !$('auth').classList.contains('hidden') || !$('papan').classList.contains('hidden') || !$('dompet').classList.contains('hidden') || !$('ajak').classList.contains('hidden');
  const tutup = () => { $('auth').classList.add('hidden'); $('akSandi').value = ''; $('akKode').value = ''; };
  // akun siap dipakai: tutup layar, urus penampilan, lalu lanjut ke yang tadi mau dikerjakan
  async function beres() { tutup(); const cb = selesaiCb; selesaiCb = null; await urusRupa(); cb?.(); }
  async function kirim() {
    if (sibuk) return;
    if (mode === 'kode') return beres();
    if (mode === 'hapus') return hapus();
    const nama = $('akNama').value.trim(), sandi = $('akSandi').value;
    if (nama.length < 3) { pesan('Isi namanya dulu, minimal 3 huruf.', true); $('akNama').focus(); return; }
    if (sandi.length < (mode === 'masuk' ? 1 : 6)) { pesan(mode === 'masuk' ? 'Isi passwordnya dulu.' : 'Password minimal 6 karakter.', true); $('akSandi').focus(); return; }
    const tahun = $('akTahun').value.trim(); if (mode === 'daftar' && A.adaHp && !(/^\d{4}$/.test(tahun) && +tahun > 1900 && +tahun < new Date().getFullYear() - 2)) { pesan('Isi tahun lahirmu, 4 angka.', true); $('akTahun').focus(); return; }
    sibuk = true; $('akGo').disabled = true; pesan('Sebentar…');
    try {
      const bawa = tamu.koin;
      const r = mode === 'daftar' ? await NET.daftar(nama, sandi, bawa) : mode === 'lupa' ? await NET.pulihkan(nama, $('akKode').value.trim(), sandi) : await NET.masuk(nama, sandi);
      A.me = r.akun;
      if (mode === 'daftar' && A.adaHp) await NET.umur(+tahun).catch((e) => console.warn('umur', e?.message || e)); $('akTahun').value = ''; // gagal, atau server lama: ditanya lagi di HP
      if (mode === 'daftar') Object.assign(tamu, { koin: 0, total: 0, beres: 0, selesai: {} }); // koin tamu sudah pindah ke akun (maks. 100)
      tamu.jeda = {}; save.pernahMasuk = 1; persist(); d.onMasuk?.(); berubah(); $('akSandi').value = '';
      if (sesi && !A.me.rupa) await A.setRupa(sesi).catch(() => {}); // simpan sekarang: halaman bisa ditutup sebelum kode dicatat. Gagal = dicoba lagi di urusRupa
      let dari = ''; if (mode === 'daftar' && save.ajak) dari = await pasangAjak(save.ajak).catch((e) => { console.warn('ajakan', e?.message || e); return ''; }); // gagal: masih bisa diisi di layar Ajak teman
      cekGaji();
      if (r.pemulihan) { ganti('kode', r.pemulihan); if (dari) pesan(`Kamu diajak ${dari}.`); }
      else { toast(`Halo, ${A.me.nama}! Koinmu ${fmt(A.me.koin)}.`, 3000); beres(); }
    } catch (e) { pesan(NET.errText(e), true); }
    sibuk = false; $('akGo').disabled = false;
  }
  async function hapus() {
    const sandi = $('akSandi').value, nama = A.me?.nama; if (!sandi) { pesan('Ketik passwordmu dulu.', true); $('akSandi').focus(); return; }
    sibuk = true; $('akGo').disabled = true; pesan('Sebentar…');
    try {
      await NET.hapus(sandi); A.me = null; sesi = null; tutup(); $('dompet').classList.add('hidden');
      for (const k of ['gajiAjak', 'koinBelanja', 'rupaLihat']) if (save[k]) delete save[k][nama]; delete save.pernahMasuk; persist(); // sisa catatan akun itu di browser ini
      berubah(); toast('Akunmu sudah dihapus. Matur nuwun sudah mampir.', 4500);
    } catch (e) { pesan(NET.errText(e), true); }
    sibuk = false; $('akGo').disabled = false;
  }
  A.hapus = () => { A.buka('hapus'); pesan(''); if (!d.isTouch) setTimeout(() => $('akSandi').focus(), 60); };
  $('akGo').onclick = kirim;
  $('akBatal').onclick = () => { const cb = batalCb; selesaiCb = batalCb = null; tutup(); cb?.(); };
  for (const b of $('akTabs').children) b.onclick = () => ganti(b.dataset.m);
  $('akLupa').onclick = () => ganti('lupa'); $('akBalik').onclick = () => ganti('masuk');
  $('akMata').onclick = () => { const i = $('akSandi'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; $('akMata').textContent = on ? 'Tutup' : 'Lihat'; };
  for (const id of ['akNama', 'akSandi', 'akKode', 'akTahun']) $(id).addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') kirim(); });
  A.keluar = async () => {
    if (!(await ask('Keluar dari akun?', 'Koin dan barangmu aman. Masuk lagi kapan saja dengan nama dan password yang sama.', 'Keluar'))) return;
    await NET?.keluar(); A.me = null; sesi = null; $('dompet').classList.add('hidden'); berubah(); toast('Sudah keluar. Kamu main sebagai tamu.', 3000);
  };

  /* ---------- ajak teman ---------- */
  // kode dipasang ke akun ini; kode yang memang tidak bisa dipakai tidak diingat lagi
  async function pasangAjak(k) {
    try { const dari = await NET.ajakIsi(rapi(k)); delete save.ajak; persist(); return dari; }
    catch (e) { if (/^ajak_/.test(e?.kode || '')) { delete save.ajak; persist(); } throw e; }
  }
  // koin belanja juga masuk lewat server, 24 jam setelah toko menandai pesanan sudah dibayar
  function cekBelanja() {
    if (!A.me || !('belanja' in A.me)) return; const l = save.koinBelanja ||= {}, n = A.me.nama, lama = l[n] ?? 0, baru = A.me.belanja;
    if (baru <= lama) { l[n] = baru; persist(); return; }
    if (d.sibuk?.()) { clearTimeout(cekBelanja.t); cekBelanja.t = setTimeout(cekBelanja, 2500); return; }
    l[n] = baru; persist(); toast(`Koin belanja masuk: +${fmt(baru - lama)}. Terima kasih sudah jajan di toko Kediri!`, 4500);
  }
  // gaji ajakan masuk lewat server kapan saja; dikabarkan sekali, saat pemain tidak sedang sibuk
  function cekGaji() {
    cekBelanja();
    if (!A.me || !('ajak' in A.me)) return; const l = save.gajiAjak ||= {}, n = A.me.nama, lama = l[n] ?? 0, baru = A.me.ajak;
    if (baru <= lama) { l[n] = baru; persist(); return; }
    if (d.sibuk?.()) { clearTimeout(cekGaji.t); cekGaji.t = setTimeout(cekGaji, 2500); return; }
    l[n] = baru; persist(); toast(`Koin ajakan masuk: +${fmt(baru - lama)}. Matur nuwun sudah ajak-ajak!`, 4500);
  }
  const SYARAT = [{ beda: 5, hari: 2, menit: 20 }, { misi: 15, hari: 5 }], SATUAN = { beda: 'misi berbeda', misi: 'misi', hari: 'hari', menit: 'menit' };
  const maju = (t) => (t.tahap >= 2 ? 'Semua tahap beres' : `Tahap ${t.tahap + 1}: ` + Object.entries(SYARAT[t.tahap]).map(([k, n]) => `${Math.min(t[k], n)}/${n} ${SATUAN[k]}`).join(', ')) + (t.antre ? `. ${fmt(t.antre * 100)} koin antre` : '');
  let link = '', kirimTeks = '';
  function lukisAjak(r) {
    link = `${location.origin}${location.pathname}?ajak=${r.kode_ajak}`; kirimTeks = `Ayo dolan bareng di Kediri! Main gratis langsung dari browser: ${link}`;
    $('ajKode').textContent = r.kode_ajak; $('ajWa').href = `https://wa.me/?text=${encodeURIComponent(kirimTeks)}`; $('ajIsi').classList.remove('hidden');
    $('ajDari').textContent = r.dari ? `Kamu diajak ${r.dari}.` : ''; $('ajForm').classList.toggle('hidden', !!r.dari || r.sisa_isi <= 0); if (save.ajak && !$('ajInput').value) $('ajInput').value = save.ajak;
    $('ajTeman').innerHTML = r.teman.length ? `<h3>${fmt(r.jumlah)} teman ikut</h3><ul>${r.teman.map((t) => `<li><b>${esc(t.nama)}</b><span>${esc(maju(t))}</span></li>`).join('')}</ul>` : '<p class="muted">Belum ada teman yang ikut. Mulai dari grup keluarga, biasanya paling rame.</p>';
  }
  const pesanAj = (t = '', jelek = false) => { $('ajMsg').textContent = t; $('ajMsg').className = jelek ? 'err' : 'muted'; };
  A.bukaAjak = async () => {
    if (!A.me) return A.buka('daftar', () => A.bukaAjak());
    d.releaseInput?.(); $('ajIsi').classList.add('hidden'); pesanAj('Memuat…'); $('ajak').classList.remove('hidden');
    try { const r = await NET.ajakan(); A.me = r.akun; berubah(); lukisAjak(r); pesanAj(); } catch (e) { pesanAj(NET.errText(e), true); }
  };
  $('ajTutup').onclick = () => { $('ajak').classList.add('hidden'); cekGaji(); };
  $('ajSalin').onclick = async () => { try { await navigator.clipboard.writeText(link); pesanAj('Link tersalin. Tinggal tempel di chat.'); } catch (e) { pesanAj(link); } };
  $('ajBagi').classList.toggle('hidden', !navigator.share); $('ajBagi').onclick = () => navigator.share({ title: 'Dolan Kediri', text: 'Ayo dolan bareng di Kediri!', url: link }).catch(() => {});
  $('ajPasang').onclick = async () => {
    const k = rapi($('ajInput').value); if (k.length < 6) return pesanAj('Kodenya 6 huruf atau angka.', true); $('ajPasang').disabled = true;
    try { await pasangAjak(k); lukisAjak(await NET.ajakan()); pesanAj('Kode terpasang.'); } catch (e) { pesanAj(NET.errText(e), true); }
    $('ajPasang').disabled = false;
  };
  $('ajInput').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('ajPasang').click(); });

  /* ---------- dompet dan papan juara ---------- */
  A.bukaDompet = () => { d.onDompet?.(); d.releaseInput?.(); gambar(); $('dompet').classList.remove('hidden'); };
  $('dpTutup').onclick = () => $('dompet').classList.add('hidden');
  $('dpHapus').onclick = () => { $('dompet').classList.add('hidden'); A.hapus(); };
  $('dpMasuk').onclick = () => { if (A.me) A.keluar(); else { $('dompet').classList.add('hidden'); A.buka('daftar'); } };
  $('dpRupa').onclick = () => { $('dompet').classList.add('hidden'); d.gantiRupa?.(); };
  A.perbarui = (akun) => { A.me = akun; berubah(); };
  $('dpAjak').onclick = () => { $('dompet').classList.add('hidden'); A.bukaAjak(); };
  // dua papan: minggu ini (hanya koin misi dan titipan) dan sepanjang masa. Server lama belum punya papan mingguan, jadi tabnya disembunyikan
  let papanKe = 0; const sisaPapan = (s) => (s >= 86400 ? `${Math.floor(s / 86400)} hari ${Math.floor(s % 86400 / 3600)} jam` : s >= 3600 ? `${Math.floor(s / 3600)} jam` : `${Math.max(1, Math.ceil(s / 60))} menit`);
  const barisPapan = (urut, x, koin, aku) => `<li class="${aku ? 'aku' : ''}"><i>${urut}</i><b>${esc(x.nama)}</b><span>${fmt(koin)} koin · ${fmt(x.misi)} misi</span></li>`;
  async function isiPapan(jenis) {
    const ke = ++papanKe, info = $('ppInfo'), list = $('ppList'); for (const b of $('ppTab').children) b.classList.toggle('on', b.dataset.k === jenis);
    info.classList.add('hidden'); list.innerHTML = '<li class="muted">Memuat…</li>';
    try {
      if (!NET) throw new Error('fetch');
      if (jenis === 'minggu') {
        const r = await NET.papanMinggu().catch((e) => { if (e?.kode === 'server_belum') return null; throw e; }); if (ke !== papanKe) return;
        if (!r) { $('ppTab').classList.add('hidden'); return isiPapan('semua'); }
        $('ppTab').classList.remove('hidden'); info.classList.remove('hidden');
        info.innerHTML = `Koin dari misi dan titipan saja. Diulang ${sisaPapan(r.sisa)} lagi.${r.lalu ? `<br>Juara minggu lalu: <b>${esc(r.lalu.nama)}</b>, ${fmt(r.lalu.koin)} koin` : ''}`;
        list.innerHTML = r.papan.length ? r.papan.map((x, i) => barisPapan(i + 1, x, x.koin, x.aku)).join('') : '<li class="muted">Minggu ini masih kosong. Satu misi saja sudah juara.</li>';
        if (r.aku && r.aku.urut > 10) list.innerHTML += barisPapan(r.aku.urut, { nama: A.me?.nama || 'Kamu', misi: r.aku.misi }, r.aku.koin, true);
        return;
      }
      const r = await NET.papan(); if (ke !== papanKe) return;
      list.innerHTML = r.length ? r.map((x, i) => barisPapan(i + 1, x, x.total, x.nama === A.me?.nama)).join('') : '<li class="muted">Belum ada juara. Kamu bisa jadi yang pertama.</li>';
    } catch (e) { if (ke === papanKe) list.innerHTML = `<li class="muted">${esc(NET ? NET.errText(e) : 'Papan juara butuh internet.')}</li>`; }
  }
  for (const b of $('ppTab').children) b.onclick = () => isiPapan(b.dataset.k);
  $('dpPapan').onclick = () => { $('dompet').classList.add('hidden'); $('papan').classList.remove('hidden'); isiPapan('minggu'); };
  $('ppTutup').onclick = () => $('papan').classList.add('hidden');
  function gambar() {
    $('dpGelar').textContent = A.gelar?.() || ''; $('dpKoin').textContent = fmt(A.koin()); $('dpInfo').textContent = A.me ? `${A.me.nama} · ${fmt(A.me.misi)} misi beres · ${fmt(A.me.barang.length)} barang`
      : `Tamu · ${fmt(tamu.beres)} misi beres. Koin tamu cuma ada di browser ini. Waktu bikin akun, sampai 100 koin ikut pindah.`;
    $('dpPesan').classList.toggle('hidden', !(A.me && 'belanja' in A.me));
    $('dpAjak').classList.toggle('hidden', !(A.me ? 'ajak' in A.me : A.adaAjak)); // server lama belum punya ajakan
    $('dpHapus').classList.toggle('hidden', !(A.me && 'rakit' in A.me)); // server lama belum bisa menghapus
    $('dpMasuk').textContent = A.me ? 'Keluar akun' : 'Bikin akun / masuk';
    $('acct').innerHTML = A.me ? `Main sebagai <b>${esc(A.me.nama)}</b> · ${fmt(A.me.koin)} koin` : '';
    $('btnLogin').textContent = A.me ? 'Ganti akun' : 'Masuk / daftar';
  }
  $('btnLogin').onclick = () => (A.me ? A.keluar() : A.buka('daftar'));
  gambar();
  return A;
}
