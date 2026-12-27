/* =========================================================
   Kerja tukang pentol: bawa gerobak motor Cak Mbul ke tempat mangkal, lalu layani enam pembeli.
   Pesanan tampil sebagai gambar; tekan isi yang cocok sebelum pembelinya pergi. Stok 12 tusuk.
   Hadiahnya misi "pentol" di supabase/dolan.sql: server yang menentukan koin.
   ========================================================= */
import { bintang } from './kerja.js?v=1.13.0';

export const MP = { id: 'pentol', judul: 'Tukang pentol', nama: 'Cak Mbul', hadiah: 35, detik: 25, jeda: 600 };
// sabar = detik menunggu di depan gerobak; aneh = pesanan berupa kalimat, bukan gambar
export const MANGKAL = [
  { nama: 'Jalan Dhoho', x: 46, z: 72, sabar: 16, ket: 'dekat, santai' },
  { nama: 'Alun-Alun', x: 69.8, z: 759.5, sabar: 13, ket: 'ramai, sedang' },
  { nama: 'SMAN', x: -1197, z: -740, sabar: 9, ket: 'jam istirahat, tidak sabaran' },
  { nama: 'Taman Sekartaji', x: -1035.2, z: -799.3, sabar: 20, aneh: true, ket: 'sepi, pesanannya aneh' },
];
const { sin, cos, min, max, hypot, random, PI, atan2, round, abs } = Math;
const pick = (a) => a[(random() * a.length) | 0], kocok = (a) => a.map((x) => [random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

const G2 = (s) => `<svg viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`, TUSUK = '<path d="M20 2v36" stroke="#c99a5b" stroke-width="2.6" stroke-linecap="round"/>';
const ISI = {
  pentol: ['Pentol', G2(`${TUSUK}<circle cx="20" cy="20" r="11.5" fill="#a98468"/><circle cx="16" cy="16" r="3.4" fill="#c9a98f"/>`)],
  tahu: ['Tahu', G2(`${TUSUK}<rect x="8.5" y="9.5" width="23" height="21" rx="3" fill="#d58a22"/><rect x="8.5" y="9.5" width="23" height="14" rx="3" fill="#ffd25e"/>`)],
  telur: ['Telur puyuh', G2(`${TUSUK}<ellipse cx="20" cy="20.5" rx="10" ry="12.5" fill="#f5ecd9" stroke="#cdbb98"/><g fill="#7a5a3a"><circle cx="16" cy="16" r="1.8"/><circle cx="23.5" cy="14" r="1.3"/><circle cx="24" cy="22" r="2"/><circle cx="17" cy="25" r="1.5"/><circle cx="21" cy="29" r="1.2"/></g>`)],
  saus: ['Saus', G2('<path d="M17 3h6l1.5 8h-9z" fill="#fff1d2"/><rect x="11.5" y="11" width="17" height="26" rx="5" fill="#d9371f"/><rect x="11.5" y="19" width="17" height="9" fill="#fff1d2"/>')],
  sambal: ['Sambal', G2('<path d="M6 22h28c0 8-6 13-14 13S6 30 6 22z" fill="#7a7f86"/><ellipse cx="20" cy="22" rx="14" ry="4.5" fill="#8f1d12"/><path d="M14 20c4-1 5-9 13-13 1 8-4 14-11 15z" fill="#4f9b3a"/>')],
};
const JENIS_ISI = Object.keys(ISI), TUSUKAN = ['pentol', 'tahu', 'telur'], STOK = 12, N = 6;
const jumlah = (p) => TUSUKAN.reduce((a, k) => a + (p[k] || 0), 0);
const ANEH = [
  ['Pentol dua, tapi yang satu tahu.', { pentol: 1, tahu: 1 }], ['Telur puyuh satu, sambal. Ayamnya mana? Oh, puyuh.', { telur: 1, sambal: 1 }],
  ['Tahu dua, polos. Mantanku yang suka saus.', { tahu: 2 }], ['Pentol satu, saus, sambal. Aku orangnya lengkap.', { pentol: 1, saus: 1, sambal: 1 }],
  ['Pentol dua, saus. Sambalnya buat musuhku saja.', { pentol: 2, saus: 1 }], ['Pentol satu, tahu satu, sambal. Sausnya lagi libur.', { pentol: 1, tahu: 1, sambal: 1 }],
  ['Telur puyuh satu, tahu satu, dan saus. Diet mulai besok.', { telur: 1, tahu: 1, saus: 1 }], ['Pentol satu saja, polos. Dompetku juga polos.', { pentol: 1 }],
];
// obrolan pembeli; daftar ke-2 dan seterusnya terbuka sesudah naik pangkat
const KATA = [
  ['Pentol lima ribu, sausnya sepuluh ribu.', 'Mas, ini pentol atau bakso? Tergantung siapa yang beli.', 'Tusuknya boleh nambah? Buat gaya.', 'Sudah makan sih. Ini buat ngemil sambil makan.', 'Pedas, ya. Pedas sopan saja.', 'Aku beli karena baunya manggil namaku.', 'Bungkus yang rapi, ini buat calon mertua.'],
  ['Langgananku nih. Kemarin kembaliannya permen.', 'Kok tahu aku mau ke sini? Oh, mangkal di sini, ya.'],
  ['Cak, resepnya apa? Rahasia? Berarti daging.', 'Temanku bilang antre di sini bikin awet muda. Sudah kelihatan?'],
  ['Aku naik bus dua kali demi pentol ini.', 'Bosku titip. Bosku yang itu, yang ngumpet.'],
  ['Boleh foto sama gerobaknya? Orangnya minggir dulu.', 'Katanya raja pentol jualan sendiri. Merakyat, ya.'],
];
const PAS = ['Pas! Matur nuwun.', 'Mantap, Cak.', 'Cepat amat. Ini jualan apa sulap?', 'Wah, sesuai gambar.'], SALAH = ['Lho, ini pesanan siapa?', 'Bukan ini, tapi ya sudah, lapar.', 'Kok beda? Untung aku pemaaf.'], PERGI = ['Kelamaan, Cak. Aku pulang masak sendiri.', 'Jam istirahatnya habis duluan.', 'Keburu lulus aku.'];

export function createPentol(d) {
  const { $, esc, THREE, P, G, mesh, canvasTex, sfx, toast, freeAt, onRoad, groundY, cam } = d;
  const bebas = (x, z) => { if (!freeAt(x, z, 0.35)) return false; const p = { x, y: 0, z }; d.collide(p, 0.35); return hypot(p.x - x, p.z - z) < 0.02; }; // bukan bangunan, pagar, atau tiang
  let S = null; // sesi jualan: yang sedang dibungkus dan tombol yang ditekan

  /* ---------- isi bak gerobak ---------- */
  function dagangan() {
    const g = new THREE.Group(), kaca = '#cfe3e6', besi = '#c9ccd0', kayu = '#a8642e';
    g.add(mesh([[G.box(1.06, 0.42, 1.36, 0.03), kayu, 0, 0.9, 0], [G.box(1.12, 0.04, 1.42, 0.015), besi, 0, 1.13, 0], [G.cyl(0.27, 0.25, 0.26, 26), '#b8bcc2', 0.14, 1.27, 0.3], [G.ring(0.27, 0.014), '#e6e8ea', 0.14, 1.4, 0.3, PI / 2], [G.cyl(0.255, 0.255, 0.012, 26), '#7b5b3a', 0.14, 1.375, 0.3],
      ...[[0.02, 0.38], [0.2, 0.42], [0.3, 0.26], [0.1, 0.22], [0.18, 0.31], [-0.02, 0.28]].map(([x, z], i) => [G.ball(0.055, 12), i % 3 === 2 ? '#f0bf4a' : '#a98468', x, 1.4, z]),
      [G.box(0.42, 0.02, 0.5, 0.008), '#e8e4da', 0.12, 1.16, -0.32], ...[0, 1, 2, 3, 4, 5].map((i) => [G.ball(0.045, 10), i < 3 ? '#f5ecd9' : '#f0bf4a', 0.02 + (i % 3) * 0.11, 1.2, -0.42 + (i > 2) * 0.17]),
      ...[['#d9371f', -0.36], ['#8f1d12', -0.18], ['#3a2417', 0.0]].flatMap(([w, z]) => [[G.cyl(0.042, 0.046, 0.19, 14), w, -0.36, 1.245, z], [G.cyl(0.012, 0.03, 0.06, 12), '#fff1d2', -0.36, 1.37, z]]),
      [G.box(0.2, 0.05, 0.26, 0.01), kaca, -0.34, 1.175, 0.32], ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [G.cyl(0.014, 0.014, 0.98, 8), besi, x * 0.5, 1.63, z * 0.64])),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => [G.box(1.3, 0.03, 0.226, 0.008), i % 2 ? '#fff1d2' : '#d9371f', 0, 2.13 - abs(i - 3) * 0.022, (i - 3) * 0.224, (i - 3) * 0.1])]));
    const t = canvasTex(512, 128, (q) => { q.fillStyle = '#d9371f'; q.fillRect(0, 0, 512, 128); q.fillStyle = '#ffd15c'; q.fillRect(0, 0, 512, 8); q.fillRect(0, 120, 512, 8); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff6e4'; q.font = '800 62px "Baloo 2", sans-serif'; q.fillText('PENTOL CAK MBUL', 256, 58, 480); q.fillStyle = '#ffd15c'; q.font = '700 26px "Baloo 2", sans-serif'; q.fillText('Bulatnya jujur', 256, 102); });
    const m = new THREE.MeshLambertMaterial({ map: t });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.33), m); p.position.set(s * 0.645, 0.9, 0); p.rotation.y = s * PI / 2; g.add(p); }
    g.position.set(0, 0, -0.92); g.userData.buang = () => { g.parent?.remove(g); g.traverse((o) => o.geometry?.dispose()); t.dispose(); m.dispose(); }; return g;
  }

  /* ---------- layar jualan ---------- */
  const gambar = (p) => JENIS_ISI.flatMap((k) => Array.from({ length: p[k] || 0 }, () => `<span title="${ISI[k][0]}">${ISI[k][1]}</span>`)).join('');
  const bacaan = (p) => JENIS_ISI.filter((k) => p[k]).map((k) => (TUSUKAN.includes(k) ? `${p[k]} ${ISI[k][0].toLowerCase()}` : ISI[k][0].toLowerCase())).join(', ');
  $('ptBahan').innerHTML = JENIS_ISI.map((k, i) => `<button data-k="${k}">${ISI[k][1]}<b>${ISI[k][0]}</b><small>${i + 1}</small></button>`).join('');
  const lukis = () => { if (!S) return; $('ptStok').textContent = `Stok ${S.stok} tusuk`; $('ptPlastik').innerHTML = gambar(S.isi) || '<em>Bungkusan kosong</em>'; $('ptPlastik').setAttribute('aria-label', `Bungkusan: ${bacaan(S.isi) || 'kosong'}`); $('ptKasih').disabled = !S.boleh || !jumlah(S.isi); $('ptUlang').disabled = !JENIS_ISI.some((k) => S.isi[k]);
    for (const b of $('ptBahan').children) { b.disabled = !S.boleh || (TUSUKAN.includes(b.dataset.k) && S.stok < 1); b.classList.toggle('on', !TUSUKAN.includes(b.dataset.k) && !!S.isi[b.dataset.k]); } };
  const tambah = (k) => { if (!S?.boleh || d.paused()) return; if (TUSUKAN.includes(k)) { if (S.stok < 1 || jumlah(S.isi) > 4) return; S.stok--; S.isi[k] = (S.isi[k] || 0) + 1; } else S.isi[k] = S.isi[k] ? 0 : 1; sfx('whoosh', 0.25); lukis(); };
  const ulang = () => { if (!S?.boleh || d.paused() || !JENIS_ISI.some((k) => S.isi[k])) return; if (jumlah(S.isi)) toast('Sudah kena kuah, tidak bisa balik ke panci.', 1500); S.isi = {}; lukis(); };
  const kasih = () => { if (S?.boleh && !d.paused() && jumlah(S.isi)) S.kasih = true; };
  for (const b of $('ptBahan').children) b.onclick = () => { b.blur(); tambah(b.dataset.k); };
  $('ptUlang').onclick = () => { $('ptUlang').blur(); ulang(); }; $('ptKasih').onclick = () => { $('ptKasih').blur(); kasih(); }; $('ptTutup').onclick = () => d.batal();
  addEventListener('keydown', (e) => { if (!S || d.paused()) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code); if (i < 0 && e.code !== 'Enter' && e.code !== 'Backspace') return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (i >= 0) tambah(JENIS_ISI[i]); else if (e.code === 'Enter') kasih(); else ulang(); }, true);
  const tutup = () => { S = null; $('pentol').classList.add('hidden'); document.body.classList.remove('dagang'); };

  /* ---------- pesanan ---------- */
  function pesanan(t) { // jumlah tusuk semua pembeli paling banyak STOK - 2, jadi boleh salah dua kali
    for (;;) {
      const L = t.aneh ? kocok(ANEH).slice(0, N).map(([kata, p]) => ({ kata, p, aneh: true })) : Array.from({ length: N }, () => { const p = {}; for (let i = 1 + (random() < 0.62) + (random() < 0.15); i > 0; i--) { const k = pick(TUSUKAN); p[k] = (p[k] || 0) + 1; } if (random() < 0.55) p.saus = 1; if (random() < 0.45) p.sambal = 1; return { p }; });
      if (L.reduce((a, q) => a + jumlah(q.p), 0) <= STOK - 2) return L;
    }
  }
  // arah antrean: sisi gerobak yang paling lapang; penjual berdiri di seberangnya
  function lapak(b) {
    const h = b.heading, m = { x: b.pos.x - sin(h) * 0.92, z: b.pos.z - cos(h) * 0.92 }, sisi = (a, r) => [m.x + sin(a) * r, m.z + cos(a) * r]; let best = null;
    for (const s of [-1, 1]) for (const k of [0, 0.5, -0.5, 0.9, -0.9, 1.25, -1.25]) {
      const a = h + s * PI / 2 + k; let n = -abs(k) * 0.6; for (let r = 1.6; r < 6.5; r += 0.35) { const [x, z] = sisi(a, r); n += bebas(x, z) ? (onRoad(x, z, 0.2) ? 0.15 : 0.35) : -1.2; } // rapat, supaya pagar tipis tidak terlewat
      const j = [0, 0.4, -0.4, 0.8, -0.8].flatMap((q) => [1.25, 1.5, 1.8].map((r) => sisi(h - s * PI / 2 + q, r))).find(([x, z]) => bebas(x, z)); if (!j) n -= 4; if (!best || n > best.n) best = { n, a, j: j || sisi(h - s * PI / 2, 1.3), s };
    }
    return { m, a: best.a, jual: best.j, titik: (r) => [m.x + sin(best.a) * r, m.z + cos(best.a) * r] };
  }

  /* ---------- jalannya satu shift ---------- */
  const cerita = (t, pangkat) => async (c) => {
    const g = dagangan(), a = c.a; let b = P.onBike && d.bike().k === 'roda3' ? d.bike() : d.siapkan('roda3', P.pos.x, P.pos.z);
    if (!b) c.gagal('Di sini tidak ada tempat untuk gerobak. Coba dari jalan yang lebih lapang.'); a.usai = () => { g.userData.buang(); tutup(); }; b.group.add(g);
    await d.naik(c, { kendaraan: 'roda3', teks: 'Naik gerobak motor Cak Mbul' }); b = d.bike(); b.group.add(g);
    await c.ke(t.x, t.z, t.nama, { teks: `Bawa gerobak ke ${t.nama}`, r: 6, syarat: () => P.onBike && d.bike() === b && abs(b.speed) < 1.5 });
    if (P.onBike) d.turunKendaraan();
    const L = lapak(b); P.pos.set(L.jual[0], groundY(...L.jual), L.jual[1]); P.heading = atan2(L.m.x - P.pos.x, L.m.z - P.pos.z); cam.yaw = P.heading;
    const semua = pesanan(t), kata = kocok(KATA.slice(0, pangkat + 1).flat()), orang = semua.map((q, i) => { const o = c.orang(d.rupa(), ...L.titik(8 + i * 1.1)); return Object.assign(o, { q, liar: true, i, h: L.a + PI }); }), antre = orang.slice(), pulang = [], nilai = [];
    S = { stok: STOK, isi: {}, boleh: false, kasih: false }; $('pentol').classList.remove('hidden'); document.body.classList.add('dagang');
    const langkah = (o, x, z, v, dt) => { const dx = x - o.x, dz = z - o.z, D = hypot(dx, dz), s = min(D, v * dt); if (D > 0.02) { o.x += dx / D * s; o.z += dz / D * s; } o.kini = D > 0.05 ? v : 0; return D; };
    const taruh = (o, dt, h) => { let q = (h - o.h) % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; o.h += q * min(1, 7 * dt); o.c.group.visible = true; o.c.group.position.set(o.x, groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, o.kini || 0); };
    let depan = null, sabar = 0, jeda = 0.4, ingat = false; const pergi = (o, n) => { nilai.push(n); antre.shift(); pulang.push(Object.assign(o, { t: 0, belok: random() < 0.5 ? 0.9 : -0.9 })); depan = null; S.boleh = false; S.isi = {}; S.kasih = false; jeda = 0.7; lukis(); };
    lukis();
    await c.tunggu((dt) => {
      const jauh = hypot(P.pos.x - L.m.x, P.pos.z - L.m.z);
      if (jauh > 14) c.gagal('Gerobaknya ditinggal. Pembelinya ambil sendiri, bayarnya kapan-kapan.'); if (jauh > 6 && !ingat) { ingat = true; toast('Jangan jauh-jauh dari gerobak.', 2200); } else if (jauh < 4) ingat = false;
      antre.forEach((o, i) => { const D = langkah(o, ...L.titik(1.55 + i * 0.95), i ? 2.4 : 2.8, dt); taruh(o, dt, L.a + PI); if (!i && D < 0.15 && !depan && (jeda -= dt) < 0) { depan = o; sabar = t.sabar; S.boleh = true; const q = o.q; $('ptNama').textContent = `Pembeli ${nilai.length + 1} dari ${N}`; $('ptKata').textContent = `"${q.aneh ? q.kata : kata[nilai.length % kata.length]}"`;
        $('ptPesan').innerHTML = q.aneh ? '<em>Dengarkan pesanannya</em>' : gambar(q.p); $('ptPesan').setAttribute('aria-label', q.aneh ? 'Pesanan ada di kalimatnya' : `Pesanan: ${bacaan(q.p)}`); lukis(); } });
      for (const o of [...pulang]) { o.t += dt; const h = L.a + o.belok, x = o.x + sin(h) * 2, z = o.z + cos(h) * 2; if (freeAt(x, z, 0.3)) langkah(o, x, z, 2.2, dt); else { o.kini = 0; o.t += dt * 2; } taruh(o, dt, h); if (o.t > 9) { pulang.splice(pulang.indexOf(o), 1); c.hilang(o); } }
      $('ptSabar').style.transform = `scaleX(${depan ? max(0, sabar / t.sabar) : 1})`; $('ptSabar').classList.toggle('mepet', !!depan && sabar < t.sabar * 0.3);
      if (depan) {
        sabar -= dt; const o = depan;
        if (S.kasih) { S.kasih = false; const benar = JENIS_ISI.every((k) => (S.isi[k] || 0) === (o.q.p[k] || 0)), sisa = sabar / t.sabar, n = benar ? (sisa > 0.45 ? 5 : sisa > 0.15 ? 4 : 3) : 2; toast(`${bintang(n)} "${pick(benar ? PAS : SALAH)}"${benar ? '' : ` Maunya ${bacaan(o.q.p)}.`}`, benar ? 1500 : 2800); sfx(benar ? 'buy' : 'whoosh', 0.55); d.salam(o.c, benar ? 1 : 2); pergi(o, n); }
        else if (sabar <= 0) { toast(`${bintang(1)} "${pick(PERGI)}"`, 2200); pergi(o, 1); }
        if (!depan && S.stok < 1 && antre.length) { toast('Dagangannya habis, padahal masih ada yang antre.', 2600); while (nilai.length < N) nilai.push(1); }
      }
      return nilai.length >= N;
    });
    const n = max(1, round(nilai.reduce((x, y) => x + y, 0) / N)); tutup(); for (const o of antre) c.lepasOrang(Object.assign(o, { liar: false }));
    if (n < 3) c.gagal(`${bintang(n)} Minimal tiga bintang supaya dibayar Cak Mbul. Boleh langsung coba lagi.`);
    a.akhir = `${bintang(n)} dari ${N} pembeli. ${n === 5 ? 'Cak Mbul terharu.' : n === 4 ? 'Cak Mbul mengangguk.' : 'Cak Mbul pura-pura tidak lihat.'}`;
  };
  return { cerita, get buka() { return !!S; }, get S() { return S; } };
}
