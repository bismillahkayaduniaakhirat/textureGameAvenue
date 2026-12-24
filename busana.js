/* =========================================================
   Dolan Kediri - busana: isi Dolan Mart dan cara memakainya di badan karakter.
   id dan harga harus sama dengan dolan_barang di supabase/dolan.sql.
   ========================================================= */
import { merge, G, propMat } from './bentuk.js?v=1.10.0';

export const SLOT = [['kaos', 'Kaos'], ['topi', 'Topi'], ['kacamata', 'Kacamata'], ['punggung', 'Punggung'], ['tangan', 'Bawaan'], ['efek', 'Efek']];
export const BARANG = [
  { id: 'kaos_dolan', slot: 'kaos', nama: 'Kaos Dolan Kediri', harga: 60, ket: 'Buat pamer: aku wis dolan.' },
  { id: 'kaos_tahu', slot: 'kaos', nama: 'Kaos Tahu Takwa', harga: 70, ket: 'Kuning, lembut, gampang dicintai.' },
  { id: 'kaos_slg', slot: 'kaos', nama: 'Kaos Simpang Lima Gumul', harga: 80, ket: 'Paris punya, Kediri juga punya.' },
  { id: 'kaos_jaranan', slot: 'kaos', nama: 'Kaos Jaranan', harga: 90, ket: 'Jangan dipakai dekat gamelan.' },
  { id: 'jersey_ungu', slot: 'kaos', nama: 'Jersey Ungu Kediri', harga: 120, ket: 'Nomor 10, padahal kiper.' },
  { id: 'batik', slot: 'kaos', nama: 'Batik Kediri', harga: 150, ket: 'Siap kondangan kapan saja.' },
  { id: 'caping', slot: 'topi', nama: 'Caping Pak Tani', harga: 40, ket: 'Adem. Bisa buat kipas juga.' },
  { id: 'bando_tahu', slot: 'topi', nama: 'Bando Tahu Kembar', harga: 65, ket: 'Dua tahu, satu kepala.' },
  { id: 'blangkon', slot: 'topi', nama: 'Blangkon', harga: 75, ket: 'Langsung kelihatan sopan.' },
  { id: 'helm_ojek', slot: 'topi', nama: 'Helm Ojek Dolan', harga: 90, ket: 'Penumpang jadi percaya.' },
  { id: 'barongan', slot: 'topi', nama: 'Topeng Barongan', harga: 180, ket: 'Kucing kampung minggir semua.' },
  { id: 'mahkota', slot: 'topi', nama: 'Mahkota Raja Kediri', harga: 500, ket: 'Titisan Jayabaya, katanya.' },
  { id: 'kc_hitam', slot: 'kacamata', nama: 'Kacamata Hitam', harga: 45, ket: 'Nutupi mata habis begadang.' },
  { id: 'kc_hati', slot: 'kacamata', nama: 'Kacamata Hati', harga: 55, ket: 'Semua jadi kelihatan manis.' },
  { id: 'kc_renang', slot: 'kacamata', nama: 'Kacamata Renang', harga: 60, ket: 'Siap nyebur Brantas. Jangan.' },
  { id: 'ransel', slot: 'punggung', nama: 'Ransel Dolan', harga: 85, ket: 'Isinya cuma oleh-oleh.' },
  { id: 'besek', slot: 'punggung', nama: 'Besek Tahu Raksasa', harga: 130, ket: 'Muat tahu sekampung.' },
  { id: 'sayap', slot: 'punggung', nama: 'Sayap Garuda', harga: 350, ket: 'Tidak bisa terbang, tapi gagah.' },
  { id: 'es_teh', slot: 'tangan', nama: 'Es Teh Jumbo', harga: 30, ket: 'Tiga ribuan, segede ember.' },
  { id: 'balon', slot: 'tangan', nama: 'Balon Merah', harga: 50, ket: 'Pegang yang erat.' },
  { id: 'payung', slot: 'tangan', nama: 'Payung Warna-warni', harga: 70, ket: 'Sedia payung sebelum panas.' },
  { id: 'kuda_lumping', slot: 'tangan', nama: 'Kuda Lumping', harga: 220, ket: 'Tidak perlu bensin.' },
  { id: 'fx_kembang', slot: 'efek', nama: 'Jejak Kembang', harga: 160, ket: 'Harum ke mana-mana.' },
  { id: 'fx_hati', slot: 'efek', nama: 'Jejak Hati', harga: 160, ket: 'Orang lewat jadi senyum.' },
  { id: 'fx_koin', slot: 'efek', nama: 'Hujan Koin', harga: 300, ket: 'Pamer, tapi sopan.' },
];
export const barang = (id) => BARANG.find((b) => b.id === id);
// buang isi "pakai" yang tidak dikenal (data dari pemain lain tidak dipercaya)
export function bersih(p) {
  const o = {};
  for (const [s] of SLOT) { const b = barang(p?.[s]); if (b && b.slot === s) o[s] = b.id; }
  return o;
}

const PI = Math.PI;
export function createBusana(d) {
  const { THREE, canvasTex } = d, mat = propMat(), geo = new Map(), berputar = new Set();

  /* ---------- kaos: gambar 256x160, baris 0-128 badan (tengah depan u=128), 128-160 lengan ---------- */
  const tex = new Map();
  const sablon = (dasar, seni) => { const t = canvasTex(256, 160, (g) => { g.fillStyle = dasar; g.fillRect(0, 0, 256, 160); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; seni(g); }); t.flipY = false; t.needsUpdate = true; return t; };
  const tulis = (g, s, x, y, px, w, st) => { g.font = `800 ${px}px "Baloo 2", sans-serif`; if (st) { g.lineWidth = px * 0.28; g.strokeStyle = st; g.strokeText(s, x, y); } g.fillStyle = w; g.fillText(s, x, y); };
  const pinggir = (g, w) => { g.fillStyle = w; g.fillRect(0, 0, 256, 7); g.fillRect(0, 153, 256, 7); };
  const punggungNo = (g, s, px, w, st) => { tulis(g, s, 0, 52, px, w, st); tulis(g, s, 256, 52, px, w, st); };
  const tahu = (g, x, y, s) => { // potongan tahu dengan muka
    g.fillStyle = '#e0962a'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.7); g.fillStyle = '#ffd25e'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.25);
    g.fillStyle = '#4a2a14'; g.beginPath(); g.arc(x - s * 0.42, y - s * 0.25, s * 0.13, 0, 7); g.arc(x + s * 0.42, y - s * 0.25, s * 0.13, 0, 7); g.fill();
    g.strokeStyle = '#4a2a14'; g.lineWidth = s * 0.11; g.beginPath(); g.arc(x, y - s * 0.16, s * 0.24, 0.2, PI - 0.2); g.stroke();
    g.fillStyle = '#ff9d7a'; g.beginPath(); g.arc(x - s * 0.68, y, s * 0.13, 0, 7); g.arc(x + s * 0.68, y, s * 0.13, 0, 7); g.fill();
  };
  const KAOS = {
    kaos_dolan: () => sablon('#e2583e', (g) => { pinggir(g, '#fff1d2'); tulis(g, 'DOLAN', 128, 38, 21, '#fff6e4', '#7c2415'); tulis(g, 'KEDIRI', 128, 58, 18, '#ffd15c', '#7c2415'); punggungNo(g, 'AYO!', 24, '#fff6e4'); }),
    kaos_tahu: () => sablon('#ffd86b', (g) => { pinggir(g, '#e0962a'); tahu(g, 128, 44, 16); tulis(g, 'TAHU TAKWA', 128, 72, 11, '#8a4a12'); punggungNo(g, 'TAHU?', 20, '#8a4a12'); }),
    kaos_slg: () => sablon('#24406b', (g) => { pinggir(g, '#f3c65a'); // monumen Simpang Lima Gumul
      g.fillStyle = '#f7ead0'; g.fillRect(104, 26, 48, 40); g.fillStyle = '#e2c892'; g.fillRect(102, 24, 52, 5); g.fillRect(104, 38, 48, 3); g.fillStyle = '#24406b';
      g.fillRect(119, 50, 18, 16); g.beginPath(); g.arc(128, 50, 9, PI, 0); g.fill(); tulis(g, 'GUMUL', 128, 78, 15, '#f3c65a'); punggungNo(g, 'KDR', 24, '#f3c65a'); }),
    kaos_jaranan: () => sablon('#2a2027', (g) => { pinggir(g, '#d63b2c'); // muka barongan
      g.fillStyle = '#d63b2c'; g.beginPath(); g.arc(128, 46, 20, 0, 7); g.fill(); g.fillStyle = '#f3b93c'; g.beginPath(); g.moveTo(106, 34); g.lineTo(112, 18); g.lineTo(120, 27); g.lineTo(128, 13); g.lineTo(136, 27); g.lineTo(144, 18); g.lineTo(150, 34); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(120, 42, 5.5, 0, 7); g.arc(136, 42, 5.5, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(120, 42, 2.4, 0, 7); g.arc(136, 42, 2.4, 0, 7); g.fill();
      g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(116 + i * 4.2, 53, 3.2, 6); tulis(g, 'JARANAN', 128, 78, 12, '#f3b93c'); }),
    jersey_ungu: () => sablon('#5a2f92', (g) => { g.fillStyle = '#7548b4'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 128); pinggir(g, '#ffffff'); tulis(g, 'KEDIRI', 128, 40, 17, '#fff'); tulis(g, '10', 128, 66, 24, '#fff', '#37185f'); punggungNo(g, '10', 44, '#fff', '#37185f'); }),
    batik: () => sablon('#6b3a1e', (g) => { // kawung: empat kelopak berulang
      for (let y = 8; y < 160; y += 18) for (let x = 8; x < 256; x += 18) for (let k = 0; k < 4; k++) {
        g.save(); g.translate(x, y); g.rotate(k * PI / 2 + PI / 4); g.fillStyle = '#e8c078'; g.beginPath(); g.ellipse(5.4, 0, 4.6, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#3c1d0e'; g.fillRect(4, -0.6, 3, 1.2); g.restore(); }
      g.fillStyle = '#3c1d0e'; g.fillRect(125, 0, 6, 128); g.fillStyle = '#e8c078'; for (let y = 16; y < 120; y += 20) { g.beginPath(); g.arc(128, y, 2, 0, 7); g.fill(); } pinggir(g, '#3c1d0e'); }),
  };
  const polos = sablon('#fff6e4', (g) => { pinggir(g, '#e2583e'); });
  const kaos = (id) => { if (!KAOS[id]) return polos; if (!tex.has(id)) tex.set(id, KAOS[id]()); return tex.get(id); };

  /* ---------- barang 3D: satu mesh per barang ---------- */
  // tempat pasang: k = kepala, t = badan, p = pinggul, L/R = tangan, g = seluruh badan
  const kuda = () => { const c = '#8a4b24', m = '#2a1a14', r = '#d63b2c', y = '#f3b93c'; return [
    [G.caps(0.13, 0.62), c, 0, 0, 0.05, PI / 2, 0, 0, 0.5, 1, 1.25], [G.caps(0.085, 0.34), c, 0, 0.27, 0.5, -0.5, 0, 0, 0.55, 1, 1.2], [G.caps(0.07, 0.16), c, 0, 0.46, 0.68, 1.15, 0, 0, 0.6, 1, 1.1],
    [G.box(0.05, 0.42, 0.1, 0.02), m, 0, 0.33, 0.4, -0.5], [G.cyl(0.0, 0.03, 0.1, 6), m, 0.03, 0.6, 0.58], [G.cyl(0.0, 0.03, 0.1, 6), m, -0.03, 0.6, 0.58],
    [G.caps(0.05, 0.4), m, 0, -0.05, -0.52, 0.45], [G.box(0.17, 0.05, 0.42, 0.02), r, 0, 0.15, 0.02], [G.box(0.18, 0.02, 0.44, 0.01), y, 0, 0.12, 0.02],
    [G.ring(0.09, 0.018), y, 0, 0.42, 0.62, 0.3], [G.ball(0.02, 8), '#111', 0.05, 0.5, 0.68], [G.ball(0.02, 8), '#111', -0.05, 0.5, 0.68]]; };
  const sayap = (s) => [0, 1, 2, 3, 4].flatMap((i) => { const a = 0.25 + i * 0.36, L = 0.62 - i * 0.07; return [[G.box(0.11, L, 0.03, 0.015), i % 2 ? '#f3b93c' : '#e08a26', s * (0.1 + Math.sin(a) * L * 0.5), 0.12 + Math.cos(a) * L * 0.5, -0.03 * i, 0, 0, -s * a]]; });
  const hati = (r, w) => [[G.ball(r, 12), w, -r * 0.55, r * 0.35, 0], [G.ball(r, 12), w, r * 0.55, r * 0.35, 0], [G.cyl(r * 1.28, 0.002, r * 1.7, 14), w, 0, -r * 0.72, 0, 0, 0, 0, 1, 1, 0.72]];
  const payung = () => { const w = ['#e2583e', '#f6c453', '#2f9d8f', '#fff1d2', '#5a7fd0', '#f08a4b', '#8a5bc4', '#7bb661'], o = [];
    for (let i = 0; i < 8; i++) o.push([new THREE.ConeGeometry(0.62, 0.28, 3, 1, false, i * PI / 4, PI / 4), w[i], 0, 1.02, 0]);
    o.push([G.cyl(0.014, 0.014, 1.05, 8), '#6b4a30', 0, 0.55, 0], [G.ball(0.03, 8), '#6b4a30', 0, 1.18, 0]); return o; };
  const BENDA = {
    caping: ['k', 0, 0.2, 0, () => [[G.cyl(0.02, 0.4, 0.2, 24), '#dcb46a', 0, 0.09, 0], [G.cyl(0.41, 0.41, 0.015, 24), '#b98a45', 0, -0.01, 0], [G.ring(0.23, 0.008), '#b98a45', 0, 0.09, 0, PI / 2]]],
    bando_tahu: ['k', 0, 0.13, 0, () => [[G.ring(0.185, 0.014), '#e2583e', 0, 0, 0], ...[-1, 1].flatMap((s) => [[G.box(0.13, 0.12, 0.11, 0.02), '#ffcf5a', s * 0.12, 0.24, 0, 0, 0, -s * 0.25], [G.box(0.134, 0.035, 0.114, 0.015), '#d98a24', s * 0.108, 0.19, 0, 0, 0, -s * 0.25],
      [G.ball(0.012, 8), '#3a2010', s * 0.12 - 0.028, 0.255, 0.058], [G.ball(0.012, 8), '#3a2010', s * 0.12 + 0.028, 0.255, 0.058]])]],
    blangkon: ['k', 0, 0.15, -0.01, () => [[G.ball(0.195, 18), '#5a3118', 0, 0.02, 0, 0, 0, 0, 1, 0.72, 1.05], [G.ring(0.185, 0.026), '#3a1d0e', 0, 0.015, 0, PI / 2], [G.ball(0.05, 10), '#3a1d0e', 0, 0.02, -0.205], [G.box(0.05, 0.05, 0.02, 0.008), '#e8c078', 0, 0.07, 0.165, -0.3, 0, PI / 4]]],
    helm_ojek: ['k', 0, 0.13, 0, () => [[G.ball(0.215, 18), '#2f9d8f', 0, 0.03, -0.01, 0, 0, 0, 1, 0.95, 1.05], [G.box(0.32, 0.04, 0.12, 0.02), '#1d6d63', 0, 0.075, 0.2, 0.15], [G.box(0.07, 0.2, 0.02, 0.01), '#fff1d2', 0, 0.2, 0.03, -PI / 2 + 0.05], [G.ball(0.03, 8), '#f6c453', 0.2, 0.02, 0.03], [G.ball(0.03, 8), '#f6c453', -0.2, 0.02, 0.03]]],
    barongan: ['k', 0, 0.12, 0.02, () => [[G.box(0.4, 0.3, 0.3, 0.09), '#c8281e', 0, 0.08, 0.05], [G.box(0.34, 0.1, 0.18, 0.04), '#c8281e', 0, -0.1, 0.12], [G.box(0.3, 0.05, 0.03, 0.01), '#fff', 0, -0.045, 0.205],
      ...[-1, 1].flatMap((s) => [[G.ball(0.07, 12), '#fff', s * 0.1, 0.12, 0.18], [G.ball(0.034, 10), '#111', s * 0.1, 0.12, 0.24], [G.box(0.14, 0.035, 0.04, 0.015), '#f3b93c', s * 0.1, 0.205, 0.2, 0, 0, s * 0.3], [G.cyl(0.004, 0.022, 0.1, 8), '#fff', s * 0.13, 0.0, 0.215]]),
      ...[-0.16, -0.08, 0, 0.08, 0.16].map((x, i) => [G.cyl(0.0, 0.045, 0.2 + (2 - Math.abs(i - 2)) * 0.05, 6), i % 2 ? '#d98a24' : '#f3b93c', x, 0.32, 0.08]), [G.ball(0.2, 12), '#241612', 0, 0.12, -0.14, 0, 0, 0, 1.2, 1.2, 0.8]]],
    mahkota: ['k', 0, 0.2, 0, () => [[G.cyl(0.19, 0.18, 0.09, 20), '#f0b429', 0, 0.02, 0], [G.cyl(0.03, 0.15, 0.17, 16), '#f6c453', 0, 0.14, 0], [G.cyl(0.0, 0.035, 0.12, 10), '#f0b429', 0, 0.28, 0], [G.ball(0.028, 10), '#d63b2c', 0, 0.03, 0.185],
      ...[-1, 1].flatMap((s) => [[G.ball(0.02, 8), '#2f9d8f', s * 0.09, 0.03, 0.165], [G.box(0.03, 0.17, 0.1, 0.015), '#f0b429', s * 0.2, 0.08, -0.02, 0, 0, -s * 0.35]]), ...[0, 1, 2, 3, 4, 5].map((i) => [G.cyl(0.0, 0.03, 0.09, 6), '#f6c453', Math.cos(i * PI / 3) * 0.165, 0.1, Math.sin(i * PI / 3) * 0.165])]],
    kc_hitam: ['k', 0, 0.122, 0.16, () => [...[-1, 1].flatMap((s) => [[G.box(0.115, 0.075, 0.025, 0.02), '#15161a', s * 0.068, 0, 0], [G.box(0.03, 0.012, 0.006, 0.004), '#8f98a8', s * 0.068 - 0.02, 0.018, 0.014, 0, 0, 0.4], [G.box(0.012, 0.014, 0.16, 0.005), '#15161a', s * 0.135, 0.01, -0.08]]), [G.box(0.04, 0.014, 0.02, 0.006), '#15161a', 0, 0.012, 0]]],
    kc_hati: ['k', 0, 0.122, 0.165, () => [...[-1, 1].flatMap((s) => [...hati(0.034, '#ef4f7b').map((p) => { p[2] += s * 0.07; p[7] = 0; p[8] = 1; p[9] = 1; p[10] = 0.4; return p; }), [G.box(0.012, 0.014, 0.16, 0.005), '#ffd1dd', s * 0.135, 0.012, -0.08]]), [G.box(0.04, 0.012, 0.016, 0.005), '#ffd1dd', 0, 0.012, 0]]],
    kc_renang: ['k', 0, 0.122, 0.155, () => [...[-1, 1].flatMap((s) => [[G.cyl(0.055, 0.06, 0.04, 16), '#f08a4b', s * 0.068, 0, 0, PI / 2], [G.cyl(0.043, 0.043, 0.012, 16), '#7fd6ea', s * 0.068, 0, 0.022, PI / 2]]), [G.box(0.04, 0.014, 0.02, 0.006), '#f08a4b', 0, 0, 0.005], [G.ring(0.178, 0.012), '#2a2a30', 0, 0, -0.145, PI / 2]]],
    ransel: ['t', 0, 0.3, -0.24, () => [[G.box(0.34, 0.42, 0.18, 0.07), '#2f7f75', 0, 0, 0], [G.box(0.26, 0.17, 0.07, 0.03), '#f08a4b', 0, -0.08, -0.11], [G.box(0.35, 0.1, 0.19, 0.04), '#255f58', 0, 0.17, 0], [G.ring(0.04, 0.01), '#fff1d2', 0, 0.24, 0], [G.cyl(0.075, 0.075, 0.42, 14), '#e6c99a', 0, 0.29, -0.01, 0, 0, PI / 2], [G.ball(0.028, 8), '#f6c453', 0.1, -0.08, -0.15]]],
    besek: ['t', 0, 0.36, -0.3, () => [[G.box(0.5, 0.36, 0.32, 0.03), '#dcb46a', 0, -0.02, 0], [G.box(0.53, 0.1, 0.35, 0.03), '#c49546', 0, 0.17, 0], [G.box(0.06, 0.38, 0.34, 0.01), '#e2583e', 0, 0, 0], ...[-0.14, 0, 0.14].map((x, i) => [G.box(0.12, 0.11, 0.12, 0.02), i % 2 ? '#ffd86b' : '#f3b93c', x, 0.27, 0, 0, 0.3 * i, 0]), ...[-1, 1].map((s) => [G.box(0.05, 0.46, 0.03, 0.01), '#8a5a2a', s * 0.15, 0, 0.17])]],
    sayap: ['t', 0, 0.3, -0.2, () => [...sayap(1), ...sayap(-1), [G.ball(0.07, 10), '#d63b2c', 0, 0.14, 0]]],
    es_teh: ['L', 0, -0.36, 0.06, () => [[G.cyl(0.085, 0.06, 0.24, 16), '#c9782e', 0, 0, 0], [G.cyl(0.09, 0.09, 0.02, 16), '#fff1d2', 0, 0.125, 0], [G.cyl(0.008, 0.008, 0.2, 6), '#e2583e', 0.03, 0.2, 0, 0, 0, -0.2], [G.box(0.05, 0.05, 0.05, 0.01), '#ffe9bf', 0.02, 0.09, 0.045, 0.4, 0.3, 0], [G.box(0.12, 0.08, 0.004, 0.002), '#fff1d2', 0, 0, 0.074]]],
    balon: ['g', 0.42, 1.0, 0.05, () => [[G.ball(0.24, 18), '#e2392e', 0.05, 1.28, 0, 0, 0, 0, 1, 1.15, 1], [G.cyl(0.0, 0.035, 0.05, 8), '#b8281f', 0.05, 0.99, 0], [G.cyl(0.004, 0.004, 1.0, 5), '#fff1d2', 0.025, 0.5, 0, 0, 0, -0.05], [G.ball(0.035, 8), '#ffc4bd', -0.05, 1.4, 0.17]]],
    payung: ['g', 0.34, 0.95, 0.12, payung],
    kuda_lumping: ['p', 0, 0.0, 0.05, kuda],
    fx_kembang: ['fx', 0, 0, 0, () => [...[0, 1, 2, 3, 4].map((i) => [G.ball(0.045, 8), i % 2 ? '#ff9ebc' : '#ffb9cf', Math.cos(i * 1.2566) * 0.055, Math.sin(i * 1.2566) * 0.055, 0, 0, 0, 0, 1, 1, 0.5]), [G.ball(0.032, 8), '#f6c453', 0, 0, 0.02]]],
    fx_hati: ['fx', 0, 0, 0, () => hati(0.06, '#ef4f7b')],
    fx_koin: ['fx', 0, 0, 0, () => [[G.cyl(0.08, 0.08, 0.022, 16), '#f6c453', 0, 0, 0, PI / 2], [G.cyl(0.055, 0.055, 0.028, 16), '#e0982a', 0, 0, 0, PI / 2]]],
  };
  const bentuk = (id) => { if (!geo.has(id)) geo.set(id, merge(BENDA[id][4]())); return geo.get(id); };
  const mesh = (id) => new THREE.Mesh(bentuk(id), mat);

  /* ---------- pasang ke badan ---------- */
  const indukDari = ({ parts: p, group }, di) => ({ k: p.head, t: p.torso, p: p.pelvis, L: p.elbowL, R: p.elbowR }[di] || group);
  const kembangan = (id) => { const o = new THREE.Group(); for (let i = 0; i < 7; i++) { const m = mesh(id), a = i / 7 * PI * 2; m.position.set(Math.cos(a) * 0.6, 0.35 + (i % 4) * 0.42, Math.sin(a) * 0.6); m.rotation.y = -a + PI / 2; o.add(m); } return o; };
  function pakaikan(c, pakai) {
    const p = c.parts, sm = p.shirt?.material; if (!sm) return;
    const e = bersih(pakai);
    sm.map = kaos(e.kaos); sm.needsUpdate = true;
    for (const a of p.acc || []) { a.parent?.remove(a); berputar.delete(a); }
    p.acc = [];
    for (const s of ['topi', 'kacamata', 'punggung', 'tangan', 'efek']) {
      const id = e[s]; if (!id) continue;
      const [di, x, y, z] = BENDA[id]; let o;
      if (di === 'fx') { o = kembangan(id); berputar.add(o); }
      else o = mesh(id);
      const induk = indukDari(c, di);
      o.position.set(x, y, z); induk.add(o); p.acc.push(o);
    }
  }
  // satu barang ditempel ke warga (tanpa mengganti kaosnya)
  function tempel(c, id) {
    const [di, x, y, z] = BENDA[id]; let o;
    if (di === 'fx') { o = kembangan(id); berputar.add(o); } else o = mesh(id);
    o.position.set(x, y, z); (indukDari(c, di)).add(o); (c.parts.acc ||= []).push(o);
  }
  function update(dt, t) { for (const o of berputar) { o.rotation.y += dt * 1.5; o.children.forEach((m, i) => { m.position.y = 0.35 + (i % 4) * 0.42 + Math.sin(t * 2 + i) * 0.08; }); } }
  function lepas(c) { for (const a of c.parts.acc || []) berputar.delete(a); }
  return { pakaikan, tempel, update, mesh, lepas, KAOS };
}
