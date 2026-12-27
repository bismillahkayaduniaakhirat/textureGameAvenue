/* =========================================================
   Dolan Kediri - rel dan kereta api: jalur dengan bantalan dan kerikil, lokomotif diesel, gerbong penumpang.
   Bentuk karangan sendiri bergaya kereta Indonesia, tanpa logo. Kendaraan menghadap +z, roda berdiri di atas rel.
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat } from './bentuk.js?v=1.11.0';
const { PI, hypot, max, min, floor, random } = Math;

/* ---------- jalur ---------- */
const CELL = 24, kunci = (x, z) => floor(x / CELL) + ',' + floor(z / CELL);
export function createRel({ scene, lam, canvasTex, offsetLine }) {
  const R = { garis: [] }, grid = new Map(); let gambar = null;
  // di atas jalur rel? tepi = jarak tambahan dari pinggir kerikil
  R.di = (x, z, tepi = 0) => { for (const [ax, az, bx, bz] of grid.get(kunci(x, z)) || []) { const dx = bx - ax, dz = bz - az, t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (hypot(x - ax - dx * t, z - az - dz * t) < 1.8 + tepi) return true; } return false; };
  R.tambah = (list) => {
    for (const p of list) {
      R.garis.push(p);
      for (let i = 0; i + 3 < p.length; i += 2) { const s = p.slice(i, i + 4), n = Math.ceil(hypot(s[2] - s[0], s[3] - s[1]) / 10) || 1, ada = new Set(); for (let q = 0; q <= n; q++) for (const a of [-9, 0, 9]) for (const b of [-9, 0, 9]) { const k = kunci(s[0] + (s[2] - s[0]) * q / n + a, s[1] + (s[3] - s[1]) * q / n + b); if (ada.has(k)) continue; ada.add(k); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); } }
    }
  };
  const batu = canvasTex(256, 256, (g) => { // melintang = u, memanjang = v (2,4 m = empat bantalan)
    const W = 256; g.clearRect(0, 0, W, W); g.fillStyle = '#82796d'; g.fillRect(16, 0, W - 32, W);
    for (let i = 0; i < 2600; i++) { const c = 96 + random() * 80 | 0; g.fillStyle = `rgb(${c + 8},${c},${c - 10})`; g.beginPath(); g.arc(6 + random() * (W - 12), random() * W, 2 + random() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) { const y = i * 64 + 18; g.fillStyle = 'rgba(40,32,24,.45)'; g.fillRect(36, y + 3, W - 72, 27); g.fillStyle = '#b5aea2'; g.fillRect(36, y, W - 72, 24); g.fillStyle = '#cbc5b9'; g.fillRect(36, y, W - 72, 5); for (const x of [77, 179]) { g.fillStyle = '#5a4a3c'; g.fillRect(x - 11, y + 4, 22, 15); } }
  }); batu.wrapS = THREE.ClampToEdgeWrapping; batu.wrapT = THREE.RepeatWrapping; batu.anisotropy = 8;
  const kerikil = canvasTex(256, 256, (g) => { g.fillStyle = '#8b8275'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const c = 100 + random() * 76 | 0; g.fillStyle = `rgb(${c + 8},${c},${c - 10})`; g.beginPath(); g.arc(random() * 256, random() * 256, 2 + random() * 3, 0, 7); g.fill(); } }); kerikil.wrapS = kerikil.wrapT = THREE.RepeatWrapping; kerikil.anisotropy = 8;
  const mKerikil = lam({ map: kerikil, side: THREE.DoubleSide });
  // emplasemen: di antara jalur yang berjajar tanahnya kerikil, bukan rumput
  const jajar = (x, z, nx, nz) => { for (const a of [3.4, 4.6, 5.8, 7, 8.2, 9.4]) if (R.di(x + nx * a, z + nz * a, -1.0)) return a; return 0; };
  const mBatu = lam({ map: batu, alphaTest: 0.5 }), mRel = lam({ vertexColors: true });
  // satu lembar sepanjang garis; sambungan disudutkan supaya tikungan tidak bercelah
  const lembar = (B, p, a, b, ya, yb, warna) => { const L = offsetLine(p, a), M = offsetLine(p, b); let s = 0; for (let i = 0; i < p.length; i += 2) { if (i) s += hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); const n = B.pos.length / 3; B.pos.push(L[i], ya, L[i + 1], M[i], yb, M[i + 1]); B.uv.push(0, s / 2.4, 1, s / 2.4); if (warna) for (let q = 0; q < 2; q++) B.col.push(...warna); if (i) B.idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } };
  const jadi = (B, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2)); if (B.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3)); g.setIndex(B.idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; return m; };
  mBatu.side = mRel.side = THREE.DoubleSide;
  R.gambar = () => {
    if (gambar) { gambar.removeFromParent(); gambar.children.forEach((m) => m.geometry.dispose()); }
    const A = { pos: [], uv: [], col: [], idx: [] }, B = { pos: [], uv: [], col: [], idx: [] }, atas = [0.62, 0.64, 0.66], sisi = [0.2, 0.13, 0.09];
    R.garis.forEach((p, i) => { lembar(A, p, -1.8, 1.8, 0.03 + (i % 9) * 0.0012, 0.03 + (i % 9) * 0.0012); for (const o of [-0.72, 0.72]) { lembar(B, p, o - 0.05, o + 0.05, 0.15, 0.15, atas); lembar(B, p, o - 0.05, o - 0.09, 0.15, 0.03, sisi); lembar(B, p, o + 0.09, o + 0.05, 0.03, 0.15, sisi); } });
    const K = { pos: [], uv: [], col: [], idx: [] };
    for (const p of R.garis) for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], D = hypot(dx, dz); if (D < 0.1) continue; const ux = dx / D, uz = dz / D;
      for (let s = 0; s < D; s += 4) { const e = min(D, s + 4), m = (s + e) / 2; for (const sg of [-1, 1]) { const nx = uz * sg, nz = -ux * sg, a = jajar(p[i] + ux * m, p[i + 1] + uz * m, nx, nz); if (!a) continue; const n = K.pos.length / 3; for (const [t, o] of [[s, 0], [s, a], [e, 0], [e, a]]) { const x = p[i] + ux * t + nx * o, z = p[i + 1] + uz * t + nz * o; K.pos.push(x, 0.026, z); K.uv.push(x / 2.4, z / 2.4); } K.idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } }
    }
    gambar = new THREE.Group(); gambar.add(jadi(K, mKerikil), jadi(A, mBatu), jadi(B, mRel)); scene.add(gambar);
  };
  return R;
}

/* ---------- kereta ---------- */
const PUTIH = '#f2f1ea', BIRU = '#24457c', JINGGA = '#f07a22', GELAP = '#23262d', KACA = '#26323d', ABU = '#a9afb5', BESI = '#4a4e55';
export const mat = propMat(); mat.userData.solid = true;
const bentuk = (pts) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return s; };
export const tarikZ = (pts, L, b = 0.06) => new THREE.ExtrudeGeometry(bentuk(pts), { depth: L - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -L / 2 + b);
export const tarikX = (pts, w, b = 0.1) => tarikZ(pts, w, b).rotateY(-PI / 2); // pts = [z, y]
export const cermin = (pts) => [...pts, ...pts.slice().reverse().filter(([x]) => x > 0.001).map(([x, y]) => [-x, y])];
export function bogie(p, z, gandar) {
  for (const s of [-1, 1]) {
    p.push([G.box(0.16, 0.26, gandar.length * 1.25 + 0.5, 0.06), BESI, s * 1.02, 0.72, z]);
    for (const a of gandar) p.push([G.cyl(0.44, 0.44, 0.13, 22), '#6d7178', s * 0.74, 0.58, z + a, 0, 0, PI / 2], [G.cyl(0.49, 0.49, 0.05, 22), '#55585f', s * 0.65, 0.58, z + a, 0, 0, PI / 2], [G.cyl(0.13, 0.13, 0.16, 12), GELAP, s * 1.06, 0.58, z + a, 0, 0, PI / 2], [G.cyl(0.08, 0.08, 0.36, 10), '#8a8f96', s * 1.06, 0.92, z + a + 0.42]);
  }
  for (const a of gandar) p.push([G.cyl(0.08, 0.08, 1.4, 10), BESI, 0, 0.58, z + a, 0, 0, PI / 2]);
  p.push([G.box(1.7, 0.3, 1.0, 0.08), GELAP, 0, 0.86, z]);
}
export function lokomotif() {
  const p = [[G.box(2.7, 0.3, 13.7, 0.05), GELAP, 0, 1.2, 0], [G.box(2.2, 0.62, 3.2, 0.2), '#2f3743', 0, 0.78, 0]];
  bogie(p, 4.3, [-1.35, 0, 1.35]); bogie(p, -4.3, [-1.35, 0, 1.35]);
  // ruang mesin: lebih sempit dari kabin, ada jalan setapak berpagar di kedua sisi
  p.push([tarikZ(cermin([[0, 3.72], [0.62, 3.66], [0.92, 3.42], [0.95, 1.33]]), 8.8, 0.04), PUTIH, 0, 0, 0], [G.flat(1.93, 0.72, 8.7), BIRU, 0, 1.72, 0], [G.flat(1.94, 0.16, 8.7), JINGGA, 0, 2.18, 0]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) p.push([G.flat(0.02, 0.95, 0.025), '#b9bab6', s * 0.955, 2.78, -2.6 + i * 0.85]);
    for (const z of [2.7, 3.5, -3.6]) { p.push([G.flat(0.03, 0.72, 0.66), GELAP, s * 0.95, 2.86, z]); for (let i = 0; i < 6; i++) p.push([G.flat(0.03, 0.05, 0.62), '#6d727a', s * 0.965, 2.56 + i * 0.12, z]); }
    for (let i = 0; i < 7; i++) p.push([G.cyl(0.018, 0.018, 0.95, 6), '#f2c23c', s * 1.27, 1.82, -4.0 + i * 1.333]);
    p.push([G.cyl(0.02, 0.02, 8.1, 6), '#f2c23c', s * 1.27, 2.3, 0, PI / 2], [G.cyl(0.014, 0.014, 8.1, 6), '#f2c23c', s * 1.27, 1.85, 0, PI / 2]);
  }
  for (const z of [-3.4, -2.1, 2.9]) p.push([G.cyl(0.56, 0.6, 0.12, 20), ABU, 0, 3.74, z], [G.cyl(0.47, 0.47, 0.02, 20), GELAP, 0, 3.81, z]);
  p.push([G.box(0.5, 0.26, 0.8, 0.06), GELAP, 0, 3.8, 0.4], [G.box(0.9, 0.12, 1.4, 0.05), ABU, 0, 3.75, -0.8]);
  for (const s of [-1, 1]) { // kabin di dua ujung
    const r = s > 0 ? 0 : PI, k = (g, c, x, y, z, rx = 0) => p.push([g.rotateX(rx).translate(x, y, z).rotateY(r), c]);
    k(tarikX([[4.35, 1.33], [6.62, 1.33], [6.74, 1.6], [6.74, 2.42], [6.24, 3.52], [5.9, 3.86], [4.35, 3.86]], 2.72), PUTIH, 0, 0, 0);
    k(tarikX([[4.33, 1.35], [6.65, 1.35], [6.765, 1.62], [6.765, 2.08], [4.33, 2.08]], 2.745, 0.1), BIRU, 0, 0, 0); k(tarikX([[4.33, 2.1], [6.77, 2.1], [6.77, 2.26], [4.33, 2.26]], 2.75, 0.06), JINGGA, 0, 0, 0);
    for (const x of [-0.59, 0.59]) { k(G.box(1.06, 0.86, 0.05, 0.02), KACA, x, 2.98, 6.5, -0.427); k(G.flat(0.03, 0.62, 0.02), '#0f1216', x, 2.9, 6.57, -0.7); }
    for (const x of [-1, 1]) {
      k(G.box(0.05, 0.66, 0.82, 0.02), KACA, x * 1.35, 3.02, 5.62); k(G.flat(0.03, 2.0, 0.62), '#dcdcd4', x * 1.36, 2.5, 4.82); k(G.box(0.05, 0.6, 0.4, 0.02), KACA, x * 1.365, 3.02, 4.82);
      k(G.cyl(0.13, 0.13, 0.07, 16), '#fff6d2', x * 0.92, 1.88, 6.78, PI / 2); k(G.cyl(0.08, 0.08, 0.06, 14), '#d8322a', x * 0.62, 1.88, 6.78, PI / 2);
      for (let i = 0; i < 3; i++) k(G.box(0.42, 0.05, 0.3, 0.02), BESI, x * 1.12, 0.5 + i * 0.28, 6.55); k(G.cyl(0.018, 0.018, 1.1, 6), '#f2c23c', x * 1.3, 1.9, 6.9 - 0.28);
    }
    for (const x of [-0.13, 0.13]) k(G.cyl(0.11, 0.11, 0.1, 14), '#fff6d2', x, 3.72, 6.12, PI / 2); k(G.box(0.62, 0.3, 0.14, 0.05), GELAP, 0, 3.72, 6.03);
    k(G.box(2.5, 0.52, 0.14, 0.04), '#c8342a', 0, 0.86, 6.82); for (let i = -2; i <= 2; i++) k(G.flat(0.2, 0.5, 0.02), '#f2efe6', i * 0.5, 0.86, 6.9); // bemper bergaris
    k(G.box(0.3, 0.26, 0.5, 0.06), GELAP, 0, 0.98, 7.1); k(tarikX([[6.6, 0.24], [6.98, 0.24], [6.86, 0.62], [6.6, 0.62]], 2.1, 0.03), BESI, 0, 0, 0);
    k(G.cyl(0.05, 0.09, 0.42, 10), '#d9b25a', 0.5, 4.0, 5.2, PI / 2);
  }
  return new THREE.Mesh(merge(p), mat);
}
export function gerbong() {
  const L = 14.4, p = [[tarikZ(cermin([[0, 3.86], [0.6, 3.8], [1.05, 3.6], [1.33, 3.2], [1.4, 2.8], [1.4, 1.5], [1.32, 1.08]]), L, 0.05), PUTIH], [tarikZ(cermin([[0, 3.875], [0.6, 3.815], [1.06, 3.612], [1.2, 3.42]]), L - 0.1, 0.03), ABU]];
  bogie(p, 4.9, [-0.95, 0.95]); bogie(p, -4.9, [-0.95, 0.95]);
  for (const s of [-1, 1]) {
    p.push([G.flat(0.03, 0.5, L - 0.12), BIRU, s * 1.395, 1.52, 0], [G.flat(0.032, 0.12, L - 0.12), JINGGA, s * 1.397, 1.85, 0], [G.flat(0.02, 0.86, 10.9), '#3d5f94', s * 1.396, 2.58, 0]);
    for (let i = 0; i < 9; i++) p.push([G.box(0.05, 0.7, 0.92, 0.02), KACA, s * 1.395, 2.58, -4.8 + i * 1.2], [G.flat(0.052, 0.02, 0.86), '#7d8790', s * 1.397, 2.78, -4.8 + i * 1.2]);
    for (const z of [-6.35, 6.35]) p.push([G.box(0.05, 1.98, 0.8, 0.02), '#d6d8d8', s * 1.39, 2.14, z], [G.box(0.06, 0.62, 0.42, 0.02), KACA, s * 1.395, 2.66, z], [G.cyl(0.016, 0.016, 1.1, 6), '#8a8f96', s * 1.45, 2.1, z + 0.5], [G.box(0.3, 0.05, 0.76, 0.02), BESI, s * 1.28, 0.62, z], [G.box(0.3, 0.05, 0.76, 0.02), BESI, s * 1.28, 0.9, z]);
    p.push([G.cyl(0.07, 0.07, 0.05, 12), '#d8322a', s * 1.0, 3.2, -L / 2 - 0.01, PI / 2]);
  }
  for (const z of [-3.6, 3.6]) { p.push([G.box(1.7, 0.3, 2.3, 0.1), '#c6cbcf', 0, 3.96, z]); for (const q of [-0.55, 0.55]) p.push([G.cyl(0.38, 0.38, 0.03, 18), BESI, 0, 4.12, z + q]); }
  for (const s of [-1, 1]) p.push([G.box(1.16, 2.3, 0.36, 0.05), GELAP, 0, 2.2, s * (L / 2 + 0.16)], [G.box(1.22, 2.36, 0.06, 0.03), BESI, 0, 2.2, s * (L / 2 + 0.2)], [G.box(0.28, 0.24, 0.6, 0.05), GELAP, 0, 0.98, s * (L / 2 + 0.2)]);
  p.push([G.box(2.1, 0.5, 2.6, 0.08), BESI, 0, 0.82, 0.6], [G.box(1.6, 0.42, 1.3, 0.08), '#5d626a', 0, 0.86, -1.9], [G.cyl(0.2, 0.2, 1.5, 12), '#7b8087', 0.7, 0.8, 2.75, PI / 2], [G.box(2.5, 0.12, L - 0.3, 0.03), GELAP, 0, 1.08, 0]);
  return new THREE.Mesh(merge(p), mat);
}
// satu garis panjang: jalur awal disambung dengan potongan yang ujungnya paling dekat (paling jauh 40 m)
export function sambung(awal, ways) {
  const sisa = ways.map((p) => p.slice()); let line = awal.slice();
  for (const depan of [false, true]) for (;;) {
    const x = depan ? line[0] : line.at(-2), z = depan ? line[1] : line.at(-1); let bd = 40, best = -1, balik = false;
    sisa.forEach((p, i) => { const a = hypot(p[0] - x, p[1] - z), b = hypot(p.at(-2) - x, p.at(-1) - z); if (min(a, b) < bd) { bd = min(a, b); best = i; balik = b < a; } });
    if (best < 0) break; let q = sisa.splice(best, 1)[0]; if (balik !== depan) { const r = []; for (let i = q.length - 2; i >= 0; i -= 2) r.push(q[i], q[i + 1]); q = r; }
    line = depan ? [...q, ...line] : [...line, ...q];
  }
  return line;
}
