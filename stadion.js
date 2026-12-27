/* =========================================================
   Dolan Kediri - Stadion Brawijaya, Jalan Jenderal Ahmad Yani: mangkuk tribun ungu satu tingkat, lintasan lari tanah
   merah, lapangan, tribun utama beratap di sisi barat, empat menara lampu, gerbang A-H, dan ruko melengkung di luar.
   Letak lapangan, tribun dan celah gerbang dari denah OpenStreetMap; foto hanya acuan bentuk, semua model dibuat di sini.
   Bingkai lokal sama dengan landmark.js: +z = depan (timur, Jalan Ahmad Yani), +x = kanan pemandang (utara).
   Semua lingkar memakai kurva yang sama: w = jarak dari sumbu panjang, u = letak keliling
   (0-1 sisi timur ke utara, 1-2 ujung utara, 2-3 sisi barat ke selatan, 3-4 ujung selatan).
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor, ceil, sqrt, acos } = Math;

const A0 = 58, C0 = 28;                       // setengah sisi lurus; ujung oval: setengah elips (w - C0) x w
const W = { rumput: 42, lintasan: 51.6, pagar: 52.9, depan: 57, belakang: 67, luar: 67.7, ruko: 71.7 };
const BARIS = 13, NAIK = 0.3, DALAM = (W.belakang - 0.2 - W.depan) / BARIS, TT = 6.5; // undakan tribun, tinggi tembok belakang
const titik = (u, w) => { u = ((u % 4) + 4) % 4; const k = floor(u), t = u - k, q = t * PI; return k === 0 ? [-A0 + 2 * A0 * t, w] : k === 1 ? [A0 + (w - C0) * sin(q), w * cos(q)] : k === 2 ? [A0 - 2 * A0 * t, -w] : [-A0 - (w - C0) * sin(q), -w * cos(q)]; };
const arah = (u) => { u = ((u % 4) + 4) % 4; return u < 1 ? 0 : u < 2 ? (u - 1) * PI : u < 3 ? PI : (u - 2) * PI; }; // arah keluar, sebagai putaran sumbu y
const laju = (u) => { u = ((u % 4) + 4) % 4; const q = u * PI; return u < 1 || (u >= 2 && u < 3) ? 2 * A0 : PI * hypot(34 * cos(q), 62 * sin(q)); }; // meter per satuan u di w = 62
const lebar = (a, b) => { // w dari titik lokal
  const e = abs(a) - A0; if (e <= 0) return abs(b); let lo = C0 + e, hi = lo + abs(b) + 40;
  for (let i = 0; i < 16; i++) { const w = (lo + hi) / 2; if ((e / (w - C0)) ** 2 + (b / w) ** 2 > 1) lo = w; else hi = w; } return hi;
};
const keliling = (a, b, w) => (abs(a) <= A0 ? (b > 0 ? (a + A0) / (2 * A0) : 2 + (A0 - a) / (2 * A0)) : a > 0 ? 1 + acos(max(-1, min(1, b / w))) / PI : 3 + acos(max(-1, min(1, -b / w))) / PI);

// celah gerbang: [huruf, u awal, u akhir]; A dan B mengapit tribun utama (barat), F gerbang merah di Jalan Ahmad Yani
const GERBANG = [['G', 0.9647, 1.039], ['H', 1.733, 1.767], ['A', 2.166, 2.232], ['B', 2.768, 2.829], ['C', 3.366, 3.403], ['D', 3.67, 3.716], ['E', 3.968, 4.0397], ['F', 0.406, 0.598]];
const TRIBUN = [[1.039, 1.733], [1.767, 2.166], [2.829, 3.366], [3.403, 3.67], [3.716, 3.968], [0.0397, 0.406], [0.598, 0.9647]];
const RUKO = [[3.18, 3.366], [3.403, 3.67], [3.716, 3.968], [0.0397, 0.406], [0.598, 0.9647]]; // ruko dua lantai di bawah tribun selatan dan timur
const UT = { x: 31, z0: 58.7, z1: 72, atap: 5.2 };
const PAGAR = [[0.02, 0.475], [0.525, 0.975], [1.02, 1.725], [1.775, 2.18], [2.215, 2.475], [2.525, 2.785], [2.815, 3.36], [3.41, 3.67], [3.715, 3.985]];
const MENARA = [1.27, 1.73 - 0.045, 3.27, 3.73 + 0.035]; // menara lampu di empat sudut
const batasS = (b) => -111.7 + 0.053 * b;     // tepi trotoar Jalan Pahlawan Kusuma Bangsa

const LX = 1766.7, LZ = -667.05, FX = 0.9854, FZ = 0.1701, LH = atan2(FX, FZ);
const dunia = (a, b) => [LX + a * cos(LH) + b * sin(LH), LZ - a * sin(LH) + b * cos(LH)];
const busur = (u0, u1, w, n) => Array.from({ length: n + 1 }, (_, i) => titik(u0 + (u1 - u0) * i / n, w));
const TEPI = [[100, 80.8], [-88, 80.8], [batasS(76), 76], [batasS(0), 0], [batasS(-60), -60]]; // tepi luar plaza timur dan selatan
const PLAZA = [...TEPI, [-80, -68], ...busur(3.14, 4, W.luar + 0.1, 24), ...busur(0, 1.25, W.luar + 0.1, 14).slice(1), [100, 52]];
const rata = (p) => p.flatMap(([a, b]) => dunia(a, b));
export const AREA_STADION = [
  { id: 'stadion', nama: 'STADION BRAWIJAYA', jauh: 260, p: rata([...TEPI, [-80, -68], ...busur(2.99, 2, 72.5, 1), ...busur(1.95, 1.25, 76, 8), [103, 52]]) },
  { id: 'stadiongedung', nama: 'STADION BRAWIJAYA', jauh: 260, p: rata([[34, -78], [-34, -78], [-34, -52], [34, -52]]) },
  { id: 'stadionluar', nama: 'STADION BRAWIJAYA', jauh: 230, p: rata(PLAZA) },
  { id: 'stadionramai', nama: 'STADION BRAWIJAYA', jauh: 180, p: rata(PLAZA) },
];

export function createStadion(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, jadi, datar, atap, tulis, pohon, bahan, canvasTex, lam, acak, solid, MALAM } = H, S = {};
  const F = bingkai(LX, LZ, FX, FZ);
  // bangunan peta yang diganti: blok di atas lapangan, tribun, gardu gerbang dan kios di plaza
  S.potong = (p) => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } const [a, b] = F.dari(x / p.length * 2, z / p.length * 2); return abs(a) < 125 && abs(b) < 90 && lebar(a, b) < (b > 45 || a < -85 ? 79 : 72.5); };

  /* ---------- lantai dan benda padat ---------- */
  const masuk = (u, [a, b]) => (u >= a && u <= b) || (u + 4 >= a && u + 4 <= b), diGerbang = (u) => GERBANG.some((g) => masuk(u, [g[1], g[2]]));
  lantai.push({ F, x0: -116, x1: 100, z0: -72, z1: 80.8, r: 135, y: (a, b) => {
    const w = lebar(a, b); if (w < W.depan) return 0.05; if (b < 0 && abs(a) < UT.x + 0.2) return w < UT.z0 ? 0.05 : 0.25 * min(8, floor(w - UT.z0) + 1); if (w > W.luar) return (b > 0 || a < -78) && a > batasS(b) ? 0.07 : 0; const u = keliling(a, b, w);
    return diGerbang(u) ? 0.05 : NAIK * min(BARIS, floor((w - W.depan) / DALAM) + 1);
  } });
  const petakan = (u0, u1, w0, w1, h, L = 7) => { const n = ceil((u1 - u0) * laju((u0 + u1) / 2) / L); for (let i = 0; i < n; i++) { const p = u0 + (u1 - u0) * i / n, q = u0 + (u1 - u0) * (i + 1) / n; solid.push({ p: [[p, w0], [q, w0], [q, w1], [p, w1]].flatMap(([u, w]) => F.ke(...titik(u, w))), h }); } };
  for (const t of TRIBUN) petakan(...t, W.belakang - 0.1, W.luar + 0.5, TT); for (const t of RUKO) petakan(...t, W.luar, W.ruko, 6);
  for (const t of PAGAR) petakan(...t, W.pagar - 0.5, W.pagar + 0.7, 1.7);
  // pinggir tribun di celah gerbang, dan pilar gerbangnya
  const PINGGIR = []; for (const [u0, u1] of TRIBUN) PINGGIR.push([u0, 1], [u1, -1]);
  for (const [u, s] of PINGGIR) { const d = 1.2 / laju(u); petakan(min(u, u + s * d), max(u, u + s * d), W.depan, W.belakang, 4.6, 99); }
  const PILAR = []; for (const [n, u0, u1] of GERBANG) if (n !== 'F') { const uTengah = (u0 + u1) / 2, h = arah(uTengah), [a, b] = titik(uTengah, 66), [p, q] = titik(u0, 66), [r, s] = titik(u1, 66), L = hypot(r - p, s - q); PILAR.push({ n, a, b, h, L }); for (const e of [-1, 1]) padat(F, a + cos(h) * e * (L / 2 - 0.55), b - sin(h) * e * (L / 2 - 0.55), 1.2, 4.4, 7, h); }
  for (const e of [-1, 1]) { padat(F, 0.2 + e * 6.9, 66.5, 8.5, 5, 6); padat(F, e * UT.x, -65.3, 1.2, 13.4, 7); }
  padat(F, 0, -71.5, 62, 1.3, 7); for (let i = 0; i < 11; i++) if (i !== 5) padat(F, -30 + i * 6, -58.2, 0.5, 0.5, 5);
  const TIANG = MENARA.map((u) => titik(u, 55.4)); for (const [a, b] of TIANG) padat(F, a, b, 1.2, 1.2, 26);
  const BANGKU = [-15, 15]; for (const a of BANGKU) padat(F, a, -39.6, 6.4, 1.2, 2);
  const TUGU = [-7.6, 79.6], TAMAN = [-100.5, 71.5], AIR = [-108.8, -43]; lingkar(F, ...TUGU, 1.1, 2); lingkar(F, ...TAMAN, 4.2, 1); padat(F, ...AIR, 4, 4, 16);
  // plaza: motor dan mobil parkir, tenda, pohon
  const MOTOR = [], MOBIL = [], TENDA = [[-24, 73.1, 0], [-37, 73.3, 0], [30, 73, 0], [-109.6, 36, 1], [-110.6, 21, 1]];
  for (let i = 0; i < 15; i++) MOTOR.push([-24 - i * 0.95, 80, 0.1]); for (let i = 0; i < 13; i++) MOTOR.push([-109.9, 9 - i * 0.95, PI / 2 + 0.1]);
  for (let i = 0; i < 6; i++) MOBIL.push([14 + i * 6.2, 79.75, PI / 2]); for (let i = 0; i < 3; i++) MOBIL.push([-110.6, -11 - i * 2.8, PI / 2]);
  padat(F, -30.65, 80, 14.6, 1.6, 1); padat(F, -109.9, 3.3, 1.8, 13, 1); for (const [a, b, h] of MOBIL) padat(F, a, b, 1.7, 4.2, 1.5, h);
  for (const [a, b, s] of TENDA) padat(F, a, b, s ? 1.2 : 2.2, s ? 2.2 : 1.2, 1);
  const POHON = [[-109.2, 47, 1.7], [-109.8, 28, 1.9], [-111, 14, 1.6], [-112, -24, 1.9], [-103.5, -56, 1.9], [-52, 80.1, 1.3], [-62, 80.1, 1.45], [-73, 79.6, 1.5], [-15, 80.1, 1.3], [57, 80.1, 1.4], [67, 80, 1.5], [77, 79.4, 1.7], [90, 76, 2.1], [97, 68, 2.3], [88, 55, 0]];
  const RIMBUN = [[101.6, 52, 2.3], [101.8, 42, 2.6], [102, 31, 2.4], [102.4, 20, 2.7], [102.6, 9, 2.4], [102.6, -3, 2.6], [102.4, -14, 2.4], [102, -26, 2.6], [101, -38, 2.4], [97.5, -48, 2.5], [90.5, -59, 2.4], [80, -68, 2.2], [92, 48.5, 2], [82, 64, 1.8]];
  for (const [a, b, s] of [...POHON, ...RIMBUN]) if (s) padat(F, a, b, 0.6 * s, 0.6 * s, 3);

  /* ---------- penampang yang disapu mengikuti lingkar ---------- */
  function Sapuan() {
    const pos = [], nor = [], col = [], uvs = [], idx = [], C = new THREE.Color(), O = {};
    O.muka = (P, c, [nx, ny, nz], uv) => { // empat titik; arah muka dipilih searah n
      const [p, q, r] = P, e1 = [0, 1, 2].map((i) => q[i] - p[i]), e2 = [0, 1, 2].map((i) => r[i] - p[i]); let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = hypot(...n) || 1, s = n[0] * nx + n[1] * ny + n[2] * nz < 0 ? -1 : 1, k = pos.length / 3; C.set(c);
      P.forEach((v, i) => { pos.push(...v); nor.push(n[0] / l * s, n[1] / l * s, n[2] / l * s); col.push(C.r, C.g, C.b); const t = uv?.[i] || (abs(n[1]) > 0.7 * l ? [v[0] / 9, v[2] / 9] : [(v[0] * n[2] - v[2] * n[0]) / l / 9, v[1] / 9]); uvs.push(...t); });
      if (s > 0) idx.push(k, k + 1, k + 2, k, k + 2, k + 3); else idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
    };
    O.sapu = (u0, u1, prof, uvS) => { // prof: [w0, y0, w1, y1, warna, n keluar, n atas]
      const U = [u0]; for (let k = floor(u0); k < u1; k++) { const n = k % 2 ? 40 : 4; for (let i = 0; i < n; i++) { const u = k + i / n; if (u > u0 + 1e-4 && u < u1 - 1e-4) U.push(u); } } U.push(u1); let s = 0;
      for (let i = 0; i + 1 < U.length; i++) { const p = U[i], q = U[i + 1], h = arah((p + q) / 2), D = hypot(titik(q, 62)[0] - titik(p, 62)[0], titik(q, 62)[1] - titik(p, 62)[1]);
        for (const [w0, y0, w1, y1, c, nk, na] of prof) { const T = [[p, w0, y0], [q, w0, y0], [q, w1, y1], [p, w1, y1]].map(([u, w, y]) => { const [a, b] = titik(u, w); return [a, y, b]; }); O.muka(T, c, [sin(h) * nk, na, cos(h) * nk], uvS && [[s, y0], [s + D, y0], [s + D, y1], [s, y1]].map(([a, b]) => [a / uvS[0], b / uvS[1]])); }
        s += D; }
    };
    O.mesh = (mat, bayang = true) => { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uvs, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(idx); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); if (!bayang) m.userData.noShadow = true; return m; };
    return O;
  }
  const grup = () => { const g = new THREE.Group(); g.position.set(F.x, 0, F.z); g.rotation.y = F.h; return g; };
  const sepanjang = (u0, u1, L, f) => { const T = []; let s = 0; for (let u = u0; u < u1; u += 0.0025) { T.push([s, u]); s += laju(u) * 0.0025; } const n = max(1, Math.round(s / L)); let j = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) * s / n; while (j + 1 < T.length && T[j + 1][0] < t) j++; f(T[j][1], s / n, i); } };

  const ulang = (ge, L) => { const im = new THREE.InstancedMesh(ge, bahan().polos[0], L.length), M = new THREE.Matrix4(); L.forEach(([a, y, b, h], i) => im.setMatrixAt(i, M.makeRotationY(h).setPosition(a, y, b))); im.computeBoundingSphere(); return im; }; // benda kembar [x, y, z, putar]
  const balok = (c, w, h, d) => merge([[G.flat(w, h, d), c, 0, h / 2, 0]]);
  let bBintik, bJaring; const ungu = ['#b0519f', '#a84a98'], unguTua = '#8c3a83', unguGelap = '#54264f', abu = '#a5a3a9', semen = '#c3beb6', putih = '#efecec', merah = '#a5232f';
  const bintik = () => bBintik ??= lam({ vertexColors: true, map: canvasTex(256, 256, (c) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 205 + acak(i) * 50 | 0; c.fillStyle = `rgba(${v},${v},${v},.55)`; c.fillRect(acak(i + 3000) * 256, acak(i + 6000) * 256, 2 + acak(i + 9000) * 5, 2 + acak(i + 12000) * 4); } }) });
  const jaring = () => bJaring ??= lam({ color: '#d5d7da', side: THREE.DoubleSide, transparent: true, alphaTest: 0.2, map: canvasTex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.strokeStyle = '#fff'; c.lineWidth = 2.6; for (let i = -64; i <= 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke(); } }) });

  // semua tulisan dalam satu gambar: [x, y, lebar, tinggi] piksel
  const KEP = { lengkung: [0, 0, 640, 280], skor: [640, 0, 384, 196], STADION: [0, 284, 420, 90], BRAWIJAYA: [440, 284, 540, 90] }; 'ABCDEFGH'.split('').forEach((n, i) => { KEP[n] = [i * 72 + 2, 420, 68, 68]; });
  function gambarTulisan(c) {
    c.clearRect(0, 0, 1024, 512); const px = 640 / 9.6, cx = 320, cy = 280 + 1.55 * px, R = 4.9 * px; // tulisan melengkung di gerbang merah
    for (const [t, a0, a1] of [['STADION', -0.95, -0.2], ['BRAWIJAYA', 0.19, 1.13]]) { c.font = '800 45px Arial, sans-serif'; const l = t.split('').map((q) => c.measureText(q).width), sela = ((a1 - a0) * R - l.reduce((a, b) => a + b)) / (t.length - 1); let s = 0; t.split('').forEach((q, i) => { const a = a0 + (s + l[i] / 2) / R; s += l[i] + sela; c.save(); c.translate(cx + sin(a) * R, cy - cos(a) * R); c.rotate(a); tulis(c, q, 0, 0, 45, '#f6f2ee', '800', 'Arial, sans-serif'); c.restore(); }); }
    { const [x, y, w, h] = KEP.skor; c.fillStyle = '#3a1d5c'; c.fillRect(x, y, w, h); c.fillStyle = '#5a2f86'; c.fillRect(x + 8, y + 8, w - 16, 46); tulis(c, 'STADION BRAWIJAYA', x + w / 2, y + 33, 32, '#fff', '800', undefined, w - 40); tulis(c, 'TUAN RUMAH', x + 96, y + 82, 22, '#ffd76a'); tulis(c, 'TAMU', x + w - 96, y + 82, 22, '#ffd76a'); c.fillStyle = '#160b26'; for (const q of [48, w - 144]) c.fillRect(x + q, y + 100, 96, 80); tulis(c, '0', x + 96, y + 143, 72, '#fff'); tulis(c, '0', x + w - 96, y + 143, 72, '#fff'); tulis(c, ':', x + w / 2, y + 138, 60, '#fff'); }
    for (const t of ['STADION', 'BRAWIJAYA']) { const [x, y, w, h] = KEP[t]; tulis(c, t, x + w / 2, y + h / 2 + 4, 84, '#f3f1ee', '700', '"Arial Narrow", Arial, sans-serif', w - 8); }
    for (const n of 'ABCDEFGH') { const [x, y, w, h] = KEP[n]; c.fillStyle = '#6d2f66'; c.fillRect(x, y, w, h); c.strokeStyle = '#f3f1ee'; c.lineWidth = 4; c.strokeRect(x + 4, y + 4, w - 8, h - 8); tulis(c, n, x + w / 2, y + h / 2 + 3, 48, '#fff', '800', 'Arial, sans-serif'); }
  }
  const tempel = (T, n, a, y, b, w, h, ry) => { const [x, v, p, q] = KEP[n], g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (x + U.getX(i) * p) / 1024, 1 - (v + (1 - U.getY(i)) * q) / 512); g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(a, y, b)); T.push(g); };
  const satukan = (L) => { const p = [], n = [], u = [], d = []; for (const g of L) { const k = p.length / 3; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); for (const i of g.index.array) d.push(i + k); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); o.setIndex(d); return o; };

  /* ---------- mangkuk: lapangan, lintasan, tribun, pagar ---------- */
  function mangkuk() {
    const root = new THREE.Group(), g = grup(), Q = {}, P = (c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, 'polos', c, x, y, z, w, h, d, ry, rx, rz), I = (geo, c, ...b) => isi(Q, 'polos', geo, c, ...b); root.add(g);
    // tanah: rumput bergaris potong, lintasan, beton keliling
    const A = Sapuan(), datarkan = (a0, a1, b0, b1, y, c) => A.muka([[a0, y, b0], [a1, y, b0], [a1, y, b1], [a0, y, b1]], c, [0, 1, 0]), tepiB = (a) => (abs(a) <= A0 ? W.rumput : W.rumput * sqrt(max(0, 1 - ((abs(a) - A0) / (W.rumput - C0)) ** 2)));
    for (let i = -14; i < 14; i++) { const n = abs(i + 0.5) > 11 ? 5 : 1, c = i & 1 ? '#6fb23f' : '#5fa236'; for (let k = 0; k < n; k++) { const a = (i + k / n) * 5.25, b = (i + (k + 1) / n) * 5.25, p = min(72, max(-72, a)), q = min(72, max(-72, b)), e0 = tepiB(p), e1 = tepiB(q); A.muka([[p, 0.075, -e0], [q, 0.075, -e1], [q, 0.075, e1], [p, 0.075, e0]], c, [0, 1, 0]); } }
    A.sapu(0, 4, [[W.rumput + 0.2, 0.055, W.lintasan, 0.055, '#d08050', 0, 1], [W.lintasan, 0.05, W.depan, 0.05, semen, 0, 1], [W.rumput - 0.12, 0.04, W.rumput - 0.12, 0.2, '#e3dcd2', -1, 0], [W.rumput - 0.12, 0.2, W.rumput + 0.2, 0.2, '#d9cfc4', 0, 1], [W.rumput + 0.2, 0.04, W.rumput + 0.2, 0.2, '#d98a5e', 1, 0]]);
    for (const [, u0, u1] of GERBANG) A.sapu(u0, u1, [[W.depan, 0.05, W.luar + 0.12, 0.05, '#aaa59d', 0, 1]]);
    // garis lapangan 105 x 68
    const garis = (a0, a1, b0, b1) => datarkan(a0, a1, b0, b1, 0.108, '#f7f7f3'), t = 0.07;
    for (const s of [-1, 1]) { garis(-52.5, 52.5, s * 34 - t, s * 34 + t); garis(s * 52.5 - t, s * 52.5 + t, -34, 34); for (const [d, l] of [[16.5, 20.16], [5.5, 9.16]]) { garis(s * (52.5 - d) - t, s * (52.5 - d) + t, -l, l); for (const e of [-1, 1]) garis(min(s * 52.5, s * (52.5 - d)), max(s * 52.5, s * (52.5 - d)), e * l - t, e * l + t); } garis(s * 41.5 - 0.15, s * 41.5 + 0.15, -0.15, 0.15); }
    garis(-t, t, -34, 34); const bulat = (a, b, h0, h1, n) => { for (let i = 0; i < n; i++) { const p = h0 + (h1 - h0) * i / n, q = h0 + (h1 - h0) * (i + 1) / n; A.muka([[p, 9.08], [q, 9.08], [q, 9.22], [p, 9.22]].map(([h, r]) => [a + cos(h) * r, 0.108, b + sin(h) * r]), '#f7f7f3', [0, 1, 0]); } };
    bulat(0, 0, 0, PI * 2, 36); bulat(41.5, 0, PI - 0.925, PI + 0.925, 10); bulat(-41.5, 0, -0.925, 0.925, 10);

    const TP = [], TD = [], TL = []; // tiang pagar, pilar dalam, pilar luar
    // tribun: 13 undakan, lorong tangga terang tiap 17 m, tembok belakang berpilar abu-abu
    for (const [u0, u1] of TRIBUN) {
      const n = max(1, Math.round((u1 - u0) * laju((u0 + u1) / 2) / 17)); let akhir = u0;
      const undak = (a, b, lorong) => { const p = []; for (let i = 0; i < BARIS; i++) { const w = W.depan + i * DALAM, y = i * NAIK; p.push([w, y, w, y + NAIK, lorong ? '#9d98a3' : unguTua, -1, 0], [w, y + NAIK, w + DALAM, y + NAIK, lorong ? '#cbc6cf' : ungu[i % 2], 0, 1]); } A.sapu(a, b, p); };
      for (let i = 1; i < n; i++) { const m = u0 + (u1 - u0) * i / n, d = 0.6 / laju(m); undak(akhir, m - d); undak(m - d, m + d, true); akhir = m + d; } undak(akhir, u1);
      const y1 = BARIS * NAIK, luar = RUKO.some((r) => abs(r[1] - u1) < 1e-6) ? putih : '#e2dde2';
      A.sapu(u0, u1, [[W.belakang - 0.2, y1, W.belakang, y1, ungu[0], 0, 1], [W.belakang, y1, W.belakang, TT, '#a3488f', -1, 0], [W.belakang, TT, W.luar, TT, '#8f8c92', 0, 1], [W.luar, 1.1, W.luar, TT, luar, 1, 0], [W.luar, 0, W.luar, 1.1, unguTua, 1, 0]]);
      sepanjang(u0, u1, 3.5, (u) => { const h = arah(u), [a, b] = titik(u, W.belakang - 0.08), [p, q] = titik(u, W.luar + 0.12); TD.push([a, y1, b, h]); if (!RUKO.some((r) => masuk(u, r))) TL.push([p, 0, q, h]); });
    }
    // sisi tribun di celah gerbang: tembok miring abu-abu mengikuti undakan
    for (const [u, s] of PINGGIR) { const L = W.luar - W.depan, y1 = BARIS * NAIK, b = new THREE.Shape([[0, 0], [L, 0], [L, TT], [L - 0.7, TT], [L - 0.7, y1 + 1], [0, 1.15]].map(([x, y]) => new THREE.Vector2(x, y))), ge = new THREE.ExtrudeGeometry(b, { depth: 0.36, bevelEnabled: false }), [a, z] = titik(u, W.depan), h = arah(u); ge.translate(0, 0, s > 0 ? -0.36 : 0); I(ge, '#97949c', a, 0, z, 0, h - PI / 2); }

    // pagar pembatas: tiang beton dan kawat
    const K = Sapuan(); for (const [u0, u1] of PAGAR) { K.sapu(u0, u1, [[W.pagar, 0.35, W.pagar, 1.65, '#ffffff', -1, 0]], [0.9, 0.9]); A.sapu(u0, u1, [[W.pagar - 0.1, 0.05, W.pagar - 0.1, 0.38, '#b9b4ac', -1, 0], [W.pagar - 0.1, 0.38, W.pagar + 0.1, 0.38, '#cbc6be', 0, 1], [W.pagar + 0.1, 0.05, W.pagar + 0.1, 0.38, '#b9b4ac', 1, 0]]); sepanjang(u0, u1, 3, (u) => { const [a, b] = titik(u, W.pagar); TP.push([a, 0, b, arah(u)]); }); for (const u of [u0, u1]) { const [a, b] = titik(u, W.pagar); P('#e8e4dc', a, 0, b, 0.26, 2.3, 0.26, arah(u)); } }
    // gawang berjaring dan bangku cadangan melengkung
    for (const s of [-1, 1]) { const x = s * 52.5; for (const e of [-1, 1]) { I(G.cyl(0.06, 0.06, 2.44, 8), '#ffffff', x, 1.28, e * 3.72); I(G.cyl(0.03, 0.03, 2.2, 6), '#3a62a8', x + s * 2.1, 1.15, e * 3.72); } I(G.cyl(0.06, 0.06, 7.56, 8), '#ffffff', x, 2.52, 0, PI / 2); const x1 = x + s * 2.1, y = 2.5, uv = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]]; K.muka([[x1, 0.08, -3.7], [x1, 0.08, 3.7], [x1, 2.2, 3.7], [x1, 2.2, -3.7]], '#fff', [s, 0, 0], uv(14, 4)); K.muka([[x, y, -3.7], [x, y, 3.7], [x1, 2.2, 3.7], [x1, 2.2, -3.7]], '#fff', [0, 1, 0], uv(14, 4)); for (const e of [-1, 1]) K.muka([[x, 0.08, e * 3.7], [x1, 0.08, e * 3.7], [x1, 2.2, e * 3.7], [x, y, e * 3.7]], '#fff', [0, 0, e], uv(4, 4)); }
    for (const a of BANGKU) { const c = new THREE.CylinderGeometry(1.35, 1.35, 6, 10, 1, true, PI, PI * 0.62), d = merge([[c, '#3d3f5e', 0, 0, 0, 0, 0, PI / 2]]); for (const m of [1, -1]) { const e = d.clone(); if (m < 0) { const n = e.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); const q = e.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } I(e, '#fff', a, 0.75, -38.9); } P('#6a4b9a', a, 0.08, -39.6, 5.6, 0.42, 0.45); for (const e of [-1, 1]) P('#c9ccd0', a + e * 3, 0.08, -39.5, 0.08, 1.9, 0.08); }

    g.add(A.mesh(bintik()), K.mesh(jaring(), false), jadi({ x: 0, z: 0, h: 0 }, Q), ulang(balok('#cfcac2', 0.17, 1.8, 0.17), TP), ulang(balok(abu, 0.34, TT - BARIS * NAIK + 0.12, 0.22), TD), ulang(balok(abu, 0.4, TT + 0.05, 0.3), TL));
    return root;
  }

  /* ---------- tribun utama, layar skor, menara lampu, gerbang ---------- */
  function bangunan() {
    const root = new THREE.Group(), g = grup(), A = Sapuan(), Q = {}, T = [], P = (c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, 'polos', c, x, y, z, w, h, d, ry, rx, rz), I = (geo, c, ...b) => isi(Q, 'polos', geo, c, ...b); root.add(g);
    // tribun utama beratap (barat)
    { const p = [[W.depan, 0.05, UT.z0, 0.05, semen, 0, 1]]; for (let i = 0; i < 8; i++) p.push([UT.z0 + i, i * 0.25, UT.z0 + i, i * 0.25 + 0.25, unguGelap, -1, 0], [UT.z0 + i, i * 0.25 + 0.25, i === 7 ? UT.z1 : UT.z0 + i + 1, i * 0.25 + 0.25, i % 2 ? '#3d4a8f' : '#6d3a86', 0, 1]); A.sapu(2 + (A0 - UT.x) / (2 * A0), 2 + (A0 + UT.x) / (2 * A0), p);
      const g0 = '#1f2a2c', X = UT.x; P('#7b4590', 0, 0, -71.7, X * 2, UT.atap + 0.3, 0.6); for (const e of [-1, 1]) { P('#6a3a7c', e * (X - 0.15), 0, -65.3, 0.35, UT.atap, 13.3); P(abu, e * (X + 0.05), 0, -58.6, 0.5, UT.atap, 0.5); }
      P('#e6e6e4', 0, UT.atap + 0.35, -64.9, X * 2 + 1.4, 0.18, 14.6, 0, 0.045); P('#3a3d40', 0, UT.atap + 0.12, -64.9, X * 2 + 0.6, 0.1, 14.2, 0, 0.045); P(g0, 0, UT.atap - 0.35, -57.5, X * 2 + 1.4, 1.75, 0.35); for (const e of [-1, 1]) P(g0, e * (X + 0.6), UT.atap - 0.1, -64.9, 0.2, 1.1, 14.6);
      for (let i = 0; i < 11; i++) { if (i !== 5) P('#23282b', -30 + i * 6, 0, -58.2, 0.3, UT.atap, 0.3); P('#33383b', -30 + i * 6, UT.atap - 0.2, -64.8, 0.2, 0.3, 13.6); if (i < 10) for (const z of [-60.5, -65]) P('#fff7da', -27 + i * 6, UT.atap - 0.02, z, 1.1, 0.07, 0.25); }
      // bilik kaca VIP, meja, papan angka tribun
      for (const e of [-1, 1]) { P('#4b2a5c', e * 14, 2, -69.6, 14, 1, 0.15); P('#a9c6cf', e * 14, 3, -69.6, 14, 1.3, 0.06); for (let i = 0; i < 6; i++) P('#2a2f33', e * 14 - 7 + i * 2.8, 2, -69.55, 0.12, 2.4, 0.12); }
      tempel(T, 'STADION', -13.5, UT.atap + 0.53, -57.3, 7.4, 1.5, 0); tempel(T, 'BRAWIJAYA', 13.5, UT.atap + 0.53, -57.3, 9.2, 1.5, 0);
      // menara kamera dari besi di atas atap
      const mx = 2.5, mz = -60.2, y0 = UT.atap + 0.3; for (const i of [-1, 1]) for (const j of [-1, 1]) P('#2c3032', mx + i * 1.5, y0, mz + j * 1.2, 0.13, 6.2, 0.13); P('#3a3e40', mx, y0 + 3.4, mz, 3.3, 0.12, 2.7); for (const j of [-1, 1]) { P('#8f8a90', mx, y0 + 3.5, mz + j * 1.22, 3.1, 0.95, 0.05); P('#2c3032', mx, y0 + 1.6, mz + j * 1.2, 3.9, 0.08, 0.08, 0, 0, 0.72); } P('#26292b', mx, y0 + 6.1, mz, 4.2, 0.12, 3.5, 0, 0, 0.06); for (const x of [-0.25, 0.25]) P('#2c3032', mx + 1.9 + x, 0, mz + 2.3, 0.06, y0 + 3.6, 0.06); for (let i = 0; i < 24; i++) P('#2c3032', mx + 1.9, 0.3 + i * 0.36, mz + 2.3, 0.5, 0.04, 0.04); }

    // layar skor di tribun ujung utara
    { const [a, b] = titik(1.5, 63.2), h = arah(1.5); for (const s of [-1, 1]) P('#4d4f55', a, 1.8, b + s * 3, 0.3, 3, 0.3); P('#2b1a45', a, 4.5, b, 8, 3.9, 0.7, h); P('#7a3f8f', a, 8.35, b, 8.4, 0.2, 1, h); tempel(T, 'skor', a - 0.38, 6.45, b, 7.5, 3.6, h + PI); }

    // menara lampu 26 m: rangka 6 kolom x 5 baris, 27 lampu tiap menara
    const N = []; for (const [a, b] of TIANG) {
      const h = atan2(-a * 0.75, -b), c = cos(h), s = sin(h), di = (x, z) => [a + x * c + z * s, b - x * s + z * c], bt = (col, x, y, z, w, t, d) => { const [p, q] = di(x, z); P(col, p, y, q, w, t, d, h); }; bt('#b9b4ac', 0, 0, 0, 1.5, 0.9, 1.5); I(G.cyl(0.24, 0.46, 26, 12), '#c9ced0', a, 13, b);
      for (let i = 0; i < 6; i++) bt('#9ba3a6', 0, 20 + i * 1.12, 0.35, 6.2, 0.1, 0.1); for (let i = 0; i < 7; i++) bt('#9ba3a6', -3.05 + i * 1.0167, 20, 0.35, 0.08, 5.7, 0.08); bt('#8b9396', 0, 19.95, 0.75, 6.3, 0.06, 0.9); bt('#8b9396', 0, 20.9, 1.18, 6.3, 0.05, 0.05); bt('#8b9396', 0, 26, 0, 4.4, 0.14, 1.5); for (const e of [-1, 1]) { const [p, q] = di(e * 1.1, 0.1); P('#9ba3a6', p, 18.55, q, 0.12, 1.8, 0.12, h, 0, -e * 0.85); }
      for (let j = 0; j < 5; j++) for (let i = 0; i < [4, 5, 6, 6, 6][j]; i++) { const [p, q] = di(-2.54 + i * 1.0167, 0.62); P('#5d6468', p, 20.25 + j * 1.12, q, 0.78, 0.62, 0.3, h, 0.25); const [r, v] = di(-2.54 + i * 1.0167, 0.83); N.push([G.flat(0.68, 0.52, 0.06), '#fdf8e4', r, 20.5 + j * 1.12, v, 0.25, h, 0]); }
    }
    { const m = lam({ vertexColors: true, emissive: '#fff4cf', emissiveIntensity: 0 }); MALAM.push(m); const l = new THREE.Mesh(merge(N.map((n) => { n[0] = n[0].rotateX(0.25); n[5] = 0; return n; })), m); l.userData.noShadow = true; g.add(l); }

    // gerbang A-E, G, H: pilar ungu berpalang huruf dan atap genteng kecil
    for (const { n, a, b, h, L } of PILAR) {
      const di = (x, z) => [a + x * cos(h) + z * sin(h), b - x * sin(h) + z * cos(h)], bt = (c, x, y, z, w, t, d) => { const [p, q] = di(x, z); P(c, p, y, q, w, t, d, h); };
      for (const e of [-1, 1]) { bt('#7d3478', e * (L / 2 - 0.55), 0, 0, 1.1, 7, 4.4); bt('#a5a3a9', e * (L / 2 - 0.55), 7, 0, 1.3, 0.2, 4.6); bt('#e9e5ea', e * (L / 2 - 0.55), 0.5, 2.22, 0.7, 5.6, 0.06); }
      bt('#8c3a83', 0, 3.9, 0, L - 2.1, 1.5, 3.6); isi(Q, 'genteng', atap(L - 2, 4.4, 1.1, L - 2.05), '#a8513a', a, 5.4, b, 0, h); for (const e of [-1, 1]) { const [p, q] = di(0, e * 1.84); tempel(T, n, p, 4.65, q, 1.15, 1.15, e > 0 ? h : h + PI); }
    }
    // gerbang F: tembok merah, lengkung gelap, relief tugu abu-abu, tulisan putih melengkung
    { const c0 = 0.2, z1 = 69, lubang = (r, y) => { const q = []; q.push([-r, 0]); for (let i = 0; i <= 14; i++) { const a = PI - i / 14 * PI; q.push([cos(a) * r, y + sin(a) * r * 0.62]); } q.push([r, 0]); return q; }, V = (p) => p.map(([x, y]) => new THREE.Vector2(x, y)), timbul = (p, d) => new THREE.ExtrudeGeometry(new THREE.Shape(V(p)), { depth: d, bevelEnabled: false });
      const X = 11.1; I(timbul([[-X, 0], ...lubang(2.6, 2.55), [X, 0], [X, 5.9], [6.6, 5.9], [6.6, 7.5], [0, 8.2], [-6.6, 7.5], [-6.6, 5.9], [-X, 5.9]], 4.9), merah, c0, 0, z1 - 4.9);
      const cincin = (r0, r1, d, col, z) => I(timbul([...lubang(r1, 2.55), ...lubang(r0, 2.55).reverse()], d), col, c0, 0, z); cincin(2.44, 2.62, 4.94, '#3a1d30', z1 - 4.92); cincin(2.6, 3.15, 0.1, '#8c1c28', z1 - 0.02); cincin(2.6, 3.15, 0.1, '#8c1c28', z1 - 4.98);
      for (const e of [-1, 1]) { P('#2f559f', c0 + e * 8.9, 0.02, z1 + 0.02, 4.2, 2.7, 0.08); P('#efecec', c0 + e * 8.9, 2.72, z1 + 0.02, 4.2, 0.14, 0.1); P('#efecec', c0 + e * 8.85, 5.9, z1 - 2.45, 4.6, 0.16, 5.1); P('#efecec', c0 + e * 3.3, 7.79, z1 - 2.45, 6.72, 0.16, 5.1, 0, 0, -e * 0.106); }
      P('#f1eeee', c0, 7.4, z1 - 4.4, 13, 1.9, 0.35); P('#8f8c92', c0, 9.3, z1 - 4.4, 13.2, 0.12, 0.5);
      for (const [i, [w, t]] of [[1.9, 0.2], [1.65, 0.18], [1.4, 0.18], [1.15, 0.18]].entries()) P('#a6a7a5', c0, 5.03 + i * 0.18, z1 + 0.13 - i * 0.02, w, t, 0.3); I(G.cyl(0.36, 0.5, 1.75, 4).rotateY(PI / 4), '#b4b5b2', c0, 6.6, z1 + 0.02, 0, 0, 0, 1, 1, 0.5); P('#a6a7a5', c0, 7.45, z1 + 0.08, 0.66, 0.14, 0.34); I(G.ball(0.17, 10), '#cfa43c', c0, 7.05, z1 + 0.22, 0, 0, 0, 1, 1, 0.4); P('#8d8f8e', c0, 6.2, z1 + 0.23, 0.42, 0.5, 0.03);
      tempel(T, 'F', c0, 4.62, z1 + 0.13, 0.62, 0.62, 0); tempel(T, 'lengkung', c0, 5.35, z1 + 0.06, 9.6, 4.2, 0); tempel(T, 'F', c0, 5.2, z1 - 5.02, 1.1, 1.1, PI); }

    g.add(A.mesh(bintik()), jadi({ x: 0, z: 0, h: 0 }, Q)); const m = lam({ map: canvasTex(1024, 512, gambarTulisan), transparent: true, alphaTest: 0.35, emissive: '#ffffff', emissiveIntensity: 0 }), tl = new THREE.Mesh(satukan(T), m); m.emissiveMap = m.map; MALAM.push(m); tl.userData.noShadow = true; g.add(tl);
    return root;
  }

  /* ---------- luar: ruko melengkung, plaza, tugu, menara air ---------- */
  const gambarRuko = (c) => { // empat petak 3,5 m; lantai atas jendela lengkung, lantai bawah pintu gulung dan panel berwarna
    const B = 256; c.fillStyle = '#efecea'; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 4; i++) { const x = i * B; c.fillStyle = '#d9d5d3'; c.fillRect(x, 0, 14, 512); c.fillRect(x + B - 14, 0, 14, 512);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 128, 118, 84, PI, 0); c.lineTo(x + 212, 214); c.lineTo(x + 44, 214); c.fill(); c.fillStyle = '#3c3a46'; c.beginPath(); c.arc(x + 128, 118, 68, PI, 0); c.lineTo(x + 196, 206); c.lineTo(x + 60, 206); c.fill(); c.fillStyle = '#6f7f8e'; c.fillRect(x + 72, 124, 50, 74); c.fillRect(x + 134, 124, 50, 74); c.strokeStyle = '#efecea'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 128, 50); c.lineTo(x + 128, 206); c.moveTo(x + 60, 120); c.lineTo(x + 196, 120); c.stroke();
      c.fillStyle = '#bdb8ba'; c.fillRect(x, 232, B, 12); c.fillStyle = ['#8c3a83', '#b0519f', '#4f9a55', '#8c3a83'][i]; c.fillRect(x + 14, 250, B - 28, 46); const buka = i === 1; c.fillStyle = buka ? '#2b2630' : ['#c79ac0', '', '#d8d4cf', '#d9b7d3'][i]; c.fillRect(x + 22, 306, B - 44, 206); if (buka) { c.fillStyle = '#d9a35a'; c.fillRect(x + 34, 420, B - 68, 60); for (let k = 0; k < 7; k++) { c.fillStyle = ['#e2583e', '#f2b53c', '#5b8fd0'][k % 3]; c.fillRect(x + 40 + k * 26, 372, 18, 44); } } else { c.fillStyle = 'rgba(60,40,60,.28)'; for (let y = 314; y < 512; y += 13) c.fillRect(x + 22, y, B - 44, 3); } }
  };
  function luar() {
    const root = new THREE.Group(), g = grup(), Q = {}, P = (c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, 'polos', c, x, y, z, w, h, d, ry, rx, rz), I = (geo, c, ...b) => isi(Q, 'polos', geo, c, ...b); root.add(g);
    root.add(datar(PLAZA.map(([a, b]) => F.ke(a, b)), 0.07, '#a9a6a3'));
    const A = Sapuan(), R = Sapuan(), at = 5.7, LT = [], TR = [];
    // lengkung putih bergelombang di atas tiap petak ruko
    const s = new THREE.Shape(); s.moveTo(-1.72, 0); s.lineTo(1.72, 0); s.bezierCurveTo(1.6, 0.75, 0.55, 0.65, 0, 1.25); s.bezierCurveTo(-0.55, 0.65, -1.6, 0.75, -1.72, 0); const topi = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 4 });
    for (const [u0, u1] of RUKO) {
      const L = (() => { let q = 0; sepanjang(u0, u1, 3.5, (_, l, i) => { q = l; }); return q; })(); R.sapu(u0, u1, [[W.ruko, 0, W.ruko, at, '#ffffff', 1, 0]], [L * 4, at]);
      A.sapu(u0, u1, [[W.luar, at + 0.05, W.ruko + 0.25, at + 0.05, '#77747a', 0, 1], [W.ruko + 0.25, at - 0.2, W.ruko + 0.25, at + 0.05, putih, 1, 0], [W.ruko, at - 0.2, W.ruko + 0.25, at - 0.2, '#cfcacc', 0, -1], [W.ruko, 2.85, W.ruko + 0.9, 2.7, '#8f5a8a', 0, 1], [W.ruko, 2.75, W.ruko + 0.9, 2.6, '#6b4568', 0, -1], [W.ruko + 0.9, 2.5, W.ruko + 0.9, 2.7, '#e7c9e2', 1, 0]]);
      sepanjang(u0, u1, 3.5, (u) => { const [a, b] = titik(u, W.ruko + 0.05), h = arah(u); LT.push([a, at + 0.03, b, h]); });
      for (const [u, e] of [[u0, 1], [u1, -1]]) { const [a, b] = titik(u, W.luar), [p, q] = titik(u, W.ruko), h = arah(u); A.muka([[a, 0, b], [p, 0, q], [p, at + 0.05, q], [a, at + 0.05, b]], putih, [-e * cos(h), 0, e * sin(h)]); }
      // tiang di antara petak
      const n = Math.round((() => { let k = 0; sepanjang(u0, u1, 3.5, () => k++); return k; })()); sepanjang(u0 - 0.5 * (u1 - u0) / n, u1 + 0.5 * (u1 - u0) / n, L, (u) => { if (u < u0 || u > u1) return; const [a, b] = titik(u, W.ruko + 0.06); TR.push([a, 0, b, arah(u)]); });
    }
    g.add(ulang(merge([[topi, '#f4f1f0', 0, 0, 0, 0.16]]), LT), ulang(balok('#dcd6d9', 0.3, at - 0.2, 0.22), TR));
    g.add(A.mesh(bintik())); g.add(R.mesh(lam({ vertexColors: true, map: canvasTex(1024, 512, gambarRuko) })));
    // tugu air kecil bertingkat putih di depan gerbang F, taman bundar di sudut simpang
    { const [a, b] = TUGU; for (const [r, y, t] of [[1.1, 0.07, 0.35], [0.8, 0.42, 0.3], [0.45, 0.72, 0.7], [0.75, 1.4, 0.16], [0.25, 1.56, 0.5]]) I(G.cyl(r, r * 0.96, t, 18), '#f3f1ee', a, y + t / 2, b); I(G.ball(0.2, 10), '#e9d9a0', a, 2.2, b); }
    { const [a, b] = TAMAN; I(G.cyl(4.2, 4.2, 0.4, 36), '#b5b0ab', a, 0.2, b); I(G.cyl(2.9, 3, 0.45, 32), '#ddd8d2', a, 0.62, b); I(G.cyl(2.7, 2.7, 0.1, 32), '#8fc43e', a, 0.87, b); for (let i = 0; i < 12; i++) I(G.ball(0.42, 8), i % 2 ? '#a7cf45' : '#7fae38', a + cos(i / 6 * PI) * 2.2, 1.05, b + sin(i / 6 * PI) * 2.2); I(G.cyl(0.28, 0.4, 1.7, 12), '#d9d4ce', a, 1.7, b); I(G.ball(0.42, 12), '#f1eee8', a, 2.8, b); }
    // menara air krem
    { const [a, b] = AIR; for (const i of [-1, 1]) for (const j of [-1, 1]) P('#b89f7c', a + i * 1.5, 0, b + j * 1.5, 0.5, 11, 0.5); for (const y of [3.4, 7]) for (const i of [-1, 1]) { P('#a68e6d', a + i * 1.5, y, b, 0.3, 0.35, 3); P('#a68e6d', a, y, b + i * 1.5, 3, 0.35, 0.3); } P('#a08763', a, 10.8, b, 4.3, 0.3, 4.3); P('#cdb48c', a, 11.1, b, 3.9, 3.1, 3.9); P('#8a7252', a, 14.2, b, 4.4, 0.25, 4.4); for (let i = 0; i < 26; i++) P('#5c5f63', a, 0.4 + i * 0.42, b + 1.85, 0.5, 0.05, 0.05); for (const x of [-0.27, 0.27]) P('#5c5f63', a + x, 0, b + 1.85, 0.06, 11.2, 0.06); }
    g.add(jadi({ x: 0, z: 0, h: 0 }, Q));
    return root;
  }

  /* ---------- keramaian plaza: motor, mobil, tenda biru, umbul-umbul, pohon ---------- */
  function ramai() {
    const root = new THREE.Group(), g = grup(), Q = {}, P = (c, x, y, z, w, h, d, ry, rx, rz) => kotak(Q, 'polos', c, x, y, z, w, h, d, ry, rx, rz), I = (geo, c, ...b) => isi(Q, 'polos', geo, c, ...b); root.add(g);
    const roda = (x, z, h, dx, dz, r, t, L = 12) => I(G.cyl(r, r, t, L), '#1d1e22', x + dx * cos(h) + dz * sin(h), r + 0.07, z - dx * sin(h) + dz * cos(h), 0, h, PI / 2);
    MOTOR.forEach(([x, z, h], i) => { const c = ['#25272e', '#b8242e', '#2f6f9f', '#e9e4d6', '#6d3a86'][i % 5], b = (col, dy, dz, w, t, d, rx = 0) => P(col, x + dz * sin(h), 0.07 + dy, z + dz * cos(h), w, t, d, h, rx); roda(x, z, h, 0, 0.62, 0.28, 0.09); roda(x, z, h, 0, -0.62, 0.28, 0.1); b(c, 0.42, -0.42, 0.24, 0.3, 0.85); b('#1f2024', 0.7, -0.35, 0.25, 0.09, 0.75); b(c, 0.3, 0.12, 0.12, 0.28, 0.5); b(c, 0.42, 0.48, 0.34, 0.5, 0.1, -0.3); b('#33353a', 0.94, 0.42, 0.62, 0.05, 0.05); b('#fff4cf', 0.8, 0.56, 0.15, 0.12, 0.05); b('#c33', 0.55, -0.86, 0.14, 0.08, 0.05); });
    const profil = (p, w) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w, bevelEnabled: false }); return e.translate(0, 0, -w / 2).rotateY(-PI / 2); }; // titik [z, y], z = arah hadap mobil
    const badan = profil([[-2.05, 0.28], [2.0, 0.24], [2.08, 0.55], [1.95, 0.76], [1.0, 0.92], [-2.0, 0.95], [-2.1, 0.6]], 1.66), kabin = profil([[-1.95, 0.94], [1.05, 0.91], [0.3, 1.43], [-1.6, 1.46]], 1.5), atapM = (c) => merge([[G.box(1.44, 0.08, 1.9, 0.03), c, 0, 1.47, -0.66], ...[-1, 1].flatMap((e) => [-1.0, -0.05].map((q) => [G.box(0.03, 0.5, 0.09), c, e * 0.755, 1.2, q]))]);
    MOBIL.forEach(([x, z, h], i) => { const c = ['#e8e8e6', '#2b2e35', '#b9bcc1', '#8c2230', '#3c5a86', '#f0eee8'][i % 6], b = (col, dy, dz, w, t, d) => P(col, x + dz * sin(h), 0.07 + dy, z + dz * cos(h), w, t, d, h); for (const dx of [-0.74, 0.74]) for (const dz of [-1.25, 1.3]) roda(x, z, h, dx, dz, 0.31, 0.2); I(badan.clone(), c, x, 0.07, z, 0, h); I(kabin.clone(), '#1b242b', x, 0.07, z, 0, h); I(atapM(c), c, x, 0.07, z, 0, h); for (const e of [-1, 1]) { P('#fdf5da', x + e * 0.55 * cos(h) + 2.05 * sin(h), 0.63, z - e * 0.55 * sin(h) + 2.05 * cos(h), 0.34, 0.16, 0.05, h); P('#c8262c', x + e * 0.6 * cos(h) - 2.05 * sin(h), 0.68, z - e * 0.6 * sin(h) - 2.05 * cos(h), 0.26, 0.16, 0.05, h); } });
    TENDA.forEach(([x, z, r], i) => { const w = r ? 2 : 3, d = r ? 3 : 2; for (const p of [-1, 1]) for (const q of [-1, 1]) P('#c9ccd0', x + p * (w / 2 - 0.1), 0.05, z + q * (d / 2 - 0.1), 0.06, 2.3, 0.06); I(atap(r ? d + 0.4 : w + 0.4, r ? w + 0.4 : d + 0.4, 0.6, 1), ['#2f7fc4', '#3b8fd6', '#d5452f'][i % 3], x, 2.33, z, 0, r ? PI / 2 : 0); P('#b08a5a', x, 0.07, z, r ? 0.8 : 1.9, 0.85, r ? 1.9 : 0.8); for (let k = 0; k < 5; k++) P(['#e8903a', '#d5452f', '#f2d25a', '#4f9b62', '#fff'][k], x + (r ? 0 : -0.7 + k * 0.35), 0.92, z + (r ? -0.7 + k * 0.35 : 0), 0.22, 0.28, 0.22); });
    for (const [i, [x, z, h]] of [[-19, 80.3, 0], [-40.5, 80.3, 0], [-57, 80.3, 0], [-67, 80.3, 0], [6, 80.3, 0], [52, 80.3, 0], [-108.4, 60, 1], [-109.6, 42, 1], [-111.4, -8.5, 1], [-112.6, -20, 1]].entries()) { P('#d9d9d6', x, 0, z, 0.07, 4.6, 0.07); P(i % 2 ? '#8c3a83' : '#c4303a', x + (h ? 0 : 0.36), 1.7, z + (h ? 0.36 : 0), h ? 0.03 : 0.66, 2.7, h ? 0.66 : 0.03); }
    g.add(jadi({ x: 0, z: 0, h: 0 }, Q));
    root.add(pohon(POHON.filter((p) => p[2]).map(([a, b, k]) => [...F.ke(a, b), k, 1.35])));
    // deretan trembesi besar di utara dan timur laut: tajuk lebar bersegi sedikit, satu mesh berulang
    { const daun = merge([[0, 0, 0, 1.5], [1.35, -0.25, 0.3, 1.05], [-1.3, -0.2, -0.3, 1.1], [0.15, -0.3, -1.3, 1], [-0.2, -0.35, 1.3, 1.05], [0.3, 0.55, 0.1, 1.05]].map(([x, y, z, r], i) => [G.ball(r, 9), ['#4f8238', '#5b9040', '#568a3c', '#4a7c35', '#5f9644', '#76ab52'][i], x, y, z, 0, i, 0, 1, 0.72, 1])), batang = merge([[G.cyl(0.2, 0.3, 3.2, 8), '#7a5a42', 0, 1.6, 0], [G.cyl(0.1, 0.15, 1.6, 6), '#7a5a42', 0.5, 3.3, 0, 0, 0, -0.7], [G.cyl(0.1, 0.15, 1.6, 6), '#7a5a42', -0.5, 3.3, 0.1, 0, 0, 0.7]]), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (const [ge, y] of [[daun, 4.1], [batang, 0]]) { const im = new THREE.InstancedMesh(ge, bahan().polos[0], RIMBUN.length); RIMBUN.forEach(([a, b, k], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(a, y * k, b), q.setFromEuler(e.set(0, acak(i) * 6, 0)), new THREE.Vector3(k * 1.05, k, k * 1.05)))); im.computeBoundingSphere(); g.add(im); } }
    return root;
  }

  S.buat = { stadion: mangkuk, stadiongedung: bangunan, stadionluar: luar, stadionramai: ramai };
  return S;
}
