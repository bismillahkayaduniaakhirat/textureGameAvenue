/* =========================================================
   Dolan Kediri - Makodim 0809 Kediri (halaman depan, lapangan upacara, Gedung Setyo Sentoso, monumen di pojok)
   dan muka markas Yonif 521/Dadaha Yodha. Hanya yang terlihat dari jalan yang ditiru; bagian dalam sengaja umum saja.
   Kodim boleh dimasuki, kompleks batalyon tertutup pagar keliling. Rumah peta di dalamnya dibiarkan.
   Bingkai lokal sama dengan landmark.js: +z = depan (Jalan Ahmad Yani), +x = kanan pemandang (selatan).
   ========================================================= */
import * as THREE from 'three';
import { G } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, atan2, hypot, floor, ceil, max, min, abs } = Math;

const YANI = [-0.986, -0.168]; // arah muka: tegak lurus Jalan Ahmad Yani
// garis pagar batalyon, titik dunia: 0,6 m di belakang trotoar; warung di pojok Yani - Sutami tetap di luar
const PAGAR = {
  yonifS: [[1992.5, -1102.6], [1999, -1101.4], [2078.4, -1089.7], [2117.6, -1083.6], [2219.5, -1068.8], [2229, -1067.4]],
  yonifB: [[1992.5, -1102.6], [1992, -1130], [1991.5, -1159], [1960.6, -1161], [1965.5, -1191.3], [1981.7, -1292.9], [1994.2, -1362.3]],
  yonifL: [[1996.8, -1377.2], [2001.6, -1406], [2035.5, -1608.9]],
  yonifU: [[2035.5, -1608.9], [2181, -1588], [2137, -1290]],
  yonifT: [[2137, -1290], [2262, -1265], [2229, -1067.4]],
};
const pita = (p, w) => { // garis -> poligon selebar 2w untuk daerah bebas pohon dan warung
  const a = [], b = []; p.forEach(([x, z], i) => { const u = p[max(0, i - 1)], v = p[min(p.length - 1, i + 1)], n = [i ? x - u[0] : v[0] - x, i ? z - u[1] : v[1] - z], m = i < p.length - 1 ? [v[0] - x, v[1] - z] : n, ln = hypot(...n), lm = hypot(...m); let s = n[1] / ln + m[1] / lm, t = -n[0] / ln - m[0] / lm; const k = 2 / (s * s + t * t) * w; s *= k; t *= k; a.push([x + s, z + t]); b.unshift([x - s, z - t]); });
  return [...a, ...b].flat();
};
const YN = 'YONIF 521/DADAHA YODHA';
export const AREA_KODIM = [
  { id: 'monumenKodim', nama: 'MONUMEN PAHLAWAN · MAKODIM 0809', p: [1950.6, -1077, 1958.6, -1089, 1969.6, -1088.9, 1967, -1071.6, 1954, -1070.4], jauh: 240 },
  { id: 'kodim', nama: 'MAKODIM 0809 KEDIRI', p: [1949.9, -1074.5, 1958.6, -1089, 1971, -1088.9, 2000, -1088.1, 2050.5, -1080.9, 2027.6, -956.6, 1932.6, -974.4], jauh: 260 },
  { id: 'yonif', nama: YN, p: [2002.4, -1411.4, 2051.6, -1403, 2034.8, -1309.6, 1985.7, -1317.9], jauh: 240 },
  ...Object.entries(PAGAR).map(([id, p]) => ({ id, nama: YN, p: pita(p, 0.55) })),
];

export const palemRaja = (isi, Q, x, z, h) => { // palem raja: batang pucat, pelepah melengkung
  isi(Q, 'polos', G.cyl(0.17, 0.27, h, 9), '#b3ab9b', x, h / 2, z); isi(Q, 'polos', G.cyl(0.13, 0.19, 1.2, 9), '#6f9a4b', x, h + 0.5, z);
  for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + x, s = i % 2 ? 0.45 : 0.05, c = i % 2 ? '#4f8a3c' : '#437a35'; let r = 0, y = h + 1; for (let k = 0; k < 3; k++) { const e = s + 0.35 - k * 0.62, L = 1.15; isi(Q, 'polos', G.flat(L + 0.1, 0.05, [0.5, 0.85, 0.5][k]), c, x + cos(a) * (r + cos(e) * L / 2), y + sin(e) * L / 2, z - sin(a) * (r + cos(e) * L / 2), 0, a, e); r += cos(e) * L; y += sin(e) * L; } }
};

export function createKodim(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, jadi, datar, semak, bunga, atap, papan, tulis, pohon, canvasTex, lam, acak, solid } = H;
  const S = { potong: () => false, buat: {} };
  const KD = bingkai(1944.05, -1040, ...YANI);              // tengah halaman depan, di garis tanah
  const MN = bingkai(1959.6, -1079.1, -0.785, -0.62);       // monumen, menghadap simpang Yani - Sutami
  const GB = bingkai(1995.55, -1369.7, -0.984, -0.178);     // gerbang batalyon

  S.potong = (p) => { // bangunan peta yang diganti: titik tengahnya di lahan Kodim depan, di belakang gerbang batalyon, atau kena pagar
    let x = 0, z = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { x += p[i] / n; z += p[i + 1] / n; }
    if (x < 1925 || x > 2110 || z < -1420 || z > -940) return false;
    let [a, b] = KD.dari(x, z); if (a > -56 && a < 70 && b < 4 && b > -100) return true;
    [a, b] = GB.dari(x, z); return a > -41 && a < 52 && b < 2 && b > -52.5;
  };

  /* ---------- warna dan alat kecil ---------- */
  const muda = '#cfe0b4', tua = '#2f6b3c', lumut = '#4c8a4a', gelap = '#26333a', putih = '#f3f1e8', krem = '#efe3b4', atapHijau = '#3f7f4a', atapCokelat = '#8f5a40', rumput = '#79a843', aspal = '#5d5f61', marmer = '#e6dcc4';
  // alat gambar bangunan yang diputar: (bahan, warna, x, y, z, lebar, tinggi, tebal) menurut muka bangunan itu sendiri
  const putar = (Q, X, Z, yaw) => {
    const c = cos(yaw), s = sin(yaw), f = (m, w, x, y, z, ...u) => kotak(Q, m, w, X + x * c + z * s, y, Z - x * s + z * c, u[0], u[1], u[2], yaw);
    f.isi = (m, g, w, x, y, z) => isi(Q, m, g, w, X + x * c + z * s, y, Z - x * s + z * c, 0, yaw); return f;
  };
  const jendela = (B, x, y, z, w, h) => { B('polos', putih, x, y - 0.08, z + 0.03, w + 0.18, h + 0.16, 0.1); B('polos', gelap, x, y, z + 0.06, w, h, 0.1); B('polos', putih, x, y, z + 0.09, 0.07, h, 0.1); };
  const pintu = (B, x, y, z, w = 1, c = '#6b4a30') => { B('polos', putih, x, y, z + 0.03, w + 0.2, 2.25, 0.1); B('polos', c, x, y, z + 0.06, w, 2.12, 0.1); };
  // barak / kantor satu lantai: teras bertiang di depan, atap pelana
  const barak = (Q, x, z, yaw, p, l, warna, { h = 3.3, t = 2.2 } = {}) => {
    const B = putar(Q, x, z, yaw), n = max(2, Math.round(p / 4.2)), q = p / n;
    B('polos', '#b9b4a6', 0, 0, 0.7, p + 0.6, 0.24, l + 2); B('polos', muda, 0, 0.24, 0, p, h, l); B('polos', lumut, 0, 0.24, 0, p + 0.06, 0.8, l + 0.06);
    B.isi('genteng', atap(p + 1.6, l + 3.8, t, p + 1.6), warna, 0, h + 0.2, 0.7); B('polos', tua, 0, h - 0.02, l / 2 + 2.45, p + 1.7, 0.3, 0.1);
    for (let i = 0; i < n; i++) { const u = -p / 2 + (i + 0.5) * q; if (i % 2) pintu(B, u, 0.24, l / 2); else jendela(B, u, 1.25, l / 2, 1.8, 1.3); jendela(B, u, 1.5, -l / 2 - 0.12, 1.4, 1); }
    for (let i = 0; i <= n; i++) B('polos', putih, -p / 2 + 0.1 + i * (p - 0.2) / n, 0.2, l / 2 + 1.5, 0.2, h, 0.2);
  };
  // cemara norfolk: tajuk bertingkat-tingkat, ramping
  const cemara = (Q, x, z, h, c = '#35603a') => { isi(Q, 'polos', G.cyl(0.07, 0.24, h, 7), '#6d5a45', x, h / 2, z); const n = ceil(h / 0.95); for (let i = 0; i < n; i++) { const k = i / n, r = (1 - k) * h * 0.17 + 0.25; isi(Q, 'polos', new THREE.ConeGeometry(r, 0.42 + r * 0.16, 8), i % 2 ? c : '#417046', x, h * 0.14 + k * h * 0.86, z, 0, i * 0.5); } };
  const palem = (...a) => palemRaja(isi, ...a);
  const bendera = (Q, x, y, z, h, ry = 0) => { // merah di atas putih
    isi(Q, 'polos', G.cyl(0.045, 0.08, h, 8), '#eef0ee', x, y + h / 2, z); isi(Q, 'polos', G.ball(0.11, 8), '#d9b23c', x, y + h + 0.08, z);
    for (let i = 0; i < 4; i++) for (const [c, d] of [['#d3222a', 0.62], ['#fbfaf6', 0]]) kotak(Q, 'polos', c, x + (0.36 + i * 0.6) * cos(ry), y + h - 1.4 + d + sin(i * 1.7) * 0.06, z - (0.36 + i * 0.6) * sin(ry), 0.64, 0.62, 0.05, ry + (i % 2 ? 0.16 : -0.16));
  };
  const lampuBola = (Q, x, y, z) => { kotak(Q, 'polos', putih, x, y, z, 0.62, 0.12, 0.62); isi(Q, 'polos', G.ball(0.19, 8), '#fffbe9', x, y + 0.3, z); };

  /* ---------- pagar hijau berpilar kuning gading ---------- */
  let matPagar = null;
  const pagar = (pts, t = 1.9) => {
    matPagar ??= (() => { const m = canvasTex(64, 128, (g) => { g.clearRect(0, 0, 64, 128); g.fillStyle = '#2f7a45'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 2, 6, 12, 122); g.beginPath(); g.arc(i * 16 + 8, 8, 6, 0, 7); g.fill(); } g.fillStyle = '#286b3b'; g.fillRect(0, 26, 64, 7); g.fillRect(0, 104, 64, 7); }); m.wrapS = THREE.RepeatWrapping; return lam({ map: m, alphaTest: 0.5, side: THREE.DoubleSide }); })();
    const F = { x: pts[0][0], z: pts[0][1], h: 0 }, Q = {}, pos = [], uv = [], idx = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const ax = pts[i][0] - F.x, az = pts[i][1] - F.z, dx = pts[i + 1][0] - F.x - ax, dz = pts[i + 1][1] - F.z - az, L = hypot(dx, dz), n = max(1, Math.round(L / 3.6)), yaw = atan2(-dz, dx);
      kotak(Q, 'polos', '#d9d2b8', ax + dx / 2, 0, az + dz / 2, L, 0.42, 0.26, yaw);
      const k = pos.length / 3; pos.push(ax, 0.42, az, ax + dx, 0.42, az + dz, ax + dx, t, az + dz, ax, t, az); uv.push(0, 0, L / 0.64, 0, L / 0.64, 1, 0, 1); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      for (let j = i ? 1 : 0; j <= n; j++) { const x = ax + dx * j / n, z = az + dz * j / n; kotak(Q, 'polos', krem, x, 0, z, 0.44, t + 0.1, 0.44, yaw); kotak(Q, 'polos', putih, x, t + 0.1, z, 0.58, 0.12, 0.58, yaw); if (j % 2 === 0) isi(Q, 'polos', G.ball(0.17, 6), '#fffbe9', x, t + 0.36, z); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const r = jadi(F, Q); r.add(new THREE.Mesh(g, matPagar)); return r;
  };
  const pagarPadat = (pts, h = 2.2) => { for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = hypot(bx - ax, bz - az), n = ceil(L / 40), ux = (bx - ax) / L, uz = (bz - az) / L; for (let j = 0; j < n; j++) { const s = L * j / n - 0.6, e = L * (j + 1) / n + 0.6, q = []; for (const [t, w] of [[s, -0.65], [e, -0.65], [e, 0.65], [s, 0.65]]) q.push(ax + ux * t - uz * w, az + uz * t + ux * w); solid.push({ p: q, h }); } } };
  const wrl = (F, list) => list.map(([a, b]) => F.ke(a, b));
  const PAGAR_KD = [[[1970.5, -1088.5], [2000, -1088], [2050, -1080.7]], wrl(KD, [[65, -1], [65, -96.5]])]; // sisi Sutami dan batas selatan
  for (const p of [...Object.values(PAGAR), ...PAGAR_KD]) pagarPadat(p);

  /* ---------- benda padat Kodim ---------- */
  const GD = 2.5; // sumbu gedung utama
  const POHON_KD = [[-33, -50, 1.7], [-33, -64, 1.9], [-33, -79, 1.6], [42.5, -45, 1.8], [42.5, -59, 1.6], [42.5, -74, 1.9], [44, -88, 1.5], [-50, -48, 1.5], [-51, -70, 1.6], [-33, -92, 1.4], [40.5, -4.5, 1.3], [-21, -16, 1.1]];
  const CEMARA_KD = [[-8.5, -11, 15], [-49, -40, 9]], PALEM_KD = [[14.5, -7, 7], [18.5, -12, 7.8], [23.5, -6.5, 6.6], [24.5, -16, 7.2]];
  lantai.push({ F: KD, x0: -40, x1: 64, z0: -96, z1: -0.5, y: () => 0.1, r: 125 });
  const TERAS = GD - 6; // tangga teras depan dan mimbar lapangan
  lantai.push({ F: KD, x0: TERAS, x1: GD + 6, z0: -31.2, z1: -29, y: (a, b) => (b > -29.5 ? 0.2 : 0.35), r: 60 });
  lantai.push({ F: KD, x0: GD - 6.4, x1: GD + 6.4, z0: -55.4, z1: -47.8, y: (a, b) => (b < -55 || abs(a - GD) > 6 ? 0.2 : 0.35), r: 80 });
  padat(KD, GD, -39.4, 34, 16.6, 8);                                          // gedung utama
  for (const s of [-1, 1]) { padat(KD, GD + s * 5, -24.4, 0.7, 0.7, 4); padat(KD, GD + s * 5.6, -50.2, 0.5, 0.5, 3); }
  padat(KD, GD, -53.4, 1.6, 1.6, 0.9);                                        // kaki tiang bendera lapangan
  padat(KD, 3, -92, 48, 7, 4); padat(KD, -43.5, -68, 7, 42, 4); padat(KD, -43.5, -29.5, 7, 16, 4); padat(KD, 56, -62, 7, 42, 4); // barak
  padat(KD, 55, -22, 14, 27, 6); for (const z of [-26.6, -17.4]) padat(KD, 45.2, z, 0.6, 0.6, 4); // Gedung Setyo Sentoso
  padat(KD, 55.5, -91, 7, 7, 4);                                              // musala
  padat(KD, 26.4, -5, 3, 3, 3.2); for (const x of [29.6, 38]) padat(KD, x, -1.4, 1, 1, 3); for (const x of [-34, -25.4]) padat(KD, x, -1.4, 0.9, 0.9, 2);
  padat(KD, 3, -1.1, 52.6, 0.8, 0.8); padat(KD, 51.6, -1.1, 26, 0.8, 0.8);    // pagar rendah berpagar tanaman
  padat(KD, -15.5, -5, 3.4, 1.4, 4); padat(KD, 7, -5.4, 7, 1.2, 2.4); padat(KD, 2.4, -8.4, 1.3, 1.3, 0.5); padat(KD, -25, -70, 1.2, 9.4, 6); // perisai, papan satuan, tiang, baliho
  for (const [x, z] of [...POHON_KD, ...CEMARA_KD, ...PALEM_KD]) lingkar(KD, x, z, 0.7, 3);
  // monumen: dua sayap tembok dan alas patung
  const SAYAP = [-1, 1].map((s) => ({ s, yaw: s * -0.6, x: s * 4.6, z: -3 }));
  for (const w of SAYAP) padat(MN, w.x, w.z, 8.4, 1, 3.4, w.yaw); lingkar(MN, 0, 0.4, 1.9, 2);

  /* ---------- benda padat batalyon ---------- */
  for (const s of [-1, 1]) { padat(GB, s * 6.3, -2.4, 3.4, 2.6, 7); padat(GB, s * 8.8, -1.7, 3, 2.4, 4.4); }
  padat(GB, 0, -2.4, 10, 1.2, 2.4);

  /* ========== Makodim 0809 ========== */
  S.buat.kodim = () => {
    const root = new THREE.Group(), Q = {}, F = KD, K = (...a) => kotak(Q, 'polos', ...a), X = GD;
    root.add(datar([[1950.2, -1074.5], [1953.6, -1070.6], [1967.4, -1071.6], [1970, -1088.6], [2000, -1087.7], [2050.2, -1080.5], [2027.4, -957], [1933, -974.7]], 0.075, '#b4b0a4'));
    // jalan dalam: masuk dari Yani di dua tempat, lewat bawah kanopi gedung utama
    K(aspal, 33.8, 0.03, -47.5, 7, 0.08, 98); K(aspal, -29.4, 0.03, -47.5, 6.4, 0.08, 98); K(aspal, 2.2, 0.035, -26.2, 57, 0.08, 5.2);
    const taman = (x0, x1, z0, z1, c = rumput) => { K('#e8e5da', (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.17, z1 - z0); K(c, (x0 + x1) / 2, 0.1, (z0 + z1) / 2, x1 - x0 - 0.3, 0.1, z1 - z0 - 0.3); };
    taman(-25.6, 29.8, -23.2, -0.7); taman(-54, -47.5, -95, -40); taman(-36, -33.2 + 0.2, -95, -42); taman(38.2, 46.6, -95, -40); taman(38.2, 64.4, -7.6, -0.7);
    // lapangan upacara: rumput, garis batas putih
    K('#6f9f3e', X + 1, 0.03, -71, 52, 0.09, 28); for (let i = 0; i < 7; i++) K('#79aa46', X - 21 + i * 7.4, 0.06, -71, 3.7, 0.075, 28); for (const s of [-1, 1]) K('#f1f0e6', X + 1, 0.1, -71 + s * 13.6, 51, 0.05, 0.1);

    // pagar rendah dan tanaman di tepi jalan
    for (const [x0, x1] of [[-23.4, 28.6], [39, 64.4]]) { K(putih, (x0 + x1) / 2, 0, -1.1, x1 - x0, 0.42, 0.7); K(lumut, (x0 + x1) / 2, 0.42, -1.1, x1 - x0 - 0.1, 0.42, 0.5); for (let x = x0 + 0.2; x < x1; x += 4) { K(krem, x, 0, -1.1, 0.5, 0.95, 0.8); K(tua, x, 0.95, -1.1, 0.6, 0.1, 0.9); } }
    for (const x of [-34, -25.4]) { K(muda, x, 0, -1.4, 0.8, 2, 0.8); K(tua, x, 0, -1.4, 0.86, 0.5, 0.86); lampuBola(Q, x, 2, -1.4); }
    // gerbang utama (selatan): pilar, pos jaga, portal terangkat
    for (const x of [29.6, 38]) { K(muda, x, 0, -1.4, 0.95, 3, 0.95); K(tua, x, 0, -1.4, 1.02, 0.7, 1.02); K(tua, x, 2.7, -1.4, 1.15, 0.35, 1.15); lampuBola(Q, x, 3.05, -1.4); }
    { const B = putar(Q, 26.4, -5, 0); B('polos', '#b9b4a6', 0, 0, 0, 3.4, 0.2, 3.4); B('polos', muda, 0, 0.2, 0, 2.6, 2.6, 2.6); B('polos', lumut, 0, 0.2, 0, 2.66, 0.8, 2.66); for (const [w, d] of [[1.7, 2.7], [2.7, 1.7]]) B('polos', gelap, 0, 1.3, 0, w, 1.05, d); B('polos', tua, 0, 2.75, 0, 3.5, 0.35, 3.5); B.isi('genteng', atap(3.7, 3.7, 1.1, 0.01), atapHijau, 0, 3.1, 0); }
    { K('#d8352c', 29.6, 0, -4.2, 0.4, 1.1, 0.4); for (let i = 0; i < 9; i++) isi(Q, 'polos', G.flat(0.62, 0.14, 0.1), i % 2 ? '#d8352c' : '#f6f4ee', 29.6 + cos(1.25) * (0.3 + i * 0.62), 1 + sin(1.25) * (0.3 + i * 0.62), -4.2, 0, 0, 1.25); }

    // gedung utama dua lantai: hijau pucat, lis dan tiang hijau tua, atap limas hijau
    K('#c9c4b6', X, 0, -39.2, 36, 0.35, 18.4); K('#7f8a80', X, 0.35, -39.4, 34.06, 0.7, 16.66); K(muda, X, 0.35, -39.4, 34, 3.75, 16.6); K(muda, X, 4.1, -39.6, 30, 3.7, 14.4);
    K(tua, X, 3.75, -39.4, 37.6, 0.85, 20.2); K('#5d9a5a', X, 4.6, -39.4, 37.8, 0.12, 20.4); K('#f0efe6', X, 3.7, -39.4, 37, 0.06, 19.6);
    K(tua, X, 7.55, -39.6, 32.4, 0.55, 16.8); isi(Q, 'genteng', atap(33.4, 17.8, 4.4, 17), atapHijau, X, 8.05, -39.6); K('#2f6338', X, 12.4, -39.6, 17.2, 0.16, 0.35);
    for (const d of [0, 1]) { const B = putar(Q, X, d ? -39.4 : -39.4, d ? PI : 0), z = 8.3, z2 = 7; // muka jalan dan muka lapangan
      for (let i = 0; i < 8; i++) { const u = -14.9 + i * 4.26; if (abs(u) > 3) jendela(B, u, 1.35, z, 2.3, 1.7); jendela(B, u * 0.9, 5, d ? 7.4 : z2, 2.1, 1.7); }
      for (let i = 0; i < 9; i++) { const u = -16.8 + i * 4.2; if (abs(u) > 1) B('polos', tua, u, 0.35, z + 0.1, 0.36, 3.4, 0.3); B('polos', lumut, u * 0.88, 4.6, (d ? 7.4 : z2) + 0.08, 0.26, 3, 0.2); }
      B('polos', putih, 0, 0.35, z + 0.04, 4.4, 2.7, 0.12); B('polos', '#5b3d28', 0, 0.35, z + 0.08, 4, 2.5, 0.12); for (const s of [-1, 0, 1]) B('polos', gelap, s * 1.32, 0.55, z + 0.12, 1.1, 2.1, 0.1); }
    // kanopi tamu di depan: mobil lewat di bawahnya
    K(tua, X, 3.75, -27.2, 12.4, 1.15, 7.2); K('#f4f3ea', X, 3.69, -27.2, 11.8, 0.06, 6.8); K('#5d9a5a', X, 4.9, -27.2, 12.6, 0.12, 7.4); for (const s of [-1, 1]) { K(muda, X + s * 5, 0, -24.4, 0.7, 3.75, 0.7); K(tua, X + s * 5, 0, -24.4, 0.76, 0.8, 0.76); }
    for (const [w, y, z] of [[12, 0.2, -29.9], [12, 0.35, -30.4]]) K(y > 0.3 ? marmer : tua, X, 0, z, w, y, 1.8); K(tua, X, 0, -28.98, 12, 0.18, 0.08);
    // teras belakang: mimbar upacara menghadap lapangan
    K(marmer, X, 0, -51.4, 12, 0.35, 7.2); K('#33353a', X, 0, -51.6, 12.8, 0.2, 7.6); K(tua, X, 3.4, -49.4, 13, 0.45, 3.8); for (const s of [-1, 1]) K(putih, X + s * 5.6, 0.35, -50.2, 0.3, 3.1, 0.3);
    for (let i = 0; i < 3; i++) K('#25272b', X, 0.35 + i * 0.18, -53.4, 1.5 - i * 0.36, 0.18, 1.5 - i * 0.36); bendera(Q, X, 0.85, -53.4, 9.5, 0);

    // halaman depan: tiang bendera kecil, tanaman, cemara, palem
    K('#d9d5c8', 2.4, 0.15, -8.4, 1.3, 0.3, 1.3); bendera(Q, 2.4, 0.4, -8.4, 7, -0.3);
    K('#a8322a', -15.5, 0.12, -5, 3.8, 0.55, 1.4); K('#8d2a24', -15.5, 0.67, -5, 3.4, 0.1, 1.1); for (const s of [-1, 1]) K('#4a4d4f', -15.5 + s * 0.9, 0.6, -5.06, 0.12, 1.5, 0.12);
    for (const s of [-1, 1]) K('#8b8f8c', 7 + s * 2.6, 0.12, -5.4, 0.16, 2.1, 0.16); K('#e2ddcd', 7, 0.9, -5.4, 6.8, 1.6, 0.18); K('#8f8b80', 7, 0.12, -5.4, 7, 0.35, 1);
    for (const [x, z, h] of CEMARA_KD) cemara(Q, x, z, h); for (const [x, z, h] of PALEM_KD) palem(Q, x, z, h);
    for (let i = 0; i < 16; i++) semak(Q, -22 + i * 3.3, 0.18, -21.6 + (i % 2) * 0.4, 0.55 + acak(i) * 0.2, i % 3 ? '#5f9638' : '#a9b83e'); for (let i = 0; i < 6; i++) semak(Q, -12 + i * 1.6, 0.18, -4.3, 0.36, i % 2 ? '#c24a3a' : '#7fae3e');
    bunga(Q, 3.6, 10.4, -4.6, -3.8, 0.24, 26, '#f2d23c'); bunga(Q, -18, -13, -4, -3.2, 0.24, 20, '#e24a5a');

    // barak rendah mengelilingi lapangan, kantor kecil di utara, musala
    barak(Q, 3, -92, 0, 48, 7, atapCokelat); barak(Q, -43.5, -68, PI / 2, 42, 7, atapCokelat); barak(Q, 56, -62, -PI / 2, 42, 7, atapCokelat); barak(Q, -43.5, -29.5, PI / 2, 16, 7, atapHijau, { t: 3 });
    { const B = putar(Q, 55.5, -91, -PI / 2); B('polos', '#c9c4b6', 0, 0, 0.6, 8, 0.25, 8.6); B('polos', putih, 0, 0.25, 0, 7, 3.6, 7); B.isi('genteng', atap(8.6, 9, 2.6, 0.01), '#8f959a', 0, 3.8, 0.2); isi(Q, 'polos', G.ball(0.4, 12), '#c9a93c', 55.3, 6.6, -91, 0, 0, 0, 1, 1.2, 1);
      B('batu', '#a9a9a4', 0, 0.25, 3.7, 7.2, 3.5, 0.4); for (const u of [-2.2, 0, 2.2]) { B('polos', '#2c3a3a', u, 0.25, 3.72, 1.3, 2.1, 0.44); B.isi('polos', G.cyl(0.65, 0.65, 0.44, 16).clone().rotateX(PI / 2), '#2c3a3a', u, 2.35, 3.72); } }

    // Gedung Setyo Sentoso: aula besar menghadap jalan masuk
    { const B = putar(Q, 55, -22, -PI / 2); B('polos', '#b9b4a6', 0, 0, 0.4, 28, 0.3, 15.6); B('polos', muda, 0, 0.3, 0, 27, 5.6, 14); B('polos', '#7f8a80', 0, 0.3, 0, 27.06, 0.7, 14.06); B('polos', tua, 0, 5.6, 0, 29, 0.6, 16); B.isi('genteng', atap(29.8, 17, 4.6, 15), atapHijau, 0, 6.15, 0);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { jendela(B, s * (6 + i * 2.9), 1.5, 7, 1.7, 2.6); jendela(B, s * (6 + i * 2.9), 1.5, -7.12, 1.7, 2.2); } for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) B('polos', tua, -13.4 + i * 3.83, 0.3, 7.08, 0.36, 5.3, 0.3);
      B('polos', tua, 0, 3.7, 8.6, 11, 1.3, 3.6); B('polos', '#f4f3ea', 0, 3.64, 8.6, 10.6, 0.06, 3.4); for (const s of [-1, 1]) { B('polos', muda, s * 4.6, 0, 9.8, 0.6, 3.7, 0.6); B('polos', tua, s * 4.6, 0, 9.8, 0.66, 0.8, 0.66); }
      B('polos', '#5b3d28', 0, 0.3, 7.06, 4.6, 2.6, 0.12); for (const u of [-1.7, -0.57, 0.57, 1.7]) B('polos', gelap, u, 0.5, 7.1, 0.95, 2.2, 0.12); for (const [x, s] of [[-13.5, -1], [13.5, 1]]) for (let i = 0; i < 3; i++) kotak(Q, 'polos', gelap, 55 - (-3.8 + i * 3.8), 1.6, -22 + x * 1 + s * 0.02, 1.7, 2.4, 0.12); }
    // baliho berbingkai hijau di tepi lapangan
    for (const z of [-74, -66]) K('#2f7a45', -25, 0, z, 0.3, 1.4, 0.3); K('#2f7a45', -25, 1.3, -70, 0.35, 4.6, 9.2);
    root.add(jadi(F, Q));

    const T = new THREE.Group(); T.position.set(F.x, 0, F.z); T.rotation.y = F.h; root.add(T);
    papan(T, 11.6, 0.95, X, 4.36, -23.57, (c, W, D) => { c.fillStyle = tua; c.fillRect(0, 0, W, D); tulis(c, 'MAKODIM 0809 KEDIRI', W / 2, D * 0.55, D * 0.86, '#fbfaf2', '800', undefined, W * 0.95); }, { px: 84 });
    papan(T, 10.4, 1, 44.55, 4.36, -22, (c, W, D) => { c.fillStyle = tua; c.fillRect(0, 0, W, D); tulis(c, 'GEDUNG SETYO SENTOSO', W / 2, D * 0.55, D * 0.8, '#ffe9a8', '800', undefined, W * 0.95); }, { ry: -PI / 2, px: 84 });
    papan(T, 6.6, 1.44, 7, 1.7, -5.29, (c, W, D) => { c.fillStyle = '#f7f3e6'; c.fillRect(0, 0, W, D); c.strokeStyle = '#8a8574'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, D - 8); ['KOMANDO RESORT MILITER 082', 'CITRA PANCA YUDHA JAYA', 'KOMANDO DISTRIK MILITER 0809/KEDIRI'].forEach((t, i) => tulis(c, t, W / 2, D * (0.22 + i * 0.29), D * 0.23, '#b3261e', '800', undefined, W * 0.93)); }, { px: 100 });
    papan(T, 2.8, 3.4, -15.5, 2.85, -4.96, (c, W, D) => { // perisai kuning bergambar candi, disederhanakan
      c.clearRect(0, 0, W, D); const p = (k) => { const a = W * k, b = D * k; c.beginPath(); c.moveTo(a, b); c.lineTo(W - a, b); c.lineTo(W - a, D * 0.62); c.quadraticCurveTo(W * 0.92, D * 0.86, W / 2, D - b); c.quadraticCurveTo(W * 0.08, D * 0.86, a, D * 0.62); c.closePath(); };
      p(0.01); c.fillStyle = '#1d1d1f'; c.fill(); p(0.035); c.fillStyle = '#f0b32c'; c.fill(); c.save(); p(0.035); c.clip(); c.fillStyle = '#f7f5ec'; c.fillRect(0, 0, W, D * 0.17); c.fillStyle = '#1d1d1f'; c.fillRect(0, D * 0.17, W, D * 0.015);
      for (const [y, h, w] of [[0.3, 0.05, 0.1], [0.35, 0.05, 0.2], [0.4, 0.05, 0.3], [0.45, 0.2, 0.36], [0.65, 0.05, 0.46], [0.7, 0.05, 0.56]]) c.fillRect(W * (0.5 - w / 2), D * y, W * w, D * h + 1); c.fillStyle = '#f0b32c'; c.fillRect(W * 0.455, D * 0.5, W * 0.09, D * 0.15); c.restore();
      tulis(c, 'BRAWIJAYA', W / 2, D * 0.105, D * 0.105, '#1d1d1f', '800', undefined, W * 0.84);
    }, { tembus: true });
    papan(T, 8.7, 4.2, -24.8, 3.6, -70, (c, W, D) => { const l = c.createLinearGradient(0, 0, 0, D); l.addColorStop(0, '#8ec6dd'); l.addColorStop(0.62, '#e8efdc'); l.addColorStop(0.63, '#7daa4c'); l.addColorStop(1, '#4d8440'); c.fillStyle = l; c.fillRect(0, 0, W, D); c.fillStyle = '#c8322c'; c.fillRect(0, D * 0.72, W, D * 0.14); c.fillStyle = '#fbfaf6'; c.fillRect(0, D * 0.86, W, D * 0.14); tulis(c, 'LAPANGAN MAKODIM 0809', W / 2, D * 0.25, D * 0.18, '#1f5a31', '800', undefined, W * 0.92); tulis(c, 'BERSAMA RAKYAT', W / 2, D * 0.46, D * 0.14, '#1f5a31', '800', undefined, W * 0.9); tulis(c, 'TNI KUAT', W / 2, D * 0.61, D * 0.14, '#1f5a31'); tulis(c, 'KEDIRI', W / 2, D * 0.795, D * 0.12, '#fff'); }, { ry: PI / 2, px: 80 });
    papan(T, 1.9, 0.42, 26.4, 2.93, -3.22, (c, W, D) => { c.fillStyle = tua; c.fillRect(0, 0, W, D); tulis(c, 'POS JAGA', W / 2, D * 0.56, D * 0.8, '#fff'); });
    root.add(pohon(POHON_KD.map(([a, b, s]) => [...F.ke(a, b), s, 1.5]), 1)); for (const p of PAGAR_KD) root.add(pagar(p));
    return root;
  };

  // tulang membulat dari titik a ke b, untuk anggota badan patung
  const tulang = (Q, c, r, a, b) => { const u = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(u), g = new THREE.CapsuleGeometry(r, d.length(), 3, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); isi(Q, 'polos', g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
  /* ---------- sosok patung, tinggi 1,8 m, menghadap +z ---------- */
  const sosok = (Q, c, { tunjuk = false, topi = c, sepatu = c } = {}) => {
    const kaki = tunjuk ? [[0.13, 0.5, 0.03, 0.08, 0], [0.13, 0.5, 0.05, 0.08, 0.06]] : [[0.12, 0.48, -0.1, 0.16, -0.42], [0.12, 0.55, 0.28, 0.09, 0.3]];
    kaki.forEach(([x, ly, lz, ty, tz], i) => { const s = i ? 1 : -1; tulang(Q, c, 0.093, [s * 0.1, 0.92, 0], [s * x, ly, lz]); tulang(Q, sepatu, 0.075, [s * x, ly, lz], [s * x, ty, tz]); isi(Q, 'polos', G.box(0.13, 0.1, 0.28, 0.04), sepatu, s * x, ty - 0.03, tz + 0.06, !tunjuk && !i ? 0.7 : 0); });
    isi(Q, 'polos', G.caps(0.165, 0.3), c, 0, 1.17, 0, 0, 0, 0, 1.12, 1, 0.8); tulang(Q, c, 0.085, [-0.17, 1.42, 0], [0.17, 1.42, 0]); isi(Q, 'polos', G.cyl(0.17, tunjuk ? 0.225 : 0.19, 0.26, 12), c, 0, 0.88, 0, 0, 0, 0, 1.1, 1, 0.85); isi(Q, 'polos', G.cyl(0.185, 0.185, 0.06, 12), sepatu, 0, 1.02, 0, 0, 0, 0, 1.08, 1, 0.84);
    isi(Q, 'polos', G.cyl(0.055, 0.065, 0.14, 8), tunjuk ? c : '#a9805c', 0, 1.53, 0); isi(Q, 'polos', G.ball(0.112, 12), tunjuk ? c : '#a9805c', 0, 1.64, 0.01, 0, 0, 0, 0.88, 1.14, 1); isi(Q, 'polos', G.ball(0.022, 6), tunjuk ? c : '#a9805c', 0, 1.63, 0.125);
    const tangan = tunjuk ? [[-0.42, 1.6, 0.14, -0.62, 1.84, 0.34], [0.35, 1.17, -0.03, 0.25, 0.98, 0.18]] : [[-0.33, 1.2, 0.12, -0.2, 1.3, 0.36], [0.35, 1.2, -0.2, 0.3, 1, -0.02]];
    tangan.forEach(([x, y, z, u, v, w], i) => { tulang(Q, c, 0.06, [i ? 0.21 : -0.21, 1.42, 0], [x, y, z]); tulang(Q, c, 0.05, [x, y, z], [u, v, w]); isi(Q, 'polos', G.ball(0.06, 8), tunjuk ? c : '#a9805c', u, v, w); });
    if (tunjuk) { isi(Q, 'polos', G.box(0.15, 0.1, 0.25, 0.04), topi, 0, 1.77, 0, -0.08); tulang(Q, c, 0.022, [-0.62, 1.84, 0.34], [-0.7, 1.95, 0.44]); tulang(Q, '#17181a', 0.018, [0.14, 0.92, 0.16], [0.52, 1.1, 0.24]); } // peci lapangan, telunjuk, tongkat komando
    else { isi(Q, 'polos', G.ball(0.15, 12), topi, 0, 1.71, 0, 0, 0, 0, 1, 0.75, 1.1); isi(Q, 'polos', G.cyl(0.155, 0.165, 0.03, 12), topi, 0, 1.69, 0.01, 0, 0, 0, 1, 1, 1.1); }
  };

  /* ========== monumen di pojok Jalan Ahmad Yani - Jalan Sutami ========== */
  S.buat.monumenKodim = () => {
    const root = new THREE.Group(), Q = {}, K = (...a) => kotak(Q, 'polos', ...a), bata = '#b9553a', lis = '#a5a39c', batu = '#8e8c86';
    isi(Q, 'ubin', G.cyl(6.4, 6.4, 0.12, 40), '#4e4b49', 0, 0.06, 0.2); isi(Q, 'polos', G.cyl(6.7, 6.7, 0.08, 40), '#c9c5ba', 0, 0.04, 0.2);
    for (const w of SAYAP) { const B = putar(Q, w.x, w.z, w.yaw), s = w.s;
      B('bata', bata, 0, 0, 0, 8, 3, 0.5); B('polos', lis, 0, 0, 0, 8.1, 0.4, 0.66); B('polos', lis, 0, 3, 0, 8.3, 0.24, 0.8); B('polos', '#8f8d87', 0, 3.24, 0, 7.8, 0.1, 0.55);
      for (const u of [-3.9, 0, 3.9]) { B('batu', batu, u, 0, 0.05, 0.85, 3.3, 0.9); B('polos', lis, u, 3.3, 0.05, 1.05, 0.16, 1.1); for (let i = 0; i < 3; i++) B('bata', '#a8452f', u, 3.46 + i * 0.2, 0.05, 0.85 - i * 0.22, 0.2, 0.85 - i * 0.22); B.isi('polos', G.cyl(0.02, 0.1, 0.3, 6), '#a8452f', u, 4.2, 0.05); } // pilar bermahkota gaya Majapahit
      for (const u of [-1.95, 1.95]) { B('polos', '#2b2a2a', u, 0.75, 0.27, 2.7, 1.95, 0.1); }
      for (const u of [-3, -1.2, 1.2, 3]) B('polos', '#1f2022', u, 3.3, 0, 0.07, 0.75, 0.07);
      B('polos', '#3b3734', 0, 0, 1, 7.6, 0.5, 0.85); for (let i = 0; i < 9; i++) { const u = -3.3 + i * 0.82; B.isi('polos', G.ball(0.34, 8), i % 2 ? '#5b8f3a' : '#79a345', u, 0.62, 1); for (let j = 0; j < 4; j++) B.isi('polos', G.ball(0.075, 5), i % 3 ? '#8c4fb0' : '#f6f3ee', u + acak(i * 4 + j) * 0.5 - 0.25, 0.92 + acak(j + i) * 0.1, 1 + acak(i + j * 7) * 0.5 - 0.2); }
      const g = new THREE.Group(); g.position.set(w.x, 0, w.z); g.rotation.y = w.yaw; root.add(g);
      papan(g, 7.4, 0.72, 0, 4.12, 0.12, (c, W, D) => { c.clearRect(0, 0, W, D); tulis(c, s < 0 ? 'PAHLAWAN NASIONAL' : 'KODIM 0809 KEDIRI', W / 2, D * 0.55, D * 0.92, '#e2b437', '800', undefined, W * 0.97); }, { tembus: true });
      // relief hitam: gotong royong, pendidikan, bendera
      for (const [n, u] of [[0, -1.95], [1, 1.95]]) papan(g, 2.6, 1.85, u, 1.725, 0.335, (c, W, D) => { c.fillStyle = '#232223'; c.fillRect(0, 0, W, D); const a = (q) => ['#4a4847', '#5c5a58', '#39383a'][q % 3];
        c.fillStyle = '#343234'; c.beginPath(); c.moveTo(0, D * 0.6); for (let i = 0; i <= 6; i++) c.lineTo(W * i / 6, D * (0.35 + 0.18 * (i % 2))); c.lineTo(W, D); c.lineTo(0, D); c.fill();
        for (let i = 0; i < 6; i++) { const x = W * (0.12 + i * 0.152), y = D * (0.42 + 0.06 * (i % 2)); c.fillStyle = a(i + n); c.beginPath(); c.arc(x, y, W * 0.038, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - W * 0.055, y + W * 0.045, W * 0.11, D * 0.5, W * 0.03); c.fill(); }
        c.fillStyle = '#6a6765'; if (n) { c.fillRect(W * 0.49, D * 0.08, W * 0.014, D * 0.8); c.fillRect(W * 0.5, D * 0.09, W * 0.22, D * 0.15); } else { c.beginPath(); c.moveTo(W * 0.3, D * 0.16); c.lineTo(W * 0.5, D * 0.22); c.lineTo(W * 0.7, D * 0.16); c.lineTo(W * 0.7, D * 0.3); c.lineTo(W * 0.5, D * 0.36); c.lineTo(W * 0.3, D * 0.3); c.fill(); }
        c.strokeStyle = '#6a6765'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, D - 6); }, { px: 110 });
    }
    // alas patung bertingkat, plakat
    for (const [r, y, h, c] of [[1.9, 0.12, 0.3, '#6a6764'], [1.5, 0.42, 0.3, '#5a5754']]) isi(Q, 'polos', G.cyl(r, r, h, 24), c, 0, y + h / 2, 0.4); isi(Q, 'ubin', G.cyl(0.95, 1.05, 1.1, 8), '#3a3938', 0, 1.27, 0.4); isi(Q, 'polos', G.cyl(1.06, 1.06, 0.12, 8), '#77736d', 0, 1.86, 0.4);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) isi(Q, 'polos', new THREE.ConeGeometry(0.07, 1.1, 4), '#4f8a4a', s * 3 + sin(i * 0.7) * 0.22, 0.55, 2.4 + cos(i * 0.7) * 0.22, cos(i * 0.7) * 0.6, 0, -sin(i * 0.7) * 0.6); // yucca
    root.add(jadi({ x: 0, z: 0, h: 0 }, Q));
    papan(root, 0.8, 0.5, 0, 1.3, 1.42, (c, W, D) => { c.fillStyle = '#c79a3a'; c.fillRect(0, 0, W, D); tulis(c, 'JASAMU ABADI', W / 2, D * 0.36, D * 0.26, '#3a2a12', '800', undefined, W * 0.9); tulis(c, 'UNTUK NEGERI', W / 2, D * 0.68, D * 0.22, '#3a2a12', '800', undefined, W * 0.9); }, { px: 160 });
    { const q = {}; sosok(q, '#3f3a36', { tunjuk: true, topi: '#35302d', sepatu: '#2a2725' }); const g = jadi({ x: 0, z: 0.4, h: 0 }, q); g.position.y = 1.92; g.scale.setScalar(2.05); root.add(g); }
    root.position.set(MN.x, 0, MN.z); root.rotation.y = MN.h; return root;
  };

  /* ========== Yonif 521/Dadaha Yodha: gerbang batu, patung, markas di belakang halaman ========== */
  S.buat.yonif = () => {
    const root = new THREE.Group(), Q = {}, F = GB, K = (...a) => kotak(Q, 'polos', ...a), U = (...a) => kotak(Q, 'ubin', ...a), batu = '#8d8172', topi = '#4c463f';
    const T = new THREE.Group();
    root.add(datar(wrl(F, [[-40, -0.8], [52, -0.8], [52, -49], [-40, -49]]), 0.075, '#a7a49c'));
    // halaman upacara gelap, rumput di balik pagar
    K('#55575a', 6, 0.03, -21.5, 88, 0.08, 15); K(aspal, 0, 0.035, -7, 9.4, 0.08, 15.2); for (const [a, b] of [[-39.6, -10.2], [10.2, 51.6]]) { K('#e8e5da', (a + b) / 2, 0, -7.2, b - a, 0.17, 12.4); K(rumput, (a + b) / 2, 0.1, -7.2, b - a - 0.3, 0.1, 12.1); }
    // gerbang: dua menara batu bertingkat dan balok nama
    for (const s of [-1, 1]) {
      U(batu, s * 6.3, 0, -2.4, 3.2, 6.9, 2.2); K(topi, s * 6.3, 6.9, -2.4, 3.4, 0.14, 2.4); K('#fbf6e2', s * 6.3, 5.5, -1.27, 0.95, 0.95, 0.12); K('#8a7a55', s * 6.3, 5.42, -1.29, 1.1, 1.1, 0.1);
      U('#7f7466', s * 8.4, 0, -1.75, 2.6, 4.2, 2.5); K(topi, s * 8.3, 4.2, -1.65, 3.2, 0.2, 3); U('#94887a', s * 9.9, 0, -2, 1.4, 3.1, 1.8); K(topi, s * 9.9, 3.1, -2, 1.7, 0.16, 2.1); K('#5d564d', s * 6.3, 0, -2.4, 3.3, 0.5, 2.3);
      for (let i = 0; i < 6; i++) K(i % 2 ? '#26272a' : '#f3f1ea', s * (5.4 + i * 0.75), 0, -0.05, 0.75, 0.32, 0.32); // kansteen hitam-putih
    }
    U(batu, 0, 5.05, -2.4, 9.6, 1.35, 1.1); K(topi, 0, 6.4, -2.4, 9.6, 0.12, 1.3);
    papan(T, 9.1, 1.05, 0, 5.72, -1.83, (c, W, D) => { c.clearRect(0, 0, W, D); tulis(c, 'YONIF MEKANIS 521/DY', W / 2 + 4, D * 0.56 + 5, D * 0.86, '#2c2925', '800', undefined, W * 0.96); tulis(c, 'YONIF MEKANIS 521/DY', W / 2, D * 0.56, D * 0.86, '#e3e1da', '800', undefined, W * 0.96); }, { tembus: true });
    for (let x = -4.6; x < 4.7; x += 0.2) K('#1d1f21', x, 0.12, -2.4, 0.05, 2.05, 0.05); for (const y of [0.14, 1, 2.05]) K('#1d1f21', 0, y, -2.4, 9.5, 0.09, 0.09); for (const x of [-4.6, 0, 4.6]) K('#1d1f21', x, 0.1, -2.4, 0.1, 2.2, 0.1); // gerbang besi, tertutup
    // pos jaga di balik menara kanan
    { const B = putar(Q, 13.4, -7.6, 0); B('polos', '#b9b4a6', 0, 0, 0, 3.8, 0.24, 3.4); B('polos', muda, 0, 0.24, 0, 3, 2.7, 2.6); for (const [w, d] of [[2, 2.7], [3.1, 1.7]]) B('polos', gelap, 0, 1.35, 0, w, 1.05, d); B('polos', tua, 0, 2.85, 0, 3.8, 0.3, 3.4); B.isi('genteng', atap(4, 3.6, 1.1, 0.4), atapHijau, 0, 3.15, 0); }
    // dinding relief batu gelap dengan patung prajurit berlari (tanpa senjata)
    for (let i = 0; i < 46; i++) { const u = (i % 12) / 11, t = floor(i / 12); isi(Q, 'polos', new THREE.DodecahedronGeometry(0.62 + acak(i) * 0.4), ['#3d3a38', '#4a4643', '#33302f', '#565049'][i % 4], 19 + u * 11, 0.45 + t * 0.85 + acak(i + 9) * 0.3, -5.2 - acak(i + 3) * 0.7, acak(i) * 3, i, 0, 1, 1, 0.7); }
    U('#5d564d', 24.5, 0, -3.8, 11.6, 0.55, 1.6); U('#6f665b', 24.5, 0, -3.7, 2, 1.1, 1.3); papan(T, 6.4, 0.6, 24.5, 0.32 + 3.4, -4.35, (c, W, D) => { c.clearRect(0, 0, W, D); tulis(c, 'DADAHA YODHA', W / 2, D * 0.56, D * 0.95, '#e2b437', '800', undefined, W * 0.96); }, { tembus: true }); K('#33302f', 24.5, 3.35, -4.6, 6.8, 0.75, 0.4);
    // macan kumbang di atas batu, lambang satuan
    { const x = -21, z = -5, h = '#17181b'; for (let i = 0; i < 12; i++) isi(Q, 'polos', new THREE.DodecahedronGeometry(0.7 + acak(i) * 0.45), ['#6b655c', '#7b746a', '#5c574f'][i % 3], x - 1.7 + (i % 6) * 0.68, 0.35 + floor(i / 6) * 0.62, z + acak(i + 6) * 0.7 - 0.35, i, i);
      const y = 2.35; isi(Q, 'polos', G.caps(0.3, 1), h, x, y, z, 0, 0, PI / 2 - 0.1, 1, 1, 0.85); isi(Q, 'polos', G.ball(0.36, 12), h, x - 0.62, y + 0.05, z); isi(Q, 'polos', G.ball(0.26, 12), h, x - 1.08, y + 0.3, z + 0.08, 0, 0, 0, 1.05, 0.95, 0.9); isi(Q, 'polos', G.ball(0.14, 8), h, x - 1.3, y + 0.22, z + 0.1);
      for (const s of [-1, 1]) { isi(Q, 'polos', new THREE.ConeGeometry(0.08, 0.16, 6), h, x - 1, y + 0.55, z + 0.08 + s * 0.13); isi(Q, 'polos', G.ball(0.035, 6), '#e8c23a', x - 1.29, y + 0.35, z + 0.1 + s * 0.09); isi(Q, 'polos', G.caps(0.1, 0.55), h, x - 0.72 + s * 0.16, y - 0.5, z + s * 0.17, 0, 0, s * 0.25); isi(Q, 'polos', G.caps(0.11, 0.55), h, x + 0.62 + s * 0.14, y - 0.5, z + s * 0.17, 0, 0, s * 0.25); }
      tulang(Q, h, 0.05, [x + 0.75, y + 0.08, z], [x + 1.35, y + 0.2, z]); tulang(Q, h, 0.045, [x + 1.35, y + 0.2, z], [x + 1.7, y + 0.6, z]); tulang(Q, h, 0.04, [x + 1.7, y + 0.6, z], [x + 1.62, y + 0.9, z]); }
    // markas: atap limas hijau, serambi menonjol, sayap panjang di kiri
    const sayap = (x, w, z, dp, h, t, r) => { K('#c9c4b6', x, 0, z, w + 1.2, 0.35, dp + 1.6); K(muda, x, 0.35, z, w, h, dp); K('#7f8a80', x, 0.35, z, w + 0.06, 0.7, dp + 0.06); K(putih, x, 2.85, z, w + 0.5, 0.16, dp + 1); isi(Q, 'genteng', atap(w + 2, dp + 2.6, t, r), '#2f7046', x, h + 0.3, z); K('#24482f', x, h + 0.12, z, w + 1.9, 0.2, dp + 2.5); const n = floor(w / 3.4); for (let i = 0; i < n; i++) { const u = x - w / 2 + (i + 0.5) * w / n; K(putih, u, 1.2, z + dp / 2 + 0.03, 2.3, 1.5, 0.1); K(gelap, u, 1.28, z + dp / 2 + 0.06, 2.1, 1.34, 0.1); K(gelap, u, 3.15, z + dp / 2 + 0.04, 2, 0.5, 0.1); } };
    sayap(8, 28, -41, 13, 4.2, 5.4, 8); sayap(-23, 32, -41, 9, 3.8, 3.6, 24); sayap(36, 27, -41, 9, 3.8, 3.6, 19);
    K(muda, 8, 3.2, -31.6, 9, 1.3, 6); K(putih, 8, 3.1, -31.6, 9.6, 0.2, 6.6); isi(Q, 'genteng', atap(10.6, 9, 2.6, 2.4), '#2f7046', 8, 4.5, -32); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) K(i % 2 ? '#5b8a62' : lumut, 8 + s * 3.9, i * 0.4, -29.2, 0.8, 0.4, 0.8); K('#5b3d28', 8, 0.35, -34.42, 4, 2.4, 0.12);
    for (const s of [-1, 1]) { K('#6f5a3a', 8 + s * 8.4, 0.35, -33.2, 2.7, 2.9, 0.3); K('#1d1d1f', 8 + s * 8.4, 0.5, -33.1, 2.4, 2.6, 0.3); }
    for (const s of [-1, 1]) for (const [d, c, z] of [[0.95, '#c99a2e', -32.94], [0.78, s > 0 ? '#23492f' : '#8f2320', -32.91], [0.34, '#e2b437', -32.88]]) isi(Q, 'polos', G.cyl(d, d, 0.05, 24).clone().rotateX(PI / 2), c, 8 + s * 8.4, 1.8, z); // papan lambang, disederhanakan
    for (const s of [-1, 1]) K('#8b8f8c', 14.6 + s * 1.9, 0, -1.9, 0.12, 2.2, 0.12); K('#1d2a4a', 14.6, 2.1, -1.9, 4.6, 1.7, 0.14); // papan nama biru tua
    papan(T, 4.4, 1.5, 14.6, 2.95, -1.8, (c, W, D) => { c.fillStyle = '#1d2a4a'; c.fillRect(0, 0, W, D); c.strokeStyle = '#f3f1e8'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, D - 16); ['BATALYON INFANTERI', 'MEKANIS 521', 'DADAHA YODHA'].forEach((t, i) => tulis(c, t, W / 2, D * (0.25 + i * 0.27), D * 0.22, '#f7f6f0', '800', undefined, W * 0.88)); });
    K('#e6e2d6', -3.5, 0, -24.5, 2.4, 0.3, 2.4); K('#d3cfc2', -3.5, 0.3, -24.5, 1.5, 0.3, 1.5); bendera(Q, -3.5, 0.5, -24.5, 10, 0.2);
    papan(T, 15, 2.6, -23, 6.02, -38.0, (c, W, D) => { c.clearRect(0, 0, W, D); tulis(c, 'DADAHA YODHA', W / 2, D * 0.56, D * 0.92, '#f1f0e6', '800', undefined, W * 0.97); }, { tembus: true, px: 48, rx: -(PI / 2 - atan2(3.6, 5.8)) });
    for (const [x, z, h] of [[-15, -8, 13], [-28.5, -9, 11], [17.5, -10.5, 14], [33.5, -8, 12], [42, -9.5, 10.5]]) cemara(Q, x, z, h, '#2c5232');
    for (let i = 0; i < 20; i++) { const x = i < 8 ? -38 + i * 3.4 : 11.6 + (i - 8) * 3.4; semak(Q, x, 0.18, -12.2, 0.5 + acak(i) * 0.2, i % 3 ? '#9c3d2c' : '#6f9d3c'); }
    root.add(jadi(F, Q)); T.position.set(F.x, 0, F.z); T.rotation.y = F.h; root.add(T);
    { const q = {}; sosok(q, '#5d6b43', { topi: '#4c5a35', sepatu: '#2a2521' }); const g = jadi({ x: 24.5, z: -3.7, h: 0 }, q); g.position.y = 1.1; g.scale.setScalar(1.35); g.rotation.y = -0.6; T.add(g); }
    return root;
  };
  for (const id in PAGAR) S.buat[id] = () => { const g = new THREE.Group(); g.add(pagar(PAGAR[id])); return g; };
  return S;
}
