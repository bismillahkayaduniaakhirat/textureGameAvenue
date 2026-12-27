/* =========================================================
   Dolan Kediri - kendaraan wisata: andong dengan kudanya, kereta kelinci (gerbongnya ikut berbelok), mobil kayuh lampu.
   Depan = +z, meter. Titik genggam, jok dan pijakan sama dengan DUDUK di motor.js. Rancangan sendiri, tanpa merek.
   ========================================================= */
import * as THREE from 'three';
import { pipa, busur } from './lengkung.js?v=1.11.0';
import { mobil3d, matMobil, bulat, tandai } from './mobil.js?v=1.11.0';
import { G, loft, kilau, DUDUK, karet, hitam, besi, krom, lampu, merah } from './motor.js?v=1.11.0';
const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math, kuning = '#e8b21c', sein = '#f0962e';
const jala = (p, c = '#ffffff') => { const m = new THREE.Mesh(kilau(p, c), matMobil); m.castShadow = true; return m; };
const E = (S, e) => S.map((q) => [...q.slice(0, 4), e, q[4] || 0]);

/* ---------- kuda: badan berotot, kaki dua ruas, berjalan dan berderap ---------- */
export function kudaAndong(col = '#7a4526', gelap = '#2a1c15') {
  const g = new THREE.Group(), b = new THREE.Group(), kaki = '#3a241a', sabuk = '#2b211c'; g.add(b);
  b.add(jala([
    [loft(E([[-0.86, 1.2, 0.05, 0.1], [-0.8, 1.2, 0.17, 0.2], [-0.62, 1.2, 0.255, 0.27], [-0.4, 1.2, 0.27, 0.28], [-0.12, 1.15, 0.265, 0.275], [0.16, 1.14, 0.265, 0.29], [0.4, 1.17, 0.245, 0.3], [0.58, 1.19, 0.2, 0.27], [0.72, 1.2, 0.12, 0.18], [0.77, 1.2, 0.04, 0.08]], 2.3)), col],
    ...[-1, 1].flatMap((s) => [[G.ball(0.2, 14), col, s * 0.13, 1.12, -0.58, 0.15, 0, 0, 0.72, 1.35, 1.15], [G.ball(0.17, 14), col, s * 0.13, 1.06, 0.5, -0.2, 0, 0, 0.66, 1.4, 1]]),
    ...[-0.03, 0, 0.03].map((x, i) => [pipa([[x * 0.6, 1.34, -0.82], [x, 1.32, -0.96], [x * 1.6, 1.05, -1.04], [x * 1.8, 0.72, -1.0 + i * 0.02], [x, 0.55, -0.97]], 0.034, 10, 7), gelap]),
    [pipa(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 2 * PI; return [0.262 * cos(a), 1.15 + 0.3 * sin(a), 0.2]; }), 0.016, 24, 5), sabuk], [G.box(0.24, 0.05, 0.2, 0.02), '#8d1f1c', 0, 1.45, 0.2],
    ...[-1, 1].map((s) => [pipa([[s * 0.27, 1.16, 0.2], [s * 0.27, 1.13, 0.5], [s * 0.12, 1.12, 0.78], [0, 1.12, 0.81]], 0.016, 12, 5), sabuk]),
  ], col));
  const K = new THREE.Group(); K.position.set(0, 1.3, 0.56); b.add(K);
  K.add(jala([
    [loft([[-0.2, -0.02, 0.14, 0.23], [-0.05, 0.05, 0.145, 0.24], [0.15, 0.17, 0.115, 0.19], [0.36, 0.3, 0.09, 0.15], [0.52, 0.38, 0.082, 0.125], [0.62, 0.41, 0.06, 0.08]].map((q) => [...q, 2.2]), { sumbu: 'y' }), col],
    [loft([[-0.15, 0, 0.055, 0.07], [-0.09, 0, 0.088, 0.115], [0.04, 0, 0.092, 0.12], [0.16, -0.005, 0.072, 0.092], [0.3, -0.01, 0.055, 0.066], [0.38, -0.012, 0.06, 0.062], [0.43, -0.012, 0.045, 0.042]].map((q) => [...q, 2.4])), col, 0, 0.55, 0.45, 0.72], [G.ball(0.055, 10), kaki, 0, 0.285, 0.735, 0.7, 0, 0, 1.05, 0.95, 0.75],
    [loft([[-0.1, 0.12, 0.004, 0.01], [0, 0.124, 0.018, 0.012], [0.18, 0.105, 0.012, 0.012], [0.26, 0.085, 0.004, 0.006]].map((q) => [...q, 2.2])), '#efe6da', 0, 0.55, 0.45, 0.72],
    ...Array.from({ length: 26 }, (_, i) => { const t = i / 25, y = t * 0.63, z = -0.19 + t * 0.44, w = 0.13 - t * 0.035; return [pipa([[-0.01, y + 0.035, z + 0.01], [0.06, y + 0.02, z + 0.0], [w, y - 0.07, z + 0.035], [w + 0.014, y - 0.17, z + 0.05]], 0.024, 7, 5), gelap]; }), [pipa([[0, -0.04, -0.21], [0, 0.3, 0.02], [0, 0.63, 0.26]], 0.03, 10, 6), gelap], [G.ball(0.05, 10), gelap, 0, 0.67, 0.43, 0.6, 0, 0, 0.7, 0.6, 1.7],
    ...[-1, 1].flatMap((s) => [[loft([[0, 0, 0.028, 0.018], [0.05, 0, 0.034, 0.02], [0.13, 0.006, 0.006, 0.006]].map((q) => [...q, 2]), { sumbu: 'y' }), col, s * 0.062, 0.65, 0.35, 0.12, 0, -s * 0.18], [G.ball(0.021, 12), '#14100e', s * 0.083, 0.555, 0.5], [G.ball(0.013, 8), '#1a1210', s * 0.036, 0.3, 0.76], [G.box(0.012, 0.1, 0.1, 0.004), sabuk, s * 0.108, 0.57, 0.46, 0.7],
      [pipa([[s * 0.06, 0.66, 0.33], [s * 0.1, 0.5, 0.44], [s * 0.066, 0.36, 0.62]], 0.0085, 8, 5), sabuk], [G.ball(0.02, 8), kuning, s * 0.068, 0.36, 0.63]]),
    [pipa(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 * PI; return [0.07 * cos(a), 0.375 + 0.075 * sin(a) * 0.8, 0.645 + 0.075 * sin(a) * 0.62]; }), 0.009, 18, 5), sabuk], [pipa([[-0.09, 0.62, 0.49], [0, 0.66, 0.53], [0.09, 0.62, 0.49]], 0.01, 6, 5), '#c8202c'], [G.caps(0.022, 0.12), '#c8202c', 0, 0.8, 0.38], [G.ball(0.032, 8), kuning, 0, 0.88, 0.38],
  ], col));
  const L = []; for (const [x, z, blk] of [[0.13, 0.46, 0], [-0.13, 0.46, 0], [0.14, -0.6, 1], [-0.14, -0.6, 1]]) {
    const a = new THREE.Group(), c = new THREE.Group(), h = blk ? 0.46 : 0.5; a.position.set(x, 1.02, z); c.position.set(0, -h, 0); a.add(c); b.add(a);
    a.add(jala([[loft([[-h - 0.03, 0, 0.044, 0.05], [-h + 0.06, 0, 0.046, 0.054], [-0.22, 0, blk ? 0.066 : 0.062, blk ? 0.095 : 0.078], [0, 0.0, blk ? 0.1 : 0.085, blk ? 0.16 : 0.115], [0.1, 0, 0.06, 0.09]].map((q) => [...q, 2.1]), { sumbu: 'y' }), col]], col));
    const u = 1.02 - h; c.add(jala([[loft([[-u + 0.07, 0.03, 0.034, 0.04], [-u + 0.13, 0.008, 0.04, 0.045], [-u + 0.19, 0, 0.029, 0.034], [-0.12, 0, 0.03, 0.036], [0, 0, 0.044, 0.05], [0.04, 0, 0.03, 0.036]].map((q) => [...q, 2.1]), { sumbu: 'y' }), kaki], [loft([[-u, 0.045, 0.058, 0.068], [-u + 0.05, 0.035, 0.05, 0.056], [-u + 0.085, 0.028, 0.04, 0.046]].map((q) => [...q, 2.2]), { sumbu: 'y' }), '#17120f']], col)); L.push([a, c, blk]);
  }
  /* kaki bersilangan: kiri depan bersama kanan belakang; ruas bawah terlipat hanya saat kaki mengayun maju */
  let f = 0.4, t = 0; const atur = (A) => { L.forEach(([a, c, blk], i) => { const q = f + (i === 0 || i === 3 ? 0 : PI) + (blk ? 0.35 : 0), ayun = max(0, -cos(q)); a.rotation.x = (blk ? 0.12 : 0) + sin(q) * 0.46 * A; c.rotation.x = blk ? -0.12 - sin(q) * 0.1 * A - ayun * 0.95 * A * 0.6 : ayun * 1.15 * A; }); };
  atur(0.12); g.userData.gerak = (dt, v) => { const A = min(1, abs(v) / 4.5); f = (f + dt * (2 + abs(v) * 0.9) * (v < 0 ? -1 : 1) * (abs(v) > 0.1 ? 1 : 0)) % (2 * PI); t += dt; atur(A); b.position.y = abs(sin(f)) * 0.045 * A; K.rotation.x = sin(f * 2) * 0.05 * A + sin(t * 0.8) * 0.04 * (1 - A); };
  return g;
}

/* ---------- andong: kereta hitam berjari-jari kuning, atap berumbai ---------- */
export function andong(col = '#1b1c20') {
  const g = new THREE.Group(), H = kudaAndong(), gelap = col, jok = '#8d1f1c', p = []; H.position.z = 2.35; g.add(H);
  const A = (P, r, c, n = 0, s = 7) => p.push([pipa(P, r, n || (P.length - 1) * 6, s), c]);
  p.push([loft(E([[-1.95, 1.06, 0.5, 0.05], [-1.9, 1.05, 0.56, 0.09], [-1.0, 1.02, 0.58, 0.075], [-0.1, 1.02, 0.58, 0.075], [0.12, 1.04, 0.56, 0.05]], 5)), gelap], [G.box(1.12, 0.03, 0.62, 0.01), '#6d4c2c', 0, 1.1, -0.96], [G.box(1.1, 0.03, 0.5, 0.01), '#6d4c2c', 0, 1.1, -0.05]);
  for (const [z, s] of [[-0.45, 1], [-1.48, 1]]) { p.push([G.box(1.12, 0.24, 0.44, 0.03), gelap, 0, 1.2, z], [loft(E([[z - 0.25, 1.37, 0.5, 0.04], [z - 0.2, 1.38, 0.56, 0.06], [z + 0.18, 1.38, 0.56, 0.06], [z + 0.24, 1.36, 0.5, 0.04]], 4)), jok]); for (let i = -2; i <= 2; i++) p.push([G.ball(0.016, 6), kuning, i * 0.2, 1.44, z]); }
  p.push([loft([[1.42, -1.74, 0.55, 0.05], [1.6, -1.78, 0.56, 0.06], [1.86, -1.84, 0.54, 0.05], [1.92, -1.86, 0.5, 0.025]].map((q) => [...q, 4]), { sumbu: 'y' }), jok], [loft([[1.36, -0.7, 0.55, 0.03], [1.56, -0.73, 0.55, 0.035], [1.66, -0.75, 0.5, 0.02]].map((q) => [...q, 4]), { sumbu: 'y' }), jok], [loft([[1.04, 0.1, 0.55, 0.02], [1.3, 0.2, 0.56, 0.022], [1.42, 0.27, 0.53, 0.02]].map((q) => [...q, 4]), { sumbu: 'y' }), gelap]);
  for (const s of [-1, 1]) {
    A([[s * 0.58, 1.06, 0.1], [s * 0.6, 1.0, -0.6], [s * 0.6, 1.02, -1.4], [s * 0.57, 1.1, -1.95]], 0.014, kuning); A([[s * 0.57, 1.42, -1.72], [s * 0.6, 1.62, -1.6], [s * 0.6, 1.62, -1.3], [s * 0.59, 1.42, -1.22]], 0.014, kuning);
    for (const z of [0.12, -0.72, -1.86]) A([[s * 0.57, 1.08, z], [s * 0.6, 1.9, z], [s * 0.6, 2.62, z]], 0.017, gelap, 6);
    A([[s * 0.6, 2.58, 0.12], [s * 0.6, 2.42, -0.08], [s * 0.6, 2.62, -0.3]], 0.009, kuning);
    p.push([loft([[1.52, 0.2, 0.03, 0.03], [1.56, 0.2, 0.055, 0.055], [1.72, 0.2, 0.06, 0.06], [1.78, 0.2, 0.03, 0.03], [1.84, 0.2, 0.012, 0.012]].map((q) => [...q, 4, s * 0.7]), { sumbu: 'y' }), kuning], [G.box(0.075, 0.12, 0.08, 0.01), lampu, s * 0.7, 1.64, 0.225], [G.box(0.1, 0.02, 0.03, 0.006), gelap, s * 0.64, 1.54, 0.18]);
    /* pijakan naik, per daun, batang penarik di kiri dan kanan kuda */
    p.push([G.box(0.2, 0.02, 0.26, 0.006), besi, s * 0.66, 0.68, -0.72]); A([[s * 0.58, 1.0, -0.72], [s * 0.64, 0.7, -0.72]], 0.012, besi, 1);
    for (const [z, y] of [[-1.42, 0.62], [0.0, 0.46]]) { A([[s * 0.42, 0.98, z - 0.34], [s * 0.42, y + 0.05, z], [s * 0.42, 0.98, z + 0.34]], 0.017, gelap); A([[s * 0.42, 0.94, z - 0.26], [s * 0.42, y + 0.085, z], [s * 0.42, 0.94, z + 0.26]], 0.014, gelap); }
    A([[s * 0.4, 0.6, 0.02], [s * 0.42, 0.82, 0.5], [s * 0.4, 1.06, 1.3], [s * 0.37, 1.12, 2.3], [s * 0.35, 1.14, 2.95]], 0.023, kuning, 20, 8); A([[s * 0.355, 1.13, 2.55], [s * 0.3, 1.3, 2.55], [0, 1.47, 2.55]], 0.01, '#2b211c', 8, 5);
  }
  A([[-0.4, 0.6, 0.02], [0.4, 0.6, 0.02]], 0.02, gelap, 1); for (const [z, y] of [[-1.42, 0.62], [0, 0.46]]) A([[-0.72, y, z], [0.72, y, z]], 0.024, gelap, 1); A([[0, 0.72, 0], [0, 0.8, -1.42]], 0.03, gelap, 1);
  /* atap melengkung berumbai */
  p.push([loft(E([[-2.02, 2.62, 0.62, 0.02], [-1.96, 2.66, 0.7, 0.06], [-0.9, 2.7, 0.72, 0.085], [0.2, 2.66, 0.7, 0.06], [0.28, 2.62, 0.62, 0.02]], 2.8)), gelap]);
  for (const s of [-1, 1]) for (let i = 0; i < 23; i++) p.push([G.caps(0.012, 0.05), kuning, s * 0.7, 2.56, -1.95 + i * 0.1]); for (const z of [-2.0, 0.26]) for (let i = 0; i < 13; i++) p.push([G.caps(0.012, 0.05), kuning, -0.6 + i * 0.1, 2.56, z]);
  { const [x, y, z] = DUDUK.kuda.supir.pos.stang; for (const s of [-1, 1]) A([[s * x, y, z - 0.08], [s * x, y, z + 0.02], [s * 0.2, 1.62, 1.2], [s * 0.15, 1.7, 2.7], [s * 0.075, 1.67, 3.53]], 0.0085, '#4a2f1f', 18, 5); } // tali kekang
  g.add(jala(p, col));
  const W = []; for (const [z, r] of [[-1.42, 0.62], [0.0, 0.46]]) for (const s of [-1, 1]) {
    const q = [[G.ring(r - 0.014, 0.014), karet, 0, 0, 0, 0, PI / 2, 0, 1, 1, 1.5], [G.ring(r - 0.042, 0.021), kuning, 0, 0, 0, 0, PI / 2, 0, 1, 1, 1.2], [G.cyl(0.06, 0.06, 0.13, 14), kuning, 0, 0, 0, 0, 0, PI / 2], [G.cyl(0.035, 0.035, 0.19, 12), krom, 0, 0, 0, 0, 0, PI / 2]]; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; q.push([pipa([[0, cos(a) * 0.05, sin(a) * 0.05], [0, cos(a) * (r - 0.05), sin(a) * (r - 0.05)]], 0.0125, 1, 6), kuning]); }
    const w = jala(q, col); w.position.set(s * 0.72, r, z); g.add(w); W.push([w, r]);
  }
  g.userData.gerak = (dt, v) => { H.userData.gerak(dt, v); for (const [w, r] of W) w.rotation.x += v * dt / r; }; return g;
}

/* ---------- kereta kelinci: kepala berwajah kelinci dan dua gerbong terbuka ---------- */
const HIJAU = '#2f9a4a', PUTIH = '#f4f2ea', MUDA = '#ef8fa8';
function rodaKecil(p, x, z, r, w, warna = '#e8e6df') { const s = Math.sign(x), h = w / 2, rz = -s * PI / 2, awal = p.length; p.push([bulat([[r * 0.6, -h], [r * 0.9, -h], [r, -h * 0.6], [r, h * 0.6], [r * 0.9, h], [r * 0.6, h * 0.85]], 24), karet, x, r, z, 0, 0, rz], [bulat([[r * 0.62, h * 0.86], [r * 0.5, h * 0.3], [r * 0.25, h * 0.35], [r * 0.2, h * 0.8], [0.001, h * 0.85]], 20), warna, x, r, z, 0, 0, rz]); tandai(p, awal, r, z, r, x); }
function pinggiran(p, w, z0, z1, y, c1, c2) { // tepi atap bergelombang dua warna
  const n = Math.round((z1 - z0) / 0.2); for (let i = 0; i < n; i++) for (const s of [-1, 1]) p.push([G.cyl(0.1, 0.1, 0.012, 14), i % 2 ? c1 : c2, s * w, y, z0 + (i + 0.5) * (z1 - z0) / n, 0, 0, PI / 2]);
  const m = Math.round(w * 2 / 0.2); for (const z of [z0, z1]) for (let i = 0; i < m; i++) p.push([G.cyl(0.1, 0.1, 0.012, 14), i % 2 ? c1 : c2, -w + (i + 0.5) * w * 2 / m, y, z, PI / 2]);
}
const bunga = (p, s, x, y, z, c) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; p.push([G.cyl(0.035, 0.035, 0.01, 10), c, s * x, y + cos(a) * 0.045, z + sin(a) * 0.045, 0, 0, PI / 2]); } p.push([G.cyl(0.026, 0.026, 0.016, 10), kuning, s * x, y, z, 0, 0, PI / 2]); };
const bangku = (p, z, w, c, y = 0.86) => p.push([G.box(w * 2 - 0.16, 0.07, 0.36, 0.03), c, 0, y, z], [G.box(w * 2 - 0.16, 0.36, 0.06, 0.025), c, 0, y + 0.3, z - 0.2, -0.12], [G.box(w * 2 - 0.3, 0.3, 0.06, 0.01), '#6f747b', 0, y - 0.19, z - 0.05]);
function gerbongGeo(col) { // titik nol = poros belakang; kait depan di z = 2.0
  const p = [], w = 0.72, z0 = -0.75, z1 = 1.55; p.push([G.box(w * 2, 0.1, z1 - z0, 0.02), '#4a4e55', 0, 0.48, (z0 + z1) / 2]);
  for (const s of [-1, 1]) { p.push([G.box(0.05, 0.4, z1 - z0, 0.02), col, s * w, 0.68, (z0 + z1) / 2], [G.box(0.06, 0.05, z1 - z0 + 0.04, 0.02), PUTIH, s * w, 0.89, (z0 + z1) / 2], [G.box(0.056, 0.09, z1 - z0, 0.01), PUTIH, s * w, 0.56, (z0 + z1) / 2]); for (const [i, z] of [-0.4, 0.4, 1.2].entries()) bunga(p, s, w + 0.03, 0.73, z, [MUDA, '#f7d04a', '#7fb8e8'][i]); for (const z of [z0 + 0.04, 0.4, z1 - 0.04]) p.push([G.cyl(0.02, 0.02, 1.16, 8), PUTIH, s * (w - 0.01), 1.46, z]); rodaKecil(p, s * 0.56, 0, 0.27, 0.15); p.push([pipa(busur(0.27, 0, 0.33, 10, 170, 8), 0.02, 12, 6), karet, s * 0.56, 0, 0, 0, 0, 0, 4]); }
  for (const z of [z0, z1]) p.push([G.box(w * 2, 0.4, 0.05, 0.02), col, 0, 0.68, z], [G.box(w * 2, 0.05, 0.06, 0.02), PUTIH, 0, 0.89, z]); for (const [i, z] of [-0.36, 0.4, 1.14].entries()) bangku(p, z, w, ['#e2b32a', '#d8483a', '#3f7fc4'][i]);
  p.push([loft(E([[z0 - 0.14, 2.06, 0.74, 0.02], [z0 - 0.08, 2.09, 0.8, 0.05], [0.4, 2.11, 0.81, 0.07], [z1 + 0.08, 2.09, 0.8, 0.05], [z1 + 0.14, 2.06, 0.74, 0.02]], 3)), PUTIH]); pinggiran(p, 0.79, z0 - 0.1, z1 + 0.1, 2.04, col, PUTIH);
  p.push([pipa([[0, 0.42, 1.5], [0, 0.4, 2.0]], 0.026, 1), besi], [G.ball(0.045, 10), besi, 0, 0.4, 2.0], [G.box(0.1, 0.06, 0.03, 0.01), merah, -0.55, 0.62, z0 - 0.03], [G.box(0.1, 0.06, 0.03, 0.01), merah, 0.55, 0.62, z0 - 0.03]); return p;
}
export function keretaKelinci(col = HIJAU) {
  const g = new THREE.Group(), p = [], w = 0.72, z0 = -0.35; /* kepala: poros belakang di z = 0.1, kait di z = -0.5 */
  p.push([G.box(w * 2, 0.1, 1.95, 0.02), '#4a4e55', 0, 0.48, 0.62]);
  for (const s of [-1, 1]) { p.push([G.box(0.05, 0.4, 1.95, 0.02), col, s * w, 0.68, 0.62], [G.box(0.06, 0.05, 1.98, 0.02), PUTIH, s * w, 0.89, 0.62]); bunga(p, s, w + 0.03, 0.72, 0.62, MUDA); for (const z of [z0 + 0.04, 0.62, 1.5]) p.push([G.cyl(0.022, 0.022, 1.2, 8), PUTIH, s * (w - 0.01), 1.48, z]); rodaKecil(p, s * 0.58, 0.1, 0.29, 0.17); rodaKecil(p, s * 0.58, 1.98, 0.29, 0.17);
    p.push([pipa(busur(0.29, 0.1, 0.35, 10, 170, 8), 0.02, 12, 6), karet, s * 0.58, 0, 0, 0, 0, 0, 4], [pipa(busur(0.29, 1.98, 0.37, 0, 180, 10), 0.03, 14, 7), col, s * 0.58, 0, 0, 0, 0, 0, 3.4]); }
  p.push([G.box(w * 2, 0.42, 0.05, 0.02), col, 0, 0.69, z0], [G.box(w * 2 - 0.02, 0.6, 0.05, 0.02), col, 0, 0.78, 1.56]); bangku(p, 0.05, w, '#3f7fc4'); bangku(p, 0.8, w, '#d8483a');
  /* moncong: muka kelinci */
  p.push([loft(E([[1.5, 0.74, 0.62, 0.32], [1.7, 0.76, 0.62, 0.34], [2.05, 0.74, 0.58, 0.32], [2.32, 0.7, 0.46, 0.27], [2.46, 0.68, 0.28, 0.18], [2.5, 0.67, 0.08, 0.06]], 2.7)), PUTIH], [loft(E([[1.52, 0.42, 0.6, 0.08], [2.0, 0.42, 0.58, 0.09], [2.42, 0.42, 0.46, 0.08], [2.52, 0.42, 0.34, 0.05]], 3)), col]);
  for (const s of [-1, 1]) p.push([G.ball(0.13, 18), lampu, s * 0.3, 0.92, 2.24, -0.35, s * 0.3, 0, 1, 1.15, 0.6], [G.ball(0.07, 14), '#1a1a1e', s * 0.29, 0.93, 2.315, -0.35, s * 0.3, 0, 1, 1.25, 0.45], [G.ball(0.022, 8), '#ffffff', s * 0.27, 0.965, 2.345], [G.ball(0.13, 14), '#fbfaf5', s * 0.1, 0.62, 2.44, 0, 0, 0, 1, 0.8, 0.6], [G.box(0.075, 0.12, 0.025, 0.01), '#ffffff', s * 0.042, 0.5, 2.52], [G.ball(0.05, 10), sein, s * 0.5, 0.72, 2.28, 0, 0, 0, 0.8, 0.8, 0.6],
    ...[-0.12, 0.04, 0.2].map((a) => [pipa([[s * 0.16, 0.64 + a * 0.1, 2.5], [s * 0.4, 0.66 + a * 0.6, 2.46]], 0.005, 1, 5), '#55585e']),
    [loft([[2.1, 1.28, 0.05, 0.03], [2.24, 1.28, 0.095, 0.045], [2.44, 1.25, 0.1, 0.042], [2.62, 1.2, 0.065, 0.032], [2.7, 1.17, 0.02, 0.014]].map((q) => [...q, 2.2, s * (0.24 + (q[0] - 2.1) * 0.18)]), { sumbu: 'y' }), PUTIH], [loft([[2.18, 1.322, 0.03, 0.008], [2.3, 1.318, 0.055, 0.012], [2.46, 1.29, 0.052, 0.01], [2.6, 1.235, 0.02, 0.008]].map((q) => [...q, 2.2, s * (0.24 + (q[0] - 2.1) * 0.18)]), { sumbu: 'y' }), MUDA]);
  p.push([G.ball(0.055, 12), MUDA, 0, 0.72, 2.53, 0, 0, 0, 1.2, 0.8, 0.7]);
  p.push([loft(E([[z0 - 0.14, 2.06, 0.74, 0.02], [z0 - 0.08, 2.1, 0.8, 0.05], [0.6, 2.12, 0.81, 0.07], [1.6, 2.09, 0.79, 0.05], [1.68, 2.06, 0.72, 0.02]], 3)), PUTIH]); pinggiran(p, 0.79, z0 - 0.1, 1.62, 2.04, col, PUTIH);
  { const [x, y, z] = DUDUK.kelinci.supir.pos.stang, c = [0, y - 0.03, z + 0.02]; p.push([G.ring(x, 0.014), hitam, ...c, -0.62], [pipa([c, [0, 0.95, 1.56]], 0.018, 1), hitam], [G.box(x * 2, 0.018, 0.03, 0.006), hitam, ...c, 0.5]); }
  p.push([pipa([[0, 0.42, -0.3], [0, 0.4, -0.5]], 0.03, 1), besi]); const kepala = jala(p, col); g.add(kepala);
  const geo = kilau(gerbongGeo(col), col), KAIT = -0.5, JARAK = 2.0, BELAKANG = 0.95, R = [0, 1].map(() => { const m = new THREE.Mesh(geo, matMobil); m.castShadow = true; g.add(m); return { m, x: 0, z: 0, h: 0 }; }); g.userData.ekor = R.map((r) => r.m);
  const lurus = () => R.forEach((r, i) => { r.m.position.set(0, 0, KAIT - JARAK - i * (BELAKANG + JARAK)); r.m.rotation.y = 0; }); lurus();
  /* tiap poros gerbong ditarik oleh kait di depannya, jadi memotong tikungan seperti kereta gandeng sungguhan */
  let awal = true; g.userData.gerak = (dt, v) => {
    const H = g.rotation.y, s = sin(H), c = cos(H); let hx = g.position.x + s * KAIT, hz = g.position.z + c * KAIT, hd = H;
    for (const r of R) {
      let dx = hx - r.x, dz = hz - r.z; const D = hypot(dx, dz); let h = awal || D > JARAK + 1.5 || D < 0.4 ? hd : atan2(dx, dz);
      const beda = atan2(sin(h - hd), cos(h - hd)); h = hd + max(-0.95, min(0.95, v < -0.1 ? beda * Math.exp(-2 * dt) : beda)); r.x = hx - sin(h) * JARAK; r.z = hz - cos(h) * JARAK; r.h = h;
      const lx = r.x - g.position.x, lz = r.z - g.position.z; r.m.position.set(lx * c - lz * s, 0, lx * s + lz * c); r.m.rotation.y = h - H; hx = r.x - sin(h) * BELAKANG; hz = r.z - cos(h) * BELAKANG; hd = h;
    }
    awal = false;
  };
  return g;
}

/* ---------- mobil kayuh lampu: rangka besi berbentuk mobil kodok, pipa lampu warna-warni, empat jok ---------- */
const matLampu = new THREE.MeshBasicMaterial({ vertexColors: true });  matLampu.userData.solid = true; // tidak ikut dilubangi pandangan kamera
export function mobilKayuh(col = '#5a2a86') {
  const g = new THREE.Group(), p = [], n = [], K = DUDUK.kayuh.supir.pos.kayuh, [ky, kz, kr, kx] = K, ungu = '#c25cff', hijau = '#5dff9a', biru = '#58c8ff', pink = '#ff6fc0', emas = '#ffd84a';
  const T = (P, c, r = 0.017, s = 0) => n.push([pipa(P, r, s || (P.length - 1) * 5, 7), c]), kiriKanan = (P, c, r) => { for (const s of [-1, 1]) T(P.map(([x, y, z]) => [s * x, y, z]), c, r); };
  /* lantai, bumper, spatbor cat */
  p.push([G.box(1.02, 0.05, 2.0, 0.02), '#33363c', 0, 0.3, -0.05]); for (const s of [-1, 1]) for (const [z, r] of [[0.86, 0.25], [-0.86, 0.25]]) {
    const awal = p.length; p.push([G.ring(r - 0.022, 0.022), karet, s * 0.6, r, z, 0, PI / 2], [G.ring(r - 0.05, 0.01), krom, s * 0.6, r, z, 0, PI / 2], [G.cyl(0.03, 0.03, 0.09, 12), krom, s * 0.6, r, z, 0, 0, PI / 2]); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; p.push([pipa([[s * 0.6, r + sin(a) * 0.02, z + cos(a) * 0.02], [s * 0.6, r + sin(a) * (r - 0.05), z + cos(a) * (r - 0.05)]], 0.0028, 1, 4), krom]); } tandai(p, awal, r, z, r, s * 0.6);
    p.push([loft(Array.from({ length: 9 }, (_, i) => { const a = (12 + i * 19.5) / 180 * PI, R = r + 0.075; return [z - cos(a) * R, r + sin(a) * R, 0.115 * (i % 8 ? 1 : 0.8), 0.018, 3, s * 0.6]; })), col]); }
  p.push([pipa([[-0.6, 0.25, 0.86], [0.6, 0.25, 0.86]], 0.014, 1), besi], [pipa([[-0.6, 0.25, -0.86], [0.6, 0.25, -0.86]], 0.014, 1), besi]);
  /* kap depan dan belakang membulat, putih bergaris */
  p.push([loft(E([[0.62, 0.52, 0.5, 0.22], [0.8, 0.53, 0.47, 0.23], [1.02, 0.5, 0.38, 0.2], [1.2, 0.44, 0.26, 0.13], [1.27, 0.41, 0.1, 0.05]], 2.3)), '#f1eef5'], [loft(E([[-1.27, 0.42, 0.12, 0.06], [-1.2, 0.46, 0.3, 0.15], [-1.0, 0.53, 0.44, 0.23], [-0.8, 0.56, 0.5, 0.26]], 2.4)), col]);
  for (const s of [-1, 1]) p.push([G.ball(0.095, 16), krom, s * 0.4, 0.55, 1.03, 0, 0, 0, 1, 1, 0.9], [G.ball(0.083, 16), lampu, s * 0.4, 0.55, 1.07, 0, 0, 0, 1, 1, 0.75], [G.box(0.03, 0.2, 1.02, 0.012), col, s * 0.53, 0.42, -0.05], [G.ball(0.04, 10), merah, s * 0.36, 0.55, -1.13, 0, 0, 0, 1, 1, 0.6]);
  /* rangka pipa berlampu: garis atap, tiang, pinggang, gelung spatbor, kerlip bunga di pintu */
  kiriKanan([[0.36, 0.72, 0.94], [0.46, 0.8, 0.66], [0.5, 1.2, 0.46], [0.48, 1.55, 0.16], [0.46, 1.66, -0.2], [0.47, 1.56, -0.62], [0.48, 1.2, -0.95], [0.42, 0.78, -1.16]], ungu, 0.02); kiriKanan([[0.53, 0.55, 0.52], [0.54, 0.74, 0.4], [0.54, 0.76, -0.4], [0.53, 0.55, -0.52]], hijau); kiriKanan([[0.5, 1.6, -0.24], [0.53, 1.1, -0.27], [0.54, 0.76, -0.28]], biru);
  for (const z of [0.86, -0.86]) kiriKanan(busur(0.25, z, 0.365, 5, 175, 12).map(([, y, q]) => [0.72, y, q]), z > 0 ? pink : hijau, 0.014);
  for (const [y, z, w, c] of [[0.8, 0.66, 0.46, hijau], [1.55, 0.16, 0.48, pink], [1.66, -0.2, 0.46, emas], [1.56, -0.62, 0.47, pink], [1.2, -0.95, 0.48, hijau]]) T([[-w, y, z], [-w * 0.4, y + 0.045, z], [w * 0.4, y + 0.045, z], [w, y, z]], c, 0.017); T([[-0.16, 0.79, 0.66], [-0.17, 0.73, 0.95], [-0.11, 0.6, 1.2], [0.11, 0.6, 1.2], [0.17, 0.73, 0.95], [0.16, 0.79, 0.66]], emas, 0.012);
  for (const s of [-1, 1]) for (const [z, c] of [[0.14, pink], [-0.12, biru]]) T(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * 2 * PI, r = 0.055 + 0.02 * cos(a * 5); return [s * 0.555, 0.56 + r * sin(a), z + r * cos(a)]; }), c, 0.007, 40);
  p.push([loft(E([[-0.7, 1.6, 0.38, 0.012], [-0.4, 1.68, 0.46, 0.02], [-0.1, 1.68, 0.46, 0.02], [0.2, 1.57, 0.4, 0.012]], 3)), col]); // atap
  T([[-0.07, 1.74, -0.2], [-0.12, 1.92, -0.2], [-0.07, 1.98, -0.2], [-0.02, 1.78, -0.2], [0.02, 1.78, -0.2], [0.07, 1.98, -0.2], [0.12, 1.92, -0.2], [0.07, 1.74, -0.2], [-0.07, 1.74, -0.2]], hijau, 0.011);
  /* jok merah muda, setir, tuas */
  for (const [z, y] of [[DUDUK.kayuh.supir.pos.pinggul[1] - 0.02, 0.58], [DUDUK.kayuh.bonceng.pos.pinggul[1] - 0.02, 0.62]]) p.push([loft(E([[z - 0.2, y, 0.38, 0.05], [z - 0.14, y, 0.42, 0.065], [z + 0.16, y, 0.42, 0.06], [z + 0.22, y - 0.01, 0.38, 0.04]], 4)), '#f0a3b9'], [loft([[y + 0.06, z - 0.2, 0.4, 0.04], [y + 0.25, z - 0.24, 0.42, 0.05], [y + 0.44, z - 0.29, 0.39, 0.04], [y + 0.5, z - 0.31, 0.32, 0.02]].map((q) => [...q, 4]), { sumbu: 'y' }), '#f0a3b9'], [G.box(0.6, y - 0.36, 0.3, 0.01), '#3b3e45', 0, (y + 0.3) / 2 - 0.03, z]);
  { const [x, y, z] = DUDUK.kayuh.supir.pos.stang, c = [0, y - 0.02, z + 0.02]; p.push([G.ring(x, 0.013), hitam, ...c, -0.5], [G.box(x * 2, 0.016, 0.03, 0.005), hitam, ...c, 0.6], [pipa([c, [0, 0.62, 0.72]], 0.014, 1), krom]); }
  p.push([G.cyl(0.02, 0.02, 0.22, 10), krom, 0, ky, kz, 0, 0, PI / 2], [pipa([[0, 0.3, kz], [0, ky, kz]], 0.02, 1), besi]);
  g.add(jala(p, col)); const L = new THREE.Mesh(kilau(n, '#ffffff'), matLampu); L.userData.noShadow = true; g.add(L);
  const eng = new THREE.Group(), pd = []; eng.position.set(0, ky, kz); g.add(eng); eng.add(jala([-1, 1].map((s) => [G.box(0.012, kr, 0.022, 0.004), krom, s * 0.08, -s * kr / 2, 0])));
  for (const s of [-1, 1]) { const m = jala([[G.box(0.085, 0.022, 0.07, 0.006), karet, s * kx, 0, 0]]); g.add(m); pd.push([m, s]); }
  let f = 0.6; const taruh = () => { eng.rotation.x = f; for (const [m, s] of pd) { const a = f + (s > 0 ? PI : 0); m.position.set(0, ky + kr * cos(a), kz + kr * sin(a)); } g.userData.fase = f; }; taruh();
  g.userData.gerak = (dt, v) => { if (v > 0.15) { f = (f + v * dt / 0.55) % (2 * PI); taruh(); } }; return g;
}
