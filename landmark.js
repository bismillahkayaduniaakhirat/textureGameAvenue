/* =========================================================
   Dolan Kediri - landmark buatan tangan di sekitar Jalan Veteran:
   Taman Sekartaji, Bundaran Sekartaji (tugu UKS), Gereja Merah (GPIB Immanuel), Monumen Kediri Syu, SMAN 1, SMAN 2.
   Semua model dan tekstur digambar sendiri di sini; foto hanya dipakai sebagai acuan bentuk.
   Tiap landmark punya bingkai lokal: +z = depan (arah orang memandangnya dari jalan), +x = kanan pemandang.
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat, scooterGeo } from './bentuk.js?v=1.10.0';
const { PI, sin, cos, abs, min, max, hypot, atan2 } = Math;
const acak = (n) => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// bingkai lokal di (x, z) yang menghadap (fx, fz)
const bingkai = (x, z, fx, fz) => { const h = atan2(fx, fz), s = sin(h), c = cos(h); return { x, z, h, ke: (a, b) => [x + a * c + b * s, z - a * s + b * c], dari: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };

const TAMAN = bingkai(-1000, -796.5, 0.6, 0.8);          // tembok batu bertulisan, menghadap bundaran
const TAMAN_MASUK = bingkai(-986.6, -817, 0.98, 0.2);    // pintu masuk parkir di sisi timur
const BUNDARAN = bingkai(-976.6, -772.6, 0.38, 0.92);
const GEREJA = bingkai(-968.6, -680.55, 0.946, -0.323);
const GEREJA_JALAN = bingkai(-928.3, -695.4, 0.675, -0.738); // pagar depan, sejajar Jalan KDP Slamet
const SYU = bingkai(-916.6, -700.6, 0.95, -0.31);
const SMA1 = bingkai(-1160.5, -734.2, -0.219, -0.976);   // titik tengah Jalan Veteran di depan gerbang
const SMA2 = bingkai(-1578.3, -637.5, -0.24, -0.971);

// kotak daerah: di sini tidak ada warung, tiang atau pohon acak
export const AREA = [
  { id: 'taman', nama: 'TAMAN SEKARTAJI', x0: -1080, x1: -983, z0: -836, z1: -766 },
  { id: 'bundaran', nama: 'BUNDARAN SEKARTAJI', x0: -989, x1: -964, z0: -785, z1: -760 },
  { id: 'gereja', nama: 'GEREJA MERAH · GPIB IMMANUEL', x0: -996, x1: -934, z0: -704, z1: -665 },
  { id: 'syu', nama: 'MONUMEN KEDIRI SYU', x0: -931, x1: -902, z0: -712, z1: -689 },
  { id: 'sma1', nama: 'SMAN 1 KEDIRI', x0: -1194, x1: -1132, z0: -730, z1: -686 },
  { id: 'sma2', nama: 'SMAN 2 KEDIRI', x0: -1594, x1: -1518, z0: -645, z1: -592 },
];
// bangunan peta yang diganti model di sini: titik di dalam denahnya
const GANTI = [[-1160, -700], [-1142, -721], [-980, -677], [-940, -680], [-950, -676], [-947.8, -695.8], [-1583, -605]];
const pip = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };

export function createLandmark(d) {
  const { scene, canvasTex, lam, trunkGeo, leafGeo, trunkMat, leafMats, roads } = d;
  const L = { solid: [], area: AREA, siap: false };
  L.potong = (p) => GANTI.some(([x, z]) => pip(p, x, z));
  L.di = (x, z, m = 0) => AREA.some((a) => x > a.x0 - m && x < a.x1 + m && z > a.z0 - m && z < a.z1 + m);
  L.nama = (x, z) => AREA.find((a) => x > a.x0 - 4 && x < a.x1 + 4 && z > a.z0 - 4 && z < a.z1 + 4 && (a.id !== 'taman' || !AREA.slice(1, 2).some((b) => x > b.x0 - 4 && x < b.x1 + 4 && z > b.z0 - 4 && z < b.z1 + 4)))?.nama;

  /* ---------- benda padat dan lantai yang bisa dinaiki ---------- */
  const padat = (F, x, z, w, dp, h = 0, yaw = 0) => { // balok padat; minimal 1,2 m supaya tertangkap kotak tabrakan 1 m
    w = max(w, 1.2) / 2; dp = max(dp, 1.2) / 2; const p = [], c = cos(yaw), s = sin(yaw);
    for (const [a, b] of [[-w, -dp], [w, -dp], [w, dp], [-w, dp]]) p.push(...F.ke(x + a * c + b * s, z - a * s + b * c));
    L.solid.push({ p, h });
  };
  const lingkar = (F, x, z, r, h, rz = r) => { const p = []; for (let i = 0; i < 24; i++) p.push(...F.ke(x + cos(i / 12 * PI) * r, z + sin(i / 12 * PI) * rz)); L.solid.push({ p, h }); };
  const lantai = []; // { F, x0, x1, z0, z1, y(a, b) }
  L.tinggi = (x, z) => { let y = 0; for (const q of lantai) { if (abs(x - q.F.x) > 25 || abs(z - q.F.z) > 25) continue; const [a, b] = q.F.dari(x, z); if (a > q.x0 && a < q.x1 && b > q.z0 && b < q.z1) y = max(y, q.y(a, b)); } return y; };

  // Taman: tembok, teras bertangga (bisa dinaiki), kolam, bak tanaman
  padat(TAMAN, 0, -0.1, 19.4, 0.9, 2.7); lantai.push({ F: TAMAN, x0: -9.6, x1: 3.6, z0: 0, z1: 5.2, y: (a, b) => 0.15 * min(3, Math.floor(min((5.2 - b) / 0.45, (3.6 - a) / 0.45)) + 1) });
  padat(TAMAN, -13.5, 6, 5.4, 2.8, 0.5); padat(TAMAN, -1, 1.3, 2, 1.4, 0.8); padat(TAMAN, -7.8, 1.1, 2, 1.3, 0.8);
  // bak tanaman di sepanjang taman: [bingkai, x, z, w, d]
  const BAK = [[TAMAN, 10, -7, 8, 7], [TAMAN, 0, -8, 9, 5], [TAMAN_MASUK, -10, -9.5, 8, 9]];
  for (const [x, z] of [[-1026, -778.5], [-1040, -775.2], [-1054, -772], [-1068, -769]]) BAK.push([bingkai(x, z, 0.21, 0.98), 0, 0, 9, 2.6]);
  for (const [x, z] of [[-1026, -792.5], [-1052, -786], [-1068, -782.5]]) BAK.push([bingkai(x, z, 0.21, 0.98), 0, 0, 10, 5]);
  for (const [F, x, z, w, dp] of BAK) padat(F, x, z, w, dp, 0.5);
  padat(TAMAN_MASUK, -2.6, -5, 2, 2, 2.8); padat(TAMAN_MASUK, -0.6, -4.6, 1.2, 1.2, 1); // pos parkir dan mesin palang
  padat(bingkai(-1038, -827, 0.17, 0.98), 0, 0, 24, 0.7, 2.4); // tembok bata belakang
  // Bundaran
  lingkar(BUNDARAN, 0, 0, 10.2, 1); lingkar(BUNDARAN, 0, 0, 1.3, 6);
  // Gereja
  padat(GEREJA, 0, -11.5, 13, 23, 8); padat(GEREJA, 0, 1.4, 7.8, 4.4, 13);
  padat(GEREJA_JALAN, -1.5, -19, 9, 11, 4.6);
  padat(GEREJA_JALAN, -5.2, -9, 14.4, 0.7, 1.7); padat(GEREJA_JALAN, 19.2, -9.4, 18.5, 0.6, 1.5);
  padat(GEREJA_JALAN, 11.5, -7.4, 0.8, 0.8, 0); padat(GEREJA_JALAN, 13, -8.4, 4.4, 1.5, 2.3);
  // Kediri Syu: rumputnya padat, tangga depannya bisa dinaiki
  const PULAU = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, k = 1 / (abs(cos(a)) ** 2.6 + abs(sin(a)) ** 2.6) ** (1 / 2.6); PULAU.push([cos(a) * k * 6.3, sin(a) * k * 4.7 - 0.3]); }
  { const i = PULAU.findIndex(([x, z]) => z > 0 && x < 1.25), n = PULAU.filter(([x, z]) => z > 0 && abs(x) < 1.25).length; PULAU.splice(i, n, [1.25, 4.4], [1.25, 1.2], [-1.25, 1.2], [-1.25, 4.4]); } // celah tangga
  { const w = (x0, x1, z0, z1, h) => padat(SYU, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, h); w(-5.8, -1.3, -4.6, 3.9, 1.1); w(1.3, 5.8, -4.6, 3.9, 1.1); w(-1.9, 1.9, -4.6, 1.2, 9.5); }
  lantai.push({ F: SYU, x0: -1.3, x1: 1.3, z0: 1, z1: 4.9, y: (a, b) => 0.25 * min(8, Math.floor((4.9 - b) / 0.42) + 1) });
  // SMAN 1
  padat(SMA1, 5, -34.6, 56, 11, 6); padat(SMA1, -20, -21.5, 8, 11, 5.2); padat(SMA1, 28.5, -51, 9, 22, 5.5);
  for (const s of [-1, 1]) {
    padat(SMA1, s * 4.1, -12.2, 1.7, 1.7, 5); padat(SMA1, s * 5, -9.8, 1, 3.6, 1.4, -s * 0.55); padat(SMA1, s * 7.2, -7.5, 1, 3, 1.1, -s * 0.9);
    padat(SMA1, s > 0 ? 21 : -16.2, -7.1, s > 0 ? 25 : 15.6, 0.6, 0.6); padat(SMA1, s > 0 ? 19.6 : -14.6, -12.4, s > 0 ? 28 : 18.6, 1.4, 1.1);
  }
  padat(SMA1, -1.7, -12.2, 3.4, 0.3, 1.9); padat(SMA1, -0.6, -20.5, 7.2, 2.4, 2.8);
  for (const s of [-1, 1]) padat(SMA1, s * 3.5, -26.7, 0.5, 0.5, 0);
  // SMAN 2
  for (const s of [-1, 1]) padat(SMA2, s * 3.9, -10.4, 1.7, 1.7, 6);
  padat(SMA2, -1.55, -10.4, 3.1, 0.3, 2.6); padat(SMA2, 7.1, -10.4, 4.8, 0.6, 2); padat(SMA2, -7.4, -10.4, 5.4, 0.6, 2);
  padat(SMA2, -29, -10.4, 38, 0.6, 1.6); padat(SMA2, -28, -7.9, 40, 0.7, 0.4); padat(SMA2, 11.8, -30, 12.6, 24.5, 6);

  /* ---------- bahan: tekstur abu-abu yang dikalikan warna tiap bagian ---------- */
  const abu = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  let BAHAN = null;
  const bahan = () => BAHAN ??= {
    polos: [propMat(), 1],
    bata: [lam({ vertexColors: true, map: canvasTex(128, 128, (g) => { g.fillStyle = abu(255); g.fillRect(0, 0, 128, 128); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { g.fillStyle = abu(222 + acak(x + y * 9) * 33 | 0); g.fillRect(x * 16 + (y % 2) * 8, y * 8, 15.2, 7.3); } }) }), 1.6],
    batu: [lam({ vertexColors: true, map: canvasTex(256, 256, (g) => { // batu kali disusun acak
      g.fillStyle = abu(66); g.fillRect(0, 0, 256, 256);
      for (let n = 0; n < 420; n++) { const x = acak(n) * 256, y = acak(n + 700) * 256, r = 7 + acak(n + 90) * 10, v = 120 + acak(n + 33) * 125 | 0; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2, q = r * (0.75 + acak(n * 7 + k) * 0.35); g[k ? 'lineTo' : 'moveTo'](x + ox + cos(a) * q, y + oy + sin(a) * q * 0.8); } g.closePath(); g.fillStyle = acak(n + 5) < 0.08 ? `rgb(${v},${v * 0.86 | 0},${v * 0.66 | 0})` : abu(v); g.fill(); g.strokeStyle = abu(50); g.lineWidth = 1.6; g.stroke(); } }
    }) }), 2.4],
    genteng: [lam({ vertexColors: true, side: THREE.DoubleSide, map: canvasTex(128, 128, (g) => { g.fillStyle = abu(255); g.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = abu(205 + acak(i + j * 8) * 50 | 0); g.fillRect(i * 16, j * 16, 16, 16); g.fillStyle = abu(120, 0.55); g.fillRect(i * 16, j * 16 + 13, 16, 3); g.fillStyle = abu(150, 0.4); g.fillRect(i * 16, j * 16, 2.5, 16); } }) }), 2.2],
    ubin: [lam({ vertexColors: true, map: canvasTex(128, 128, (g) => { g.fillStyle = abu(190); g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = abu(222 + acak(i * 4 + j) * 33 | 0); g.fillRect(i * 32 + 1, j * 32 + (i % 2 ? 1 : 1), 30.5, 30.5); } }) }), 3],
    ukir: [lam({ vertexColors: true, map: canvasTex(128, 64, (g) => { g.fillStyle = abu(235); g.fillRect(0, 0, 128, 64); g.strokeStyle = abu(150); g.lineWidth = 3; g.strokeRect(0, 5, 128, 54); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(16 + i * 32, 32, 11, 0, PI * 1.6); g.stroke(); g.beginPath(); g.arc(16 + i * 32, 32, 4.5, 0, PI * 2); g.stroke(); } }) }), 1.4],
  };
  const uv = (g, u) => { // tekstur mengikuti sisi yang paling tegak lurus
    const P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i++) { const nx = abs(N.getX(i)), ny = abs(N.getY(i)), nz = abs(N.getZ(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (ny > 0.75) { a[i * 2] = x / u; a[i * 2 + 1] = z / u; } else if (nx > nz) { a[i * 2] = z / u; a[i * 2 + 1] = (y + (ny > 0.3 ? x : 0) * 0.3) / u; } else { a[i * 2] = x / u; a[i * 2 + 1] = y / u; } }
    g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return g;
  };
  // daftar bagian per bahan -> satu mesh per bahan
  const kotak = (Q, m, c, x, y, z, w, h, dp, ry = 0, rx = 0, rz = 0) => (Q[m] ??= []).push([G.flat(w, h, dp), c, x, y + h / 2, z, rx, ry, rz]); // y = dasar
  const isi = (Q, m, ...b) => (Q[m] ??= []).push(b);
  const jadi = (F, Q) => { const g = new THREE.Group(); g.position.set(F.x, 0, F.z); g.rotation.y = F.h; for (const m in Q) { const [mat, u] = bahan()[m], ge = merge(Q[m]); g.add(new THREE.Mesh(m === 'polos' ? ge : uv(ge, u), mat)); } return g; };
  // atap: alas w x dp, bubungan sepanjang x dengan panjang r (r = w: pelana, r < w: limas)
  function atap(w, dp, h, r) {
    const a = w / 2, b = dp / 2, q = r / 2, V = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-q, h, 0], [q, h, 0]], pos = [];
    for (const t of [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4], [0, 2, 1], [0, 3, 2]]) for (const i of t) pos.push(...V[i]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }
  const papan = (g, w, h, x, y, z, draw, { ry = 0, rx = 0, px = 96, tembus = false } = {}) => { // gambar tipis: tulisan, jendela, lambang
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: canvasTex(Math.round(w * px), Math.round(h * px), draw), ...(tembus ? { transparent: true, alphaTest: 0.4 } : {}) }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.userData.noShadow = true; g.add(m); return m;
  };
  const tulis = (c, t, x, y, px, col, font = '800', fam = '"Baloo 2", sans-serif', maks) => { c.fillStyle = col; c.font = `${font} ${px}px ${fam}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, maks); };
  const datar = (pts, y, col, m = 'ubin') => { // lantai datar dari titik dunia
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); const q = merge([[g, col]]), [mat, u] = bahan()[m]; const me = new THREE.Mesh(m === 'polos' ? q : uv(q, u), mat); me.position.y = y; me.userData.noShadow = true; return me;
  };
  const petak = (F, x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => F.ke(a, b));
  function pohon(list, bahanDaun = 0) { // [x, z, skala, lebar]
    const g = new THREE.Group(), tr = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length), lf = new THREE.InstancedMesh(leafGeo, leafMats[bahanDaun], list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach(([x, z, s, w = 1.2], i) => { q.setFromEuler(e.set(0, acak(i + x) * 6, 0)); tr.setMatrixAt(i, M.compose(new THREE.Vector3(x, 1.5 * s, z), q, new THREE.Vector3(s, s, s))); lf.setMatrixAt(i, M.compose(new THREE.Vector3(x, 3.8 * s, z), q, new THREE.Vector3(w * s, s, w * s))); });
    tr.computeBoundingSphere(); lf.computeBoundingSphere(); g.add(tr, lf); return g;
  }
  const semak = (Q, x, y, z, r, c = '#8fae3c', sy = 0.85) => isi(Q, 'polos', G.ball(r, 10), c, x, y + r * sy * 0.8, z, 0, 0, 0, 1, sy, 1);
  const bunga = (Q, x0, x1, z0, z1, y, n, c) => { for (let i = 0; i < n; i++) isi(Q, 'polos', G.ball(0.09, 6), c, x0 + acak(i * 3 + x0) * (x1 - x0), y + acak(i + 8) * 0.12, z0 + acak(i * 5 + z0) * (z1 - z0)); };
  const lampu = (Q, x, y, z, k = 1) => { kotak(Q, 'polos', '#f4f2ea', x, y, z, 0.62 * k, 0.75 * k, 0.62 * k); kotak(Q, 'polos', '#c9d3d3', x, y + 0.2 * k, z, 0.66 * k, 0.35 * k, 0.4 * k); isi(Q, 'genteng', atap(1.15 * k, 1.15 * k, 0.45 * k, 0.01), '#9a7d58', x, y + 0.75 * k, z); };

  // kansteen hitam-putih di tepi jalan besar, di dalam satu daerah
  function kansteen(A, pad = 0) {
    const R = roads().filter((r) => { const p = r.p; for (let i = 0; i < p.length; i += 2) if (p[i] > A.x0 - 90 && p[i] < A.x1 + 90 && p[i + 1] > A.z0 - 90 && p[i + 1] < A.z1 + 90) return true; return false; });
    const diJalan = (x, z) => hypot(x - BUNDARAN.x, z - BUNDARAN.z) < 14 || R.some((r) => { const p = r.p; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], t = max(0, min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1))); if (hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t) < r.w / 2 + 0.02) return true; } return false; });
    const out = [];
    for (const r of R) if (r.c <= 3) for (const sg of [-1, 1]) { const p = r.p; let n = 0; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], D = hypot(dx, dz), o = (r.w / 2 + 0.14) * sg; for (let s = 0.4; s < D; s += 0.8, n++) { const x = p[i] + dx * s / D - dz / D * o, z = p[i + 1] + dz * s / D + dx / D * o; if (x > A.x0 - pad && x < A.x1 + pad && z > A.z0 - pad && z < A.z1 + pad && !diJalan(x, z)) out.push([x, z, atan2(dx, dz), n % 2]); } } }
    if (!out.length) return new THREE.Group();
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.24, 0.8), lam({}), out.length), M = new THREE.Matrix4(), c = new THREE.Color();
    out.forEach(([x, z, h, k], i) => { im.setMatrixAt(i, M.makeRotationY(h).setPosition(x, 0.12, z)); im.setColorAt(i, c.set(k ? '#f1efe8' : '#2c2c2e')); }); im.computeBoundingSphere(); return im;
  }

  /* ---------- lambang ---------- */
  const perisai = (g, W, H) => { // perisai biru sekolah: bentuk umum, tanpa menyalin logonya
    g.clearRect(0, 0, W, H); g.beginPath(); g.moveTo(W * 0.06, H * 0.05); g.lineTo(W * 0.94, H * 0.05); g.lineTo(W * 0.94, H * 0.68); g.lineTo(W * 0.5, H * 0.97); g.lineTo(W * 0.06, H * 0.68); g.closePath(); g.fillStyle = '#2f7fc4'; g.fill(); g.strokeStyle = '#eaf4fb'; g.lineWidth = W * 0.035; g.stroke();
    tulis(g, 'SMA', W / 2, H * 0.17, H * 0.15, '#fff'); g.beginPath(); g.arc(W / 2, H * 0.5, W * 0.25, 0, PI * 2); g.stroke(); g.fillStyle = '#eaf4fb'; g.fillRect(W * 0.3, H * 0.52, W * 0.4, H * 0.1); g.beginPath(); g.moveTo(W * 0.5, H * 0.3); g.lineTo(W * 0.62, H * 0.5); g.lineTo(W * 0.38, H * 0.5); g.fill();
  };

  /* ========== Taman Sekartaji ========== */
  function taman() {
    const root = new THREE.Group(), Q = {}, F = TAMAN, batu = '#c2c4c6', ubin = '#8f9290';
    root.add(datar([[-1077, -757.5], [-1022, -769.5], [-1002.5, -778.5], [-986.5, -793.5], [-981, -803], [-985, -822], [-1000, -822], [-1012, -803], [-1034, -806], [-1040, -801], [-1032, -795], [-1036, -782], [-1081, -775]], 0.045, ubin));
    // tembok batu kali, ujung kanan tebal berdiri bebas
    kotak(Q, 'batu', batu, 0, 0, 0, 19, 2.7, 0.75);
    // teras tiga anak tangga yang memutar ke sisi kanan
    for (let i = 0; i < 3; i++) kotak(Q, 'ubin', ['#9b9d9a', '#a3a5a1', '#aaaca8'][i], -3 - i * 0.225, i * 0.15, 2.95 - i * 0.225, 13.2 - i * 0.45, 0.15, 4.5 - i * 0.45);
    for (const x of [-1, -7.8]) { for (const [a, b, r] of [[-0.5, 0, 0.55], [0.4, 0.15, 0.6], [0, -0.2, 0.5]]) semak(Q, x + a, 0.4, 1.2 + b, r, '#6f9a35'); }
    // kolam pantul berdinding batu gelap
    kotak(Q, 'ubin', '#4c5054', -13.5, 0, 6, 5.4, 0.5, 2.8); kotak(Q, 'polos', '#2f4a42', -13.5, 0.44, 6, 4.9, 0.08, 2.3);
    // bola batu di pelataran
    for (const [x, z, r, l] of [[-4, 9.5, 0.42, 1], [7, 8.2, 0.42, 1], [-12, 10.4, 0.36, 1], [11.5, 4.5, 0.5, 1.6], [13.5, -2, 0.45, 1.5]]) isi(Q, 'polos', G.ball(r, 14), '#a7a9a8', x, r * 0.85, z, 0, x, 0, l, 0.9, 1);
    const g = jadi(F, Q); // tulisan logam timbul di bagian kanan tembok
    papan(g, 7.4, 1.35, 4.9, 1.55, 0.44, (c, W, H) => { c.clearRect(0, 0, W, H); for (const [o, col] of [[5, 'rgba(20,22,24,.85)'], [0, '#eef1f2']]) tulis(c, 'taman sekartaji', W / 2 + o * 0.6, H / 2 + o * 0.7, H * 0.74, col, '500', '"Trebuchet MS", "Baloo 2", sans-serif', W * 0.97); }, { tembus: true });
    root.add(g);
    // bak tanaman beton, pagar hidup, bunga putih
    const pucuk = [];
    BAK.forEach(([B, x, z, w, dp], n) => {
      const q = {}; kotak(q, 'ubin', '#9a9c99', x, 0, z, w, 0.45, dp); kotak(q, 'polos', '#5f8f38', x, 0.4, z, w - 0.5, 0.14, dp - 0.5);
      for (let i = 0; i < w * dp / 5; i++) semak(q, x - w / 2 + 0.7 + acak(n * 31 + i) * (w - 1.4), 0.45, z - dp / 2 + 0.7 + acak(n * 17 + i + 4) * max(0.1, dp - 1.4), 0.32 + acak(i + n) * 0.3, ['#7da33a', '#5d8a35', '#9db843'][i % 3]);
      bunga(q, x - w / 2 + 0.4, x + w / 2 - 0.4, z + dp / 2 - 0.9, z + dp / 2 - 0.3, 0.8, w * 3 | 0, '#fbfaf2'); root.add(jadi(B, q));
      for (let i = 0; i < max(1, Math.round(w * dp / 22)); i++) { const [X, Z] = B.ke(x + (i - (Math.round(w * dp / 22) - 1) / 2) * 3.4, z - 0.3); pucuk.push([X, Z, 1.9 + acak(X) * 0.6, 1.35]); }
    });
    const [tx, tz] = F.ke(-1, 1.2); pucuk.push([tx, tz, 1.05, 0.9]); const [ux, uz] = F.ke(-7.8, 1.1); pucuk.push([ux, uz, 1, 0.9]);
    root.add(pohon(pucuk.filter((_, i) => i % 2)), pohon(pucuk.filter((_, i) => !(i % 2)), 2));
    root.add(pohon(HUTAN));
    // pintu masuk parkir di sisi timur: pos, palang, pagar pipa
    { const q = {}, M = TAMAN_MASUK; root.add(datar(petak(M, -5, 6, -26, 4), 0.05, '#7f8180'));
      kotak(q, 'polos', '#c8322c', -2.6, 0.1, -5, 1.7, 1, 1.7); kotak(q, 'polos', '#f3f1ea', -2.6, 1.1, -5, 1.7, 1.3, 1.7); kotak(q, 'polos', '#49636c', -2.6, 1.25, -5, 1.74, 0.85, 1.3); kotak(q, 'polos', '#49636c', -2.6, 1.25, -5, 1.3, 0.85, 1.74); kotak(q, 'polos', '#9da3a6', -2.6, 2.5, -4.8, 2.3, 0.1, 2.5, 0, 0.12);
      kotak(q, 'polos', '#3f9a4c', -0.6, 0, -4.6, 1.3, 0.16, 1.1); kotak(q, 'polos', '#f0a526', -0.8, 0.16, -4.6, 0.45, 1.05, 0.45);
      for (let i = 0; i < 6; i++) kotak(q, 'polos', i % 2 ? '#d8352c' : '#f6f4ee', 0 + i * 0.75, 1.05, -4.6, 0.75, 0.1, 0.08);
      for (const x of [-9, -6.8, -4.6]) isi(q, 'polos', G.cyl(0.045, 0.045, 1.1, 8), '#e4572e', x, 0.55, 0.4); for (const y of [0.5, 1.08]) isi(q, 'polos', G.cyl(0.045, 0.045, 4.5, 8), '#e4572e', -6.8, y, 0.4, 0, 0, PI / 2);
      root.add(jadi(M, q));
      // gerobak: kopi biru, pentol kuning, merah-putih
      [['#2458b8', '#2f6fd0', 'KOPI', -17], ['#f2a51f', '#f6c62f', 'PENTOL', -13.6], ['#d3302b', '#f4f2ec', 'ES TEH', -10.4]].forEach(([c, a, t, x]) => {
        const k = {}, z = 1.1; kotak(k, 'polos', c, x, 0.45, z, 1.7, 0.75, 0.9); for (const sx of [-0.78, 0.78]) for (const sz of [-0.38, 0.38]) kotak(k, 'polos', '#ece9e0', x + sx, 1.2, z + sz, 0.05, 1, 0.05); kotak(k, 'polos', a, x, 2.15, z, 2.1, 0.1, 1.3, 0, 0.06); kotak(k, 'polos', '#cfe0e4', x, 1.25, z, 1.2, 0.45, 0.6);
        for (const sx of [-0.55, 0.55]) isi(k, 'polos', G.ring(0.27, 0.05), '#2b2d35', x + sx, 0.32, z + 0.5); const m = jadi(M, k); papan(m, 1.5, 0.5, x, 0.84, z + 0.47, (g2, W, H) => { g2.fillStyle = c; g2.fillRect(0, 0, W, H); tulis(g2, t, W / 2, H / 2 + 2, H * 0.62, '#fff'); }); root.add(m); }); }
    { const q = {}; kotak(q, 'bata', '#8c4a3a', 0, 0, 0, 24, 2.4, 0.45); kotak(q, 'polos', '#6d3a2e', 0, 2.4, 0, 24.2, 0.12, 0.6); root.add(jadi(bingkai(-1038, -827, 0.17, 0.98), q)); }
    // motor parkir dan pembatas oranye di tepi pelataran
    ['#f3ead2', '#c8322c', '#2f3338'].forEach((c, i) => { const m = new THREE.Mesh(scooterGeo(c), propMat()), [x, z] = F.ke(-7 + i * 2.6, 13.2 - i * 0.6); m.position.set(x, 0.05, z); m.rotation.y = F.h + 2.4; root.add(m); });
    { const q = {}; for (const [x, z] of [[-12.5, 13.6], [-9.2, 13.3]]) { kotak(q, 'polos', '#ee5a2a', x, 0, z, 1.5, 0.35, 0.55); kotak(q, 'polos', '#ee5a2a', x, 0.35, z, 1.4, 0.65, 0.3); for (let i = 0; i < 4; i++) kotak(q, 'polos', i % 2 ? '#2c2c2e' : '#f4c52a', x - 0.45 + i * 0.3, 0.62, z + 0.16, 0.28, 0.24, 0.02); } root.add(jadi(F, q)); }
    root.add(kansteen({ x0: -1085, x1: -970, z0: -840, z1: -754 })); return root;
  }
  // pohon besar di dalam taman; lorong tengah menuju (-1035, -799) dibiarkan kosong
  const HUTAN = [[-1020, -806], [-1029, -814], [-1052, -800], [-1058, -793], [-1074, -792], [-1080, -806], [-1076, -816], [-1056, -823], [-1034, -821], [-1021, -821], [-1009, -826], [-1000, -829], [-1008, -811], [-1064, -789], [-1017, -829]].map(([x, z], i) => [x, z, 1.7 + acak(i + 3) * 0.6, 1.5]);
  for (const [x, z] of HUTAN) padat(bingkai(x, z, 0, 1), 0, 0, 1.2, 1.2, 0);

  /* ========== Bundaran Sekartaji: tugu UKS, air mancur ========== */
  let pancur = null;
  function bundaran() {
    const Q = {}, hijau = '#2f9a55', tua = '#1f7a42', cyl = (a, b, h, y, c, s = 28) => isi(Q, 'polos', G.cyl(a, b, h, s), c, 0, y + h / 2, 0), torus = (r, t, y, c, sy = 1) => isi(Q, 'polos', new THREE.TorusGeometry(r, t, 8, 56), c, 0, y, 0, PI / 2, 0, 0, 1, 1, sy);
    for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2; kotak(Q, 'polos', i % 2 ? '#f3f1ea' : '#26272a', sin(a) * 10.05, 0, cos(a) * 10.05, 1, 0.55, 0.3, a); }
    cyl(10.05, 10.05, 0.5, 0, '#6d9a3f', 56); torus(10.05, 0.13, 0.57, '#7fc0e6', 0.6);
    torus(9.1, 0.42, 0.55, '#a3b43a', 1); cyl(7.6, 7.6, 0.85, 0, '#8d8f8c', 56); torus(7.2, 0.38, 0.92, '#b0be40', 1); cyl(6.4, 6.4, 0.06, 0.86, '#5b99ab', 56); // dua lingkar pagar hidup dan kolam
    // kaki gelap, tiang hijau berlekuk
    cyl(1.25, 1.45, 0.35, 0.86, '#2b3134'); cyl(0.95, 1.15, 0.4, 1.2, '#30383a'); cyl(0.62, 0.72, 1.05, 1.6, '#262c2e'); cyl(0.95, 0.7, 0.2, 2.6, '#262c2e');
    cyl(0.95, 1.0, 0.4, 2.8, hijau); cyl(0.72, 0.95, 0.35, 3.2, hijau); for (let i = 0; i < 3; i++) { cyl(0.64, 0.64, 0.42, 3.55 + i * 0.44, i % 2 ? tua : hijau); isi(Q, 'polos', new THREE.TorusGeometry(0.64, 0.09, 6, 28), hijau, 0, 3.55 + i * 0.44, 0, PI / 2); }
    cyl(0.95, 0.66, 0.3, 4.85, hijau); cyl(1.05, 1.05, 0.16, 5.15, tua);
    isi(Q, 'polos', new THREE.ConeGeometry(1.75, 2, 4), hijau, 0, 6.3, 0, 0, PI / 4);
    // tiang lampu dengan tiga lengan
    const baja = '#7d8488'; isi(Q, 'polos', G.cyl(0.07, 0.12, 8.6, 10), baja, 0, 11, 0);
    for (const [a, l, n] of [[-PI / 2, 5.6, 0.18], [PI / 2, 3, 0.05], [PI / 2 + 0.5, 5, 0.9]]) { const x = sin(a) * l, z = cos(a) * l, y0 = 10.8, y1 = y0 + l * n; const v = new THREE.Vector3(x, y1 - y0, z), len = v.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); isi(Q, 'polos', G.cyl(0.045, 0.06, len, 8), baja, x / 2, (y0 + y1) / 2, z / 2, e.x, e.y, e.z); kotak(Q, 'polos', '#3a3f42', x, y1, z, 0.75, 0.1, 0.3, a - PI / 2); }
    // rambu bundaran
    isi(Q, 'polos', G.cyl(0.04, 0.04, 2.7, 8), '#c9cdcf', 3.9, 1.85, 9.2);
    const g = jadi(BUNDARAN, Q);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, t = atan2(1.24, 2); papan(g, 1.6, 1.6, sin(a) * 0.81, 6.02, cos(a) * 0.81, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#f4f8f2'; c.lineWidth = W * 0.035; c.beginPath(); c.moveTo(W / 2, 2); c.lineTo(W * 0.97, H * 0.97); c.lineTo(W * 0.03, H * 0.97); c.closePath(); c.stroke(); tulis(c, 'U', W / 2, H * 0.36, H * 0.24, '#f4f8f2'); tulis(c, 'UKS', W / 2, H * 0.6, H * 0.26, '#f4f8f2'); tulis(c, 'S', W / 2, H * 0.84, H * 0.24, '#f4f8f2'); }, { ry: a, rx: -t, tembus: true, px: 160 }); }
    papan(g, 0.95, 0.95, 3.9, 3.2, 9.25, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#f4f4f0'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); c.fill(); c.fillStyle = '#1f5fb4'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.45, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = W * 0.08; for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; c.beginPath(); c.arc(W / 2, H / 2, W * 0.24, a, a + 1.45); c.stroke(); const b = a + 1.7; c.beginPath(); c.moveTo(W / 2 + cos(b) * W * 0.24, H / 2 + sin(b) * W * 0.24); c.lineTo(W / 2 + cos(b - 0.5) * W * 0.36, H / 2 + sin(b - 0.5) * W * 0.36); c.lineTo(W / 2 + cos(b - 0.5) * W * 0.12, H / 2 + sin(b - 0.5) * W * 0.12); c.fill(); } }, { tembus: true, px: 160 });
    // pancuran air: kerucut tipis yang naik turun
    const n = 14, im = pancur = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.12, 1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#eaf6fb', transparent: true, opacity: 0.6, depthWrite: false }), n); im.userData.noShadow = true; im.frustumCulled = false; g.add(im);
    return g;
  }

  /* ========== Gereja Merah ========== */
  function gereja() {
    const root = new THREE.Group(), Q = {}, merah = '#b8412f', tua = '#9c3227', muda = '#c9543f', bata = (...a) => kotak(Q, 'bata', merah, ...a), lis = (...a) => kotak(Q, 'polos', muda, ...a);
    // badan gereja, atap pelana genteng oranye
    bata(0, 0, -11.5, 12.6, 7, 23); isi(Q, 'bata', atap(23, 12.6, 3.5, 23), merah, 0, 7, -11.5, 0, PI / 2); isi(Q, 'genteng', atap(23.6, 13.8, 3.8, 23.6), '#c8623a', 0, 6.95, -11.9, 0, PI / 2);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { bata(s * 6.5, 0, -2.5 - i * 4.6, 0.7, 5.6, 0.9); kotak(Q, 'polos', '#33292a', s * 6.32, 2.4, -4.8 - i * 4.6, 0.06, 2.6, 1.1); isi(Q, 'polos', G.cyl(0.55, 0.55, 0.06, 16), '#33292a', s * 6.32, 5, -4.8 - i * 4.6, 0, 0, PI / 2); }
    // dinding muka dengan bahu berundak
    bata(0, 0, -0.3, 12.8, 7.4, 0.9); for (const s of [-1, 1]) { bata(s * 4.7, 7.4, -0.3, 2.2, 1.5, 0.9); lis(s * 4.7, 8.9, -0.3, 2.4, 0.2, 1.1); lis(s * 6, 7.4, -0.3, 1.4, 0.2, 1.1); }
    // menara: badan utama, penopang sudut, undakan, rumah lonceng, puncak
    bata(0, 0, 1.4, 6.6, 11.4, 4.2);
    for (const s of [-1, 1]) { bata(s * 3.45, 0, 3.1, 1.15, 7.6, 1.2); lis(s * 3.45, 7.6, 3.1, 1.35, 0.22, 1.4); isi(Q, 'bata', atap(1.15, 1.15, 0.9, 0.01), merah, s * 3.45, 7.82, 3.1); bata(s * 3.2, 7.6, 3.1, 0.7, 3.8, 0.8); bata(s * 3.45, 0, -0.2, 1, 9, 1); isi(Q, 'bata', atap(1, 1, 0.8, 0.01), merah, s * 3.45, 9, -0.2); }
    for (const [y, w, dp] of [[2.95, 6.8, 4.4], [9.5, 6.9, 4.5], [11.4, 7.2, 4.8]]) lis(0, y, 1.4, w, 0.24, dp);
    bata(0, 11.6, 1.4, 5.6, 1.1, 3.9); lis(0, 12.7, 1.4, 5.9, 0.22, 4.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { bata(sx * 2.5, 12.9, 1.4 + sz * 1.7, 0.55, 0.8, 0.55); isi(Q, 'bata', atap(0.6, 0.6, 0.5, 0.01), merah, sx * 2.5, 13.7, 1.4 + sz * 1.7); }
    bata(0, 12.9, 1.4, 4.2, 0.6, 3.6); bata(0, 13.5, 1.4, 3.1, 3.3, 3.1); lis(0, 13.5, 1.4, 3.4, 0.2, 3.4); lis(0, 16.7, 1.4, 3.4, 0.2, 3.4);
    for (let i = 0; i < 4; i++) { // gewel kecil di keempat sisi
      const a = i * PI / 2, x = sin(a), z = cos(a); isi(Q, 'bata', atap(3.2, 0.5, 1.15, 0.01), merah, x * 1.35, 16.85, 1.4 + z * 1.35, 0, a);
      isi(Q, 'polos', G.flat(1, 1.6, 0.08), '#5e2320', x * 1.55, 14.9, 1.4 + z * 1.55, 0, a); isi(Q, 'polos', G.cyl(0.5, 0.5, 0.08, 18), '#5e2320', x * 1.55, 15.7, 1.4 + z * 1.55, PI / 2, 0, -a); for (let k = 0; k < 6; k++) isi(Q, 'polos', G.flat(0.92, 0.05, 0.1), '#8a3a34', x * 1.57, 14.3 + k * 0.28, 1.4 + z * 1.57, 0, a);
    }
    isi(Q, 'polos', new THREE.ConeGeometry(1.75, 4, 4), '#c3c8ca', 0, 18.9, 1.4, 0, PI / 4); isi(Q, 'polos', G.cyl(0.035, 0.05, 2.6, 6), '#8f979b', 0, 22, 1.4); kotak(Q, 'polos', '#8f979b', 0, 22.6, 1.4, 0.7, 0.06, 0.06);
    // bingkai jendela besar, roset buta, pintu
    isi(Q, 'polos', new THREE.TorusGeometry(0.85, 0.12, 8, 28), muda, 0, 10.5, 3.52); isi(Q, 'polos', G.cyl(0.8, 0.8, 0.06, 24), tua, 0, 10.5, 3.5, PI / 2);
    isi(Q, 'polos', new THREE.TorusGeometry(1.4, 0.14, 8, 24, PI), muda, 0, 7.4, 3.52); for (const s of [-1, 1]) kotak(Q, 'polos', muda, s * 1.4, 3.5, 3.52, 0.26, 3.9, 0.2); kotak(Q, 'polos', muda, 0, 3.35, 3.55, 3.2, 0.2, 0.35);
    isi(Q, 'polos', new THREE.TorusGeometry(1.05, 0.12, 8, 24, PI), '#ecdcd6', 0, 1.75, 3.54); for (const s of [-1, 1]) kotak(Q, 'polos', '#ecdcd6', s * 1.05, 0, 3.54, 0.2, 1.75, 0.16); kotak(Q, 'ubin', '#b9aea6', 0, 0, 4.4, 3.6, 0.14, 1.8);
    const g = jadi(GEREJA, Q);
    papan(g, 2.7, 5.1, 0, 6.05, 3.53, (c, W, H) => { const r = W / 2; c.clearRect(0, 0, W, H); c.beginPath(); c.moveTo(0, H); c.lineTo(0, r); c.arc(r, r, r, PI, 0); c.lineTo(W, H); c.closePath(); c.fillStyle = '#23272e'; c.fill(); c.save(); c.clip(); c.strokeStyle = '#6d757c'; c.lineWidth = W * 0.03; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(W * i / 4, r * 0.9); c.lineTo(W * i / 4, H); c.stroke(); } for (let y = r * 1.2; y < H; y += H * 0.105) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (const x of [0.25, 0.75]) { c.beginPath(); c.arc(W * x, r * 1.05, W * 0.24, PI, 0); c.stroke(); } c.beginPath(); c.arc(r, r * 0.52, W * 0.2, 0, 7); c.stroke(); c.restore(); }, { tembus: true });
    papan(g, 1.95, 2.75, 0, 1.4, 3.53, (c, W, H) => { const r = W / 2; c.clearRect(0, 0, W, H); c.beginPath(); c.moveTo(0, H); c.lineTo(0, r); c.arc(r, r, r, PI, 0); c.lineTo(W, H); c.closePath(); c.fillStyle = '#2a1c1a'; c.fill(); c.fillStyle = '#4a2f28'; c.fillRect(W * 0.06, H * 0.36, W * 0.42, H); c.fillRect(W * 0.52, H * 0.36, W * 0.42, H); }, { tembus: true });
    root.add(g);
    // halaman depan sejajar jalan: rumah merah beratap limas, pagar merah berpilar batu, tembok rendah, papan reklame
    const R = {}, J = GEREJA_JALAN; root.add(datar([...petak(J, -13, 28, -9, -6), GEREJA.ke(8, 0), GEREJA.ke(-9, 0), J.ke(-13, -24)], 0.035, '#b3a79c'));
    kotak(R, 'bata', '#b8342c', -1.5, 0, -19, 8.6, 3.2, 10.6); kotak(R, 'polos', '#f1e6da', -1.5, 0, -13.68, 1.3, 2.2, 0.08); kotak(R, 'polos', '#2c2422', -1.5, 0, -13.66, 1.05, 2.1, 0.08); for (const x of [-4.2, 1.2]) kotak(R, 'polos', '#3b3f44', x, 1, -13.66, 1.3, 1.3, 0.08); isi(R, 'genteng', atap(10.4, 12.4, 2.3, 1.5), '#cf5a35', -1.5, 3.15, -19);
    kotak(R, 'batu', '#a08a80', -5.2, 0, -9, 14.4, 0.7, 0.4); for (let x = -12; x < 1.8; x += 0.28) kotak(R, 'polos', '#7c2420', x, 0.7, -9, 0.07, 0.95, 0.07); for (const y of [0.85, 1.55]) kotak(R, 'polos', '#7c2420', -5.2, y, -9, 14.2, 0.07, 0.09);
    for (const x of [-12.3, -7.6, -2.8, 2, 9.8]) { kotak(R, 'batu', '#8d7d76', x, 0, -9, 0.8, 1.9, 0.8); kotak(R, 'polos', '#e7e2d8', x, 1.9, -9, 0.95, 0.12, 0.95); isi(R, 'polos', G.ball(0.2, 12), '#fbf7ea', x, 2.26, -9); }
    kotak(R, 'polos', '#cfccc4', 19.2, 0, -9.4, 18.4, 1.45, 0.25); kotak(R, 'polos', '#a9a59c', 19.2, 1.45, -9.4, 18.4, 0.1, 0.35); kotak(R, 'polos', '#7c2420', 2.9, 0.1, -10.6, 0.1, 1.6, 2.8);
    isi(R, 'polos', G.cyl(0.16, 0.2, 5, 12), '#a9adb0', 11.5, 2.5, -7.4); kotak(R, 'polos', '#6e7478', 11.5, 4.6, -7.4, 5.2, 2.9, 0.35);
    kotak(R, 'polos', '#d6d8d6', 13, 0, -8.4, 4.4, 2.1, 1.5); kotak(R, 'polos', '#8f9696', 13, 2.35, -8.1, 5, 0.1, 2.4, 0, 0.12); kotak(R, 'polos', '#5e6668', 12.2, 0.9, -7.62, 2.2, 0.95, 0.06); for (const x of [10.8, 15.2]) kotak(R, 'polos', '#8f9696', x, 0, -7.1, 0.07, 2.3, 0.07);
    const h = jadi(J, R); papan(h, 5, 2.7, 11.5, 6.05, -7.2, (c, W, H) => { c.fillStyle = '#5a1512'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322c'; c.fillRect(W * 0.05, H * 0.12, W * 0.26, H * 0.76); tulis(c, 'DOLAN', W * 0.64, H * 0.36, H * 0.26, '#ffe2a0'); tulis(c, 'KEDIRI', W * 0.64, H * 0.66, H * 0.26, '#ffe2a0'); }); root.add(h);
    const t = [[-9.5, -13], [29, -13], [6.5, -30]].map(([a, b]) => [...J.ke(a, b), 0.8, 1]); root.add(pohon(t)); root.add(kansteen({ x0: -965, x1: -915, z0: -722, z1: -676 })); return root;
  }

  /* ========== Monumen Kediri Syu ========== */
  function syu() {
    const root = new THREE.Group(), Q = {}, F = SYU, ukir = '#c08573';
    root.add(datar([[-914.5, -682.7], [-913.2, -687.8], [-910.2, -694.9], [-906.8, -699.2], [-902.5, -702.8], [-897.1, -705.9], [-903.6, -707.1], [-915.4, -710.8], [-929.8, -716.1], [-940.4, -722.4], [-946.7, -729.2], [-952.1, -725], [-941.5, -708.8], [-931.4, -698.2], [-922, -689.6]], 0.05, '#6f6e70', 'polos'));
    // dinding ukir membulat dan rumput; bagian depan terbelah tangga
    const s = new THREE.Shape(PULAU.map(([x, z]) => new THREE.Vector2(x, -z))), ex = (k, h) => { const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-PI / 2); g.scale(k, 1, k); return g; };
    isi(Q, 'ukir', ex(1.04, 0.35), '#a9705f'); isi(Q, 'ukir', ex(1, 0.95), ukir); isi(Q, 'ukir', ex(1.025, 0.12), '#d09a88', 0, 0.95, 0); isi(Q, 'polos', ex(0.95, 0.14), '#6fa83a', 0, 0.98, 0);
    for (let i = 0; i < 8; i++) kotak(Q, 'ubin', i % 2 ? '#8f6558' : '#c39a8b', 0, 0, 4.7 - i * 0.42 - (3.6 - i * 0.42) / 2 + 0.1, 2.4, 0.25 * (i + 1), 3.6 - i * 0.42 + 0.2);
    for (const x of [-1.45, 1.45]) kotak(Q, 'ukir', '#b67a68', x, 0, 2.7, 0.45, 1.35, 3.8);
    // alas prasasti dari batu gelap
    kotak(Q, 'ukir', '#a9705f', 0, 1, -0.4, 4.4, 1.05, 3.3); const cok = ['#7d4a3a', '#8b5644', '#6e4033', '#96604c'];
    kotak(Q, 'batu', '#a2685a', 0, 2.05, -0.5, 3.7, 2.2, 2.7); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; isi(Q, 'polos', new THREE.DodecahedronGeometry(0.42 + acak(i) * 0.22), cok[i % 4], sin(a) * 1.85, 2.3 + acak(i + 4) * 1.7, -0.7 + min(0.75, cos(a) * 1.35), i, i * 2, 0); }
    // pilar batu meruncing
    for (let k = 0; k < 9; k++) { const y = 4.1 + k * 0.62, r = 1.5 - k * 0.095; isi(Q, 'batu', new THREE.CylinderGeometry(r * 0.93, r, 0.7, 7), '#b57765', 0, y + 0.32, -0.75, 0, k * 0.8, 0, 1.05, 1, 0.75); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + k; isi(Q, 'polos', new THREE.DodecahedronGeometry(0.26 + acak(i + k * 9) * 0.2), cok[(i + k) % 4], sin(a) * r, y + 0.3 + acak(k + i * 3) * 0.4, -0.75 + cos(a) * r * 0.7, i, k + i, 0, 0.9, 1.5, 0.8); } }
    // prajurit PETA, tangan kanannya terulur ke samping
    const biru = '#5d7f8d', gelap = '#47656f', terang = '#7597a3', y0 = 4.25, z0 = 0.62, B = (geo, c, x, y, z = 0, ...r) => isi(Q, 'polos', geo, c, x, y0 + y, z0 + z, ...r);
    kotak(Q, 'batu', '#a2685a', 0, 4.1, 0.55, 1.9, 0.18, 1.1);
    for (const x of [-1, 1]) { B(G.box(0.36, 0.2, 0.62, 0.08), gelap, x * 0.27, 0.12, 0.1); B(G.cyl(0.19, 0.17, 0.85, 10), gelap, x * 0.27, 0.6); B(G.cyl(0.31, 0.2, 1.0, 10), biru, x * 0.25, 1.45, 0, 0, 0, x * 0.05); }
    B(G.box(0.98, 0.5, 0.56, 0.16), biru, 0, 2.1); B(G.box(1.02, 1.05, 0.58, 0.2), terang, 0, 2.66); B(G.box(1.04, 0.14, 0.6, 0.04), gelap, 0, 2.18); for (const x of [-1, 1]) { B(G.box(0.3, 0.24, 0.08, 0.03), biru, x * 0.27, 2.82, 0.29); B(G.box(0.3, 0.26, 0.08, 0.03), biru, x * 0.28, 2.02, 0.28); }
    B(G.ball(0.2), terang, -0.58, 3.0); B(G.cyl(0.15, 0.18, 0.72, 10), terang, -0.86, 2.84, 0.06, 0, 0, -1.02); B(G.cyl(0.11, 0.14, 0.62, 10), biru, -1.38, 2.56, 0.18, 0, 0.3, -1.1); B(G.ball(0.13), biru, -1.68, 2.42, 0.26, 0, 0, 0, 1.3, 0.8, 0.7);
    B(G.ball(0.2), terang, 0.58, 3.0); B(G.cyl(0.15, 0.18, 0.75, 10), terang, 0.68, 2.65, 0, 0, 0, 0.14); B(G.cyl(0.12, 0.14, 0.68, 10), biru, 0.74, 2.0, 0.08, -0.2); B(G.ball(0.13), biru, 0.75, 1.62, 0.14);
    B(G.cyl(0.13, 0.15, 0.22, 10), biru, 0, 3.24); B(G.ball(0.25), terang, 0, 3.54, 0.02, 0, 0, 0, 0.88, 1.1, 0.95); B(G.cyl(0.25, 0.28, 0.24, 14), gelap, 0, 3.76); B(G.cyl(0.24, 0.25, 0.06, 14), gelap, 0, 3.9); B(G.box(0.4, 0.04, 0.24, 0.02), gelap, 0, 3.66, 0.27, 0.2); B(G.box(0.42, 0.4, 0.05, 0.02), gelap, 0, 3.46, -0.24, 0.15); B(G.box(0.07, 0.1, 0.1, 0.03), terang, 0, 3.52, 0.25);
    // garuda di puncak, sayap terangkat
    const g1 = '#a98a72', g2 = '#8b6d57', y1 = 9.75; isi(Q, 'batu', new THREE.CylinderGeometry(0.55, 0.75, 0.5, 7), '#b57765', 0, y1 - 0.15, -0.75); isi(Q, 'polos', G.ball(0.4), g1, 0, y1 + 0.65, -0.7, -0.2, 0, 0, 0.85, 1.35, 0.8); isi(Q, 'polos', G.ball(0.21), g1, 0, y1 + 1.35, -0.6); isi(Q, 'polos', new THREE.ConeGeometry(0.08, 0.28, 6), g2, 0.14, y1 + 1.34, -0.45, 0, 0, -1.9); isi(Q, 'polos', G.box(0.6, 0.1, 0.9, 0.04), g2, 0, y1 + 0.2, -1.15, 0.35); for (const x of [-1, 1]) isi(Q, 'polos', G.cyl(0.09, 0.07, 0.4, 7), g2, x * 0.17, y1 + 0.15, -0.65);
    for (const x of [-1, 1]) { isi(Q, 'polos', G.box(0.5, 0.75, 0.2, 0.08), g1, x * 0.52, y1 + 1.05, -0.8, 0, 0, -x * 0.75); for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.16, l = 1.35 - i * 0.12; isi(Q, 'polos', G.box(0.27, l, 0.07, 0.03), i % 2 ? g2 : g1, x * (0.72 + sin(a) * l * 0.5 + (6 - i) * 0.035), y1 + 1.15 + cos(a) * l * 0.55 - i * 0.05, -0.85 - i * 0.012, 0, 0, -x * a); } }
    // semak bulat kuning-hijau, yucca, tanaman ungu di kaki dinding
    for (const x of [-1, 1]) { semak(Q, x * 2.35, 1.05, 2.2, 0.85, '#c3d24a', 0.95); semak(Q, x * 4.6, 1, -1.6, 1, '#4f7d35', 0.95); semak(Q, x * 2.6, 1, -3, 0.9, '#4f7d35', 0.9); isi(Q, 'polos', G.cyl(0.06, 0.09, 1.2, 6), '#6b4a32', x * 4.6, 1.4, -1.6); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, t = 0.45 + (i % 3) * 0.28; isi(Q, 'polos', new THREE.ConeGeometry(0.08, 1.35, 4), i % 2 ? '#d5d98a' : '#9db45a', x * 4 + sin(a) * sin(t) * 0.6, 1.1 + cos(t) * 0.62, 1.7 + cos(a) * sin(t) * 0.6, cos(a) * t, 0, -sin(a) * t); }
      for (let i = 0; i < 9; i++) semak(Q, x * (1.9 + i * 0.5), 0, 4.75 - (i > 4 ? (i - 4) ** 2 * 0.17 : 0), 0.36, i % 3 ? '#4d5a35' : '#6a4a4a', 0.9); for (let i = 0; i < 3; i++) semak(Q, x * (1.95 + i * 0.4), 1, 3.6, 0.3, '#5a4a3c'); }
    // rambu panah biru dan dilarang masuk
    isi(Q, 'polos', G.cyl(0.04, 0.04, 3.1, 8), '#c9cdcf', -3.2, 1.55, 5); isi(Q, 'polos', G.cyl(0.04, 0.04, 2.8, 8), '#c9cdcf', 6, 1.4, 3.2);
    const g = jadi(F, Q);
    papan(g, 2.3, 1.5, 0, 3.12, 0.87, (c, W, H) => { c.fillStyle = '#3c2f2d'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a665c'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8); tulis(c, 'KEDIRI - SYU', W / 2, H * 0.28, H * 0.2, '#efe6d6', 'bold', 'Georgia, serif'); c.fillStyle = '#cfc2b0'; for (const [y, w] of [[0.5, 0.74], [0.6, 0.6], [0.7, 0.4], [0.82, 0.3]]) c.fillRect(W * (1 - w) / 2, H * y, W * w, H * 0.035); }, { px: 160 });
    papan(g, 0.85, 0.85, -3.2, 3.1, 5.05, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); c.fill(); c.fillStyle = '#1f5fb4'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.45, 0, 7); c.fill(); c.translate(W / 2, H / 2); c.rotate(PI * 0.75); c.fillStyle = '#fff'; c.fillRect(-W * 0.3, -W * 0.06, W * 0.36, W * 0.12); c.beginPath(); c.moveTo(W * 0.32, 0); c.lineTo(W * 0.02, -W * 0.2); c.lineTo(W * 0.02, W * 0.2); c.fill(); }, { tembus: true, px: 160 });
    papan(g, 0.8, 0.8, 6, 2.8, 3.25, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#d5232b'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(W * 0.17, H * 0.41, W * 0.66, H * 0.18); }, { tembus: true, px: 160 });
    root.add(g);
    // marka serong putih di depan pulau
    const m = {}; for (let i = 0; i < 6; i++) { const w = 7.6 - i * 1.15; kotak(m, 'polos', '#ece9e0', 0.6, 0, 6.6 + i * 1.45, w, 0.02, 0.24, 0.12); } const mk = jadi(F, m); mk.position.y = 0.085; root.add(mk); return root;
  }

  /* ========== SMAN 1 ========== */
  function sma1() {
    const root = new THREE.Group(), Q = {}, F = SMA1, putih = '#f1efe6', krem = '#eadfc4', gt = '#7a6668', bayang = '#4d4a48', K = (...a) => kotak(Q, 'polos', ...a);
    root.add(datar(petak(F, -26, 34, -29, -6.2), 0.045, '#b9b4a8')); root.add(datar(petak(F, -3.3, 3.3, -13, -4.6), 0.055, '#8d8b86', 'polos'));
    // gedung panjang: dinding putih, jendela kayu tinggi, serambi beratap rendah, atap limas cokelat
    K(putih, 5, 0, -34.6, 56, 4.2, 11); K('#a9a294', 5, 0, -34.6, 56.2, 0.5, 11.2);
    for (let x = -21.5; x < 33; x += 1.55) { if (abs(x) < 11.4) continue; K('#c4d0d2', x, 1, -29.05, 0.95, 2.1, 0.1); K('#8d9a9d', x, 1.05, -29, 0.06, 2, 0.1); }
    for (const [x0, x1] of [[-23, -10.6], [10.6, 33]]) { const w = x1 - x0, x = (x0 + x1) / 2; isi(Q, 'genteng', G.flat(w, 0.12, 2.9), gt, x, 3.75, -27.9, 0.3); K(putih, x, 3.05, -26.6, w, 0.28, 0.16); for (let q = x0 + 0.8; q < x1; q += 3.4) K(putih, q, 0, -26.7, 0.26, 3.1, 0.26); }
    isi(Q, 'genteng', atap(58.4, 13.6, 3.6, 46), gt, 5, 4.15, -34.6);
    // bagian tengah lebih tinggi: balok nama, kolom krem, kubah angin kecil
    K(putih, 0, 0, -34, 21, 5.4, 11.6); K(bayang, 0, 0.1, -28.1, 19.8, 3.4, 0.1); K('#2f2b2a', 0, 0.1, -28, 6.2, 3.3, 0.12); for (const x of [-7.8, -5.2, 5.2, 7.8]) { K('#e6e2d6', x, 0.9, -28, 1.5, 2.3, 0.12); K('#8d9a9d', x, 1, -27.95, 1.2, 2.1, 0.1); }
    K(putih, 0, 3.5, -27.3, 21.4, 1.9, 1.9); K('#d9d5c8', 0, 3.4, -26.5, 21.5, 0.14, 0.4); for (const x of [-10.2, -3.5, 3.5, 10.2]) { K(krem, x, 0, -26.7, 0.75, 3.5, 0.75); K('#c9bda0', x, 0, -26.7, 0.9, 0.4, 0.9); } K('#8f8a82', 0, 0, -26.9, 21, 0.14, 3);
    isi(Q, 'genteng', atap(23.6, 15.4, 4.4, 12.6), gt, 0, 5.35, -33.4);
    K(putih, 0, 8.9, -31.6, 2.1, 1.75, 2.1); for (let i = 0; i < 4; i++) K('#a7a7a2', 0, 9.5 + i * 0.26, -31.6, 1.7, 0.09, 2.2); isi(Q, 'genteng', atap(3.3, 3.3, 1.35, 0.01), gt, 0, 10.6, -31.6); isi(Q, 'polos', G.ball(0.16), '#c9a44a', 0, 12.05, -31.6); isi(Q, 'polos', G.cyl(0.02, 0.05, 0.4, 6), '#c9a44a', 0, 12.3, -31.6);
    // sayap kiri dan gedung belakang
    K(putih, -20, 0, -21.5, 7.6, 3.9, 10.6); isi(Q, 'genteng', atap(12, 9.4, 2.7, 4), gt, -20, 3.85, -21.5, 0, PI / 2); for (const z of [-18.5, -21.5, -24.5]) K('#c4d0d2', -16.18, 1.1, z, 0.08, 1.6, 1.5); for (const x of [-21.5, -18.5]) K('#c4d0d2', x, 1.1, -16.18, 1.4, 1.6, 0.08);
    K(putih, 28.5, 0, -51, 8.6, 4.2, 21.6); isi(Q, 'genteng', atap(23.4, 10.4, 2.8, 16), gt, 28.5, 4.15, -51, 0, PI / 2);
    // pilar gerbang: alas lebar, badan abu-abu berlambang, lentera
    for (const s of [-1, 1]) { const x = s * 4.1, z = -12.2; K(putih, x, 0, z, 1.65, 2.3, 1.65); K('#dcd9ce', x, 2.3, z, 1.8, 0.14, 1.8); K('#c9c7bf', x, 2.44, z, 1.35, 1.85, 1.35); K('#8f8c84', x, 4.29, z, 1.65, 0.16, 1.65); lampu(Q, x, 4.45, z); }
    // pagar geser besi hitam: separuh terbuka supaya bisa masuk
    { const hit = '#232427', z = -12.2; for (let x = -3.25; x < 0.2; x += 0.17) K(hit, x, 0.12, z, 0.045, 1.85, 0.045); for (const [y, h] of [[0.1, 0.42], [1.05, 0.06], [1.92, 0.08]]) K(hit, -1.55, y, z, 3.45, h, 0.07); K(hit, 0.14, 0.1, z, 0.12, 2, 0.12); K('#5d5f63', 0, 0.05, z, 6.6, 0.03, 0.1); }
    // tembok lengkung berlubang yang melebar ke jalan
    for (const s of [-1, 1]) {
      const T = [[4.15, -11.3, 1.75], [4.5, -9.9, 1.5], [5.3, -8.6, 1.25], [6.5, -7.7, 1.05], [8.3, -7.1, 0.95]];
      for (let i = 0; i < 4; i++) { const [x0, z0, h0] = T[i], [x1, z1, h1] = T[i + 1], l = hypot(x1 - x0, z1 - z0), a = atan2(s * (x1 - x0), z1 - z0), h = (h0 + h1) / 2, mx = s * (x0 + x1) / 2, mz = (z0 + z1) / 2; K(putih, mx, 0, mz, 0.3, h - 0.12, l + 0.1, a); isi(Q, 'polos', G.flat(0.42, 0.12, l + 0.12), '#dfe2e2', mx, h - 0.06, mz, 0, a, 0); for (let k = 0; k < 3; k++) { const t = (k + 0.5) / 3, X = s * (x0 + (x1 - x0) * t), Z = z0 + (z1 - z0) * t; isi(Q, 'polos', G.flat(0.34, h * 0.32, 0.24), '#6d7168', X, h * 0.45, Z, 0, a); isi(Q, 'polos', G.cyl(0.12, 0.12, 0.34, 12), '#6d7168', X, h * 0.61, Z, 0, a, PI / 2); } }
      for (const i of [1, 2, 4]) { const [x, z, h] = T[i]; K(putih, s * x, 0, z, 0.55, h + 0.2, 0.55); K('#c3c9cb', s * x, h + 0.2, z, 0.78, 0.1, 0.78); isi(Q, 'polos', new THREE.ConeGeometry(0.5, 0.2, 4), '#c3c9cb', s * x, h + 0.4, z, 0, PI / 4); }
      // tembok rendah tepi trotoar, bak tanaman batu dan pagar hidup di belakangnya
      const x0 = s > 0 ? 8.5 : -24, x1 = s > 0 ? 33.5 : -8.5, w = x1 - x0, x = (x0 + x1) / 2; K(putih, x, 0, -7.1, w, 0.55, 0.3); K('#d6d2c6', x, 0.55, -7.1, w, 0.08, 0.42);
      const y0 = s > 0 ? 5.6 : -24, y1 = s > 0 ? 33.5 : -5.6, W = y1 - y0, X = (y0 + y1) / 2; kotak(Q, 'batu', '#8d8b84', X, 0, -11.8, W, 0.6, 0.3); K('#e4e0d4', X, 0.6, -11.8, W, 0.1, 0.42); for (let q = y0 + 0.5; q < y1; q += 0.85) semak(Q, q, 0.35, -12.6, 0.52, acak(q) < 0.2 ? '#b5653a' : ['#5f8f35', '#76a23c'][abs(q * 10 | 0) % 2], 0.9);
      K('#9aa0a3', X, 0.95, -13.4, W, 0.28, 0.08); for (let q = y0 + 2; q < y1; q += 5) { kotak(Q, 'batu', '#6d6f70', q, 0, -13.4, 0.6, 1.25, 0.6); lampu(Q, q, 1.25, -13.4, 0.62); }
    }
    // bus sekolah kuning bercorak merah
    { const x = -0.6, z = -20.5, y = '#f2b01f'; isi(Q, 'polos', G.box(7, 2.05, 2.1, 0.28), y, x, 1.55, z); isi(Q, 'polos', G.box(6.4, 0.75, 2.14, 0.08), '#39444c', x - 0.05, 1.95, z); isi(Q, 'polos', G.box(0.1, 0.95, 1.8, 0.04), '#39444c', x - 3.48, 1.85, z); isi(Q, 'polos', G.box(6.6, 0.12, 1.9, 0.05), '#f7c23c', x, 2.62, z); K('#39444c', x - 2.2, 0.75, z + 1.05, 0.75, 1.5, 0.03);
      for (let i = 0; i < 5; i++) isi(Q, 'polos', G.flat(2.4 - i * 0.35, 0.16, 0.03), i % 2 ? '#f6e3b8' : '#d3302b', x + 1.7 + i * 0.18, 0.8 + i * 0.2, z + 1.07, 0, 0, 0.22 + i * 0.1); for (const q of [-2.1, 2]) { isi(Q, 'polos', G.cyl(0.45, 0.45, 2.16, 18), '#26282d', x + q, 0.45, z, PI / 2); isi(Q, 'polos', G.cyl(0.24, 0.24, 2.2, 12), '#d8dade', x + q, 0.45, z, PI / 2); } for (const q of [-0.75, 0.75]) isi(Q, 'polos', G.ball(0.14), '#fff6d2', x - 3.48, 0.95, z + q, 0, 0, 0, 0.5, 1, 1); }
    // kerucut lalu lintas, papan pengumuman beratap, lampu penyeberangan
    for (const x of [-0.9, 1]) { isi(Q, 'polos', new THREE.ConeGeometry(0.2, 0.85, 12), '#c9522f', x, 0.46, -8.4); K('#c9522f', x, 0.05, -8.4, 0.5, 0.05, 0.5); isi(Q, 'polos', G.cyl(0.1, 0.13, 0.14, 12), '#eee8da', x, 0.55, -8.4); }
    for (const [x, w, h] of [[-21.6, 2.6, 2.2], [-18.6, 2.9, 2.7], [-15.6, 2.6, 2.2]]) { K('#e9e7de', x, 0.9, -14.4, w - 0.3, h - 1, 0.14); K('#7d9a92', x, 1.1, -14.32, w - 0.7, h - 1.5, 0.04); for (const q of [-1, 1]) K('#6d5a4a', x + q * (w / 2 - 0.1), 0, -14.4, 0.14, h, 0.14); isi(Q, 'genteng', atap(w + 0.6, 1.6, h > 2.5 ? 0.95 : 0.4, w * 0.35), '#8a4a34', x, h, -14.4); }
    { const x = -9.6, z = -5.6; isi(Q, 'polos', G.cyl(0.08, 0.1, 4.6, 10), '#a9adb0', x, 2.3, z); for (let i = 0; i < 3; i++) { isi(Q, 'polos', G.box(0.36, 0.38, 0.3, 0.05), '#1f2023', x, 3.35 + i * 0.4, z + 0.12); isi(Q, 'polos', G.ball(0.11), ['#2f8f4a', '#8a6a1c', '#e2382e'][i], x, 3.35 + i * 0.4, z + 0.26); } isi(Q, 'polos', G.cyl(0.05, 0.05, 3.3, 8), '#b9bdc0', -7.2, 1.65, z); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) isi(Q, 'polos', G.cyl(0.11, 0.11, 0.25, 10), k % 2 ? '#f1b72a' : '#232427', x - 0.9 - i * 0.75, 0.13 + k * 0.25, z + 0.3); }
    const g = jadi(F, Q);
    papan(g, 9.6, 1.25, 0, 4.45, -26.3, (c, W, H) => { c.clearRect(0, 0, W, H); tulis(c, 'SMAN 1 KEDIRI', W / 2 + 3, H / 2 + 6, H * 0.84, 'rgba(60,60,58,.5)', '800', '"Arial Black", "Baloo 2", sans-serif', W * 0.97); tulis(c, 'SMAN 1 KEDIRI', W / 2, H / 2 + 3, H * 0.84, '#777a78', '800', '"Arial Black", "Baloo 2", sans-serif', W * 0.97); }, { tembus: true });
    papan(g, 1.7, 2.2, 0, 6.6, -26.2, perisai, { tembus: true }); for (const s of [-1, 1]) papan(g, 1.05, 1.4, s * 4.1, 3.38, -11.5, perisai, { tembus: true });
    papan(g, 1.1, 1.5, -7.2, 3.3, -5.54, (c, W, H) => { c.fillStyle = '#1f5fb4'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W / 2, H * 0.14); c.lineTo(W * 0.92, H * 0.8); c.lineTo(W * 0.08, H * 0.8); c.fill(); c.fillStyle = '#17181a'; c.beginPath(); c.arc(W / 2, H * 0.37, W * 0.055, 0, 7); c.fill(); c.lineWidth = W * 0.05; c.strokeStyle = '#17181a'; c.beginPath(); c.moveTo(W / 2, H * 0.4); c.lineTo(W / 2, H * 0.55); c.lineTo(W * 0.4, H * 0.69); c.moveTo(W / 2, H * 0.55); c.lineTo(W * 0.6, H * 0.69); c.stroke(); for (let i = 0; i < 5; i++) c.fillRect(W * (0.22 + i * 0.12), H * 0.71, W * 0.06, H * 0.05); });
    root.add(g);
    // glodokan tiang yang ramping, pohon teduh di kanan-kiri
    { const q = {}; for (const [x, z] of [[-25.4, -15], [-25.4, -18], [-25.4, -21], [-25.4, -24], [-25.4, -27]]) { isi(q, 'polos', G.cyl(0.12, 0.16, 1.6, 8), '#6b4f3a', x, 0.8, z); isi(q, 'polos', new THREE.ConeGeometry(0.95, 8.4, 9), '#3f6f35', x, 5.4, z); isi(q, 'polos', new THREE.ConeGeometry(1.05, 5, 8), '#4b7f3b', x, 3.7, z, 0, 1); } root.add(jadi(F, q)); }
    root.add(pohon([[-12, -9.6, 1.25, 0.9], [13, -9.6, 1.05, 1.1], [23, -9.6, 1.3, 1.2], [18, -17, 0.9, 1.1], [29, -18, 1.1, 1.2]].map(([a, b, s, w]) => [...F.ke(a, b), s, w]), 2)); root.add(kansteen({ x0: -1196, x1: -1122, z0: -744, z1: -714 })); return root;
  }
  for (const [a, b] of [[-12, -9.6], [13, -9.6], [23, -9.6], [18, -17], [29, -18]]) padat(SMA1, a, b, 1.2, 1.2, 0);

  /* ========== SMAN 2 ========== */
  function sma2() {
    const root = new THREE.Group(), Q = {}, F = SMA2, hit = '#26272b', merah = '#b5372c', K = (...a) => kotak(Q, 'polos', ...a), z = -10.4;
    root.add(datar(petak(F, -50, 11, -10, -4.6), 0.045, '#a7a196')); root.add(datar(petak(F, -3.1, 3.1, -16, -4.6), 0.055, '#8d8b86', 'polos')); K('#d8b23c', -26, 0.045, -5.6, 44, 0.02, 0.35);
    // pilar bergaya candi: badan bata merah berbingkai hitam, undakan, puncak meruncing
    for (const s of [-1, 1]) {
      const x = s * 3.9; kotak(Q, 'bata', merah, x, 0.3, z, 1.36, 3.4, 1.36); K(hit, x, 0, z, 1.7, 0.35, 1.7); for (const a of [-1, 1]) for (const b of [-1, 1]) K(hit, x + a * 0.66, 0.3, z + b * 0.66, 0.24, 3.4, 0.24);
      [[1.75, 0.2], [1.95, 0.2], [1.7, 0.18], [1.5, 0.75], [1.72, 0.18], [1.55, 0.16]].reduce((y, [w, h]) => { K(hit, x, y, z, w, h, w); return y + h; }, 3.7); for (const [dx, dz] of [[0, 0.76], [0, -0.76], [0.76, 0], [-0.76, 0]]) kotak(Q, 'bata', merah, x + dx, 4.42, z + dz, dx ? 0.04 : 0.95, 0.42, dx ? 0.95 : 0.04);
      isi(Q, 'polos', new THREE.CylinderGeometry(0.42, 0.98, 1.15, 4), hit, x, 5.95, z, 0, PI / 4); K(hit, x, 6.5, z, 0.75, 0.14, 0.75); isi(Q, 'polos', new THREE.CylinderGeometry(0.28, 0.42, 0.28, 4), hit, x, 6.78, z, 0, PI / 4);
      // sayap tembok: puncak hitam melengkung turun menjauhi pilar
      const n = 26, W = 4.6; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, e = min(1, t * 1.7), h = 2.55 - 0.95 * (e * e * (3 - 2 * e)), X = x + s * (0.8 + t * W); kotak(Q, 'bata', i > 17 && s < 0 ? hit : merah, X, 0.25, z, W / n + 0.02, h - 0.25, 0.4); K(hit, X, h - 0.1, z, W / n + 0.06, 0.28, 0.6); } K(hit, x + s * (0.8 + W / 2), 0, z, W, 0.3, 0.5); K(hit, x + s * (0.9 + W), 0, z, 0.5, 1.85, 0.62);
    }
    K(hit, 0, 4.42, z, 6.2, 0.85, 0.5); K('#17181a', 0, 4.36, z, 6.3, 0.08, 0.6);
    // pagar besi hitam, daun kanan terbuka
    { for (const y of [0.2, 0.55, 0.95, 1.35, 1.75, 2.15, 2.6]) K(hit, -1.6, y, z, 3.1, 0.07, 0.06); for (const x of [-3.1, -2.1, -1.1, -0.1]) K(hit, x, 0.1, z, 0.09, 2.75, 0.09); for (const y of [0.2, 0.55, 0.95, 1.35, 1.75, 2.15, 2.6]) K(hit, 3.05, y, z - 1.6, 0.06, 0.07, 3.1); for (const q of [0, 1, 2, 3]) K(hit, 3.05, 0.1, z - 0.1 - q, 0.09, 2.75, 0.09); }
    // pagar panjang: tiang batu gelap berstrip putih, jeruji hitam, pagar hidup, bak bermotif cokelat-oranye
    for (let x = -11; x > -48; x -= 2.9) { kotak(Q, 'batu', '#6b6d6e', x, 0, z, 0.75, 1.55, 0.6); K(hit, x + 0.42, 0, z, 0.2, 1.95, 0.62); K('#eceae2', x + 0.42, 0.55, z + 0.33, 0.12, 1.3, 0.04); for (let q = 0.55; q < 2.3; q += 0.22) K(hit, x - q, 0.35, z, 0.04, 1.2, 0.04); for (const y of [0.4, 1.45]) K(hit, x - 1.4, y, z, 2.2, 0.06, 0.06); }
    for (let x = -9; x > -48; x -= 0.95) semak(Q, x, 0.2, -9.2 + acak(x) * 0.4, 0.55 + acak(x + 2) * 0.15, ['#5b8a35', '#79a83e', '#4c7a33'][abs(x * 7 | 0) % 3], 0.95);
    K('#6e4530', -28, 0, -7.9, 40, 0.42, 0.45); for (let x = -9; x > -47.5; x -= 1.15) isi(Q, 'polos', G.ball(0.3, 8), acak(x) < 0.5 ? '#d9813a' : '#c9975a', x, 0.22, -7.68, 0, 0, acak(x + 1) * 0.6 - 0.3, 1.5, 0.45, 0.12); K('#8a5a3c', -28, 0.42, -7.9, 40.1, 0.06, 0.55);
    // papan nama berdiri di kiri
    K(hit, -36, 0.4, -8.9, 1.9, 0.75, 0.4); isi(Q, 'polos', G.flat(1.95, 3.1, 0.3), '#eeece6', -36, 2.65, -8.9);
    // gedung putih beratap pelana oranye di kanan gerbang
    K('#dfe1e2', 11.8, 0, -30, 12.4, 5.2, 24.3); isi(Q, 'polos', atap(24.3, 12.4, 3.7, 24.3), '#dfe1e2', 11.8, 5.2, -30, 0, PI / 2); isi(Q, 'genteng', atap(25.6, 13.9, 4.05, 25.6), '#d0683c', 11.8, 5.05, -30.2, 0, PI / 2); K('#a9adb0', 11.8, 0, -30, 12.6, 0.4, 24.5); for (let i = 0; i < 6; i++) { K('#8fa3ad', 5.55, 1.3, -20.5 - i * 3.8, 0.08, 1.7, 2.2); K('#f4f3ee', 5.52, 2.1, -20.5 - i * 3.8, 0.08, 0.07, 2.2); }
    isi(Q, 'polos', atap(0.3, 12.2, 3.6, 0.3), '#dfe1e2', 11.8, 5.15, -17.32, 0, PI / 2); for (const y of [5.6, 6, 6.4]) K('#a9adb0', 11.8, y, -17.14, 1.6, 0.16, 0.08);
    const g = jadi(F, Q);
    papan(g, 5.6, 0.72, 0, 4.85, z + 0.27, (c, W, H) => { c.clearRect(0, 0, W, H); tulis(c, 'SMA NEGERI 2 KEDIRI', W / 2, H / 2 + 3, H * 0.8, '#f6f5f0', '800', '"Arial Black", "Baloo 2", sans-serif', W * 0.98); }, { tembus: true, px: 140 });
    papan(g, 1.95, 3.1, -36, 2.65, -8.73, (c, W, H) => { c.fillStyle = '#f3f1ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#b3262a'; c.fillRect(0, H * 0.82, W, H * 0.05); c.beginPath(); c.arc(W * 0.7, H * 0.13, W * 0.12, 0, 7); c.fill(); c.save(); c.translate(W * 0.44, H * 0.5); c.rotate(-PI / 2); tulis(c, 'SMAN 2', 0, -W * 0.13, W * 0.3, '#b3262a'); tulis(c, 'KEDIRI', 0, W * 0.2, W * 0.28, '#b3262a'); c.restore(); });
    papan(g, 0.75, 0.45, -1.6, 1.55, z + 0.07, (c, W, H) => { c.fillStyle = '#d3302b'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(W * 0.12, H * (0.18 + i * 0.18), W * 0.76, H * 0.08); });
    root.add(g); root.add(pohon(HUTAN2.filter((_, i) => i % 2)), pohon(HUTAN2.filter((_, i) => !(i % 2)), 2)); root.add(kansteen({ x0: -1606, x1: -1512, z0: -658, z1: -618 })); return root;
  }
  const HUTAN2 = [[-7, -15, 1.4], [-13, -14, 1.5], [-19, -17, 1.7], [-26, -14, 1.5], [-32, -17, 1.6], [-39, -14, 1.5], [-46, -16, 1.6], [-15, -21, 1.6], [-24, -21, 1.5], [-36, -21, 1.6], [-14, -6.8, 1.15], [-22, -6.8, 1.2], [-31, -6.8, 1.15], [-42, -6.8, 1.25]].map(([a, b, s]) => [...SMA2.ke(a, b), s, 1.35]);
  for (const [x, z] of HUTAN2) padat(bingkai(x, z, 0, 1), 0, 0, 1.2, 1.2, 0);

  /* ---------- dibangun saat pemain mendekat, disembunyikan saat jauh ---------- */
  const BUAT = { taman, bundaran, gereja, syu, sma1, sma2 }, JADI = new Map(), M4 = new THREE.Matrix4(); let T = 0;
  L.update = (dt, x, z, semua = false) => {
    T += dt;
    for (const a of AREA) {
      const D = hypot(max(a.x0 - x, 0, x - a.x1), max(a.z0 - z, 0, z - a.z1)); let g = JADI.get(a.id);
      if (!g && D < 190 && L.siap) { g = BUAT[a.id](); JADI.set(a.id, g); scene.add(g); if (!semua) break; } // paling banyak satu per frame
      if (g) g.visible = D < 210;
    }
    if (pancur && JADI.get('bundaran')?.visible) { for (let i = 0; i < pancur.count; i++) { const a = i / pancur.count * PI * 2, h = 1.35 + sin(T * 3 + i * 1.7) * 0.3; pancur.setMatrixAt(i, M4.makeScale(1, h, 1).setPosition(sin(a) * 3.6, 0.9, cos(a) * 3.6)); } pancur.instanceMatrix.needsUpdate = true; }
  };
  return L;
}
