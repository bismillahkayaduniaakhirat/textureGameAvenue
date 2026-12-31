/* =========================================================
   Dolan Kediri - kantor pusat Gudang Garam Unit 1, Jalan Mayjend. Sungkono (tepi timur Brantas):
   gedung kaca miring di depan, blok putih dengan helipad di belakang, tritisan merah keliling, kanopi tamu, taman, parkir beratap.
   Denah gedung, helipad, parkir dan dua pintu masuk dari OpenStreetMap; foto hanya acuan bentuk, tinggi gedung perkiraan dari foto.
   Lambang perusahaan sengaja tidak ditiru: hiasan merah di muka kaca adalah bentuk karangan sendiri.
   Bingkai lokal sama dengan landmark.js: +z = depan (barat, ke jalan), +x = kanan pemandang (selatan).
   ========================================================= */
import * as THREE from 'three';
import { G } from './bentuk.js?v=1.13.0';
import { jendela } from './bahan.js?v=1.13.0';
import { mobil3d, hatchGeo, keluargaGeo } from './mobil.js?v=1.13.0';
import { palemRaja } from './kodim.js?v=1.13.0';
const { PI, sin, cos, atan2, hypot, abs, ceil, min } = Math;

const X0 = -556.6, Z0 = -1256.8, HH = atan2(-0.982, 0.19), SS = sin(HH), CC = cos(HH); // tengah tepi depan gedung
const dunia = (l) => { const p = []; for (let i = 0; i < l.length; i += 2) p.push(X0 + l[i] * CC + l[i + 1] * SS, Z0 - l[i] * SS + l[i + 1] * CC); return p; };
const KIRI = -43, KANAN = 50.6, BLK = -88, pagarZ = (x) => 36 - 0.034 * x; // garis pagar depan sejajar jalan
const GERBANG = [-21.5, 32], LG = 4.4; // tengah dua pintu masuk dan setengah lebarnya
const NAMA = 'KANTOR PUSAT GUDANG GARAM UNIT 1';
export const AREA_GG = [
  { id: 'ggdepan', nama: NAMA, jauh: 340, p: dunia([KIRI, -32, KIRI, pagarZ(KIRI) + 0.5, KANAN, pagarZ(KANAN) + 0.5, KANAN, -32]) },
  { id: 'ggbelakang', nama: NAMA, jauh: 340, p: dunia([KIRI, BLK, KIRI, -32, KANAN, -32, KANAN, BLK]) },
];

export function createGG(H) {
  const { bingkai, padat, lingkar, kotak, isi, jadi, datar, semak, bunga, papan, tulis, pohon, bahan, canvasTex, lam, acak, pip, MALAM } = H;
  const S = { potong: () => false, buat: {} }, F = bingkai(X0, Z0, -0.982, 0.19), LAHAN = dunia([KIRI, BLK, KIRI, 38, KANAN, 36, KANAN, BLK]);
  S.potong = (p) => { let x = 0, z = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { x += p[i] / n; z += p[i + 1] / n; } return pip(LAHAN, x, z); };

  const merah = '#d3202b', merah2 = '#c51b26', putih = '#f1f0ea', krem = '#d9d0bd', pita = '#9d968b', atapAbu = '#a9b0b6', biru = '#1f4fa3', gelap = '#1d3a44', rumput = '#6f9f3e', beton = '#c9c6bc';
  // gedung kaca: alas dan puncak (dinding depan dan samping condong ke dalam), lalu blok di belakangnya
  const YA = 4.8, YB = 21.5, AX = 14.2, BX = 12.8, AZ = -2.2, BZ = -3.6, TZ = -30.4, condong = -atan2(AZ - BZ, YB - YA);
  const HUB = 18.4, HB = 19.3;

  /* ---------- benda padat ---------- */
  padat(F, 0, (AZ + TZ) / 2, AX * 2, AZ - TZ, YB); padat(F, 1, -44, 26.4, 28, HUB); padat(F, 0, -68.8, 56.6, 20.6, HB);
  const TIANG = [[-5.1, 15.4], [5.1, 15.4], [-15.1, -1.2], [15.1, -1.2]]; for (const s of [-1, 1]) for (const z of [-11, -20.5, -29.5]) TIANG.push([s * 15.1, z]);
  const TIANG_B = []; for (const s of [-1, 1]) for (const [x, z] of [[29, -57.8], [22, -57.8], [29, -68.5], [29, -79.7]]) TIANG_B.push([s * x, z]);
  for (const [x, z] of [...TIANG, ...TIANG_B]) padat(F, x, z, 0.8, 0.8, 4);
  const RUAS = [[KIRI, GERBANG[0] - LG], [GERBANG[0] + LG, GERBANG[1] - LG], [GERBANG[1] + LG, KANAN]], yawP = Math.atan(0.034);
  for (const [a, b] of RUAS) for (let x = a, L = (b - a) / ceil((b - a) / 30); x < b - 0.1; x += L) padat(F, x + L / 2, pagarZ(x + L / 2), L, 0.6, 2.2, yawP);
  const TEMBOK = []; for (const x of [KIRI, KANAN]) for (let z = BLK; z < pagarZ(x) - 1; z += 30) TEMBOK.push([x, x, z, Math.min(z + 30, pagarZ(x))]); for (let x = KIRI; x < KANAN - 1; x += 31.2) TEMBOK.push([x, x + 31.2, BLK, BLK]);
  for (const [a, b, c, d] of TEMBOK) padat(F, (a + b) / 2, (c + d) / 2, b - a || 0.5, d - c || 0.5, 2.3);
  padat(F, 5, 31, 14.5, 0.9, 1.9); padat(F, 25.4, 33.2, 2.8, 2.8, 3.2); lingkar(F, -9, 29.5, 0.6, 3);
  const PARKIR = [[39, -21, 1], [39, -14.6, 1], [39, -5, 1], [45.6, -17.8, -1], [45.6, -8.2, -1], [45.6, 1.2, -1]]; for (const [x, z] of PARKIR) padat(F, x, z, 4.2, 1.9, 1.4);
  for (let z = -24; z < 5; z += 5.6) padat(F, 42.3, z, 0.5, 0.5, 4);
  const PALEM = [[-34, 28, 8.5], [-30, 14, 9.6], [-35, 2, 8.8], [-30, -10, 9.4], [-35, -22, 8.6], [-31, -34, 9], [-36, -46, 9.6], [-31, -60, 8.4], [-36, -74, 9], [42, 25, 8.2], [46.5, 15, 9.2], [38.5, 11.5, 8.6], [36.4, -31, 9.4], [45, -36, 8.6], [46.5, -50, 9.4], [46.5, -66, 8.8], [-14, 27, 7.6], [19.5, 28, 7.8]];
  for (const [x, z] of PALEM) lingkar(F, x, z, 0.6, 3);
  const POHON = [[-39, 21, 1.5], [-39.4, 8, 1.7], [-39, -15, 1.6], [-39.5, -38, 1.8], [-39, -66, 1.6], [47, 29, 1.3], [47.4, -43, 1.6], [47.4, -58, 1.5], [47.4, -76, 1.7]]; for (const [x, z] of POHON) lingkar(F, x, z, 0.6, 3);

  /* ---------- pembantu gambar ---------- */
  const segi = (...t) => { const v = []; for (let i = 1; i < t.length - 1; i++) v.push(...t[0], ...t[i], ...t[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  // tritisan logam merah: bidang miring sepanjang garis luar p (bagian dalam di sebelah kanan arah jalan), lebar w, sambungan pelat tiap 1,2 m
  const LW = 1.7, Y1 = 4.2, Y2 = 5.9;
  const tritisan = (Q, p) => {
    const n = p.map(([x, z], i) => { const a = p[i - 1], b = p[i + 1], q = [0, 0]; for (const [u, v] of [[a, [x, z]], [[x, z], b]]) if (u && v) { const l = hypot(v[0] - u[0], v[1] - u[1]); q[0] += (v[1] - u[1]) / l; q[1] -= (v[0] - u[0]) / l; } return [x + q[0] * LW, z + q[1] * LW]; });
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b, c, d] = [p[i], p[i + 1], n[i + 1], n[i]], k = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 1.2), t = (u, v, s, y) => [u[0] + (v[0] - u[0]) * s, y, u[1] + (v[1] - u[1]) * s];
      for (let j = 0; j < k; j++) isi(Q, 'polos', segi(t(a, b, j / k, Y1), t(a, b, (j + 1) / k, Y1), t(d, c, (j + 1) / k, Y2), t(d, c, j / k, Y2)), j % 2 ? merah : merah2, 0, 0, 0);
      const yaw = atan2(-(b[1] - a[1]), b[0] - a[0]); kotak(Q, 'polos', '#a8141f', (a[0] + b[0]) / 2, Y1 - 0.14, (a[1] + b[1]) / 2, hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.16, 0.12, yaw);
    }
  };
  const tiang = (Q, x, z, lx = 0.42, lz = 0) => { kotak(Q, 'polos', '#8c6f5c', x, 0, z, 0.75 + lx * 2, 0.75, 0.75 + lz * 2); for (const s of [-1, 1]) isi(Q, 'polos', G.cyl(0.27, 0.27, Y1 - 0.75, 14), putih, x + s * lx, (Y1 + 0.75) / 2, z + s * lz); }; // tiang putih kembar beralas batu
  const blok = (Q, c, x0, x1, y0, y1, z0, z1, m = 'polos') => kotak(Q, m, c, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  const bak = (Q, x0, x1, z0, z1, c = rumput) => { blok(Q, '#e4e1d6', x0, x1, 0, 0.2, z0, z1); blok(Q, c, x0 + 0.2, x1 - 0.2, 0.2, 0.26, z0 + 0.2, z1 - 0.2); };
  const bahanku = () => { const B = bahan(); if (!B.gglampu) { const m = lam({ vertexColors: true, emissive: '#ffdca0', emissiveIntensity: 0 }); MALAM.push(m); B.gglampu = [m, 1]; } return B; };

  // kaca muka gedung: satu gambar = 8 lembar x 8 baris (12 x 5,57 m) dengan satu pita biru tua di bawahnya
  let KACA = null;
  const kaca = () => {
    if (KACA) return KACA; const W = 1024, T = 512, n = 8, r = 8, w = W / n, h = T / r;
    const gambar = (malam) => (g) => {
      g.fillStyle = malam ? '#000' : '#c3d4d8'; g.fillRect(0, 0, W, T);
      for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) {
        const a = acak(i * 13 + j * 7 + 3), bawah = j === r - 1, x = i * w + 3, y = j * h + 3; if (malam) { g.fillStyle = bawah ? '#383838' : acak(i * 3 + (j >> 1) * 11) < 0.42 ? `rgb(${190 + a * 60 | 0},${185 + a * 60 | 0},${170 + a * 60 | 0})` : '#3a3a3a'; g.fillRect(x, y, w - 6, h - 5); continue; }
        const l = g.createLinearGradient(x, y, x + w * 0.5, y + h), t = a * 22 | 0; if (bawah) { l.addColorStop(0, `rgb(${26 + t},${74 + t},${122 + t})`); l.addColorStop(1, `rgb(${20 + t},${60 + t},${104 + t})`); } else { l.addColorStop(0, `rgb(${70 + t},${172 + t},${192 + t})`); l.addColorStop(1, `rgb(${34 + t},${128 + t},${152 + t})`); }
        g.fillStyle = l; g.fillRect(x, y, w - 6, h - 5); if (!bawah && a > 0.9) { g.fillStyle = 'rgba(20,48,58,.6)'; g.fillRect(x, y, w - 6, h - 5); } // jendela terbuka
      }
    };
    const map = canvasTex(W, T, gambar(false)), em = canvasTex(W, T, gambar(true)); for (const t of [map, em]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
    KACA = jendela(lam({ map, emissive: '#ffe0ad', emissiveMap: em, emissiveIntensity: 0 })); MALAM.push(KACA); return KACA;
  };
  const dindingKaca = (root, sisi) => { // sisi: [x0, z0, x1, z1 bawah, x0, z0, x1, z1 atas] berurutan dari kiri pemandang
    const pos = [], uv = [], idx = [];
    for (const [a, b, c, d, e, f, g, h] of sisi) {
      const k = pos.length / 3, L = hypot(c - a, d - b), M = hypot(g - e, h - f), T = (YB - YA) / 3; pos.push(a, YA, b, c, YA, d, g, YB, h, e, YB, f);
      uv.push(-L / 24, 0, L / 24, 0, M / 24, (YB - YA) / T, -M / 24, (YB - YA) / T); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); root.add(new THREE.Mesh(g, kaca()));
  };
  const menyala = (m) => { m.material.emissive.set('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0; MALAM.push(m.material); return m; };
  // jendela sempit tinggi berpasangan di dinding putih; as 'z' = dinding menghadap depan/belakang, 'x' = samping
  const pasang = (Q, u, y, muka, s, as, n) => { for (const e of [-0.62, 0.62]) for (let i = 0; i < 3; i++) { const m = acak(n * 7 + e * 3 + (y | 0)) < 0.4 ? 'gglampu' : 'polos', a = [u + e, y + i * 1.12, muka + s * 0.03], c = i === 1 ? '#4d8794' : '#5b99a5'; as === 'z' ? kotak(Q, m, c, a[0], a[1], a[2], 0.72, 1.04, 0.1) : kotak(Q, m, c, a[2], a[1], a[0], 0.1, 1.04, 0.72); } };

  const palem = (Q, l) => { for (const [x, z, h] of l) palemRaja(isi, Q, x, z, h); };
  const rapi = (Q, x0, x1, z0, z1, n, k) => { for (let i = 0; i < n; i++) semak(Q, x0 + acak(i * 3 + k) * (x1 - x0), 0.2, z0 + acak(i * 7 + k + 2) * (z1 - z0), 0.32 + acak(i + k) * 0.28, ['#9fb43a', '#6f9a35', '#5b8733', '#c2b740'][i % 4]); };
  const tembok = (Q, z0, z1) => { for (const x of [KIRI, KANAN]) { const b = min(z1, pagarZ(x)); blok(Q, putih, x - 0.15, x + 0.15, 0, 2.1, z0, b); blok(Q, merah2, x - 0.22, x + 0.22, 2.1, 2.3, z0, b); } };
  const halaman = (l, y, c, m) => datar(l.map(([a, b]) => F.ke(a, b)), y, c, m), persegi = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  const BAKDEPAN = [[-15.6, -8.4], [8.4, 15.6]]; for (const [a, b] of BAKDEPAN) padat(F, (a + b) / 2, 4.6, b - a, 3.2, 0.9); // bak tanaman di kiri kanan kanopi
  const KOLAM = [18.5, 27, -52, -39]; padat(F, 22.75, -45.5, 9.4, 13.8, 0.5);

  /* ========== muka: gedung kaca, kanopi, taman, pagar ========== */
  S.buat.ggdepan = () => {
    bahanku(); const root = new THREE.Group(), Q = {};
    root.add(halaman([[KIRI, -32], [KIRI, pagarZ(KIRI)], [KANAN, pagarZ(KANAN)], [KANAN, -32]], 0.07, '#8f877c'));
    for (const x of GERBANG) blok(Q, '#8f877c', x - LG, x + LG, 0.02, 0.075, pagarZ(x) - 0.6, pagarZ(x) + 1.6); // sambungan ke trotoar
    // lantai bawah di balik tritisan: dinding krem, jendela, pintu masuk kaca
    blok(Q, '#ded6c6', -AX, AX, 0, YA, TZ, AZ - 0.2); blok(Q, '#8c6f5c', -AX - 0.06, AX + 0.06, 0, 0.7, TZ, AZ - 0.14); blok(Q, '#b7b2a8', -16, 16, 0.02, 0.16, -31, 0.4); blok(Q, '#b7b2a8', -6, 6, 0.02, 0.16, 0.4, 5);
    for (const s of [-1, 1]) { for (const x of [6.9, 10.6]) { blok(Q, putih, s * x - 1.5, s * x + 1.5, 1.1, 3.5, AZ - 0.2, AZ - 0.1); blok(Q, '#5b99a5', s * x - 1.35, s * x + 1.35, 1.25, 3.35, AZ - 0.15, AZ - 0.05, 'gglampu'); } for (let z = -6; z > -29; z -= 4) blok(Q, '#5b99a5', s * AX - 0.08, s * AX + 0.08, 1.25, 3.35, z - 1.2, z + 1.2, z % 8 ? 'polos' : 'gglampu'); }
    blok(Q, '#7d5a3f', -4.2, 4.2, 0.16, 3.7, AZ - 0.2, AZ - 0.05); for (let i = 0; i < 4; i++) blok(Q, '#7fb4bd', -3.95 + i * 2, -2.05 + i * 2, 0.3, 3.45, AZ - 0.1, AZ + 0.02, 'gglampu'); for (const x of [-0.18, 0.18]) blok(Q, '#d8dadb', x - 0.03, x + 0.03, 1, 2.1, AZ + 0.02, AZ + 0.09);
    // tritisan dan kanopi tamu yang menyatu, plafon krem berlampu, kaca atap di atas kanopi
    tritisan(Q, [[-16.3, -30.6], [-16.3, 0], [-6.6, 0], [-6.6, 17], [6.6, 17], [6.6, 0], [16.3, 0], [16.3, -30.6]]);
    blok(Q, krem, -16.2, 16.2, Y1 - 0.08, Y1 - 0.02, -30.6, -0.05); blok(Q, krem, -6.5, 6.5, Y1 - 0.08, Y1 - 0.02, -0.05, 16.9); blok(Q, beton, -14.7, 14.7, 5.4, 5.55, -30.6, -1.6); blok(Q, beton, -5, 5, 5.4, 5.55, -1.6, 15.4);
    blok(Q, '#dfe5e6', -2.6, 2.6, 5.5, 5.85, 4.2, 12.2); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) blok(Q, '#3f8fa3', s > 0 ? 0.05 : -2.45, s > 0 ? 2.45 : -0.05, 5.8, 5.92, 4.35 + i * 1.95, 6.2 + i * 1.95);
    for (const [x, z] of [[-3.6, 3], [3.6, 3], [-3.6, 8], [3.6, 8], [-3.6, 13], [3.6, 13], [-10, -1.1], [10, -1.1]]) isi(Q, 'gglampu', G.cyl(0.36, 0.36, 0.06, 14), '#fff3d6', x, Y1 - 0.1, z);
    for (const [x, z] of TIANG) abs(x) > 15 && z < -2 ? tiang(Q, x, z, 0, 0.42) : tiang(Q, x, z);

    // hiasan merah di muka kaca: dua bingkai persegi berinti, bentuk karangan sendiri; ikut miring bersama kacanya
    const miring = (c, x0, x1, y0, y1, t) => { const y = (y0 + y1) / 2, h = (y1 - y0) / cos(condong); kotak(Q, 'polos', c, (x0 + x1) / 2, y - h / 2, AZ + (y - YA) / (YB - YA) * (BZ - AZ) + t / 2, x1 - x0, h, t, 0, condong); };
    for (const s of [-1, 1]) { const m = (a, b, c, d) => miring(merah, min(s * a, s * b), Math.max(s * a, s * b), c, d, 0.45); m(0.9, 9.3, 16.4, 18.6); m(0.9, 9.3, 7.2, 9.4); m(0.9, 3.1, 9.4, 16.4); m(7.1, 9.3, 9.4, 16.4); m(4.3, 5.9, 11.7, 14.1); }
    // hiasan biru di tepi atap: balok panjang berujung naik, tugu tengah dengan panel
    blok(Q, biru, -9.6, 9.6, YB - 0.75, YB + 0.25, BZ - 0.1, BZ + 0.55); for (const s of [-1, 1]) { kotak(Q, 'polos', biru, s * 10.75, YB - 0.42, BZ + 0.22, 2.6, 0.95, 0.65, 0, 0, s * 0.3); kotak(Q, 'polos', biru, s * 12.6, YB + 0.05, BZ + 0.22, 1.7, 0.8, 0.65, 0, 0, s * 0.12); }
    { const g = segi([-2.7, 0, 0], [2.7, 0, 0], [2.1, 3.3, 0], [-2.1, 3.3, 0]); isi(Q, 'polos', g, biru, 0, YB - 1.5, BZ + 1.12); } blok(Q, '#1b458e', -2.1, 2.1, YB - 1.45, YB + 1.75, BZ - 0.3, BZ + 1.1); blok(Q, '#1b458e', -2.7, 2.7, YB - 1.5, YB - 0.6, BZ, BZ + 1.1);
    blok(Q, '#e8ecec', -1.35, 1.35, YB - 0.7, YB + 1, BZ + 1.1, BZ + 1.18); blok(Q, gelap, -1.2, 1.2, YB - 0.55, YB + 0.85, BZ + 1.15, BZ + 1.21);
    // atap datar, dinding tepi, lempeng tinggi, mesin pendingin
    blok(Q, atapAbu, -BX, BX, YB - 0.1, YB + 0.05, TZ, BZ); for (const s of [-1, 1]) blok(Q, '#8b9298', s * BX - 0.25, s * BX + 0.25, YB - 0.25, YB + 0.75, TZ, BZ); blok(Q, '#8b9298', -BX, BX, YB - 0.25, YB + 0.55, BZ - 0.35, BZ); blok(Q, '#8b9298', -BX, BX, YB - 0.25, YB + 0.75, TZ, TZ + 0.3);
    blok(Q, '#b4bbc1', -7.4, 7.4, YB, YB + 1.1, -25, -11); blok(Q, '#9ca4aa', 1, 2.6, YB + 1.1, YB + 2, -21, -19.4); blok(Q, '#e3e3de', 9.4, 11, YB, YB + 1.1, -28, -26); isi(Q, 'polos', G.cyl(0.05, 0.05, 5, 6), '#e6e8e8', 11.6, YB + 2.5, -8);
    // layar besar berbingkai merah di atap
    for (const x of [-3, 3]) { kotak(Q, 'polos', '#d5d8d8', x, YB, -8.2, 0.4, 1.9, 0.4); kotak(Q, 'polos', '#b9bebe', x, YB, -9.6, 0.25, 4.6, 0.25, 0, 0.3); } blok(Q, merah, -5.9, 5.9, YB + 1.6, YB + 7.5, -8.7, -7.7);

    // taman depan: bak di kiri kanan kanopi, rumput di antara dua pintu masuk, jalur hijau samping
    for (const [a, b] of BAKDEPAN) { bak(Q, a, b, 3, 6.2); rapi(Q, a + 0.7, b - 0.7, 3.6, 5.6, 16, a); bunga(Q, a + 0.4, b - 0.4, 5.6, 6, 0.36, 22, '#e2572f'); }
    for (const [a, b, c, d] of [[-16, 26.5, 21.5, 33.8], [KIRI + 0.3, -27, -32, 36.2], [36.8, KANAN - 0.3, 9, 33.6], [KANAN - 1.5, KANAN - 0.3, -32, 9]]) bak(Q, a, b, c, d);
    for (const [x, z] of [[-3, 25.5], [6, 25], [14.5, 25.6]]) { isi(Q, 'polos', G.cyl(1.7, 1.7, 0.1, 22), '#7a5a3c', x, 0.28, z); for (let i = 0; i < 10; i++) semak(Q, x + cos(i / 10 * PI * 2) * 1.35, 0.25, z + sin(i / 10 * PI * 2) * 1.35, 0.3, '#a9b83c'); semak(Q, x, 0.25, z, 0.7, '#5b8733'); }
    rapi(Q, -14, 24, 32.4, 33.2, 40, 3); rapi(Q, 38, 49, 27, 32, 14, 6); rapi(Q, -41, -29, 29, 33, 14, 9);
    // tembok nama, tiang bendera, pos jaga
    blok(Q, '#8c6f5c', -2.2, 12.2, 0.2, 0.55, 30.5, 31.5); blok(Q, putih, -2, 12, 0.55, 1.85, 30.7, 31.3); blok(Q, merah, -2.2, 12.2, 1.85, 2, 30.6, 31.4);
    isi(Q, 'polos', G.cyl(0.05, 0.09, 9.5, 8), '#eef0ee', -9, 4.95, 29.5); blok(Q, '#c9c6bc', -9.6, -8.4, 0.2, 0.6, 28.9, 30.1); blok(Q, '#d3222a', -8.95, -6.8, 8.85, 9.55, 29.48, 29.53); blok(Q, '#fbfaf6', -8.95, -6.8, 8.15, 8.85, 29.48, 29.53);
    blok(Q, putih, 24.2, 26.6, 0, 1, 32, 34.4); blok(Q, '#5b99a5', 24.3, 26.5, 1, 2.3, 32.1, 34.3); for (const x of [24.25, 26.55]) for (const z of [32.05, 34.35]) blok(Q, putih, x - 0.08, x + 0.08, 1, 2.4, z - 0.08, z + 0.08); blok(Q, merah, 23.8, 27, 2.4, 2.65, 31.6, 34.8);
    // pagar merah sepanjang jalan dan pintu geser yang terbuka
    for (const [a, b] of RUAS) {
      const m = (a + b) / 2, L = b - a; kotak(Q, 'polos', putih, m, 0, pagarZ(m), L, 0.6, 0.35, yawP); for (const y of [0.75, 1.95]) kotak(Q, 'polos', merah2, m, y, pagarZ(m), L, 0.09, 0.09, yawP);
      for (let x = a + 0.15; x < b; x += 0.3) kotak(Q, 'polos', merah, x, 0.6, pagarZ(x), 0.1, 1.6, 0.05, yawP); const n = ceil(L / 4); for (let i = 0; i <= n; i++) { const x = a + L * i / n; kotak(Q, 'polos', putih, x, 0, pagarZ(x), 0.45, 2.25, 0.45, yawP); kotak(Q, 'polos', merah2, x, 2.25, pagarZ(x), 0.6, 0.14, 0.6, yawP); }
    }
    tembok(Q, -32, 99);
    // parkir beratap panel surya, zebra cross
    for (let z = -24; z < 5; z += 5.6) { isi(Q, 'polos', G.cyl(0.18, 0.22, 3.5, 10), putih, 42.3, 1.75, z); for (const s of [-1, 1]) kotak(Q, 'polos', '#c9cdd0', 42.3 + s * 3, 3.55, z, 6.2, 0.14, 0.14, 0, 0, s * 0.12); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const u = 1.1 + j * 2.05; kotak(Q, 'polos', (i + j) % 2 ? '#8fa3b5' : '#9bafc0', 42.3 + s * u, 3.68 + u * 0.12, -23.4 + i * 6.1, 1.95, 0.08, 5.95, 0, 0, s * 0.12); }
    for (let i = 0; i < 6; i++) blok(Q, '#f2f2ee', 20.6 + i * 1.6, 21.5 + i * 1.6, 0.06, 0.085, -12.6, -9.8);
    palem(Q, PALEM.filter(([, z]) => z > -32));

    const g = jadi(F, Q); dindingKaca(g, [[-AX, AZ, AX, AZ, -BX, BZ, BX, BZ], [AX, AZ, AX, TZ, BX, BZ, BX, TZ], [-AX, TZ, -AX, AZ, -BX, TZ, -BX, BZ], [AX, TZ, -AX, TZ, BX, TZ, -BX, TZ]]);
    menyala(papan(g, 11, 5.1, 0, YB + 4.55, -7.66, (c, W, T) => { c.fillStyle = '#2b2a2c'; c.fillRect(0, 0, W, T); tulis(c, 'SELAMAT DATANG', W / 2, T * 0.36, T * 0.2, '#f0e6cf', '800', undefined, W * 0.86); tulis(c, 'DI KOTA KEDIRI', W / 2, T * 0.64, T * 0.2, '#f0e6cf', '800', undefined, W * 0.86); }, { px: 48 }));
    menyala(papan(g, 13.6, 1.2, 5, 1.2, 31.32, (c, W, T) => { c.fillStyle = '#f1f0ea'; c.fillRect(0, 0, W, T); tulis(c, NAMA, W / 2, T * 0.55, T * 0.62, '#b3161f', '800', undefined, W * 0.95); }, { px: 72 }));
    PARKIR.forEach(([x, z, s], i) => { const m = mobil3d((i % 2 ? hatchGeo : keluargaGeo)(['#e9e9e6', '#2f3338', '#b9bfc4', '#7d1f25', '#e9e9e6', '#31517d'][i])), [a, b] = F.ke(x, z); m.position.set(a, 0.07, b); m.rotation.y = F.h + s * PI / 2; root.add(m); });
    root.add(g, pohon(POHON.filter(([, z]) => z > -32).map(([a, b, s]) => [...F.ke(a, b), s, 1.3]))); return root;
  };

  /* ========== belakang: leher gedung, blok putih dengan helipad ========== */
  S.buat.ggbelakang = () => {
    bahanku(); const root = new THREE.Group(), Q = {}, X = 28.3, DZ = -58.5, EZ = -79.1;
    root.add(halaman([[KIRI, BLK], [KIRI, -32], [KANAN, -32], [KANAN, BLK]], 0.07, '#8f877c'));
    // leher: dinding putih berpita, atap bertingkat, deretan mesin pendingin
    blok(Q, putih, -12.2, 14.2, 0, HUB - 1.7, DZ, TZ); blok(Q, pita, -12.3, 14.3, HUB - 1.7, HUB, DZ, TZ); blok(Q, pita, -12.28, 14.28, 9.6, 10.6, DZ, TZ); blok(Q, atapAbu, -11.9, 13.9, HUB, HUB + 0.06, DZ, TZ);
    blok(Q, putih, -9, 9, HUB, HUB + 1.6, -56, -41); blok(Q, pita, -9.2, 9.2, HUB + 1.6, HUB + 2.6, -56.2, -40.8); blok(Q, atapAbu, -9, 9, HUB + 2.6, HUB + 2.66, -56, -41); blok(Q, '#d9dcdc', -5, -1.4, HUB + 2.6, HUB + 3.6, -53, -48);
    for (let i = 0; i < 7; i++) { blok(Q, '#e6e6e1', 10.4, 12.2, HUB, HUB + 1.2, -55 + i * 2.2, -53.5 + i * 2.2); isi(Q, 'polos', G.cyl(0.5, 0.5, 0.06, 12), '#5a6063', 11.3, HUB + 1.23, -54.25 + i * 2.2); }
    for (let i = 0; i < 6; i++) for (const y of [2, 6, 12]) { pasang(Q, -34 - i * 4.1, y, -12.2, -1, 'x', i + y); pasang(Q, -34 - i * 4.1, y, 14.2, 1, 'x', i + y + 9); }
    // blok belakang
    blok(Q, putih, -X, X, 0, HB - 2.2, EZ, DZ); blok(Q, pita, -X - 0.12, X + 0.12, HB - 2.2, HB, EZ - 0.12, DZ + 0.12); blok(Q, pita, -X - 0.06, X + 0.06, 10.4, 11.4, EZ - 0.06, DZ + 0.06); blok(Q, '#8c6f5c', -X - 0.06, X + 0.06, 0, 0.7, EZ - 0.06, DZ + 0.06);
    blok(Q, atapAbu, -X + 0.3, X - 0.3, HB, HB + 0.06, EZ + 0.3, DZ - 0.3); for (const s of [-1, 1]) blok(Q, '#cfd0cb', s * X - 0.2, s * X + 0.2, HB, HB + 0.5, EZ, DZ); for (const z of [EZ, DZ]) blok(Q, '#cfd0cb', -X, X, HB, HB + 0.5, z - 0.2, z + 0.2);
    for (const y of [1, 6.4, 12.6]) { for (const x of [16.6, 20, 23.4, 26.2]) for (const s of [-1, 1]) pasang(Q, s * x, y, DZ, 1, 'z', x + s + y); for (let x = -25.5; x < 27; x += 3.9) pasang(Q, x, y, EZ, -1, 'z', x + y); for (let z = EZ + 2.6; z < DZ - 1; z += 3.8) for (const s of [-1, 1]) pasang(Q, z, y, s * X, s, 'x', z + y + s); }
    tritisan(Q, [[14.4, -56.5], [30.4, -56.5], [30.4, -81], [-30.4, -81], [-30.4, -56.5], [-12.4, -56.5]]);
    for (const [a, b, c, d] of [[14.3, 30.3, DZ, -56.6], [-30.3, -12.3, DZ, -56.6], [X, 30.3, -80.9, DZ], [-30.3, -X, -80.9, DZ], [-X, X, -80.9, EZ]]) blok(Q, krem, a, b, Y1 - 0.08, Y1 - 0.02, c, d);
    for (const [x, z] of TIANG_B) tiang(Q, x, z, 0, 0.34);
    // panggung helipad
    for (const x of [-10.5, 4.5]) for (const z of [-75.5, -60.5]) blok(Q, '#cfd0cb', x - 0.3, x + 0.3, HB, HB + 1.3, z - 0.3, z + 0.3); blok(Q, '#9aa0a3', -12, 6, HB + 1.2, HB + 1.5, -77, -59.4); blok(Q, merah, 17, 18.6, HB, HB + 1.2, -72, -70.4);
    // taman samping: kolam di kanan, rumput di kiri, jalur hijau sepanjang tembok
    for (const [a, b, c, d] of [[KIRI + 0.3, -36, BLK + 0.4, -32], [-26, -15, -54.5, -34], [KANAN - 5.6, KANAN - 0.3, BLK + 0.4, -32]]) bak(Q, a, b, c, d);
    { const [a, b, c, d] = KOLAM; blok(Q, '#8b8578', a - 0.5, b + 0.5, 0.05, 0.4, c - 0.5, d + 0.5); blok(Q, '#2f5a4c', a, b, 0.3, 0.43, c, d); for (let i = 0; i < 26; i++) { const t = i / 26 * 4, k = t % 1, e = t | 0; isi(Q, 'polos', G.ball(0.35 + acak(i) * 0.3, 7), i % 2 ? '#8f8a80' : '#777268', [a + k * (b - a), b, b - k * (b - a), a][e], 0.35, [c, c + k * (d - c), d, d - k * (d - c)][e], 0, i); } }
    rapi(Q, -25, -16, -53.5, -35, 30, 11); rapi(Q, KIRI + 1.5, -37.5, BLK + 2, -33, 34, 14);
    blok(Q, putih, KIRI, KANAN, 0, 2.1, BLK - 0.15, BLK + 0.15); blok(Q, merah2, KIRI, KANAN, 2.1, 2.3, BLK - 0.22, BLK + 0.22); tembok(Q, BLK, -32); palem(Q, PALEM.filter(([, z]) => z <= -32));
    const g = jadi(F, Q);
    papan(g, 17.6, 17.2, -3, HB + 1.52, -68.2, (c, W, T) => { // tanda pendaratan umum: lingkaran dan huruf H
      c.fillStyle = '#4c8558'; c.fillRect(0, 0, W, T); c.strokeStyle = '#f0ede0'; c.lineWidth = W * 0.012; c.strokeRect(W * 0.03, T * 0.03, W * 0.94, T * 0.94); c.strokeStyle = '#e3c04e'; c.lineWidth = W * 0.035; c.beginPath(); c.arc(W / 2, T / 2, W * 0.23, 0, 7); c.stroke();
      c.fillStyle = '#e3c04e'; for (let i = 0; i < 4; i++) { c.save(); c.translate(W / 2, T / 2); c.rotate(i * PI / 2); c.fillRect(-W * 0.02, W * 0.25, W * 0.04, W * 0.12); c.restore(); } tulis(c, 'H', W / 2, T * 0.52, T * 0.24, '#f6f4ea');
    }, { rx: -PI / 2, px: 28 });
    root.add(g, pohon(POHON.filter(([, z]) => z <= -32).map(([a, b, s]) => [...F.ke(a, b), s, 1.3]))); return root;
  };

  for (const x of GERBANG) H.pintu.push([...F.ke(x, pagarZ(x) + 2.6), LG + 0.8]);
  return S;
}
