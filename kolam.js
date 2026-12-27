/* =========================================================
   Dolan Kediri - Taman dan kolam renang Tirtoyoso, serta Pagora.
   Bingkai lokal sama dengan landmark.js: +z = depan, +x = kanan pemandang.
   Garis luar dari OpenStreetMap; susunan di dalamnya mengikuti foto pengunjung sejauh diketahui.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, hypot, atan2 } = Math;

const bk = (x, z, h) => { const s = sin(h), c = cos(h); return { x, z, h, ke: (a, b) => [x + a * c + b * s, z - a * s + b * c], dari: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };
const T = bk(1806, -837, 0.06);      // titik tengah kolam Tirtoyoso; +x ke Jalan Ahmad Yani, +z ke selatan
const TT = bk(1500, -860, 0);        // taman sebelah barat, sejajar sumbu dunia
const PG = bk(2050, -830, -0.187);   // Pagora: -x ke Jalan Ahmad Yani, +z ke selatan
const poli = (F, ...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...F.ke(p[i], p[i + 1])); return o; };

export const AREA_KOLAM = [
  { id: 'tirtoyoso', nama: 'KOLAM RENANG TIRTOYOSO', jauh: 200, p: poli(T, -90, -50, 22, -42.5, 36, -32, 52, -20.5, 66, -10.3, 79.5, -10, 75.5, 13, 62, 13.5, 19, 17, 18.6, 37.6, -13, 37.6, -21, 20, -90, 14) },
  { id: 'tamantirto', nama: 'TAMAN TIRTOYOSO', jauh: 170, p: [1303, -960, 1281, -936, 1271, -886, 1274, -853, 1453, -802, 1477, -780, 1613, -800, 1715, -815.6, 1712, -887.5, 1572, -896, 1479, -912, 1433, -917, 1369, -922, 1317, -943] },
  { id: 'pagora', nama: 'TAMAN WISATA PAGORA', jauh: 200, p: poli(PG, -108.5, -118, -64, -118, -64, -48, -36, -48, -36, 57, -47.5, 58.5, -108.8, 54, -108.8, 86.5, -139.3, 88, -138.4, 33, -108.5, 33) },
  { id: 'pagorasatwa', nama: 'KEBUN BINATANG MINI PAGORA', jauh: 150, p: poli(PG, -64, -118, 129, -117, 129, -48, -64, -48) },
  { id: 'pagoramain', nama: 'ARENA BERMAIN PAGORA', jauh: 160, p: poli(PG, -36, -48, 23, -48, 23, 101, 33, 101, 32.6, 111, -47, 112, -47, 58.5, -36, 57) },
  { id: 'pagorakolam', nama: 'KOLAM RENANG PAGORA', jauh: 180, p: poli(PG, 23, -48, 129, -48, 129.5, 102, 34, 100, 23, 100) },
];

/* ---------- geometri kecil ---------- */
// atap limas terpancung: alas w x d, puncak w2 x d2
function limas(w, d, h, w2, d2) {
  const V = [[-w, 0, d], [w, 0, d], [w, 0, -d], [-w, 0, -d], [-w2, 2 * h, d2], [w2, 2 * h, d2], [w2, 2 * h, -d2], [-w2, 2 * h, -d2]], o = [];
  for (const [a, b, c, e] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]) for (const i of [a, b, c, a, c, e]) o.push(...V[i].map((v) => v / 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.computeVertexNormals(); return g;
}
// bidang datar dari titik lokal [x, z, ...]
const bidang = (p) => { const v = []; for (let i = 0; i < p.length; i += 2) v.push(new THREE.Vector2(p[i], -p[i + 1])); const g = new THREE.ShapeGeometry(new THREE.Shape(v)); g.rotateX(-PI / 2); return g; };
const kotakan = (x0, x1, z0, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
const bulat = (x, z, r, rz = r, n = 40) => { const p = []; for (let i = 0; i < n; i++) p.push(x + cos(i / n * PI * 2) * r, z + sin(i / n * PI * 2) * rz); return p; };
// jalan setapak selebar w menyusuri titik-titik
function jalur(p, w, tutup = false) {
  const n = p.length / 2, L = [], R = [], o = [], N = [];
  for (let i = 0; i < n; i++) {
    const a = tutup ? (i + n - 1) % n : max(0, i - 1), b = tutup ? (i + 1) % n : min(n - 1, i + 1), dx = p[b * 2] - p[a * 2], dz = p[b * 2 + 1] - p[a * 2 + 1], l = hypot(dx, dz);
    let k = w / 2; if (tutup || (i && i < n - 1)) { const ex = p[b * 2] - p[i * 2], ez = p[b * 2 + 1] - p[i * 2 + 1]; k /= max(0.5, (ex * dx + ez * dz) / (hypot(ex, ez) * l)); }
    L.push(p[i * 2] - dz / l * k, p[i * 2 + 1] + dx / l * k); R.push(p[i * 2] + dz / l * k, p[i * 2 + 1] - dx / l * k);
  }
  for (let i = 0; i < (tutup ? n : n - 1); i++) { const j = (i + 1) % n; for (const [S, q] of [[L, i], [L, j], [R, j], [L, i], [R, j], [R, i]]) { o.push(S[q * 2], 0, S[q * 2 + 1]); N.push(0, 1, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
const lengkung = (p, n) => new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(...v))).getSpacedPoints(n);
const pipa = (p, r, n = 20, s = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(...v))), n, r, s);
// papan seluncur terbuka: belahan bawah pipa, dua sisi
function luncur(p, r, n = 22) {
  const C = lengkung(p, n), o = [], M = 7, U = [];
  for (let i = 0; i <= n; i++) { const a = C[max(0, i - 1)], b = C[min(n, i + 1)], l = hypot(b.x - a.x, b.z - a.z) || 1, sx = (b.z - a.z) / l, sz = -(b.x - a.x) / l, B = []; for (let j = 0; j <= M; j++) { const t = PI * (j / M), c = cos(t) * r, d = -sin(t) * r * 0.8; B.push([C[i].x + sx * c, C[i].y + d, C[i].z + sz * c]); } U.push(B); }
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const [a, b, c, d] = [U[i][j], U[i + 1][j], U[i + 1][j + 1], U[i][j + 1]]; o.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.computeVertexNormals(); return g;
}

// palang lengkung: lebar w sepanjang z, naik n di tengah, tinggi t, tebal d; dasar ujungnya di y = 0
function busur(w, n, t, d) {
  const s = new THREE.Shape(), N = 18; for (let i = 0; i <= N; i++) s[i ? 'lineTo' : 'moveTo']((i / N - 0.5) * w, sin(i / N * PI) * n); for (let i = N; i >= 0; i--) s.lineTo((i / N - 0.5) * w, sin(i / N * PI) * n + t);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); g.rotateY(PI / 2); return g;
}

/* ---------- pohon, dibuat ringan karena jumlahnya banyak ---------- */
const gumpal = (r) => new THREE.SphereGeometry(r, 8, 6);
const trembesi = () => { // tajuk lebar seperti payung
  const p = [[G.cyl(0.24, 0.42, 3.4, 7), '#7d6750', 0, 1.7, 0]];
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; p.push([G.cyl(0.09, 0.17, 2.6, 5), '#7d6750', sin(a) * 0.95, 4.1, cos(a) * 0.95, 0.78 * cos(a), 0, -0.78 * sin(a)]); }
  p.push([gumpal(2.3), '#8cba57', 0, 5.7, 0, 0, 0, 0, 1, 0.52, 1]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; p.push([gumpal(1.6), ['#6f9f48', '#7fae4f', '#76a64b'][i % 3], sin(a) * 2.35, 5 + (i % 2) * 0.35, cos(a) * 2.35, 0, a, 0, 1, 0.55, 1]); }
  return merge(p);
};
const ketapang = () => merge([[G.cyl(0.1, 0.2, 6, 7), '#8d7a62', 0, 3, 0], ...[[2.6, 1.9], [3.9, 1.6], [5, 1.2], [5.9, 0.75]].flatMap(([y, r], i) => [[gumpal(r), i % 2 ? '#86b552' : '#74a548', 0, y, 0, 0, i, 0, 1, 0.33, 1], [gumpal(r * 0.6), '#96c25e', r * 0.45 * sin(i * 2), y + 0.25, r * 0.45 * cos(i * 2), 0, 0, 0, 1, 0.42, 1]])]);
const palem = () => { const p = [[G.cyl(0.13, 0.2, 4.4, 7), '#a08a6c', 0, 2.2, 0]]; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; p.push([new THREE.SphereGeometry(1, 6, 4), i % 2 ? '#5f9a43' : '#74ad4e', sin(a) * 0.95, 4.45, cos(a) * 0.95, 0.42, a, 0, 0.22, 0.07, 1.15]); } return merge(p); };

// motor parkir versi ringan, muka ke +z
const motor = (c) => merge([...[-0.62, 0.62].map((z) => [G.cyl(0.27, 0.27, 0.1, 12), '#26282a', 0, 0.27, z, 0, 0, PI / 2]), ...[-0.62, 0.62].map((z) => [G.cyl(0.14, 0.14, 0.12, 8), '#b9bec0', 0, 0.27, z, 0, 0, PI / 2]), [G.flat(0.3, 0.12, 0.62), c, 0, 0.36, 0.08], [G.ball(0.3, 8), c, 0, 0.6, -0.42, 0, 0, 0, 0.6, 0.62, 1.35], [G.flat(0.36, 0.62, 0.1), c, 0, 0.68, 0.44, -0.3], [G.flat(0.26, 0.1, 0.72), '#232527', 0, 0.82, -0.32], [G.cyl(0.035, 0.035, 0.62, 6), '#3a3d3f', 0, 1.05, 0.34, 0, 0, PI / 2], [G.ball(0.1, 7), '#fff6d8', 0, 0.95, 0.46], [G.flat(0.2, 0.06, 0.32), c, 0, 0.56, 0.66], ...[-1, 1].map((s) => [G.ball(0.06, 5), '#3a3d3f', s * 0.27, 1.2, 0.36])]);

/* ---------- binatang: kaki di y = 0, kepala ke +z ---------- */
function kakiempat(c, { l = 1, h = 0.7, r = 0.28, leher = 0.35, kep = 0.16, muka = 0.2, kaki = c, kl = c, perut = c, tambah = [] } = {}) {
  const b = h + r * 0.55, kx = l / 2 + leher * 0.35, ky = b + leher * 0.85, p = [[G.ball(r, 10), c, 0, b, 0, 0, 0, 0, 0.88, 0.95, l / 2 / r * 1.12], [G.ball(r * 0.85, 8), perut, 0, b - r * 0.22, 0, 0, 0, 0, 0.8, 0.8, l / 2 / r]];
  for (const s of [-1, 1]) for (const f of [-1, 1]) p.push([G.cyl(r * 0.24, r * 0.18, h, 6), kaki, s * r * 0.5, h / 2, f * l * 0.36]);
  p.push([G.cyl(r * 0.4, r * 0.55, leher * 1.3, 7), c, 0, (b + ky) / 2 + 0.03, l / 2 - 0.02, 0.5], [G.ball(kep, 9), kl, 0, ky, kx, 0, 0, 0, 0.85, 0.9, 1.1], [G.ball(kep * 0.62, 7), kl, 0, ky - kep * 0.25, kx + muka, 0, 0, 0, 0.85, 0.8, 1.2]);
  for (const s of [-1, 1]) p.push([G.ball(kep * 0.4, 6), kl, s * kep * 0.85, ky + kep * 0.6, kx - 0.04, 0, 0, s * -0.6, 1, 0.6, 0.45], [G.ball(kep * 0.16, 5), '#241c18', s * kep * 0.62, ky + kep * 0.2, kx + kep * 0.75]);
  p.push([G.ball(r * 0.18, 5), c, 0, b + r * 0.2, -l / 2 - r * 0.2]); return { p: [...p, ...tambah.map((f) => f(kx, ky)).flat()], kx, ky };
}
const SATWA = {
  rusa: () => merge(kakiempat('#b0763f', { l: 1.05, h: 0.75, r: 0.25, leher: 0.5, kep: 0.14, perut: '#e6cfa6', tambah: [(kx, ky) => [-1, 1].flatMap((s) => [[G.cyl(0.015, 0.03, 0.5, 5), '#7b5a38', s * 0.14, ky + 0.34, kx - 0.08, -0.2, 0, s * -0.45], [G.cyl(0.012, 0.02, 0.24, 5), '#7b5a38', s * 0.2, ky + 0.42, kx + 0.02, 0.8, 0, s * -0.2]]), () => Array.from({ length: 8 }, (_, i) => [G.ball(0.03, 5), '#f3e4c4', (i % 2 ? 1 : -1) * 0.2, 1.02 - (i % 3) * 0.05, -0.35 + i * 0.1])] }).p),
  kerbau: () => merge(kakiempat('#5b565a', { l: 1.7, h: 0.75, r: 0.48, leher: 0.3, kep: 0.25, muka: 0.28, kaki: '#8b8480', tambah: [(kx, ky) => [-1, 1].map((s) => [pipa([[s * 0.16, ky + 0.16, kx - 0.05], [s * 0.6, ky + 0.2, kx - 0.2], [s * 0.72, ky + 0.42, kx - 0.45]], 0.06, 8, 5), '#cfc4ac'])] }).p),
  beruang: () => merge(kakiempat('#2b2524', { l: 0.95, h: 0.38, r: 0.36, leher: 0.22, kep: 0.23, muka: 0.17, tambah: [(kx, ky) => [[G.ball(0.13, 7), '#d9a765', 0, ky - 0.05, kx + 0.2], [G.ball(0.2, 8), '#e8b04a', 0, ky - 0.35, kx - 0.1, 0.3, 0, 0, 1, 0.6, 0.6]]] }).p),
  babi: () => merge(kakiempat('#6a5648', { l: 0.95, h: 0.34, r: 0.3, leher: 0.12, kep: 0.2, muka: 0.24, tambah: [(kx, ky) => [-1, 1].map((s) => [G.cyl(0.005, 0.025, 0.12, 5), '#f4ecd8', s * 0.09, ky, kx + 0.28, 0.4])] }).p),
  kelinci: (c = '#f4efe6') => merge([[G.ball(0.17, 8), c, 0, 0.16, 0, 0, 0, 0, 0.9, 0.95, 1.25], [G.ball(0.12, 8), c, 0, 0.29, 0.2], [G.ball(0.05, 6), '#ffffff', 0, 0.17, -0.22], ...[-1, 1].flatMap((s) => [[G.ball(0.1, 6), c, s * 0.05, 0.46, 0.16, -0.25, 0, 0, 0.32, 1.2, 0.3], [G.ball(0.018, 5), '#3a2523', s * 0.08, 0.31, 0.29], [G.ball(0.05, 6), c, s * 0.08, 0.04, 0.14, 0, 0, 0, 0.8, 0.6, 1.4]])]),
  merak: () => merge([[G.ball(0.2, 9), '#1f6f73', 0, 0.55, 0, 0, 0, 0, 0.85, 0.9, 1.4], [G.cyl(0.05, 0.1, 0.55, 7), '#2f9a5e', 0, 0.86, 0.24, 0.25], [G.ball(0.08, 7), '#2f9a5e', 0, 1.15, 0.32], [G.cyl(0.001, 0.03, 0.12, 5), '#5b5148', 0, 1.14, 0.43, PI / 2], [G.ball(0.05, 5), '#3f7ee0', 0, 1.28, 0.28, 0, 0, 0, 0.5, 1.4, 0.5], ...[-1, 1].map((s) => [G.cyl(0.018, 0.018, 0.42, 5), '#8b7a62', s * 0.08, 0.21, 0]),
    ...Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 0.27; return [G.ball(0.5, 6), i % 2 ? '#3f9d58' : '#2f8a6c', sin(a) * 0.62, 0.62 + cos(a) * 0.62, -0.32, -0.15, 0, -a, 0.2, 1.35, 0.06]; }), ...Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 0.27; return [G.ball(0.08, 6), i % 2 ? '#f0c043' : '#2c62c4', sin(a) * 1.1, 0.62 + cos(a) * 1.1, -0.31, 0, 0, -a, 1, 1.3, 0.4]; })]),
  kasuari: () => merge([[G.ball(0.38, 9), '#26242b', 0, 0.98, 0, 0, 0, 0, 0.85, 0.85, 1.15], [G.cyl(0.06, 0.11, 0.55, 7), '#2f7fd0', 0, 1.42, 0.36, 0.2], [G.ball(0.1, 7), '#2f7fd0', 0, 1.74, 0.43], [G.ball(0.1, 6), '#a88454', 0, 1.88, 0.4, 0, 0, 0, 0.35, 1, 0.9], [G.cyl(0.004, 0.04, 0.18, 5), '#4a4038', 0, 1.72, 0.57, PI / 2], [G.ball(0.06, 6), '#d8372e', 0, 1.3, 0.5, 0, 0, 0, 0.7, 1.6, 0.6], ...[-1, 1].flatMap((s) => [[G.cyl(0.05, 0.035, 0.7, 6), '#8f866f', s * 0.15, 0.35, 0], [G.flat(0.12, 0.05, 0.26), '#8f866f', s * 0.15, 0.03, 0.06]])]),
  buaya: () => merge([[G.ball(0.3, 9), '#5f6e3d', 0, 0.2, 0, 0, 0, 0, 1, 0.6, 2.8], [G.ball(0.2, 8), '#6b7a45', 0, 0.2, 1.12, 0, 0, 0, 0.95, 0.6, 1.4], [G.ball(0.15, 7), '#6b7a45', 0, 0.16, 1.5, 0, 0, 0, 0.8, 0.45, 2], [G.cyl(0.02, 0.2, 1.5, 7), '#5f6e3d', 0, 0.16, -1.4, -PI / 2], ...[-1, 1].flatMap((s) => [[G.ball(0.05, 5), '#e8c74a', s * 0.1, 0.34, 1.18], [G.ball(0.12, 6), '#56643a', s * 0.32, 0.08, 0.5, 0, 0, 0, 1, 0.5, 1.6], [G.ball(0.12, 6), '#56643a', s * 0.32, 0.08, -0.5, 0, 0, 0, 1, 0.5, 1.6]]), ...Array.from({ length: 9 }, (_, i) => [G.cyl(0.001, 0.05, 0.1, 4), '#4b5932', 0, 0.38 - abs(i - 4) * 0.025, 0.7 - i * 0.22])]),
  owa: () => merge([[G.ball(0.2, 8), '#8d8a88', 0, 0, 0, 0, 0, 0, 0.9, 1.3, 0.8], [G.ball(0.13, 8), '#8d8a88', 0, 0.36, 0.03], [G.ball(0.09, 7), '#2f2a2a', 0, 0.35, 0.11, 0, 0, 0, 1, 0.9, 0.5], ...[-1, 1].flatMap((s) => [[G.cyl(0.04, 0.05, 0.75, 6), '#7f7c7a', s * 0.2, 0.52, 0, 0, 0, s * 0.12], [G.cyl(0.045, 0.05, 0.4, 6), '#7f7c7a', s * 0.12, -0.35, 0.06, 0.4]])]),
  burung: (c, d, k = 1) => merge([[G.ball(0.13 * k, 7), c, 0, 0.17 * k, 0, 0.5, 0, 0, 0.85, 1.4, 0.85], [G.ball(0.085 * k, 7), d, 0, 0.4 * k, 0.05 * k], [G.cyl(0.004, 0.03 * k, 0.1 * k, 5), '#3b332c', 0, 0.38 * k, 0.15 * k, 2], [G.flat(0.09 * k, 0.32 * k, 0.03), c, 0, -0.06 * k, -0.13 * k, 0.4]]),
  gajah: () => merge([[G.ball(0.72, 12), '#8fa9c0', 0, 1.18, -0.1, 0, 0, 0, 0.88, 0.9, 1.15], [G.ball(0.46, 11), '#9ab3c8', 0, 1.62, 0.82], [pipa([[0, 1.5, 1.2], [0, 1.15, 1.5], [0, 1.3, 1.85], [0, 1.85, 2]], 0.12, 12, 7), '#8fa9c0'], ...[-1, 1].flatMap((s) => [[G.ball(0.42, 9), '#7f9ab3', s * 0.52, 1.66, 0.68, 0, s * 0.5, 0, 0.75, 1.05, 0.16], [G.ball(0.045, 5), '#20201f', s * 0.25, 1.78, 1.19], [G.cyl(0.03, 0.05, 0.36, 6), '#fff8e6', s * 0.2, 1.35, 1.26, 1], [G.cyl(0.2, 0.22, 0.75, 8), '#8199b0', s * 0.36, 0.37, 0.42], [G.cyl(0.2, 0.22, 0.75, 8), '#8199b0', s * 0.36, 0.37, -0.55]])]),
  // perahu kayuh berbentuk bebek: badan jingga berbintik, leher kuning
  perahu: () => merge([[G.ball(1, 10), '#e8542c', 0, 0.25, 0, 0, 0, 0, 0.86, 0.5, 1.5], [G.ball(1, 10), '#f7f1e2', 0, 0.12, 0, 0, 0, 0, 0.9, 0.34, 1.54], [G.box(1.05, 0.32, 1.1, 0.1), '#5b3a8c', 0, 0.62, -0.15], [G.box(1.05, 0.55, 0.16, 0.06), '#7b52b5', 0, 0.95, -0.68], [pipa([[0, 0.5, 1.05], [0, 1.05, 1.28], [0, 1.55, 1.1]], 0.2, 10, 8), '#f7c62f'], [G.ball(0.34, 10), '#f7c62f', 0, 1.82, 1.14], [G.ball(0.2, 8), '#f07f1f', 0, 1.74, 1.48, 0, 0, 0, 1, 0.42, 1.1], [G.ball(0.3, 9), '#9a4fb0', 0, 2.03, 1.06, 0, 0, 0, 1, 0.5, 1], [G.ball(0.4, 8), '#d8431f', 0, 0.62, -1.4, 0.7, 0, 0, 0.8, 0.45, 1],
    ...[-1, 1].flatMap((s) => [[G.ball(0.055, 6), '#1c1c1c', s * 0.2, 1.9, 1.4], ...[-0.8, -0.3, 0.25, 0.7].map((z) => [G.ball(0.11, 6), '#ffffff', s * (0.8 - abs(z) * 0.2), 0.42, z, 0, 0, 0, 0.35, 1, 1]), [G.cyl(0.035, 0.035, 1.35, 5), '#f4f1ea', s * 0.62, 1.15, -0.72], [G.cyl(0.035, 0.035, 1.35, 5), '#f4f1ea', s * 0.62, 1.15, 0.5]]), [limas(1.5, 1.6, 0.3, 0.9, 1), '#3fa7d8', 0, 1.82, -0.12]]),
};

export function createKolam(H) {
  const { padat, lingkar, lantai, isi, kotak, jadi, atap, tulis, canvasTex, lam, acak, pip, semak, bunga, solid } = H, S = { buat: {} };
  const TIRTO = AREA_KOLAM[0].p, PAGORA = poli(PG, -108, -119, 131.5, -118, 134.5, 103, 34, 103, 33.4, 113, -48, 113, -48, 59, -109, 55, -109, 90, -141, 90, -141, 40, -109, 40);
  S.potong = (p) => { let x = 0, z = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { x += p[i] / n; z += p[i + 1] / n; } return pip(TIRTO, x, z) || pip(PAGORA, x, z); };

  /* ---------- lantai dan benda padat ---------- */
  const lt = (F, x0, x1, z0, z1, y) => { const [cx, cz] = F.ke((x0 + x1) / 2, (z0 + z1) / 2), w = (x1 - x0) / 2, d = (z1 - z0) / 2; lantai.push({ F: bk(cx, cz, F.h), x0: -w, x1: w, z0: -d, z1: d, y: typeof y === 'function' ? (a, b) => y(a + (x0 + x1) / 2, b + (z0 + z1) / 2) : () => y, r: hypot(w, d) + 1 }); };
  const kena = (F, x0, x1, z0, z1, h = 2) => padat(F, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, h);
  // dek kolam: D = batas luar, A = bibir air. Dua undakan 0,15 m
  const dek = (F, [X0, X1, Z0, Z1], [x0, x1, z0, z1]) => {
    for (const q of [[X0, X1, Z0, z0], [X0, X1, z1, Z1], [X0, x0, z0 - 0.1, z1 + 0.1], [x1, X1, z0 - 0.1, z1 + 0.1]]) lt(F, ...q, 0.3);
    const u = 0.45; for (const q of [[X0 - u, X1 + u, Z0 - u, Z0], [X0 - u, X1 + u, Z1, Z1 + u], [X0 - u, X0, Z0, Z1], [X1, X1 + u, Z0, Z1]]) lt(F, ...q, 0.15);
  };
  const dinding = []; // tembok keliling: [area, bingkai, x0, z0, x1, z1]
  const tembok = (id, F, ...p) => { for (let i = 0; i < p.length - 2; i += 2) { const [a, b, c, d] = p.slice(i, i + 4); dinding.push([id, a, b, c, d]); padat(F, (a + c) / 2, (b + d) / 2, hypot(c - a, d - b) + 0.3, 1.2, 2.2, -atan2(d - b, c - a)); } };
  // pohon disebar acak tetapi tidak menimpa jalan dan bangunan
  const sebar = (n, x0, x1, z0, z1, larang, bnh = 1, jarak = 7) => { const o = []; for (let i = 0; i < n * 14 && o.length < n; i++) { const x = x0 + acak(i * 2.3 + bnh) * (x1 - x0), z = z0 + acak(i * 3.7 + bnh * 5) * (z1 - z0); if (larang.some(([a, b, c, d]) => x > a - 1.4 && x < b + 1.4 && z > c - 1.4 && z < d + 1.4) || o.some((q) => hypot(q[0] - x, q[1] - z) < jarak)) continue; o.push([x, z, 0.9 + acak(i + bnh) * 0.5]); } return o; };
  const batang = (F, L) => { for (const [x, z] of L) padat(F, x, z, 1.2, 1.2, 4); };

  // Tirtoyoso
  const AT = [-10.5, 10.5, -25, 25], DT = [-14, 18, -31.5, 31.5];
  dek(T, DT, AT); lt(T, -10, 10, 25.4, 27.7, 0.42); lt(T, -10, 10, 25.4, 26.6, 0.54);
  const GAZ = [-27, -20.5, -14, -7.5, 12, 18.5, 25].map((z, i) => [16, z, ['#d23c33', '#2f77c9', '#3d9a4c'][i % 3]]);
  for (const [x, z] of GAZ) for (const s of [-1, 1]) padat(T, x + 0.9, z + s * 0.9, 1.2, 1.2, 0);
  kena(T, -8, 14, 32.9, 37); kena(T, -30.5, -24, -14, 19, 3.5);       // loket dan ruang ganti, kedai di barat
  kena(T, 71.2, 76.2, -7.8, -3.4, 3); kena(T, 74.6, 76.6, -2.4, -0.6, 5); kena(T, 74, 76, 10.2, 12, 5); // pos tiket dan kaki gapura
  const PENDOPO = [-71, -27]; for (const s of [-1, 1]) for (const t of [-1, 1]) { padat(T, PENDOPO[0] + s * 9, PENDOPO[1] + t * 8, 1.2, 1.2, 4); padat(T, PENDOPO[0] + s * 3.4, PENDOPO[1] + t * 3, 1.2, 1.2, 5); }
  lt(T, PENDOPO[0] - 10.5, PENDOPO[0] + 10.5, PENDOPO[1] - 9.5, PENDOPO[1] + 9.5, 0.3); lt(T, PENDOPO[0] - 11, PENDOPO[0] + 11, PENDOPO[1] - 10, PENDOPO[1] + 10, 0.15);
  const TB = [35, -15.5]; // tengah kolam bermain anak
  padat(T, TB[0] - 1, TB[1] - 7.5, 3, 3, 4); padat(T, TB[0] + 8, TB[1] - 1.5, 1.2, 1.2, 3);
  lingkar(T, -46, -8, 5.4, 1); // taman kelinci
  const pT = [...sebar(17, -88, 20, -48, 12, [[-84, -58, -39, -15], [-90, -14, -3.5, 5.5], [-44, -20, -20, 2], [-31, 19, -33, 38], [-52, -40, -14, -2], [-22, -13, -40, 20]], 3, 9), [24, -34, 1.2], [22, 13, 1.1], [44, 12.5, 1.2], [60, 11, 1], [58, -11, 1], [48, -20.5, 1.1]];
  const kT = [[21.2, -8, 1], [30, 13, 1], [37, 13.5, 1.1], [52, 12, 1.1], [66, -7.5, 0.8], [-18.5, 28, 1], [-17, 34, 1.1]]; batang(T, [...pT, ...kT]);
  for (const x of [28, 41]) padat(T, x + 4, 10, 9, 2, 1); // parkir motor

  // Taman Tirtoyoso bagian barat
  const TJ = [214, 15, 160, 2, 100, 10, 40, -2, -20, 10, -80, -2, -140, -20, -200, -46, -226, -8], TK = [30, 32]; lingkar(TT, TK[0], TK[1], 26.6, 0, 14.6);
  const PAYUNG = [[92, -6], [-10, -10], [-105, 6], [-165, -10]]; for (const [x, z] of PAYUNG) for (const s of [-1, 1]) for (const t of [-1, 1]) padat(TT, x + s * 1.9, z + t * 1.9, 1.2, 1.2, 0);
  const pB = sebar(46, -222, 208, -56, 74, [[-66, -43, -56, -10], [0, 60, 14, 50], [-110, -90, 28, 40]], 11, 15).filter(([x, z]) => pip(AREA_KOLAM[1].p, 1500 + x, z - 860) && [[0, 4], [4, 0], [0, -4], [-4, 0]].every(([a, b]) => pip(AREA_KOLAM[1].p, 1500 + x + a, z - 860 + b)) && PAYUNG.every(([a, b]) => hypot(a - x, b - z) > 7) && dekat(TJ, x, z) > 4.5 && dekat([-124, -62, -128, -14], x, z) > 4 && dekat([103, 18, 136, 25, 163, 33, 177, 37, 191, 47, 199, 56, 209, 62, 209, 65, 113, 48, 108, 50], x, z) > 4);
  function dekat(p, x, z) { let m = 1e9; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], t = max(0, min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz))); m = min(m, hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t)); } return m; }
  batang(TT, pB);

  // Pagora
  const KP = bk(...PG.ke(74.35, 24.5), PG.h), AP = [-10.2, 10.2, -24.5, 24.5], DP = [-16.5, 16, -31, 31];
  dek(KP, DP, AP); lt(KP, -10, 10, 24.9, 26.6, 0.45);
  for (const [i, w] of [0.45, 0.9, 1.35, 1.8].entries()) lt(PG, 47.6, 56.4 - i * 1.7, 6, 37, 0.3 + w); kena(PG, 45.4, 47.4, 5.4, 37.6, 5); for (let i = 0; i < 6; i++) padat(PG, 56.6, 6.4 + i * 6.04, 1.2, 1.2, 0);
  tembok('pagora', PG, -108, 32.4, -108, -117.6, -64, -117.6); tembok('pagora', PG, -47.4, 57.9, -107.8, 53.6, -107.8, 86, -136.8, 86.8, -136.8, 51.4); tembok('pagora', PG, -136, 36.2, -136, 32.6, -126.8, 32.6); tembok('pagora', PG, -116.4, 32.6, -108, 32.4);
  tembok('pagorasatwa', PG, -64, -117.6, 128.4, -116.6, 128.4, -48); tembok('pagoramain', PG, 22.6, 100.4, 32.2, 100.4, 32.2, 110.6, -46.4, 111.4, -46.4, 58); tembok('pagorakolam', PG, 128.4, -48, 128.8, 101, 34, 99.6, 22.6, 99.4);
  kena(PG, -127, -120, 47.6, 53, 3); for (const z of [36.4, 51.2]) padat(PG, -134.4, z, 2.2, 2.2, 6); // loket dan kaki gerbang
  const PATUNG = [-108, 43.4]; lingkar(PG, ...PATUNG, 4.8, 3); lingkar(PG, -88, 43.4, 3.4, 2, 4.9);
  const KP2 = [-72, -6], RX = 29, RZ = 23, JB = 2.1; // telaga perahu; jembatan melintang arah z di tengahnya
  for (const s of [-1, 1]) { const p = [], a0 = Math.acos(JB / RX); for (let i = 0; i <= 18; i++) { const a = -a0 + i / 18 * a0 * 2; p.push(...PG.ke(KP2[0] + s * cos(a) * RX, KP2[1] + sin(a) * RZ)); } solid.push({ p, h: 0 }); }
  lt(PG, KP2[0] - JB, KP2[0] + JB, KP2[1] - RZ - 1.5, KP2[1] + RZ + 1.5, (a, b) => 1.75 * max(0, 1 - ((b - KP2[1]) / (RZ + 1.2)) ** 2) + 0.05);
  kena(PG, -106, -68, -116, -92, 5); // gedung serbaguna
  const KANDANG = [['RUSA', -60, -40, -114, -91], ['KERBAU', -37, -19, -114, -91], ['BERUANG MADU', -16, 0, -114, -91], ['MERAK HIJAU', 3, 21, -114, -91], ['BUAYA', -60, -43, -73, -53], ['ELANG', -25, -13, -73, -57], ['OWA', -10, 4, -73, -55], ['BABI HUTAN', 7, 22, -73, -55], ['KASUARI', 52, 68, -114, -94], ['KAKATUA', 72, 84, -112, -96]];
  for (const [, a, b, c, d] of KANDANG) kena(PG, a, b, c, d, 2.4); kena(PG, 26, 41, -92, -88, 4); kena(PG, 26, 41, -70, -52, 4); kena(PG, 26, 27.4, -92, -86.4, 4); kena(PG, 26, 27.4, -77.6, -52, 4); // rumah reptil di timur jalan
  // arena bermain
  const PUTAR = [-20, -2], SELUNCUR = [-6, 26], AYUN = [-24, 26], KUDA = [6, -6]; lingkar(PG, ...PUTAR, 2.6, 1); lingkar(PG, ...KUDA, 4.2, 3.6); kena(PG, SELUNCUR[0] - 1.6, SELUNCUR[0] + 1.6, SELUNCUR[1] - 1.6, SELUNCUR[1] + 1.6, 4); for (const s of [-1, 1]) padat(PG, AYUN[0] + s * 3.4, AYUN[1], 1.2, 2.4, 2.4);
  for (const s of [-1, 1]) for (const t of [-1, 0, 1]) padat(PG, -5 + t * 20, -36 + s * 6.6, 1.2, 1.2, 3.4); // pendopo makan
  lt(PG, -9 - 7, -9 + 7, 87.4, 95.6, 0.9); lt(PG, -9 - 2, -9 + 2, 86.2, 87.4, (a, b) => 0.3 * min(3, Math.floor((b - 86.2) / 0.4) + 1)); kena(PG, -16.4, -11.2, 86.6, 88, 0); kena(PG, -6.8, -1.6, 86.6, 88, 0); kena(PG, -16.4, -1.6, 95, 96.2, 3.6);
  kena(PG, -14, 31, 97.6, 107, 3.6); kena(PG, -44, -36, 70, 78, 3.4); // gedung selatan dan kios
  lingkar(PG, 13, 66, 3.6, 3); lingkar(PG, -36, 88, 3.4, 3);   // patung naga dan dinosaurus
  // kompleks kolam
  for (const [a, b] of [[-47, 39.6], [47.4, 99]]) { dinding.push(['pagorakolam', 23, a, 23, b]); kena(PG, 22.4, 23.6, a, b, 2); }
  kena(PG, 25.2, 33, -26, -8, 3.6); kena(PG, 103, 111, 4, 40, 3.6); // kamar ganti
  padat(PG, 38, 30.5, 3, 3, 4); for (const s of [-1, 1]) lingkar(PG, 35 + s * 6.2, 4, 1, 2);
  const L1 = [[-108, -66, -118, -90], [-140, -36, 34, 54], [KP2[0] - RX - 3, KP2[0] + RX + 3, KP2[1] - RZ - 5, KP2[1] + RZ + 5], [-38, -30, -120, 60], [-108, -30, -56, -44], [-95, -82, 36, 51]];
  const pP = [...sebar(12, -105, -41, -86, 52, L1, 5, 9), [-80, 53, 1], [-60, 51.5, 1.1], [-122, 60, 1.1], [-122, 76, 1.2], [-112, 80, 1]], kP = [[-128, 57, 0.9], [-104, 34.5, 0.9], [-46, 36, 1], [-74, 35, 1], [-114, 57, 0.9]]; batang(PG, [...pP, ...kP]);
  const pZ = [...sebar(17, 30, 124, -114, -51, [[24, 43, -94, -50], [50, 86, -116, -90], [22, 126, -87, -77]], 8, 11), [-39, -62, 1.1], [-28.5, -52, 1]]; batang(PG, pZ);
  const pM = [[-14, 14, 1.2], [14, 32, 1.2], [-28, 12, 1.1], [16, 8, 1], [-30, 50, 1.2], [2, 50, 1.3], [17, 51, 1.1], [-38, 64, 1.3], [-24, 82, 1.4], [8, 80, 1.4], [20, 78, 1.3], [-28, 62, 1.2], [6, 62, 1], [24, 92, 1], [-42, 98, 1.2], [-26, 103, 1.2], [-14, -14, 1], [18, -14, 1.1], [-26, -20, 1]]; batang(PG, pM);
  const pK = [...sebar(17, 27, 126, -45, 97, [[24, 46, -28, 50], [44, 95, -10, 60], [100, 114, 0, 44], [24, 58, 38, 50]], 21, 11), [44, 54, 1.1]], kK = [[95, -4, 1], [96, 14, 1.1], [96, 34, 1], [95, 54, 1.1], [44, -4, 1], [57, -11, 1.1], [72, -12, 1.1]]; batang(PG, [...pK, ...kK]);

  S.kolam = [{ id: 'tirtoyoso', nama: 'Kolam Renang Tirtoyoso', F: T, x0: AT[0], x1: AT[1], z0: AT[2], z1: AT[3], y: 0.22, lajur: 6 }, { id: 'pagora', nama: 'Kolam Renang Pagora', F: KP, x0: AP[0], x1: AP[1], z0: AP[2], z1: AP[3], y: 0.22, lajur: 6 }];

  /* ---------- air: ubin dasar bergoyang dan pantulan cahaya, di dalam shader ---------- */
  const uT = { value: 0 }, AIR = {};
  const air = (map, k, kilau) => { const m = lam({ map }); m.onBeforeCompile = (s) => { s.uniforms.uT = uT;
    s.fragmentShader = 'uniform float uT;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = vMapUv * vec2(${k[0].toFixed(3)}, ${k[1].toFixed(3)});
      vec2 w = vec2(sin(q.y * 1.7 + uT * 1.1) + sin((q.x + q.y) * 1.1 - uT * 0.8), cos(q.x * 1.9 - uT) + sin((q.x - q.y) * 1.3 + uT * 0.7));
      diffuseColor *= texture2D(map, vMapUv + w * 0.045 / vec2(${k[0].toFixed(3)}, ${k[1].toFixed(3)}));
      float c1 = abs(sin(q.x * 1.35 + w.x * 0.9 + uT * 0.35)), c2 = abs(sin(q.y * 1.25 + w.y * 0.9 - uT * 0.3));
      diffuseColor.rgb += vec3(0.75, 1.0, 1.0) * ${kilau.toFixed(3)} * pow(1.0 - min(c1, c2), 7.0);`); }; m.customProgramCacheKey = () => 'airkolam' + k + kilau; return m; };
  const ulang = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const airLomba = () => AIR.lomba ??= air(canvasTex(512, 1024, (c) => { // 6 lajur, dasar ubin biru muda
    c.fillStyle = '#45bfd8'; c.fillRect(0, 0, 512, 1024); for (let j = 0; j < 64; j++) for (let i = 0; i < 32; i++) { const v = acak(i * 7 + j * 31); c.fillStyle = v < 0.5 ? `rgba(255,255,255,${v * 0.14})` : `rgba(0,80,130,${(v - 0.5) * 0.14})`; c.fillRect(i * 16, j * 16, 16, 16); }
    c.strokeStyle = 'rgba(225,250,255,.3)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 32; i++) { c.moveTo(i * 16, 0); c.lineTo(i * 16, 1024); } for (let j = 0; j <= 64; j++) { c.moveTo(0, j * 16); c.lineTo(512, j * 16); } c.stroke();
    c.fillStyle = '#17539b'; for (let i = 0; i < 6; i++) { const x = (i + 0.5) * 512 / 6; c.fillRect(x - 4, 44, 8, 936); c.fillRect(x - 17, 44, 34, 8); c.fillRect(x - 17, 972, 34, 8); }
    const l = c.createLinearGradient(0, 0, 512, 0); l.addColorStop(0, 'rgba(6,90,140,.35)'); l.addColorStop(0.05, 'rgba(6,90,140,0)'); l.addColorStop(0.95, 'rgba(6,90,140,0)'); l.addColorStop(1, 'rgba(6,90,140,.35)'); c.fillStyle = l; c.fillRect(0, 0, 512, 1024);
  }), [21, 50], 0.2);
  const airAnak = () => AIR.anak ??= air(ulang(canvasTex(128, 128, (c) => { c.fillStyle = '#5fd0e4'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (acak(i * 4 + j) > 0.6) { c.fillStyle = 'rgba(20,120,190,.16)'; c.fillRect(i * 32, j * 32, 32, 32); } c.strokeRect(i * 32, j * 32, 32, 32); } })), [2, 2], 0.24);
  const airTelaga = () => AIR.telaga ??= air(ulang(canvasTex(128, 128, (c) => { c.fillStyle = '#6f8f57'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(60,95,70,.16)' : 'rgba(160,185,110,.14)'; c.beginPath(); c.ellipse(acak(i) * 128, acak(i + 50) * 128, 22, 7, 0, 0, 7); c.fill(); } })), [9, 9], 0.1);
  const muka = (g, mat, geo, y, k, x = 0, z = 0) => { const p = geo.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / k; u[i * 2 + 1] = -p.getZ(i) / k; } geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData = { noShadow: true, keep: true }; g.add(m); return m; };
  const gabung = (L) => { const q = merge(L.map((p) => [bidang(p), '#fff'])); q.deleteAttribute('color'); return q; };

  /* ---------- perakit ---------- */
  const M4 = new THREE.Matrix4(), MQ = new THREE.Quaternion(), ME = new THREE.Euler(), MP = new THREE.Vector3(), MS = new THREE.Vector3();
  const taruh = (m, i, x, y, z, ry, s = 1, rx = 0) => m.setMatrixAt(i, M4.compose(MP.set(x, y, z), MQ.setFromEuler(ME.set(rx, ry, 0, 'YXZ')), MS.set(s, s, s)));
  const banyak = (g, geo, L, warna) => { const m = new THREE.InstancedMesh(geo, H.bahan().polos[0], L.length); L.forEach(([x, z, s = 1, ry = x * 1.7 + z, y = 0], i) => { taruh(m, i, x, y, z, ry, s); if (warna) m.setColorAt(i, new THREE.Color(warna[i % warna.length])); }); m.computeBoundingSphere(); g.add(m); return m; };
  let CAHAYA = null; const nyala = (g, L) => { if (!CAHAYA) { CAHAYA = lam({ color: '#fff3c9', emissive: '#ffd98a', emissiveIntensity: 0 }); H.MALAM.push(CAHAYA); } const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 9, 7), CAHAYA, L.length); L.forEach(([x, z, , , y], i) => taruh(m, i, x, y, z, 0)); m.computeBoundingSphere(); m.userData.noShadow = true; g.add(m); };
  // semua tulisan satu daerah dalam satu kanvas: [lebar, tinggi, x, y, z, ry, tinggi piksel, gambar]
  const rambu = (g, L) => {
    let x = 0, y = 0, b = 0; const R = L.map(([w, h, , , , , ph]) => { const pw = Math.round(ph * w / h); if (x + pw > 1024) { x = 0; y += b; b = 0; } const r = [x, y, pw, ph]; x += pw + 2; b = max(b, ph + 2); return r; });
    const map = canvasTex(1024, 512, (c) => L.forEach((q, i) => { const [a, d, w, h] = R[i]; c.save(); c.beginPath(); c.rect(a, d, w, h); c.clip(); c.translate(a, d); q[7](c, w, h); c.restore(); })), P = [], U = [], N = [], I = [];
    L.forEach(([w, h, x, y, z, ry], i) => { const [a, d, pw, ph] = R[i], s = sin(ry), c = cos(ry), n = i * 4; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + u * w / 2 * c, y + v * h / 2, z - u * w / 2 * s); N.push(s, 0, c); U.push((a + (u + 1) / 2 * pw) / 1024, 1 - (d + (1 - v) / 2 * ph) / 512); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); const bh = lam({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 }); H.MALAM.push(bh); const m = new THREE.Mesh(q, bh); m.userData.noShadow = true; g.add(m);
  };
  const huruf = (t, dasar, col, t2) => (c, W, Y) => { c.fillStyle = dasar; c.fillRect(0, 0, W, Y); tulis(c, t, W / 2, Y * (t2 ? 0.36 : 0.54), Y * (t2 ? 0.52 : 0.66), col, '800', undefined, W * 0.92); if (t2) tulis(c, t2, W / 2, Y * 0.78, Y * 0.28, col, '700', undefined, W * 0.9); };
  // pagar kawat, sekali gambar per daerah
  const kawat = (g, L) => { const mat = AIR.kawat ??= lam({ side: THREE.DoubleSide, alphaTest: 0.35, map: ulang(canvasTex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.strokeStyle = '#7f8f86'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke(); })) }), P = [], U = [], N = [], I = []; L.forEach(([a, b, c, d, y0, y1], i) => { const l = hypot(c - a, d - b), n = i * 4; P.push(a, y0, b, c, y0, d, c, y1, d, a, y1, b); for (let k = 0; k < 4; k++) N.push((d - b) / l, 0.3, -(c - a) / l); U.push(0, 0, l / 0.4, 0, l / 0.4, (y1 - y0) / 0.4, 0, (y1 - y0) / 0.4); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); const m = new THREE.Mesh(q, mat); m.userData.noShadow = true; g.add(m); };

  const alat = () => {
    const Q = {}, K = (c, ...a) => kotak(Q, 'polos', c, ...a), I = (geo, c, ...a) => isi(Q, 'polos', geo, c, ...a), U = (c, y, ...p) => isi(Q, 'ubin', bidang(p.flat()), c, 0, y, 0);
    const A = { Q, K, I, U, bola: [],
      jalan: (p, w, c = '#c9beb0', tutup) => { isi(Q, 'polos', jalur(p, w + 0.5, tutup), '#e6e0d2', 0, 0.046, 0); isi(Q, 'ubin', jalur(p, w, tutup), c, 0, 0.08, 0); },
      gazebo: (x, z, c, y = 0, w = 2.6, h = 2.3) => { K('#a9826a', x, y, z, w, 0.12, w); for (const a of [-1, 1]) for (const b of [-1, 1]) K('#6b4a34', x + a * (w / 2 - 0.15), y, z + b * (w / 2 - 0.15), 0.14, h, 0.14); I(atap(w + 0.9, w + 0.9, 1.25, 0.01), c, x, y + h, z); I(G.ball(0.1, 6), '#f3e9cf', x, y + h + 1.28, z); for (const a of [-1, 1]) K('#8a5f41', x + a * (w / 2 - 0.35), y + 0.42, z, 0.4, 0.07, w - 0.5); },
      payung: (x, z, c, d = '#ffffff', y = 0) => { I(G.cyl(0.035, 0.035, 2.3, 6), '#e8e4da', x, y + 1.15, z); for (let i = 0; i < 8; i++) I(new THREE.CylinderGeometry(0.04, 1.35, 0.5, 1, 1, false, i * PI / 4, PI / 4), i % 2 ? c : d, x, y + 2.25, z); I(G.cyl(0.5, 0.5, 0.06, 12), '#f4f1ea', x, y + 0.72, z); for (const s of [-1, 1]) K('#e9e5dc', x + s * 0.85, y, z, 0.42, 0.42, 0.42); },
      bangku: (x, z, ry = 0) => { K('#9a6b45', x, 0.4, z, 1.6, 0.07, 0.42, ry); K('#9a6b45', x - sin(ry) * 0.2, 0.62, z - cos(ry) * 0.2, 1.6, 0.3, 0.06, ry); for (const s of [-1, 1]) K('#4a4f50', x + cos(ry) * s * 0.62, 0, z - sin(ry) * s * 0.62, 0.08, 0.4, 0.4, ry); },
      tiang: (x, z, h = 4.2) => { I(G.cyl(0.05, 0.08, h, 7), '#33413d', x, h / 2, z); K('#33413d', x, h - 0.05, z, 1.3, 0.07, 0.09); for (const s of [-1, 1]) A.bola.push([x + s * 0.6, z, 1, 0, h - 0.22]); },
      sampah: (x, z, y = 0) => { I(G.cyl(0.26, 0.22, 0.75, 10), '#ef7d1c', x, y + 0.4, z); I(G.ball(0.27, 9), '#d9660f', x, y + 0.78, z, 0, 0, 0, 1, 0.5, 1); },
      // bangunan sederhana: dinding, lis, pintu, jendela, atap limas genteng; muka = sisi yang berpintu
      rumah: (x, z, w, d, h, c, { lis = '#ffffff', atp = '#a4553a', kaki = '#8d8a80', s = 1, sumbu = 'z', n = 3 } = {}) => {
        K(c, x, 0, z, w, h, d); K(kaki, x, 0, z, w + 0.1, 0.5, d + 0.1); K(lis, x, h - 0.3, z, w + 0.12, 0.3, d + 0.12); isi(Q, 'genteng', atap(w + 1.6, d + 1.6, min(w, d) * 0.32, max(0.02, abs(w - d) * 0.9)), atp, x, h, z, 0, 0, 0); if (d > w) Q.genteng.at(-1).splice(0, 8, atap(d + 1.6, w + 1.6, w * 0.32, (d - w) * 0.9), atp, x, h, z, 0, PI / 2, 0);
        const p = sumbu === 'z' ? w : d; for (let i = 0; i < n * 2 + 1; i++) { const t = (i - n) * p / (n * 2 + 1.6), pin = i % 2, hh = pin ? 2.15 : 1.1, ww = pin ? 1.05 : min(1.5, p / (n * 2 + 2)), yy = pin ? 0 : 1.05; for (const [e, cc, k] of [[0.16, lis, 0.05], [0, pin ? '#6d4a33' : '#5b8797', 0.09]]) if (sumbu === 'z') K(cc, x + t, yy - (pin ? 0 : e / 2), z + s * (d / 2 + k / 2), ww + e, hh + e, k); else K(cc, x + s * (w / 2 + k / 2), yy - (pin ? 0 : e / 2), z + t, k, hh + e, ww + e); }
      },
      tembok: (id, c, garis) => { for (const [q, a, b, e, f] of dinding) if (q === id) { const l = hypot(e - a, f - b), ry = -atan2(f - b, e - a), x = (a + e) / 2, z = (b + f) / 2; K(c, x, 0, z, l, 1.75, 0.18, ry); K(garis, x, 0, z, l, 0.45, 0.24, ry); K('#ffffff', x, 1.75, z, l + 0.1, 0.12, 0.3, ry); for (let i = 0, n = max(1, Math.round(l / 5)); i <= n; i++) { const t = i / n; K('#ffffff', a + (e - a) * t, 0, b + (f - b) * t, 0.34, 2.05, 0.34, ry); } } },
      // kolam lomba beserta deknya: D luar, A air
      kolam: (D, A2, warnaDek, bibir) => {
        const [X0, X1, Z0, Z1] = D, [x0, x1, z0, z1] = A2, B = (c, a, b, e, f, y0, y1) => kotak(Q, 'ubin', c, (a + b) / 2, y0, (e + f) / 2, b - a, y1 - y0, f - e), u = 0.45;
        for (const q of [[X0, X1, Z0, z0], [X0, X1, z1, Z1], [X0, x0, z0, z1], [x1, X1, z0, z1]]) B(warnaDek, ...q, 0, 0.3); for (const q of [[X0 - u, X1 + u, Z0 - u, Z0], [X0 - u, X1 + u, Z1, Z1 + u], [X0 - u, X0, Z0, Z1], [X1, X1 + u, Z0, Z1]]) B('#a98579', ...q, 0, 0.15);
        for (const [w, c, y] of [[1.5, '#c79c8f', 0.335], [0.55, bibir, 0.37]]) for (const q of [[x0 - w, x1 + w, z0 - w, z0], [x0 - w, x1 + w, z1, z1 + w], [x0 - w, x0, z0, z1], [x1, x1 + w, z0, z1]]) { const [a, b, e, f] = q; (w < 1 ? K : (cc, ...r) => kotak(Q, 'ubin', cc, ...r))(c, (a + b) / 2, 0.3, (e + f) / 2, b - a, y - 0.3, f - e); }
        for (const [x, s] of [[x0, -1], [x1, 1]]) K('#5c6b70', x + s * 0.42, 0.37, (z0 + z1) / 2, 0.12, 0.012, z1 - z0); // selokan pinggir
        for (let i = 1; i < 6; i++) { const x = x0 + (x1 - x0) * i / 6, n = 40, l = (z1 - z0) / n; for (let j = 0; j < n; j++) K(j < 4 || j > n - 5 ? '#e23b34' : j % 2 ? '#ffffff' : '#2f6fd0', x, 0.17, z0 + (j + 0.5) * l, 0.13, 0.13, l * 0.86); }
        for (const z of [z0 + 4, z1 - 4]) for (const [x, s] of [[x0, 1], [x1, -1]]) for (const k of [-0.28, 0.28]) I(pipa([[x - s * 0.55, 0.37, z + k], [x - s * 0.45, 1.05, z + k], [x + s * 0.05, 1.1, z + k], [x + s * 0.14, 0.2, z + k]], 0.03, 10, 6), '#dfe6e8'); // tangga besi
      },
      balok: (x, z, y, c, d) => { I(limas(0.62, 0.7, 0.1, 0.56, 0.62), c, x, y + 0.24, z, 0.14); K(d, x, y, z, 0.5, 0.25, 0.55); },
    }; return A;
  };
  const hidup = {}; // yang bergerak, per daerah

  /* ================= TIRTOYOSO ================= */
  S.buat.tirtoyoso = () => {
    const A = alat(), { Q, K, I, U } = A;
    U('#b9b3aa', 0.08, [72, -2.4, 78, -2.4, 77, 9.8, 66, 10, 22, 8, 19, 8, 19, -3, 66, -3]); U('#c4a79c', 0.115, kotakan(20, 74, 2.2, 3.8)); // halaman masuk
    U('#a9a59e', 0.08, kotakan(26, 50, 8.6, 11.6)); A.jalan([-22, -17.5, -34, -17, -39, -6, -46, 1, -56, 2, -90, -2], 3.4); A.jalan([-58, 2, -64, -8, -68, -17], 3); A.jalan([-22, -14, -21, -34, -48, -40, -60, -34], 2.4); U('#b9b3aa', 0.08, kotakan(-24, -14.5, -16, 32));
    A.kolam(DT, AT, '#b4b1ab', '#eef3f2');
    // start: undakan kuning bersisi hitam, balok hijau bernomor; ujung seberang balok toska dan tembok merah rendah
    for (const [z0, z1, y0, y1] of [[25.6, 27.7, 0.3, 0.42], [25.6, 26.6, 0.42, 0.54]]) { K('#1f2326', 0, y0, (z0 + z1) / 2, 20, y1 - y0 - 0.02, z1 - z0); K('#f5c81e', 0, y1 - 0.025, (z0 + z1) / 2, 20.04, 0.03, z1 - z0 + 0.03); }
    for (let i = 0; i < 6; i++) { const x = AT[0] + (i + 0.5) * 3.5; A.balok(x, 26, 0.54, '#7ccb5b', '#3f8a3d'); A.balok(x, -25.9, 0.3, '#8fd9cf', '#4ea79c'); } K('#b8392f', 0, 0.3, -30.8, 25, 0.75, 0.3); K('#e8e2d4', 0, 1.05, -30.8, 25.1, 0.08, 0.36);
    for (const [x, z, c] of GAZ) A.gazebo(x + 0.4, z, c, 0.3, 2.2); for (const [i, z] of [-17.3, -10.8, 15.2, 21.8].entries()) A.payung(15.2, z, i % 2 ? '#2f6fc4' : '#b32f35', '#ffffff', 0.3);
    for (const [a, b] of [[-31.5, -3.2], [9.2, 31.5]]) { for (const y of [0.55, 1.25]) K('#23282a', 17.9, y, (a + b) / 2, 0.05, 0.05, b - a); for (let z = a; z <= b + 0.01; z += (b - a) / Math.round((b - a) / 0.5)) K('#23282a', 17.9, 0.3, z, 0.035, 1.05, 0.035); }
    for (const [x, z] of [[-13, -20], [-13, 10], [12.6, 3]]) A.sampah(x, z, 0.3); for (const [x, z] of [[-13.4, -28], [-13.4, 28], [17.4, 30.6], [17.4, -30.6]]) { I(G.cyl(0.06, 0.09, 6, 8), '#6c7375', x, 3.3, z); K('#e9ecec', x, 6.2, z, 0.9, 0.35, 0.3, 0, 0.5); }
    { const x = -12.9, z = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) K('#e6e2d8', x + a * 0.5, 0.3, z + b * 0.5, 0.09, 2, 0.09); K('#f5c81e', x, 1.9, z, 1.2, 0.09, 1.2); K('#d23c33', x - 0.5, 2, z, 0.09, 0.7, 1.1); for (let i = 1; i < 5; i++) K('#e6e2d8', x + 0.52, 0.3 + i * 0.36, z, 0.06, 0.06, 1); } // kursi penjaga kolam
    K('#6c7375', -13.82, 0.3, 21, 0.08, 0.9, 0.08); K('#6c7375', -13.8, 0.7, 21, 0.06, 0.5, 0.66);
    // loket kolam di selatan, kedai dan ruang ganti di barat
    A.rumah(3, 35, 22, 4, 3.3, '#f2ead8', { s: -1, lis: '#2f77c9', n: 4 }); A.rumah(-27.2, 2.5, 6.4, 33, 3.3, '#f4ecd6', { sumbu: 'x', lis: '#3d9a4c', n: 6 }); for (let i = 0; i < 7; i++) K('#7a5236', -22.6, 0, -11.5 + i * 4.7, 0.14, 2.7, 0.14); isi(Q, 'genteng', G.flat(2.6, 0.1, 33.5), '#a4553a', -23.4, 2.9, 2.5, 0, 0, -0.22);
    // gapura masuk di Jalan Ahmad Yani (bentuknya perkiraan): dua tiang bata, atap limas bersusun
    for (const z of [-1.5, 11]) { kotak(Q, 'bata', '#b5603f', 75.3, 0, z, 1.5, 4.6, 1.5); K('#efe4cb', 75.3, 0, z, 1.8, 0.5, 1.8); K('#efe4cb', 75.3, 4.5, z, 1.8, 0.3, 1.8); K('#efe4cb', 75.3, 2.4, z, 1.6, 0.2, 1.6); }
    K('#6b4630', 75.3, 4.8, 4.75, 0.7, 1.5, 14.4); K('#e7b63c', 75.3, 6.22, 4.75, 0.8, 0.1, 14.5); isi(Q, 'genteng', limas(2.6, 16.4, 0.7, 1.7, 12.6), '#8a4a34', 75.3, 6.3, 4.75); K('#efe4cb', 75.3, 6.95, 4.75, 1.3, 0.45, 11.4); isi(Q, 'genteng', atap(13.6, 2.3, 1.3, 9.6), '#8a4a34', 75.3, 7.35, 4.75, 0, PI / 2);
    for (const z of [0.1, 9.4]) I(G.ball(0.3, 8), '#e7b63c', 75.3, 8.72, z); A.rumah(73.7, -5.6, 5, 4.2, 3, '#f2ead8', { sumbu: 'x', lis: '#2f77c9', n: 1 });
    for (const [x, z, w] of [[56, -5.5, 14], [30, -4.4, 14]]) { K('#d8d2c4', x, 0, z, w, 0.42, 1.2); K('#6b4b32', x, 0.42, z, w - 0.25, 0.04, 0.95); for (let i = 0; i < w / 1.1 - 1; i++) semak(Q, x - w / 2 + 0.8 + i * 1.1, 0.4, z, 0.45, i % 2 ? '#7da645' : '#93b84f'); bunga(Q, x - w / 2 + 0.3, x + w / 2 - 0.3, z + 0.2, z + 0.5, 0.75, 16, '#e2467a'); }
    // kolam bermain anak: dasar bermotif bunga, menara ember, seluncuran, rumah-rumahan, ulat penyembur
    const [bx, bz] = TB, R = bulat(bx, bz, 11, 8.6); U('#a9a39b', 0.08, bulat(bx, bz, 14, 10.6)); I(jalur(R, 0.7, true), '#17478f', 0, 0.3, 0); { const q = bulat(bx, bz, 11.35, 8.95); for (let i = 0; i < 40; i++) { const a = i * 2, b = (i * 2 + 2) % 80, l = hypot(q[b] - q[a], q[b + 1] - q[a + 1]); K('#2f73c4', (q[a] + q[b]) / 2, 0, (q[a + 1] + q[b + 1]) / 2, l + 0.05, 0.3, 0.1, -atan2(q[b + 1] - q[a + 1], q[b] - q[a])); } }
    for (const [x, z, c, r] of [[-5, 3.6, '#e5483b', 1.3], [1.5, 5, '#f39a2b', 1.1], [6, 3.4, '#f5cf32', 1.2], [-7.4, -1.5, '#f5cf32', 1.1], [3.4, -4.8, '#e5483b', 1], [-1.8, 0.9, '#f39a2b', 1.2]]) { for (let i = 0; i < 6; i++) I(new THREE.CircleGeometry(r * 0.42, 10), c, bx + x + sin(i * PI / 3) * r * 0.6, 0.25, bz + z + cos(i * PI / 3) * r * 0.6, -PI / 2); I(new THREE.CircleGeometry(r * 0.34, 10), '#ffffff', bx + x, 0.285, bz + z, -PI / 2); }
    const hijau = '#54a84a', mx = bx - 1, mz = bz - 7.5;
    for (const a of [-1.3, 1.3]) for (const b of [-1.3, 1.3]) { I(G.cyl(0.13, 0.13, 4.4, 8), hijau, mx + a, 2.2, mz + b); for (const y of [0.9, 1.9, 2.9]) I(G.cyl(0.155, 0.155, 0.08, 8), '#3d7f38', mx + a, y, mz + b); } K('#f08a24', mx, 1.9, mz, 3, 0.14, 3); for (const s of [-1, 1]) { K('#f5cf32', mx + s * 1.4, 2.5, mz, 0.06, 0.08, 2.6); K('#f5cf32', mx, 2.5, mz - 1.4, 2.6, 0.08, 0.06); } I(atap(4, 4, 1.4, 0.01), '#e5483b', mx, 4.4, mz); K('#f08a24', mx, 4.3, mz, 3.2, 0.16, 0.2);
    I(luncur([[mx + 1.5, 2.15, mz + 0.4], [mx + 3.2, 1.9, mz + 1.2], [mx + 4.6, 1.5, mz + 3], [mx + 3.6, 1.05, mz + 4.8], [mx + 1.8, 0.6, mz + 5], [mx + 0.6, 0.42, mz + 4.6]], 0.5), '#e8532d'); I(pipa([[mx - 1.5, 2.6, mz], [mx - 3.4, 2.4, mz + 0.6], [mx - 4.6, 1.8, mz + 2.4], [mx - 4.2, 1.1, mz + 4.4], [mx - 2.8, 0.65, mz + 5.6]], 0.5, 22, 9), '#f5cf32'); // seluncuran jingga dan pipa kuning
    for (const [i, s] of [-1, 1].entries()) { I(G.cyl(0.1, 0.1, 3.4, 8), hijau, bx + 3 + s * 2.4, 1.7, bz - 1); if (!i) { I(G.cyl(0.08, 0.08, 5, 8), '#f08a24', bx + 3, 3.3, bz - 1, 0, 0, PI / 2); for (let k = 0; k < 6; k++) I(G.cyl(0.26, 0.17, 0.4, 9), ['#e5483b', '#2f77c9', '#f5cf32', '#54a84a', '#e2467a', '#f08a24'][k], bx + 1.1 + k * 0.76, 2.9, bz - 1, 0.35); } }
    for (const [x, z, c, d] of [[-8, 1.8, '#f5cf32', '#54a84a'], [8, -1.5, '#f3a6c4', '#8a4fa8']]) { for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) K(c, bx + x + a, 0, bz + z + b, 0.16, 1.9, 0.16); K(c, bx + x, 0.95, bz + z, 1.8, 0.1, 1.8); K(c, bx + x, 1.0, bz + z - 0.8, 1.6, 0.8, 0.08); I(atap(2.5, 2.5, 1.1, 0.01), d, bx + x, 1.9, bz + z); } // rumah-rumahan
    for (let i = 0; i < 11; i++) { const a = i / 10 * PI; I(G.ball(0.36, 9), i % 2 ? '#8ed05a' : '#54a84a', bx + 0.8 + cos(a) * 1.5, 0.25 + sin(a) * 1.7, bz + 3); } I(G.ball(0.44, 10), '#8ed05a', bx + 2.5, 0.5, bz + 3); for (const s of [-1, 1]) I(G.ball(0.08, 6), '#1c1c1c', bx + 2.85, 0.65, bz + 3 + s * 0.17);
    for (const [x, z, c] of [[-4.6, -3.4, '#e2467a'], [7, 2.8, '#f39a2b']]) { I(G.cyl(0.07, 0.07, 2.4, 7), hijau, bx + x, 1.2, bz + z); for (let i = 0; i < 6; i++) I(G.ball(0.3, 7), c, bx + x + sin(i * PI / 3) * 0.42, 2.45, bz + z + cos(i * PI / 3) * 0.42, 0, 0, 0, 1, 0.35, 1); I(G.ball(0.24, 7), '#f5cf32', bx + x, 2.5, bz + z, 0, 0, 0, 1, 0.6, 1); }
    for (const [x, z] of [[-12.6, 3], [-10.5, 7], [12.8, 3]]) A.payung(bx + x, bz + z, '#c9333a', '#c9333a', 0.08);
    // pendopo joglo bertumpang
    { const [x, z] = PENDOPO; kotak(Q, 'ubin', '#c99c7c', x, 0, z, 21, 0.3, 19); kotak(Q, 'ubin', '#a98579', x, 0, z, 22, 0.15, 20); for (let i = -2; i <= 2; i++) for (const t of [-1, 1]) K('#7a4f33', x + i * 4.5, 0.3, z + t * 8, 0.26, 3.1, 0.26); for (const s of [-1, 1]) for (const t of [-0.35, 0.35]) K('#7a4f33', x + s * 9, 0.3, z + t * 8, 0.26, 3.1, 0.26); for (const s of [-1, 1]) for (const t of [-1, 1]) K('#5e3a25', x + s * 3.4, 0.3, z + t * 3, 0.36, 5, 0.36); K('#5e3a25', x, 3.3, z, 18.4, 0.2, 16.4); isi(Q, 'genteng', limas(21.6, 19.6, 1.5, 12, 10.4), '#8a4a34', x, 3.4, z); isi(Q, 'genteng', limas(12, 10.4, 1.1, 7.4, 6), '#97543b', x, 4.95, z); K('#d8b36a', x, 6.02, z, 7, 0.16, 5.6); isi(Q, 'genteng', atap(8, 6.6, 2.5, 3.4), '#8a4a34', x, 6.1, z); for (const s of [-1, 1]) I(G.ball(0.18, 7), '#e7b63c', x + s * 1.7, 8.7, z); }
    // taman kelinci
    { const x = -46, z = -8; I(G.cyl(5.3, 5.4, 0.12, 32), '#8fb551', x, 0.08, z); for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; K(i % 2 ? '#f4f1ea' : '#f3a6c4', x + sin(a) * 5.2, 0, z + cos(a) * 5.2, 1.0, 0.85, 0.07, a); } K('#e9d3a5', x, 0.1, z - 2, 2.2, 1.1, 1.4); I(atap(2.8, 2, 0.8, 2.8), '#d23c33', x, 1.2, z - 2); K('#4a3428', x, 0.1, z - 1.28, 0.6, 0.65, 0.04); A.bangku(x + 7.4, z + 3, -PI / 2); }
    for (const [x, z] of [[-41, 3], [-62, 4.5], [-80, 2], [66, -4.5], [48, 8.6], [24, -5.5], [-22, 26]]) A.tiang(x, z); for (const [x, z, a] of [[-52, -1.5, 0], [-54, 5, PI], [-76, -5, 0]]) A.bangku(x, z, a); for (const x of [-30, -42, -66, -84]) { K('#d8d2c4', x, 0, 6.2, 5, 0.35, 1.5); bunga(Q, x - 2.3, x + 2.3, 5.6, 6.8, 0.42, 26, ['#e2467a', '#f7c53d', '#ffffff'][abs(x) % 3]); }
    ['#c8322c', '#2f3338', '#f3ead2', '#2c6fae', '#7fb352', '#f3ead2', '#c8322c', '#2f3338'].forEach((c, i) => isi(Q, 'polos', motor(c), '#fff', 28.6 + i * 1.15 + (i > 3 ? 9 : 0), 0.08, 10, 0, PI));
    const g = jadi(T, Q); nyala(g, A.bola); muka(g, airLomba(), (() => { const p = new THREE.PlaneGeometry(21, 50); p.rotateX(-PI / 2); return p; })(), 0.22, 1).geometry.setAttribute('uv', new THREE.PlaneGeometry(21, 50).attributes.uv); muka(g, airAnak(), gabung([R]), 0.215, 2);
    rambu(g, [[12.4, 1.2, 75.68, 5.53, 4.75, PI / 2, 78, huruf('TAMAN WISATA TIRTOYOSO', '#6b4630', '#ffdf7a')], [12.4, 1.2, 74.92, 5.53, 4.75, -PI / 2, 78, huruf('SAMPAI JUMPA LAGI', '#6b4630', '#ffdf7a')], [6, 0.75, 3, 2.86, 32.78, PI, 56, huruf('KOLAM RENANG TIRTOYOSO', '#2f77c9', '#ffffff')], [1.8, 0.5, 76.28, 2.62, -5.6, PI / 2, 44, huruf('LOKET', '#2f77c9', '#ffffff')], [2.6, 0.5, -46, 1.2, -2.72, 0, 44, huruf('TAMAN KELINCI', '#f4f1ea', '#c43f77')], [4.4, 0.6, -23.95, 2.45, 2.5, PI / 2, 44, huruf('KEDAI & RUANG GANTI', '#3d9a4c', '#ffffff')],
      [0.6, 0.45, -13.75, 0.95, 21, PI / 2, 60, huruf('1,5 m', '#ffffff', '#c8322c')], ...Array.from({ length: 6 }, (_, i) => [0.36, 0.22, AT[0] + (i + 0.5) * 3.5, 0.68, 26.29, 0, 48, (c, W, Y) => { c.fillStyle = '#7ccb5b'; c.fillRect(0, 0, W, Y); tulis(c, String(i + 1), W / 2, Y * 0.55, Y * 0.95, '#1a1f1a'); }])]);
    banyak(g, trembesi(), pT); banyak(g, ketapang(), kT);
    const kl = banyak(g, SATWA.kelinci('#ffffff'), Array.from({ length: 7 }, (_, i) => [-46, -8]), ['#ffffff', '#c9a27a', '#8d8a88', '#f1e3cb']), em = new THREE.Mesh(merge([[G.cyl(0.62, 0.42, 1, 12), '#e5483b', 0, 0.1, 0], [G.cyl(0.64, 0.64, 0.1, 12), '#ffffff', 0, 0.56, 0]]), H.bahan().polos[0]); em.position.set(mx, 5.3, mz + 2.1); g.add(em); hidup.tirtoyoso = { kl, em };
    return g;
  };
  S.buat.tamantirto = () => {
    const A = alat(), { Q, K, I, U } = A; A.jalan(TJ, 3.6); A.jalan([-124, -62, -127, -36, -128, -15], 3); A.jalan([100, 10, 103, 17.5], 3); A.jalan([-20, 10, -8, 30, 8, 46, 30, 51, 52, 46, 62, 30, 58, 14, 46, -1], 2.6);
    const R = bulat(...TK, 26, 14, 48); isi(Q, 'batu', jalur(bulat(...TK, 26.3, 14.3, 48), 1, true), '#c9c4b8', 0, 0.24, 0); { const q = bulat(...TK, 26.8, 14.8, 48); for (let i = 0; i < 48; i++) { const a = i * 2, b = (a + 2) % 96; kotak(Q, 'batu', '#b9b4a8', (q[a] + q[b]) / 2, 0, (q[a + 1] + q[b + 1]) / 2, hypot(q[b] - q[a], q[b + 1] - q[a + 1]) + 0.05, 0.25, 0.12, -atan2(q[b + 1] - q[a + 1], q[b] - q[a])); } }
    PAYUNG.forEach(([x, z], i) => { A.gazebo(x, z, ['#d23c33', '#2f77c9', '#3d9a4c', '#e09a2c'][i], 0, 4.4, 2.6); });
    for (let i = 0; i < TJ.length - 2; i += 2) for (const t of [0.25, 0.75]) { const dx = TJ[i + 2] - TJ[i], dz = TJ[i + 3] - TJ[i + 1], l = hypot(dx, dz), x = TJ[i] + dx * t, z = TJ[i + 1] + dz * t, s = t < 0.5 ? 1 : -1, ox = -dz / l * s, oz = dx / l * s; A.tiang(x + ox * 2.5, z + oz * 2.5); A.bangku(x - ox * 2.7, z - oz * 2.7, atan2(ox, oz)); }
    for (const [x, z, c] of [[70, 2, '#e2467a'], [10, -8, '#f7c53d'], [-50, 11, '#ffffff'], [-110, -18, '#e2467a'], [130, 16, '#f7c53d'], [-180, -26, '#f39a2b']]) { I(G.cyl(2.6, 2.7, 0.3, 24), '#d8d2c4', x, 0.15, z); I(G.cyl(2.4, 2.4, 0.05, 24), '#5d7d3a', x, 0.33, z); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.38 * Math.sqrt(i); I(G.ball(0.13, 5), i < 9 ? '#ffffff' : c, x + sin(a) * r, 0.46, z + cos(a) * r); } semak(Q, x, 0.35, z, 0.4); }
    const g = jadi(TT, Q); nyala(g, A.bola); muka(g, airTelaga(), gabung([R]), 0.2, 9); banyak(g, trembesi(), pB.filter((_, i) => i % 3)); banyak(g, ketapang(), pB.filter((_, i) => i % 3 === 0));
    const sampan = merge([[G.ball(1, 10), '#a5643a', 0, 0.1, 0, 0, 0, 0, 0.6, 0.35, 1.9], [G.ball(0.9, 10), '#e0b46e', 0, 0.26, 0, 0, 0, 0, 0.55, 0.22, 1.8], [G.flat(0.95, 0.06, 0.3), '#7a4a2c', 0, 0.46, -0.4], [G.flat(0.95, 0.06, 0.3), '#7a4a2c', 0, 0.46, 0.6]]); hidup.tamantirto = { sampan: banyak(g, sampan, [[0, 0], [0, 0], [0, 0]], ['#ffffff', '#ffc3b0', '#bfe0ff']) };
    return g;
  };

  /* ================= PAGORA ================= */
  S.buat.pagora = () => {
    const A = alat(), { Q, K, I, U } = A, semen = '#bcb6ac';
    U(semen, 0.08, [-139.2, 37, -109, 34, -98, 34, -96, 35.6, -81, 35.6, -81, 51.2, -98, 52.6, -106.6, 52.6, -136, 50.4, -139.4, 51]); U('#aaa59c', 0.08, kotakan(-135.6, -109, 54.4, 85)); U(semen, 0.08, [-126, 33, -117, 33, -117, 37, -126, 37]); U('#c98f7d', 0.115, bulat(...PATUNG, 7.2)); // pelataran, parkir
    A.jalan([-99, 38, -36, 37, 23, 37.5].map((v, i) => i % 2 ? 43.4 : v), 7, '#b9a99a'); A.jalan([-33.5, 40, -33.5, -48], 5); A.jalan([-36, -47, -62, -44, -92, -38, -104, -18, -104, 12, -96, 30, -92, 40], 3.2); A.jalan([-72, 41, -72, 18], 3.6); A.jalan([-72, -30, -72, -43], 3.6); A.jalan([-86, -41, -86, -90], 3.6);
    A.tembok('pagora', '#f3ead2', '#2f8fce');
    // gerbang (bentuknya perkiraan, memakai warna dan huruf papan nama di dalam taman): tiang krem emas seperti candi kecil, palang lengkung gelap
    for (const z of [36.4, 51.2]) { let y = 0; for (const [w, h, c] of [[2.6, 0.5, '#d8b36a'], [2.2, 0.35, '#efe0b8'], [1.8, 3.3, '#f3e6c3'], [2.2, 0.3, '#d8b36a'], [1.7, 0.7, '#f3e6c3'], [2, 0.22, '#d8b36a'], [1.2, 0.55, '#f3e6c3'], [1.4, 0.18, '#d8b36a'], [0.7, 0.5, '#f3e6c3']]) { K(c, -134.4, y, z, w, h, w); y += h; } I(G.cyl(0.02, 0.28, 0.9, 8), '#d8b36a', -134.4, y + 0.4, z); for (const s of [-1, 1]) K('#8c2f2a', -134.4 + s * 0.92, 1.4, z, 0.05, 2, 0.9); }
    for (const [y, t, d, c] of [[3.95, 1.7, 0.5, '#2f2a3a'], [5.6, 0.16, 0.62, '#e7b63c'], [3.85, 0.16, 0.62, '#e7b63c']]) I(busur(13.4, 1.1, t, d), c, -134.4, y, 43.8);
    A.rumah(-123.5, 50.3, 7, 5, 3, '#ffe27a', { s: -1, lis: '#2f8fce', n: 1 }); for (const [x, z] of [[-128, 38.5], [-116, 38.4]]) A.tiang(x, z);
    // kolam bundar berbibir batu kali dan patung wayang bersayap di atas alas ombak
    { const [x, z] = PATUNG; isi(Q, 'batu', G.cyl(4.6, 4.8, 0.55, 36), '#c4bfb4', x, 0.28, z); I(G.cyl(1.7, 2.3, 1.1, 16), '#2f8fce', x, 0.9, z); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; I(G.ball(0.42, 8), i % 2 ? '#ffffff' : '#7cc7ea', x + sin(a) * 1.85, 1.15 + (i % 3) * 0.16, z + cos(a) * 1.85, 0, a, 0.5, 1, 1.25, 0.8); I(G.ball(0.3, 7), '#1f6fb5', x + sin(a + 0.2) * 2.15, 0.75, z + cos(a + 0.2) * 2.15); }
      const S1 = 1.55, P = (geo, c, a, b, d, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { I(geo, c, x + d * -S1, 1.5 + b * S1, z + a * S1, rx, -PI / 2 + ry, rz, sx * S1, sy * S1, sz * S1); }; // a = kanan, d = depan; menghadap jalan (-x)
      for (const s of [-1, 1]) { P(G.cyl(0.13, 0.09, 0.85, 8), '#c99a63', s * 0.2, 0.42, 0); P(G.cyl(0.13, 0.13, 0.12, 8), '#e7b63c', s * 0.2, 0.2, 0); } P(G.cyl(0.24, 0.42, 0.62, 10), '#2c4aa0', 0, 0.86, 0); P(G.cyl(0.27, 0.3, 0.12, 10), '#e7b63c', 0, 1.18, 0); P(G.ball(0.34, 11), '#e7b63c', 0, 1.52, 0, 0, 0, 0, 1, 1.05, 0.7); P(G.cyl(0.16, 0.16, 0.06, 12), '#d23c33', 0, 1.55, 0.22, PI / 2); P(G.ball(0.1, 8), '#fff1a8', 0, 1.55, 0.27);
      P(G.ball(0.19, 10), '#c99a63', 0, 2.05, 0.02); P(G.cyl(0.05, 0.22, 0.42, 9), '#e7b63c', 0, 2.33, -0.03); P(G.ball(0.16, 8), '#1d1a1c', 0, 2.05, -0.14, 0, 0, 0, 1, 1.4, 0.7); for (const s of [-1, 1]) { P(G.ball(0.13, 7), '#e7b63c', s * 0.2, 2.1, -0.02, 0, 0, 0, 0.4, 1.2, 1); P(G.ball(0.13, 8), '#e7b63c', s * 0.36, 1.72, 0); I(pipa([[x, 1.5 + 1.7 * S1, z + s * 0.36 * S1], [x - 0.15, 1.5 + (s > 0 ? 1.85 : 1.35) * S1, z + s * 0.75 * S1], [x - 0.35, 1.5 + (s > 0 ? 2.25 : 1.3) * S1, z + s * 0.98 * S1]], 0.12, 10, 7), '#c99a63'); for (let k = 0; k < 5; k++) P(G.ball(0.5, 7), ['#c8322c', '#e0572f', '#2f8fce', '#5ab8e6', '#2c4aa0'][k], s * (0.42 + k * 0.13), 1.75 - k * 0.27, -0.26, 0, 0, s * (-0.9 - k * 0.16), 0.26, 1.15, 0.1); }
      for (let i = 0; i < 5; i++) P(G.ball(0.5, 7), i % 2 ? '#3fa7d8' : '#1f6fb5', (i - 2) * 0.17, 0.72, -0.3, 0.3, 0, (i - 2) * 0.12, 0.24, 1.3, 0.12); }
    // panggung foto: papan nama lengkung dan hati merah
    { const x = -88, z = 43.4; I(G.cyl(3.3, 3.5, 0.6, 28), '#d8b36a', x, 0.3, z, 0, 0, 0, 1, 1, 1.42); I(G.cyl(3.05, 3.05, 0.08, 28), '#5d7d3a', x, 0.62, z, 0, 0, 0, 1, 1, 1.42); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; semak(Q, x + sin(a) * 2.7, 0.55, z + cos(a) * 3.85, 0.33, i % 3 ? '#7da645' : '#c93f58'); }
      for (const s of [-1, 1]) { K('#8a5a33', x, 0.6, z + s * 3.6, 0.35, 2.9, 0.35); I(G.ball(0.28, 8), '#e7b63c', x, 3.62, z + s * 3.6); } for (const [y, t, d, c] of [[3, 0.95, 0.3, '#2f2a3a'], [3.93, 0.1, 0.38, '#e7b63c'], [2.93, 0.1, 0.38, '#e7b63c']]) I(busur(7.3, 0.9, t, d), c, x, y, z);
      const h = []; for (let i = 0; i < 26; i++) { const t = i / 26 * PI * 2; h.push([x - 0.25, 1.95 + (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * 0.075, z + 16 * sin(t) ** 3 * 0.09]); } I(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.map((v) => new THREE.Vector3(...v)), true), 52, 0.13, 7, true), '#e0262c'); }
    // telaga, jembatan lengkung hijau kuning, dermaga perahu bebek
    const [tx, tz] = KP2, R = bulat(tx, tz, RX, RZ, 56); { const q = bulat(tx, tz, RX + 0.4, RZ + 0.4, 56); for (let i = 0; i < 56; i++) { const a = i * 2, b = (a + 2) % 112, x = (q[a] + q[b]) / 2, z = (q[a + 1] + q[b + 1]) / 2; if (abs(x - tx) < JB + 0.7) continue; kotak(Q, 'batu', '#b9b4a8', x, 0, z, hypot(q[b] - q[a], q[b + 1] - q[a + 1]) + 0.1, 0.36, 0.9, -atan2(q[b + 1] - q[a + 1], q[b] - q[a])); if (i % 7 === 1) semak(Q, x + (x - tx) * 0.04, 0.05, z + (z - tz) * 0.05, 0.6, i % 8 === 1 ? '#6d9a3e' : '#84ae49'); } }
    { const y = (b) => 1.75 * max(0, 1 - (b / (RZ + 1.2)) ** 2) + 0.05, n = 24, L = (RZ + 1.5) * 2; for (let i = 0; i < n; i++) { const b = (i + 0.5) / n * L - L / 2, d = L / n, m = (y(b + d / 2) - y(b - d / 2)) / d; K('#b98a5a', tx, y(b) - 0.22, tz + b, JB * 2, 0.2, d * 1.03, 0, -Math.atan(m)); for (const s of [-1, 1]) { for (const [h, c] of [[0.5, '#f5cf32'], [1, '#3d9a4c']]) K(c, tx + s * (JB - 0.1), y(b) + h, tz + b, 0.1, 0.09, d * 1.06, 0, -Math.atan(m)); K(i % 2 ? '#f5cf32' : '#3d9a4c', tx + s * (JB - 0.1), y(b) - 0.1, tz + b, 0.1, 1.15, 0.1); if (i % 3 === 1) semak(Q, tx + s * (JB + 0.1), y(b) + 0.35, tz + b, 0.42, i % 2 ? '#6d9a3e' : '#8fb551', 1.1); } if (i % 6 === 2 && y(b) > 0.7) for (const s of [-1, 1]) I(G.cyl(0.16, 0.16, y(b), 8), '#d8d2c4', tx + s * 1.6, y(b) / 2 - 0.1, tz + b); }
      for (let i = 0; i < 7; i++) { const b = -9 + i * 3, h = y(b) + 2.35; for (const s of [-1, 1]) I(G.cyl(0.04, 0.04, 1.5, 6), '#3d9a4c', tx + s * 2, h - 0.65, tz + b); I(new THREE.TorusGeometry(2, 0.07, 6, 16, PI), '#3d9a4c', tx, h, tz + b); for (let k = 0; k < 5; k++) semak(Q, tx + cos((k + 0.5) / 5 * PI) * 2, h + sin((k + 0.5) / 5 * PI) * 2 - 0.35, tz + b, 0.85, k % 2 ? '#6d9a3e' : '#8fb551'); } } // lorong tanaman rambat
    { const x = tx - 16, z = tz + RZ - 2.2; K('#a87c50', x, 0.05, z, 7, 0.35, 3); for (const s of [-1, 1]) K('#5f4530', x + s * 3.2, 0, z - 1.3, 0.2, 1, 0.2); A.gazebo(x, z + 5, '#2f8fce', 0, 3); }
    // gedung serbaguna di utara
    A.rumah(-87, -104, 38, 24, 5, '#f3ead2', { lis: '#2f8fce', atp: '#a4553a', n: 6 }); for (let i = 0; i < 6; i++) K('#ffffff', -101 + i * 5.6, 0, -90.4, 0.35, 3.4, 0.35); K('#2f8fce', -87, 3.4, -90.9, 30, 0.35, 2.2);
    for (const [x, z] of [[-60, 38.6], [-46, 48.2], [-76, 48.2], [-98, -28], [-54, -41], [-36.8, -8], [-36.8, 16], [-83, -60], [-83, -80]]) A.tiang(x, z); for (const [x, z, a] of [[-66, 38.7, PI], [-52, 38.7, PI], [-66, 48.2, PI], [-100.4, -6, PI / 2], [-100.4, 4, PI / 2], [-48, -40, 0], [-37, 4, -PI / 2]]) A.bangku(x, z, a); for (const [x, z] of [[-58, 48], [-80, 38.8], [-30.4, 12]]) A.sampah(x, z);
    for (const [x, z] of [[-100.5, 36.5], [-100.5, 50.2], [-115.5, 36.2], [-115.8, 50.6]]) { I(G.cyl(0.42, 0.5, 0.7, 10), '#8a6b4c', x, 0.4, z); semak(Q, x, 0.6, z, 0.62, '#6d9a3e', 1); } // semak dalam pot tunggul kayu
    ['#c8322c', '#2f3338', '#f3ead2', '#2c6fae', '#7fb352', '#2f3338'].forEach((c, i) => isi(Q, 'polos', motor(c), '#fff', -131.6, 0.08, 62 + i * 1.2, 0, PI / 2));
    for (let i = 0; i < 9; i++) K('#ffffff', -130.6, 0.08, 61.4 + i * 1.2, 3.4, 0.03, 0.08);
    const g = jadi(PG, Q); nyala(g, A.bola); muka(g, airTelaga(), gabung([R]), 0.16, 9); muka(g, airAnak(), gabung([bulat(...PATUNG, 4.1)]), 0.6, 2);
    rambu(g, [[9.6, 1.05, -134.68, 5.5, 43.8, -PI / 2, 84, huruf('TAMAN WISATA PAGORA', '#2f2a3a', '#ffd34d')], [9.6, 1.05, -134.12, 5.5, 43.8, PI / 2, 84, huruf('TERIMA KASIH · SAMPAI JUMPA', '#2f2a3a', '#ffd34d')], [4.6, 0.62, -88.18, 3.83, 43.4, -PI / 2, 72, huruf('TAMAN WISATA PAGORA', '#2f2a3a', '#ffd34d')], [2, 0.5, -123.5, 2.62, 47.72, PI, 48, huruf('LOKET', '#2f8fce', '#ffffff')], [6, 0.8, -87, 4.1, -89.7, 0, 56, huruf('GEDUNG SERBAGUNA', '#2f8fce', '#ffffff')], [2.6, 0.55, tx - 16, 2.05, tz + RZ + 4.42, 0, 48, huruf('PERAHU BEBEK', '#f5cf32', '#8c2f2a')]]);
    banyak(g, trembesi(), pP); banyak(g, ketapang(), kP); banyak(g, palem(), [[-129, 40, 0.9], [-129, 35.2, 1], [-98, 36, 1], [-98, 51, 1], [-112, 51.6, 0.9]]);
    hidup.pagora = { bebek: banyak(g, SATWA.perahu(), Array.from({ length: 6 }, () => [tx, tz])), pancar: banyak(g, merge([[G.ball(0.09, 6), '#dff5fc']]), Array.from({ length: 40 }, () => [...PATUNG])) }; hidup.pagora.pancar.userData.noShadow = true; return g;
  };
  S.buat.pagorasatwa = () => {
    const A = alat(), { Q, K, I, U } = A, kw = []; A.tembok('pagorasatwa', '#f3ead2', '#2f8fce');
    A.jalan([-86, -82, 124, -82], 8, '#b9a99a'); A.jalan([-33.5, -48, -33.5, -78], 5); U('#c9b79c', 0.08, kotakan(24, 48, -87, -77));
    const diam = (n, x, z, ry, s = 1, ...a) => I(SATWA[n](...a), '#fff', x, 0.1, z, 0, ry, 0, s, s, s), papanNama = [];
    for (const [nama, x0, x1, z0, z1] of KANDANG) { // dinding belakang bergambar langit dan bukit, kawat di tiga sisi
      const cx = (x0 + x1) / 2, ut = z0 < -90, zb = ut ? z0 : z1, zd = ut ? z1 : z0, s = ut ? 1 : -1, tinggi = /ELANG|KAKATUA|MERAK|OWA/.test(nama) ? 4 : 2.2; I(bidang(kotakan(x0, x1, z0, z1)), nama === 'BUAYA' ? '#cdbb8d' : nama === 'BERUANG MADU' || nama === 'BABI HUTAN' ? '#b08d62' : '#9bb95c', 0, 0.08, 0);
      K('#6fb9e2', cx, 0, zb, x1 - x0, tinggi, 0.2); for (let i = 0; i < 4; i++) { const w = (x1 - x0) / 4; I(new THREE.CircleGeometry(w * 0.62, 14, 0, PI), i % 2 ? '#5f9f55' : '#7cb765', x0 + w * (i + 0.5), 0.05, zb + s * (0.14 + (i % 2) * 0.04), 0, ut ? 0 : PI, 0, 0.8, 0.9 * min(1, 2.6 / w), 1); } I(new THREE.CircleGeometry(0.38, 14), '#ffe27a', x0 + 1.4, tinggi - 0.55, zb + s * 0.14, 0, ut ? 0 : PI);
      kw.push([x0, zd, x1, zd, 0.6, tinggi], [x0, z0, x0, z1, 0.6, tinggi], [x1, z0, x1, z1, 0.6, tinggi]); K('#3f8f5b', cx, 0, zd, x1 - x0, 0.6, 0.25); for (const x of [x0, x1]) K('#3f8f5b', x, 0, (z0 + z1) / 2, 0.25, 0.6, z1 - z0); for (const x of [x0, cx, x1]) K('#e9e5da', x, 0, zd, 0.2, tinggi + 0.1, 0.2); for (const x of [x0, x1]) K('#e9e5da', x, 0, zb, 0.24, tinggi + 0.1, 0.24); K('#e9e5da', cx, tinggi, zd, x1 - x0, 0.12, 0.14); for (const x of [x0, x1]) K('#e9e5da', x, tinggi, (z0 + z1) / 2, 0.14, 0.12, z1 - z0);
      if (tinggi > 3) for (let i = 1; i < 4; i++) K('#e9e5da', cx, tinggi, z0 + (z1 - z0) * i / 4, x1 - x0, 0.07, 0.07); K('#7a5236', cx + 2.4, 0, zd + s * 0.5, 0.12, 1.1, 0.12); K('#7a5236', cx + 2.4, 1.05, zd + s * 0.5, 1.9, 0.62, 0.08); papanNama.push([1.78, 0.5, cx + 2.4, 1.36, zd + s * 0.56, ut ? 0 : PI, 44, huruf(nama, '#fff6df', '#6b3d22')]);
      const cz = (z0 + z1) / 2, W = (a, b) => [cx + a, cz + b], bt = (a, b, r = 0.7) => isi(Q, 'batu', G.ball(r, 8), '#c4bfb4', cx + a, r * 0.35, cz + b, 0, a, 0, 1.2, 0.7, 1), pk = (a, b, h, c = '#7d6750') => { I(G.cyl(0.13, 0.2, h, 7), c, cx + a, h / 2, cz + b); };
      if (nama === 'RUSA') { diam('rusa', ...W(-6, -7), 1.2, 0.9); K('#7a5236', cx + 5, 0, cz - 7, 3, 0.7, 0.8); I(atap(5, 4, 1, 5), '#a4553a', cx + 5, 2.4, cz - 8); for (const a of [-1, 1]) for (const b of [-1, 1]) pk(5 + a * 2, -8 + b * 1.5, 2.4); }
      if (nama === 'KERBAU') { diam('kerbau', ...W(-3, -1), 0.7); diam('kerbau', ...W(3.6, 3), -0.8, 0.92); I(G.cyl(3.4, 3.4, 0.05, 20), '#7a6245', cx + 3, 0.13, cz - 5, 0, 0, 0, 1.3, 1, 0.8); bt(-6, -7); }
      if (nama === 'BERUANG MADU') { diam('beruang', ...W(-2.6, 4), 0.3, 1.1); diam('beruang', ...W(3, 0), -1.1); bt(-4, -5, 1.6); bt(-1.6, -7, 1.2); bt(5, -6, 1); I(G.cyl(0.22, 0.26, 4, 8), '#7d6750', cx + 2, 0.4, cz + 5, 0, 0, PI / 2 - 0.1); pk(5, 5, 2); }
      if (nama === 'MERAK HIJAU') { diam('merak', ...W(-3, 5), 0.2, 1.25); diam('merak', ...W(4, 2), -0.5, 1.15); pk(1, -5, 2.6); K('#7d6750', cx + 1, 2.2, cz - 5, 5, 0.14, 0.14); semak(Q, cx - 6, 0.05, cz - 6, 0.9); semak(Q, cx + 6, 0.05, cz - 7, 0.8, '#6d9a3e'); }
      if (nama === 'BUAYA') { diam('buaya', ...W(-4.6, -5.6), 1.2, 1.15); diam('buaya', ...W(4.6, 3.6), -2.2, 1); bt(-6, 6, 1); bt(6.4, -4, 0.8); I(jalur(bulat(cx, cz, 5.4, 4, 28), 0.6, true), '#a89a80', 0, 0.2, 0); }
      if (nama === 'ELANG') { pk(-2, 1, 2.6); K('#7d6750', cx - 2, 2.4, cz + 1, 2.4, 0.12, 0.12); I(SATWA.burung('#5b3d26', '#efe6d2', 2.3), '#fff', cx - 2.4, 2.45, cz + 1, 0, PI); I(SATWA.burung('#4a3222', '#c9a05e', 2.1), '#fff', cx + 2.6, 1.55, cz - 2, 0, PI - 0.4); pk(2.6, -2, 1.5); bt(0, 4); }
      if (nama === 'OWA') { for (const a of [-4, 4]) pk(a, 0, 3.7); for (const y of [2.7, 3.6]) K('#c9a05e', cx, y, cz, 8, 0.09, 0.09); pk(0, 5, 3.2); I(G.ball(1.2, 8), '#74a548', cx, 3.1, cz + 5, 0, 0, 0, 1, 0.5, 1); }
      if (nama === 'BABI HUTAN') { diam('babi', ...W(-3, -3), 2.2); diam('babi', ...W(2, -1), -2.6, 0.95); diam('babi', ...W(3.4, -2.6), 2.8, 0.55); I(G.cyl(2, 2, 0.05, 18), '#77593a', cx - 3, 0.13, cz + 3, 0, 0, 0, 1.3, 1, 1); bt(5, 5); }
      if (nama === 'KASUARI') { diam('kasuari', ...W(-2, 4), 0.4); diam('kasuari', ...W(3, 0), -0.8, 0.92); semak(Q, cx - 5, 0.05, cz - 5, 0.9); semak(Q, cx + 5, 0.05, cz - 6, 1, '#6d9a3e'); bt(5, 5); }
      if (nama === 'KAKATUA') { for (const b of [-3, 2]) { for (const a of [-4, 4]) pk(a, b, 2.4); K('#7d6750', cx, 2.3, cz + b, 8, 0.1, 0.1); } [['#ffffff', '#fff3b0'], ['#d8372e', '#2c62c4'], ['#3f9d58', '#e8c74a'], ['#2c62c4', '#f0c043'], ['#ffffff', '#fff3b0']].forEach(([c, d], i) => I(SATWA.burung(c, d, 1.5), '#fff', cx - 3 + i * 1.5, 2.42, cz + 2)); }
    }
    // rumah reptil: gua buatan bermulut kepala ular, jalan menembus dari barat ke timur
    { kotak(Q, 'batu', '#b7a98c', 33.5, 0, -90, 15, 3.6, 4); kotak(Q, 'batu', '#b7a98c', 33.5, 0, -61, 15, 3.6, 18); kotak(Q, 'batu', '#b7a98c', 26.7, 0, -89.2, 1.4, 3.6, 5.6); kotak(Q, 'batu', '#b7a98c', 26.7, 0, -64.8, 1.4, 3.6, 25.6); isi(Q, 'genteng', atap(41.5, 16.4, 3, 30), '#7e8f55', 33.5, 3.6, -72, 0, PI / 2); for (const z of [-86, -72]) K('#7a5236', 40.6, 0, z, 0.4, 3.6, 0.4); K('#7a5236', 26.3, 2.7, -82, 0.5, 0.9, 9); for (const [i, x] of [29.4, 32.6, 35.8, 39].entries()) { const c = ['#c9a13c', '#5f9f55', '#8a5a33', '#d8c27a'][i]; K('#8fb98a', x, 0.7, -69.9, 2.6, 1.9, 0.3); K('#e9e5da', x, 0.55, -69.95, 2.9, 0.15, 0.5); I(new THREE.TorusGeometry(0.42, 0.13, 6, 16), c, x, 1.2, -70.15); I(G.ball(0.16, 7), c, x + 0.3, 1.68, -70.2); } }
    // terapi ikan: bak rendah berbangku di bawah tenda
    { const x = 60, z = -66; for (const s of [-1, 1]) { K('#7fc4e6', x, 0, z + s * 1.6, 9, 0.5, 1.6); K('#9a6b45', x, 0.5, z + s * 2.7, 9, 0.12, 0.6); } for (const a of [-5, 5]) for (const b of [-3.6, 3.6]) K('#e9e5da', x + a, 0, z + b, 0.12, 2.6, 0.12); I(atap(11.6, 8.6, 1.5, 8), '#3fa7d8', x, 2.6, z); }
    for (const x of [-50, -28, -4, 14, 48, 72, 96, 116]) A.tiang(x, -86.6); for (const x of [-38, -11, 5.5, 58, 88, 108]) A.bangku(x, -77.2, PI); for (const x of [-20, 50, 100]) A.sampah(x, -77.4);
    const g = jadi(PG, Q); nyala(g, A.bola); kawat(g, kw); muka(g, airTelaga(), gabung([bulat(-51.5, -63, 5.2, 3.8, 28)]), 0.18, 9); muka(g, airAnak(), gabung([kotakan(55.6, 64.4, -68.3, -66.9), kotakan(55.6, 64.4, -65.1, -63.7)]), 0.54, 2); rambu(g, [...papanNama, [5, 0.8, 41.2, 3.1, -79, PI / 2, 60, huruf('RUMAH REPTIL', '#6b3d22', '#ffe9b8')], [5, 0.8, 25.9, 3.1, -82, -PI / 2, 60, huruf('RUMAH REPTIL', '#6b3d22', '#ffe9b8')], [4, 0.6, 60, 2.3, -61.9, 0, 52, huruf('TERAPI IKAN', '#2f8fce', '#ffffff')]]);
    banyak(g, trembesi(), pZ); hidup.pagorasatwa = { rusa: banyak(g, SATWA.rusa(), [[-50, -100], [-50, -100], [-50, -100], [-50, -100]]), owa: banyak(g, SATWA.owa(), [[-3, -64], [-3, -64]]) }; return g;
  };
  S.buat.pagoramain = () => {
    const A = alat(), { Q, K, I, U } = A, W4 = ['#e5483b', '#2f77c9', '#f5cf32', '#54a84a']; A.tembok('pagoramain', '#f3ead2', '#2f8fce');
    A.jalan([-36, 43.4, 23, 43.4], 7, '#b9a99a'); A.jalan([-9, 46, -9, 62], 5); U('#b7b1a7', 0.08, kotakan(-30, 14, 61, 87.2)); A.jalan([-31, -22, 20, -22], 3.4); U('#d9b48a', 0.08, [-31, -17, 14, -17, 14, 38, -31, 38]); // pasir arena bermain
    // pendopo makan beratap panjang
    kotak(Q, 'ubin', '#c4a79c', -5, 0, -36, 45, 0.12, 16); for (const s of [-1, 1]) for (const t of [-1, 0, 1]) K('#7a4f33', -5 + t * 20, 0, -36 + s * 6.6, 0.35, 3.4, 0.35); isi(Q, 'genteng', atap(48, 18, 3.6, 38), '#a4553a', -5, 3.4, -36); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = -23 + i * 6, z = -36 + s * 3; K(W4[(i + (s > 0)) % 4], x, 0.72, z, 1.8, 0.07, 0.9); K('#6c7375', x, 0.1, z, 0.12, 0.62, 0.12); for (const t of [-1, 1]) K('#9a6b45', x, 0.45, z + t * 0.85, 1.8, 0.06, 0.32); }
    // menara seluncur beratap limas merah
    { const [x, z] = SELUNCUR; for (const a of [-1.3, 1.3]) for (const b of [-1.3, 1.3]) I(G.cyl(0.08, 0.08, 4, 7), '#2f77c9', x + a, 2, z + b); K('#f5cf32', x, 2, z, 2.8, 0.12, 2.8); K('#54a84a', x, 1, z - 0.6, 2.8, 0.1, 1.4); I(atap(3.8, 3.8, 1.6, 0.01), '#e0262c', x, 4, z); for (const s of [-1, 1]) for (const y of [2.5, 2.9]) K('#e5483b', x + s * 1.35, y, z, 0.06, 0.06, 2.6); I(luncur([[x, 2.35, z + 1.4], [x, 1.7, z + 2.8], [x, 0.9, z + 4.2], [x, 0.45, z + 5.4]], 0.42, 12), '#f5cf32'); I(luncur([[x + 1.4, 2.35, z], [x + 3, 1.9, z - 0.4], [x + 4.2, 1.3, z - 2], [x + 3.4, 0.75, z - 3.8], [x + 2, 0.45, z - 4.4]], 0.42), '#e5483b'); for (let i = 0; i < 6; i++) K('#ffffff', x - 1.75 - i * 0.12 + 0.5, 0.3 + i * 0.3, z, 0.3, 0.06, 1); }
    { const [x, z] = AYUN; for (const s of [-1, 1]) for (const b of [-1, 1]) I(G.cyl(0.05, 0.05, 2.7, 6), '#e5483b', x + s * 3.4, 1.25, z + b * 0.55, b * -0.42); I(G.cyl(0.06, 0.06, 7, 7), '#2f77c9', x, 2.5, z, 0, 0, PI / 2); }
    // jungkat-jungkit, panjatan setengah bola, kuda goyang, terowongan
    for (const [i, x] of [-15, -11.6].entries()) { K(W4[i], x, 0.5, 33, 0.24, 0.09, 3.4, 0, i ? 0.2 : -0.2); I(G.cyl(0.1, 0.3, 0.55, 8), '#6c7375', x, 0.27, 33); } for (let i = 0; i < 6; i++) I(new THREE.TorusGeometry(2.1, 0.05, 5, 20, PI), W4[i % 4], 7, 0, 22, 0, i * PI / 6); for (const y of [0.7, 1.4]) I(new THREE.TorusGeometry(Math.sqrt(2.1 ** 2 - y * y), 0.05, 5, 24), '#f5cf32', 7, y, 22, PI / 2); for (let i = 0; i < 4; i++) { const x = -26 + i * 2.2; I(G.cyl(0.05, 0.12, 0.5, 6), '#4a4f50', x, 0.25, 14.5); I(G.ball(0.34, 8), W4[i], x, 0.7, 14.5, 0, 0, 0, 0.6, 0.7, 1.4); I(G.ball(0.2, 7), W4[i], x, 1.05, 14.95); } for (let i = 0; i < 5; i++) I(new THREE.TorusGeometry(0.8, 0.13, 6, 16), W4[i % 4], 10, 0.75, 9 + i * 0.6);
    // rel kereta mini mengitari arena
    const REL = bulat(-8.5, 9, 25.5 * 0.82, 25 * 0.94, 48); for (const w of [-0.3, 0.3]) I(jalur(bulat(-8.5, 9, 20.9 + w, 23.5 + w, 48), 0.09, true), '#5c6063', 0, 0.16, 0); for (let i = 0; i < 48; i += 1) K('#7a5236', REL[i * 2], 0.08, REL[i * 2 + 1], 0.95, 0.05, 0.22, -atan2(sin(i / 48 * PI * 2), cos(i / 48 * PI * 2)));
    // panggung bundar: muka merah bata, lis hijau, atap kerucut; tenda berbangku di kiri kanan
    { const x = -9, z = 91.5; kotak(Q, 'bata', '#a4452f', x, 0, z, 14, 0.9, 8.2); K('#3d9a4c', x, 0.8, z, 14.2, 0.11, 8.4); for (let i = 0; i < 3; i++) K('#c9beb0', x, 0, 86.4 + i * 0.4 + 0.2, 4, 0.3 * (i + 1), 0.4); for (const s of [-1, 1]) for (const b of [-3.6, 0, 3.6]) I(G.cyl(0.13, 0.15, 3.2, 8), '#f3ead2', x + s * 6.4, 2.5, z + b); isi(Q, 'genteng', G.cyl(0.4, 8.6, 2.7, 28), '#a4553a', x, 5.4, z, 0, 0, 0, 1, 1, 0.72); I(G.cyl(8.7, 8.7, 0.3, 28), '#3d9a4c', x, 4.05, z, 0, 0, 0, 1, 1, 0.72); K('#a4452f', x, 0.9, 95.3, 13.6, 3.1, 0.25); for (let i = 0; i < 7; i++) I(new THREE.CircleGeometry(0.75, 14), W4[i % 4], x - 5.4 + i * 1.8, 2.2 + (i % 2) * 0.5, 95.14, 0, PI); }
    for (const s of [-1, 1]) for (const k of [0, 1]) { const x = -9 + s * 17.5, z = 68 + k * 9; for (const a of [-1.8, 1.8]) for (const b of [-3.6, 3.6]) I(G.cyl(0.05, 0.05, 2.5, 6), '#e9e5da', x + a, 1.25, z + b); I(atap(5, 8.6, 1.3, 0.01), k ? '#e9e5da' : '#3fa7d8', x, 2.5, z); for (const b of [-2.4, 0, 2.4]) K('#9a6b45', x, 0.42, z + b, 2.6, 0.08, 0.4); }
    A.rumah(8.5, 102.3, 44, 9, 3.4, '#ffe27a', { s: -1, lis: '#2f8fce', n: 7 }); A.rumah(-40, 74, 7.6, 7.6, 3, '#8fd0ee', { sumbu: 'x', lis: '#f5cf32', n: 1 });
    // naga melingkar dan dinosaurus, patung besar
    { const x = 13, z = 66, p = []; I(G.cyl(3.4, 3.6, 0.5, 28), '#d8d2c4', x, 0.25, z); for (let i = 0; i <= 16; i++) { const a = i / 16 * PI * 3.4, r = 2.4 - i * 0.07; p.push([x + sin(a) * r, 0.8 + i * 0.16, z + cos(a) * r]); } p.push([x - 0.6, 4.2, z - 1.6], [x - 0.2, 4.9, z - 1.3]); I(pipa(p, 0.42, 64, 9), '#2f9a5e'); const [hx, hy, hz] = [x - 0.2, 5, z - 1.6]; I(G.ball(0.62, 10), '#2f9a5e', hx, hy, hz, 0, 0, 0, 0.85, 0.75, 1.15); I(G.ball(0.42, 9), '#54b878', hx, hy - 0.1, hz - 0.75, 0, 0, 0, 0.9, 0.55, 1.2); I(G.ball(0.3, 8), '#d8372e', hx, hy - 0.32, hz - 0.7, 0, 0, 0, 0.9, 0.3, 1.3); for (const s of [-1, 1]) { I(G.ball(0.13, 7), '#fff6d8', hx + s * 0.32, hy + 0.32, hz - 0.45); I(G.ball(0.06, 5), '#1c1c1c', hx + s * 0.35, hy + 0.34, hz - 0.56); I(pipa([[hx + s * 0.25, hy + 0.35, hz + 0.1], [hx + s * 0.5, hy + 0.95, hz + 0.4], [hx + s * 0.45, hy + 1.3, hz + 0.9]], 0.08, 8, 6), '#e7b63c'); I(pipa([[hx + s * 0.25, hy - 0.1, hz - 1.1], [hx + s * 0.8, hy + 0.1, hz - 1.4], [hx + s * 1.1, hy - 0.4, hz - 1.3]], 0.035, 8, 5), '#e7b63c'); } p.forEach(([a, b, c], i) => I(G.cyl(0.001, 0.2, 0.5, 4), '#e8532d', a, b + 0.55, c)); }
    { const x = -36, z = 88; I(G.cyl(3.2, 3.4, 0.4, 24), '#d8d2c4', x, 0.2, z); const c = '#7a9a4a'; I(G.ball(1, 11), c, x, 2.4, z, 0.55, 0, 0, 0.85, 0.95, 1.5); I(pipa([[x, 2.1, z + 1.1], [x, 1.2, z + 2.2], [x, 0.7, z + 3.4]], 0.35, 10, 8), c); I(pipa([[x, 2.9, z - 0.9], [x, 3.7, z - 1.4], [x, 4.3, z - 1.6]], 0.42, 10, 8), c); I(G.ball(0.62, 10), c, x, 4.6, z - 1.9, 0.1, 0, 0, 0.8, 0.75, 1.35); K('#fff6d8', x, 4.32, z - 2.35, 0.7, 0.12, 0.7); I(G.ball(0.5, 9), c, x, 4.1, z - 2.05, -0.15, 0, 0, 0.75, 0.3, 1.3); for (const s of [-1, 1]) { I(G.ball(0.12, 6), '#f5cf32', x + s * 0.42, 4.9, z - 2.1); I(G.cyl(0.42, 0.24, 1.7, 8), c, x + s * 0.62, 1.2, z + 0.1); I(G.ball(0.35, 7), c, x + s * 0.62, 0.5, z - 0.25, 0, 0, 0, 0.8, 0.45, 1.4); I(G.cyl(0.1, 0.08, 0.7, 6), c, x + s * 0.55, 2.7, z - 1.35, -0.9); } for (let i = 0; i < 6; i++) I(G.cyl(0.001, 0.16, 0.42, 4), '#e8532d', x, 3.55 - i * 0.32, z - 0.5 + i * 0.55); }
    for (const [x, z, s] of pM) { I(G.cyl(1.15 * s, 1.25 * s, 0.5, 18), '#c4bfb4', x, 0.25, z); I(G.cyl(0.98 * s, 0.98 * s, 0.06, 18), '#6b4b32', x, 0.5, z); } // bak batu bundar pada pohon
    for (const [x, z] of [[-20, 47.8], [10, 39.2], [-29.5, 34], [-6, 60.4], [-28, -18.6], [12, -18.6]]) A.tiang(x, z); for (const [x, z, a] of [[-24, 39, PI], [-14, 39, PI], [4, 39, PI], [-20, 47.9, PI], [12, 47.9, PI]]) A.bangku(x, z, a); for (const [x, z] of [[-10, 39], [8, 48]]) A.sampah(x, z);
    const g = jadi(PG, Q); nyala(g, A.bola); rambu(g, [[5.6, 0.75, -9, 4.02, 85.12, PI, 64, huruf('PANGGUNG HIBURAN PAGORA', '#3d9a4c', '#ffffff')], [4.4, 0.7, 8.5, 2.8, 97.7, PI, 56, huruf('GEDUNG PERTEMUAN', '#2f8fce', '#ffffff')], [2.6, 0.6, -36.1, 2.6, 74, PI / 2, 50, huruf('JAJANAN', '#f5cf32', '#8c2f2a')], [6, 0.8, -5, 3.0, -27.2, 0, 56, huruf('PENDOPO MAKAN', '#7a4f33', '#ffe9b8')]]);
    banyak(g, trembesi(), pM);
    const bh = H.bahan().polos[0], tambah = (geo, x, y, z) => { const m = new THREE.Mesh(geo, bh); m.position.set(x, y, z); g.add(m); return m; };
    const putar = tambah(merge([[G.cyl(2, 2, 0.12, 24), '#f5cf32', 0, 0.35, 0], [G.cyl(0.22, 0.22, 1.3, 10), '#f5cf32', 0, 0.9, 0], [new THREE.TorusGeometry(1.9, 0.05, 6, 28), '#2f77c9', 0, 1.15, 0, PI / 2], ...Array.from({ length: 8 }, (_, i) => [G.cyl(0.04, 0.04, 0.8, 6), W4[i % 4], sin(i * PI / 4) * 1.9, 0.76, cos(i * PI / 4) * 1.9]), ...Array.from({ length: 4 }, (_, i) => [G.flat(0.9, 0.1, 0.35), '#e5483b', sin(i * PI / 2) * 1.35, 0.65, cos(i * PI / 2) * 1.35, 0, i * PI / 2])]), PUTAR[0], 0, PUTAR[1]);
    const kuda = tambah(merge([[G.cyl(3.8, 3.8, 0.3, 32), '#e9e5da', 0, 0.15, 0], [G.cyl(0.4, 0.4, 3, 12), '#f5cf32', 0, 1.7, 0], ...Array.from({ length: 12 }, (_, i) => [new THREE.CylinderGeometry(0.3, 4.2, 1.3, 1, 1, false, i * PI / 6, PI / 6), i % 2 ? '#3d9a4c' : '#e0262c', 0, 3.75, 0]), [G.cyl(4.2, 4.2, 0.25, 32), '#f5cf32', 0, 3.05, 0], ...Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4, x = sin(a) * 2.8, z = cos(a) * 2.8, c = ['#ffffff', '#f3a6c4', '#8fd0ee', '#f5cf32'][i % 4]; return [[G.cyl(0.04, 0.04, 2.8, 6), '#e7b63c', x, 1.7, z], [G.ball(0.3, 8), c, x, 1.1, z, 0, a + PI / 2, 0, 0.7, 0.8, 1.6], [G.ball(0.19, 7), c, x + cos(a) * 0.55, 1.55, z - sin(a) * 0.55, 0, a + PI / 2, 0, 0.8, 1.1, 1.2]]; }).flat()]), KUDA[0], 0, KUDA[1]);
    const ayun = banyak(g, merge([[G.flat(0.55, 0.06, 0.28), '#f5cf32', 0, -2, 0], [G.flat(0.03, 2, 0.03), '#8b9194', -0.24, -1, 0], [G.flat(0.03, 2, 0.03), '#8b9194', 0.24, -1, 0]]), [[0, 0], [0, 0], [0, 0]]);
    const gerbong = merge([[G.box(1.1, 0.55, 1.7, 0.12), '#ffffff', 0, 0.62, 0], [G.flat(0.8, 0.12, 0.4), '#7a5236', 0, 0.95, -0.3], ...[-1, 1].flatMap((s) => [[G.cyl(0.03, 0.03, 1, 5), '#e9e5da', s * 0.5, 1.35, -0.75], [G.cyl(0.03, 0.03, 1, 5), '#e9e5da', s * 0.5, 1.35, 0.75], [G.cyl(0.17, 0.17, 0.1, 10), '#33383a', s * 0.42, 0.34, 0.5, 0, 0, PI / 2], [G.cyl(0.17, 0.17, 0.1, 10), '#33383a', s * 0.42, 0.34, -0.5, 0, 0, PI / 2]]), [G.box(1.2, 0.1, 1.8, 0.05), '#ffffff', 0, 1.88, 0]]), sepur = banyak(g, gerbong, [[0, 0], [0, 0], [0, 0], [0, 0]], W4);
    hidup.pagoramain = { putar, kuda, ayun, sepur }; return g;
  };
  S.buat.pagorakolam = () => {
    const A = alat(), { Q, K, I, U } = A; A.tembok('pagorakolam', '#f3ead2', '#2f8fce'); const [ox, oz] = [74.35, 24.5];
    U('#b9a99a', 0.08, [23, 40, 44, 40, 44, 38.6, 57.4, 38.6, 57.4, 56, 44, 56, 44, 47, 23, 47]); U('#aaa49b', 0.08, kotakan(24.4, 44.6, -6, 39.4)); A.jalan([91, 24, 101.5, 24], 3.4); A.jalan([101, 0, 101, 44], 2.6); // pelataran kolam anak
    // kolam lomba: dek batu gelap berpola, bibir ubin putih
    { const q = alat(); q.kolam(DP, AP, '#8d8a86', '#f7faf9'); for (const m in q.Q) (Q[m] ??= []).push(...q.Q[m].map((p) => { const r = [...p]; while (r.length < 5) r.push(0); r[2] = (r[2] || 0) + ox; r[4] = (r[4] || 0) + oz; return r; })); }
    K('#f7faf9', ox, 0.3, oz + 25.75, 20, 0.15, 1.7); for (let i = 0; i < 6; i++) { const x = ox + AP[0] + (i + 0.5) * 3.4; A.balok(x, oz + 25.3, 0.45, '#ffffff', '#2f77c9'); A.balok(x, oz - 25.3, 0.3, '#ffffff', '#2f77c9'); }
    K('#6c7375', ox - 12.6, 0.3, oz - 24.06, 0.08, 1.05, 0.08); K('#6c7375', ox - 12.6, 0.6, oz - 24.04, 1.26, 0.76, 0.05);
    // tribun beratap di sisi barat: teras biru, tiang putih biru, lis atap bergelombang
    { for (let i = 0; i < 4; i++) { const x1 = 56.4 - i * 1.7; K('#e9ecec', (47.6 + x1) / 2, 0.02 + (i ? 0 : 0), 21.5, x1 - 47.6, 0.73 + i * 0.45 - 0.06, 31); K('#2f77c9', x1 - 0.85, 0.73 + i * 0.45 - 0.04, 21.5, 1.7, 0.06, 31); K('#f5cf32', x1 - 0.06, 0.73 + i * 0.45 - 0.05, 21.5, 0.14, 0.08, 31.02); } K('#8fd0ee', 46.4, 0, 21.5, 1.8, 4.9, 32); K('#ffffff', 46.4, 2.6, 21.5, 1.9, 0.25, 32.1);
      for (let i = 0; i < 6; i++) { const z = 6.4 + i * 6.04; K('#ffffff', 56.6, 0, z, 0.42, 4.4, 0.42); K('#2f77c9', 56.6, 0, z, 0.46, 1.6, 0.46); K('#2f77c9', 56.6, 4, z, 0.5, 0.3, 0.5); } isi(Q, 'genteng', G.flat(13.6, 0.14, 34), '#7f9aa8', 51.8, 4.95, 21.5, 0, 0, 0.06); K('#ffffff', 58.6, 4.35, 21.5, 0.2, 1.1, 34); }
    // kolam anak: menara seluncur, ember tuang, ubin biru
    const Ra = kotakan(27.5, 42.5, 22, 37.5); for (const [x, z, w, d] of [[35, 21.75, 16, 0.5], [35, 37.75, 16, 0.5], [27.25, 29.75, 0.5, 15.5], [42.75, 29.75, 0.5, 15.5]]) K('#f7faf9', x, 0, z, w, 0.32, d);
    { const x = 38, z = 30.5; for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) I(G.cyl(0.1, 0.1, 4, 8), '#2f77c9', x + a, 2, z + b); K('#f5cf32', x, 1.9, z, 2.7, 0.14, 2.7); I(atap(3.6, 3.6, 1.3, 0.01), '#2f8fce', x, 4, z); for (const s of [-1, 1]) K('#f5cf32', x, 2.5, z + s * 1.25, 2.4, 0.08, 0.07); I(luncur([[x - 1.3, 2.25, z - 0.6], [x - 2.8, 1.7, z - 0.9], [x - 4.4, 0.95, z - 1], [x - 5.8, 0.4, z - 1]], 0.45, 14), '#e0262c'); I(luncur([[x - 1.3, 2.25, z + 0.6], [x - 2.6, 1.9, z + 1.4], [x - 3, 1.4, z + 3], [x - 4.4, 0.85, z + 4], [x - 6, 0.4, z + 4]], 0.45), '#2f77c9'); for (let i = 0; i < 6; i++) K('#ffffff', x + 1.45 + (5 - i) * 0.22, 0.25 + i * 0.3, z, 0.24, 0.08, 1); for (const s of [-1, 1]) I(G.cyl(0.09, 0.09, 3.2, 7), '#f5cf32', 31 + s * 1, 1.6, 26); }
    // kolam balita: dua cekungan, air mancur, dua gajah menyemprot
    const Rb = [bulat(31.8, 6.5, 4.4), bulat(38.2, 6.5, 4.4)]; for (const x of [31.8, 38.2]) for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * PI * 2; if (abs(x + cos(a) * 4.6 - 35) < 1.4) continue; K(i % 2 ? '#f7faf9' : '#7cc7ea', x + cos(a) * 4.6, 0, 6.5 + sin(a) * 4.6, 0.4, 0.34, 1.25, -a); } I(G.cyl(0.25, 0.45, 0.8, 12), '#7cc7ea', 35, 0.5, 6.5); I(G.cyl(0.95, 0.3, 0.25, 16), '#f7faf9', 35, 0.95, 6.5);
    for (const s of [-1, 1]) { I(G.cyl(1.2, 1.3, 0.35, 18), '#f7faf9', 35 + s * 6.2, 0.18, 4); I(SATWA.gajah(), '#fff', 35 + s * 6.2, 0.33, 4, 0, -s * 1.0, 0, 0.85, 0.85, 0.85); } I(luncur([[27.6, 1.3, 12.5], [29, 0.9, 11], [30, 0.5, 9.6]], 0.36, 8), '#f5cf32'); K('#2f77c9', 27, 0, 13.2, 1.2, 1.15, 1.2);
    A.rumah(29.1, -17, 7.6, 18, 3.4, '#8fd0ee', { sumbu: 'x', lis: '#f5cf32', n: 3 }); A.rumah(107, 22, 7.6, 36, 3.4, '#ffe27a', { sumbu: 'x', s: -1, lis: '#2f8fce', n: 6 });
    // gerbang kolam
    for (const z of [39, 48]) { K('#2f77c9', 23, 0, z, 0.9, 3.9, 0.9); K('#f5cf32', 23, 3.9, z, 1.1, 0.25, 1.1); I(G.ball(0.4, 10), '#ffffff', 23, 4.5, z); } K('#ffffff', 23, 3.1, 43.5, 0.35, 0.95, 8.4);
    for (const [i, [x, z]] of [[88, 4], [88, 14], [88, 34], [88, 45], [61, -3], [61, 51]].entries()) A.payung(x, z, i % 2 ? '#2f6fc4' : '#e0262c', '#ffffff', 0.3); for (const [x, z] of [[45.8, 43], [60, 4], [88.6, 25]]) A.sampah(x, z, x > 58 ? 0.3 : 0.08); for (const [x, z] of [[26, 38.6], [44, 15], [44, -2], [98.6, 10], [98.6, 38]]) A.tiang(x, z); for (const [x, z] of [[59, -5.4], [89.4, -5.4], [59, 54.4], [89.4, 54.4]]) { I(G.cyl(0.07, 0.1, 7, 8), '#6c7375', x, 3.8, z); K('#e9ecec', x, 7.2, z, 1.2, 0.4, 0.3, 0, 0.5); }
    { const x = 87, z = 24.5; for (const a of [-1, 1]) for (const b of [-1, 1]) K('#ffffff', x + a * 0.5, 0.3, z + b * 0.5, 0.09, 2, 0.09); K('#e0262c', x, 1.9, z, 1.2, 0.09, 1.2); K('#e0262c', x + 0.5, 2, z, 0.09, 0.7, 1.1); for (let i = 1; i < 5; i++) K('#ffffff', x - 0.52, 0.3 + i * 0.36, z, 0.06, 0.06, 1); }
    const g = jadi(PG, Q), pl = new THREE.PlaneGeometry(20.4, 49), uv = pl.attributes.uv; pl.rotateX(-PI / 2); nyala(g, A.bola); muka(g, airLomba(), pl, 0.22, 1, ox, oz).geometry.setAttribute('uv', uv); muka(g, airAnak(), gabung([Ra, ...Rb]), 0.22, 2);
    const ombak = (c, W, Y) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, Y); for (const [k, col] of [[0.12, '#f5cf32'], [0.38, '#2f77c9'], [0.66, '#35c0c8']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, Y); for (let x = 0; x <= W; x += 6) c.lineTo(x, Y * (k + 0.12 * sin(x / W * PI * 16 + k * 9))); c.lineTo(W, Y); c.fill(); } };
    rambu(g, [[17, 1.1, 58.72, 4.9, 13, PI / 2, 64, ombak], [17, 1.1, 58.72, 4.9, 30, PI / 2, 64, ombak], [8, 0.8, 22.8, 3.58, 43.5, -PI / 2, 72, huruf('KOLAM RENANG PAGORA', '#2f77c9', '#ffffff')], [8, 0.8, 23.2, 3.58, 43.5, PI / 2, 72, huruf('PINTU KELUAR', '#2f77c9', '#ffffff')], [3, 0.55, 33.02, 2.62, -17, PI / 2, 48, huruf('KAMAR GANTI', '#f5cf32', '#1f4f8f')], [4, 0.55, 103.1, 2.62, 22, -PI / 2, 48, huruf('KAMAR BILAS', '#2f8fce', '#ffffff')], [1.2, 0.7, ox - 10.2 - 2.4, 0.98, oz - 24, 0, 60, huruf('2,75 m', '#ffffff', '#c8322c', 'KHUSUS DEWASA')],
      ...Array.from({ length: 6 }, (_, i) => [0.36, 0.22, ox + AP[0] + (i + 0.5) * 3.4, 0.59, oz + 25.6, 0, 40, (c, W, Y) => { c.fillStyle = '#2f77c9'; c.fillRect(0, 0, W, Y); tulis(c, String(i + 1), W / 2, Y * 0.55, Y * 0.95, '#ffffff'); }])]);
    banyak(g, trembesi(), pK); banyak(g, ketapang(), kK);
    const pancar = banyak(g, merge([[G.ball(0.075, 6), '#dff5fc']]), Array.from({ length: 48 }, () => [35, 6.5])); pancar.userData.noShadow = true; const ember = new THREE.Mesh(merge([[G.cyl(0.6, 0.4, 0.95, 12), '#54a84a', 0, 0, 0], [G.cyl(0.62, 0.62, 0.1, 12), '#f5cf32', 0, 0.45, 0], [G.cyl(0.05, 0.05, 2, 6), '#e9e5da', 0, 0.1, 0, 0, 0, PI / 2]]), H.bahan().polos[0]); ember.position.set(31, 3, 26); g.add(ember); hidup.pagorakolam = { pancar, ember }; return g;
  };

  /* ---------- gerak ---------- */
  let W = 0; const segar = (m) => { m.instanceMatrix.needsUpdate = true; };
  const tuang = (t) => { const q = t % 7; return q < 5.2 ? sin(t * 2) * 0.04 : -sin((q - 5.2) / 1.8 * PI) * 1.9; };
  S.update = (dt, px, pz, tampak) => {
    if (abs(px - 1750) > 800 || abs(pz + 850) > 600) return; W += dt; uT.value = W % 628.3; let h;
    if ((h = hidup.tirtoyoso) && tampak('tirtoyoso')) { h.em.rotation.x = -tuang(W); for (let i = 0; i < 7; i++) { const t = W * 0.12 + i * 0.9, a = i * 0.9 + Math.floor(t * 2) * 0.35 + max(0, (t * 2 % 1) * 3 - 2) * 0.35, r = 1.9 + (i % 3) * 1.05, lompat = max(0, (t * 2 % 1) * 3 - 2); taruh(h.kl, i, -46 + sin(a) * r, 0.14 + sin(lompat * PI * 2) ** 2 * 0.16, -7.2 + cos(a) * r * 0.9, a + PI / 2, 1.2); } segar(h.kl); }
    if ((h = hidup.tamantirto) && tampak('tamantirto')) { for (let i = 0; i < 3; i++) { const a = W * 0.035 + i * 2.1; taruh(h.sampan, i, TK[0] + cos(a) * 18, 0.2 + sin(W + i) * 0.03, TK[1] + sin(a) * 8.5, -atan2(8.5 * cos(a), -18 * sin(a)) + PI / 2, 1.1); } segar(h.sampan); }
    if ((h = hidup.pagora) && tampak('pagora')) {
      for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, a = W * 0.07 * (i % 2 ? 1 : 1) + i * 2.1, x = KP2[0] + s * 14.6 + cos(a) * 7.8, z = KP2[1] + sin(a) * 11.2; if (i === 2) taruh(h.bebek, i, KP2[0] - 16, 0.12, KP2[1] + RZ - 6.4, 0.3, 1.15); else taruh(h.bebek, i, x, 0.12 + sin(W * 1.3 + i) * 0.03, z, atan2(-7.8 * sin(a), 11.2 * cos(a)), 1.15, sin(W + i) * 0.02); } segar(h.bebek);
      for (let i = 0; i < 40; i++) { const a = i % 10 / 10 * PI * 2, t = (W * 0.7 + Math.floor(i / 10) / 4 + (i % 2) * 0.1) % 1; taruh(h.pancar, i, PATUNG[0] + sin(a) * (3.7 - t * 1.4), 0.6 + 4 * t * (1 - t) * 1.1, PATUNG[1] + cos(a) * (3.7 - t * 1.4), 0, 1.3 - t * 0.5); } segar(h.pancar); }
    if ((h = hidup.pagorasatwa) && tampak('pagorasatwa')) { for (let i = 0; i < 4; i++) { const a = W * (0.05 + i * 0.006) + i * 1.7, rx = 4 + (i % 2) * 2.4, rz = 3.4 + (i % 2) * 1.6; taruh(h.rusa, i, -51 + cos(a) * rx, 0.1 + abs(sin(W * 3 + i)) * 0.02, -98.6 + sin(a) * rz, atan2(-rx * sin(a), rz * cos(a)), 1 - (i === 3) * 0.35); } segar(h.rusa); for (let i = 0; i < 2; i++) taruh(h.owa, i, -3 + (i ? 1.8 : -1.8) + sin(W * 0.5 + i * 2) * 1.2, i ? 2.7 : 1.8, -64, PI + sin(W * 0.4 + i) * 0.5, 1, sin(W * 1.6 + i) * 0.3); segar(h.owa); }
    if ((h = hidup.pagoramain) && tampak('pagoramain')) { h.putar.rotation.y = W * 0.7; h.kuda.rotation.y = -W * 0.45; for (let i = 0; i < 3; i++) taruh(h.ayun, i, AYUN[0] - 2 + i * 2, 2.48, AYUN[1], 0, 1, sin(W * 2.1 + i * 1.3) * (0.18 + i * 0.12)); segar(h.ayun); for (let i = 0; i < 4; i++) { const a = W * 0.09 - i * 0.092; taruh(h.sepur, i, -8.5 + cos(a) * 20.9, 0.02, 9 + sin(a) * 23.5, atan2(-20.9 * sin(a), 23.5 * cos(a))); } segar(h.sepur); }
    if ((h = hidup.pagorakolam) && tampak('pagorakolam')) { h.ember.rotation.x = tuang(W + 3); for (let i = 0; i < 48; i++) { if (i < 24) { const a = i % 8 / 8 * PI * 2, t = (W * 0.8 + Math.floor(i / 8) / 3) % 1; taruh(h.pancar, i, 35 + sin(a) * t * 1.9, 1.1 + 4 * t * (1 - t) * 0.9 - t * 0.85, 6.5 + cos(a) * t * 1.9, 0, 1.1); } else { const s = i % 2 ? 1 : -1, t = (W * 0.6 + Math.floor((i - 24) / 2) / 12) % 1, d = 1.7 + t * 2.6; taruh(h.pancar, i, 35 + s * 6.2 - s * sin(1) * d, 1.95 + 1.6 * t - 3.4 * t * t, 4 + cos(1) * d, 0, 1); } } segar(h.pancar); }
  };
  return S;
}
