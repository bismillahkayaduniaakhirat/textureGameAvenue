/* =========================================================
   Dolan Kediri - kendaraan: bentuk, rasa mengemudi, tempat parkir,
   bandara Gudang Garam (helikopter) dan kereta kuda rahasia di hutan Selomangleng.
   Semua kendaraan menghadap +z.
   ========================================================= */
import * as THREE from 'three';
import { MUKA } from './sungai.js?v=1.13.0';
import { bukit } from './bukit.js?v=1.13.0';
import { G, merge, propMat } from './bentuk.js?v=1.13.0';
import { scooterGeo, bebekGeo, sportGeo, vespaGeo, becakGeo, standar, stang, kilau, DUDUK } from './motor.js?v=1.13.0';
import { mobil3d, hatchGeo, keluargaGeo, sedanGeo, jipGeo, balapGeo, angkotGeo, pikapGeo, trukGeo } from './mobil.js?v=1.13.0';
import { busKotaGeo, busWisataGeo, pemadamGeo } from './bus.js?v=1.13.0';
import { onthel, bebekBaruGeo, duatakGeo, lakiGeo, roda3Geo } from './motor2.js?v=1.13.0';
import { andong, keretaKelinci, mobilKayuh } from './wisata.js?v=1.13.0';
import { heli } from './heli.js?v=1.13.0';
import { rakitBentuk } from './rakit.js?v=1.13.0';
import { PAV } from './jalan.js?v=1.13.0';
import { pipa, loft } from './lengkung.js?v=1.13.0';
const { PI, sin, cos, abs, min, max } = Math;
const padat = propMat(); padat.userData.solid = true; // tidak pernah dipotong oleh lubang pandang kamera
const mesh = (parts) => new THREE.Mesh(merge(parts), padat);

/* ---------- bentuk ---------- */
function jetskiGeo(col) { // jet ski: y = 0 adalah permukaan air. Panjang 3,4 m, lebar 1,2 m seperti aslinya
  const hitam = '#1d1f24', karet = '#2a2c32', putih = '#f1efe8', abu = '#5d636b', krom = '#c9ced2', p = [], kulit = (S, sq, c) => p.push([loft(S.map((q) => [q[0], q[1], q[2], q[3], sq, q[4] || 0]), { seg: 20 }), c]);
  // lambung V putih, karet benturan keliling, lalu geladak
  p.push([loft([[-1.62, 0.12, 0.5, 0.2, 5], [-0.7, 0.11, 0.55, 0.23, 4], [0.3, 0.13, 0.53, 0.25, 3], [1.0, 0.22, 0.4, 0.22, 2.4], [1.5, 0.35, 0.2, 0.14, 2.1], [1.78, 0.45, 0.03, 0.03, 2]], { seg: 24 }), putih]);
  p.push([loft([[-1.66, 0.31, 0.53, 0.035, 6], [-0.7, 0.31, 0.6, 0.035, 5], [0.3, 0.33, 0.58, 0.035, 4], [1.0, 0.4, 0.45, 0.035, 2.8], [1.5, 0.48, 0.24, 0.035, 2.2], [1.84, 0.53, 0.03, 0.03, 2]], { seg: 24 }), hitam]);
  p.push([loft([[-1.6, 0.37, 0.48, 0.06, 6], [-1.1, 0.42, 0.53, 0.1, 5], [0.2, 0.43, 0.52, 0.11, 4], [0.7, 0.46, 0.47, 0.12, 3]], { seg: 24 }), karet]); // lantai kaki dan panggung renang beralas karet
  // bibir samping dan kap depan berwarna
  for (const s of [-1, 1]) {
    kulit([[-1.4, 0.44, 0.03, 0.05, s * 0.49], [-0.9, 0.48, 0.06, 0.12, s * 0.51], [-0.1, 0.5, 0.065, 0.14, s * 0.505], [0.5, 0.55, 0.07, 0.16, s * 0.43], [1.0, 0.56, 0.05, 0.1, s * 0.32], [1.3, 0.55, 0.02, 0.04, s * 0.24]], 2.8, col);
    kulit([[0.18, 0.74, 0.012, 0.05, s * 0.2], [0.5, 0.75, 0.02, 0.09, s * 0.31], [0.95, 0.68, 0.02, 0.07, s * 0.29], [1.3, 0.61, 0.01, 0.025, s * 0.2]], 2.6, putih); // lis samping kap
    kulit([[0.42, 0.63, 0.015, 0.02, s * 0.35], [0.62, 0.63, 0.02, 0.05, s * 0.36], [0.86, 0.61, 0.012, 0.02, s * 0.335]], 3, hitam); // lubang udara
    kulit([[-1.45, 0.08, 0.025, 0.05, s * 0.555], [-1.1, 0.09, 0.045, 0.06, s * 0.575], [-0.6, 0.1, 0.02, 0.04, s * 0.56]], 3, hitam); // sirip penstabil
    p.push([pipa([[s * 0.2, 0.9, 0.6], [s * 0.29, 0.98, 0.6], [s * 0.36, 1.0, 0.58]], 0.02, 6), hitam], [G.ball(0.09, 16), col, s * 0.4, 1.02, 0.6, 0, s * -0.12, 0, 1, 0.66, 0.6], [G.box(0.13, 0.08, 0.012, 0.005), '#8ea1ad', s * 0.4, 1.02, 0.55, 0, s * -0.12]);
    p.push([pipa([[s * 0.21, 0.66, -0.9], [s * 0.215, 0.66, -0.4], [s * 0.18, 0.67, 0.05]], 0.012, 8, 6), putih]); // jahitan jok
  }
  kulit([[0.1, 0.66, 0.13, 0.14], [0.4, 0.72, 0.29, 0.22], [0.75, 0.69, 0.32, 0.2], [1.15, 0.62, 0.24, 0.13], [1.5, 0.56, 0.12, 0.07], [1.76, 0.54, 0.02, 0.02]], 2.4, col);
  kulit([[0.62, 0.86, 0.1, 0.04], [0.85, 0.83, 0.13, 0.055], [1.15, 0.72, 0.09, 0.045], [1.4, 0.62, 0.02, 0.02]], 2.6, hitam); // panel tengah kap
  // jok dua tingkat di atas alasnya
  kulit([[-1.28, 0.58, 0.16, 0.08], [-1.0, 0.6, 0.21, 0.13], [-0.4, 0.58, 0.2, 0.14], [0.1, 0.6, 0.16, 0.14], [0.3, 0.64, 0.17, 0.12]], 3, col);
  kulit([[-1.2, 0.77, 0.1, 0.035], [-1.02, 0.765, 0.19, 0.06], [-0.72, 0.75, 0.205, 0.07], [-0.55, 0.735, 0.2, 0.07], [-0.3, 0.705, 0.185, 0.07], [0.0, 0.715, 0.15, 0.07], [0.2, 0.76, 0.1, 0.06]], 2.8, karet);
  p.push([pipa([[-0.15, 0.68, -1.12], [-0.17, 0.79, -1.27], [-0.1, 0.85, -1.36], [0.1, 0.85, -1.36], [0.17, 0.79, -1.27], [0.15, 0.68, -1.12]], 0.02, 20), abu]);
  // tiang kemudi, layar, kaca depan
  p.push([loft([[0.22, 0.88, 0.07, 0.07, 3], [0.36, 0.93, 0.1, 0.075, 3], [0.52, 0.93, 0.12, 0.06, 3], [0.66, 0.9, 0.08, 0.03, 3]]), hitam], [G.box(0.15, 0.09, 0.02, 0.008), '#2f6f86', 0, 1.0, 0.44, -0.85]);
  p.push([loft([[0.5, 1.03, 0.16, 0.014, 2.4], [0.6, 0.99, 0.19, 0.016, 2.4], [0.72, 0.92, 0.19, 0.016, 2.4], [0.84, 0.86, 0.13, 0.012, 2.4]]), '#5b7f92']);
  // buritan: corong jet, pengait tarik, cincin tambat di haluan
  p.push([G.cyl(0.13, 0.17, 0.2, 20), abu, 0, 0.1, -1.68, PI / 2], [G.cyl(0.1, 0.12, 0.14, 20), hitam, 0, 0.1, -1.8, PI / 2], [G.ring(0.035, 0.01), krom, 0, 0.27, -1.7], [G.ring(0.03, 0.009), krom, 0, 0.42, 1.8, 0, PI / 2]);
  stang(p, DUDUK.jetski.supir.pos.stang, [0.98, 0.34], { spion: 0, warna: hitam });
  return kilau(p, col);
}

/* ---------- jenis kendaraan yang bisa dinaiki ----------
   tutup: pengemudi tidak kelihatan. Urutan daftar = kode multiplayer. */
export const JENIS = {
  motor: { nama: 'motor', ikon: 'M', acc: 15, brake: 26, max: 24, rev: -6, turn: 2.1, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(scooterGeo(c)), c) },
  mobil: { nama: 'mobil', ikon: 'E', tutup: true, acc: 19, brake: 30, max: 34, rev: -8, turn: 1.8, r: 1.25, drag: 0.5, buat: (c) => mobil3d(hatchGeo(c)) },
  sport: { nama: 'motor sport', ikon: 'M', acc: 24, brake: 30, max: 33, rev: -5, turn: 2.0, r: 0.9, drag: 0.6, buat: (c) => standar(mobil3d(sportGeo(c)), c) },
  vespa: { nama: 'vespa', ikon: 'M', acc: 11, brake: 20, max: 19, rev: -5, turn: 2.3, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(vespaGeo(c)), c) },
  jip: { nama: 'jip', ikon: 'E', tutup: true, acc: 16, brake: 28, max: 28, rev: -8, turn: 1.8, r: 1.35, drag: 0.5, buat: (c) => mobil3d(jipGeo(c)) },
  balap: { nama: 'mobil balap', ikon: 'E', tutup: true, acc: 26, brake: 38, max: 40, rev: -8, turn: 1.7, r: 1.35, drag: 0.5, buat: (c) => mobil3d(balapGeo(c)) },
  pikap: { nama: 'pikap', ikon: 'E', tutup: true, acc: 14, brake: 26, max: 26, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => mobil3d(pikapGeo(c)) },
  angkot: { nama: 'angkot', ikon: 'E', tutup: true, acc: 13, brake: 24, max: 24, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => mobil3d(angkotGeo(c)) },
  becak: { nama: 'becak motor', ikon: 'B', acc: 9, brake: 18, max: 15, rev: -4, turn: 1.7, r: 1.1, drag: 0.8, buat: (c) => mobil3d(becakGeo(c)) },
  kuda: { nama: 'kereta kuda', ikon: 'K', rahasia: true, acc: 9, brake: 16, max: 17, rev: -3, turn: 1.4, r: 1.4, drag: 0.8, buat: (c) => andong(c) },
  heli: { nama: 'helikopter', ikon: 'H', tutup: true, terbang: true, acc: 12, brake: 14, max: 30, rev: -10, turn: 1.5, r: 1.9, drag: 0.5, langit: 45, buat: (c) => heli(c) },
  jetski: { nama: 'jet ski', ikon: 'J', air: true, acc: 15, brake: 14, max: 27, rev: -5, turn: 1.75, r: 1.1, drag: 0.5, buat: (c) => mobil3d(jetskiGeo(c)) },
  sedan: { nama: 'sedan', ikon: 'E', tutup: true, acc: 18, brake: 30, max: 33, rev: -8, turn: 1.75, r: 1.35, drag: 0.5, buat: (c) => mobil3d(sedanGeo(c)) },
  keluarga: { nama: 'mobil keluarga', ikon: 'E', tutup: true, acc: 16, brake: 28, max: 30, rev: -8, turn: 1.7, r: 1.4, drag: 0.5, buat: (c) => mobil3d(keluargaGeo(c)) },
  bebek: { nama: 'motor bebek', ikon: 'M', acc: 13, brake: 22, max: 21, rev: -5, turn: 2.2, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(bebekGeo(c)), c) },
  truk: { nama: 'truk', ikon: 'E', tutup: true, acc: 9, brake: 20, max: 21, rev: -5, turn: 1.3, r: 1.6, drag: 0.5, buat: (c) => mobil3d(trukGeo(c)) },
  bus: { nama: 'bus kota', ikon: 'E', tutup: true, acc: 8, brake: 20, max: 20, rev: -5, turn: 1.0, r: 2.2, drag: 0.5, buat: (c) => mobil3d(busKotaGeo(c)) },
  wisata: { nama: 'bus pariwisata', ikon: 'E', tutup: true, acc: 9, brake: 20, max: 24, rev: -5, turn: 0.95, r: 2.4, drag: 0.5, buat: (c) => mobil3d(busWisataGeo(c)) },
  pemadam: { nama: 'mobil pemadam', ikon: 'E', tutup: true, acc: 12, brake: 24, max: 27, rev: -6, turn: 1.15, r: 2.0, drag: 0.5, buat: (c) => mobil3d(pemadamGeo(c)) },
  onthel: { nama: 'sepeda onthel', ikon: 'S', acc: 5, brake: 12, max: 9, rev: -2, turn: 2.2, r: 0.9, drag: 0.6, buat: (c) => standar(onthel(c), c, 0.05, 0.31, -0.4) },
  bebekbaru: { nama: 'bebek baru', ikon: 'M', acc: 15, brake: 24, max: 24, rev: -5, turn: 2.2, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(bebekBaruGeo(c)), c) },
  duatak: { nama: 'motor dua tak', ikon: 'M', acc: 18, brake: 22, max: 25, rev: -5, turn: 2.0, r: 0.9, drag: 0.65, buat: (c) => standar(mobil3d(duatakGeo(c)), c) },
  laki: { nama: 'motor laki', ikon: 'M', acc: 17, brake: 24, max: 26, rev: -5, turn: 2.0, r: 0.9, drag: 0.65, buat: (c) => standar(mobil3d(lakiGeo(c)), c) },
  roda3: { nama: 'motor bak roda tiga', ikon: 'B', acc: 8, brake: 18, max: 15, rev: -4, turn: 1.6, r: 1.2, drag: 0.8, buat: (c) => mobil3d(roda3Geo(c)) },
  kelinci: { nama: 'kereta kelinci', ikon: 'K', acc: 6, brake: 14, max: 11, rev: -2, turn: 1.1, r: 1.4, drag: 0.8, buat: (c) => keretaKelinci(c) },
  kayuh: { nama: 'mobil kayuh lampu', ikon: 'S', acc: 4, brake: 12, max: 6.5, rev: -2, turn: 1.8, r: 1.2, drag: 0.7, buat: (c) => mobilKayuh(c) },
  // motor langka: hanya untuk pemiliknya, dipanggil dari Garasi (dolan_motor di supabase/dolan.sql)
  jago: { nama: 'Jago 150', ikon: 'M', langka: true, warna: '#e0a21b', acc: 19.5, brake: 25, max: 27, rev: -5, turn: 2.05, r: 0.9, drag: 0.65, buat: (c) => standar(mobil3d(duatakGeo(c)), c) },
  pakdhe: { nama: 'Vespa Pakdhe', ikon: 'M', langka: true, warna: '#8fc0ab', acc: 11, brake: 20, max: 19, rev: -5, turn: 2.4, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(vespaGeo(c)), c) },
  kumpeni: { nama: 'Onthel Kumpeni', ikon: 'S', langka: true, warna: '#1f3d2c', acc: 4.5, brake: 12, max: 8, rev: -2, turn: 2.2, r: 0.9, drag: 0.6, buat: (c) => standar(onthel(c), c, 0.05, 0.31, -0.4) },
  // kendaraan rakitan: bagiannya dipilih dan dibeli di Garasi (rakit.js). isi = { slot: pilihan }
  rakitan: { nama: 'Motor Rakitan', ikon: 'M', langka: true, warna: '#c8322b', acc: 15, brake: 24, max: 24, rev: -5, turn: 2.2, r: 0.9, drag: 0.7, buat: (c, isi) => { const b = rakitBentuk('rakitan', isi); return standar(mobil3d(bebekBaruGeo(b.cat, b)), b.cat); } },
  sepedaku: { nama: 'Sepeda Rakitan', ikon: 'S', langka: true, warna: '#2f7d4f', acc: 5, brake: 12, max: 9, rev: -2, turn: 2.2, r: 0.9, drag: 0.6, buat: (c, isi) => { const b = rakitBentuk('sepedaku', isi); return standar(onthel(b.cat, b), b.cat, 0.05, 0.31, -0.4); } },
};
// tempat duduk penunggang terbuka (motor.js): duduk = [tinggi, maju] titik orangnya, naik = letak tangan dan kaki untuk gerak.js
for (const [k, q] of Object.entries(DUDUK)) { JENIS[k].naik = q; for (const [n, o] of [['duduk', q.supir], ['bonceng', q.bonceng]]) JENIS[k][n] = o.geser = [o.pos.pinggul[0] - 0.95, o.pos.pinggul[1]]; }
export const KODE = Object.keys(JENIS); // multiplayer: b = urutan + 1
// kendaraan warga (lalu lintas): bentuk tambahan di luar mobil kota, angkot dan pikap
export const buatLalin = (k, warna) => JENIS[k].buat(warna);

/* ---------- bandara ---------- */
// Heliport Surya Air milik Gudang Garam berada di Jl. Mayor Bismo (barat laut kota). Bangunannya di sini karangan game.
export const BANDARA = { x0: -750, x1: -640, z0: -3200, z1: -3118 };
// tinggi lantai bandara (dipakai main.js untuk menapakkan roda dan kaki), sama dengan lembaran di bangunBandara
const PAD = [[-712, -3158], [-692, -3158]];
export function landasan(x, z) {
  const B = BANDARA; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return 0; const di = (cx, cz, a, b) => Math.abs(x - cx) < a / 2 && Math.abs(z - cz) < b / 2;
  return PAD.some(([a, b]) => di(a, b, 14, 14)) ? 0.09 : di((B.x0 + B.x1) / 2, B.z0 + 12, B.x1 - B.x0 - 4, 15) ? 0.08 : di(-701, -3155, 84, 30) || di(-746, -3159, 12, 9) ? 0.072 : 0.05;
}
// Dermaga jet ski di tepi Kali Brantas: [x, z, arah ke air]. Tempatnya karangan game, dipilih yang tepinya lapang dan dekat jalan.
export const DERMAGA = [[-251, 148, -0.92], [-74.5, 884, -1.57], [-658, -524, 1.7], [-669, -1354, -1.31]];
export const GUA = { x: -4510, z: -466 }; // hutan Selomangleng: tempat kereta kuda

// Lantai dermaga dalam koordinatnya sendiri (a ke samping, b ke arah air): papan di tepi, tangga, lalu ponton apung
const diDermaga = (x, z, f) => { for (const [x0, z0, h] of DERMAGA) { const dx = x - x0, dz = z - z0; if (abs(dx) + abs(dz) > 14) continue; const s = sin(h), c = cos(h); return f(dx * c - dz * s, dx * s + dz * c, (a, b) => [x0 + c * a + s * b, z0 - s * a + c * b]); } return null; };
export const lantaiDermaga = (x, z) => diDermaga(x, z, (a, b) => (b < 1.2 ? (b > -4 && abs(a) < 5.05 ? 0.09 : null) : b < 4.85 ? (abs(a) < 0.9 ? max(MUKA + 0.41, 0.07 - (b - 1.35) * 0.944) : null) : b < 6.8 && abs(a) < 5.1 ? MUKA + 0.41 : null));
export const diPonton = (x, z, r = 0) => diDermaga(x, z, (a, b) => b > 4.85 - r && b < 6.75 + r && abs(a) < 5.06 + r) || false;
export const pontonDekat = (x, z) => diDermaga(x, z, (a, b, dunia) => (b > 4 && b < 11 && abs(a) < 7 ? dunia(max(-4.5, min(4.5, a)), 6.2) : null)); // tempat turun dari jet ski
// pejalan di atas sungai hanya boleh berada di lantai itu; true = peta petak (yang menganggapnya air) tidak perlu ditanya
export const pijakDermaga = (p) => diDermaga(p.x, p.z, (a, b, dunia) => {
  if (b < -0.6 || b > 7.6 || abs(a) > (b < 1.3 ? 4.95 : 5.6)) return false;
  const tangga = abs(a) < 0.62;
  if (b < 1.3) { a = max(-4.8, min(4.8, a)); if (!tangga) b = min(b, 1); }
  else if (b < 4.6) a = max(-0.6, min(0.6, a));
  else { a = max(-4.7, min(4.7, a)); b = min(6.45, tangga ? b : max(5.15, b)); }
  [p.x, p.z] = dunia(a, b); return true;
}) || false;
export function createWahana(d) {
  const { scene, P, bikes, addBike, edgesNear, agentPos, freeAt, onRoad, canvasTex, lam, addSolid, save, persist, big, toast, sfx } = d;
  const W = { bandara: null, kuda: null }, rnd = Math.random, pick = (a) => a[(rnd() * a.length) | 0];

  /* ---------- parkir keliling: selalu ada kendaraan kosong di dekat pemain ---------- */
  const POLA = ['motor', 'bebek', 'mobil', 'sport', 'vespa', 'jip', 'keluarga', 'becak', 'balap', 'sedan', 'pikap', 'angkot', 'truk', 'onthel', 'bus', 'bebekbaru', 'kayuh', 'roda3', 'laki', 'kelinci', 'duatak', 'pemadam', 'onthel', 'wisata'];
  const CAT = { pemadam: '#c4161c', bus: '#2b6fb3', wisata: '#e9eaea', kelinci: '#2f9a4a', kayuh: '#5a2a86', roda3: '#a92a22', onthel: '#1b1c20' }, WARNA = ['#a92a22', '#e9e8e4', '#27508c', '#26282c', '#9da2a7', '#3f7f5f', '#d4a017', '#5a1a20'];
  const kolam = POLA.map((k, i) => { const b = addBike(0, 0, 0, CAT[k] || WARNA[(i * 3) % WARNA.length], k); b.group.visible = false; b.kosong = true; return b; });
  const letak = (b) => {
    const es = edgesNear(6, 25, 170); if (!es.length) return;
    for (let t = 0; t < 10; t++) {
      const e = pick(es), ag = { e, from: rnd() < 0.5 ? e.a : e.b, s: e.L * (0.2 + rnd() * 0.6) }, { hw, mid } = b.u, dep = mid + b.u.hl, blk = min(mid - b.u.hl, b.u.ekor), [x, z, h] = agentPos(ag, e.w / 2 + PAV(e.c) + hw + 0.25), sn = Math.sin(h), cs = Math.cos(h);
      // the whole vehicle must stand beside the asphalt: also clear of side streets, junctions and bridges
      let sah = !d.bridgeHalfWidth(x, z); for (const f of [0, 0.25, 0.5, 0.75, 1]) for (const s of [-1, 1]) if (sah) { const m = blk + (dep - blk) * f, u = x + sn * m + cs * hw * s, v = z + cs * m - sn * hw * s; if (!freeAt(u, v, 0.25) || onRoad(u, v, 0, true) || d.diRel(u, v, 0.8)) sah = false; }
      if (!sah || !freeAt(x, z, hw) || Math.hypot(x - P.pos.x, z - P.pos.z) < 18) continue;
      if (bikes.some((o) => o !== b && !o.kosong && Math.hypot(o.pos.x - x, o.pos.z - z) < max(7, max(dep, -blk) + max(o.u.mid + o.u.hl, -o.u.ekor, o.u.hl - o.u.mid) + 1))) continue;
      b.pos.set(x, 0, z); b.jalanN = -1; b.heading = h; b.speed = 0; b.group.visible = true; b.kosong = false; return;
    }
  };
  let giliran = 0, jeda = 0;
  const parkir = (dt) => {
    if ((jeda -= dt) > 0) return; jeda = 0.35;
    const b = kolam[giliran = (giliran + 1) % kolam.length];
    if (b === d.naik()) return;
    if (b.kosong || Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) > 260) letak(b);
  };

  /* ---------- bandara Gudang Garam ---------- */
  function bangunBandara() {
    const B = BANDARA, g = new THREE.Group(), p = [], red = '#c8202c', white = '#fbf6ea', cx = (B.x0 + B.x1) / 2, w = B.x1 - B.x0, zr = B.z0 + 12; scene.add(g);
    const lantai = (x, z, a, b, y, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    lantai(cx, (B.z0 + B.z1) / 2, w, B.z1 - B.z0, 0.05, lam({ color: '#a9cf76' }));
    const aspal = lam({ color: '#6f6a66' }), abu = lam({ color: '#b8b2a6' });
    lantai(cx, zr, w - 4, 15, 0.08, aspal); lantai(-701, -3155, 84, 30, 0.07, abu); lantai(-746, -3159, 12, 9, 0.075, abu);
    p.push(...Array.from({ length: 12 }, (_, i) => [G.flat(4.6, 0.03, 0.5), white, B.x0 + 9 + i * 8.4, 0.1, zr]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.push([G.flat(5, 0.03, 0.9), white, cx + s * (w / 2 - 7), 0.1, zr - 4.2 + i * 2.8]);
    const H = lam({ map: canvasTex(256, 256, (c) => { c.fillStyle = '#6f6a66'; c.fillRect(0, 0, 256, 256); c.lineWidth = 12; c.strokeStyle = '#fff8ea'; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = '#ffd24a'; for (const x of [78, 150]) c.fillRect(x, 66, 28, 124); c.fillRect(90, 114, 76, 28); }) });
    W.pad = PAD; for (const [x, z] of W.pad) lantai(x, z, 14, 14, 0.09, H);
    // hanggar: dinding, atap lengkung, pintu geser setengah terbuka
    { const x = -657, z = -3131, a = 24, b = 20; p.push([G.box(a, 5, b, 0.1), white, x, 2.5, z], [G.box(a + 0.1, 0.9, b + 0.1, 0.05), red, x, 4.6, z], [G.flat(10, 4.2, 0.2), '#3d4658', x, 2.1, z - b / 2 - 0.02]);
      p.push([G.cyl(a / 2, a / 2, b, 28), '#cfd6d8', x, 5, z, PI / 2, 0, 0, 1, 1, 0.34]); for (const s of [-1, 1]) p.push([G.flat(5.2, 4.4, 0.24), '#dfe1e4', x + s * 7.6, 2.2, z - b / 2 - 0.16]); addSolid(x - a / 2, x + a / 2, z - b / 2, z + b / 2); }
    // terminal kecil dan menara
    { const x = -713, z = -3128, a = 32, b = 11; p.push([G.box(a, 4.6, b, 0.15), white, x, 2.3, z], [G.box(a + 1.6, 0.5, b + 2.4, 0.15), red, x, 4.8, z - 0.5], [G.flat(a - 3, 2.1, 0.12), '#5f8c9c', x, 1.75, z - b / 2 - 0.04]); for (let i = -4; i <= 4; i++) p.push([G.flat(0.18, 2.2, 0.16), white, x + i * 3.3, 1.75, z - b / 2 - 0.08]); for (const s of [-1, 1]) p.push([G.cyl(0.2, 0.2, 4.6, 10), white, x + s * 14, 2.3, z - b / 2 - 1.3]); addSolid(x - a / 2, x + a / 2, z - b / 2, z + b / 2); }
    { const x = -684, z = -3126; p.push([G.cyl(1.7, 2.1, 10, 16), white, x, 5, z], [G.cyl(3, 2.3, 0.5, 16), red, x, 10.2, z], [G.cyl(2.9, 2.5, 2, 16), '#5f8c9c', x, 11.4, z], [G.cyl(3.2, 3.2, 0.4, 16), red, x, 12.6, z], [G.caps(0.06, 2.6), '#3d4658', x, 14, z], [G.ball(0.2), '#ff5a3a', x, 15.5, z]); addSolid(x - 2, x + 2, z - 2, z + 2); }
    // pagar keliling, gerbang di sisi barat (menghadap jalan)
    const pagar = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 3), rot = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) p.push([G.flat(0.12, 1.9, 0.12), '#dfe1e4', x0 + (x1 - x0) * i / n, 0.95, z0 + (z1 - z0) * i / n]); for (const y of [0.35, 1.05, 1.75]) p.push([G.flat(0.06, 0.08, L), '#dfe1e4', (x0 + x1) / 2, y, (z0 + z1) / 2, 0, rot]); addSolid(min(x0, x1) - 0.1, max(x0, x1) + 0.1, min(z0, z1) - 0.1, max(z0, z1) + 0.1); };
    pagar(B.x0, B.z0, B.x1, B.z0); pagar(B.x0, B.z1, B.x1, B.z1); pagar(B.x1, B.z0, B.x1, B.z1); pagar(B.x0, B.z0, B.x0, -3164); pagar(B.x0, -3154, B.x0, B.z1);
    for (const z of [-3164, -3154]) { p.push([G.box(0.9, 4.6, 0.9, 0.08), red, B.x0, 2.3, z]); addSolid(B.x0 - 0.5, B.x0 + 0.5, z - 0.5, z + 0.5); }
    const papan = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 11), [0, 0, 1, 1, 1, 1].map((q) => (q ? lam({ color: red }) : new THREE.MeshBasicMaterial({ map: canvasTex(1024, 140, (c) => { c.fillStyle = '#c8202c'; c.fillRect(0, 0, 1024, 140); c.fillStyle = '#fff8ea'; c.font = '800 74px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANDARA GUDANG GARAM', 512, 76); }) }))));
    papan.position.set(B.x0, 5.2, -3159); g.add(papan);
    // kantong angin, lampu landasan, kerucut
    p.push([G.caps(0.05, 5), '#dfe1e4', -735, 2.6, -3176]); for (let i = 0; i < 4; i++) p.push([G.cyl(0.42 - i * 0.07, 0.36 - i * 0.07, 0.7, 12), i % 2 ? white : '#e8602c', -734.6 + i * 0.7, 5.0 - i * 0.05, -3176, 0, 0, PI / 2 - 0.08]);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) p.push([G.ball(0.16, 8), '#fff0b0', B.x0 + 9 + i * 11.5, 0.18, zr + s * 8]);
    for (const [x, z] of [[-701, -3148], [-703, -3148], [-722, -3168], [-682, -3168]]) p.push([G.cyl(0.05, 0.26, 0.7, 10), '#ff7a2a', x, 0.42, z], [G.cyl(0.14, 0.17, 0.12, 10), '#fff', x, 0.45, z]);
    // pesawat kecil pajangan
    { const x = -662, z = -3166, q = [[G.caps(0.62, 5), white, 0, 1.35, 0, PI / 2], [G.box(9.6, 0.14, 1.3, 0.05), red, 0, 1.95, 0.5], [G.box(3.2, 0.1, 0.8, 0.04), red, 0, 1.6, -2.9], [G.box(0.12, 1.3, 0.9, 0.05), red, 0, 2.2, -2.9, -0.25], [G.box(1.05, 0.5, 1.1, 0.16), '#5f8c9c', 0, 1.75, 1.2], [G.box(0.12, 2, 0.06, 0.02), '#3d4658', 0, 1.35, 3.28], [G.ball(0.2), '#f2b53c', 0, 1.35, 3.2]]; for (const [a, b] of [[0.9, 0.7], [-0.9, 0.7], [0, 2.4]]) q.push([G.cyl(0.24, 0.24, 0.16, 12), '#2b2d35', a, 0.3, b, 0, 0, PI / 2], [G.caps(0.05, 0.7), '#8f949c', a * 0.8, 0.75, b]); const m = mesh(q); m.position.set(x, 0, z); m.rotation.y = 2.4; g.add(m); addSolid(x - 2, x + 2, z - 2, z + 2); }
    const m = mesh(p); m.castShadow = m.receiveShadow = true; g.add(m);
    for (const [i, [x, z]] of W.pad.entries()) addBike(x, z, PI, ['#c8202c', '#2f6f9f'][i], 'heli');
    addBike(-741, -3148, PI / 2, '#f2b53c', 'jip'); addBike(-741, -3143, PI / 2, '#fff3dc', 'motor');
    W.bandara = g;
  }

  /* ---------- kereta kuda rahasia ---------- */
  function bangunGubuk() { // gubuk dan api unggun kecil di tengah hutan
    const g = new THREE.Group(), wood = '#8a5230', p = [[G.box(3.4, 0.16, 3, 0.05), wood, 0, 0.4, 0], [G.box(4.6, 0.2, 2.6, 0.08), '#caa45c', 0, 3.0, 1.05, 0.55], [G.box(4.6, 0.2, 2.6, 0.08), '#d9b56c', 0, 3.0, -1.05, -0.55]];
    for (const [x, z] of [[1.5, 1.3], [-1.5, 1.3], [1.5, -1.3], [-1.5, -1.3]]) p.push([G.caps(0.09, 2.4), wood, x, 1.35, z]);
    for (const [x, z, r] of [[3.2, 0.6, 0.7], [3.9, -0.5, 0.6], [3.3, -1.3, 0.5]]) p.push([G.cyl(r, r, 0.9, 14), '#e6c860', x, r, z, PI / 2, 0.4]);
    for (let i = 0; i < 6; i++) p.push([G.ball(0.2, 8), '#8f949c', -3.4 + cos(i) * 0.6, 0.12, 2.6 + sin(i) * 0.6]); p.push([G.caps(0.07, 0.7), wood, -3.4, 0.22, 2.6, PI / 2, 0.6], [G.caps(0.07, 0.7), wood, -3.4, 0.26, 2.6, PI / 2, -0.7], [G.ball(0.22), '#ff8a2a', -3.4, 0.5, 2.6, 0, 0, 0, 1, 1.6, 1], [G.ball(0.13), '#ffd24a', -3.4, 0.62, 2.6, 0, 0, 0, 1, 1.7, 1]);
    g.add(mesh(p)); g.position.set(GUA.x - 6, bukit(GUA.x - 6, GUA.z - 5), GUA.z - 5); g.rotation.y = 0.5; scene.add(g); addSolid(GUA.x - 7.8, GUA.x - 4.2, GUA.z - 6.7, GUA.z - 3.3); W.gubuk = g;
  }

  /* ---------- dermaga jet ski di Kali Brantas ---------- */
  const armada = []; // [kendaraan, x, z, arah] supaya jet ski yang ditinggal jauh kembali ke dermaganya
  function bangunDermaga([x0, z0, h], n) {
    const g = new THREE.Group(), wood = '#b9713f', gelap = '#8a5230', p = [], fx = sin(h), fz = cos(h); g.position.set(x0, 0, z0); g.rotation.y = h; scene.add(g); // +z grup menghadap air
    for (let i = 0; i < 11; i++) p.push([G.box(0.86, 0.06, 5.2, 0.02), i % 2 ? wood : '#c98a52', -4.6 + i * 0.92, 0.06, -1.4]);
    for (const s of [-1, 1]) for (const z of [0.9, -3.7]) p.push([G.cyl(0.13, 0.15, 1.1, 10), gelap, s * 5.05, 0.5, z], [G.ball(0.15, 10), '#fff3dc', s * 5.05, 1.08, z]);
    for (const s of [-1, 1]) p.push([G.cyl(0.07, 0.08, 2.9, 8), gelap, s * 1.75, 1.45, -4.4]);
    p.push([G.cyl(0.05, 0.05, 2.6, 8), '#fff3dc', -3.9, 1.3, -3.1], [G.cyl(0.03, 1.5, 0.6, 12), '#e2583e', -3.9, 2.75, -3.1], [G.box(0.9, 0.5, 0.5, 0.06), '#5b8fd0', -3.9, 0.34, -3.9]); // payung dan peti es
    for (const [i, c] of ['#ff7a2a', '#f2b53c', '#ff7a2a'].entries()) p.push([G.box(0.4, 0.52, 0.16, 0.06), c, 3.1 + i * 0.55, 1.0, -3.9]); // pelampung digantung
    p.push([G.caps(0.035, 1.9), gelap, 3.65, 1.34, -3.9, 0, 0, PI / 2], [G.cyl(0.05, 0.05, 1.35, 8), gelap, 2.65, 0.67, -3.9], [G.cyl(0.05, 0.05, 1.35, 8), gelap, 4.65, 0.67, -3.9], [G.ring(0.34, 0.1), '#fff8ea', 5.05, 0.62, 1.1], [G.ring(0.34, 0.104), '#e2583e', 5.05, 0.62, 1.1, 0, 0, 0, 1, 0.3, 1]);
    // tangga menuruni talud ke ponton apung tempat jet ski ditambat
    for (let i = 0; i < 11; i++) p.push([G.box(1.7, 0.09, 0.42, 0.02), i % 2 ? wood : '#c98a52', 0, 0.02 - i * 0.34, 1.35 + i * 0.36]);
    for (const s of [-1, 1]) { p.push([G.box(0.1, 0.2, 5.3, 0.03), gelap, s * 0.86, -1.75, 3.1, 0.757], [G.cyl(0.035, 0.035, 5.3, 8), '#fff3dc', s * 0.86, -0.75, 3.1, PI / 2 + 0.757]); for (let i = 0; i < 4; i++) p.push([G.cyl(0.03, 0.03, 1.0, 8), '#fff3dc', s * 0.86, 0.35 - i * 1.08, 1.5 + i * 1.14]); }
    for (let i = 0; i < 12; i++) p.push([G.box(0.8, 0.1, 1.9, 0.02), i % 2 ? wood : '#c98a52', -4.6 + i * 0.84, MUKA + 0.36, 5.8]);
    for (const x of [-4, -1.4, 1.4, 4]) p.push([G.cyl(0.26, 0.26, 1.8, 14), '#3f78a8', x, MUKA + 0.1, 5.8, PI / 2]); for (const s of [-1, 1]) p.push([G.cyl(0.1, 0.1, 2.6, 10), gelap, s * 4.9, MUKA + 0.5, 6.5]);
    const m = mesh(p); m.castShadow = m.receiveShadow = true; g.add(m);
    const tulis = new THREE.MeshBasicMaterial({ map: canvasTex(768, 200, (c) => { c.fillStyle = '#2f8fb0'; c.fillRect(0, 0, 768, 200); c.fillStyle = '#fff8ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px "Baloo 2", sans-serif'; c.fillText('JET SKI', 384, 74); c.font = '700 44px "Baloo 2", sans-serif'; c.fillText('Kali Brantas', 384, 152); }) }), sisi = lam({ color: gelap });
    const papan = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.02, 0.12), [sisi, sisi, sisi, sisi, tulis, tulis]); papan.position.set(0, 2.5, -4.4); g.add(papan);
    const dunia = (a, b) => [x0 + cos(h) * a + fx * b, z0 - sin(h) * a + fz * b];
    for (const [a, b] of [[-1.75, -4.4], [1.75, -4.4], [-3.9, -3.5], [3.65, -3.9]]) { const [x, z] = dunia(a, b); addSolid(x - 0.2, x + 0.2, z - 0.2, z + 0.2); }
    [-3.2, 0, 3.2].forEach((a, i) => { const [x, z] = dunia(a, 8.6), b = addBike(x, z, h, ['#e2583e', '#2ad1c2', '#f2b53c', '#c86aa0'][(i + n) % 4], 'jetski'); b.pos.y = MUKA; armada.push([b, x, z, h]); });
    return g;
  }

  /* ---------- buih dan cipratan di belakang jet ski ---------- */
  // Buih: lembar bertekstur gelembung di atas air. Tiap lembar melebar lalu pudar sendiri; jejaknya tiga jalur: adukan jet di tengah dan dua sayap ombak yang menjauh.
  const tmpS = new THREE.Vector3();
  const NB = 260, NC = 120, kabur = new THREE.InstancedBufferAttribute(new Float32Array(NB), 1), rupa = canvasTex(128, 128, (c) => {
    for (let i = 0; i < 230; i++) { const a = rnd() * 2 * PI, j = Math.sqrt(rnd()) * 56, r = 1.5 + rnd() * 7 * (1 - j / 75), x = 64 + cos(a) * j, y = 64 + sin(a) * j, q = c.createRadialGradient(x, y, 0, x, y, r), o = (1 - j / 60) * (0.35 + rnd() * 0.65); q.addColorStop(0, `rgba(255,255,255,${o})`); q.addColorStop(0.6, `rgba(255,255,255,${o * 0.7})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  const buihMat = new THREE.MeshBasicMaterial({ map: rupa, color: '#f1fafb', transparent: true, depthWrite: false });
  buihMat.onBeforeCompile = (s) => { s.vertexShader = 'attribute float kabur; varying float vKabur;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKabur = kabur;'); s.fragmentShader = 'varying float vKabur;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vKabur;'); };
  const buih = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), buihMat, NB), tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: '#e6f7fa' }), NC);
  buih.geometry.setAttribute('kabur', kabur);
  const M4 = new THREE.Matrix4(), QB = Array.from({ length: NB }, () => ({ t: 1 })), QC = Array.from({ length: NC }, () => ({ y: -1 })); let kb = 0, kc = 0, tempuh = 0, semprot = 0;
  for (const m of [buih, tetes]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
  const air = (dt) => {
    const b = d.naik(), j = b && JENIS[b.k].air, v = j ? abs(b.speed) : 0;
    if (v > 1.5) {
      const fx = sin(b.heading), fz = cos(b.heading), kuat = min(1, v / 18);
      const lembar = (maju, samping, r, dorong, umur, a) => Object.assign(QB[kb = (kb + 1) % NB], { t: 0, umur, a, r, h: b.heading + (rnd() < 0.5 ? PI : 0) + (rnd() - 0.5) * 0.5, x: b.pos.x + fx * maju + fz * samping, z: b.pos.z + fz * maju - fx * samping, vx: fz * dorong, vz: -fx * dorong });
      for (tempuh += v * dt; tempuh > 0; tempuh -= 0.45 + v * 0.02) { // dihitung per meter, supaya jejaknya rapat di kecepatan berapa pun
        lembar(-1.7 - tempuh, (rnd() - 0.5) * 0.35, 0.45 + kuat * 0.35, 0, 2.4, 0.5 + kuat * 0.45);
        for (const s of [-1, 1]) lembar(-0.6 - tempuh, s * 0.55, 0.28 + kuat * 0.2, s * (0.7 + kuat * 1.3), 1.9, 0.3 + kuat * 0.45);
      }
      if (v > 6) for (semprot += dt * v * 4; semprot > 0; semprot--) { // semburan jet di buritan dan cipratan lambung, lebih deras di sisi dalam belokan
        const ekor = rnd() < 0.45, s = rnd() < 0.5 - b.lean ? 1 : -1, u = 0.8 + rnd() * 1.6 + abs(b.lean) * 5, c = QC[kc = (kc + 1) % NC];
        Object.assign(c, ekor ? { x: b.pos.x - fx * 1.7, z: b.pos.z - fz * 1.7, vx: -fx * v * 0.12 + (rnd() - 0.5) * 0.9, vz: -fz * v * 0.12 + (rnd() - 0.5) * 0.9, vy: 1.5 + rnd() * v * 0.13 } : { x: b.pos.x + fx * 0.4 + fz * s * 0.5, z: b.pos.z + fz * 0.4 - fx * s * 0.5, vx: fz * s * u + fx * v * 0.35, vz: -fx * s * u + fz * v * 0.35, vy: 0.9 + rnd() * v * 0.07 }, { y: 0.12, g: 0.5 + rnd() * 1.1 });
      }
    }
    let ada = false;
    QB.forEach((q, i) => { let r = 0, a = 0; if (q.t < 1) { ada = true; q.t += dt / q.umur; const rem = 1 - q.t * 0.6; q.x += q.vx * rem * dt; q.z += q.vz * rem * dt; r = q.r * (1 + q.t * 1.5); a = q.a * min(1, q.t * 14) * max(0, 1 - q.t) ** 1.3; } M4.makeRotationY(q.h || 0); M4.scale(tmpS.set(r, 1, r * 1.35)); M4.setPosition(q.x || 0, MUKA + 0.05 + i * 0.0002, q.z || 0); buih.setMatrixAt(i, M4); kabur.array[i] = a; });
    QC.forEach((c, i) => { const s = c.y > 0 ? c.g : 0; if (s) { ada = true; c.vy -= 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; } M4.makeScale(s, s, s); M4.setPosition(c.x || 0, MUKA + c.y, c.z || 0); tetes.setMatrixAt(i, M4); });
    buih.visible = tetes.visible = ada; buih.instanceMatrix.needsUpdate = tetes.instanceMatrix.needsUpdate = kabur.needsUpdate = true;
  };
  let pulang = 0;
  const kembali = (dt) => { if ((pulang -= dt) > 0) return; pulang = 2; for (const [b, x, z, h] of armada) if (b !== d.naik() && Math.hypot(b.pos.x - x, b.pos.z - z) > 3 && Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) > 160 && Math.hypot(x - P.pos.x, z - P.pos.z) > 60) { b.pos.set(x, MUKA, z); b.heading = h; b.speed = 0; } };

  bangunBandara(); bangunGubuk(); W.dermaga = DERMAGA.map(bangunDermaga);
  W.kuda = addBike(GUA.x, GUA.z, 0.7, '#1b1c20', 'kuda');
  if (save.kuda) addBike(41, 7, -PI / 2, '#1b1c20', 'kuda'); // sudah pernah ketemu: satu lagi menunggu di depan Texture Coffee

  // akun yang sudah pernah menemukannya di perangkat lain: keretanya menunggu juga di sini
  W.ingat = () => { if (save.kuda) return; save.kuda = true; persist(); addBike(41, 7, -PI / 2, '#1b1c20', 'kuda'); };
  W.ketemu = () => { // dipanggil saat pemain naik kereta kuda pertama kali
    d.catat?.('kuda');
    if (save.kuda) return; save.kuda = true; persist(); sfx('buy', 0.9);
    big('Kereta kuda!', 'Kendaraan rahasia ketemu. Mulai besok satu kereta menunggu di depan Texture Coffee.', false, 5200);
  };
  W.update = (dt) => {
    parkir(dt); air(dt); kembali(dt); W.dermaga.forEach((g, i) => { g.visible = Math.hypot(P.pos.x - DERMAGA[i][0], P.pos.z - DERMAGA[i][1]) < 200; });
    W.bandara.visible = Math.hypot(P.pos.x + 695, P.pos.z + 3160) < 420; W.gubuk.visible = Math.hypot(P.pos.x - GUA.x, P.pos.z - GUA.z) < 260;
  };
  return W;
}
