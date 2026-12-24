/* =========================================================
   Minigame bikin kopi di kedai yang sudah terdaftar (Texture, Tropis, Lastay).
   Pesanan diambil dari menu kedai itu sendiri. Hadiahnya misi "kopi" di supabase/dolan.sql: server yang menentukan koin.
   ========================================================= */
export function createKopi(d) {
  const { $, esc, fmt, toast, sfx, AKUN } = d, K = {}, KEDAI = new Set(['texture', 'tropis', 'lastay']);
  const M = { id: 'kopi', judul: 'Bikin kopi', hadiah: 15, detik: 8, jeda: 120 };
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

  K.buka = async (s) => {
    if (!K.bisa(s)) return; cancelAnimationFrame(raf);
    const l = minuman(s), p = l[Math.floor(Math.random() * l.length)], g = G = { s, p, r: resep(p.name), nilai: [] };
    $('kpJudul').textContent = `Pesanan: ${p.name}`; $('tkKopi').classList.remove('hidden'); isi('Menyiapkan bar…', '');
    const sisa = AKUN.sisaJeda(M.id);
    if (sisa > 0) g.info = `Koin berikutnya bisa didapat ${Math.ceil(sisa / 60)} menit lagi. Sekarang latihan dulu.`;
    else try { g.tiket = await AKUN.mulai(M); } catch (e) { g.info = e?.kode === 'jeda' ? 'Koinnya sudah diambil barusan. Sekarang latihan dulu.' : 'Hadiah koin belum tersedia. Sekarang latihan dulu.'; }
    if (terbuka(g)) racik(g);
  };
  function racik(g) {
    const salah = acak(BAHAN.filter((b) => !g.r.has(b))).slice(0, 6 - g.r.size), pilih = new Set();
    isi('1. Pilih bahan yang cocok dengan pesanan', `${g.info ? `<p class="muted">${esc(g.info)}</p>` : ''}<div class="chips kpBahan">${acak([...g.r, ...salah]).map((b) => `<button data-b="${b}" aria-pressed="false">${b}</button>`).join('')}</div><p class="muted">Kalau tidak perlu tambahan, langsung lanjut.</p><button id="kpLanjut" class="full">Lanjut</button>`);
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
    const j = $('kpIsi').querySelector('b'), jalan = (t) => { if (!terbuka(g)) return; const u = Math.max(0, t - t0) / 1000 * b[2] * 0.6 % 2; x = u > 1 ? 2 - u : u; j.style.left = `${x * 100}%`; raf = requestAnimationFrame(jalan); };
    raf = requestAnimationFrame(jalan); $('kpStop').focus();
    $('kpStop').onclick = () => { cancelAnimationFrame(raf); $('kpStop').disabled = true; const m = Math.abs(x - a - w / 2), n = m <= w / 2 ? 1 : Math.max(0, 1 - (m - w / 2) * 3); g.nilai.push(n); isi(b[0], `<p class="kpNilai">${n === 1 ? 'Pas!' : n > 0.6 ? 'Lumayan.' : 'Kurang pas.'}</p>`); sfx(n === 1 ? 'buy' : 'whoosh', 0.4); setTimeout(() => { if (terbuka(g)) jarum(g, bar); }, 650); };
  }
  async function hasil(g) {
    const n = g.nilai.reduce((a, b) => a + b, 0) / g.nilai.length, bintang = Math.max(1, Math.round(n * 5)); let teks = g.info || '';
    isi('Menyajikan…', '');
    if (g.tiket && bintang < 3) teks = 'Minimal 3 bintang untuk dapat koin.';
    else if (g.tiket) {
      const kurang = M.detik + 1 - (Date.now() - g.tiket.t) / 1000; if (kurang > 0) await new Promise((ok) => setTimeout(ok, kurang * 1000));
      if (!terbuka(g)) return;
      try { teks = `+${fmt(await AKUN.selesai(g.tiket))} koin`; } catch { teks = 'Koinnya gagal dikirim. Coba bikin lagi nanti.'; }
      if (!terbuka(g)) return;
    }
    isi('Kopi jadi', `<p class="kpNilai">${'★'.repeat(bintang)}${'☆'.repeat(5 - bintang)}</p><p>${bintang > 4 ? 'Pelanggan minta tambah!' : bintang > 2 ? 'Pelanggan suka.' : 'Pelanggan meringis, tapi tetap dihabiskan.'}</p><p><b>${esc(teks)}</b></p><button id="kpLagi" class="full">Bikin lagi</button>`);
    $('kpLagi').onclick = () => K.buka(g.s);
  }
  return K;
}
