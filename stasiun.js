/* =========================================================
   Dolan Kediri - Stasiun Kediri (dibuka 1882) di Jalan Stasiun:
   balai masuk beratap pelana dengan tulisan KEDIRI, sayap panjang di kiri dan kanan, emplasemen beratap baja,
   peron sisi dan peron pulau, serta monumen lokomotif uap C1140 di pelataran depan.
   Denah bangunan, jalan, dan rel dari OpenStreetMap; foto hanya acuan bentuk, semua model dan gambar dibuat di sini.
   Bingkai lokal sama dengan landmark.js: +z = depan (barat), +x = kanan pemandang (selatan). Rel ada di z negatif.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, hypot, atan2 } = Math;

// bingkai gedung: titik tengah muka balai; bingkai monumen: tengah alas lokomotif. n = arah depan
const PUSAT = [322, -355.8], ALAS = [304.5, -349], FX = -1, FZ = 0.0482, HH = atan2(FX, FZ), SS = sin(HH), CC = cos(HH);
const dunia = ([ox, oz], l) => { const p = []; for (let i = 0; i < l.length; i += 2) p.push(ox + l[i] * CC + l[i + 1] * SS, oz - l[i] * SS + l[i + 1] * CC); return p; };
export const MUKA_STASIUN = (x, z) => [...dunia(PUSAT, [x, z]), HH]; // titik di depan balai: x ke kanan pemandang, z menjauh dari pintu; lalu arah menjauh
// letak melintang (z lokal): rel 1 di -22,2 dan rel 2 di -29,5; badan kereta 1,45 m ke tiap sisi
const REL1 = -22.2, REL2 = -29.5, TEPI = REL1 + 1.68, PULAU = [REL2 + 1.68, REL1 - 1.68], TENGAH = (PULAU[0] + PULAU[1]) / 2;
const Y1 = 0.3, Y2 = 0.96; // tinggi lantai balai dan tinggi peron
export const AREA_STASIUN = [
  { id: 'stasiun', nama: 'STASIUN KEDIRI', jauh: 260, p: dunia(PUSAT, [-34.9, 1.7, 42, 1.7, 43.5, 0.2, 56, 0.2, 56, -9, -34.9, -9]) },
  { id: 'stasiunperon', nama: 'STASIUN KEDIRI', jauh: 260, p: dunia(PUSAT, [-34.9, -9, 56, -9, 56, -14.9, 58, -14.9, 58, PULAU[0], -50.5, PULAU[0], -50.5, -16.9, -36.6, -16.9, -34.9, -14.9]) }, // dipisah supaya tiap bagian dibangun di frame sendiri
  { id: 'stasiunmonumen', nama: 'MONUMEN LOKOMOTIF C1140', jauh: 200, p: [300.4, -357, 308.6, -357, 308.8, -346, 300.6, -346] },
];

export function createStasiun(H) {
  const { bingkai, padat, lantai, kotak, isi, papan, tulis, pohon, bahan, uv, canvasTex, lam, acak, MALAM } = H;
  const S = { potong: () => false, buat: {} };
  const F0 = bingkai(...PUSAT, FX, FZ), M0 = bingkai(...ALAS, FX, FZ);
  const PINTU = [-3.5, 0, 3.5], LP = 1.1, YP = 2.9; // tengah pintu lengkung, setengah lebarnya, tinggi kaki lengkung
  const LB = 7.45, U = -34.7, SL = 55.9, BL = -9; // setengah lebar balai, ujung utara, ujung selatan, dinding emplasemen
  const bak = (x0, x1, z0, z1, h) => padat(F0, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, h);

  /* ---------- benda padat dan lantai ---------- */
  for (const z of [-0.6, -8.7]) for (const [a, b] of [[-LB, -4.6], [-2.4, -1.1], [1.1, 2.4], [4.6, LB]]) bak(a, b, z - 0.6, z + 0.6, 5);
  for (const s of [-1, 1]) padat(F0, s * (LB - 0.3), -4.6, 1.2, 8, 5);
  bak(U, -LB, BL, -2.6, 5); bak(LB, 45.3, BL, -2.6, 5); bak(45.3, SL, BL, 0.1, 5);
  const datarL = (x0, x1, z0, z1, y) => lantai.push({ F: F0, x0, x1, z0, z1, r: 64, y: typeof y === 'number' ? () => y : y });
  datarL(-LB, LB, 0, 1, 0.15); datarL(LB, 30, -2.6, -0.4, 0.15); datarL(-LB, LB, -9.4, 0, Y1); datarL(U, SL, -13.5, BL, Y1);
  datarL(U, 48, -13.8, -13.5, 0.52); datarL(U, 48, -14.1, -13.8, 0.74); datarL(-36.4, 48, TEPI, -14.1, Y2); datarL(-46, -36.4, TEPI, -17, Y2);
  datarL(-50, -46, TEPI, -17, (a) => Y2 * (a + 50) / 4); datarL(48, 54, TEPI, -14.1, (a) => 0.13 + (Y2 - 0.13) * (54 - a) / 6);
  datarL(-45, 48, ...PULAU, Y2); datarL(-50, -45, ...PULAU, (a) => Y2 * (a + 50) / 5); datarL(48, 54, ...PULAU, (a) => 0.13 + (Y2 - 0.13) * (54 - a) / 6);
  datarL(54, 57.5, PULAU[0], TEPI, 0.13);
  const TIANG = []; for (let x = -30; x <= 30; x += 6) TIANG.push(x);
  for (const x of TIANG) padat(F0, x, TENGAH, 0.5, 0.5, 0);
  const KURSI = [-28, -23.5, -19, 13, 18, 23, 28]; for (const x of KURSI) padat(F0, x, -9.8, 3, 0.8, 0.9); // sisi z -10,7 di sekitar x = -11 dibiarkan kosong untuk misi
  for (const s of [-1, 1]) padat(F0, s * 12, -14.2, 9, 0.3, 1.2);
  padat(F0, 36, -0.4, 13, 1.7, 1.1); padat(F0, 17.5, -2.2, 7, 0.6, 0.9);
  padat(M0, 0, 0, 4, 7.8, 4.2);
  const POT = [[301.2, -356.2], [307.8, -356.3], [301.3, -352]]; for (const [x, z] of POT) { const [a, b] = M0.dari(x, z); padat(M0, a, b, 1.2, 1.2, 1); }

  /* ---------- pembantu gambar ---------- */
  let F = F0, Q = {}, TAMBAH = null;
  const K = (m, c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, m, c, x, y, z, w, h, d, ry, rx, rz), P = (c, ...b) => K('polos', c, ...b);
  const I = (m, geo, c, ...b) => isi(Q, m, geo, c, ...b);
  const kotakan = (m, c, x0, x1, y0, y1, z0, z1) => K(m, c, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0); // balok dari batas-batasnya
  // bahan sendiri: seng gelombang (alurnya melintang x atau z) dan benda yang menyala setelah gelap
  const bahanku = () => {
    if (TAMBAH) return TAMBAH;
    const seng = (tegak) => { const t = canvasTex(64, 64, (c) => { for (let i = 0; i < 64; i++) { const v = 214 + sin(i / 64 * PI * 8) * 38 | 0; c.fillStyle = `rgb(${v},${v},${v})`; tegak ? c.fillRect(i, 0, 1, 64) : c.fillRect(0, i, 64, 1); } c.fillStyle = 'rgba(90,70,60,.16)'; for (let i = 0; i < 26; i++) c.fillRect(acak(i) * 64, acak(i + 9) * 64, 3, 9); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return lam({ vertexColors: true, side: THREE.DoubleSide, map: t }); };
    const terang = lam({ vertexColors: true, emissive: '#ffe2ae', emissiveIntensity: 0 }); MALAM.push(terang);
    return TAMBAH = { seng: [seng(true), 1.1], sengx: [seng(false), 1.1], terang: [terang, 1] };
  };
  const selesai = (root) => { const B = { ...bahan(), ...bahanku() }, g = new THREE.Group(); g.position.set(F.x, 0, F.z); g.rotation.y = F.h; for (const m in Q) { const [mat, u] = B[m], ge = merge(Q[m]), me = new THREE.Mesh(u === 1 ? ge : uv(ge, u), mat); if (m === 'ubin') me.userData.noShadow = true; g.add(me); } Q = {}; root.add(g); return g; };
  const bidang = (titik) => { // bidang datar dari titik berurutan (kipas segitiga)
    const v = []; for (let i = 1; i < titik.length - 1; i++) v.push(...titik[0], ...titik[i], ...titik[i + 1]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  };
  const tekuk = (bentuk, tebal) => new THREE.ExtrudeGeometry(bentuk, { depth: tebal, bevelEnabled: false, curveSegments: 9 });
  const bentuk = (l) => new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y)));
  const lubang = (x, r = LP, y = YP) => { const p = new THREE.Path(); p.moveTo(x - r, 0); p.lineTo(x - r, y); p.absarc(x, y, r, PI, 0, true); p.lineTo(x + r, 0); p.closePath(); return p; };
  const batang = (c, a, b, t) => { const d = b.map((v, i) => v - a[i]), L = hypot(...d); const q = G.flat(t, t, L); q.rotateX(-Math.asin(d[1] / L)); q.rotateY(atan2(d[0], d[2])); I('polos', q, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }; // batang lurus antara dua titik
  const lisplang = (c, x0, x1, y, z, h = 0.24) => { const n = Math.round((x1 - x0) / 0.24), w = (x1 - x0) / n; for (let i = 0; i < n; i++) P(c, x0 + (i + 0.5) * w, y - (i % 2 ? h : h * 0.62), z, w, i % 2 ? h : h * 0.62, 0.04); }; // papan bergerigi

  const putih = '#fdfaf2', hijau = '#62a98a', kayu = '#7c452c', kayuTua = '#5e3324', atapTua = '#8a5a48', sengAbu = '#aeb3b2', besi = '#5f7078', gelap = '#2d3337', beton = '#c4c1b8';

  // pintu lengkung: bingkai, kipas besi, dan (bila buka) dua daun yang dilipat ke dalam. s = arah muka, zd = muka dinding
  function pintu(x, y0, zd, s, buka, hias = hijau) {
    const r = LP, t = 0.07, bk = new THREE.Shape(); bk.absarc(0, 0, r + 0.3, 0, PI, false); bk.absarc(0, 0, r, PI, 0, true); bk.closePath();
    I('polos', tekuk(bk, t), hias, x, YP, s > 0 ? zd : zd - t);
    I('polos', new THREE.CircleGeometry(r, 14, 0, PI), gelap, x, YP, zd - s * 0.24, 0, s > 0 ? 0 : PI);
    for (let i = 1; i < 8; i++) { const a = i / 8 * PI; P('#8d9793', x + cos(a) * r * 0.62, YP + sin(a) * r * 0.62 - 0.36, zd - s * 0.2, 0.035, 0.72, 0.04, 0, 0, a - PI / 2); }
    const kipas = new THREE.Shape(); kipas.absarc(0, 0, 0.3, 0, PI, false); I('polos', tekuk(kipas, 0.05), '#8d9793', x, YP, zd - s * 0.2 - 0.025);
    P(kayu, x, YP - 0.1, zd - s * 0.2, r * 2, 0.12, 0.14);
    const L = r - 0.03, T = YP - 0.12 - y0;
    for (const e of [-1, 1]) {
      const daun = (c, u, y, w, h, tb) => (buka ? P(c, x + e * (r - 0.05), y, zd - s * (0.42 + u), tb, h, w) : P(c, x + e * (r - u), y, zd - s * 0.24, w, h, tb));
      daun(kayu, L / 2, y0 + 0.02, L - 0.02, T, 0.06); daun('#cdd6d2', L / 2, y0 + 1.1, L - 0.34, T - 1.32, 0.08); daun(kayuTua, L / 2, y0 + 0.2, L - 0.34, 0.66, 0.08);
      for (let i = 1; i < 4; i++) daun(kayuTua, 0.17 + i * (L - 0.34) / 4, y0 + 1.1, 0.03, T - 1.32, 0.1); for (let i = 1; i < 5; i++) daun(kayuTua, L / 2, y0 + 1.1 + i * (T - 1.32) / 5, L - 0.34, 0.03, 0.1);
    }
  }
  function jendela(x, z, s, y = 0.95, w = 1.15, h = 2.05) { // jendela krepyak tinggi
    P(putih, x, y - 0.12, z + s * 0.06, w + 0.4, 0.12, 0.16); P(kayuTua, x, y, z + s * 0.03, w + 0.16, h + 0.08, 0.06); for (const e of [-1, 1]) { P(kayu, x + e * w / 4, y + 0.04, z + s * 0.07, w / 2 - 0.04, h - 0.04, 0.05); for (let i = 0; i < 9; i++) P(kayuTua, x + e * w / 4, y + 0.16 + i * (h - 0.3) / 9, z + s * 0.1, w / 2 - 0.16, 0.05, 0.03); }
    P(putih, x, y + h + 0.1, z + s * 0.08, w + 0.44, 0.14, 0.2);
  }

  /* ---------- balai masuk ---------- */
  function balai(root) {
    F = F0; const t = 5, puncak = 7.15, miring = (x) => t + (puncak - t) * (1 - abs(x) / LB);
    const muka = bentuk([[-LB, 0], [LB, 0], [LB, t], [0, puncak], [-LB, t]]), depan = bentuk([[-5.85, 0], [5.85, 0], [5.85, miring(5.85) - 0.45], [3.4, miring(3.4) - 0.45], [-3.4, miring(3.4) - 0.45], [-5.85, miring(5.85) - 0.45]]);
    const belakang = bentuk([[-LB, 0], [LB, 0], [LB, 5.45], [-LB, 5.45]]); for (const x of PINTU) for (const b of [muka, depan, belakang]) b.holes.push(lubang(x));
    I('polos', tekuk(muka, 0.35), putih, 0, 0, -0.5); I('polos', tekuk(depan, 0.15), '#fffdf6', 0, 0, -0.15); I('polos', tekuk(belakang, 0.4), putih, 0, 0, BL);
    for (const s of [-1, 1]) { kotakan('polos', putih, s > 0 ? LB - 0.4 : -LB, s > 0 ? LB : -LB + 0.4, 0, t, BL + 0.4, -0.5); P('#fffdf6', s * 6.65, 0, -0.12, 1.3, 4.7, 0.12); P(putih, s * 6.65, 4.62, -0.06, 1.5, 0.16, 0.26); P(putih, s * 6.65, YP - 0.08, -0.05, 1.42, 0.16, 0.16); }
    for (const [a, b] of [[-5.85, -4.6], [-2.4, -1.1], [1.1, 2.4], [4.6, 5.85]]) for (const [z, s] of [[0, 1], [BL, -1]]) { P(hijau, (a + b) / 2, YP - 0.1, z + s * 0.05, b - a, 0.17, 0.1); P('#a7a49b', (a + b) / 2, 0, z + s * 0.03, b - a, 0.5, 0.06); }
    for (const x of PINTU) { pintu(x, Y1, 0, 1, true); pintu(x, Y1, BL, -1, true); }
    kotakan('ubin', '#d9d3c4', -LB, LB, 0, Y1, BL, -0.02); kotakan('ubin', '#a9a59b', -LB, LB, 0, 0.15, -0.02, 1); kotakan('polos', '#e9e6dc', -LB + 0.4, LB - 0.4, 4.85, 4.95, BL + 0.4, -0.5);
    // pelana kayu cokelat di puncak muka, papan tegaknya bergerigi
    const y0 = miring(4.1) - 0.05; for (let i = 0; i < 34; i++) { const x = -4 + (i + 0.5) * 8 / 34, h = miring(x) - y0; P(i % 2 ? '#8c4a30' : '#7c3f29', x, y0 - (i % 2 ? 0.16 : 0.08), 0.42, 0.236, max(0.1, h + (i % 2 ? 0.16 : 0.08)), 0.05); } P(kayuTua, 0, y0 - 0.02, 0.46, 8.4, 0.13, 0.1);
    for (const s of [-1, 1]) batang(kayuTua, [s * 8.15, miring(8.15) - 0.06, 0.52], [0, puncak - 0.04, 0.52], 0.24);
    // atap: dua bidang miring yang bertemu atap emplasemen di belakang (lembah atap)
    const g = (puncak - t) / LB, yA = 5.52, m = (5.52 - 5.0) , xL = (puncak + 0.12 - yA) / g, k = 0.272, zP = BL - (puncak + 0.12 - yA) / k;
    for (const s of [-1, 1]) I('sengx', bidang([[s * 8.2, puncak + 0.12 - 8.2 * g, 0.62], [0, puncak + 0.12, 0.62], [0, puncak + 0.12, zP], [s * xL, yA, BL], [s * 8.2, puncak + 0.12 - 8.2 * g, BL]]), atapTua, 0, 0, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const x = s * (0.3 + i * 0.48); P('#c9b9ac', x, puncak + 0.1 - abs(x) * g, 0.6, 0.3, 0.09, 0.16, 0, 0, -s * atan2(g, 1)); } // tepi seng bergelombang
    K('polos', atapTua, 0, puncak + 0.06, (0.62 + zP) / 2, 0.36, 0.14, 0.62 - zP);
    // emper depan
    K('seng', atapTua, 0, 4.24, 1.12, 13.4, 0.06, 2.26, 0, 0.2); lisplang(kayuTua, -6.7, 6.7, 4.08, 2.22, 0.3); for (const x of [-6.4, -1.75, 1.75, 6.4]) { batang(gelap, [x, 3.15, 0.08], [x, 4.0, 2.05], 0.07); batang(gelap, [x, 4.28, 0.1], [x, 3.98, 2.05], 0.06); }
    for (const x of PINTU) { P(gelap, x, 3.98, 1.1, 0.04, 0.3, 0.04); I('terang', G.cyl(0.08, 0.26, 0.16, 12), '#fff0cf', x, 3.92, 1.1); }
    // isi balai: bangku, meja layanan, lampu, tanaman
    for (const s of [-1, 1]) for (const z of [-3.2, -5.6]) { P('#8d959b', s * 6.4, Y1 + 0.4, z, 0.5, 0.06, 1.9); P('#8d959b', s * 6.66, Y1 + 0.45, z, 0.06, 0.5, 1.9); for (const e of [-0.8, 0.8]) P('#4c5359', s * 6.45, Y1, z + e, 0.4, 0.42, 0.06); }
    for (const [x, z] of [[-3.4, -4.6], [3.4, -4.6], [0, -4.6]]) I('terang', G.cyl(0.42, 0.42, 0.07, 16), '#fff4dc', x, 4.8, z);
    const gr = selesai(root), serif = 'Georgia, "Times New Roman", serif';
    papan(gr, 3.9, 0.8, 0, 5.12, 0.03, (c, W, h) => { c.clearRect(0, 0, W, h); tulis(c, 'KEDIRI', W / 2, h * 0.54, h * 0.92, '#3b3936', '900', serif, W); }, { tembus: true, px: 110 });
    papan(gr, 2.7, 0.62, 0, 3.32, 1.5, (c, W, h) => { c.fillStyle = '#1b2a52'; c.fillRect(0, 0, W, h); c.fillStyle = '#f3c614'; c.fillRect(0, h * 0.36, W, h * 0.36); tulis(c, 'STASIUN KEDIRI', W / 2, h * 0.19, h * 0.25, '#fff'); tulis(c, 'Pintu Masuk dan Keberangkatan', W / 2, h * 0.55, h * 0.24, '#1d1d1d', '700', undefined, W * 0.94); tulis(c, 'Peron 1, 2, 3 lurus terus', W / 2, h * 0.86, h * 0.2, '#fff', '600'); }, { px: 130 });
    papan(gr, 3.2, 0.95, 0, 3.8, BL + 0.45, (c, W, h) => { c.fillStyle = '#10151c'; c.fillRect(0, 0, W, h); tulis(c, 'JADWAL KEBERANGKATAN', W / 2, h * 0.15, h * 0.17, '#ffd24a'); ['Surabaya   07.10   Jalur 1', 'Malang   09.35   Jalur 2', 'Yogyakarta   13.20   Jalur 1', 'Blitar   16.05   Jalur 2'].forEach((q, i) => tulis(c, q, W / 2, h * (0.36 + i * 0.17), h * 0.14, '#e8f0f2', '600')); });
  }

  /* ---------- sayap panjang ---------- */
  function sayap(root) {
    F = F0; const sisi = (x0, x1, zd) => { const b = bentuk([[-zd, 0], [-BL, 0], [-BL, 5.45], [-zd, 5.45 - (zd - BL) * 0.235]]); I('polos', tekuk(b, x1 - x0), putih, x0, 0, 0, 0, PI / 2); }; // penampang memanjang x
    sisi(U, -LB, -2.6); sisi(LB, 45.3, -2.6); sisi(45.3, SL, 0.1);
    const g = 0.235, lebar = (x0, x1, zd, c) => { const L = zd - BL, y = 5.52; I('seng', bidang([[x0, y - L * g, zd], [x1, y - L * g, zd], [x1, y, BL], [x0, y, BL]]), c, 0, 0, 0); P('#e4e0d4', (x0 + x1) / 2, y - L * g - 0.17, zd - 0.03, x1 - x0, 0.17, 0.06); };
    lebar(U - 0.3, -LB - 0.05, -1.85, sengAbu); lebar(LB + 0.05, 45.3, -1.85, sengAbu); lebar(45.3, SL + 0.3, 0.75, '#b9b2a6');
    // alas abu-abu, jendela krepyak menghadap jalan
    kotakan('polos', '#a7a49b', U, -LB, 0, 0.5, -2.6, -2.55); kotakan('polos', '#a7a49b', LB, 45.3, 0, 0.5, -2.6, -2.55); kotakan('polos', '#a7a49b', 45.3, SL, 0, 0.5, 0.1, 0.15);
    for (const x of [-31.5, -28.2, -24.9, -10.4, 32.5, 35.8, 39.1, 42.4]) jendela(x, -2.6, 1); for (const x of [47.4, 50.6, 53.8]) jendela(x, 0.1, 1);
    for (const x of [-33.2, -29.85, -26.55, -23.4, -8.9, 30.9, 34.15, 37.45, 40.75, 44.2]) P('#fffdf6', x, 0, -2.56, 0.36, 3.75, 0.1);
    kotakan('ubin', '#b9ab95', -24, -LB, 0, 0.045, -2.6, 1.65); kotakan('ubin', '#b9ab95', -LB, 42, 0, 0.045, 1, 1.65); kotakan('ubin', '#b9ab95', LB, 42, 0, 0.045, -0.4, 1); kotakan('ubin', '#b9ab95', 30, 42, 0, 0.045, -2.6, -0.4);
    // utara: kantin dengan emper seng berkarat
    K('seng', '#a86a4c', -17.5, 2.92, -1.5, 11, 0.05, 2.4, 0, 0.2); lisplang(kayuTua, -23, -12, 2.72, -0.36, 0.2); for (const x of [-22.7, -17.5, -12.3]) P(kayuTua, x, 0, -0.45, 0.1, 2.75, 0.1); kotakan('polos', '#4b3a33', -21.8, -13.2, 0.95, 2.45, -2.6, -2.54); kotakan('polos', kayu, -21.9, -13.1, 0.85, 0.96, -2.6, -2.2);
    // selatan: loket dan layanan pelanggan, lantainya sedikit lebih tinggi
    kotakan('ubin', '#cfcabd', LB + 0.05, 30, 0, 0.15, -2.6, -0.4); K('seng', '#c3cacb', 18.9, 3.02, -1.2, 22.4, 0.06, 2.9, 0, 0.09); P('#e8ebea', 18.9, 2.78, 0.22, 22.4, 0.2, 0.05); for (let x = 8.4; x < 30; x += 5.2) P(besi, x, 0.15, 0, 0.11, 2.75, 0.11);
    for (const x of [10.5, 13.3, 22.5, 25.3]) { P(besi, x, 1, -2.55, 1.9, 1.4, 0.08); P('#bcd3d8', x, 1.08, -2.52, 1.7, 1.24, 0.08); P('#e8e4d8', x, 0.95, -2.4, 2, 0.08, 0.34); } P(kayu, 28.4, 0.15, -2.55, 1.1, 2.15, 0.1);
    for (const x of [15.6, 17.5, 19.4]) { P('#8d959b', x, 0.55, -2.15, 1.7, 0.06, 0.45); P('#8d959b', x, 0.62, -2.38, 1.7, 0.42, 0.05); P('#4c5359', x, 0.15, -2.15, 0.08, 0.4, 0.36); }
    // ventilasi tinggi di bubungan
    for (const [a, b] of [[-29.5, -9.5], [9.5, 29.5]]) P('#7b8487', (a + b) / 2, 5.35, BL + 0.5, b - a, 0.34, 0.3);
    // motor penumpang, dibuat ringan karena banyak
    const cat = ['#c8202c', '#2f3338', '#3a5f96', '#e8e4da', '#3c7a58'];
    for (let i = 0; i < 13; i++) {
      const x = 30.4 + i * 0.95, z = -0.4 + (i % 3) * 0.08, c = cat[i * 3 % 5];
      for (const e of [-0.6, 0.62]) { I('polos', G.cyl(0.27, 0.27, 0.09, 14), '#1f2124', x, 0.32, z + e, 0, 0, PI / 2); I('polos', G.cyl(0.13, 0.13, 0.11, 10), '#a9afb4', x, 0.32, z + e, 0, 0, PI / 2); P(c, x, 0.6, z + e, 0.13, 0.05, 0.5, 0, e * 0.25); }
      P('#4a4e54', x, 0.24, z - 0.02, 0.2, 0.3, 0.52); P(c, x, 0.56, z - 0.34, 0.24, 0.2, 0.72); P('#26282b', x, 0.76, z - 0.3, 0.25, 0.09, 0.78, 0, 0.05); P(c, x, 0.34, z + 0.36, 0.34, 0.56, 0.07, 0, -0.3); P(c, x, 0.42, z + 0.12, 0.16, 0.14, 0.44);
      batang('#8d9399', [x, 0.32, z + 0.62], [x, 0.98, z + 0.38], 0.06); P(c, x, 0.9, z + 0.4, 0.22, 0.16, 0.16); P('#f2efe2', x, 0.94, z + 0.49, 0.12, 0.09, 0.03); P('#26282b', x, 1.03, z + 0.34, 0.62, 0.04, 0.04); P('#c23a2c', x, 0.66, z - 0.72, 0.14, 0.07, 0.04); P('#33363b', x - 0.14, 0.05, z - 0.05, 0.03, 0.26, 0.03, 0, 0, 0.35);
      for (const e of [-0.27, 0.27]) { P('#26282b', x + e, 1.06, z + 0.36, 0.02, 0.13, 0.02); P('#26282b', x + e, 1.17, z + 0.36, 0.11, 0.07, 0.02); }
    }
    const gr = selesai(root); papan(gr, 4.6, 0.5, 15, 2.56, 0.27, (c, W, h) => { c.fillStyle = '#1b2a52'; c.fillRect(0, 0, W, h); tulis(c, 'LOKET DAN LAYANAN PELANGGAN', W / 2, h * 0.54, h * 0.56, '#fff', '700', undefined, W * 0.94); }, { px: 110 });
    papan(gr, 2.6, 0.5, -17.5, 2.24, -0.36, (c, W, h) => { c.fillStyle = '#7a2a22'; c.fillRect(0, 0, W, h); tulis(c, 'KANTIN STASIUN', W / 2, h * 0.54, h * 0.62, '#ffe7b0'); });
    papan(gr, 2.6, 0.5, 35.8, 3.08, -2.38, (c, W, h) => { c.fillStyle = '#2f6fb0'; c.fillRect(0, 0, W, h); tulis(c, 'PARKIR MOTOR', W / 2, h * 0.54, h * 0.62, '#fff'); });
  }

  /* ---------- emplasemen: lantai, peron, atap baja ---------- */
  function landai(m, c, x0, x1, y0, y1, z0, z1) { const b = bentuk([[x0, 0], [x1, 0], [x1, max(0.02, y1)], [x0, max(0.02, y0)]]); I(m, tekuk(b, z1 - z0), c, 0, 0, z0); }
  function emplasemen(root) {
    F = F0; const [P0, P1] = PULAU, kuning = '#e8b820', garis = '#f4f2ea';
    kotakan('ubin', '#cbb9a6', U, SL, 0, Y1 - 0.01, -13.5, BL); kotakan('polos', '#9c9a92', U, 48, 0, 0.52, -13.8, -13.5); kotakan('polos', '#9c9a92', U, 48, 0, 0.74, -14.1, -13.8);
    kotakan('ubin', beton, -36.4, 48, 0, Y2, TEPI, -14.1); kotakan('ubin', beton, -46, -36.4, 0, Y2, TEPI, -17); landai('ubin', beton, -50, -46, 0, Y2, TEPI, -17); landai('ubin', beton, 48, 54, Y2, 0.13, TEPI, -14.1);
    kotakan('ubin', beton, -45, 48, 0, Y2, P0, P1); landai('ubin', beton, -50, -45, 0, Y2, P0, P1); landai('ubin', beton, 48, 54, Y2, 0.13, P0, P1); kotakan('polos', '#6b5a4a', 54, 57.5, 0.02, 0.13, P0, TEPI);
    // tepi anak tangga, garis aman, ubin pemandu
    for (const [y, z] of [[0.52, -13.55], [0.74, -13.85], [Y2, -14.15]]) kotakan('polos', kuning, U, 48, y, y + 0.012, z - 0.05, z + 0.05);
    for (const [a, b, z, s] of [[-46, 48, TEPI, 1], [-45, 48, P1, -1], [-45, 48, P0, 1]]) { P(garis, (a + b) / 2, Y2, z + s * 0.09, b - a, 0.035, 0.18); P(kuning, (a + b) / 2, Y2, z + s * 0.72, b - a, 0.035, 0.32); }
    // dinding emplasemen di kedua sayap: pintu lengkung berderet, garis atas
    for (const [a, b] of [[U, -LB], [LB, SL]]) { kotakan('polos', '#d8b48e', a, b, Y1, 1.45, BL - 0.05, BL); kotakan('polos', putih, a, b, YP - 0.1, YP + 0.05, BL - 0.1, BL); }
    for (const x of [-31.8, -25.8, -21.2, -15.8, -11.2, 10.6, 15.5, 20.5, 25.5, 32, 38, 44, 50.5]) { P('#d8dad2', x, Y1, BL - 0.02, 2.24, YP - Y1, 0.04); pintu(x, Y1, BL - 0.08, -1, false, '#8b9aa0'); I('polos', new THREE.CircleGeometry(LP, 14, 0, PI), gelap, x, YP, BL - 0.05, 0, PI); }
    kotakan('polos', '#dcd8cb', -30, 30, 5.1, 5.28, BL - 0.12, BL);
    // atap baja: pelana lebar dari dinding stasiun sampai peron pulau, melintas di atas rel 1
    const zA = BL + 0.02, zB = -27.38, zP = (zA + zB) / 2, yA = 5.52, yP = yA + (zA - zP) * 0.272, X = 30.6, miring = (z) => yP - abs(z - zP) * 0.272;
    I('seng', bidang([[-X, yA, zA], [X, yA, zA], [X, yP, zP], [-X, yP, zP]]), '#8f9896', 0, 0, 0); I('seng', bidang([[-X, yP, zP], [X, yP, zP], [X, yA, zB], [-X, yA, zB]]), '#8f9896', 0, 0, 0);
    for (const s of [-1, 1]) I('seng', bidang([[-X, yP + 0.5, zP], [X, yP + 0.5, zP], [X, yP + 0.08, zP + s * 1.5], [-X, yP + 0.08, zP + s * 1.5]]), '#a2aaa7', 0, 0, 0);
    for (const x of TIANG) {
      for (const z of [zA - 0.15, zB]) batang(besi, [x, miring(z) - 0.1, z], [x, yP - 0.1, zP], 0.13);
      batang(besi, [x, 5.42, zA - 0.15], [x, 5.42, zB + 0.1], 0.07); batang(besi, [x, 5.42, zP], [x, yP - 0.1, zP], 0.07); for (const z of [zP - 4.6, zP + 4.6]) { batang(besi, [x, 5.42, z], [x, miring(z) - 0.1, z], 0.06); batang(besi, [x, 5.42, z], [x, yP - 0.2, zP], 0.05); }
      I('polos', G.cyl(0.09, 0.12, miring(TENGAH) - Y2 - 0.1, 10), besi, x, (miring(TENGAH) - 0.1 + Y2) / 2, TENGAH); I('polos', G.cyl(0.17, 0.22, 0.5, 10), besi, x, Y2 + 0.25, TENGAH); I('polos', G.cyl(0.19, 0.12, 0.14, 10), besi, x, 4.5, TENGAH);
      for (const s of [-1, 1]) if (abs(x + s * 1.3) < 31) batang(besi, [x, 4.5, TENGAH], [x + s * 1.2, 5.62, TENGAH], 0.07); // siku penyangga
      I('terang', G.flat(1.2, 0.07, 0.16), '#fff6e2', x, 5.34, -16.5); I('terang', G.flat(1.2, 0.07, 0.16), '#fff6e2', x, 5.34, TENGAH + 0.5);
    }
    batang(besi, [-X, miring(TENGAH) - 0.12, TENGAH], [X, miring(TENGAH) - 0.12, TENGAH], 0.16); for (const z of [-11.5, -14.8, -21.5, -24]) batang('#6d7c82', [-X, miring(z) - 0.05, z], [X, miring(z) - 0.05, z], 0.07);
    for (const s of [-1, 1]) { // tutup ujung atap dengan tepi bergerigi, tetap di atas kereta listrik (4,95 m)
      const b = bentuk([[zA, 5.35], [zA, yA], [zP, yP], [zB, yA], [zB, 5.35]].map(([z, y]) => [-z, y])); I('polos', tekuk(b, 0.05), '#6f7d80', s * X, 0, 0, 0, PI / 2);
      for (let i = 0; i < 46; i++) { const z = zA - (i + 0.5) * (zA - zB) / 46; P('#dfe3df', s * X, 5.35 - (i % 2 ? 0.22 : 0.12), z, 0.06, i % 2 ? 0.22 : 0.12, 0.4); }
    }
    // kanopi tambahan di ujung peron sisi dan peron pulau
    for (const [a, b] of [[31.2, 47.4], [U - 0.2, -31.2]]) { I('seng', bidang([[a, 4.75, BL], [b, 4.75, BL], [b, 4.2, -20.2], [a, 4.2, -20.2]]), '#c3cacb', 0, 0, 0); P(besi, (a + b) / 2, 4.05, -20.15, b - a, 0.16, 0.06); for (let x = a + 0.5; x < b; x += (b - a - 1) / Math.ceil((b - a) / 6) - 0.001) { P(besi, x, Y2, -16.2, 0.12, 3.4, 0.12); batang(besi, [x, 4.68, BL], [x, 4.12, -20.15], 0.09); } }
    for (const [a, b] of [[31.6, 47], [-44.6, -31.6]]) { for (const s of [-1, 1]) I('seng', bidang([[a, 4.72, TENGAH], [b, 4.72, TENGAH], [b, 4.4, TENGAH + s * 1.75], [a, 4.4, TENGAH + s * 1.75]]), '#c3cacb', 0, 0, 0); for (let x = a + 1; x < b; x += 4.4) { P(besi, x, Y2, TENGAH, 0.13, 3.7, 0.13); for (const s of [-1, 1]) batang(besi, [x, 4.2, TENGAH], [x, 4.38, TENGAH + s * 1.7], 0.07); } }
    // bangku besi, pagar di tepi ruang tunggu, tempat sampah
    for (const x of KURSI) for (let i = 0; i < 4; i++) { const X0 = x - 1.12 + i * 0.75; P('#aab1b6', X0, Y1 + 0.42, -9.8, 0.66, 0.05, 0.5); P('#aab1b6', X0, Y1 + 0.5, -9.52, 0.66, 0.46, 0.05); if (i % 3 === 0) P('#4c5359', X0, Y1, -9.75, 0.07, 0.44, 0.44); }
    for (const s of [-1, 1]) { for (const y of [0.45, 0.8, 1.1]) P('#b9c0c4', s * 12, Y2 + y, -14.25, 9, 0.05, 0.05); for (let i = 0; i < 7; i++) P('#b9c0c4', s * (7.5 + i * 1.5), Y2, -14.25, 0.05, 1.12, 0.05); }
    for (const x of [-16, 8.6, 30.6]) { P('#3f8a4f', x, Y1, -9.4, 0.45, 0.8, 0.4); P('#c8a324', x + 0.5, Y1, -9.4, 0.45, 0.8, 0.4); }
    // corong air tua untuk lokomotif uap, di ujung utara
    { const x = -48.6, z = -15.4, c = '#7fb0cc'; I('polos', G.cyl(0.4, 0.5, 0.35, 14), '#9a978e', x, 0.17, z); I('polos', G.cyl(0.17, 0.21, 2.7, 14), c, x, 1.65, z); I('polos', G.cyl(0.24, 0.24, 0.14, 14), c, x, 3, z); I('polos', G.cyl(0.3, 0.26, 0.85, 14), c, x, 3.5, z); I('polos', G.ball(0.3, 12), c, x, 3.92, z, 0, 0, 0, 1, 0.6, 1); I('polos', G.cyl(0.05, 0.05, 0.3, 8), c, x, 4.2, z); I('polos', G.cyl(0.11, 0.15, 1.7, 12), c, x - 0.95, 3.35, z, 0, 0, PI / 2 + 0.12); }
    const gr = selesai(root);
    // papan nama: satu gambar dipakai bersama
    const nama = papan(gr, 4.2, 0.95, 0, 4.72, BL - 0.16, (c, W, h) => { c.fillStyle = '#1b2350'; c.fillRect(0, 0, W, h); c.fillStyle = '#f2f3f0'; c.fillRect(0, 0, W * 0.2, h); c.fillStyle = '#d8502f'; c.fillRect(W * 0.2, h * 0.8, W * 0.8, h * 0.05); tulis(c, '+68 M', W * 0.1, h * 0.5, h * 0.24, '#1b2350'); tulis(c, 'KEDIRI', W * 0.6, h * 0.45, h * 0.7, '#fff', '700', 'Arial, sans-serif'); }, { ry: PI, px: 110 });
    const salin = (x, y, z, ry, k = 1) => { const m = nama.clone(); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); gr.add(m); };
    for (const x of [-38, 40]) { salin(x, 3.3, TENGAH + 0.05, 0, 0.72); salin(x, 3.3, TENGAH - 0.05, PI, 0.72); }
    for (const [i, z] of [-19.6, TENGAH].entries()) papan(gr, 0.95, 0.62, 3, 4.72, z, (c, W, h) => { c.clearRect(0, 0, W, h); c.fillStyle = '#1b2350'; c.beginPath(); c.moveTo(0, h * 0.12); c.lineTo(W, h * 0.12); c.lineTo(W / 2, h); c.fill(); c.fillStyle = '#e0662f'; c.fillRect(0, 0, W, h * 0.13); tulis(c, String(i + 1), W / 2, h * 0.42, h * 0.5, '#fff'); }, { ry: PI / 2, tembus: true }).material.side = THREE.DoubleSide;
  }

  /* ---------- monumen lokomotif uap C1140 ---------- */
  function roda(x, y, z, r, jari) { I('polos', G.cyl(r, r, 0.1, 20), '#b8bcc0', x, y, z, 0, 0, PI / 2); I('polos', G.cyl(r * 0.86, r * 0.86, 0.13, 20), '#1f2124', x, y, z, 0, 0, PI / 2); for (let i = 0; i < jari; i++) P('#c23a2c', x, y - r * 0.8, z, 0.15, r * 1.6, 0.07, 0, i / jari * PI); I('polos', G.cyl(r * 0.24, r * 0.24, 0.2, 10), '#c23a2c', x, y, z, 0, 0, PI / 2); }
  function monumen() {
    const root = new THREE.Group(), hitam = '#24262a', hitam2 = '#33363b', merah = '#bf3a2b', kuning = '#e2ab25', krem = '#e2d3ad', krem2 = '#cdbb90'; F = M0;
    // alas krem berpanel
    P(krem2, 0, 0, 0, 4, 0.16, 7.8); P(krem2, 0, 0.14, 0, 3.86, 0.14, 7.66); P(krem, 0, 0.26, 0, 3.6, 0.56, 7.4); P(krem2, 0, 0.8, 0, 3.92, 0.14, 7.72);
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const z = -3.7 + i * 1.85; P(krem, s * 1.83, 0.26, z, 0.16, 0.56, 0.4); if (i < 4) for (let k = 0; k < 4; k++) P(krem2, s * 1.82, 0.32, z + 0.46 + k * 0.31, 0.08, 0.42, 0.13); } for (let i = 0; i < 3; i++) { P(krem, -1.7 + i * 1.7, 0.26, s * 3.73, 0.4, 0.56, 0.16); if (i < 2) for (let k = 0; k < 4; k++) P(krem2, -1.7 + i * 1.7 + 0.4 + k * 0.3, 0.32, s * 3.72, 0.13, 0.42, 0.08); } }
    K('batu', '#77736c', 0, 0.92, 0, 3.5, 0.08, 7.3); for (let i = 0; i < 11; i++) P('#5a4636', 0, 0.98, -3.4 + i * 0.68, 1.9, 0.08, 0.2); for (const s of [-1, 1]) P('#7c6f66', s * 0.53, 1.05, 0, 0.07, 0.11, 7.2);
    const y = 1.16;
    for (const s of [-1, 1]) { for (const z of [0.95, -0.2, -1.35]) roda(s * 0.55, y + 0.5, z, 0.5, 5); roda(s * 0.55, y + 0.34, 2.3, 0.34, 4); P('#8f959a', s * 0.72, y + 0.42, -0.2, 0.06, 0.1, 2.5); P('#8f959a', s * 0.74, y + 0.5, 1.5, 0.06, 0.07, 1.5); I('polos', G.cyl(0.2, 0.2, 0.7, 14), hitam, s * 0.82, y + 0.56, 2.35, PI / 2); I('polos', G.cyl(0.21, 0.21, 0.05, 14), merah, s * 0.82, y + 0.56, 2.72, PI / 2); P(merah, s * 0.34, y + 0.42, 0.1, 0.08, 0.34, 6.2); }
    // lantai samping merah, tangki air di kedua sisi, ketel, kabin
    P(merah, 0, y + 0.98, 0.1, 2.36, 0.12, 6.6); for (const s of [-1, 1]) { P(hitam, s * 0.8, y + 1.1, 0.75, 0.66, 1.14, 3.9); P(hitam2, s * 1.135, y + 1.18, 0.75, 0.02, 0.98, 3.7); for (let i = 0; i < 9; i++) for (const e of [1.16, 2.14]) I('polos', G.ball(0.025, 5), '#4a4e54', s * 1.15, y + e, -1 + i * 0.44); P(merah, s * 0.62, y + 0.62, 3.22, 0.14, 0.36, 0.5); }
    I('polos', G.cyl(0.56, 0.56, 5, 20), hitam2, 0, y + 1.76, 0.75, PI / 2);
    P(hitam, 0, y + 1.08, 2.95, 2.26, 1.24, 0.5); I('polos', G.cyl(0.5, 0.5, 0.06, 20), hitam2, 0, y + 1.62, 3.21, PI / 2); I('polos', G.cyl(0.07, 0.07, 0.1, 10), '#8f959a', 0, y + 1.62, 3.26, PI / 2);
    P(hitam, 0, y + 1.1, -2.1, 2.26, 1.1, 1.7); for (const s of [-1, 1]) { for (const z of [-2.9, -1.3]) P(hitam, s * 1.08, y + 2.2, z, 0.1, 0.75, 0.12); P('#6f8389', s * 1.06, y + 2.24, -2.6, 0.04, 0.62, 0.5); } for (const z of [-1.26, -2.94]) { P(hitam, 0, y + 2.2, z, 0.5, 0.75, 0.06); for (const s of [-1, 1]) P(hitam, s * 0.95, y + 2.2, z, 0.3, 0.75, 0.06); }
    { const l = new THREE.Shape(); l.moveTo(-1.24, 0); l.lineTo(1.24, 0); l.quadraticCurveTo(0, 0.56, -1.24, 0); I('polos', tekuk(l, 2.2), hitam, 0, y + 2.92, -3.2); } P(hitam2, 0, y + 1.1, -3.1, 1.9, 0.85, 0.5);
    // cerobong dan kubah kuning, lampu, peluit
    I('polos', G.cyl(0.3, 0.17, 1, 18), kuning, 0, y + 2.72, 2.55); I('polos', G.cyl(0.24, 0.3, 0.2, 18), hitam, 0, y + 2.24, 2.55); for (const e of [3.22, 3.42]) I('polos', G.ring(0.3, 0.025), hitam, 0, y + e, 2.55, PI / 2); for (let i = 0; i < 6; i++) P(hitam, sin(i / 6 * PI * 2) * 0.3, y + 3.22, 2.55 + cos(i / 6 * PI * 2) * 0.3, 0.03, 0.2, 0.03);
    I('polos', G.cyl(0.36, 0.38, 0.42, 18), kuning, 0, y + 2.44, 0.9); I('polos', G.ball(0.36, 14), kuning, 0, y + 2.64, 0.9, 0, 0, 0, 1, 0.45, 1); I('polos', G.cyl(0.16, 0.18, 0.3, 12), hitam, 0, y + 2.42, -0.4); I('polos', G.cyl(0.17, 0.17, 0.22, 14), hitam, 0, y + 2.52, 3.1, PI / 2); I('terang', G.cyl(0.13, 0.13, 0.03, 14), '#f6efd8', 0, y + 2.52, 3.22, PI / 2);
    // balok depan, buffer, penghalau rintangan
    P(merah, 0, y + 0.5, 3.4, 2.2, 0.32, 0.12); I('polos', G.cyl(0.17, 0.17, 0.06, 14), hitam, 0, y + 0.66, 3.58, PI / 2); I('polos', G.cyl(0.07, 0.07, 0.16, 10), hitam, 0, y + 0.66, 3.5, PI / 2); for (let i = 0; i < 11; i++) P(merah, -0.85 + i * 0.17, y + 0.08, 3.5, 0.06, 0.44, 0.05, 0, -0.25); P(merah, 0, y + 0.06, 3.56, 1.86, 0.06, 0.06); P(merah, 0, y + 0.5, -3.32, 2.2, 0.32, 0.12);
    // pelataran paving, patok bertali, pot, tiang lampu
    { const g = new THREE.ShapeGeometry(new THREE.Shape([[300.4, -357], [308.6, -357], [308.8, -346], [300.6, -346]].map(([x, z]) => { const [a, b] = M0.dari(x, z); return new THREE.Vector2(a, -b); }))); g.rotateX(-PI / 2); I('ubin', g, '#b9ab95', 0, 0.05, 0); }
    const L = ([x, z]) => M0.dari(x, z), patok = [[300.7, -356.7], [300.75, -354.4], [308.3, -354.4], [308.3, -351.9], [304.5, -356.8]].map(L); for (const [a, b] of patok) { I('polos', G.cyl(0.11, 0.13, 0.85, 12), '#3a2620', a, 0.45, b); for (const e of [0.55, 0.72]) I('polos', G.cyl(0.125, 0.125, 0.06, 12), kuning, a, e, b); }
    for (const [i, q] of POT.entries()) { const [a, b] = L(q); I('polos', G.cyl(0.52, 0.36, 0.7, 12), '#ece8dd', a, 0.35, b); I('polos', G.cyl(0.46, 0.46, 0.04, 12), '#5c4630', a, 0.7, b); I('polos', G.cyl(0.05, 0.08, 0.9, 6), '#6d5238', a, 1.1, b); for (let k = 0; k < 9; k++) I('polos', G.ball(0.3, 7), k % 3 ? ['#d6568a', '#e0789f', '#c9447c'][i] : '#5f8f3e', a + sin(k * 2.4) * 0.36, 1.35 + (k % 4) * 0.2, b + cos(k * 2.4) * 0.36, 0, 0, 0, 1, 0.8, 1); }
    { const [a, b] = L([308.2, -346.6]); P('#e6e8e8', a, 0, b, 0.12, 5.2, 0.12); batang('#e6e8e8', [a, 5.1, b], [a, 5.5, b + 1.3], 0.08); I('terang', G.flat(0.2, 0.08, 0.55), '#fff4d6', a, 5.47, b + 1.5, -0.2); }
    const gr = selesai(root), putihTulis = (t, w, h, x, yy, z, ry, warna) => papan(gr, w, h, x, yy, z, (c, W, hh) => { c.clearRect(0, 0, W, hh); tulis(c, t, W / 2, hh * 0.54, hh * 0.86, warna, '900', 'Arial, sans-serif', W * 0.98); }, { tembus: true, ry, px: 120 });
    // nomor lokomotif di muka dan sisi tangki; tulisan stasiun berdiri di bibir alas
    const nomor = papan(gr, 0.74, 0.22, 0, y + 2.18, 3.215, (c, W, h) => { c.fillStyle = '#17191c'; c.fillRect(0, 0, W, h); c.strokeStyle = '#e8e8e4'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, h - 6); tulis(c, 'C 11 40', W / 2, h * 0.56, h * 0.72, '#f4f4f0', '700', 'Arial, sans-serif'); }, { px: 260 });
    for (const s of [-1, 1]) { const m = nomor.clone(); m.position.set(s * 1.16, y + 1.66, -2.1); m.rotation.y = s * PI / 2; gr.add(m); }
    putihTulis('Stasiun Kediri', 3.3, 0.5, 0, 1.2, 3.78, 0, '#ffffff'); putihTulis('Stasiun Kediri', 3.3, 0.5, 0, 1.2, 3.765, 0, '#1d2f6b').position.x = 0.03;
    papan(gr, 1.5, 0.42, 0, 0.55, 3.83, (c, W, h) => { c.fillStyle = '#3b3d40'; c.fillRect(0, 0, W, h); tulis(c, 'MONUMEN LOKOMOTIF UAP C1140', W / 2, h * 0.36, h * 0.24, '#f0d79a', '700', undefined, W * 0.92); tulis(c, 'Diresmikan 19 September 2024', W / 2, h * 0.7, h * 0.19, '#e8e6df', '600', undefined, W * 0.9); }, { px: 160 });
    return root;
  }

  S.buat.stasiun = () => { const root = new THREE.Group(); balai(root); sayap(root); return root; };
  S.buat.stasiunperon = () => { const root = new THREE.Group(); emplasemen(root); return root; };
  S.buat.stasiunmonumen = monumen;
  return S;
}
