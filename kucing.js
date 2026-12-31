/* =========================================================
   Dolan Kediri - kucing: seukuran kucing kampung sungguhan. Satu kulit utuh tanpa sambungan, digerakkan tulang; telapak dikunci ke tanah.
   buatKucing(corak) -> { group, gerak(dt, v, duduk 0..1, tengok) }; dipakai kucing jalanan (hidup.js) dan tokoh misi (misi.js).
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat } from './bentuk.js?v=1.13.0';
import { loft, pipa } from './lengkung.js?v=1.13.0';
const { sin, cos, PI, max, min, abs, exp, hypot, atan2, acos, floor, log } = Math, bahan = propMat(); bahan.userData.solid = true;
const jepit = (v, a = 0, b = 1) => max(a, min(b, v)), halus = (a, b, v) => { const t = jepit((v - a) / (b - a)); return t * t * (3 - 2 * t); }, antara = (a, b, t) => a + (b - a) * t;
/* corak: dasar, loreng (garis), putih (dada, perut, kaki), mata */
export const CORAK = {
  oranye: { dasar: '#d98a42', gelap: '#a4531a', loreng: 1, putih: '#f6ecdc', mata: '#c79a2c' },
  abu: { dasar: '#8b8378', gelap: '#37322d', loreng: 1, putih: '#e9e3d8', mata: '#8fae4c' },
  hitamputih: { dasar: '#2f2c2d', gelap: '#1f1d1e', loreng: 0, putih: '#f4f1ea', mata: '#b9b542' },
  telon: { dasar: '#f1eadc', gelap: '#c5793a', loreng: 0, belang: '#3a3230', putih: '#f7f2e8', mata: '#a9a83c' },
};

/* ---------- tulang: letak sendi saat berdiri tegak (x, y, z), hidung ke +z ---------- */
const SENDI = [[0, 0.178, -0.105], [0, 0.182, -0.05], [0, 0.176, 0.03], [0, 0.198, 0.112], [0, 0.25, 0.155]]; // pinggul, pinggang, dada, leher, kepala
const KAKI = [[0.03, 0.172, 0.1], [0.034, 0.122, 0.072], [0.032, 0.038, 0.08], [0.031, 0.178, -0.105], [0.037, 0.118, -0.068], [0.034, 0.058, -0.143], [0.034, 0.014, -0.126]]; // bahu, siku, pergelangan, paha, lutut, tumit, jari
for (const s of [1, -1]) for (const [x, y, z] of KAKI) SENDI.push([s * x, y, z]);
const RUAS = 0.0325, EKOR = [0, 0.196, -0.138], TELINGA = [0.0245, 0.2915, 0.172], MATA = 29;
for (let i = 0; i < 8; i++) SENDI.push([0, EKOR[1], EKOR[2] - i * RUAS]);
SENDI.push(TELINGA, [-TELINGA[0], TELINGA[1], TELINGA[2]], [0, 0.2675, 0.215]);

/* ---------- daging: [tulang, titik A, titik B, tebal A, tebal B, pipih x, kaki?] ---------- */
const [H0, H1, H2, H3, H4, H5, H6] = KAKI;
const BADAN = [
  [0, [0, 0.176, -0.108], [0, 0.18, -0.055], 0.042, 0.04, 0.86], [1, [0, 0.18, -0.05], [0, 0.174, 0.025], 0.039, 0.044, 0.84], [2, [0, 0.172, 0.03], [0, 0.17, 0.095], 0.047, 0.043, 0.82], [2, [0, 0.168, 0.1], [0, 0.174, 0.116], 0.032, 0.03, 1],
  [3, [0, 0.196, 0.108], [0, 0.236, 0.146], 0.038, 0.034, 0.95], [4, [0, 0.25, 0.158], [0, 0.262, 0.168], 0.027, 0.026, 1],
  [0, H0, H1, 0.027, 0.0165, 0.85, 1], [1, H1, H2, 0.016, 0.0105, 1, 1], [2, [0.032, 0.03, 0.082], [0.032, 0.014, 0.088], 0.0105, 0.0112, 1.05, 1], [2, [0.032, 0.0125, 0.086], [0.032, 0.0112, 0.107], 0.0125, 0.0112, 1.22, 1],
  [3, H3, H4, 0.037, 0.022, 0.72, 1], [4, H4, H5, 0.0195, 0.0095, 0.95, 1], [5, H5, H6, 0.0095, 0.0102, 1, 1], [6, [0.034, 0.0125, -0.124], [0.034, 0.0112, -0.103], 0.0122, 0.011, 1.22, 1],
];
const KEPALA = [
  [4, [0, 0.271, 0.174], [0, 0.272, 0.184], 0.034, 0.033, 1.14], [4, [0.02, 0.255, 0.18], [0.017, 0.252, 0.19], 0.023, 0.021, 1], [4, [0, 0.268, 0.2], [0, 0.2565, 0.2235], 0.0165, 0.0098, 1.05], [4, [0.0072, 0.2475, 0.2205], [0.0088, 0.2475, 0.2195], 0.0118, 0.0108, 1], [4, [0, 0.2395, 0.205], [0, 0.2385, 0.2175], 0.011, 0.0085, 1.1], [4, [0, 0.24, 0.152], [0, 0.262, 0.16], 0.029, 0.031, 1.05],
];
// jarak titik ke satu gumpal; nilai tetapnya dihitung di muka karena dipanggil ratusan ribu kali saat memuat
const jarak = ([, [ax, ay, az], [bx, by, bz], ra, rb, px]) => { const u = bx - ax, v = by - ay, w = bz - az, l = 1 / (u * u + v * v + w * w), dr = rb - ra; return (x, y, z) => { let t = ((x - ax) * u + (y - ay) * v + (z - az) * w) * l; t = t < 0 ? 0 : t > 1 ? 1 : t; const X = (x - ax - u * t) / px, Y = y - ay - v * t, Z = z - az - w * t; return Math.sqrt(X * X + Y * Y + Z * Z) - ra - dr * t; }; };
const daging = (D, k) => { const J = D.map(jarak); return (x, y, z) => { let s = 0; const q = abs(x); for (let i = 0; i < J.length; i++) s += exp(-J[i](q, y, z) / k); return -k * log(s + 1e-30); }; }; // gabungan halus: otot menyatu, tidak ada garis sambung

// kulit dari medan jarak (surface nets): satu titik per kotak yang terpotong, lalu ditarik tepat ke permukaan
function kulit(f, a, n, h) {
  const [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = [], N = [], I = [], id = new Int32Array(nx * ny * nz).fill(-1), e = h * 0.05;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) { const d = f(a[0] + i * h, a[1] + j * h, a[2] + k * h); for (let l = max(1, floor(abs(d) * 0.6 / h)); l-- && i < nx; i++) V[at(i, j, k)] = d; } // jauh dari permukaan: lompati
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, p = [0, 0, 0], tanda = 0; for (let q = 0; q < 8; q++) tanda += V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))] < 0; if (tanda % 8 === 0) continue;
    for (let q = 0; q < 8; q++) for (let s = 0; s < 3; s++) { if (q >> s & 1) continue; const A = [q & 1, q >> 1 & 1, q >> 2], B = A.slice(); B[s] = 1; const va = V[at(i + A[0], j + A[1], k + A[2])], vb = V[at(i + B[0], j + B[1], k + B[2])]; if (va < 0 === vb < 0) continue; const t = va / (va - vb); c++; for (let r = 0; r < 3; r++) p[r] += A[r] + (B[r] - A[r]) * t; }
    let [x, y, z] = p.map((v, r) => a[r] + ([i, j, k][r] + v / c) * h), g;
    for (let r = 0; r < 2; r++) { const d = f(x, y, z); g = [f(x + e, y, z) - d, f(x, y + e, z) - d, f(x, y, z + e) - d]; const l = hypot(...g) || 1; g = g.map((v) => v / l); const m = jepit(d * e / l, -h, h); x -= g[0] * m; y -= g[1] * m; z -= g[2] * m; }
    id[at(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(...g);
  }
  const L = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k); for (let s = 0; s < 3; s++) { if (V[o] < 0 === V[o + L[s]] < 0) continue; const u = L[(s + 1) % 3], v = L[(s + 2) % 3], q = [id[o - u - v], id[o - v], id[o], id[o - u]]; if (V[o] >= 0) q.reverse(); I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// bobot tulang: daging terdekat yang menarik; kaki kiri dan kanan dihitung terpisah
const bobotDaging = (D) => { const J = D.map(jarak); return (x, y, z) => { const W = new Map(), isi = (b, d) => W.set(b, (W.get(b) || 0) + exp(-d / 0.0065)); D.forEach((d, i) => { if (d[6]) { isi(5 + d[0], J[i](x, y, z)); isi(12 + d[0], J[i](-x, y, z)); } else isi(d[0], J[i](x, y, z)); }); return [...W]; }; };

/* ---------- bentuk sekali buat, dipakai semua kucing; yang berbeda hanya warnanya ---------- */
let BENTUK = null; const fKepala = daging(KEPALA, 0.0045);
const muka = (x, y) => { let z = 0.25; for (let i = 0; i < 40; i++) z -= fKepala(x, y, z) * 0.7; return z; }; // letak permukaan muka di (x, y), supaya mata dan hidung menempel pas
function bentuk() {
  if (BENTUK) return BENTUK;
  const B = [], pakai = (geo, bobot, warna) => B.push({ geo, bobot: typeof bobot === 'number' ? () => [[bobot, 1]] : bobot, warna });
  pakai(kulit(daging(BADAN, 0.0055), [-0.0633, -0.009, -0.172], [22, 52, 64], 0.006), bobotDaging(BADAN), 'bulu');
  pakai(kulit(fKepala, [-0.0546, 0.208, 0.115], [27, 27, 31], 0.0042), 4, 'kepala');
  { const S = [[0.024, 0.0095], [0.008, 0.0125]]; for (let i = 0; i <= 8; i++) S.push([-i * RUAS + 0.002 - (i > 7 ? -0.006 : 0), 0.0128 - i * 0.0003]); S.push([-0.262, 0.0075], [-0.267, 0.002]); const g = loft(S.map(([z, r]) => [z, 0, r, r]), { seg: 10, sub: 2 }); g.translate(0, EKOR[1], EKOR[2]);
    pakai(g, (x, y, z) => { const u = (EKOR[2] - z) / RUAS - 0.5, i = floor(u), t = halus(0, 1, u - i); return u < 0 ? [[19, jepit(0.6 + u + 0.4)], [0, jepit(-u)]] : [[19 + min(7, i), 1 - t], [19 + min(7, i + 1), t]]; }, 'ekor'); }
  for (const s of [1, -1]) {
    for (const lapis of [0, 1]) { const g = new THREE.PlaneGeometry(2, 1, 8, 6), p = g.attributes.position; // daun telinga: mangkuk segitiga, dalam merah muda, luar bulu
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + 0.5, l = 0.0185 * (1 - v ** 1.2) + 0.0012; p.setXYZ(i, u * l, v * 0.043 - 0.006 - (1 - v) * u * u * 0.004, -(1 - u * u) * (1 - v * 0.8) * 0.0105 - lapis * (1 - u * u) * 0.0022); }
      if (lapis) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } g.computeVertexNormals(); g.rotateX(-0.1); g.rotateY(s * 0.42); g.rotateZ(-s * 0.3); g.translate(s * TELINGA[0], TELINGA[1], TELINGA[2]); pakai(g, s > 0 ? 27 : 28, lapis ? 'telinga' : 'dalam'); }
    const x = 0.0178, y = SENDI[MATA][1], z = muka(x, y), bola = (r, n, w, dz, sx, sy, dx = 0, dy = 0) => { const g = G.ball(r, n); g.scale(sx, sy, 0.5); g.translate(dx, dy, dz); g.rotateZ(s * 0.2); g.rotateY(s * 0.5); g.translate(s * x, y, z); pakai(g, MATA, w); };
    bola(0.0114, 14, '#2a1c14', -0.0034, 1.16, 0.9, 0, 0.0005); bola(0.0098, 14, 'mata', -0.0018, 1.04, 0.88); bola(0.0066, 10, '#0d0b0a', 0.0014, 0.55, 1.1); bola(0.0017, 6, '#ffffff', 0.0042, 1, 1, 0.0022, 0.0036);
    for (const [dy, l] of [[0.004, 0.036], [0, 0.041], [-0.005, 0.037]]) pakai(pipa([[s * 0.012, 0.2475 + dy * 0.6, 0.2295], [s * (0.012 + l * 0.55), 0.249 + dy * 1.6, 0.225], [s * (0.012 + l), 0.244 + dy * 2.6, 0.211]], 0.00045, 4, 3), 4, '#f3f0ea');
    pakai(pipa([[0, 0.2505], [0.0015, 0.245], [0.006, 0.2425], [0.0125, 0.2445]].map(([x, y]) => [s * x, y, muka(x, y)]), 0.0009, 6, 4), 4, '#5e382f');
  }
  { const g = G.ball(0.0052, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (p.getY(i) > 0 ? 1.15 : 0.95 + p.getY(i) * 90)); g.scale(1, 0.78, 0.7); g.translate(0, 0.2545, muka(0, 0.2545) - 0.0002); pakai(g, 4, 'hidung'); }
  const geo = merge(B.map((b) => [b.geo.clone(), '#fff'])), P = geo.attributes.position, si = [], sw = []; let i = 0; const bagian = [];
  for (const b of B) { const n = b.geo.attributes.position.count; bagian.push([b.warna, n]); for (let j = 0; j < n; j++, i++) { const w = b.bobot(P.getX(i), P.getY(i), P.getZ(i)).sort((p, q) => q[1] - p[1]).slice(0, 4); let t = 0; for (const q of w) t += q[1]; for (let r = 0; r < 4; r++) { si.push(w[r]?.[0] || 0); sw.push((w[r]?.[1] || 0) / t); } } }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  return BENTUK = { geo, bagian };
}

/* ---------- warna bulu, dihitung dari letaknya di tubuh ---------- */
function warnai(c) {
  const { geo, bagian } = bentuk(), g = new THREE.BufferGeometry(), P = geo.attributes.position, N = geo.attributes.normal, W = [], K = (h) => new THREE.Color(h), o = new THREE.Color(), [dasar, gelap, putih, belang] = [c.dasar, c.gelap, c.putih, c.belang || c.dasar].map(K);
  const bercak = (x, y, z) => { if (!c.belang) return; const a = sin(x * 34 + 1.1) * 0.8 + sin(z * 31 + y * 17) + sin(z * 17 - x * 29 + y * 23 + 2) * 0.8, b = sin(x * 41 - 1.2) + sin(z * 27 - y * 31 + 2.4) + sin(z * 43 + x * 15) * 0.5; o.lerp(gelap, halus(0.45, 0.62, a)); o.lerp(belang, halus(0.6, 0.78, b)); };
  const cat = {
    bulu(x, y, z, ny) {
      const q = abs(x), kaki = 1 - halus(0.125, 0.15, y), depan = halus(0.085, 0.125, z);
      if (c.loreng) { const t = sin(z * 205 + sin(y * 46 + z * 20) * 0.9 + q * 14) * (1 - kaki) + sin(y * 235 + z * 40) * kaki; o.lerp(gelap, halus(0.1, 0.75, t) * (0.78 - kaki * 0.25) * (1 - depan * 0.5)); o.lerp(gelap, (1 - halus(0.004, 0.011, q)) * halus(0.205, 0.215, y) * (1 - depan) * 0.85); o.lerp(putih, (1 - halus(0.13, 0.175, y)) * (1 - kaki) * 0.3); }
      bercak(x, y, z);
      const perut = halus(0.35, 0.75, -ny) * halus(0.1, 0.12, y) * (1 - halus(0.17, 0.185, y)), dada = halus(0.118, 0.134, z - q * 0.35) * (1 - halus(0.215, 0.24, y)), kaus = 1 - halus(0.026, 0.034, y - (z < 0 ? 0.012 : 0)); o.lerp(putih, max(perut, dada, kaus) * 0.96);
    },
    kepala(x, y, z, ny, nz) {
      const q = abs(x);
      if (c.loreng) { const dahi = halus(0.279, 0.285, y) * sin(q * 430 + 1.7), pipi = halus(0.026, 0.032, q) * (1 - halus(0.272, 0.28, y)) * sin(y * 300 + z * 110); o.lerp(gelap, max(halus(0.1, 0.7, dahi), halus(0.1, 0.7, pipi)) * 0.75); }
      if (c.belang) { o.lerp(gelap, halus(0.004, 0.009, x) * halus(0.262, 0.27, y)); o.lerp(belang, halus(0.006, 0.012, -x) * halus(0.268, 0.277, y)); }
      const moncong = halus(0.203, 0.211, z) * (1 - halus(0.254, 0.261, y)), dagu = 1 - halus(0.238, 0.246, y), garis = c.loreng ? 0 : halus(0.19, 0.205, z) * (1 - halus(0.003, 0.0075, q - max(0, 0.275 - y) * 0.25)); o.lerp(putih, max(moncong, dagu, garis) * 0.96);
      if (c.loreng) o.lerp(putih, halus(0.0035, 0.001, abs(hypot(q - 0.0178, (y - 0.2675) * 1.1) - 0.0135)) * 0.5 * halus(0.195, 0.205, z));
    },
    ekor(x, y, z) { const u = (EKOR[2] - z) / 0.262; if (c.loreng) { o.lerp(gelap, max(halus(-0.1, 0.55, sin(u * 44 - 1)) * 0.75, halus(0.86, 0.9, u))); } else o.lerp(c.belang ? (u > 0.5 ? belang : gelap) : putih, c.belang ? halus(0.12, 0.2, u) : halus(0.84, 0.88, u)); },
    telinga(x) { if (c.loreng) o.lerp(gelap, 0.35); if (c.belang) o.copy(x > 0 ? gelap : belang); }, dalam(x, y) { o.set('#d9a294').lerp(dasar, 0.25).lerp(putih, 0.6 * (1 - halus(0.292, 0.308, y))); }, mata() { o.set(c.mata); }, hidung() { o.set('#c4746c'); },
  };
  let i = 0; for (const [w, n] of bagian) for (let j = 0; j < n; j++, i++) { o.copy(dasar); cat[w] ? cat[w](P.getX(i), P.getY(i), P.getZ(i), N.getY(i), N.getZ(i)) : o.set(w); W.push(o.r, o.g, o.b); }
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.setAttribute('color', new THREE.Float32BufferAttribute(W, 3)); return g;
}

/* ---------- gerak: semua dihitung di bidang samping [y, z]; sudut positif = hidung naik ---------- */
const putar = (a, y, z) => [y * cos(a) + z * sin(a), z * cos(a) - y * sin(a)], arah = (y, z) => atan2(z, -y); // arah: 0 = lurus ke bawah, positif = ke depan
const selisih = (a, b) => [b[1] - a[1], b[2] - a[2]], panjang = (a, b) => hypot(...selisih(a, b)), sudut = (a, b) => arah(...selisih(a, b));
const DUA = [[H0, H1, H2, -1], [H3, H4, H5, 1]].map(([a, b, c, t]) => ({ l1: panjang(a, b), l2: panjang(b, c), s1: sudut(a, b), s2: sudut(b, c), t }));
const lipat = (r, a, b) => ({ ...r, l1: r.l1 * a, l2: r.l2 * b }); // paha membulat dan betis tersembunyi di baliknya waktu duduk
const E_JALAN = [0.35, 0.75, 1.1, 1.3, 1.4, 1.35, 1.0, 0.45], E_DIAM = [-0.5, -0.75, -0.8, -0.65, -0.35, 0, 0.35, 0.6], E_DUDUK = [-0.42, -0.12, 0, 0, 0, 0, 0.05, 0.12], Y_DUDUK = [50, 105, 145, 168, 178, 185, 197, 212].map((v) => v * PI / 180);
const SUDUT_DUDUK = [1.0, 0.87, 0.72];

export function buatKucing(corak = CORAK.oranye, skala = 1.15) {
  const g = new THREE.Group(), m = new THREE.SkinnedMesh(warnai(corak), bahan), T = SENDI.map(([x, y, z]) => { const b = new THREE.Bone(); b.position.set(x, y, z); b.rotation.order = 'YXZ'; m.add(b); return b; });
  for (const i of [27, 28, MATA]) T[4].attach(T[i]);
  m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(T), new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.17, 0), 0.48); m.castShadow = m.receiveShadow = true; m.position.y = 0.0025; g.add(m); g.scale.setScalar(skala);
  let f = Math.random(), W = Math.random() * 60, D = 0, V = 0, A = 0, L = 0, kedip = 2 + Math.random() * 4, kibas = 3 + Math.random() * 5;
  const taruh = (i, y, z, a) => { T[i].position.y = y; T[i].position.z = z; T[i].rotation.x = -a; };
  // dua ruas menuju titik sasaran; mengembalikan ujung yang benar-benar tercapai
  const jangkau = (i, r, y, z, ty, tz) => { const d = jepit(hypot(ty - y, tz - z), abs(r.l1 - r.l2) + 0.002, r.l1 + r.l2 - 0.0004), a = arah(ty - y, tz - z), u = a + r.t * acos(jepit((r.l1 * r.l1 + d * d - r.l2 * r.l2) / (2 * r.l1 * d), -1, 1)), ky = y - cos(u) * r.l1, kz = z + sin(u) * r.l1, w = arah(ty - ky, tz - kz); taruh(i, y, z, u - r.s1); taruh(i + 1, ky, kz, w - r.s2); return [ky - cos(w) * r.l2, kz + sin(w) * r.l2]; };
  return { group: g, gerak(dt, v = 0, duduk = 0, tengok = 0) {
    W += dt; const jl = v / skala; V += (jl - V) * (1 - exp(-12 * dt)); A += ((v > 0.02 ? 1 : 0) - A) * (1 - exp(-(v > 0.02 ? 14 : 9) * dt)); L += (halus(1.1, 1.8, jl) - L) * (1 - exp(-8 * dt));
    D = jepit(D + (duduk > D ? dt / 0.75 : -dt / 0.32), min(D, duduk), max(D, duduk)); const d = D * D * (3 - 2 * D), a = A * (1 - d), diam = 1 - max(d, A);
    // panjang langkah menentukan irama, jadi telapak yang menapak mundur persis secepat badan maju
    const langkah = 0.13 + 0.21 * max(V, 0.25), tapak = antara(0.64, 0.34, L), S = tapak * langkah; f = (f + dt * V / langkah) % 1;
    const kaki = (i, k) => { const s = i ? [antara(0.5, 0.1, L), antara(0.75, 0.6, L)] : [0, antara(0.25, 0.5, L)], q = (f + 1 - s[k]) % 1; if (q < tapak) { const t = q / tapak; return [S * (0.5 - t) * a, 0, halus(0.55, 1, t) * 0.55 * a]; } const t = (q - tapak) / (1 - tapak); return [S * (halus(0, 1, t) - 0.5) * a, sin(PI * t) * antara(0.026, 0.045, L) * a, ((1 - halus(0, 0.8, t)) * 0.55 + sin(PI * min(1, t * 1.15)) * 0.75) * a]; };
    const ayun = f * PI * 2, napas = sin(W * 2.3), lentur = sin(ayun + 0.6) * L * a, bob = sin(ayun * 2 + 0.5) * 0.0028 * a * (1 - L);
    // badan: pinggul turun ke tanah saat duduk, punggung melengkung naik ke pundak
    const y0 = antara(0.178 - 0.007 * a - 0.008 * L + bob + cos(ayun) * 0.007 * L * a, 0.0505, d), z0 = antara(-0.105, -0.064, d) + sin(PI * d) * 0.004, a0 = SUDUT_DUDUK[0] * d - lentur * 0.2, a1 = SUDUT_DUDUK[1] * d + lentur * 0.02 + 0.03 * diam, a2 = SUDUT_DUDUK[2] * d + lentur * 0.16 + sin(ayun * 2 + 2) * 0.012 * a * (1 - L);
    const maju = (p, i, j, s) => { const q = putar(s, SENDI[j][1] - SENDI[i][1], SENDI[j][2] - SENDI[i][2]); return [p[0] + q[0], p[1] + q[1]]; }, p0 = [y0, z0], p1 = maju(p0, 0, 1, a0), p2 = maju(p1, 1, 2, a1), p3 = maju(p2, 2, 3, a2);
    taruh(0, ...p0, a0); taruh(1, ...p1, a1); taruh(2, ...p2, a2); T[0].rotation.z = sin(ayun) * 0.05 * a * (1 - L); T[2].rotation.z = -sin(ayun + 0.9) * 0.035 * a * (1 - L); T[2].scale.set(1 + napas * 0.016, 1 + napas * 0.006, 1);
    const an = antara(-0.16 * a - 0.1 * L, 0.34, d) + 0.12 * diam, p4 = maju(p3, 3, 4, an).map((q, i) => antara(q, p3[i], 0.14 * d)); taruh(3, ...p3, an); T[3].rotation.y = tengok * 0.35; taruh(4, ...p4, 0); T[4].position.x = sin(tengok * 0.35) * 0.02;
    T[4].rotation.set(0.05 + sin(W * 0.43) * 0.05 * (1 - a) - bob * 6, tengok, sin(W * 0.31) * 0.05 * (1 - a) + tengok * 0.08);
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1, n = 5 + k * 7; let [z, y, p] = kaki(0, k), c;
      { // depan: tulang belikat ikut meluncur, itulah pundak kucing yang naik-turun bergantian
        const bh = putar(a2, H0[1] - SENDI[2][1], H0[2] - SENDI[2][2]), ry = min(antara(p2[0] + bh[0], 0.1765, d), 0.1765) + (y ? 0 : 0.004 * a), rz = p2[1] + bh[1] + z * 0.42, tz = 0.108 + z - 0.014 * d, q = putar(-p, 0.038, -0.028);
        c = jangkau(n, DUA[0], ry, rz, y + q[0], tz + q[1]); taruh(n + 2, ...c, -p); T[n].position.x = s * antara(H0[0], 0.028, d); T[n + 1].position.x = s * antara(H1[0], 0.029, d); T[n + 2].position.x = s * antara(H2[0], 0.025, d); }
      [z, y, p] = kaki(1, k); y *= 0.7; p *= 0.85;
      { // belakang: telapak panjang rebah ke tanah saat duduk, lutut terlipat di samping perut
        const q = putar(-p, 0.014, -0.026), jy = y + q[0], jz = antara(-0.11 + z, 0.046, d) + q[1], tm = -p * 0.5 + z * 4 * a + 1.17 * d, h = putar(tm, H5[1] - H6[1], H5[2] - H6[2]);
        const b1 = 1 + 0.12 * d, b2 = 1 - 0.36 * d; T[n + 3].scale.setScalar(b1); T[n + 4].scale.setScalar(b2);
        c = jangkau(n + 3, lipat(DUA[1], b1, b2), p0[0], p0[1] + z * 0.1, jy + h[0], jz + h[1]); taruh(n + 5, ...c, tm); taruh(n + 6, jy, jz, -p); T[n + 3].position.x = s * antara(H3[0], 0.034, d); T[n + 4].position.x = s * antara(H4[0], 0.05, d); T[n + 5].position.x = T[n + 6].position.x = s * antara(H5[0], 0.05, d); }
    }
    // ekor: menjuntai saat diam, tegak saat jalan, melingkari kaki saat duduk
    { const e = maju(p0, 0, 19, a0); let y = antara(e[0], max(e[0], 0.016), d), z = e[1], x = 0; for (let i = 0; i < 8; i++) { const el = antara(E_DIAM[i], antara(E_JALAN[i], 0.15 + i * 0.03, L), max(a, 0)) * (1 - d) + E_DUDUK[i] * d, ya = Y_DUDUK[i] * d + sin(W * 1.6 - i * 0.5) * (0.05 + i * 0.03) * (1 - d) + (i > 5 ? sin(W * 1.1) * 0.16 * d * (i - 5) : 0); T[19 + i].position.set(x, y, z); T[19 + i].rotation.set(el, -ya, 0); x += sin(ya) * cos(el) * RUAS; y += sin(el) * RUAS; z -= cos(ya) * cos(el) * RUAS; if (d > 0.5) y = max(y, 0.0135); } }
    if ((kedip -= dt) < -0.16) kedip = 1.8 + Math.random() * 4.5; T[MATA].scale.y = kedip < 0 ? max(0.12, abs(kedip + 0.08) / 0.08) : 1;
    if ((kibas -= dt) < -0.3) kibas = 2.5 + Math.random() * 6; const kb = kibas < 0 ? sin(-kibas / 0.3 * PI * 3) * 0.3 : 0, mundur = L * a * 0.5; T[27].rotation.set(-mundur, kb, 0); T[28].rotation.set(-mundur, sin(W * 0.6) > 0.8 ? 0.3 : 0, 0);
  } };
}
