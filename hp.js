/* =========================================================
   HP dalam game: gambar HP di layar dengan aplikasi Teman, Ojek Dolan, dan jalan pintas ke layar lain.
   Teman baru jadi kalau dua-duanya setuju; tidak ada chat. Aturan dan batasnya dijaga server
   (dolan_hp, dolan_teman_*, dolan_jemput_*, dolan_ojek, dolan_koin_kirim di supabase/dolan.sql).
   ========================================================= */
export function createHP(d) {
  const { $, NET, AKUN, esc, fmt, toast, ask, sfx } = d;
  const H = { open: false, data: null };
  let layar = 'beranda', pilih = '', pesan = ['', false], sibuk = false, belum = false, timer = 0, lihat = null; // lihat: kabar yang sudah diberitahukan

  /* ---------- kabar dari server ---------- */
  function terima(r) {
    if (r.akun) AKUN.perbarui(r.akun);
    const lama = lihat; H.data = r;
    const kunci = [...r.masuk.map((n) => 'm' + n), ...r.jemput.map((j) => 'j' + j.id), ...(r.tumpang && r.tumpang.status !== 'minta' ? ['t' + r.tumpang.id + r.tumpang.status] : [])];
    if (!H.open) for (const k of kunci) if (!lama?.has(k)) {
      const j = r.jemput.find((x) => 'j' + x.id === k);
      toast(k[0] === 'm' ? `📱 ${k.slice(1)} minta jadi temanmu. Buka HP untuk menjawab.` : j ? `📱 ${j.nama} mau naik ojek ke tempatmu. Buka HP untuk menjawab.` : r.tumpang.status === 'boleh' ? `📱 ${r.tumpang.nama} bilang boleh. Buka HP, lalu naik ojeknya.` : `📱 ${r.tumpang.nama} belum bisa didatangi sekarang.`, 5000); sfx('whoosh', 0.4); break;
    }
    lihat = new Set(kunci); d.sambung(r); lencana(); if (H.open) gambar();
  }
  const jumlahKabar = () => (H.data ? H.data.masuk.length + H.data.jemput.length + (H.data.tumpang?.status === 'boleh' ? 1 : 0) : 0);
  function lencana() { const n = jumlahKabar(); $('hpAda').textContent = n || ''; $('hpAda').classList.toggle('hidden', !n); }
  // Selama bermain dipanggil tiap menit (tanda masih online), dan tiap 6 detik saat menunggu jawaban teman.
  // Akun yang belum boleh berteman tidak perlu menanya terus.
  function jadwal() { clearTimeout(timer); timer = setTimeout(() => (document.hidden || !d.mulai() || (H.data?.kunci && !H.open) ? jadwal() : H.segar()), H.data?.tumpang ? 6000 : 60000); }
  H.segar = async () => {
    clearTimeout(timer);
    if (!AKUN.me || !NET || belum) { H.data = null; d.sambung(null); lencana(); if (H.open) gambar(); return; }
    const siapa = AKUN.me.nama;
    try { const r = await NET.hp(); if (AKUN.me?.nama === siapa) { if (!sibuk) pesan = ['', false]; terima(r); } }
    catch (e) { if (e?.kode === 'server_belum') belum = true; else if (H.open) { pesan = [NET.errText(e), true]; } if (H.open) gambar(); }
    if (!belum) jadwal();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && d.mulai()) H.segar(); });
  // satu permintaan ke server; layar digambar ulang dengan jawabannya
  async function kirim(fn, sukses = '') {
    if (sibuk) return null; sibuk = true; pesan = ['Sebentar…', false]; gambar(); let r = null;
    try { r = await fn(); pesan = [sukses, false]; terima(r); jadwal(); } catch (e) { if (e?.kode === 'server_belum') belum = true; pesan = [NET.errText(e), true]; }
    sibuk = false; if (H.open) gambar(); return r;
  }

  /* ---------- layar ---------- */
  const APP = [['teman', '👥', 'Teman'], ['ojek', '🛵', 'Ojek Dolan'], ['peta', '🗺️', 'Peta'], ['cari', '🔍', 'Cari toko'], ['misi', '📋', 'Misi'], ['dompet', '👛', 'Dompet'], ['ajak', '🎁', 'Ajak teman'], ['papan', '🏆', 'Papan juara'], ['iklan', '📢', 'Pasang iklan']];
  const tombol = (a, t, n = '', k = '') => `<button data-a="${a}" data-n="${esc(n)}" class="${k}"${sibuk ? ' disabled' : ''}>${t}</button>`;
  const baris = (kiri, kanan) => `<div class="hpBaris"><div>${kiri}</div><div class="hpTombol">${kanan}</div></div>`;
  function kabar() { // yang perlu dijawab, tampil paling atas di beranda dan di aplikasinya
    const r = H.data; if (!r) return '';
    return r.jemput.map((j) => `<div class="hpKartu"><b>${esc(j.nama)}</b> mau naik ojek ke tempatmu. Kalau boleh, letakmu sekarang dikirim satu kali.${baris('', tombol('jemputTolak', 'Jangan dulu', j.id, 'pucat') + tombol('jemputBoleh', 'Boleh', j.id))}</div>`).join('')
      + (r.tumpang ? `<div class="hpKartu">${r.tumpang.status === 'minta' ? `Menunggu jawaban <b>${esc(r.tumpang.nama)}</b>…` : r.tumpang.status === 'tolak' ? `<b>${esc(r.tumpang.nama)}</b> belum bisa didatangi sekarang.` : `<b>${esc(r.tumpang.nama)}</b> bilang boleh. Berlaku 2 menit.${baris('', tombol('naikTeman', `Naik ojek · ${ongkos()}`, r.tumpang.id))}`}</div>` : '')
      + r.masuk.map((n) => `<div class="hpKartu"><b>${esc(n)}</b> minta jadi temanmu.${baris('', tombol('tolak', 'Tolak', n, 'pucat') + tombol('terima', 'Terima', n))}</div>`).join('');
  }
  const ongkos = () => (H.data?.gratis ? 'gratis' : '10 koin');
  const masukDulu = (t) => `<p>${t}</p>${tombol('masuk', 'Masuk atau daftar', '', 'penuh')}`;
  function isiTeman() {
    const r = H.data;
    if (!AKUN.me) return masukDulu('Daftar teman tersimpan di akunmu.');
    if (!r) return '<p>Memuat…</p>';
    if (r.kunci === 'umur_kosong') return `<p>Tahun berapa kamu lahir?</p><form data-f="umur"><input name="v" inputmode="numeric" maxlength="4" placeholder="Tahun" autocomplete="off" aria-label="Tahun lahir"><button${sibuk ? ' disabled' : ''}>Simpan</button></form><p class="kecil">Tahunnya tidak disimpan. Yang dicatat hanya apakah fitur teman bisa dibuka, dan jawabannya tidak bisa diganti.</p>`;
    if (r.kunci === 'umur_belum') return '<p>Fitur teman belum bisa dibuka untuk akun ini. Misi, toko, rumah, dan ojek ke tempat tetap bisa dipakai.</p>';
    if (r.kunci === 'akun_baru') return `<p>Teman terbuka untuk akun yang sudah 7 hari dan sudah menyelesaikan 10 misi.</p><p><b>${Math.min(r.hari, 7)}/7 hari · ${Math.min(AKUN.me.misi || 0, 10)}/10 misi</b></p>`;
    if (pilih) {
      const t = r.teman.find((x) => x.nama === pilih); if (!t) { pilih = ''; return isiTeman(); }
      return `<h3>${esc(t.nama)} <small>${t.online ? 'sedang main' : 'tidak main'}</small></h3>${t.online ? tombol('jemput', `Naik ojek ke tempatnya · ${ongkos()}`, t.nama, 'penuh') + tombol('bonceng', 'Minta dibonceng', t.nama, 'penuh') : ''}
        <form data-f="koin"><input name="v" inputmode="numeric" maxlength="2" placeholder="Koin" autocomplete="off" aria-label="Jumlah koin"><button${sibuk || r.kirim < 1 ? ' disabled' : ''}>Kirim koin</button></form><p class="kecil">Hari ini kamu masih bisa mengirim ${r.kirim} koin.</p>
        <div class="hpTombol">${tombol('hapus', 'Hapus teman', t.nama, 'pucat')}${tombol('blokir', 'Blokir', t.nama, 'pucat')}</div>`;
    }
    return `${kabar()}<form data-f="tambah"><input name="v" maxlength="16" placeholder="Nama akun temanmu" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nama akun teman"><button${sibuk ? ' disabled' : ''}>Tambah</button></form>
      ${r.teman.map((t) => `<button class="hpOrang" data-a="lihat" data-n="${esc(t.nama)}"><i class="${t.online ? 'on' : ''}"></i><b>${esc(t.nama)}</b><span>${t.online ? 'sedang main' : 'tidak main'}</span></button>`).join('') || '<p class="kecil">Belum ada teman. Tulis nama akunnya, lalu tunggu dia menerima.</p>'}
      ${r.keluar.length ? `<p class="kecil">Menunggu jawaban: ${r.keluar.map(esc).join(', ')}</p>` : ''}
      <label class="hpCentang"><input type="checkbox" data-c="ganggu"${r.ganggu ? ' checked' : ''}> Jangan ganggu <small>Temanmu melihatmu tidak main, dan kalian tidak saling terlihat.</small></label>
      ${r.blokir.map((n) => baris(`${esc(n)} <small>diblokir</small>`, tombol('buka', 'Buka blokir', n, 'pucat'))).join('')}`;
  }
  function isiOjek() {
    const r = H.data; if (!AKUN.me) return masukDulu('Ojek Dolan mengantar ke tempat terkenal di Kediri. Naik pertama tiap hari gratis, berikutnya 10 koin.');
    if (!r) return '<p>Memuat…</p>';
    const p = d.posisi(), jauh = (t) => Math.hypot(t.x - p.x, t.z - p.z), km = (m) => (m < 950 ? `${Math.round(m / 50) * 50} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);
    return `${kabar()}<p><b>${r.gratis ? 'Naik pertama hari ini gratis.' : 'Sekali naik 10 koin.'}</b> Koinmu ${fmt(AKUN.koin())}.</p>
      ${r.teman.filter((t) => t.online).map((t) => baris(`<b>${esc(t.nama)}</b> <small>sedang main</small>`, tombol('jemput', 'Minta izin', t.nama))).join('')}
      ${d.tempat().filter((t) => t.ojek !== false && jauh(t) > 80).sort((a, b) => jauh(a) - jauh(b)).map((t) => baris(`<b>${esc(t.nama)}</b> <small>${km(jauh(t))}</small>`, tombol('antar', 'Antar', t.nama))).join('') || '<p class="kecil">Daftar tempat belum termuat. Coba lagi sebentar.</p>'}`;
  }
  function gambar() {
    const isi = $('hpIsi'), fokus = isi.contains(document.activeElement) && document.activeElement.name === 'v' ? isi.querySelector('[name=v]') : null, tulis = fokus?.closest('form')?.dataset.f, nilai = fokus?.value, gulir = isi.scrollTop;
    $('hpJudul').textContent = layar === 'beranda' ? 'Beranda' : APP.find((a) => a[0] === layar)[2]; $('hpJam').textContent = $('clock').textContent;
    const n = jumlahKabar();
    isi.innerHTML = (pesan[0] ? `<p class="${pesan[1] ? 'err' : 'hpInfo'}" role="status">${esc(pesan[0])}</p>` : '') + (layar === 'beranda' ? `${kabar()}<div class="hpApp">${APP.map(([k, i, t]) => `<button data-a="app" data-n="${k}"><i>${i}</i>${t}${k === 'teman' && n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`
      : belum ? '<p>Layanan ini belum aktif di server. Tunggu pembaruan berikutnya, ya.</p>' : layar === 'teman' ? isiTeman() : isiOjek());
    isi.scrollTop = gulir;
    if (tulis) { const i = isi.querySelector(`form[data-f=${tulis}] [name=v]`); if (i) { i.value = nilai; i.focus(); } } // kabar baru tidak menghapus yang sedang diketik
  }

  /* ---------- tombol ---------- */
  H.buka = (ke = 'beranda') => { if (H.open || !d.boleh()) return; d.releaseInput(); H.open = true; layar = ke; pilih = ''; pesan = ['', false]; $('hp').classList.remove('hidden'); gambar(); H.segar(); };
  H.tutup = () => { H.open = false; $('hp').classList.add('hidden'); document.activeElement?.blur?.(); d.releaseInput(); };
  const pindah = (k) => { layar = k; pilih = ''; pesan = ['', false]; gambar(); $('hpIsi').scrollTop = 0; };
  $('hpKembali').onclick = () => { if (pilih) { pilih = ''; pesan = ['', false]; gambar(); } else if (layar !== 'beranda') pindah('beranda'); else H.tutup(); };
  $('hpBeranda').onclick = () => pindah('beranda'); $('hpTutup').onclick = H.tutup; $('btnHp').onclick = () => H.buka();
  addEventListener('keydown', (e) => { if (e.code === 'KeyH' && !e.repeat) { if (H.open) H.tutup(); else H.buka(); } else if (e.code === 'Escape' && H.open) H.tutup(); });
  $('hp').addEventListener('pointerdown', (e) => { if (e.target.id === 'hp') H.tutup(); });
  const LUAR = { peta: d.openMap, cari: () => $('btnCari').click(), misi: () => $('btnMisi').click(), dompet: () => AKUN.bukaDompet(), ajak: () => AKUN.bukaAjak(), papan: () => $('dpPapan').click(), iklan: () => $('dpIklan').click() };
  const beritahu = (n) => d.colek(n); // temannya langsung menanya server, tidak menunggu semenit
  async function naik(fn, nama) {
    const alasan = d.ojekBisa(); if (alasan) { pesan = [alasan, true]; return gambar(); }
    const r = await kirim(fn); if (!r) return; H.tutup(); d.antar(r.x, r.z, nama);
  }
  const AKSI = {
    app: (k) => { if (LUAR[k]) { H.tutup(); LUAR[k](); } else pindah(k); },
    masuk: () => { H.tutup(); AKUN.buka('daftar', () => H.buka('teman')); },
    lihat: (n) => { pilih = n; pesan = ['', false]; gambar(); },
    terima: async (n) => { if (await kirim(() => NET.temanJawab(n, 'terima'), `${n} sekarang temanmu.`)) beritahu(n); },
    tolak: (n) => kirim(() => NET.temanJawab(n, 'tolak')),
    buka: (n) => kirim(() => NET.temanJawab(n, 'buka')),
    hapus: async (n) => { if (await ask('Hapus teman?', `${n} tidak bisa lagi melihatmu di peta. Kalian bisa berteman lagi kalau dua-duanya setuju.`, 'Hapus')) { pilih = ''; kirim(() => NET.temanJawab(n, 'hapus')); } },
    blokir: async (n) => { if (await ask('Blokir pemain ini?', `${n} dihapus dari temanmu dan tidak bisa meminta lagi. Dia tidak diberi tahu.`, 'Blokir')) { pilih = ''; kirim(() => NET.temanJawab(n, 'blokir')); } },
    jemput: async (n) => { if (await kirim(() => NET.jemputMinta(n), '')) { beritahu(n); pilih = ''; layar = 'ojek'; gambar(); } },
    jemputBoleh: async (id) => { const p = d.posisi(), n = H.data.jemput.find((j) => j.id == id)?.nama; if (await kirim(() => NET.jemputJawab(+id, true, p.x, p.z), `${n} boleh datang.`)) beritahu(n); },
    jemputTolak: async (id) => { const n = H.data.jemput.find((j) => j.id == id)?.nama; if (await kirim(() => NET.jemputJawab(+id, false))) beritahu(n); },
    naikTeman: (id) => naik(() => NET.jemputNaik(+id), `tempat ${H.data.tumpang.nama}`),
    bonceng: (n) => { const s = d.bonceng(n); if (s) { pesan = [s, true]; gambar(); } else H.tutup(); },
    antar: (n) => naik(() => NET.ojek(n), n),
  };
  $('hpIsi').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) AKSI[b.dataset.a](b.dataset.n); });
  $('hpIsi').addEventListener('change', (e) => { if (e.target.dataset.c === 'ganggu') { const on = e.target.checked; kirim(() => NET.ganggu(on)); } });
  $('hpIsi').addEventListener('keydown', (e) => { if (e.target.name === 'v' && e.code !== 'Escape') e.stopPropagation(); });
  $('hpIsi').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target.dataset.f, v = e.target.elements.v.value.trim(); if (!v) return; document.activeElement?.blur?.();
    if (f === 'umur') { if (!/^\d{4}$/.test(v)) { pesan = ['Tulis tahunnya dengan 4 angka.', true]; return gambar(); } kirim(() => NET.umur(+v)); }
    else if (f === 'tambah') { if (await kirim(() => NET.temanMinta(v), 'Permintaan terkirim. Tunggu dia menerima, ya.')) { pesan = H.data.teman.some((t) => t.nama.toLowerCase() === v.toLowerCase()) ? [`${v} sekarang temanmu.`, false] : pesan; gambar(); beritahu(v); } }
    else if (f === 'koin') { const n = parseInt(v, 10), ke = pilih; if (!(n > 0)) { pesan = ['Isi jumlah koinnya dengan angka.', true]; return gambar(); } if (await kirim(() => NET.koinKirim(ke, n), `${n} koin terkirim ke ${ke}.`)) beritahu(ke); }
  });
  return H;
}
