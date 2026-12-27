/* =========================================================
   Minigame bikin kopi di kedai yang sudah terdaftar (Texture, Tropis, Lastay).
   Pesanan diambil dari menu kedai itu sendiri. Latihan satu pesanan = misi "kopi", shift empat pesanan = misi "barista"
   di supabase/dolan.sql: server yang menentukan koin.
   ========================================================= */
import { labelPangkat, pangkat, bintang as gambarBintang, KERJA, BATAS } from './kerja.js?v=1.13.0';

export function createKopi(d) {
  const { $, esc, fmt, toast, sfx, AKUN } = d, K = {}, KEDAI = new Set(['texture', 'tropis', 'lastay']);
  const M = { id: 'kopi', judul: 'Bikin kopi', hadiah: 15, detik: 8, jeda: 120 }, MB = { id: 'barista', judul: 'Shift barista', hadiah: 45, detik: 25, jeda: 900 }, N = 4;
  // pesanan aneh di tengah shift: [nama, kata pelanggan, bahan]
  const ANEH = [['Kopi tanpa kopi', 'Kopi tanpa kopi. Itu susu, Kak? Tapi yang pahit.', ['Susu']], ['Es batu rasa kopi', 'Kopinya sedikit saja. Aku ke sini buat esnya.', ['Es batu']], ['Kopi rasa liburan', 'Yang rasanya kayak liburan. Pisang dan cokelat, dingin.', ['Pisang', 'Cokelat', 'Es batu']],
    ['Kopi buat begadang', 'Polos, panas, jangan ditemani siapa-siapa. Persis aku.', []], ['Kopi baikan', 'Buat minta maaf. Yang manis: gula aren sama susu, jangan dingin, dia sudah dingin.', ['Gula aren', 'Susu']]];
  const KATA = ['Yang biasa, tapi luar biasa.', 'Buruan ya, bosku mengira aku di toilet.', 'Fotonya dulu, minumnya nanti.', 'Namaku ditulis yang benar, ya. Kemarin jadi nama kucing.', 'Aku tidak ngantuk, cuma matanya.', 'Satu, sedotannya dua. Yang satu buat cadangan.'];
  const BAHAN = ['Es batu', 'Susu', 'Gula aren', 'Karamel', 'Vanila', 'Hazelnut', 'Pistachio', 'Pisang', 'Cokelat', 'Beri', 'Susu kental'];
  const COCOK = [[/aren/i, 'Gula aren'], [/caramel|butterscotch/i, 'Karamel'], [/vanilla/i, 'Vanila'], [/hazelnut|nutella/i, 'Hazelnut'], [/pistachio/i, 'Pistachio'], [/banana/i, 'Pisang'], [/moc|milo|tiramisu|nutella/i, 'Cokelat'], [/berry/i, 'Beri']];
  let G = null, raf = 0;
  K.bisa = (s) => !!s && KEDAI.has(s.slug) && minuman(s).length > 0;
  const minuman = (s) => (s.products || []).filter((p) => /coffee|kopi/i.test(p.category || '') && !/^no|non/i.test(p.category) && p.icon === '☕' && p.ready !== false);
  const resep = (n) => {
    const r = new Set(COCOK.filter(([x]) => x.test(n)).map(([, b]) => b));
    if (/vietnam/i.test(n)) r.add('Susu kental'); else if (/latte|milk|susu|macchiato|moc|cap+uc/i.test(n)) r.add('Susu');
    if (!/panas|tubruk|cap+uc/i.test(n)) r.add('Es batu');
    return r;
  };
  const acak = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const terbuka = (g) => G === g && !$('tkKopi').classList.contains('hidden');
  const isi = (langkah, html) => { $('kpLangkah').textContent = langkah; $('kpIsi').innerHTML = html; };

  K.buka = (s) => { // pilih latihan atau shift
    if (!K.bisa(s)) return; cancelAnimationFrame(raf); G = { s }; $('kpJudul').textContent = s.name; $('tkKopi').classList.remove('hidden'); d.seragam?.(null);
    const b = Math.ceil(AKUN.sisaJeda(MB.id) / 60);
    isi(labelPangkat('barista', AKUN.hitung(MB.id)), `<p>Shift berisi ${N} pesanan beruntun, dan jarumnya makin cepat.</p><button id="kpShift" class="full"${b > 0 ? ' disabled' : ''}>${b > 0 ? `Shift lagi ${b} menit lagi` : `Mulai shift: ${N} pesanan, ${Math.floor(MB.hadiah * AKUN.kali)} koin`}</button><button id="kpLatih" class="ghost full">Latihan 1 pesanan</button>`);
    $('kpShift').onclick = () => K.mulai(s, MB); $('kpLatih').onclick = () => K.mulai(s, M);
  };
  function pesanan(g) { // isi pesanan ke-g.ke
    const l = minuman(g.s), a = g.m === MB && g.ke === g.aneh ? acak(ANEH)[0] : null, sisa = l.filter((q) => !g.sudah.has(q.name)), p = acak(sisa.length ? sisa : l)[0], nama = a ? a[0] : p.name; g.sudah.add(nama);
    g.r = a ? new Set(a[2]) : resep(p.name); g.kata = g.m === MB ? (a ? a[1] : g.kataSisa.pop()) : ''; g.nilai = []; $('kpJudul').textContent = `${g.m === MB ? `${g.ke + 1} dari ${N}: ` : 'Pesanan: '}${nama}`; racik(g);
  }
  K.mulai = async (s, m) => {
    if (m === MB && !(await AKUN.wajib())) return;
    cancelAnimationFrame(raf); const g = G = { s, m, ke: 0, aneh: 1 + Math.floor(Math.random() * (N - 1)), sudah: new Set(), kataSisa: acak(KATA), semua: [], nilai: [] };
    $('kpJudul').textContent = m.judul; isi('Menyiapkan bar…', '');
    if (m === MB) { const pk = pangkat(AKUN.hitung(MB.id)); if (pk) d.seragam?.(['barista', pk]); }
    const sisa = AKUN.sisaJeda(m.id);
    if (d.NET && !AKUN.me) g.info = 'Latihan tanpa koin. Masuk akun supaya dapat koin.';
    else if (sisa > 0) g.info = `Koin berikutnya bisa didapat ${Math.ceil(sisa / 60)} menit lagi. Sekarang latihan dulu.`;
    else try { g.tiket = await AKUN.mulai(m); } catch (e) { g.info = e?.kode === 'jeda' ? 'Koinnya sudah diambil barusan. Sekarang latihan dulu.' : 'Hadiah koin belum tersedia. Sekarang latihan dulu.'; }
    if (terbuka(g)) pesanan(g);
  };
  function racik(g) {
    const salah = acak(BAHAN.filter((b) => !g.r.has(b))).slice(0, 6 - g.r.size), pilih = new Set();
    isi('1. Pilih bahan yang cocok dengan pesanan', `${g.kata ? `<p>"${esc(g.kata)}"</p>` : ''}${g.info && !g.ke ? `<p class="muted">${esc(g.info)}</p>` : ''}<div class="chips kpBahan">${acak([...g.r, ...salah]).map((b) => `<button data-b="${b}" aria-pressed="false">${b}</button>`).join('')}</div><p class="muted">Kalau tidak perlu tambahan, langsung lanjut.</p><button id="kpLanjut" class="full">Lanjut</button>`);
    for (const b of $('kpIsi').querySelectorAll('[data-b]')) b.onclick = () => { const k = b.dataset.b, on = !pilih.delete(k); if (on) pilih.add(k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
    $('kpLanjut').onclick = () => {
      const beda = [...BAHAN].filter((b) => pilih.has(b) !== g.r.has(b)).length; g.nilai.push(Math.max(0, 1 - beda * 0.35));
      if (beda) toast(`Resepnya: ${g.r.size ? [...g.r].join(', ') : 'kopi saja, tanpa tambahan'}.`, 3500);
      const bar = [['2. Giling biji kopi', 'Berhenti saat takarannya pas', 1], ['3. Seduh', 'Berhenti sebelum kopinya pahit', 1.3]]; if (g.r.has('Susu')) bar.push(['4. Panaskan dan tuang susu', 'Berhenti saat susunya lembut', 1.6]);
      jarum(g, bar);
    };
  }
  function jarum(g, bar) { // jarum bolak-balik; tekan saat ada di daerah hijau
    const b = bar.shift(); if (!b) { hasil(g); return; }
    const w = 0.2, a = 0.2 + Math.random() * 0.5, t0 = performance.now(); let x = 0;
    isi(b[0], `<p>${b[1]}.</p><div class="kpBar"><i style="left:${a * 100}%;width:${w * 100}%"></i><b></b></div><button id="kpStop" class="full">Stop</button>`);
    const j = $('kpIsi').querySelector('b'), jalan = (t) => { if (!terbuka(g)) return; const u = Math.max(0, t - t0) / 1000 * b[2] * 0.6 * (1 + g.ke * 0.22) % 2; x = u > 1 ? 2 - u : u; j.style.left = `${x * 100}%`; raf = requestAnimationFrame(jalan); };
    raf = requestAnimationFrame(jalan); $('kpStop').focus();
    $('kpStop').onclick = () => { cancelAnimationFrame(raf); $('kpStop').disabled = true; const m = Math.abs(x - a - w / 2), n = m <= w / 2 ? 1 : Math.max(0, 1 - (m - w / 2) * 3); g.nilai.push(n); isi(b[0], `<p class="kpNilai">${n === 1 ? 'Pas!' : n > 0.6 ? 'Lumayan.' : 'Kurang pas.'}</p>`); sfx(n === 1 ? 'buy' : 'whoosh', 0.4); setTimeout(() => { if (terbuka(g)) jarum(g, bar); }, 650); };
  }
  async function hasil(g) {
    const rata = (a) => a.reduce((x, y) => x + y, 0) / a.length; g.semua.push(rata(g.nilai));
    if (g.m === MB && ++g.ke < N) { const b = Math.max(1, Math.round(g.semua.at(-1) * 5)); isi('Pesanan disajikan', `<p class="kpNilai">${gambarBintang(b)}</p><p>Berikutnya!</p>`); setTimeout(() => { if (terbuka(g)) pesanan(g); }, 1100); return; }
    const n = rata(g.semua), bintang = Math.max(1, Math.round(n * 5)); let teks = g.info || '';
    isi('Menyajikan…', '');
    if (g.tiket && bintang < 3) teks = 'Minimal 3 bintang untuk dapat koin.';
    else if (g.tiket) {
      const kurang = g.m.detik + 1 - (Date.now() - g.tiket.t) / 1000; if (kurang > 0) await new Promise((ok) => setTimeout(ok, kurang * 1000));
      if (!terbuka(g)) return;
      const kirim = () => AKUN.selesai(g.tiket).catch(async (e) => { if (e?.kode === 'sesi_habis' && await AKUN.wajib('Hadiah belum terkirim', 'Kamu keluar dari akun. Masuk lagi dengan akun yang sama supaya koinnya tersimpan.')) return kirim(); throw e; });
      try { teks = `+${fmt(await kirim())} koin`; const k = g.m === MB ? AKUN.hitung(MB.id) : 0; if (BATAS.includes(k)) teks += `. Naik pangkat: ${KERJA.barista.pangkat[pangkat(k)]}!`; } catch { teks = 'Koinnya gagal dikirim. Coba bikin lagi nanti.'; }
      if (!terbuka(g)) return;
    }
    if (g.m === MB) { d.seragam?.(null); $('kpJudul').textContent = g.s.name; } isi(g.m === MB ? 'Shift selesai' : 'Kopi jadi', `<p class="kpNilai">${gambarBintang(bintang)}</p><p>${bintang > 4 ? 'Pelanggan minta tambah!' : bintang > 2 ? 'Pelanggan suka.' : 'Pelanggan meringis, tapi tetap dihabiskan.'}</p><p><b>${esc(teks)}</b></p><button id="kpLagi" class="full">${g.m === MB ? 'Kembali ke bar' : 'Bikin lagi'}</button>`);
    $('kpLagi').onclick = () => (g.m === MB ? K.buka(g.s) : K.mulai(g.s, M));
  }
  document.querySelector('[data-tkclose="tkKopi"]').addEventListener('click', () => d.seragam?.(null)); // tutup di tengah shift: seragam dilepas
  return K;
}
