/* =========================================================
   Pengajuan toko dan lapak pemain.
   Pemain  : mengajukan unit di Mall Alun-Alun (toko di jalan lewat pasang.js), melihat statusnya,
             lalu mengurus profil dan barang tokonya sendiri.
   Admin   : menyetujui atau menolak pengajuan, menutup atau membuka toko.
   Semua aturan dijaga server (supabase/mall.sql). Tombol admin di sini hanya tampilan:
   akun yang bukan admin tetap ditolak server walau tombolnya dipaksa muncul.
   ========================================================= */
import { kodeUnit } from './mall.js?v=1.13.0';

export function createLapak(d) {
  const { $, NET, AKUN, MALL, TOKO, esc, fmt, toast, ask } = d, L = { admin: false, antre: 0, data: null };
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on), rp = (n) => (n == null ? 'Tanya harga' : `Rp${fmt(n)}`);
  const PESAN = { tunggu: 'Menunggu toko', dibayar: 'Sudah dibayar', batal: 'Dibatalkan', hangus: 'Kedaluwarsa' }, CAP = { tunggu: 'tunggu', dibayar: 'setuju', batal: 'batal', hangus: 'batal' };
  const STATUS = { tunggu: 'Menunggu admin', setuju: 'Disetujui', tolak: 'Ditolak', batal: 'Dibatalkan' };
  const letak = (t) => (t.lantai ? `Mall lantai ${t.lantai}, unit ${kodeUnit(t.lantai, t.unit)}` : t.alamat || t.address || 'Toko di jalan');
  const isi = (id, label, o = {}) => `<label class="isian"><span>${label}</span>${o.luas ? `<textarea id="${id}" rows="2" maxlength="${o.maks || 400}" placeholder="${esc(o.contoh || '')}">${esc(o.v || '')}</textarea>` : `<input id="${id}" type="${o.tipe || 'text'}" maxlength="${o.maks || 60}" ${o.mode ? `inputmode="${o.mode}"` : ''} placeholder="${esc(o.contoh || '')}" autocomplete="off" value="${esc(o.v ?? '')}">`}</label>`;
  const nilai = (id) => $(id).value.trim();
  const masukDulu = (lanjut) => { if (AKUN.me) return true; toast('Masuk atau daftar akun dulu, ya. Gratis.', 3000); AKUN.buka('daftar', lanjut); return false; };
  const gagal = (e) => { toast(NET ? NET.errText(e) : 'Butuh koneksi internet.', 4000); if (e?.kode === 'sesi_habis') { show('lapak', false); show('admin', false); } };
  // satu kiriman dalam satu waktu, tombolnya mati selama menunggu server
  let sibuk = false;
  async function kirim(b, kerja) { if (sibuk) return; if (!NET) return gagal(); sibuk = true; const t = b.textContent; b.disabled = true; b.textContent = 'Sebentar…'; try { return await kerja(); } catch (e) { gagal(e); } finally { sibuk = false; b.disabled = false; b.textContent = t; } }

  /* ---------- status akun: admin atau bukan, ada keputusan baru atau tidak ---------- */
  let siapa = null;
  L.cek = async (paksa = false) => {
    const me = AKUN.me?.nama || null; if (!paksa && me === siapa) return; siapa = me;
    if (!me || !NET) { L.admin = false; L.antre = 0; L.data = null; tombol(); return; }
    try {
      const r = await NET.ajuSaya(); L.admin = !!r.admin; L.antre = r.antre; L.data = r; tombol();
      const lama = d.save.aju || {}, baru = { ...lama }, kabar = []; for (const a of r.aju) { baru[a.id] = a.status; if (lama[a.id] === 'tunggu' && a.status !== 'tunggu' && a.status !== 'batal') kabar.push(a.status === 'setuju' ? `Pengajuan "${a.nama}" disetujui. Buka Dompet, Tokoku.` : `Pengajuan "${a.nama}" ditolak.${a.alasan ? ' ' + a.alasan : ''}`); }
      d.save.aju = baru; d.persist(); if (L.admin && L.antre && !paksa) kabar.push(`${L.antre} pengajuan toko menunggu keputusanmu.`);
      if (kabar.length) setTimeout(() => toast(kabar.join(' '), 6500), 3200); // setelah sapaan masuk selesai
    } catch (e) { siapa = null; console.warn('lapak', e?.message || e); }
  };
  const tombol = () => { show('dpAdmin', L.admin); $('dpAdmin').textContent = L.antre ? `Panel admin (${L.antre} menunggu)` : 'Panel admin'; };

  /* ---------- formulir pengajuan unit mall ---------- */
  const kosong = (l) => { const t = MALL.lantai.find((q) => q.no === l); return Array.from({ length: t?.unit || 0 }, (_, i) => i + 1).filter((u) => !MALL.tenant.some((x) => x.lantai === l && x.unit === u)); };
  const pilihUnit = (l, u) => { const k = kosong(l); $('ajUnit').innerHTML = k.map((n) => `<option value="${n}">Unit ${kodeUnit(l, n)}</option>`).join('') || '<option value="">Penuh</option>'; if (k.includes(u)) $('ajUnit').value = u; };
  L.ajukan = async (l = 1, u = 0) => {
    d.releaseInput(); if (!masukDulu(() => L.ajukan(l, u))) return; await MALL.muat(); show('lapak', false);
    $('ajLantai').innerHTML = MALL.lantai.map((t) => `<option value="${t.no}">Lantai ${t.no}: ${esc(t.nama)}</option>`).join(''); $('ajLantai').value = l; pilihUnit(l, u); show('aju');
  };
  $('ajLantai').onchange = () => pilihUnit(+$('ajLantai').value, 0);
  $('ajKirim').onclick = (e) => {
    if (nilai('ajNama').length < 2) { toast('Isi nama tokonya dulu.', 2500); $('ajNama').focus(); return; }
    if (nilai('ajWa').replace(/\D/g, '').length < 9) { toast('Isi nomor WhatsApp yang aktif, supaya pembeli bisa menghubungimu.', 3500); $('ajWa').focus(); return; }
    kirim(e.currentTarget, async () => {
      await NET.ajuKirim({ jenis: 'mall', nama: nilai('ajNama'), deskripsi: nilai('ajDes'), wa: nilai('ajWa'), instagram: nilai('ajIg'), jam: nilai('ajJam'), lantai: +$('ajLantai').value, unit: +$('ajUnit').value });
      for (const i of ['ajNama', 'ajDes', 'ajIg', 'ajJam']) $(i).value = ''; show('aju', false); toast('Pengajuan terkirim. Lihat kabarnya di Dompet, Tokoku.', 5000); L.cek(true);
    });
  };

  /* ---------- Tokoku ---------- */
  let toko = null, barang = null;
  const gambar = (html) => { $('lpIsi').innerHTML = html; $('lpIsi').closest('.card').scrollTop = 0; };
  const klik = (kotak, peta) => { for (const b of $(kotak).querySelectorAll('button[data-a]')) b.onclick = () => peta[b.dataset.a]?.(b, b.dataset.i); };
  L.buka = async () => {
    d.releaseInput(); if (!masukDulu(() => L.buka())) return; if (!NET) return gagal();
    show('lapak'); $('lpJudul').textContent = 'Tokoku'; gambar('<p class="muted">Memuat…</p>');
    try { L.data = await NET.ajuSaya(); L.admin = !!L.data.admin; L.antre = L.data.antre; tombol(); utama(); } catch (e) { show('lapak', false); gagal(e); }
  };
  function utama() {
    toko = null; $('lpJudul').textContent = 'Tokoku'; const { aju, toko: T } = L.data;
    gambar((T.map((t) => `<div class="cRow"><span class="ic">🏪</span><div><b>${esc(t.name)}</b><br><span class="muted">${esc(letak(t))} · ${t.active ? `${t.products.length} barang` : 'sedang ditutup admin'}</span></div><div class="cBtns">${t.active ? `<button data-a="urus" data-i="${t.id}">Urus toko</button><button class="ghost" data-a="pesanan" data-i="${t.id}">Pesanan</button><button class="ghost" data-a="laporan" data-i="${t.id}">Laporan</button>` : ''}</div></div>`).join('') || '<p>Kamu belum punya toko. Ajukan satu unit di mall, atau berdiri di depan tokomu di jalan lalu pilih "Pasang toko".</p>')
      + '<button class="full" data-a="ajukan">Ajukan unit di mall</button>'
      + (aju.length ? '<h3>Pengajuanmu</h3>' + aju.map((a) => `<div class="cRow"><div></div><div><b>${esc(a.nama)}</b> <span class="cap ${a.status}">${STATUS[a.status]}</span><br><span class="muted">${esc(letak(a))}${a.alasan ? `<br>Pesan admin: ${esc(a.alasan)}` : ''}</span></div><div class="cBtns">${a.status === 'tunggu' ? `<button class="ghost" data-a="batal" data-i="${a.id}">Batalkan</button>` : ''}</div></div>`).join('') : ''));
    klik('lpIsi', { urus: (_, i) => urus(i), pesanan: (_, i) => pesanan(i), laporan: (_, i) => laporan(i), ajukan: () => L.ajukan(MALL.lantai.find((l) => kosong(l.no).length)?.no || 1), batal: (b, i) => kirim(b, async () => { await NET.ajuBatal(+i); await segar(); utama(); }) });
  }
  // sesudah perubahan: ambil lagi dari server, dan buang salinan lama yang dipakai ruang toko
  async function segar() { L.data = await NET.ajuSaya(); if (toko) { toko = L.data.toko.find((t) => t.id === toko.id) || null; const s = TOKO.shops.find((x) => String(x.id) === String(toko?.id)); if (s) delete s.products; } MALL.muat(); }
  function urus(i) {
    toko = L.data.toko.find((t) => String(t.id) === String(i)); if (!toko) return utama(); const t = toko; $('lpJudul').textContent = t.name;
    gambar(`<p class="muted">${esc(letak(t))}</p><h3>Barang (${t.products.length} dari 60)</h3>`
      + (t.products.map((p) => `<div class="cRow"><span class="ic">${esc(p.icon || '📦')}</span><div><b>${esc(p.name)}</b><br><span class="${p.ready ? 'pr' : 'out'}">${p.ready ? `${rp(p.price)} / ${esc(p.unit)}` : 'Stok habis'}</span></div><div class="cBtns"><button class="ghost" data-a="ubah" data-i="${p.id}">Ubah</button></div></div>`).join('') || '<p>Belum ada barang. Pembeli baru bisa memesan kalau raknya terisi.</p>')
      + '<button class="full" data-a="tambah">Tambah barang</button><h3>Profil toko</h3>'
      + isi('lpDes', 'Tentang toko', { luas: 1, v: t.description }) + isi('lpWa', 'Nomor WhatsApp (terlihat semua pemain)', { tipe: 'tel', maks: 20, v: t.wa }) + isi('lpIg', 'Instagram', { v: t.instagram, contoh: '@namatoko' }) + isi('lpJam', 'Jam balas pesan', { v: t.hours, contoh: '08.00-21.00' })
      + `<label class="isian warna"><span>Warna papan toko</span><input id="lpWarna" type="color" value="${/^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#b3262a'}"></label>`
      + '<button class="full" data-a="simpan">Simpan profil</button><button class="ghost full" data-a="balik">Kembali</button>');
    klik('lpIsi', { tambah: () => formBarang(null), ubah: (_, q) => formBarang(q), balik: utama,
      simpan: (b) => kirim(b, async () => { await NET.lapakUbah(t.id, { description: nilai('lpDes'), wa: nilai('lpWa'), instagram: nilai('lpIg'), hours: nilai('lpJam'), color: $('lpWarna').value }); await segar(); toast('Profil toko tersimpan.', 2500); urus(t.id); }) });
  }
  /* ---------- pesanan: sisi penjual dan sisi pembeli ---------- */
  const tgl = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const isian = (p) => p.isi.map((x) => `${esc(x.nama)} × ${x.n}${x.harga == null ? ' (harga ditanya)' : ''}`).join(', ');
  const cair = (p) => (p.koin ? (p.cair ? ` · ${p.koin} koin sudah masuk` : ` · ${p.koin} koin menyusul`) : p.status === 'dibayar' ? ' · tanpa koin' : '');
  const kepala = (p, siapa) => `<b>${esc(p.kode)}</b> <span class="cap ${CAP[p.status]}">${PESAN[p.status]}</span><p class="muted">${esc(siapa)}, ${tgl(p.dibuat)}</p><p>${isian(p)}</p><p><b>Rp${fmt(p.bayar ?? p.total)}</b>${cair(p)}</p>`;
  async function pesanan(i) {
    const t = L.data.toko.find((q) => String(q.id) === String(i)); if (!t) return utama();
    $('lpJudul').textContent = `Pesanan ${t.name}`; gambar('<p class="muted">Memuat…</p>');
    let r; try { r = await NET.lapakPesanan(t.id); } catch (e) { gagal(e); return utama(); }
    const k = r.kunjungan;
    gambar(`<p class="muted">30 hari terakhir: ${fmt(k.masuk)} kunjungan${k.misi ? `, ${fmt(k.misi)} di antaranya karena misi` : ''}, ${fmt(k.pesan)} kali tombol pesan ditekan.</p>`
      + `<p class="muted">Cocokkan kodenya dengan pesan WhatsApp. Tekan Sudah dibayar hanya kalau uangnya sudah kamu terima. Pembeli lalu dapat koin game; kamu tidak membayar apa pun untuk itu.</p>${r.beku ? '<p>Admin sedang menghentikan koin belanja di toko ini.</p>' : ''}`
      + (r.pesanan.map((p) => `<div class="tpRow" data-id="${p.id}">${kepala(p, `Akun ${p.akun}`)}`
        + (p.status === 'tunggu' ? `<label class="isian"><span>Yang dibayar (boleh kurang, tidak boleh lebih dari Rp${fmt(p.total)})</span><input class="byr" inputmode="numeric" maxlength="13" autocomplete="off" value="${p.total}"></label><div class="row"><button class="ghost" data-a="batal" data-i="${p.id}">Batal</button><button data-a="lunas" data-i="${p.id}">Sudah dibayar</button></div>`
          : p.bisa_urung ? `<div class="row"><button class="ghost" data-a="batal" data-i="${p.id}">Salah tekan, batalkan</button></div>` : '') + '</div>').join('') || '<p>Belum ada pesanan dari pemain yang masuk akun. Pesanan dari tamu tetap datang ke WhatsApp, tapi tidak tercatat di sini.</p>')
      + '<button class="ghost full" data-a="balik">Kembali</button>');
    klik('lpIsi', { balik: utama,
      batal: async (b, q) => { if (await ask('Batalkan pesanan ini?', 'Pesanan yang dibatalkan tidak memberi koin dan tidak bisa dibuka lagi.', 'Batalkan')) kirim(b, async () => { await NET.lapakPutus(+q, false); await pesanan(i); }); },
      lunas: (b, q) => { const p = r.pesanan.find((x) => String(x.id) === q), n = b.closest('.tpRow').querySelector('.byr').value.replace(/\D/g, '');
        if (n === '' || +n > p.total) { toast('Isi jumlah yang dibayar, paling banyak sebesar totalnya.', 3000); return; }
        kirim(b, async () => { const h = await NET.lapakPutus(p.id, true, +n); toast(h.koin ? `Tercatat. ${h.koin} koin masuk ke pembeli 24 jam lagi.` : 'Tercatat sudah dibayar. Pesanan ini tidak memberi koin.', 3500); await pesanan(i); }); } });
  }
  // laporan 30 hari: jumlah saja, tanpa nama pemain
  async function laporan(i) {
    const t = L.data.toko.find((q) => String(q.id) === String(i)); if (!t) return utama();
    $('lpJudul').textContent = `Laporan ${t.name}`; gambar('<p class="muted">Memuat…</p>');
    let r; try { r = await NET.lapakLaporan(t.id); } catch (e) { gagal(e); return utama(); }
    const j = r.jumlah, maks = Math.max(1, ...r.harian.map((h) => h.n)), tg = (h) => new Date(h + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), ramai = r.harian.reduce((a, b) => (b.n > a.n ? b : a));
    const kotak = (n, k) => `<div><b>${n}</b><span>${k}</span></div>`;
    gambar('<p class="muted">30 hari terakhir. Hanya jumlah, tanpa nama pemain.</p>'
      + `<div class="lpAngka">${kotak(fmt(r.orang), 'pengunjung harian')}${kotak(fmt(j.masuk), 'kali toko dimasuki')}${kotak(fmt(j.lihat), 'kali barang dilihat')}${kotak(fmt(j.pesan + j.tanya), 'kali tombol WhatsApp ditekan')}</div>`
      + `<h3>Kunjungan per hari</h3>${j.masuk ? `<div class="lpBatang" role="img" aria-label="Kunjungan per hari, paling ramai ${tg(ramai.hari)} dengan ${ramai.n} kunjungan">${r.harian.map((h) => `<i style="height:${h.n ? Math.max(4, h.n / maks * 100) : 0}%" title="${tg(h.hari)}: ${fmt(h.n)}"></i>`).join('')}</div><p class="lpSumbu"><span>${tg(r.harian[0].hari)}</span><span>Paling ramai ${tg(ramai.hari)}: ${fmt(ramai.n)}</span><span>Hari ini</span></p>` : '<p>Belum ada kunjungan.</p>'}`
      + `<h3>Barang yang paling sering dilihat</h3>${r.barang.map((b) => `<div class="cRow"><div></div><div>${esc(b.nama)}</div><b>${fmt(b.n)} kali</b></div>`).join('') || '<p>Belum ada barang yang dilihat.</p>'}`
      + `<h3>Penjualan yang kamu konfirmasi</h3><p>${r.jual.n ? `${fmt(r.jual.n)} pesanan, total Rp${fmt(r.jual.rp)}` : 'Belum ada. Pesanan tercatat setelah kamu menekan Sudah dibayar.'}</p>`
      + `<p class="muted">Pengunjung harian: satu orang dihitung sekali sehari, jadi yang datang tiga hari dihitung tiga.${j.misi ? ` ${fmt(j.misi)} kunjungan datang karena misi.` : ''}</p><button class="ghost full" data-a="balik">Kembali</button>`);
    klik('lpIsi', { balik: utama });
  }
  L.pesananku = async () => {
    d.releaseInput(); if (!masukDulu(() => L.pesananku())) return; if (!NET) return gagal();
    show('lapak'); $('lpJudul').textContent = 'Pesananku'; gambar('<p class="muted">Memuat…</p>');
    let r; try { r = await NET.pesanan(); } catch (e) { show('lapak', false); return gagal(e); }
    AKUN.perbarui(r.akun);
    const syarat = { akun_baru: 'Akunmu belum berumur 3 hari, jadi belanja belum memberi koin.', misi_kurang: 'Selesaikan 5 misi dulu supaya belanja memberi koin.' }[r.syarat];
    gambar(`<p class="muted">Belanja di toko yang pemiliknya punya akun Dolan memberi 1 koin game tiap Rp1.000, paling banyak 100 per pesanan dan 500 per bulan. Koin masuk 24 jam setelah toko menandai pesananmu sudah dibayar. Bulan ini: ${fmt(r.bulan)} dari 500.</p>${syarat ? `<p>${syarat}</p>` : ''}`
      + (r.pesanan.map((p) => `<div class="tpRow">${kepala(p, p.toko)}${p.status === 'tunggu' ? `<div class="row"><button class="ghost" data-a="batal" data-i="${p.id}">Tidak jadi pesan</button></div>` : ''}</div>`).join('') || '<p>Belum ada pesanan. Masuk ke sebuah toko, isi keranjang, lalu pesan lewat WhatsApp.</p>'));
    klik('lpIsi', { batal: (b, i) => kirim(b, async () => { await NET.pesananBatal(+i); toast('Dibatalkan di sini. Kabari juga tokonya lewat WhatsApp.', 3500); await L.pesananku(); }) });
  };
  const IKON = ['👕', '👗', '🧕', '👟', '👜', '💄', '🧴', '💍', '⌚', '📱', '🎧', '🔌', '💻', '🍪', '🍜', '🍢', '☕', '🍰', '🎁', '🧸', '🪴', '📚', '🛠️', '📦'];
  function formBarang(i) {
    const t = toko, p = t.products.find((q) => String(q.id) === String(i)) || {}; barang = p.icon || '📦'; $('lpJudul').textContent = p.id ? 'Ubah barang' : 'Tambah barang';
    gambar(isi('lbNama', 'Nama barang', { maks: 100, v: p.name, contoh: 'Kaos polos hitam' }) + isi('lbHarga', 'Harga (Rp), kosongkan kalau mau ditanya dulu', { mode: 'numeric', maks: 12, v: p.price ?? '' }) + isi('lbUnit', 'Satuan', { maks: 12, v: p.unit || 'pcs' }) + isi('lbDes', 'Keterangan', { luas: 1, maks: 600, v: p.description, contoh: 'Ukuran, bahan, warna' })
      + `<div class="isian"><span>Gambar di rak</span></div><div class="chips ikon">${IKON.map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>`
      + `<label class="cek"><input id="lbAda" type="checkbox" ${p.ready === false ? '' : 'checked'}> Stok ada</label><button class="full" data-a="simpan">Simpan barang</button>${p.id ? '<button class="ghost full" data-a="buang">Hapus barang ini</button>' : ''}<button class="ghost full" data-a="balik">Kembali</button>`);
    const tanda = () => { for (const b of $('lpIsi').querySelectorAll('[data-k]')) { b.classList.toggle('on', b.dataset.k === barang); b.onclick = () => { barang = b.dataset.k; tanda(); }; } }; tanda();
    klik('lpIsi', { balik: () => urus(t.id),
      simpan: (b) => { if (nilai('lbNama').length < 2) { toast('Isi nama barangnya dulu.', 2500); return; } kirim(b, async () => { await NET.lapakBarang(t.id, p.id || null, { name: nilai('lbNama'), price: nilai('lbHarga').replace(/\D/g, ''), unit: nilai('lbUnit'), description: nilai('lbDes'), icon: barang, ready: $('lbAda').checked }); await segar(); toast('Barang tersimpan.', 2000); urus(t.id); }); },
      buang: async (b) => { if (await ask('Hapus barang?', `"${p.name}" akan dihapus dari rak tokomu dan tidak bisa dikembalikan.`, 'Hapus')) kirim(b, async () => { await NET.lapakBuang(t.id, p.id); await segar(); urus(t.id); }); } });
  }

  /* ---------- panel admin ---------- */
  let tab = 'antre', A = null;
  L.bukaAdmin = async () => { d.releaseInput(); if (!NET || !L.admin) return; show('admin'); await muatAdmin(); };
  async function muatAdmin() { $('adIsi').innerHTML = '<p class="muted">Memuat…</p>'; try { A = await NET.adminDaftar(); await MALL.muat(); L.antre = A.antre.length; tombol(); gambarAdmin(); } catch (e) { show('admin', false); gagal(e); } }
  const JENIS = { mall: 'Unit mall', jalan: 'Toko di jalan', lapor: 'Laporan peta', iklan: 'Pasang iklan' };
  function gambarAdmin() {
    for (const b of $('adTabs').children) { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; gambarAdmin(); }; } $('adTabs').children[0].textContent = `Menunggu (${A.antre.length})`;
    const k = $('adIsi');
    if (tab === 'antre') k.innerHTML = A.antre.map((a) => {
      const bebas = a.jenis === 'mall' ? kosong(a.lantai) : [], wa = String(a.wa || '').replace(/\D/g, ''), info = [a.kategori, a.deskripsi, a.instagram && `IG: ${a.instagram}`, a.jam && `Jam: ${a.jam}`, a.catatan && `Catatan: ${a.catatan}`].filter(Boolean);
      return `<div class="tpRow" data-id="${a.id}"${a.jenis === 'iklan' ? ' data-iklan="1"' : ''}><b>${esc(a.nama)}</b> <span class="cap tunggu">${JENIS[a.jenis]}</span><p class="muted">Dari akun ${esc(a.akun)}, ${new Date(a.dibuat).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}<br>${esc(letak(a))}</p>${info.map((t) => `<p>${esc(t)}</p>`).join('')}`
        + `<p>${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp ${esc(wa)}</a>` : ''}${a.lat != null ? ` <a href="https://www.google.com/maps/search/?api=1&query=${+a.lat},${+a.lon}" target="_blank" rel="noopener">Cek titiknya di Google Maps</a>` : ''}</p>`
        + (a.jenis === 'mall' ? `<label class="isian"><span>${a.terisi ? 'Unit yang diminta sudah terisi. Pindahkan ke' : 'Unit'}</span><select>${bebas.map((u) => `<option value="${u}" ${u === a.unit ? 'selected' : ''}>${kodeUnit(a.lantai, u)}</option>`).join('')}</select></label>` : a.jenis === 'lapor' ? '<p class="muted">Setuju hanya mencatat laporannya. Petanya tetap diperbaiki lewat data tempat.</p>' : a.jenis === 'iklan' ? '<p class="muted">Hubungi dulu lewat WhatsApp. Setuju hanya mencatat permintaannya; iklannya dipasang lewat iklan.js.</p>' : '')
        + `<label class="isian"><span>Pesan untuk pemohon</span><input class="als" maxlength="200" autocomplete="off" placeholder="Wajib kalau ditolak"></label><div class="row"><button class="ghost" data-a="tolak" data-i="${a.id}">Tolak</button><button data-a="setuju" data-i="${a.id}">Setujui</button></div></div>`; }).join('') || '<p>Tidak ada pengajuan yang menunggu.</p>';
    else if (tab === 'belanja') { belanjaAdmin(k); return; }
    else if (tab === 'toko') k.innerHTML = A.toko.map((t) => `<div class="cRow"><span class="ic">🏪</span><div><b>${esc(t.name)}</b><br><span class="muted">${esc(letak(t))}${t.akun ? ` · pemilik ${esc(t.akun)}` : ''}</span></div><div class="cBtns"><button class="${t.active ? 'ghost' : ''}" data-a="${t.active ? 'tutup' : 'aktif'}" data-i="${t.id}">${t.active ? 'Tutup toko' : 'Buka lagi'}</button>${t.active && 'sponsor' in t ? `<button class="ghost" data-a="${t.sponsor ? 'sponsorHenti' : 'sponsor'}" data-i="${t.id}">${t.sponsor ? `Hentikan sponsor (sampai ${new Date(t.sponsor).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })})` : 'Misi sponsor 14 hari'}</button><button class="ghost" data-a="${t.bazar ? 'bazarBatal' : 'bazar'}" data-i="${t.id}">${t.bazar ? 'Batalkan stan bazar' : 'Ikut bazar Sabtu'}</button>` : ''}</div></div>`).join('') || '<p>Belum ada toko.</p>';
    else k.innerHTML = A.riwayat.map((a) => `<div class="cRow"><div></div><div><b>${esc(a.nama)}</b> <span class="cap ${a.status}">${STATUS[a.status]}</span><br><span class="muted">${JENIS[a.jenis]} · akun ${esc(a.akun)}${a.alasan ? ` · ${esc(a.alasan)}` : ''}</span></div></div>`).join('') || '<p>Belum ada keputusan.</p>';
    const putus = (b, i, ya) => { const el = b.closest('.tpRow'), als = el.querySelector('.als').value.trim(), u = el.querySelector('select'); if (!ya && als.length < 3) { toast('Tulis alasannya, supaya pemohon tahu yang harus diperbaiki.', 3500); el.querySelector('.als').focus(); return; } kirim(b, async () => { await NET.adminPutus(+i, ya, als, u?.value ? +u.value : null); toast(ya ? el.dataset.iklan ? 'Permintaan iklan dicatat.' : 'Disetujui. Toko di jalan muncul di peta setelah game dibuka ulang.' : 'Ditolak.', 3500); await muatAdmin(); }); };
    const saklar = (b, i, on) => kirim(b, async () => { await NET.adminToko(+i, on); await muatAdmin(); });
    const atur = (f, teks) => (b, i) => kirim(b, async () => { await f(+i); toast(teks, 3500); await muatAdmin(); });
    klik('adIsi', { sponsor: atur((i) => NET.adminSponsor(i, 14), 'Misi sponsor dipasang untuk 14 hari.'), sponsorHenti: atur((i) => NET.adminSponsor(i, 0), 'Misi sponsor dihentikan.'), bazar: atur((i) => NET.adminBazar(i, true), 'Toko ikut bazar Sabtu.'), bazarBatal: atur((i) => NET.adminBazar(i, false), 'Stan bazar dibatalkan.'), setuju: (b, i) => putus(b, i, true), tolak: (b, i) => putus(b, i, false), aktif: (b, i) => saklar(b, i, true), tutup: async (b, i) => { if (await ask('Tutup toko ini?', 'Toko hilang dari game untuk semua pemain. Kamu bisa membukanya lagi kapan saja.', 'Tutup toko')) saklar(b, i, false); } });
  }
  // pasangan pembeli dan toko yang sering berulang bisa berarti pesanan bohongan; admin bisa menghentikan koin di toko itu
  async function belanjaAdmin(k) {
    k.innerHTML = '<p class="muted">Memuat…</p>'; let r; try { r = await NET.adminBelanja(); } catch (e) { k.innerHTML = '<p>Belum bisa dimuat.</p>'; return gagal(e); }
    if (tab !== 'belanja') return;
    k.innerHTML = '<h3>Pasangan yang sering berulang (30 hari)</h3>' + (r.pasangan.map((p) => `<div class="cRow"><span class="ic">🧾</span><div><b>${esc(p.akun)}</b> di <b>${esc(p.name)}</b><br><span class="muted">${p.n} pesanan, Rp${fmt(p.bayar)}, ${p.koin} koin</span></div></div>`).join('') || '<p>Belum ada pesanan yang dikonfirmasi.</p>')
      + '<h3>Toko</h3>' + (r.toko.map((t) => `<div class="cRow"><span class="ic">🏪</span><div><b>${esc(t.name)}</b><br><span class="muted">${t.koin} koin dalam 30 hari${t.beku ? ' · koin dihentikan' : ''}</span></div><div class="cBtns"><button class="${t.beku ? '' : 'ghost'}" data-a="${t.beku ? 'lepas' : 'beku'}" data-i="${t.id}">${t.beku ? 'Izinkan koin' : 'Hentikan koin'}</button></div></div>`).join('') || '<p>Belum ada toko yang diurus pemain.</p>');
    const ubah = (b, i, v) => kirim(b, async () => { await NET.adminBeku(+i, v); await belanjaAdmin(k); });
    klik('adIsi', { beku: (b, i) => ubah(b, i, true), lepas: (b, i) => ubah(b, i, false) });
  }
  $('dpPesan').onclick = () => { $('dompet').classList.add('hidden'); L.pesananku(); };
  $('dpToko').onclick = () => { $('dompet').classList.add('hidden'); L.buka(); }; $('dpAdmin').onclick = () => { $('dompet').classList.add('hidden'); L.bukaAdmin(); };
  return L;
}
