/* =========================================================
   Dolan Kediri - Masjid Agung Kota Kediri, sisi barat Jalan Panglima Besar Sudirman, menghadap alun-alun.
   Letak dan luas lahan, bangunan utama, menara segi delapan dan pos samping dari OpenStreetMap; foto hanya acuan bentuk, tinggi perkiraan dari foto.
   Atapnya tiga tingkat berselang-seling: tingkat 1 dan 3 bersudut ke depan, tingkat 2 sejajar muka.
   Bingkai lokal sama dengan landmark.js: +z = depan (timur, ke jalan), +x = kanan pemandang (utara).
   ========================================================= */
import * as THREE from 'three';
import { G } from './bentuk.js?v=1.13.0';
import { mobil3d, hatchGeo, keluargaGeo } from './mobil.js?v=1.13.0';
const { PI, sin, cos, min, floor, hypot, atan2, ceil, SQRT2 } = Math;

// batas lahan (titik dunia): utara dan selatan mengikuti gang, timur mengikuti trotoar
const UTARA = [[-53, 800], [-51.5, 797.6], [1.5, 805.9], [8.2, 807]], TIMUR = [[8.2, 807], [8.7, 818], [9.3, 825], [10.6, 834], [11.3, 845]], SELATAN = [[11.3, 845], [-4, 846.6], [-14.7, 843.5], [-57.6, 831.7], [-53, 800]];
export const AREA_MASJID = [{ id: 'masjidagung', nama: 'MASJID AGUNG KOTA KEDIRI', jauh: 340, p: [...UTARA, ...TIMUR.slice(1), ...SELATAN.slice(1, -1)].flat() }];

export function createMasjid(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, jadi, datar, semak, papan, tulis, pohon, bahan, canvasTex, lam, pip, MALAM } = H;
  const F = bingkai(-37, 818.5, 0.987, 0.159), S = { buat: {} };
  S.potong = (p) => { let x = 0, z = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { x += p[i] / n; z += p[i + 1] / n; } return pip(AREA_MASJID[0].p, x, z); };
  S.depan = F.ke(4, 30); // titik kumpul di halaman: tujuan misi dan pin tempat
  const putih = '#fbf8ee', krem = '#f1e6c4', hijau = '#1f5a4e', tua = '#17473e', coklat = '#8a4a36', abu = '#8d8f90', emas = '#e2ad35';

  /* ---------- ukuran dan benda padat ---------- */
  const W = 17, LT = 0.9, UNDAK = 5, INTI = 10.5, N = 10, JR = W * 2 / N; // setengah lebar serambi, tinggi lantai, setengah lebar ruang salat, jumlah lengkung tiap sisi
  const MX = -16.9, MZ = 38, GX = 4, GL = 4.2, [, GZ] = F.dari(9, 814); // menara; tengah pintu gerbang dan setengah lebarnya
  const sisi = (x0, x1, z0, z1, h) => padat(F, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, h);
  sisi(-INTI, INTI, -INTI - 3, INTI, 18); lingkar(F, MX, MZ, 4.2, 44); lingkar(F, 0, 25.5, 3.1, 1.4); sisi(12.6, 17.4, 21.4, 25.8, 4);
  sisi(-W - 0.6, -W + 0.6, -W, W, 1.9); sisi(W - 0.6, W + 0.6, -W, W, 1.9); sisi(-W, W, -W - 0.6, -W + 0.6, 1.9);
  const TIANG = []; for (let i = 0; i <= N; i++) { const t = -W + i * JR; TIANG.push([t, W]); if (i && i < N) TIANG.push([t, -W]); if (i < N) TIANG.push([-W, t], [W, t]); }
  const DALAM = []; for (let i = 0; i <= 4; i++) { const t = -13.6 + i * 6.8; DALAM.push([t, 13.6]); if (i < 4) DALAM.push([-13.6, t], [13.6, t]); }
  for (const [x, z] of TIANG) if (z === W) lingkar(F, x, z, 0.6, 5); for (const [x, z] of DALAM) lingkar(F, x, z, 0.6, 5);
  lantai.push({ F, x0: -W, x1: W, z0: -W, z1: W + 0.4, r: 26, y: () => LT }, { F, x0: -W, x1: W, z0: W + 0.4, z1: W + 2.4, r: 26, y: (a, b) => LT / UNDAK * min(UNDAK, floor((W + 2.4 - b) / 0.4) + 1) });
  // pagar keliling, terbuka di gerbang depan
  const PAGAR = [];
  for (const [garis, depan] of [[UTARA, 0], [TIMUR, 1], [SELATAN, 0]]) for (let i = 0; i + 1 < garis.length; i++) {
    const [a, b] = [F.dari(...garis[i]), F.dari(...garis[i + 1])], d = hypot(b[0] - a[0], b[1] - a[1]), n = ceil(d / 12), t = (s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    const potong = depan ? [GX + GL, GX - GL].map((x) => (x - a[0]) / (b[0] - a[0])) : [2, 2];
    let s0 = 0; for (const s1 of [...new Set([...Array.from({ length: n }, (_, k) => (k + 1) / n), ...potong.filter((s) => s > 0 && s < 1)])].sort((p, q) => p - q)) { if ((s0 + s1) / 2 < potong[0] || (s0 + s1) / 2 > potong[1]) PAGAR.push([t(s0), t(s1), depan]); s0 = s1; }
  }
  for (const [a, b, depan] of PAGAR) padat(F, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hypot(b[0] - a[0], b[1] - a[1]), 0.5, depan ? 1.6 : 1.9, atan2(-(b[1] - a[1]), b[0] - a[0]));
  H.pintu.push([...F.ke(GX, GZ + 3.6), GL + 1.4]);
  const MOBIL = [[15.6, 30.2, 0], [15.4, 33.4, 1], [15.2, 36.6, 2]]; for (const [x, z] of MOBIL) padat(F, x, z, 4.2, 1.9, 1.4);
  const POHON = [[-9, 38.4, 1.15, 1.7], [10.6, 41, 1, 1.5], [-22, 22, 1.2, 1.3], [21, 12, 1.1, 1.2]].filter(([x, z]) => pip(AREA_MASJID[0].p, ...F.ke(x, z))); for (const [x, z] of POHON) lingkar(F, x, z, 0.6, 3);

  /* ---------- pembantu gambar ---------- */
  const okta = (r0, r1, h, n = 8) => { const g = new THREE.CylinderGeometry(r1, r0, h, n, 1).toNonIndexed(); g.computeVertexNormals(); return g; };
  // satu tingkat atap: genteng miring, lis tepi, dan plafon hijau yang naik dari dinding ke tepi. miring = 0: sudut ke depan, PI / 4: sejajar muka
  const tingkat = (Q, y, r0, r1, h, rd, putar) => {
    isi(Q, 'genteng', okta(r0, r1, h, 4), '#4d6660', 0, y + h / 2, 0, 0, putar); isi(Q, 'polos', okta(r0 + 0.12, r0 + 0.12, 0.38, 4), tua, 0, y - 0.1, 0, 0, putar);
    isi(Q, 'polos', okta(rd, r0 + 0.02, 1.1, 4), hijau, 0, y - 0.84, 0, 0, putar);
  };
  // satu lengkung serambi selebar JR: bukaan bundar, tepi atas bergelombang
  const lengkung = () => {
    const p = new THREE.Shape(), a = JR / 2, r = a - 0.2, y0 = 3.55, y1 = 5.75; p.moveTo(-a, y0 - 0.5); p.lineTo(-a, y1); for (let i = 1; i <= 10; i++) p.lineTo(-a + i / 10 * JR, y1 + 0.42 * sin(i / 10 * PI)); p.lineTo(a, y0 - 0.5);
    p.lineTo(r, y0 - 0.5); p.lineTo(r, y0); p.absarc(0, y0, r, 0, PI, false); p.lineTo(-r, y0 - 0.5); p.closePath(); return new THREE.ExtrudeGeometry(p, { depth: 0.34, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.17);
  };
  const runcing = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.58); s.quadraticCurveTo(-w / 2, h * 0.85, 0, h); s.quadraticCurveTo(w / 2, h * 0.85, w / 2, h * 0.58); s.lineTo(w / 2, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }); };
  // pola belah ketupat: pita putih menyilang di atas warna dasar
  const ketupat = (dasar, pita, nx, ny, tebal) => canvasTex(512, 512, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 512, 512); c.strokeStyle = pita; c.lineWidth = tebal; const a = 512 / nx, b = 512 / ny; for (let i = -ny; i <= nx + ny; i++) for (const s of [1, -1]) { c.beginPath(); c.moveTo(i * a, s > 0 ? 0 : 512); c.lineTo(i * a + ny * a, s > 0 ? 512 : 0); c.stroke(); } });
  const siapkan = () => { if (!bahan().jendela) { const m = lam({ vertexColors: true, emissive: '#ffc46e', emissiveIntensity: 0 }); MALAM.push(m); bahan().jendela = [m, 1]; } };

  S.buat.masjidagung = () => {
    siapkan(); const root = new THREE.Group(), Q = {}, K = (c, x, y, z, w, h, d, ry = 0, m = 'polos') => kotak(Q, m, c, x, y, z, w, h, d, ry);
    root.add(datar([...UTARA, ...TIMUR.slice(1), ...SELATAN.slice(1, -1)], 0.045, '#a7a59e'), datar([[GX - GL, 40], [GX + GL, 40], [GX + GL, GZ + 2.6], [GX - GL, GZ + 2.6]].map((p) => F.ke(...p)), 0.055, '#a7a59e'));

    /* serambi */
    K('#6d6f73', 0, 0, 0, W * 2 + 0.6, LT, W * 2 + 0.6, 0, 'ubin'); for (let i = 0; i < UNDAK - 1; i++) K(i % 2 ? '#5d5f63' : '#6d6f73', 0, 0, W + 0.3 + (2.1 - i * 0.4) / 2, W * 2, LT / UNDAK * (i + 1), 2.1 - i * 0.4, 0, 'ubin');
    for (const [x, z] of [...TIANG, ...DALAM]) { isi(Q, 'polos', G.cyl(0.2, 0.22, 3.2, 12), putih, x, LT + 1.6, z); isi(Q, 'polos', G.cyl(0.34, 0.38, 0.3, 12), '#d8d2c0', x, LT + 0.15, z); isi(Q, 'polos', G.cyl(0.33, 0.24, 0.2, 12), '#d8d2c0', x, LT + 3, z); isi(Q, 'polos', new THREE.LatheGeometry([[0.2, 0], [0.3, 0.5], [0.55, 1], [1, 1.45], [1.6, 1.7]].map((v) => new THREE.Vector2(...v)), 14), krem, x, LT + 3.15, z); }
    for (let i = 0; i < N; i++) { const t = -W + (i + 0.5) * JR; for (const [x, z, r] of [[t, W, 0], [t, -W, 0], [-W, t, PI / 2], [W, t, PI / 2]]) isi(Q, 'polos', lengkung(), putih, x, LT, z, 0, r); }
    K(krem, 0, 5.72, 0, W * 2 - 0.2, 0.2, W * 2 - 0.2); K('#c9c3b2', 0, 6.7, 0, W * 2 - 0.3, 0.1, W * 2 - 0.3); for (const s of [-1, 1]) { K(tua, 0, 6.62, s * W, W * 2 + 0.7, 0.16, 0.7); K(tua, s * W, 6.62, 0, 0.7, 0.16, W * 2 + 0.7); } // tepi atap serambi
    for (let i = 0; i < 8; i++) isi(Q, 'polos', new THREE.SphereGeometry(0.5, 12, 6, 0, PI * 2, 0, PI / 2), emas, -11.9 + i * JR, 6.78, W - 0.2, 0, 0, 0, 1, 1.1, 0.5);
    for (const s of [-1, 1]) K('#d8d2c0', s * W, LT, 0, 0.16, 0.75, W * 2); K('#d8d2c0', 0, LT, -W, W * 2, 0.75, 0.16); // pagar rendah serambi
    /* ruang salat */
    K(krem, 0, LT, -1.5, INTI * 2, 4.9, INTI * 2 + 3); K('#cdbf98', 0, LT, -1.5, INTI * 2 + 0.1, 0.5, INTI * 2 + 3.1);
    for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) { isi(Q, 'polos', runcing(2.7, 3.9), putih, x, LT, INTI - 0.04); isi(Q, 'polos', runcing(2.3, 3.6), '#5a3423', x, LT, INTI + 0.02); for (const s of [-0.52, 0.52]) K('#73452e', x + s, LT + 0.15, INTI + 0.13, 0.86, 2.3, 0.06); K('#3f2417', x, LT, INTI + 0.15, 0.06, 2.6, 0.06); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { K(coklat, s * INTI, LT + 1, -11 + i * 3.8, 0.14, 2.5, 1.7); K('#fff0c4', s * INTI, LT + 1.12, -11 + i * 3.8, 0.2, 2.26, 1.44, 0, 'jendela'); K(coklat, s * INTI, LT + 1, -11 + i * 3.8, 0.26, 2.5, 0.08); }
    /* tingkat 1: dinding bersudut ke depan dengan pita kaca, lalu atapnya */
    isi(Q, 'polos', okta(13.6, 13.6, 2.6, 4), krem, 0, 7.8, 0); isi(Q, 'jendela', okta(13.68, 13.68, 0.95, 4), '#59605e', 0, 7.75, 0);
    for (let q = 0; q < 4; q++) for (let i = 0; i <= 10; i++) { const a = q * PI / 2, t = i / 10, x = 13.72 * (sin(a) * (1 - t) + sin(a + PI / 2) * t), z = 13.72 * (cos(a) * (1 - t) + cos(a + PI / 2) * t); K(putih, x, 7.2, z, 0.2, 1.1, 0.2, PI / 4); }
    tingkat(Q, 9.6, 17.6, 7, 3.4, 13.7, 0);
    /* tingkat 2: dinding sejajar muka, jendela bundar */
    K(krem, 0, 8.4, 0, 16.6, 6.2, 16.6); K('#d9cda6', 0, 14.2, 0, 16.9, 0.3, 16.9);
    for (let q = 0; q < 4; q++) for (const s of [-5.2, 5.2]) { const a = q * PI / 2, x = sin(a) * 8.3 + cos(a) * s, z = cos(a) * 8.3 - sin(a) * s; isi(Q, 'polos', new THREE.TorusGeometry(0.52, 0.1, 8, 20), '#d9cda6', x, 12.9, z, 0, a); isi(Q, 'polos', G.cyl(0.48, 0.48, 0.1, 18), '#2c3a3a', x, 12.9, z, PI / 2, 0, -a); }
    tingkat(Q, 15.6, 11.9 * SQRT2, 4 * SQRT2, 3, 8.4 * SQRT2, PI / 4);
    /* tingkat 3 */
    K(krem, 0, 17, 0, 8, 2.2, 8, PI / 4); tingkat(Q, 19.9, 8.7, 3.2, 1.7, 5.8, 0);
    /* leher kubah: dua undak, delapan jendela lengkung kuning, kelopak */
    for (const [y, r, h, c] of [[20.8, 3.7, 0.7, krem], [21.5, 3.3, 0.5, putih]]) isi(Q, 'polos', G.cyl(r, r, h, 24), c, 0, y + h / 2, 0);
    isi(Q, 'polos', okta(2.5, 2.5, 2.7), '#5f7c80', 0, 23.3, 0); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, d = 2.5 * cos(PI / 8); isi(Q, 'polos', runcing(1.45, 2.3), putih, sin(a) * d, 22.1, cos(a) * d, 0, a); isi(Q, 'jendela', runcing(1.12, 2.02), '#f4d06a', sin(a) * (d + 0.05), 22.15, cos(a) * (d + 0.05), 0, a); const b = i * PI / 4; isi(Q, 'polos', G.cyl(0.14, 0.18, 2.7, 8), putih, sin(b) * 2.6, 23.3, cos(b) * 2.6); isi(Q, 'polos', new THREE.ConeGeometry(0.42, 1.1, 4), '#2b6f8a', sin(b) * 3, 24.6, cos(b) * 3, 0.5, b, 0); }
    isi(Q, 'polos', G.cyl(3, 2.6, 0.35, 24), putih, 0, 24.6, 0);

    /* menara: alas batu segi delapan berlengkung, badan berjalur, badan berpola ketupat, dua balkon, pucuk */
    const M = (g, c, y, m = 'polos', ...r) => isi(Q, m, g, c, MX, y, MZ, ...r), pada = (g, c, a, d, y, m = 'polos', ry = a) => isi(Q, m, g, c, MX + sin(a) * d, y, MZ + cos(a) * d, 0, ry);
    M(okta(4.5, 4.4, 0.5), '#75777a', 0.25, 'ubin'); M(okta(4.1, 4.05, 4.2), abu, 2.5, 'ubin'); M(okta(4.25, 4.25, 0.35), '#a5a7a7', 4.7, 'ubin'); M(okta(3.95, 3.35, 4), abu, 6.8, 'ubin'); M(okta(3.6, 3.6, 0.4), '#a5a7a7', 8.9, 'ubin');
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, d = 4.08 * cos(PI / 8); pada(runcing(2.3, 3.6), putih, a, d - 0.02, 0.4); pada(runcing(1.7, 3.15), '#2b2d30', a, d + 0.04, 0.4); }
    M(G.cyl(2.5, 2.55, 13.4, 24), '#f3e8cf', 15.8); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; pada(G.flat(0.34, 13.4, 0.14), coklat, a, 2.52, 15.8); }
    const balkon = (y, r, R) => { M(G.cyl(R, r, 0.9, 24), krem, y + 0.45); M(G.cyl(R + 0.08, R + 0.08, 0.3, 24), putih, y + 1.05); for (const h of [1.55, 2]) M(new THREE.TorusGeometry(R - 0.05, 0.045, 6, 28), '#c9c2ae', y + h, 'polos', PI / 2); for (let i = 0; i < 20; i++) pada(G.flat(0.06, 0.9, 0.06), '#c9c2ae', i / 20 * PI * 2, R - 0.05, y + 1.6); };
    balkon(22.3, 2.5, 3.5); balkon(32.4, 2.05, 3.1); M(G.cyl(1.6, 1.65, 4.2, 20), '#dfe3df', 35.4); for (let i = 0; i < 8; i++) { const a = i * PI / 4; pada(runcing(0.75, 2.2), '#5d7f8c', a, 1.6, 33.9); if (i % 2) isi(Q, 'polos', new THREE.CylinderGeometry(0.34, 0.12, 0.6, 10), '#8f9698', MX + sin(a) * 2.7, 34.9, MZ + cos(a) * 2.7, PI / 2, 0, -a); }
    balkon(37.2, 1.55, 2.3); M(G.cyl(0.7, 0.7, 3, 12), '#5f7c80', 39.8); for (let i = 0; i < 8; i++) pada(G.cyl(0.12, 0.14, 2.6, 8), putih, i * PI / 4, 1.2, 39.6); M(G.cyl(1.55, 1.4, 0.4, 20), putih, 41); 
    for (const [x, y, z, k] of [[0, 30.1, 0, 1], [MX, 44.1, MZ, 0.7]]) { isi(Q, 'polos', G.cyl(0.04, 0.12, 2 * k, 8), emas, x, y + 0.6 * k, z); for (const [h, r] of [[0, 0.26], [0.55, 0.18]]) isi(Q, 'polos', G.ball(r * k, 10), emas, x, y + h * k, z); isi(Q, 'polos', new THREE.TorusGeometry(0.3 * k, 0.06 * k, 6, 16, PI * 1.5), emas, x, y + 1.85 * k, z, 0, PI / 2, PI * 0.75); }

    /* halaman */
    isi(Q, 'ubin', okta(3.1, 2.9, 1.3), abu, 0, 0.65, 25.5); isi(Q, 'polos', okta(3.05, 3.05, 0.16), '#b5b6b4', 0, 1.36, 25.5); for (let i = 0; i < 9; i++) semak(Q, sin(i * 0.7) * 1.8, 1.3, 25.5 + cos(i * 0.7) * 1.8, 0.55, i % 2 ? '#7da33a' : '#5d8a35'); semak(Q, 0, 1.3, 25.5, 0.9, '#6f9a35');
    isi(Q, 'polos', G.cyl(0.05, 0.08, 11, 8), '#e4e6e6', 0, 6.8, 25.5); for (const [y, c] of [[11.5, '#d4212b'], [10.85, '#ffffff']]) K(c, 1, y, 25.5, 1.95, 0.65, 0.04);
    // pos samping berlengkung (utara)
    K(krem, 15, 0, 23.6, 4.8, 3.5, 4.4); K(putih, 15, 3.5, 23.6, 5.3, 0.35, 4.9); isi(Q, 'polos', runcing(2.6, 2.9), putih, 15, 0, 25.78); isi(Q, 'polos', runcing(2.1, 2.6), '#5a3423', 15, 0, 25.84); isi(Q, 'polos', runcing(2, 2.7), putih, 12.62, 0, 23.6, 0, -PI / 2); isi(Q, 'polos', runcing(1.5, 2.4), '#5a3423', 12.56, 0, 23.6, 0, -PI / 2);
    /* pagar: depan batu rendah berjeruji, samping tembok putih */
    for (const [a, b, depan] of PAGAR) {
      const d = hypot(b[0] - a[0], b[1] - a[1]), ry = atan2(-(b[1] - a[1]), b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
      if (!depan) { K(putih, x, 0, z, d + 0.1, 1.8, 0.18, ry); K('#c9c3b2', x, 1.8, z, d + 0.2, 0.12, 0.3, ry); continue; }
      K('#7c7f82', x, 0, z, d + 0.1, 0.5, 0.36, ry, 'ubin'); for (const y of [0.62, 1.42]) K('#a9adb0', x, y, z, d, 0.07, 0.07, ry); const n = ceil(d / 0.28); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; K('#a9adb0', a[0] + (b[0] - a[0]) * t, 0.5, a[1] + (b[1] - a[1]) * t, 0.05, 1.05, 0.05, ry); }
      for (const p of [a, b]) K('#8d8f90', p[0], 0, p[1], 0.42, 1.75, 0.42, ry, 'ubin');
    }
    const gb = (x) => { const p = PAGAR.filter((q) => q[2]).flatMap((q) => [q[0], q[1]]).sort((u, v) => Math.abs(u[0] - x) - Math.abs(v[0] - x))[0]; return p; };
    for (const s of [-1, 1]) { const [x, z] = gb(GX + s * GL); K('#8d8f90', x, 0, z, 0.8, 2.6, 0.8, 0, 'ubin'); K(putih, x, 2.6, z, 1, 0.16, 1); isi(Q, 'polos', new THREE.SphereGeometry(0.4, 14, 7, 0, PI * 2, 0, PI / 2), hijau, x, 2.76, z, 0, 0, 0, 1, 1.25, 1); }

    const g = jadi(F, Q); root.add(g);
    // kubah: bentuk bawang, pita putih belah ketupat di atas biru
    const bawang = (r, h) => new THREE.LatheGeometry([[0.9, 0], [1, 0.14], [1.02, 0.28], [0.95, 0.45], [0.78, 0.62], [0.52, 0.78], [0.24, 0.91], [0.07, 0.98], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * h)), 28);
    const kubah = new THREE.Mesh(bawang(2.85, 5.1), lam({ map: ketupat('#2f86a6', '#f4f7f5', 12, 6, 15) })); kubah.position.y = 24.8; g.add(kubah);
    const pucuk = new THREE.Mesh(bawang(1.5, 2.9), lam({ map: ketupat('#2f86a6', '#8fc0cf', 8, 5, 10) })); pucuk.position.set(MX, 41.2, MZ); g.add(pucuk);
    const jala = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 9, 24, 1, true), lam({ map: ketupat('#8a4a36', '#f3e8cf', 12, 9, 17) })); jala.position.set(MX, 28, MZ); g.add(jala);
    // lantai catur di depan tangga, papan nama di pagar
    papan(g, 21, 6, 0, 0.075, 32.4, (c, w, h) => { const n = 28, m = 8; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.fillStyle = (i >> 1) + (j >> 1) & 1 ? '#e9e6dd' : '#77797c'; c.fillRect(i * w / n, j * h / m, w / n + 1, h / m + 1); } }, { rx: -PI / 2, px: 24 });
    { const p = PAGAR.filter((q) => q[2] && (q[0][0] + q[1][0]) / 2 < GX - GL - 3)[0], [a, b] = p, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, ry = atan2(-(a[1] - b[1]), a[0] - b[0]);
      const q = papan(g, 6.4, 1, x + sin(ry) * 0.24, 1.08, z + cos(ry) * 0.24, (c, w, h) => { c.fillStyle = '#1f5a4e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e2ad35'; c.lineWidth = h * 0.05; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); tulis(c, 'MASJID AGUNG KOTA KEDIRI', w / 2, h * 0.55, h * 0.5, '#fff8e6', '800', undefined, w * 0.9); }, { ry, px: 90 });
      const m = q.material; m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0; MALAM.push(m); }
    MOBIL.forEach(([x, z], i) => { const m = mobil3d((i % 2 ? hatchGeo : keluargaGeo)(['#e9e9e6', '#7d1f25', '#b9bfc4'][i])), [a, b] = F.ke(x, z); m.position.set(a, 0.06, b); m.rotation.y = F.h - PI / 2; root.add(m); });
    root.add(pohon(POHON.map(([a, b, s, w]) => [...F.ke(a, b), s, w]))); return root;
  };
  return S;
}
