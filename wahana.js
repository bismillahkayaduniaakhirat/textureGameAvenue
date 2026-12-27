/* =========================================================
   Dolan Kediri - kendaraan: bentuk, rasa mengemudi, tempat parkir,
   bandara Gudang Garam (helikopter) dan kereta kuda rahasia di hutan Selomangleng.
   Semua kendaraan menghadap +z.
   ========================================================= */
import * as THREE from 'three';
import { MUKA } from './sungai.js?v=1.13.0';
import { bukit } from './bukit.js?v=1.13.0';
import { G, merge, propMat, vehicle } from './bentuk.js?v=1.13.0';
import { scooterGeo, bebekGeo, sportGeo, vespaGeo, becakGeo, standar, stang, DUDUK } from './motor.js?v=1.13.0';
import { mobil3d, hatchGeo, keluargaGeo, sedanGeo, jipGeo, balapGeo, angkotGeo, pikapGeo, trukGeo } from './mobil.js?v=1.13.0';
import { busKotaGeo, busWisataGeo, pemadamGeo } from './bus.js?v=1.13.0';
import { onthel, bebekBaruGeo, duatakGeo, lakiGeo, roda3Geo } from './motor2.js?v=1.13.0';
import { andong, keretaKelinci, mobilKayuh } from './wisata.js?v=1.13.0';
import { PAV } from './jalan.js?v=1.13.0';
import { pipa } from './lengkung.js?v=1.13.0';
const { PI, sin, cos, abs, min, max } = Math;
const padat = propMat(); padat.userData.solid = true; // tidak pernah dipotong oleh lubang pandang kamera
const mesh = (parts) => new THREE.Mesh(merge(parts), padat);

/* ---------- bentuk ---------- */
function heli(col = '#c8202c') {
  const g = new THREE.Group(), white = '#fbf6ea', glass = '#4f7f92', dark = '#2b2d35';
  const p = [
    [G.ball(1, 20), white, 0, 1.65, 0.5, 0, 0, 0, 1.05, 1.05, 2.1], [G.ball(1, 18), glass, 0, 1.78, 1.35, 0, 0, 0, 0.9, 0.82, 1.35], [G.box(2.0, 0.3, 3.1, 0.12), col, 0, 1.36, 0.1], [G.box(1.1, 0.5, 1.7, 0.2), col, 0, 2.6, -0.1],
    [G.cyl(0.34, 0.14, 4.4, 12), white, 0, 2.0, -3.4, PI / 2 + 0.04], [G.box(0.12, 1.3, 0.8, 0.05), col, 0, 2.7, -5.4, -0.35], [G.box(1.9, 0.07, 0.42, 0.03), col, 0, 2.1, -4.7], [G.cyl(0.09, 0.12, 0.6, 10), dark, 0, 3.05, -0.1],
    [G.box(0.5, 0.36, 0.03, 0.01), '#fff6d2', 0, 1.02, 2.3, -0.7],
  ];
  for (const s of [-1, 1]) {
    p.push([G.caps(0.06, 3.3), dark, s * 1.05, 0.14, 0.3, PI / 2], [G.caps(0.05, 0.9), dark, s * 0.88, 0.6, 1.0, 0, 0, s * 0.35], [G.caps(0.05, 0.9), dark, s * 0.88, 0.6, -0.5, 0, 0, s * 0.35]);
    p.push([G.box(0.06, 0.62, 0.8, 0.03), glass, s * 1.0, 1.86, 0.3], [G.box(0.06, 0.62, 0.7, 0.03), glass, s * 0.94, 1.86, -0.6]);
  }
  g.add(mesh(p));
  const R = mesh([[G.box(0.26, 0.05, 9.4, 0.02), '#3d4658'], [G.box(9.4, 0.05, 0.26, 0.02), '#3d4658'], [G.cyl(0.24, 0.24, 0.16, 12), dark], [G.box(0.27, 0.055, 0.5, 0.02), '#f2b53c', 0, 0, 4.4], [G.box(0.27, 0.055, 0.5, 0.02), '#f2b53c', 0, 0, -4.4], [G.box(0.5, 0.055, 0.27, 0.02), '#f2b53c', 4.4, 0, 0], [G.box(0.5, 0.055, 0.27, 0.02), '#f2b53c', -4.4, 0, 0]]);
  R.position.set(0, 3.4, -0.1); g.add(R);
  const r = mesh([[G.box(0.04, 1.5, 0.14, 0.02), '#3d4658'], [G.box(0.04, 0.14, 1.5, 0.02), '#3d4658']]); r.position.set(0.2, 2.75, -5.4); g.add(r);
  let w = 0; g.userData.gerak = (dt, v, on) => { w += ((on ? 26 : 0) - w) * min(1, dt * (on ? 0.9 : 0.5)); R.rotation.y += w * dt; r.rotation.x += w * 1.7 * dt; };
  return g;
}
function jetskiGeo(col) { // jet ski: y = 0 adalah permukaan air
  const dark = '#2b2d35', white = '#fff8ea', p = [
    [G.ball(0.5, 20), white, 0, 0.12, 0.35, 0, 0, 0, 1.0, 0.62, 2.7], [G.box(0.98, 0.34, 1.9, 0.14), white, 0, 0.14, -0.55], [G.box(1.08, 0.1, 2.5, 0.05), dark, 0, 0.27, -0.2],
    [G.box(0.9, 0.24, 2.1, 0.1), col, 0, 0.4, -0.35], [G.ball(0.44, 18), col, 0, 0.42, 0.75, 0.06, 0, 0, 1.0, 0.62, 1.85], [G.box(0.5, 0.34, 0.7, 0.14), col, 0, 0.68, 0.5, -0.35],
    [G.box(0.42, 0.26, 1.3, 0.11), dark, 0, 0.62, -0.45], [G.box(0.36, 0.16, 0.44, 0.07), col, 0, 0.72, -1.0, 0.2], [G.box(0.4, 0.3, 0.05, 0.02), '#7fb8cc', 0, 0.98, 0.62, -0.7],
    [G.caps(0.05, 0.34), dark, 0, 0.88, 0.36, -0.5], [G.cyl(0.13, 0.16, 0.24, 14), dark, 0, 0.12, -1.55, PI / 2], [G.box(0.2, 0.04, 1.5, 0.015), white, 0, 0.72, 0.98, 0.22, 0, 0, 1, 1, 0.5],
  ];
  for (const s of [-1, 1]) p.push([G.box(0.05, 0.12, 1.5, 0.02), '#f2b53c', s * 0.46, 0.42, -0.3], [G.box(0.24, 0.04, 1.3, 0.015), dark, s * 0.36, 0.53, -0.4]);
  stang(p, DUDUK.jetski.supir.pos.stang, [0.98, 0.34], { spion: 0, warna: dark });
  return merge(p);
}

/* ---------- jenis kendaraan yang bisa dinaiki ----------
   tutup: pengemudi tidak kelihatan. Urutan daftar = kode multiplayer. */
export const JENIS = {
  motor: { nama: 'motor', ikon: 'M', acc: 15, brake: 26, max: 24, rev: -6, turn: 2.1, r: 0.9, drag: 0.7, buat: (c) => mobil3d(scooterGeo(c)) },
  mobil: { nama: 'mobil', ikon: 'E', tutup: true, acc: 19, brake: 30, max: 34, rev: -8, turn: 1.8, r: 1.25, drag: 0.5, buat: (c) => mobil3d(hatchGeo(c)) },
  sport: { nama: 'motor sport', ikon: 'M', acc: 24, brake: 30, max: 33, rev: -5, turn: 2.0, r: 0.9, drag: 0.6, buat: (c) => mobil3d(sportGeo(c)) },
  vespa: { nama: 'vespa', ikon: 'M', acc: 11, brake: 20, max: 19, rev: -5, turn: 2.3, r: 0.9, drag: 0.7, buat: (c) => mobil3d(vespaGeo(c)) },
  jip: { nama: 'jip', ikon: 'E', tutup: true, acc: 16, brake: 28, max: 28, rev: -8, turn: 1.8, r: 1.35, drag: 0.5, buat: (c) => mobil3d(jipGeo(c)) },
  balap: { nama: 'mobil balap', ikon: 'E', tutup: true, acc: 26, brake: 38, max: 40, rev: -8, turn: 1.7, r: 1.35, drag: 0.5, buat: (c) => mobil3d(balapGeo(c)) },
  pikap: { nama: 'pikap', ikon: 'E', tutup: true, acc: 14, brake: 26, max: 26, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => mobil3d(pikapGeo(c)) },
  angkot: { nama: 'angkot', ikon: 'E', tutup: true, acc: 13, brake: 24, max: 24, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => mobil3d(angkotGeo(c)) },
  becak: { nama: 'becak motor', ikon: 'B', acc: 9, brake: 18, max: 15, rev: -4, turn: 1.7, r: 1.1, drag: 0.8, buat: (c) => mobil3d(becakGeo(c)) },
  kuda: { nama: 'kereta kuda', ikon: 'K', rahasia: true, acc: 9, brake: 16, max: 17, rev: -3, turn: 1.4, r: 1.4, drag: 0.8, buat: (c) => andong(c) },
  heli: { nama: 'helikopter', ikon: 'H', tutup: true, terbang: true, acc: 12, brake: 14, max: 30, rev: -10, turn: 1.5, r: 1.9, drag: 0.5, langit: 45, buat: (c) => heli(c) },
  jetski: { nama: 'jet ski', ikon: 'J', air: true, acc: 15, brake: 14, max: 27, rev: -5, turn: 1.75, r: 1.1, drag: 0.5, buat: (c) => vehicle(jetskiGeo(c)) },
  sedan: { nama: 'sedan', ikon: 'E', tutup: true, acc: 18, brake: 30, max: 33, rev: -8, turn: 1.75, r: 1.35, drag: 0.5, buat: (c) => mobil3d(sedanGeo(c)) },
  keluarga: { nama: 'mobil keluarga', ikon: 'E', tutup: true, acc: 16, brake: 28, max: 30, rev: -8, turn: 1.7, r: 1.4, drag: 0.5, buat: (c) => mobil3d(keluargaGeo(c)) },
  bebek: { nama: 'motor bebek', ikon: 'M', acc: 13, brake: 22, max: 21, rev: -5, turn: 2.2, r: 0.9, drag: 0.7, buat: (c) => standar(mobil3d(bebekGeo(c)), c) },
  truk: { nama: 'truk', ikon: 'E', tutup: true, acc: 9, brake: 20, max: 21, rev: -5, turn: 1.3, r: 1.6, drag: 0.5, buat: (c) => mobil3d(trukGeo(c)) },
  bus: { nama: 'bus kota', ikon: 'E', tutup: true, acc: 8, brake: 20, max: 20, rev: -5, turn: 1.0, r: 2.2, drag: 0.5, buat: (c) => mobil3d(busKotaGeo(c)) },
  wisata: { nama: 'bus pariwisata', ikon: 'E', tutup: true, acc: 9, brake: 20, max: 24, rev: -5, turn: 0.95, r: 2.4, drag: 0.5, buat: (c) => mobil3d(busWisataGeo(c)) },
  pemadam: { nama: 'mobil pemadam', ikon: 'E', tutup: true, acc: 12, brake: 24, max: 27, rev: -6, turn: 1.15, r: 2.0, drag: 0.5, buat: (c) => mobil3d(pemadamGeo(c)) },
  onthel: { nama: 'sepeda onthel', ikon: 'S', acc: 5, brake: 12, max: 9, rev: -2, turn: 2.2, r: 0.9, drag: 0.6, buat: (c) => onthel(c) },
  bebekbaru: { nama: 'bebek baru', ikon: 'M', acc: 15, brake: 24, max: 24, rev: -5, turn: 2.2, r: 0.9, drag: 0.7, buat: (c) => mobil3d(bebekBaruGeo(c)) },
  duatak: { nama: 'motor dua tak', ikon: 'M', acc: 18, brake: 22, max: 25, rev: -5, turn: 2.0, r: 0.9, drag: 0.65, buat: (c) => mobil3d(duatakGeo(c)) },
  laki: { nama: 'motor laki', ikon: 'M', acc: 17, brake: 24, max: 26, rev: -5, turn: 2.0, r: 0.9, drag: 0.65, buat: (c) => mobil3d(lakiGeo(c)) },
  roda3: { nama: 'motor bak roda tiga', ikon: 'B', acc: 8, brake: 18, max: 15, rev: -4, turn: 1.6, r: 1.2, drag: 0.8, buat: (c) => mobil3d(roda3Geo(c)) },
  kelinci: { nama: 'kereta kelinci', ikon: 'K', acc: 6, brake: 14, max: 11, rev: -2, turn: 1.1, r: 1.4, drag: 0.8, buat: (c) => keretaKelinci(c) },
  kayuh: { nama: 'mobil kayuh lampu', ikon: 'S', acc: 4, brake: 12, max: 6.5, rev: -2, turn: 1.8, r: 1.2, drag: 0.7, buat: (c) => mobilKayuh(c) },
  // motor langka: hanya untuk pemiliknya, dipanggil dari Garasi (dolan_motor di supabase/dolan.sql)
  jago: { nama: 'Jago 150', ikon: 'M', langka: true, warna: '#e0a21b', acc: 19.5, brake: 25, max: 27, rev: -5, turn: 2.05, r: 0.9, drag: 0.65, buat: (c) => mobil3d(duatakGeo(c)) },
  pakdhe: { nama: 'Vespa Pakdhe', ikon: 'M', langka: true, warna: '#8fc0ab', acc: 11, brake: 20, max: 19, rev: -5, turn: 2.4, r: 0.9, drag: 0.7, buat: (c) => mobil3d(vespaGeo(c)) },
  kumpeni: { nama: 'Onthel Kumpeni', ikon: 'S', langka: true, warna: '#1f3d2c', acc: 4.5, brake: 12, max: 8, rev: -2, turn: 2.2, r: 0.9, drag: 0.6, buat: (c) => onthel(c) },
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
  const NB = 70, NC = 60, buih = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f4fbfb', transparent: true, opacity: 0.45, depthWrite: false }), NB), tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: '#e6f7fa' }), NC);
  const M4 = new THREE.Matrix4(), QB = Array.from({ length: NB }, () => ({ t: 1 })), QC = Array.from({ length: NC }, () => ({ y: -1 })); let kb = 0, kc = 0, laju0 = 0;
  for (const m of [buih, tetes]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
  const air = (dt) => {
    const b = d.naik(), j = b && JENIS[b.k].air, v = j ? abs(b.speed) : 0;
    if (v > 1.5) {
      const fx = sin(b.heading), fz = cos(b.heading); laju0 += dt * (8 + v * 1.6);
      while (laju0 > 1) { laju0--; const s = rnd() < 0.5 ? -1 : 1, q = QB[kb = (kb + 1) % NB], w = 0.35 + rnd() * 0.25; Object.assign(q, { t: 0, x: b.pos.x - fx * 1.5 + fz * s * w, z: b.pos.z - fz * 1.5 - fx * s * w, vx: fz * s * (0.5 + v * 0.05), vz: -fx * s * (0.5 + v * 0.05), r: 0.3 + v * 0.022 });
        if (v > 9) { const c = QC[kc = (kc + 1) % NC], u = rnd() * 1.6 + abs(b.lean) * 5; Object.assign(c, { x: q.x, y: 0.15, z: q.z, vx: fz * s * u - fx * v * 0.15, vz: -fx * s * u - fz * v * 0.15, vy: 1.6 + rnd() * v * 0.12 }); } }
    }
    let ada = false;
    QB.forEach((q, i) => { let s = 0; if (q.t < 1) { ada = true; q.t += dt / 1.5; q.x += q.vx * dt; q.z += q.vz * dt; s = q.r * (0.5 + q.t * 1.5) * min(1, (1 - q.t) * 2.2); } M4.makeScale(max(s, 0), 1, max(s, 0)); M4.setPosition(q.x || 0, MUKA + 0.045 + i * 0.0004, q.z || 0); buih.setMatrixAt(i, M4); });
    QC.forEach((c, i) => { if (c.y > 0) { ada = true; c.vy -= 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; } M4.makeTranslation(c.x || 0, c.y > 0 ? MUKA + c.y : -9, c.z || 0); tetes.setMatrixAt(i, M4); });
    buih.visible = tetes.visible = ada; buih.instanceMatrix.needsUpdate = tetes.instanceMatrix.needsUpdate = true;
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
