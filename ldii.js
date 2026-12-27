/* =========================================================
   Dolan Kediri - Pondok Wali Barokah dan Menara Asmaul Husna.
   Bingkai lokal sama dengan landmark.js: +z = depan, +x = kanan pemandang.
   Satu bingkai F untuk seluruh kompleks: +z = selatan, ke gapura di Jalan HOS Cokroaminoto; +x = timur.
   Menara: segi delapan, tiga ruas, ukuran diperkirakan dari foto dengan tinggi resmi 99 m.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, min, max, floor, hypot } = Math;

const S0 = -0.044, C0 = Math.sqrt(1 - S0 * S0), PX = 1580, PZ = 68;
const dunia = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(PX + p[i] * C0 + p[i + 1] * S0, PZ - p[i] * S0 + p[i + 1] * C0); return o; };
const MX = -12, MZ = -70; // sumbu menara di F
export const AREA_LDII = [
  { id: 'ldiimenara', nama: 'MENARA ASMAUL HUSNA', p: dunia(-22, -85.5, -1.6, -85.5, -1.6, -58, -22, -58), jauh: 400 },
  { id: 'ldii', nama: 'PONDOK PESANTREN WALI BAROKAH', p: dunia(-5, 68.4, 19, 68.4, 19, 44, 10.2, 44, 10.2, 11, 57, 9, 57, -22, 30, -23, 30, -84, -1.6, -84, -1.6, -57, -37, -57, -37, -20, -33, -18, -33, 21.5, 2.4, 21.5, 2.4, 44, -0.6, 44, -1, 60, -5, 60) },
];

// bangunan peta yang diganti: titik di dalam denahnya
const GANTI = [[1562, 70], [1570, -8], [1576, 70.5], [1587, -1.5]];

const PUTIH = '#fffcf2', KREM = '#efeadb', COKLAT = '#7a3f28', GELAP = '#332c2a', HIJAU = '#2f5d49', EMAS = '#e2ad35', HURUF = '#12834a';

export function createLdii(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, jadi, datar, petak, semak, bunga, atap, papan, tulis, pohon, lam, canvasTex, pip, MALAM, pintu } = H;
  const F = bingkai(PX, PZ, S0, C0), S = { potong: (p) => GANTI.some(([x, z]) => pip(p, x, z)), buat: {} };

  /* ---------- benda padat dan lantai ---------- */
  const sisi = (x0, x1, z0, z1, h) => padat(F, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, h);
  const TIANG_MASJID = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => -35.4 + i * 5.36);
  const TIANG_WB = [-19.6, -14.6, -9.6, -4.6, 0.4, 5.4], TANGGA = [-12.1, -2.1], LT = 0.9, UNDAK = 5;
  sisi(-21.5, -2.5, -84.8, -60, 10);                                   // alas menara
  sisi(-36, 8, -55, -25.5, 12); for (const x of TIANG_MASJID) sisi(x - 0.6, x + 0.6, -22, -20.8, 4.2); // Masjid Baitul A'la dan tiang serambinya
  sisi(-32, -9.5, -17, 20, 14);                                        // Wisma DMC
  sisi(20, 55, -21, 7, 14); for (const z of TIANG_WB) lingkar(F, 13.6, z, 0.62, 13);  // gedung Wali Barokah
  { let a = -21; for (const t of [...TANGGA.map((z) => [z - 1.9, z + 1.9]), [7, 7]]) { sisi(13, 14.2, a, t[0], 1.9); a = t[1]; } } // pagar teras, terbuka di dua tangga
  sisi(13, 20, -21.6, -20.4, 1.9); sisi(13, 20, 6.4, 7.6, 1.9);
  lantai.push({ F, x0: 13, x1: 20.5, z0: -21, z1: 7, r: 30, y: () => LT });
  for (const z of TANGGA) { // anak tangga 0,18 m
    lantai.push({ F, x0: 11.2, x1: 13.05, z0: z - 1.8, z1: z + 1.8, r: 30, y: (a) => LT / UNDAK * min(UNDAK, floor((a - 11.2) / 0.36) + 1) });
  }
  lingkar(F, -4, 2.2, 2.75, 3); lingkar(F, -5.2, -12.6, 1.9, 0.55); sisi(7.2, 8.4, -7.8, -6.6, 1);
  // gapura: dua pos, tembok, tiang kanopi
  const POS = [[1.2, 64.8], [11.8, 64.8]];
  for (const [x, z] of POS) padat(F, x, z, 2, 3.4, 3); for (const x of [0, 13]) sisi(x - 0.6, x + 0.6, 55.8, 57, 5);
  sisi(-4.6, 0.2, 65.4, 66.6, 1.3); sisi(12.8, 18.8, 65.4, 66.6, 2);

  pintu?.push([...F.ke(6.4, 71.5), 6]); // kansteen terbuka di mulut gapura

  /* ---------- alat bantu ---------- */
  // tabung segi delapan bersisi rata; titik sudutnya di +z, jadi dua sisi lebar tampak dari depan
  const okta = (r0, r1, h, n = 8) => { const g = new THREE.CylinderGeometry(r1, r0, h, n, 1).toNonIndexed(); g.computeVertexNormals(); return g; };
  // pelat bersudut bulat; r = [barat laut, timur laut, tenggara, barat daya]
  const bulat = (w, dp, h, r) => {
    const a = w / 2, b = dp / 2, s = new THREE.Shape(), [nw, ne, se, sw] = r.length ? r : [r, r, r, r];
    s.moveTo(-a + sw, -b); s.lineTo(a - se, -b); s.absarc(a - se, -b + se, se, -PI / 2, 0); s.lineTo(a, b - ne); s.absarc(a - ne, b - ne, ne, 0, PI / 2); s.lineTo(-a + nw, b); s.absarc(-a + nw, b - nw, nw, PI / 2, PI); s.lineTo(-a, -b + sw); s.absarc(-a + sw, -b + sw, sw, PI, PI * 1.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-PI / 2); return g;
  };
  // keramik dinding putih: kotak kecil, nat tipis
  const siapkan = () => { H.bahan().keramik ??= [lam({ vertexColors: true, map: canvasTex(128, 128, (g) => { g.fillStyle = '#dedcd6'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const v = 246 + (i * 5 + j * 3) % 4 * 3; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 21.34 + 0.6, j * 21.34 + 0.6, 20.3, 20.3); } }) }), 1.6];
    if (!H.bahan().jendela) { const m = lam({ vertexColors: true, emissive: '#ffc46e', emissiveIntensity: 0 }); MALAM.push(m); H.bahan().jendela = [m, 1]; } // kaca yang menyala hangat setelah gelap
  };
  // deret jendela kayu cokelat; ax 'x' = sepanjang x pada z tetap, 'z' = sepanjang z pada x tetap
  const deret = (Q, ax, t0, t1, tetap, y, n, w, h) => { for (let i = 0; i < n; i++) {
    const t = t0 + (t1 - t0) * (i + 0.5) / n, k = (W, T, m, c, dy, tb, dt = 0) => ax === 'x' ? kotak(Q, m, c, t + dt, y + dy, tetap, W, T, tb) : kotak(Q, m, c, tetap, y + dy, t + dt, tb, T, W);
    k(w + 0.22, h + 0.22, 'polos', COKLAT, -0.11, 0.16); k(w, h, (i * 7 + floor(y) + n) % 3 ? 'polos' : 'jendela', (i * 7 + floor(y) + n) % 3 ? '#4b4643' : '#5c605e', 0, 0.24);
    k(0.09, h, 'polos', COKLAT, 0, 0.32); k(w, 0.08, 'polos', COKLAT, h * 0.68, 0.32);
  } };
  const palem = (Q, x, z, h) => {
    isi(Q, 'polos', G.cyl(0.11, 0.17, h, 7), '#a8987c', x, h / 2, z); isi(Q, 'polos', G.cyl(0.1, 0.13, 0.7, 7), '#7fae4c', x, h + 0.3, z);
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + x, k = i % 3, m = [0.95, 0.35, -0.55][k], d = [0.75, 0.95, 0.6][k]; isi(Q, 'polos', G.ball(1, 6), ['#6fa23f', '#83b64c', '#93c25a'][k], x + sin(a) * d, h + [0.25, 0.65, 1.1][k], z + cos(a) * d, m, a, 0, 0.2, 0.07, 1.1); } // pelepah tiga susun
  };

  /* ---------- bahan menara: kabutnya lebih tipis daripada kabut kota, karena menara tampak dari jauh ----------
     Kaki menara tetap memakai kabut kota (rumah di sekitarnya juga hilang), makin ke atas makin jernih.
     fogColor mengikuti jam, jadi siang, senja dan malam cocok sendiri. */
  const TINGGI = []; let kabut = 0;
  const bahanTinggi = (pijar) => { const m = lam({ vertexColors: true, emissive: pijar, emissiveIntensity: 0 }); TINGGI.push(m); MALAM.push(m); return m; };
  const pasangKabut = (m) => { // dipanggil sesudah main.js memasang lubang pandang, supaya keduanya jalan
    const lama = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      lama.call(m, s, r);
      s.vertexShader = 'varying float vTg;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTg = position.y;');
      s.fragmentShader = 'varying float vTg;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor;').replace('#include <fog_fragment>', `#ifdef USE_FOG
        float kA = smoothstep(fogNear, fogFar, vFogDepth), kB = 0.68 * (1.0 - exp(-vFogDepth * vFogDepth / 90000.0));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, mix(kA, min(kA, kB), smoothstep(8.0, 34.0, vTg)));
      #endif`);
    };
    m.customProgramCacheKey = () => 'menaraldii'; m.needsUpdate = true;
  };
  S.update = () => { while (kabut < TINGGI.length && TINGGI[kabut].userData.tb) pasangKabut(TINGGI[kabut++]); };

  /* ========== Menara Asmaul Husna ========== */
  S.buat.ldiimenara = () => {
    siapkan(); const root = new THREE.Group(), Q = {}, B = [], L = []; // B = badan, L = bagian yang diterangi hijau malam hari
    const seg = (A, c, y0, y1, r0, r1, n) => A.push([okta(r0, r1, y1 - y0, n), c, 0, (y0 + y1) / 2, 0]);
    const muka = (A, c, y, w, h, r, tb = 0.16) => { for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4, d = r * cos(PI / 8); A.push([G.flat(w, h, tb), c, sin(a) * d, y + h / 2, cos(a) * d, 0, a]); } }; // satu benda di tiap sisi
    const sudut = (A, c, y0, y1, r, t) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; A.push([G.flat(t, y1 - y0, t), c, sin(a) * r, (y0 + y1) / 2, cos(a) * r, 0, a]); } };
    // ruas bawah: lima teras segi delapan yang menonjol, makin ke atas makin ramping
    const TERAS = [17.2, 25.6, 33.9, 42.1, 50], R = [3.95, 3.76, 3.57, 3.38, 3.2, 3.05]; let y = 9.6;
    seg(B, KREM, 9.6, 10.6, 4.25, 4.15);
    TERAS.forEach((t, i) => {
      const r = R[i], q = r + 0.95; seg(B, PUTIH, y, t, r + 0.04, r); seg(B, KREM, t - 0.75, t - 0.1, r, q - 0.12); seg(B, PUTIH, t - 0.1, t + 0.55, q, q); seg(B, '#c9c4b5', t + 0.55, t + 0.6, q - 0.1, q - 0.1);
      sudut(B, '#d9d6cc', t + 0.5, t + 1.2, q - 0.08, 0.09); muka(B, '#d9d6cc', t + 1.15, q * 0.765, 0.07, q - 0.05, 0.07); muka(B, '#d9d6cc', t + 0.85, q * 0.765, 0.05, q - 0.05, 0.05);
      muka(B, '#efe9da', t + 0.62, 1.42, 1.95, R[i + 1], 0.2); muka(B, COKLAT, t + 0.7, 1.14, 1.72, R[i + 1], 0.32); muka(B, '#4a231a', t + 0.8, 0.44, 1.5, R[i + 1], 0.38); y = t + 0.5;
    });
    seg(B, PUTIH, y, 55.6, R[5] + 0.03, R[5]); muka(B, '#3a3432', 10.9, 1.5, 1.7, R[0], 0.12);
    // balkon besar beratap
    seg(B, KREM, 55.2, 55.6, 3.2, 3.2); seg(B, PUTIH, 55.6, 57.9, 3.1, 4.3); seg(B, PUTIH, 57.9, 59.6, 4.34, 4.34); seg(B, KREM, 59.6, 59.8, 4.48, 4.48); muka(B, '#d3ccba', 58.3, 2.3, 0.8, 4.3, 0.14);
    seg(L, '#8d8478', 59.7, 63.4, 2.2, 2.2); muka(L, '#5b504a', 59.9, 1, 2.2, 2.2, 0.14); seg(L, PUTIH, 62.2, 63.3, 3.5, 3.5); sudut(B, PUTIH, 59.7, 63.4, 4.05, 0.3);
    seg(L, KREM, 63.2, 63.9, 4.3, 5.1); seg(B, KREM, 63.9, 64.35, 5.3, 5.36); seg(B, '#466458', 64.35, 65.5, 5.4, 2.9);
    sudut(B, '#d9d6cc', 64.35, 65.05, 5.15, 0.07); muka(B, '#d9d6cc', 65, 4.0, 0.05, 5.18, 0.05);
    // ruas atas yang polos, jendela kecil melengkung di dekat ujungnya
    seg(B, KREM, 65.2, 66.2, 2.75, 2.7); seg(B, PUTIH, 66.2, 67.1, 2.55, 2.5); seg(B, PUTIH, 67.1, 82.4, 2.36, 2.12); seg(B, KREM, 79.7, 79.9, 2.25, 2.25); seg(B, KREM, 82, 82.3, 2.26, 2.26);
    muka(B, GELAP, 80.5, 0.6, 0.75, 2.15); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; B.push([G.cyl(0.3, 0.3, 0.16, 10), GELAP, sin(a) * 1.99, 81.25, cos(a) * 1.99, PI / 2, 0, -a]); }
    // balkon kedua
    seg(B, PUTIH, 82.3, 84, 2.15, 3.2); seg(B, PUTIH, 84, 85.4, 3.24, 3.24); seg(B, KREM, 85.4, 85.55, 3.35, 3.35); muka(B, '#d3ccba', 84.35, 1.7, 0.65, 3.21, 0.14);
    seg(L, '#8d8478', 85.4, 87.8, 1.4, 1.4); muka(L, '#5b504a', 85.6, 0.7, 1.7, 1.4, 0.12); sudut(B, PUTIH, 85.4, 87.8, 2.98, 0.26);
    seg(L, KREM, 87.5, 88, 3.2, 3.5); seg(B, PUTIH, 88, 88.9, 3.55, 3.85); muka(B, '#c9c2b0', 88.25, 1.8, 0.4, 3.72, 0.16); seg(B, KREM, 88.9, 89.15, 4.05, 4.05);
    sudut(B, '#d9d6cc', 89.1, 89.75, 3.9, 0.06); muka(B, '#d9d6cc', 89.7, 3.0, 0.05, 3.93, 0.05);
    // mahkota: atap hijau, bonggol hijau, bola perunggu dalam sangkar, pucuk emas, bulan sabit
    seg(B, HIJAU, 89.15, 90.1, 4, 1.7); B.push([G.ball(1.75, 16), '#2c6a50', 0, 90.85, 0, 0, 0, 0, 1, 0.6, 1], [G.cyl(0.85, 1.15, 0.7, 14), '#25513f', 0, 91.8, 0], [G.ball(1.5, 18), '#5d4a3a', 0, 93.1, 0]);
    for (const [q, w] of [[0, 1.56], [0.75, 1.36], [-0.75, 1.36]]) B.push([G.ring(w, 0.035), '#c9b98f', 0, 93.1 + q, 0, PI / 2]);
    for (let i = 0; i < 4; i++) B.push([G.ring(1.56, 0.03), '#c9b98f', 0, 93.1, 0, 0, i * PI / 4]);
    const E = []; for (let i = 0; i < 11; i++) { const r = 0.74 - i * 0.056; E.push([G.cyl(r * 0.72, r, 0.3, 12), i % 2 ? '#c98f22' : EMAS, 0, 94.55 + i * 0.29, 0]); }
    E.push([G.cyl(0.03, 0.1, 0.7, 6), EMAS, 0, 98, 0], [new THREE.TorusGeometry(0.34, 0.075, 6, 16, PI * 1.55), EMAS, 0, 98.6, 0, 0, 0, PI * 0.725], [G.cyl(0.02, 0.02, 1.3, 4), '#9a9a94', 0.4, 98.7, 0]);
    const g = new THREE.Group(); g.position.set(...(([x, z]) => [x, 0, z])(F.ke(MX, MZ))); g.rotation.y = F.h;
    const badan = bahanTinggi('#6b5a41'), hijau = bahanTinggi('#55ff70'), emas = bahanTinggi('#a87a2c'); for (const [P, m] of [[B, badan], [L, hijau], [E, emas]]) g.add(new THREE.Mesh(merge(P), m));
    root.add(g);
    // alas dua lantai
    const w = 19, d = 24.8, cx = -12, cz = -72.4;
    kotak(Q, 'keramik', PUTIH, cx, 0, cz, w, 9.2, d); kotak(Q, 'polos', KREM, cx, 4.5, cz, w + 0.5, 0.5, d + 0.5); kotak(Q, 'keramik', PUTIH, cx, 8.6, cz, w + 0.6, 1.4, d + 0.6); kotak(Q, 'polos', '#b9b5a8', cx, 9.98, cz, w - 0.2, 0.06, d - 0.2); kotak(Q, 'polos', '#8f8b80', cx, 0, cz, w + 0.16, 0.6, d + 0.16);
    for (const z of [-60, -84.8]) for (const yy of [1.5, 6]) deret(Q, 'x', -21, -3, z, yy, 6, 1.2, 1.5);
    for (const yy of [1.5, 6]) { deret(Q, 'z', -84, -72, -2.5, yy, 4, 1.2, 1.5); deret(Q, 'z', -84, -60.6, -21.5, yy, 7, 1.2, 1.5); } deret(Q, 'z', -72, -60.6, -2.5, 6, 3, 1.2, 1.5);
    // pintu masuk di sisi timur
    kotak(Q, 'polos', KREM, -1.6, 3.2, -66, 2.4, 0.3, 5.4); for (const z of [-68.3, -63.7]) kotak(Q, 'polos', PUTIH, -0.7, 0, z, 0.36, 3.2, 0.36); kotak(Q, 'polos', COKLAT, -2.45, 0, -66, 0.2, 2.6, 2.6); for (const z of [-66.6, -65.4]) kotak(Q, 'polos', '#4a231a', -2.4, 0.15, z, 0.2, 2.25, 1); kotak(Q, 'polos', EMAS, -2.28, 1.1, -66, 0.06, 0.1, 0.5);
    const a = jadi(F, Q); papan(a, 5.2, 0.62, -0.36, 3.75, -66, (c, W, T) => { c.fillStyle = HURUF; c.fillRect(0, 0, W, T); tulis(c, 'MENARA ASMAUL HUSNA', W / 2, T * 0.54, T * 0.66, '#fff', '700', undefined, W * 0.94); }, { ry: PI / 2 });
    root.add(a); return root;
  };

  /* ========== kompleks pondok ========== */
  S.buat.ldii = () => {
    siapkan(); const root = new THREE.Group(), Q = {}, paving = '#a3a5a3';
    root.add(datar([[-9.6, -21.2], [13.2, -21.2], [13.2, 11.6], [10, 11.6], [10, 44], [18.8, 44], [18.8, 68], [12.4, 68], [12.4, 71], [0.4, 71], [0.4, 68], [-0.8, 68], [-0.8, 44], [2.6, 44], [2.6, 21.4], [-9.6, 21.4]].map(([a, b]) => F.ke(a, b)), 0.045, paving)); // halaman, lorong, mulut gapura
    root.add(datar(petak(F, 7.9, 13.2, -56, -21), 0.05, paving), datar(petak(F, -2.4, 17, -84, -56), 0.045, '#adaba2'), datar(petak(F, -36, 8, -25.6, -20.6), 0.07, '#d9d2c2')); // jalan samping, pelataran menara, serambi
    const garis = (x0, x1, z0, z1) => kotak(Q, 'polos', '#e2b93b', (x0 + x1) / 2, 0.05, (z0 + z1) / 2, x1 - x0, 0.035, z1 - z0);
    garis(9.3, 9.45, -19, 20); garis(-8.4, -8.25, -19, 20); garis(3, 3.15, 23, 60); garis(9.4, 9.55, 23, 60);

    // Masjid Baitul A'la: tiga lantai putih, pita datar, sudut bulat, serambi lengkung di selatan
    const mx = -14, mz = -38, mw = 44, md = 34;
    isi(Q, 'keramik', bulat(mw, md - 4.5, 4.2, 0.8), PUTIH, mx, 0, mz - 2.25); isi(Q, 'keramik', bulat(mw - 0.8, md - 0.8, 8.6, 1.2), KREM, mx, 4.2, mz);
    for (const [y, h] of [[4, 1.1], [8, 1.1], [11.9, 1.5]]) isi(Q, 'keramik', bulat(mw + 0.5, md + 0.5, h, 1.6), '#fbf9f1', mx, y, mz); isi(Q, 'polos', bulat(mw - 1, md - 1, 0.06, 1), '#b5b1a4', mx, 13.4, mz);
    for (const y of [5.6, 9.6]) { deret(Q, 'x', -9.4, -4.4, -21.4, y, 2, 1.3, 1.7); deret(Q, 'x', 4.4, 7.4, -21.4, y, 1, 1.3, 1.7); deret(Q, 'x', -35, -11, -21.4, y, 8, 1.3, 1.7); deret(Q, 'z', -53, -23, 7.6, y, 9, 1.3, 1.7); deret(Q, 'z', -53, -23, -35.6, y, 9, 1.3, 1.7); deret(Q, 'x', -34, 6, -54.6, y, 12, 1.3, 1.7); } deret(Q, 'z', -53, -27, 8, 1.4, 8, 1.3, 1.7);
    { const p = new THREE.Shape(); p.moveTo(-2.68, 0); p.lineTo(-2.68, 4.1); p.lineTo(2.68, 4.1); p.lineTo(2.68, 0); p.lineTo(2.3, 0); p.lineTo(2.3, 1.7); p.absarc(0, 1.7, 2.3, 0, PI, false); p.lineTo(-2.3, 0); p.closePath(); // satu lengkung serambi
      for (let i = 0; i < 8; i++) isi(Q, 'keramik', new THREE.ExtrudeGeometry(p, { depth: 0.6, bevelEnabled: false, curveSegments: 9 }), PUTIH, (TIANG_MASJID[i] + TIANG_MASJID[i + 1]) / 2, 0, -21.7); }
    kotak(Q, 'polos', '#c4baa3', mx, 0, -25.46, mw - 0.6, 4, 0.1); for (let i = 0; i < 8; i++) { const x = (TIANG_MASJID[i] + TIANG_MASJID[i + 1]) / 2; kotak(Q, 'polos', COKLAT, x, 0, -25.5, 2.2, 2.7, 0.2); for (const s of [-0.5, 0.5]) kotak(Q, i % 2 ? 'jendela' : 'polos', '#5b4438', x + s, 0.2, -25.42, 0.85, 2.3, 0.2); }
    isi(Q, 'polos', G.cyl(5.3, 5.3, 1.5, 24), PUTIH, mx + 10, 14.1, mz); isi(Q, 'polos', new THREE.SphereGeometry(5.1, 26, 9, 0, PI * 2, 0, PI / 2), '#a8985a', mx + 10, 14.8, mz, 0, 0, 0, 1, 0.72, 1); isi(Q, 'polos', G.cyl(0.06, 0.16, 1.3, 8), EMAS, mx + 10, 19, mz); isi(Q, 'polos', new THREE.TorusGeometry(0.3, 0.06, 6, 14, PI * 1.55), EMAS, mx + 10, 19.9, mz, 0, 0, PI * 0.725);

    // Wisma DMC di barat halaman: jendela kayu rapat, tepi atap cokelat, limas abu-abu
    kotak(Q, 'keramik', PUTIH, -20.75, 0, 1.5, 22.5, 14, 37); for (const y of [3.7, 7.1, 10.5]) kotak(Q, 'polos', '#fbf9f1', -20.75, y, 1.5, 23.3, 0.45, 37.8);
    kotak(Q, 'polos', '#a4502c', -20.75, 13.7, 1.5, 24.3, 0.8, 38.8); isi(Q, 'genteng', atap(24.3, 38.8, 3.6, 0.01), '#8b8e90', -20.75, 14.5, 1.5);
    for (const y of [1.1, 4.7, 8.1, 11.4]) { deret(Q, 'z', -16.4, 19.4, -9.5, y, 14, 1.75, 1.75); deret(Q, 'x', -31, -10.4, 20, y, y > 11 ? 3 : 6, y > 11 ? 0.9 : 1.6, y > 11 ? 0.9 : 1.7); deret(Q, 'z', -16, 19, -32, y, 9, 1.5, 1.6); deret(Q, 'x', -31, -10.4, -17, y, 6, 1.6, 1.7); }

    // gedung Wali Barokah di timur: pita putih melengkung, tiang bundar tinggi, teras dengan dua tangga merah
    const gx = 34, gz = -7, gw = 42, gd = 28, rr = [5, 1, 1, 5];
    kotak(Q, 'ubin', '#cfc8b8', 34.2, 0, gz, 41.6, LT, 27.6); kotak(Q, 'keramik', KREM, 37.5, LT, gz, 35, 13, 27);
    for (const [y, h] of [[5, 2], [9.2, 1.8], [13.2, 1.7]]) { isi(Q, 'keramik', bulat(gw, gd, h, rr), '#fbf9f1', gx, y, gz); isi(Q, 'polos', bulat(gw + 0.16, gd + 0.16, 0.16, rr), '#d9d3c4', gx, y, gz); } isi(Q, 'polos', bulat(gw - 1, gd - 1, 0.06, rr), '#b5b1a4', gx, 14.9, gz);
    kotak(Q, 'keramik', KREM, 26, 6.9, gz, 21, 6.4, 24); for (const y of [7.15, 11.15]) { deret(Q, 'z', -18.4, 4.4, 15.5, y, 9, 1.7, 1.9); for (const z of [-20.5, 6.5]) deret(Q, 'x', 21, 54, z, y, 14, 1.6, 1.9); deret(Q, 'z', -20, 6, 55, y, 10, 1.5, 1.8); } for (const z of [-20.5, 6.5]) deret(Q, 'x', 21, 54, z, 2, 14, 1.6, 1.8);
    for (const z of TIANG_WB) { isi(Q, 'keramik', G.cyl(0.42, 0.42, 13.4, 16), '#fbf9f1', 13.6, 6.7, z); isi(Q, 'polos', G.cyl(0.56, 0.6, 0.5, 16), '#c9c2b2', 13.6, 0.25, z); }
    for (const z of [-17, -7.1, 3]) { kotak(Q, 'polos', COKLAT, 19.96, LT, z, 0.2, 2.6, 2.4); for (const s of [-0.55, 0.55]) kotak(Q, 'jendela', '#6a5f55', 19.88, LT + 0.2, z + s, 0.2, 2.2, 0.95); }
    for (const z of [-12.1, -2.1]) deret(Q, 'z', z - 2.4, z + 2.4, 20, 2, 2, 1.6, 1.6);
    // pagar teras putih
    const pagar = (x0, x1, z0, z1, y = LT) => { const d = hypot(x1 - x0, z1 - z0), r = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(d / 0.36), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; kotak(Q, 'polos', '#fbf9f1', cx, y + 0.88, cz, d, 0.14, 0.24, r); kotak(Q, 'polos', '#fbf9f1', cx, y, cz, d, 0.12, 0.24, r); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; kotak(Q, 'polos', '#f1eee4', x0 + (x1 - x0) * t, y + 0.1, z0 + (z1 - z0) * t, 0.13, 0.8, 0.13); } };
    pagar(13.5, 13.5, -20.6, -14); pagar(13.5, 13.5, -10.2, -4); pagar(13.5, 13.5, -0.2, 6.6); pagar(13.5, 20, -20.7, -20.7); pagar(13.5, 20, 6.7, 6.7);
    for (const z of TANGGA) { for (let i = 0; i < UNDAK; i++) kotak(Q, 'ubin', i % 2 ? '#a8432f' : '#b54c36', (11.2 + i * 0.36 + 13.3) / 2, 0, z, 2.1 - i * 0.36, LT / UNDAK * (i + 1), 3.6); for (const s of [-1.98, 1.98]) kotak(Q, 'polos', PUTIH, 12.3, 0, z + s, 2.2, 1.15, 0.3); }
    // bak tanaman batu alam di antara tangga
    for (const [a, b] of [[-19.8, -14.6], [-9.5, -4.7], [0.5, 6]]) { kotak(Q, 'batu', '#c9bfa8', 12.4, 0, (a + b) / 2, 1, 0.6, b - a); for (let z = a + 0.5; z < b - 0.2; z += 0.75) semak(Q, 12.4, 0.5, z, 0.36, z * 4 % 2 > 1 ? '#7da33a' : '#5d8a35'); if (a !== -9.5) palem(Q, 12.4, (a + b) / 2, 4.6); } // yang tengah tanpa palem supaya papan nama terbaca

    // halaman: kios bundar beratap segi delapan, pohon peneduh dengan bangku, tiang bendera
    isi(Q, 'keramik', okta(2.5, 2.5, 1, 8), PUTIH, -4, 0.5, 2.2); isi(Q, 'polos', okta(2.2, 2.2, 1.8, 8), '#8fa0a0', -4, 1.8, 2.2); isi(Q, 'polos', okta(2.55, 2.55, 0.3, 8), PUTIH, -4, 2.7, 2.2); for (let i = 0; i < 8; i++) { const a = i * PI / 4; kotak(Q, 'polos', PUTIH, -4 + sin(a) * 2.35, 1, 2.2 + cos(a) * 2.35, 0.18, 1.7, 0.18, a); } isi(Q, 'genteng', okta(3.3, 0.1, 1.6, 8), '#8a5136', -4, 3.65, 2.2); isi(Q, 'polos', G.ball(0.2, 8), PUTIH, -4, 4.5, 2.2);
    isi(Q, 'ubin', G.cyl(1.9, 1.9, 0.5, 20), '#d8d2c4', -5.2, 0.25, -12.6); isi(Q, 'polos', G.cyl(1.35, 1.35, 0.08, 18), '#6b8f42', -5.2, 0.52, -12.6);
    kotak(Q, 'ubin', '#d8d2c4', 7.8, 0, -7.2, 1.2, 0.5, 1.2); isi(Q, 'polos', G.cyl(0.05, 0.08, 10, 8), '#e4e6e6', 7.8, 5.2, -7.2); for (const [y, c] of [[9.3, '#d4212b'], [8.7, '#ffffff']]) kotak(Q, 'polos', c, 7.8, y, -6.25, 0.04, 0.6, 1.8);
    // pelataran menara: bak bunga dan bangku
    for (const z of [-80, -73, -60]) { kotak(Q, 'ubin', '#c9c2b2', 15.4, 0, z, 1.4, 0.5, 4); for (let i = 0; i < 4; i++) semak(Q, 15.4, 0.42, z - 1.4 + i * 0.95, 0.42, i % 2 ? '#7da33a' : '#5d8a35'); bunga(Q, 14.8, 15.1, z - 1.8, z + 1.8, 0.8, 12, '#fbfaf2'); }

    // gapura di Jalan HOS Cokroaminoto: kanopi baja, papan hijau, dua pos putih berkisi, tembok
    const rangka = '#6f7577', yk = 5;
    for (const x of [0, 13]) for (const z of [56.4]) kotak(Q, 'polos', rangka, x, 0, z, 0.24, yk, 0.24); for (const [x, z] of POS) kotak(Q, 'polos', rangka, x, 2.9, z - 1, 0.24, yk - 2.9, 0.24);
    for (let i = 0; i < 5; i++) kotak(Q, 'polos', rangka, 6.5, yk - 0.05, 55.6 + i * 2.9, 16, 0.22, 0.14); for (const x of [0, 4.3, 8.7, 13]) kotak(Q, 'polos', rangka, x, yk + 0.14, 61.4, 0.14, 0.16, 12.4);
    kotak(Q, 'polos', '#a9adad', 6.5, yk + 0.32, 61.4, 16.6, 0.1, 13); for (let i = 0; i < 14; i++) kotak(Q, 'polos', '#c3c7c7', -1.4 + i * 1.21, yk + 0.4, 61.4, 0.16, 0.07, 13); kotak(Q, 'polos', '#4b4f51', 6.5, yk + 0.05, 67.95, 16.7, 0.42, 0.1);
    for (const z of [58.4, 63.4]) for (const x of [3.5, 9.5]) kotak(Q, 'jendela', '#ffffff', x, yk - 0.16, z, 1.3, 0.1, 0.3);
    for (const [x, z] of POS) { const s = x < 6 ? 1 : -1; kotak(Q, 'keramik', '#fbf9f1', x, 0, z, 1.9, 2.5, 3.2); kotak(Q, 'polos', '#3d4244', x, 2.5, z, 2, 0.5, 3.3); for (let i = 0; i < 5; i++) for (const r of [0.8, -0.8]) kotak(Q, 'polos', '#d9d3c2', x - 0.56 + i * 0.28, 1.15, z + 1.62, 0.07, 0.85, 0.07, 0, 0, r * 0.8); kotak(Q, 'polos', '#c08a4a', x + s * 0.96, 1.1, z, 0.08, 0.85, 1.2); kotak(Q, 'polos', GELAP, x + s * 0.99, 1.18, z, 0.08, 0.69, 1.04); }
    kotak(Q, 'ubin', '#7f8786', 14, 0, 66, 2.4, 2.1, 0.5); kotak(Q, 'polos', PUTIH, 17, 0, 66, 3.6, 0.9, 0.4); for (let i = 0; i < 11; i++) kotak(Q, 'polos', PUTIH, 15.4 + i * 0.33, 0.9, 66, 0.1, 0.75, 0.1); kotak(Q, 'polos', PUTIH, 17, 1.62, 66, 3.6, 0.12, 0.24);
    kotak(Q, 'polos', PUTIH, -2.2, 0, 66, 4.8, 1.2, 0.4); kotak(Q, 'polos', KREM, -2.2, 1.2, 66, 5, 0.12, 0.55);
    for (let i = 0; i < 7; i++) kotak(Q, 'polos', '#8c9294', 13.15 + i * 0.11, 0.1, 63.4 - i * 0.02, 0.05, 1.9, 1.5); // pintu dorong, terbuka terlipat
    for (let i = 0; i < 6; i++) semak(Q, -4 + i * 0.7, 0, 64.8, 0.45, i % 2 ? '#7da33a' : '#5d8a35'); for (const x of [15.5, 16.6, 17.7]) semak(Q, x, 0, 64.6, 0.5, '#6f9a35');

    const g = jadi(F, Q); root.add(g);
    const nyala = (m) => { const q = m.material; q.emissive.set('#ffffff'); q.emissiveMap = q.map; q.emissiveIntensity = 0; MALAM.push(q); };
    papan(g, 7.4, 1.95, 12.96, 6, -7.1, (c, W, T) => { c.fillStyle = '#fbf9f1'; c.fillRect(0, 0, W, T); tulis(c, 'PONDOK PESANTREN', W / 2, T * 0.17, T * 0.2, HURUF, '700', '"Trebuchet MS", sans-serif'); tulis(c, 'WALI BAROKAH', W / 2, T * 0.5, T * 0.42, HURUF, '700', 'Georgia, serif', W * 0.94); tulis(c, 'KOTA KEDIRI', W / 2, T * 0.85, T * 0.2, HURUF, '700', '"Trebuchet MS", sans-serif'); }, { ry: -PI / 2 });
    papan(g, 6.4, 1.7, 0.2, 10.55, -20.62, (c, W, T) => { c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, W, T); c.strokeStyle = '#b8923a'; c.lineWidth = T * 0.05; c.strokeRect(T * 0.06, T * 0.06, W - T * 0.12, T * 0.88); c.direction = 'rtl'; tulis(c, 'مسجد بيت الأعلى', W / 2, T * 0.52, T * 0.56, '#1d5a41', '700', '"Traditional Arabic", "Noto Naskh Arabic", "Times New Roman", serif', W * 0.86); }); // nama masjid; tulisan asli pada plakatnya belum terbaca
    for (const [x, z, ry, w] of [[-9.02, 1.5, PI / 2, 5], [-20.75, 20.48, 0, 5]]) papan(g, w, 0.9, x, ry ? 7.35 : 10.75, z, (c, W, T) => { c.fillStyle = '#fbf9f1'; c.fillRect(0, 0, W, T); tulis(c, 'WISMA DMC', W / 2, T * 0.54, T * 0.74, '#2b2f33', '800', '"Trebuchet MS", sans-serif', W * 0.94); }, { ry });
    nyala(papan(g, 7.2, 0.85, 6.5, 4.25, 66.2, (c, W, T) => { c.fillStyle = '#17442f'; c.fillRect(0, 0, W, T); tulis(c, 'PONPES WALI BAROKAH', W / 2, T * 0.55, T * 0.62, '#7dff8f', '800', '"Trebuchet MS", sans-serif', W * 0.95); })); 
    const [tx, tz] = F.ke(-5.2, -12.6); root.add(pohon([[tx, tz, 1.9, 1.35]]), pohon([[14, -88], [22, -80], [24, -68], [22, -58]].map(([a, b], i) => [...F.ke(a, b), 1.5 + i % 2 * 0.3, 1.2]), 2));
    return root;
  };
  return S;
}
