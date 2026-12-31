/* =========================================================
   Dolan Kediri - kompleks wisata Goa Selomangleng di kaki Gunung Klotok, Kelurahan Pojok:
   gerbang bata dan tembok nama, taman dengan tulisan dan patung, parkiran, Museum Airlangga, bangunan dalam taman,
   serta goanya sendiri (tiga ruang yang bisa dimasuki). Letak jalan dan denah bangunan dari OpenStreetMap;
   foto hanya acuan bentuk, semua model dan gambar dibuat di sini.
   Bingkai lokal sama dengan landmark.js: +z = depan, +x = kanan pemandang. Tinggi dihitung dari tanah setempat.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
import { bebekGeo, scooterGeo, standar, SANDAR } from './motor.js?v=1.13.0';
import { bukit, GOA } from './bukit.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor } = Math;

export const AREA_SELO = [
  { id: 'selomuseum', nama: 'MUSEUM AIRLANGGA', x0: -4436, x1: -4325, z0: -530, z1: -461, selo: true },
  { id: 'selo', nama: 'WISATA GOA SELOMANGLENG', x0: -4588, x1: -4403, z0: -530, z1: -262, selo: true },
  { id: 'selotaman', nama: 'TAMAN SELOMANGLENG', x0: -4403, x1: -4288, z0: -461, z1: -338, selo: true },
];
// denah bangunan peta di dalam kompleks: [x, z, arah, panjang, lebar, tinggi, jenis]
const g = 'gazebo', w = 'warung', a = 'aula', l = 'lapak', r = 'rumah';
const DENAH = [
  [-4543.5, -418.5, -0.98, 3.6, 3.6, 3.5, g], [-4545, -409.5, -1.41, 6.1, 3.2, 4, w], [-4558, -417.8, 1.48, 11.5, 5, 4.3, l], [-4553.5, -405.2, 1.22, 5.9, 3, 3.5, w], [-4475.5, -313.5, -0.59, 7.2, 5.8, 3.8, g], [-4450.2, -330.5, 0.26, 7.8, 7.4, 4, g],
  [-4432.5, -341.2, 0.34, 10.6, 10, 5, a], [-4418.2, -326.5, 0.18, 5.6, 4, 4.3, w], [-4396.8, -330, -1.28, 5.2, 4.6, 4.3, r], [-4403.2, -351.5, -0.66, 8.2, 7.5, 4, g], [-4413.8, -411.8, -0.29, 8.9, 6.5, 4.3, g], [-4410, -399.5, 1.47, 10, 7.1, 3.6, g],
  [-4457.2, -342.2, 0.11, 4.5, 4.5, 3.8, g], [-4463.5, -358.2, -0.12, 4, 3.6, 4, g], [-4450.5, -363.8, -1.35, 4.6, 3.4, 3.8, g], [-4519.5, -342.5, -1.21, 8.5, 4.1, 4, w], [-4530, -381, -1.25, 3.2, 3.2, 4.3, g], [-4532.2, -387.5, -1.11, 5.6, 4, 3.8, w], [-4514.2, -377.8, -0.91, 17.1, 7.1, 4, l],
  [-4494, -405.5, 0.59, 10.8, 5.8, 4.3, l], [-4512, -399, 0.62, 13, 9, 4.6, a], [-4531.5, -397.5, 1.57, 3, 3, 4, g], [-4471.5, -434, -0.53, 13.9, 10.3, 4.5, a], [-4432.5, -450, 1.57, 6, 5, 3.6, g], [-4403.5, -396.5, 0.2, 5.1, 4, 3.8, w], [-4407.2, -419, -0.08, 12.5, 9, 5.3, a],
  [-4342.5, -510.2, -0.22, 16.4, 6.6, 4, r], [-4358, -514, -0.11, 9.1, 5.1, 4, r], [-4391, -519.5, -0.16, 19.2, 8.5, 5, r], [-4335, -478.2, 1.42, 6.6, 5, 3.8, r], [-4333, -488.5, 1.34, 13.3, 9.2, 4.3, r],
  [-4354.5, -367, 1.42, 33.4, 7.1, 3.4, l], [-4342, -364.2, 1.41, 31.9, 7.2, 3.6, l], [-4333.5, -405.8, 1.57, 6.5, 5, 3.5, w], [-4337.5, -427, -0.24, 8.2, 4.1, 4, w],
];
const PANGGUNG = [-4481, -386];

export function createSelo(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, atap, papan, tulis, pohon, bahan, uv, canvasTex, lam, acak } = H, S = {};
  const TAMAN = bingkai(-4374.8, -384.6, 0.989, 0.15), GERBANG = bingkai(-4441.5, -475, 0.938, -0.347), PARKIR = bingkai(-4353.5, -396.6, -0.99, -0.11), MUSEUM = bingkai(-4371.4, -476.9, -0.17, 0.985), GUA = bingkai(GOA.x, GOA.z, GOA.fx, GOA.fz);
  const kotakF = DENAH.map(([x, z, h, p, q, t, j]) => ({ F: bingkai(x, z, sin(h), cos(h)), p, q, t, j }));
  const di = (F, x, z, a0, a1, b0, b1) => { const [p, q] = F.dari(x, z); return p > a0 && p < a1 && q > b0 && q < b1; };
  // bangunan peta yang diganti model di sini
  S.potong = (p) => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } x /= p.length / 2; z /= p.length / 2; return (x > -4588 && x < -4390 && z > -470 && z < -262) || (x > -4500 && x < -4470 && z > -486 && z < -466) || (x > -4433 && x < -4327 && z > -526 && z < -462) || (x > -4365 && x < -4325 && z > -432 && z < -345); };
  // true: tanah ini harus bebas dari pohon hutan
  S.bersih = (x, z) => di(TAMAN, x, z, -27, 27, -15, 6) || di(GERBANG, x, z, -21, 13, -7, 16) || di(GUA, x, z, -14, 14, -21, 38) || di(MUSEUM, x, z, -62, 48, -36, 20) || di(PARKIR, x, z, -40, 58, -36, 8) || hypot(x - PANGGUNG[0], z - PANGGUNG[1]) < 15 || kotakF.some((b) => di(b.F, x, z, -b.p / 2 - 2, b.p / 2 + 2, -b.q / 2 - 2, b.q / 2 + 2));

  /* ---------- pembantu ---------- */
  let F = TAMAN, Q = {}, Y = null; // Y = tinggi dasar tetap; null: tiap benda mengikuti tanah di bawahnya
  const dasar = (x, z) => Y ?? bukit(...F.ke(x, z));
  const K = (m, c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, m, c, x, dasar(x, z) + y, z, w, h, d, ry, rx, rz), P = (c, x, y, z, w, h, d, ry, rx, rz) => K('polos', c, x, y, z, w, h, d, ry, rx, rz);
  const I = (m, geo, c, x, y, z, ...b) => isi(Q, m, geo, c, x, dasar(x, z) + y, z, ...b);
  const gb = (x0, x1, z0, z1, dy, c, m = 'ubin', L = 2) => { // hamparan lantai yang mengikuti lereng
    const n = max(1, Math.ceil((x1 - x0) / L)), k = max(1, Math.ceil((z1 - z0) / L)), ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0, n, k), p = ge.attributes.position; ge.rotateX(-PI / 2);
    for (let i = 0; i < p.count; i++) { const X = p.getX(i) + (x0 + x1) / 2, Z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, X, bukit(...F.ke(X, Z)) + dy, Z); } isi(Q, m, ge, c, 0, 0, 0);
  };
  const selesai = (root) => { const B = { ...bahan(), padas: BATU() }, gr = new THREE.Group(); gr.position.set(F.x, 0, F.z); gr.rotation.y = F.h; for (const m in Q) { const [mat, u] = B[m], ge = merge(Q[m]); const me = new THREE.Mesh(u === 1 ? ge : uv(ge, u), mat); if (m === 'ubin' || m === 'aspal') me.userData.noShadow = true; gr.add(me); } Q = {}; root.add(gr); return gr; };
  let batuan = null;
  const BATU = () => batuan ??= [lam({ vertexColors: true, side: THREE.DoubleSide, map: canvasTex(256, 256, (c) => { // batu padas: bercak, retakan, garis lapisan
    c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const v = 170 + acak(i) * 85 | 0; c.fillStyle = `rgba(${v},${v},${v},.35)`; c.beginPath(); c.ellipse(acak(i + 1000) * 256, acak(i + 2000) * 256, 3 + acak(i + 3) * 16, 2 + acak(i + 4) * 5, acak(i + 5) * 0.6 - 0.3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(70,70,70,.5)'; for (let i = 0; i < 26; i++) { c.lineWidth = 0.8 + acak(i + 50) * 1.6; let x = acak(i + 7) * 256, y = acak(i + 8) * 256; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) c.lineTo(x += (acak(i * 9 + k) - 0.4) * 34, y += (acak(i * 7 + k) - 0.5) * 22); c.stroke(); }
  }) }), 4.2];
  // separuh gerbang candi (candi bentar): sisi dalam rata, sisi luar berundak meruncing. s = +1: undakannya ke kanan
  function bentar(x, z, tinggi, s, m, c, c2 = c, tebal = 1.3) {
    const y0 = dasar(x, z), k = tinggi / 5, L = [[1.9, 0.35], [1.7, 0.25], [1.45, 1.35], [1.75, 0.2], [1.95, 0.16], [1.5, 0.32], [1.2, 0.5], [1.45, 0.14], [1.0, 0.42], [0.75, 0.36], [0.92, 0.12], [0.6, 0.34], [0.4, 0.3], [0.22, 0.2]]; let y = -0.1; const T = Y; Y = y0;
    for (const [i, [w, h]] of L.entries()) { const W = w * k, D = tebal * (0.42 + 0.58 * w / 1.95) * k; K(m, i % 3 === 1 ? c2 : c, x + s * W / 2, y, z, W, h * k + 0.02, D); if (i > 2 && i % 2 === 0 && w > 0.5) for (const e of [-1, 1]) K(m, c, x + s * (W - 0.12), y + h * k * 0.5, z + e * (D / 2 - 0.08), 0.22 * k, h * k * 0.95, 0.2 * k); y += h * k; }
    K(m, c2, x + s * 0.72 * k, 0.75 * k, z + tebal * 0.45 * k, 0.62 * k, 1 * k, 0.1); Y = T; padat(F, x + s * 0.95 * k, z, 1.9 * k, tebal * k, tinggi);
  }
  const garis = (x0, z0, x1, z1, L, f) => { const D = hypot(x1 - x0, z1 - z0), n = max(1, Math.round(D / L)), ry = -atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, D / n, ry, i, n); } };
  const teduh = (list, b = 0) => pohon(list, b);
  const motor = (root, list) => { const M = new THREE.Group(); for (const [i, [x, z, h]] of list.entries()) { const [X, Z] = F.ke(x, z), c = ['#2b2d35', '#c8202c', '#2f6f9f', '#e9e4d6', '#3a3f4a'][i % 5], m = standar(new THREE.Mesh((i % 3 ? bebekGeo : scooterGeo)(c), bahan().polos[0]), c); m.position.set(X, bukit(X, Z) + 0.02, Z); m.rotation.y = F.h + h; m.rotation.z = -SANDAR; M.add(m); } root.add(M); };
  const orangeAtap = '#c9683c', kayu = '#6d4a32', putih = '#eeebe2', andesit = '#4a4b4f', bata = '#b5603c';

  /* ---------- bangunan dalam taman: bentuk umum menurut ukuran denahnya ---------- */
  function rumahan(b) {
    F = b.F; const { p, q, t, j } = b, sudut = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => bukit(...F.ke(a * p / 2, c * q / 2))), lo = min(...sudut), hi = max(...sudut); Y = hi + 0.12; const tiang = min(2.7, t - 1);
    if (j !== l) K('batu', '#a9a59c', 0, lo - Y - 0.2, 0, p, Y - lo + 0.32, q); const A = p + 1.3, B = q + 1.3;
    if (j === g) { for (const x of [-1, 1]) for (const z of [-1, 1]) P(kayu, x * (p / 2 - 0.25), 0.1, z * (q / 2 - 0.25), 0.18, tiang, 0.18); P(putih, 0, 0.1, -q / 2 + 0.4, p - 1, 0.42, 0.42); I('genteng', atap(A, B, t - tiang + 0.4, max(0.01, p - q)), orangeAtap, 0, tiang, 0); I('polos', G.ball(0.13, 8), '#8d4a30', 0, t + 0.42, 0); }
    else if (j === l) { for (let x = -p / 2 + 0.2; x < p / 2; x += (p - 0.4) / max(1, Math.round(p / 4)) - 0.001) for (const z of [-1, 1]) { const y = bukit(...F.ke(x, z * q / 2)) - Y; P('#7d7f82', x, y - 0.1, z * (q / 2 - 0.15), 0.1, tiang - y + 0.2, 0.1); } const n = Math.round(p / 4); for (let i = 0; i < n; i++) { const x = -p / 2 + (i + 0.5) * p / n; I('polos', atap(p / n - 0.06, B, 0.85, p / n - 0.06), ['#4f86b8', '#b9ad93', '#3f74a8', '#8c4038'][floor(acak(i + p) * 4)], x, tiang, 0); if (i % 3 !== 2) { const y = bukit(...F.ke(x, -q / 4)) - Y; P('#b08a5a', x, y, -q / 4, p / n - 1, 0.85, 0.9); P(['#d8b23c', '#c8402c', '#3f9b52'][i % 3], x, y + 0.15, -q / 4 + 0.47, p / n - 1.05, 0.5, 0.03); for (let k = 0; k < 4; k++) P(['#e8903a', '#d5452f', '#f2d25a', '#4f9b62'][(i + k) % 4], x - 0.9 + k * 0.6, y + 0.85, -q / 4, 0.3, 0.28, 0.3); } } }
    else { const buka = j === w, D = q - 0.8; P(j === r ? putih : '#e8d9b8', 0, 0.1, buka ? -D / 4 : 0, p - 0.5, tiang, buka ? D / 2 : D); if (buka) { for (const x of [-1, 1]) P(kayu, x * (p / 2 - 0.3), 0.1, q / 2 - 0.3, 0.16, tiang, 0.16); P('#a9713f', 0, 0.1, q / 2 - 0.5, p - 1.2, 0.95, 0.5); P('#6b3f2a', 0, 1.05, q / 2 - 0.5, p - 1, 0.07, 0.7); }
      const muka = buka ? 0.02 : D / 2 + 0.02; P('#5a3a28', 0, 0.1, muka, 1.1, 2.05, 0.06); for (const s of [-1, 1]) for (let x = 1.7; x < p / 2 - 0.9; x += 2.2) { P('#5a3a28', s * x, 0.95, muka, 1.3, 1.15, 0.05); P('#9cc4cc', s * x, 1.02, muka + 0.02, 1.12, 1, 0.05); if (!buka) { P('#5a3a28', s * x, 0.95, -muka, 1.3, 1.15, 0.05); P('#9cc4cc', s * x, 1.02, -muka - 0.02, 1.12, 1, 0.05); } }
      I('genteng', atap(A, B, t - tiang + 0.6, max(0.01, p - q)), j === r ? '#8d5038' : orangeAtap, 0, tiang + 0.05, 0); }
    Y = null;
  }
  for (const b of kotakF) if (b.j !== g && b.j !== l) padat(b.F, 0, b.j === w ? -b.q / 4 : 0, b.p - 0.4, b.j === w ? b.q / 2 : b.q - 0.6, b.t);

  /* ---------- taman bertulisan dan patung ---------- */
  padat(TAMAN, 0, -12, 46, 0.5, 1.9); padat(TAMAN, 15.5, -7.4, 3.4, 3.2, 5); padat(TAMAN, -19.5, -8.5, 3.6, 3, 3); padat(TAMAN, -1, -9.4, 19, 0.6, 1.6); for (const x of [-5.6, 5.4]) padat(TAMAN, x, -5.2, 8.4, 2.4, 0.6); padat(TAMAN, -13.4, -5, 1, 1, 6);
  function taman() {
    const root = new THREE.Group(); F = TAMAN; const merahMuda = '#cf8f86';
    gb(-24, 24, -3.1, -0.3, 0.075, merahMuda); gb(-13, 21, -11.6, -3.1, 0.05, '#77787a'); gb(-23.5, -13, -11.6, -3.1, 0.045, '#b9a487');
    // bak rendah hitam bertanaman, dengan celah bertangga di tengah
    for (const [x, W] of [[-5.6, 8.4], [5.4, 8.4]]) { K('polos', andesit, x, -0.1, -4.05, W, 0.5, 0.25); K('polos', andesit, x, -0.1, -6.35, W, 0.5, 0.25); for (const s of [-1, 1]) K('polos', andesit, x + s * W / 2, -0.1, -5.2, 0.25, 0.5, 2.5); P('#5c4630', x, 0, -5.2, W - 0.2, 0.32, 2.1);
      for (let i = 0; i < 40; i++) { const X = x - W / 2 + 0.4 + (i % 14) * (W - 0.8) / 13, Z = -4.5 - floor(i / 14) * 0.65, m = abs(X) < 3.4 && i < 28; I('polos', G.ball(0.34, 8), m ? '#c06a3a' : ['#b7cc3f', '#9dbb35', '#c9d84f'][i % 3], X, 0.52 + acak(i) * 0.12, Z, 0, 0, 0, 1, m ? 1.2 : 0.8, 1); } }
    for (let i = 0; i < 3; i++) K('polos', '#5b5c60', 0, 0.02 + i * 0.09, -3.6 - i * 0.4, 2.4, 0.1, 0.45);
    for (const x of [9.6, 18.4, 20.2, -10.6]) for (let i = 0; i < 9; i++) I('polos', G.cyl(0.01, 0.07, 1.1, 5), ['#a8c23a', '#d5dc6a'][i % 2], x + sin(i * 0.7) * 0.25, 0.55, -4.8 + cos(i * 0.7) * 0.25, cos(i * 0.7) * 0.7, 0, -sin(i * 0.7) * 0.7);
    // alas tulisan, hati, tulisan
    garis(-10.5, -9.4, 8.5, -9.4, 3.2, (x, z, L) => K('polos', andesit, x, -0.2, z, L, 0.75, 0.55));
    const hati = (k) => { const s = new THREE.Shape(); s.moveTo(0, -k); s.bezierCurveTo(-k * 1.9, k * 0.25, -k * 0.95, k * 1.35, 0, k * 0.5); s.bezierCurveTo(k * 0.95, k * 1.35, k * 1.9, k * 0.25, 0, -k); return s; }, luar = hati(0.95); luar.holes.push(hati(0.58)); const hg = new THREE.ExtrudeGeometry(luar, { depth: 0.22, bevelEnabled: false, curveSegments: 14 }); I('polos', hg, '#d8323f', -8.9, 1.55, -9.5);
    const gr = selesai(root), tls = papan(gr, 14.4, 1.7, 1, bukit(...F.ke(1, -9.2)) + 1.35, -9.15, (c, W, h) => { c.clearRect(0, 0, W, h); c.lineWidth = 10; c.strokeStyle = '#b9bcc2'; c.font = `700 ${h * 0.74}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('Selomangleng', W / 2, h * 0.47, W * 0.97); tulis(c, 'Selomangleng', W / 2, h * 0.47, h * 0.74, '#fff', '700', 'Georgia, serif', W * 0.97); }, { tembus: true }); tls.material.side = THREE.DoubleSide;
    // pagar putih berornamen di atas tembok
    garis(-23, -12, 23, -12, 3.1, (x, z, L, ry, i) => { K('polos', '#cfdbe4', x, -0.3, z, L, 1.05, 0.3); K('polos', putih, x, 0.72, z, L, 0.09, 0.4); K('polos', putih, x - L / 2, -0.2, z, 0.36, 2.15, 0.42); K('polos', putih, x - L / 2, 1.95, z, 0.5, 0.12, 0.55); for (let k = 1; k < 12; k++) { const u = k / 12, h = 0.72 + sin(u * PI) * 0.32; P('#f7f6f2', x - L / 2 + u * L, 0.8, z, 0.035, h, 0.035); } for (let k = 0; k < 8; k++) { const u = (k + 0.5) / 8; P('#f7f6f2', x - L / 2 + u * L, 1.5 + sin(u * PI) * 0.32, z, L / 8 + 0.02, 0.05, 0.05, 0, 0, cos(u * PI) * 0.32); } I('polos', new THREE.TorusGeometry(0.26, 0.028, 5, 16), '#f7f6f2', x, 1.2, z); });
    // gerbang belah hitam dengan mural di tengah
    bentar(3.2, -15.5, 4.2, -1, 'batu', '#5b5c60', '#3c3d41'); bentar(7.6, -15.5, 4.2, 1, 'batu', '#5b5c60', '#3c3d41'); K('polos', putih, 5.4, 0, -15.6, 3.3, 2.7, 0.3);
    // pos jaga krem dan umbul-umbul
    { const x = -19.5, z = -8.5; Y = dasar(x, z); P('#e9dcb4', x, -0.2, z, 3.2, 2.9, 2.6); P('#5b4634', x, 1.05, z + 1.31, 1.7, 1, 0.06); P('#cfe0e4', x, 1.12, z + 1.33, 1.5, 0.86, 0.05); P('#8d6b45', x, 0.75, z + 1.45, 2, 0.1, 0.45); I('genteng', atap(4.3, 3.7, 1.1, 0.8), '#9a5a40', x, 2.65, z); Y = null; }
    { const x = -13.4, z = -5; Y = dasar(x, z); K('batu', '#a4a29a', x, -0.1, z, 0.95, 1.1, 0.95); P('#c7c9cc', x - 0.45, 1, z, 0.08, 4.6, 0.08); P('#c7c9cc', x + 0.45, 1, z, 0.08, 4.6, 0.08); Y = null; }
    // patung emas di atas teratai merah
    { const x = 15.5, z = -7.4; Y = dasar(x, z); const E = '#d9a63a', E2 = '#f0c95a'; for (let i = 0; i < 4; i++) P(['#35363a', '#424347', '#35363a', '#4c4d52'][i], x, -0.1 + i * 0.27, z, 3.2 - i * 0.42, 0.3, 3 - i * 0.42); for (let i = 0; i < 3; i++) P('#54555a', x, -0.02 + i * 0.24, z + 2 - i * 0.32, 1.2, 0.24, 0.5);
      for (let i = 0; i < 14; i++) { const h = i / 14 * PI * 2; I('polos', G.ball(0.27, 8), i % 2 ? '#c5283a' : '#e0475a', x + sin(h) * 0.72, 1.16, z + cos(h) * 0.72, 0, h, 0, 0.8, 0.75, 1.3); } I('polos', G.cyl(0.72, 0.66, 0.24, 18), '#a81f30', x, 1.14, z);
      I('polos', G.cyl(0.3, 0.46, 1.5, 14), '#e9e2cf', x, 2, z); for (let i = 0; i < 5; i++) I('polos', G.cyl(0.33 + i * 0.022, 0.35 + i * 0.022, 0.05, 14), E, x, 2.55 - i * 0.28, z); P(E2, x, 1.25, z + 0.36, 0.2, 1.4, 0.08);
      I('polos', G.ball(0.34, 12), E, x, 2.8, z, 0, 0, 0, 1, 0.8, 0.8); I('polos', G.cyl(0.33, 0.24, 0.62, 12), E, x, 3.15, z, 0, 0, 0, 1, 1, 0.72); for (const s of [-1, 1]) { I('polos', G.ball(0.13, 8), E, x + s * 0.12, 3.26, z + 0.2); I('polos', G.ball(0.13, 8), E2, x + s * 0.37, 3.42, z); I('polos', G.caps(0.075, 0.42), E, x + s * 0.44, 3.16, z + 0.03, 0, 0, s * 0.22); I('polos', G.caps(0.065, 0.36), E, x + s * 0.27, 3.05, z + 0.28, 0.9, 0, -s * 0.95); }
      I('polos', G.cyl(0.09, 0.11, 0.2, 8), E, x, 3.55, z); I('polos', G.ball(0.21, 12), E, x, 3.78, z, 0, 0, 0, 0.88, 1.1, 0.95); for (const [q, h, y] of [[0.25, 0.12, 3.92], [0.2, 0.16, 4.04], [0.14, 0.2, 4.2], [0.08, 0.26, 4.4]]) I('polos', G.cyl(q * 0.75, q, h, 12), E2, x, y, z);
      for (let i = 0; i < 7; i++) P('#1f8a5a', x + 0.4 + i * 0.13, 3.25 - i * 0.19 - (i % 2) * 0.03, z - 0.16 - i * 0.02, 0.2, 0.3, 0.05, 0, 0, 0.75); P('#1f8a5a', x, 2.62, z + 0.05, 0.74, 0.14, 0.62); Y = null; }
    for (let x = -22; x < 23; x += 1.5) if (abs(x) > 1.6) I('polos', G.ball(0.34, 8), ['#6f9a35', '#86ad3e'][abs(x * 2 | 0) % 2], x, 0.22, -11.2, 0, 0, 0, 1.2, 0.8, 1);
    const g2 = selesai(root); papan(g2, 3, 2.3, 5.4, bukit(...F.ke(5.4, -15.4)) + 1.4, -15.42, (c, W, h) => { c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, W, h); c.fillStyle = '#17181a'; c.beginPath(); c.arc(W / 2, h / 2, h * 0.36, 0, 7); c.fill(); c.strokeStyle = '#f3f1ea'; c.lineWidth = 5; for (let i = 0; i < 8; i++) { c.save(); c.translate(W / 2, h / 2); c.rotate(i * PI / 4); c.beginPath(); c.ellipse(0, -h * 0.17, h * 0.07, h * 0.15, 0, 0, 7); c.stroke(); c.restore(); } });
    papan(g2, 0.85, 4.3, -13.4, bukit(...F.ke(-13.4, -5)) + 3.4, -4.95, (c, W, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f6f9f'); q.addColorStop(0.5, '#c8323c'); q.addColorStop(1, '#f2b53c'); c.fillStyle = q; c.fillRect(0, 0, W, h); c.save(); c.translate(W / 2, h / 2); c.rotate(-PI / 2); tulis(c, 'WISATA SELOMANGLENG', 0, 0, W * 0.5, '#fff', '800', undefined, h * 0.9); c.restore(); }).material.side = THREE.DoubleSide;
    // pohon peneduh: trotoar taman, pulau tengah dan tepi parkiran
    const T = [[-17, -3.6, 1.35], [-8, -13.6, 1.3], [12, -14, 1.45], [21, -13.8, 1.3], [-21, -14, 1.4], [22.5, -5, 1.2], [-0.5, -18, 1.5]].map(([x, z, s]) => [...F.ke(x, z), s, 1.15]);
    for (let i = 0; i < 6; i++) { const t = i / 5, x = -4371.3 + 5.6 * t, z = -354 - 40 * t; T.push([x, z, 0.85 + acak(i) * 0.2, 0.95]); }
    root.add(teduh(T.filter((_, i) => i % 2)), teduh(T.filter((_, i) => !(i % 2)), 2)); parkiran(root); return root;
  }

  /* ---------- gerbang parkir dan parkirannya ---------- */
  for (const s of [-1, 1]) padat(PARKIR, s * 3.9, 0, 1.6, 1.5, 4); 
  function parkiran(root) {
    F = PARKIR; gb(-40, 20, -34, -5, 0.028, '#8f8a83', 'polos', 3); // pasir batu yang dipadatkan
    for (const s of [-1, 1]) { bentar(s * 2.9, 0, 3.9, s, 'bata', '#c0673d', '#a9552f'); bentar(s * 3.3, -0.75, 3.7, s, 'batu', '#5b5c60', '#424347', 0.8); }
    { const x = 3.4, z = 2.4; P('#8b8e92', x, 0, z, 0.22, 1.05, 0.22); for (let i = 0; i < 9; i++) P(i % 2 ? '#d5352f' : '#f4f2ec', x - 0.32 - i * 0.36, 1.05 + i * 0.62, z, 0.12, 0.76, 0.12, 0, 0, 0.53); }
    P('#e8e6df', -5.6, 0, 3, 0.06, 1.2, 0.06); P('#e8e6df', -6.8, 0, 3, 0.06, 1.2, 0.06);
    motor(root, Array.from({ length: 22 }, (_, i) => [-13 - floor(i / 2) * 1.25, -9.7 - (i % 2) * 0.3 - 8.2 * (i % 2), PI / 2 + (i % 2 ? 0.12 : -0.1)]).map(([x, z, h]) => [x, z, h + PI / 2]));
    for (const b of kotakF) if (b.F.x > -4366 && b.F.x < -4325 && b.F.z > -435) { selesai(root); rumahan(b); selesai(root); F = PARKIR; }
    const gr = selesai(root); papan(gr, 1.3, 0.75, -6.2, bukit(...F.ke(-6.2, 3)) + 1.2, 3.05, (c, W, h) => { c.fillStyle = '#f4f3ee'; c.fillRect(0, 0, W, h); tulis(c, 'PARKIR', W / 2, h * 0.28, h * 0.36, '#23579a'); c.fillStyle = '#2f7fc4'; c.fillRect(W * 0.18, h * 0.62, W * 0.48, h * 0.14); c.beginPath(); c.moveTo(W * 0.64, h * 0.5); c.lineTo(W * 0.84, h * 0.69); c.lineTo(W * 0.64, h * 0.88); c.fill(); }).material.side = THREE.DoubleSide;
    const T = []; for (let i = 0; i < 16; i++) T.push([...F.ke(-37 + (i % 8) * 7 + acak(i) * 2, i < 8 ? -34.5 : -20.5 + acak(i + 3)), 1.15 + acak(i + 5) * 0.35, 1.15]); root.add(teduh(T.filter(([x, z]) => !kotakF.some((b) => di(b.F, x, z, -b.p / 2 - 1.5, b.p / 2 + 1.5, -b.q / 2 - 1.5, b.q / 2 + 1.5))), 0));
  }

  /* ---------- gerbang goa: tembok nama, tiga panel topeng, gerbang bata, loket ---------- */
  const TEMBOK = [[-11.2, 0.2], [-13.8, 1.7], [-16.2, 3.9], [-18.4, 6.6]];
  TEMBOK.slice(1).forEach((q, i) => { const p = TEMBOK[i]; padat(GERBANG, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, hypot(q[0] - p[0], q[1] - p[1]), 0.6, 1.9, -atan2(q[1] - p[1], q[0] - p[0])); });
  padat(GERBANG, -8.2, -0.3, 5.2, 0.6, 2.4); padat(GERBANG, 4.1, -0.6, 2.6, 2.6, 3.4);
  function gerbang(root) {
    F = GERBANG; gb(-10.6, 10, -5, 1.4, 0.05, '#8d8a84', 'ubin', 1.5);
    // tembok batu kali yang melengkung mengikuti tikungan
    TEMBOK.slice(1).forEach((q, i) => { const p = TEMBOK[i]; garis(p[0], p[1], q[0], q[1], 1.6, (x, z, L, ry) => { K('batu', '#8f9294', x, -0.35, z, L + 0.06, 2.05, 0.5, ry); K('polos', '#6a6c70', x, 1.68, z, L + 0.08, 0.14, 0.62, ry); }); });
    for (const [i, x] of [-10, -8.2, -6.4].entries()) { K('batu', '#77797c', x, -0.2, -0.3, 1.45, 0.75, 0.62); K('polos', '#f2f0ea', x, 0.55, -0.3, 1.2, 1.75, 0.3); K('polos', '#f2f0ea', x, 2.3, -0.3, 1.45, 0.14, 0.42);
      for (let k = 0; k < 9; k++) { const u = k / 8 * PI * 1.35; I('polos', G.ball(0.15 - k * 0.006, 8), '#f2f0ea', x + 0.16 + sin(u) * 0.42, 2.5 + (1 - cos(u)) * 0.3, -0.3, 0, 0, 0, 1, 1, 0.8); } }
    bentar(-3.2, -0.6, 5, -1, 'bata', bata, '#9c4d2f'); bentar(8.2, -0.6, 5, 1, 'bata', bata, '#9c4d2f');
    // loket: tiang batu, papan bata, atap datar gelap
    { const x = 4.1, z = -0.6; Y = dasar(x, z); K('batu', '#7f8083', x, -0.2, z, 2.6, 0.35, 2.6); for (const a of [-1, 1]) for (const b of [-1, 1]) K('batu', '#a19e96', x + a * 1.05, 0.1, z + b * 1.05, 0.4, 2.35, 0.4); for (const [a, b, W, D] of [[0, 1.05, 1.7, 0.16], [0, -1.05, 1.7, 0.16], [1.05, 0, 0.16, 1.7], [-1.05, 0, 0.16, 1.7]]) { K('bata', '#b04a2c', x + a, 0.12, z + b, W, 0.85, D); P('#22292e', x + a * 0.95, 0.97, z + b * 0.95, W, 1.1, D * 0.6); K('bata', '#a5512f', x + a, 2.05, z + b, W, 0.35, D); } P('#54433a', x, 2.42, z, 3.1, 0.16, 3.1); P('#3b3c40', x, 2.58, z, 2.7, 0.75, 2.7); P('#2c2d30', x, 3.3, z, 3, 0.12, 3); Y = null; }
    P('#b98a4c', 0.2, 0, 0.4, 0.08, 1.05, 0.08); P('#b98a4c', 2.2, 0, 0.4, 0.08, 1.05, 0.08); // palang rendah di sisi loket
    for (const y of [0.5, 0.98]) P('#c79a5a', 1.9, y, 0.4, 1.0, 0.07, 0.06); 
    // tiang biru dan papan petunjuk hijau
    for (const x of [-19.4, -18.6]) P('#2f6f9f', x, 0, 8.2, 0.09, 3.3, 0.09);
    for (const x of [5.7, 6.9]) P('#7b7d80', x, 0, -4.6, 0.07, 2.5, 0.07); P('#3f86bf', 6.6, 2.4, -5.4, 3.4, 0.07, 2.4, 0, 0.12);
    motor(root, [[5.8, -5.4, 0.2], [6.7, -5.5, 0.15], [7.6, -5.4, 0.25]]);
    const gr = selesai(root), muka = (x, z) => bukit(...F.ke(x, z));
    { for (const [i, t] of [[1, 'Selomangleng'], [2, 'Goa']]) { const A = TEMBOK[i - 1 + (i === 2 ? 1 : 0)], B = TEMBOK[i + (i === 2 ? 1 : 0)], x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, h = -atan2(A[1] - B[1], A[0] - B[0]), W = hypot(A[0] - B[0], A[1] - B[1]) * (i === 1 ? 1 : 0.6); papan(gr, W, 1.05, x + sin(h) * 0.3, muka(x, z) + 0.95, z + cos(h) * 0.3, (c, w, H) => { c.clearRect(0, 0, w, H); tulis(c, t, w / 2, H * 0.52, H * 0.72, '#fff', 'italic 700', '"Brush Script MT", "Segoe Script", cursive', w * 0.96); }, { ry: h, tembus: true, px: 128 }); } } // tulisan dibagi pada dua bidang tembok
    for (const [i, x] of [-10, -8.2, -6.4].entries()) papan(gr, 1.12, 1.68, x, muka(x, -0.3) + 1.42, -0.14, (c, W, h) => { // topeng Panji di antara sulur
      c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, h); c.strokeStyle = c.fillStyle = '#1c1c1e'; c.lineWidth = 2.4; for (let k = 0; k < 46; k++) { const X = acak(k + i * 50) * W, y = acak(k + 9 + i * 50) * h, r = 4 + acak(k + 3) * 7; c.beginPath(); c.arc(X, y, r, k, k + 4.6); c.stroke(); c.beginPath(); c.arc(X, y, r * 0.35, 0, 7); c.fill(); }
      c.fillStyle = '#f4f2ec'; c.beginPath(); c.ellipse(W / 2, h * 0.52, W * 0.31, h * 0.27, 0, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = '#1c1c1e'; c.beginPath(); c.moveTo(W * 0.18, h * 0.36); c.lineTo(W * 0.5, h * (0.1 + i * 0.03)); c.lineTo(W * 0.82, h * 0.36); c.quadraticCurveTo(W / 2, h * 0.24, W * 0.18, h * 0.36); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + s * W * 0.13, h * 0.49, W * 0.075, h * 0.018, s * 0.12, 0, 7); c.fill(); c.lineWidth = 4; c.beginPath(); c.arc(W / 2 + s * W * 0.13, h * 0.475, W * 0.1, PI * 1.15, PI * 1.85); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.5, h * 0.49); c.lineTo(W * 0.46, h * 0.6); c.lineTo(W * 0.54, h * 0.6); c.stroke(); c.beginPath(); c.ellipse(W / 2, h * 0.67, W * 0.09, h * 0.018, 0, 0, 7); c.fill();
    });
    papan(gr, 1.9, 0.5, -18.4, muka(-19, 8.2) + 2.35, 8.27, (c, W, h) => { c.fillStyle = '#1d7f4f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.88, 0); c.lineTo(W, h / 2); c.lineTo(W * 0.88, h); c.lineTo(0, h); c.fill(); tulis(c, 'Goa Selomangleng', W * 0.46, h * 0.54, h * 0.5, '#fff', '700', undefined, W * 0.8); });
    papan(gr, 1.2, 0.95, -19, muka(-19, 8.2) + 3, 8.26, (c, W, h) => { c.fillStyle = '#e9f3f8'; c.fillRect(0, 0, W, h); tulis(c, 'Jaga kebersihan', W / 2, h * 0.36, h * 0.17, '#23579a', '800', undefined, W * 0.9); tulis(c, 'kawasan cagar budaya', W / 2, h * 0.62, h * 0.14, '#23579a', '700', undefined, W * 0.9); });
    papan(gr, 1.5, 0.45, 4.1, muka(4.1, -0.6) + 2.95, 0.78, (c, W, h) => { c.fillStyle = '#3b3c40'; c.fillRect(0, 0, W, h); tulis(c, 'LOKET 07.30-16.00', W / 2, h * 0.54, h * 0.5, '#f4e6bc', '800', undefined, W * 0.94); });
  }

  /* ---------- Museum Airlangga ---------- */
  padat(MUSEUM, 0, -14.8, 29, 28.6, 6.5); lingkar(MUSEUM, 23.2, 8.6, 4.4, 4.2); padat(MUSEUM, -50.6, -12, 18.4, 25.6, 6);
  const PAGAR = [[-4322, -455.4], [-4337, -456.6], [-4353, -459], [-4365, -461.2], [-4379, -464.4], [-4394.5, -467.6]], PAGAR2 = [[-4402.5, -469.2], [-4414, -471.6], [-4425.5, -474.2]];
  for (const q of [PAGAR, PAGAR2]) for (let i = 0; i + 1 < q.length; i++) { const [A, B] = [MUSEUM.dari(...q[i]), MUSEUM.dari(...q[i + 1])]; padat(MUSEUM, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, hypot(B[0] - A[0], B[1] - A[1]), 0.4, 1.2, -atan2(B[1] - A[1], B[0] - A[0])); }
  function museum() {
    const root = new THREE.Group(); F = MUSEUM; gb(-36, 20, 0, 12, 0.03, '#b9b2a4', 'ubin'); gb(-39, -31, -34, 14, 0.032, '#9d978c', 'ubin');
    // gedung pamer: sirip putih ramping, dinding kaca mundur, atap datar lebar
    Y = dasar(0, -6) + 0.35; P('#cfcabf', 0, -1.4, -14.8, 29.6, 1.45, 29.2); P('#e3e0d8', 0, 0, -15, 25.6, 5.6, 25.4); P('#33454d', 0, 0.9, -15, 25.75, 3.7, 25.55); for (let i = -5; i <= 5; i++) for (const z of [-2.2, -27.85]) P('#e3e0d8', i * 2.5, 0, z, 0.5, 5.6, 0.12); for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) P('#e3e0d8', s * 12.92, 0, -15 + i * 2.5, 0.12, 5.6, 0.5);
    for (let i = 0; i <= 12; i++) { const u = -14.1 + i * 2.35; for (const z of [-0.6, -29]) P('#f4f2ec', u, 0, z, 0.3, 5.7, 0.55); for (const s of [-1, 1]) P('#f4f2ec', s * 14.2, 0, -0.7 - i * 2.35, 0.55, 5.7, 0.3); }
    P('#f4f2ec', 0, 5.6, -14.8, 30.6, 0.75, 30.4); P('#d9d5ca', 0, 6.35, -14.8, 29, 0.35, 28.8); P('#5a3a28', 0, 0, -2.15, 2.6, 2.7, 0.14); for (let i = 0; i < 3; i++) P('#d9d5ca', 0, -0.35 + i * 0.12, 1 - i * 0.35, 5, 0.13, 0.5);
    // beranda segi delapan beratap genteng
    { const x = 23.2, z = 8.6; Y = dasar(x, z) + 0.25; const pr = (a, b, h) => { const q = new THREE.CylinderGeometry(a, b, h, 8, 1); q.rotateY(PI / 8); return q; }; I('polos', pr(5.1, 5.1, 1), '#e9e5da', x, -0.45, z); I('polos', pr(3.3, 3.3, 2.7), '#f1eee5', x, 1.35, z); for (let i = 0; i < 8; i++) { const h = i * PI / 4; P('#f7f5ee', x + sin(h + PI / 8) * 4.6, 0, z + cos(h + PI / 8) * 4.6, 0.3, 2.75, 0.3, h + PI / 8); P('#3c5158', x + sin(h) * 3.06, 0.8, z + cos(h) * 3.06, 1.7, 1.3, 0.08, h); } I('polos', pr(5.5, 5.5, 0.35), '#f1eee5', x, 2.85, z); I('genteng', pr(1.3, 5.9, 1.9), '#8d4b38', x, 3.95, z); I('genteng', pr(0.05, 1.45, 1.5), '#8d4b38', x, 5.6, z); }
    // pendopo joglo gelap di barat pintu masuk
    { const x = -50.6, z = -12; Y = dasar(x, z) + 0.3; P('#bdb6a6', x, -1.3, z, 18.4, 1.35, 25.4); P('#efece2', x, 0, z - 4.5, 15, 3, 14.5); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) P('#43533f', x + s * 8.4, 0, z - 11.6 + i * 4.64, 0.24, 3, 0.24); for (const s of [-1, 0, 1]) for (const e of [-1, 1]) P('#43533f', x + s * 4, 0, z + e * 12, 0.24, 3, 0.24); const low = (b, t, h) => { const q = new THREE.CylinderGeometry(t * Math.SQRT1_2, b * Math.SQRT1_2, h, 4, 1); q.rotateY(PI / 4); return q; }; I('genteng', low(1, 0.6, 1), '#4d5b4c', x, 4, z, 0, 0, 0, 20.4, 2, 27.4); I('genteng', atap(13, 17.2, 3.4, 0.01), '#445243', x, 4.95, z); I('genteng', atap(2.4, 9, 1.2, 2.4), '#445243', x, 7.6, z); for (const s of [-1, 1]) P('#5a3a28', x + s * 3, 0, z + 2.8, 1.5, 2.3, 0.1); }
    Y = null;
    // tembok putih berlubang lengkung di sepanjang jalan, selokan di depannya
    for (const q of [PAGAR, PAGAR2]) for (let i = 0; i + 1 < q.length; i++) { const A = F.dari(...q[i]), B = F.dari(...q[i + 1]); garis(...A, ...B, 3.2, (x, z, L, ry, k, n) => { P('#f1efe8', x, -0.3, z, L, 1.45, 0.24, ry); P('#ffffff', x, 1.15, z, L, 0.1, 0.36, ry); const e = (d, o = 0) => [x + cos(ry) * d + sin(ry) * o, z - sin(ry) * d + cos(ry) * o]; for (const d of k + 1 === n && i + 2 === q.length ? [-L / 2, L / 2] : [-L / 2]) { const [X, Z] = e(d); P('#f1efe8', X, -0.3, Z, 0.42, 1.85, 0.42, ry); P('#ffffff', X, 1.55, Z, 0.56, 0.12, 0.56, ry); I('polos', new THREE.CylinderGeometry(0.02, 0.32, 0.2, 4), '#f1efe8', X, 1.76, Z, 0, ry + PI / 4); } for (let m = 0; m < 6; m++) { const [X, Z] = e((m - 2.5) * (L - 0.9) / 6); I('polos', G.caps(0.09, 0.34), '#77756e', X, 0.55, Z, 0, ry, 0, 1, 1, 1.55); } const [sx, sz] = e(0, 0.75); P('#6d6b66', sx, -0.12, sz, L, 0.15, 0.5, ry); }); }
    // tiang bendera, papan informasi, tanda dilarang masuk
    const [gx, gz] = F.dari(-4406, -474.5); P('#d9dadb', gx, 0, gz, 0.09, 7.5, 0.09); P('#d23238', gx + 0.75, 6.95, gz, 1.4, 0.46, 0.03); P('#ffffff', gx + 0.75, 6.49, gz, 1.4, 0.46, 0.03);
    const [hx, hz] = F.dari(-4413, -470.4); for (const s of [-1, 1]) P('#1e6b45', hx + s, 0, hz, 0.08, 1.9, 0.08); const [mx, mz] = F.dari(-4393.8, -466.6); P('#c9cbcd', mx, 0, mz, 0.07, 2.1, 0.07); I('polos', G.cyl(0.32, 0.32, 0.04, 18), '#d23238', mx, 2.15, mz, PI / 2); P('#ffffff', mx, 2.08, mz + 0.03, 0.42, 0.12, 0.03);
    // palem raja di halaman
    for (const [X, Z, h] of [[-4410, -478, 6.5], [-4390, -471, 5.4], [-4384, -469, 6], [-4362, -466, 5.2], [-4398, -486, 7], [-4326, -462, 5.5]]) { const [x, z] = F.dari(X, Z); I('polos', G.cyl(0.13, 0.23, h, 10), '#a39c8c', x, h / 2, z); I('polos', G.cyl(0.13, 0.15, 0.9, 10), '#7fae4a', x, h + 0.35, z); for (let i = 0; i < 11; i++) { const t = i / 11 * PI * 2; for (let k = 0; k < 4; k++) { const d = 0.35 + k * 0.62; I('polos', G.flat(0.42 - k * 0.07, 0.03, 0.72), ['#4d8a3a', '#5f9c44'][i % 2], x + sin(t) * d, h + 0.95 + 0.32 * k - 0.21 * k * k, z + cos(t) * d, -0.42 + k * 0.42, t); } } }
    const gr = selesai(root); papan(gr, 2, 1.25, hx, bukit(...F.ke(hx, hz)) + 1.35, hz + 0.05, (c, W, h) => { c.fillStyle = '#1d7f4f'; c.fillRect(0, 0, W, h); tulis(c, 'MUSEUM AIRLANGGA', W / 2, h * 0.28, h * 0.18, '#fff', '800', undefined, W * 0.92); tulis(c, 'Kota Kediri', W / 2, h * 0.5, h * 0.14, '#e8f4d8'); tulis(c, 'Cagar budaya. Mohon tidak menyentuh arca.', W / 2, h * 0.74, h * 0.1, '#e8f4d8', '700', undefined, W * 0.92); });
    papan(gr, 7.4, 0.6, 0, bukit(...F.ke(0, -6)) + 0.35 + 5.98, 0.43, (c, W, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, h); tulis(c, 'MUSEUM AIRLANGGA', W / 2, h * 0.54, h * 0.78, '#3a3b3f', '800', undefined, W * 0.96); });
    // arca andesit di halaman
    F = MUSEUM; for (const [i, x] of [-10, -6, 6, 10].entries()) { Y = dasar(x, 4); K('batu', '#8b8c8e', x, -0.1, 4, 0.9, 0.55, 0.9); I('polos', G.ball(0.36, 9), '#6e7072', x, 0.72, 4, 0, 0, 0, 1.15, 0.75, 1); I('polos', G.ball(0.27, 9), '#77797c', x, 1.1, 4, 0, 0, 0, 1, 1.1, 0.85); if (i % 2) I('polos', G.ball(0.18, 9), '#6e7072', x, 1.5, 4); else { I('polos', G.ball(0.21, 9), '#6e7072', x, 1.5, 4); I('polos', G.caps(0.06, 0.3), '#6e7072', x, 1.32, 4.24, 0.2); } } Y = null; selesai(root);
    for (const b of kotakF) if (b.F.z < -470 && b.F.x > -4440) { rumahan(b); selesai(root); }
    const T = [[-4386, -465, 1.2], [-4371, -464.5, 1.3], [-4344, -460.5, 1.25], [-4331, -458.5, 1.15], [-4404, -480, 1.3], [-4406, -500, 1.5], [-4390, -497, 1.4], [-4346, -492, 1.4], [-4345, -500, 1.3]].map(([x, z, s]) => [x, z, s, 1.1]); root.add(teduh(T, 0)); return root;
  }

  /* ---------- goa: batu padas dengan dua mulut, tiga ruang di dalamnya ---------- */
  const T0 = GOA.lantai, MUL = [[-4.3, -1.9], [1.9, 4.3]], DIN = [ // dinding ruang: [x0, x1, z0, z1]
    [-12, -4.3, -1.6, 0.2], [-1.9, 1.9, -1.6, 0.2], [4.3, 12, -1.6, 0.2], [-1, 1, -2.7, -1.6], [-1, 1, -6.2, -4.9], [-8, -5.3, -7.4, -1.6], [5.3, 8, -12.4, -1.6], [-8, 1, -7.6, -6.2], [1, 2, -7.4, -6], [4.2, 5.3, -7.4, -6], [-0.4, 1, -12.4, -7.6], [-0.4, 8, -12.6, -11.2]];
  for (const [a0, a1, b0, b1] of DIN) padat(GUA, (a0 + a1) / 2, (b0 + b1) / 2, a1 - a0, b1 - b0, 5);
  for (const s of [-1, 1]) padat(GUA, s * 10, -6, 4, 11, 5);
  // tangga batu berkelok dari jalan taman ke teras goa
  const ALUR = [[8.6, 21.5], [8.2, 17], [5.4, 13.6], [1, 11.6], [-2.4, 9], [-2.2, 5.6], [0, 2.6]], KURVA = new THREE.CatmullRomCurve3(ALUR.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14 * 0.84, p = KURVA.getPointAt(t), d = KURVA.getTangentAt(t); for (const s of [-1, 1]) padat(GUA, p.x + d.z * 1.95 * s, p.z - d.x * 1.95 * s, 0.4, 1.9, 1, atan2(d.x, d.z)); }
  const BONGKAH = [[-7.5, 4.6, 2, 1.5], [-10, 1.6, 2.4, 2.2], [6, 5, 1.9, 1.4], [9.4, 2.4, 2.5, 2.4], [2.6, 6.6, 1.3, 1], [-6, 9, 1.5, 1.1], [9.6, 8.4, 1.6, 1.2], [4.4, 9.2, 0.9, 0.7], [-9.6, 7, 1.2, 0.9], [-11.6, -3, 2.2, 2.6], [12, -2, 2.4, 2.6]];
  for (const [x, z, q] of BONGKAH) lingkar(GUA, x, z, q * 0.72, 1.6);
  const riuh = (x, y, z) => sin(x * 1.3 + z * 0.7) * cos(y * 1.7 - x * 0.5) * 0.5 + sin(x * 2.9 - y * 2.3 + z) * 0.27 + sin(y * 4.1 + x * 3.7 + z * 2.2) * 0.14;
  const warnaBatu = (ge, terang = 1, lumut = 0.6) => { // segi datar, sisi atas berlumut, garis air gelap pada muka tegak
    const q = ge.index ? ge.toNonIndexed() : ge; q.computeVertexNormals(); const p = q.attributes.position, n = q.attributes.normal, c = new Float32Array(p.count * 3), A = new THREE.Color('#c4b9a4').multiplyScalar(terang), L = new THREE.Color('#8fa35c').multiplyScalar(terang), C = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = max(0, n.getY(i) - 0.45) / 0.55 * lumut, v = 0.84 + 0.2 * riuh(x * 0.6, y * 0.3, z) - 0.16 * max(0, sin(x * 2.1 + sin(y) * 0.4)) * (1 - abs(n.getY(i))); C.copy(A).lerp(L, u).multiplyScalar(v); for (let k = 0; k < 3; k++) C.toArray(c, (i + k) * 3); }
    q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.deleteAttribute('uv'); return uv(q, 4.2);
  };
  function goa(root) {
    F = GUA; const gr = new THREE.Group(); gr.position.set(F.x, 0, F.z); gr.rotation.y = F.h; const mb = BATU()[0];
    // kulit batu: muka tegak lalu melipat ke atas dan ke belakang; bagian mulut dilewati
    { const nx = 52, X = (i) => -13 + i * 0.5, prof = [[-0.9, 0], [-0.3, 0.02], [0.35, 0.06], [0.9, 0.1], [1.45, 0.12], [2.05, 0.1], [2.65, 0], [3.3, -0.2], [4, -0.55], [4.7, -1.1], [5.3, -2], [5.75, -3.3], [6, -5], [6.1, -7], [6, -9], [5.6, -11], [4.8, -13], [3.8, -16], [2.4, -19]], pos = [], idx = [], N = prof.length;
      for (let j = 0; j < N; j++) for (let i = 0; i <= nx; i++) { const x = X(i), [y, z] = prof[j], e = abs(x) / 13, tepi = max(0, (e - 0.62) / 0.38), dekat = MUL.some(([p, q]) => x > p - 0.35 && x < q + 0.35) && y < 2.9 && z > -0.3, m = dekat ? 0 : riuh(x, y, z) * 0.85; let Yy = y - tepi * tepi * 2.6 * max(0, y / 6) + (y > 2.7 ? m * 0.5 : 0), Z = z + 0.45 - tepi * tepi * 4.2 + (y > 5 ? 0 : m); pos.push(x + (dekat ? 0 : m * 0.25), T0 + Yy, Z); }
      for (let j = 0; j + 1 < N; j++) for (let i = 0; i < nx; i++) { const xc = X(i) + 0.25, yc = (prof[j][0] + prof[j + 1][0]) / 2; if (prof[j][1] > -0.3 && yc < 2.3 && yc > -0.1 && MUL.some(([p, q]) => xc > p && xc < q)) continue; const k = j * (nx + 1) + i; idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); gr.add(new THREE.Mesh(warnaBatu(ge), mb)); }
    // ruang di dalam: dinding pahatan kasar, langit-langit rendah, lantai batu
    { const parts = [], blok = (x0, x1, y0, y1, z0, z1) => { const q = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, max(1, Math.round((x1 - x0) / 0.7)), max(1, Math.round((y1 - y0) / 0.7)), max(1, Math.round((z1 - z0) / 0.7))), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, y = p.getY(i) + (y0 + y1) / 2, z = p.getZ(i) + (z0 + z1) / 2, m = riuh(x * 1.5, y * 1.5, z * 1.5) * 0.09; p.setXYZ(i, x + m, T0 + y, z - m); } return warnaBatu(q, 0.42, 0); };
      for (const [a0, a1, b0, b1] of DIN) parts.push(blok(a0, a1, -0.2, 2.75, b0, min(b1, -0.3))); parts.push(blok(-5.6, 5.6, 2.5, 3, -11.5, -0.7), blok(-5.5, 5.5, -0.35, 0.05, -11.5, 1.4)); for (const [p, q] of MUL) parts.push(blok(p - 0.2, q + 0.2, 2.15, 2.7, -1.6, 0.42), blok(p - 0.28, p, -0.1, 2.3, -1.5, 0.5), blok(q, q + 0.28, -0.1, 2.3, -1.5, 0.5));
      for (const q of parts) gr.add(new THREE.Mesh(q, mb)); }
    // bongkahan di depan dan di sisi goa
    for (const [i, [x, z, q, h]] of BONGKAH.entries()) { const ge = new THREE.IcosahedronGeometry(1, 2), p = ge.attributes.position, y0 = bukit(...F.ke(x, z)); for (let k = 0; k < p.count; k++) { const a = p.getX(k), b = p.getY(k), c = p.getZ(k), m = 1 + riuh(a * 1.6 + i * 3, b * 1.6, c * 1.6 + i) * 0.34; p.setXYZ(k, x + a * q * m, y0 + b * h * m * 0.85 + h * 0.18, z + c * q * 0.85 * m); } gr.add(new THREE.Mesh(warnaBatu(ge, 0.92 + acak(i) * 0.16, 0.5), mb)); }
    // relief di dinding ruang: sulur, awan dan tokoh yang bertapa
    const relief = (x, z, ry, W, i) => papan(gr, W, 1.5, x, T0 + 1.45, z, (c, w, h) => { c.fillStyle = '#6f6b62'; c.fillRect(0, 0, w, h); const g1 = (k, dx) => { c.strokeStyle = k; c.fillStyle = k; c.lineWidth = 5; c.save(); c.translate(dx, dx); for (let n = 0; n < 5; n++) { const X = w * (n + 0.5) / 5, y = h * (0.8 - (n % 2) * 0.05); c.beginPath(); c.arc(X, y, h * 0.09, 0, 5); c.stroke(); c.beginPath(); c.arc(X + h * 0.06, y - h * 0.1, h * 0.05, 1, 6); c.stroke(); } const X = w * (0.3 + 0.2 * (i % 3)); c.beginPath(); c.ellipse(X, h * 0.6, h * 0.22, h * 0.08, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(X, h * 0.45, h * 0.1, h * 0.15, 0, 0, 7); c.fill(); c.beginPath(); c.arc(X, h * 0.25, h * 0.075, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - h * 0.07, h * 0.2); c.lineTo(X, h * 0.06); c.lineTo(X + h * 0.07, h * 0.2); c.fill(); c.beginPath(); c.arc(X, h * 0.27, h * 0.16, PI, 0); c.stroke(); c.restore(); }; g1('#45423c', 4); g1('#a39e92', 0); }, { ry, px: 128 }).material.color.set('#8d8880');
    relief(-5.16, -3.9, PI / 2, 3, 0); relief(-3, -6.06, 0, 3.6, 1); relief(5.16, -3.6, -PI / 2, 3, 2); relief(3.1, -11.06, 0, 3.4, 1); relief(1.14, -9.2, PI / 2, 2.6, 0);
    // altar kecil dengan lilin di ruang paling dalam
    Q = {}; Y = T0 + 0.05; P('#7d796f', 3.1, 0, -10.4, 1.7, 0.55, 0.8); for (const x of [2.6, 3.1, 3.6]) { P('#f4ead0', x, 0.55, -10.35, 0.07, 0.2, 0.07); I('polos', G.ball(0.05, 8), '#ffd24a', x, 0.81, -10.35, 0, 0, 0, 1, 1.7, 1); }
    for (const [x, z] of [[-4.7, -5.6], [4.7, -5.4]]) { P('#7d796f', x, 0, z, 0.55, 0.4, 0.55); I('polos', G.ball(0.24, 9), '#8a867b', x, 0.58, z, 0, 0, 0, 1.1, 0.8, 1); I('polos', G.ball(0.17, 9), '#8a867b', x, 0.86, z); }
    Y = null;
    // anak tangga dan tembok pendampingnya
    const n = Math.round(KURVA.getLength() / 0.42); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = KURVA.getPointAt(t), d = KURVA.getTangentAt(t), ry = atan2(d.x, d.z), nx = d.z, nz = -d.x; const y = bukit(...F.ke(p.x + d.x * 0.2, p.z + d.z * 0.2)); Y = y; K('padas', i % 2 ? '#cfc8b8' : '#beb7a8', p.x, -0.3, p.z, 2.7, 0.35, 0.46, ry); if (t < 0.84) for (const s of [-1, 1]) { const x = p.x + nx * 1.6 * s, z = p.z + nz * 1.6 * s; Y = bukit(...F.ke(x, z)); K('padas', '#aaa79e', x, -0.4, z, 0.36, 1.1, 0.5, ry); K('polos', '#bdb9ae', x, 0.7, z, 0.48, 0.1, 0.5, ry); if (i % 7 === 0) { K('padas', '#99968d', x, -0.4, z, 0.5, 1.5, 0.5, ry); I('polos', G.ball(0.2, 8), '#9a978e', x, 1.25, z); } } }
    // kepala naga di pangkal pagar tangga
    { const p = KURVA.getPointAt(0), d = KURVA.getTangentAt(0); for (const s of [-1, 1]) { const x = p.x + d.z * 1.6 * s, z = p.z - d.x * 1.6 * s; Y = bukit(...F.ke(x, z)); const c = '#7e8078'; I('polos', G.ball(0.36, 10), c, x, 0.95, z + 0.15, -0.4, 0, 0, 0.8, 1, 1.3); I('polos', G.ball(0.26, 10), c, x, 1.12, z + 0.62, 0.15, 0, 0, 0.85, 0.55, 1.4); I('polos', G.ball(0.22, 10), '#6d6f68', x, 0.9, z + 0.55, 0.35, 0, 0, 0.8, 0.35, 1.3); for (let k = 0; k < 3; k++) I('polos', G.cyl(0.01, 0.1, 0.42, 6), '#96988f', x + (k - 1) * 0.15, 1.42, z + 0.02, -0.4, 0, (1 - k) * 0.35); for (const e of [-1, 1]) I('polos', G.ball(0.05, 6), '#e8e2cf', x + e * 0.16, 1.28, z + 0.52); } Y = null; }
    for (const s of [-1, 1]) P('#6d4a32', 12 + s * 0.75, 0, 19, 0.1, 1.7, 0.1);
    const g3 = selesai(root); papan(g3, 1.9, 1.15, 12, bukit(...F.ke(12, 19)) + 1.3, 19.07, (c, W, h) => { c.fillStyle = '#5a3a28'; c.fillRect(0, 0, W, h); tulis(c, 'GOA SELOMANGLENG', W / 2, h * 0.24, h * 0.17, '#f4e6bc', '800', undefined, W * 0.9); for (const [i, t] of ['Goa buatan yang dipahat pada batu.', 'Dikisahkan sebagai tempat bertapa', 'Dewi Kilisuci.'].entries()) tulis(c, t, W / 2, h * (0.48 + i * 0.16), h * 0.11, '#f1e9d6', '700', undefined, W * 0.9); });
    root.add(gr); root.add(teduh([[-13, 6, 1.5], [14, 5, 1.6], [-15, -4, 1.7], [15.5, -6, 1.7], [-12, 14, 1.3], [15, 13, 1.35], [-6, -16, 1.6], [6, -17, 1.7], [0, -20, 1.8]].map(([x, z, s]) => [...F.ke(x, z), s, 1.15]), 2));
  }

  /* ---------- panggung bundar di tengah putaran jalan taman ---------- */
  const PG = bingkai(...PANGGUNG, 0, 1); lantai.push({ F: PG, x0: -8.6, x1: 8.6, z0: -8.6, z1: 8.6, y: (p, q) => (hypot(p, q) < 8.5 ? 0.5 : 0) });
  function panggung(root) { F = PG; Y = dasar(0, 0); I('batu', G.cyl(8.6, 8.8, 1.1, 36), '#a9a59c', 0, -0.05, 0); I('ubin', G.cyl(8.3, 8.3, 0.04, 36), '#c98d6c', 0, 0.5, 0); for (let i = 0; i < 12; i++) { const h = i / 12 * PI * 2; I('polos', G.cyl(0.17, 0.2, 3.4, 10), putih, sin(h) * 7.4, 2.2, cos(h) * 7.4); } I('genteng', G.cyl(2.6, 9.3, 2.3, 24), orangeAtap, 0, 4.95, 0); I('polos', G.cyl(2.5, 2.5, 0.7, 24), putih, 0, 6.3, 0); I('genteng', G.cyl(0.05, 3.1, 1.6, 24), orangeAtap, 0, 7.4, 0); I('polos', G.ball(0.22, 8), '#8d4a30', 0, 8.2, 0); Y = null; selesai(root); }
  function utama() { const root = new THREE.Group(); gerbang(root); goa(root); panggung(root); for (const b of kotakF) if (b.F.x < -4390 && b.F.z > -470) { rumahan(b); selesai(root); } return root; }

  S.buat = { selo: utama, selotaman: taman, selomuseum: museum }; return S;
}
