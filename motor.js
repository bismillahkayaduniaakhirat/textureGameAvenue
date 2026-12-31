/* =========================================================
   Dolan Kediri - motor: kendaraan yang dinaiki terbuka, ukuran nyata dalam meter (depan = +z).
   Skuter matik, motor sport, skuter klasik, becak motor. DUDUK = letak badan penunggangnya, dipakai gerak.js:
   pinggul [y, z], condong badan, stang [x, y, z] tengah grip, pijak [x, y, z] mata kaki, lutut = arah buka lutut.
   ========================================================= */
import * as THREE from 'three';
import { G as G0 } from './bentuk.js?v=1.13.0';
import { gabung, matMobil, tandai } from './mobil.js?v=1.13.0';
import { loft as loft0, pipa, busur } from './lengkung.js?v=1.13.0';
// ban dan pelek dibuat bulat halus; bagian kecil memakai lebih sedikit segitiga karena jalan penuh motor
export const G = { ...G0, box: (w, h, d, r) => (Math.max(w, h, d) < 0.2 ? new THREE.BoxGeometry(w, h, d) : G0.box(w, h, d, r)), ring: (r, t) => new THREE.TorusGeometry(r, t, r > 0.15 ? 8 : 5, r > 0.15 ? 40 : 18), caps: (r, l) => new THREE.CapsuleGeometry(r, l, r < 0.02 ? 1 : 3, r < 0.02 ? 6 : 10) };
export const loft = (S, o = {}) => loft0(S, { sub: S.length > 20 ? 1 : 2, ...o });
const { PI, sin, cos } = Math;
export const karet = '#1b1c20', hitam = '#26282e', besi = '#8d929a', krom = '#c9cdd3', lampu = '#fff4cf', merah = '#d8342b';

export const DUDUK = {
  motor: { supir: { pinggul: [0.9, -0.3], condong: 0.04, stang: [0.305, 1.045, 0.235], pijak: [0.12, 0.445, 0.17], lutut: 0.22 }, bonceng: { pinggul: [0.93, -0.66], condong: 0.02, pijak: [0.24, 0.43, -0.4], lutut: 0.5 } },
  bebek: { supir: { pinggul: [0.9, -0.32], condong: 0.05, stang: [0.31, 1.03, 0.2], pijak: [0.2, 0.385, -0.02], lutut: 0.2 }, bonceng: { pinggul: [0.93, -0.68], condong: 0.02, pijak: [0.22, 0.42, -0.44], lutut: 0.4 } },
  sport: { supir: { pinggul: [0.92, -0.32], condong: 0.42, stang: [0.31, 0.98, 0.36], pijak: [0.21, 0.5, -0.36], lutut: 0.35, telapak: 0.25 }, bonceng: { pinggul: [1.04, -0.66], condong: 0.25, pijak: [0.21, 0.6, -0.56], lutut: 0.5 } },
  vespa: { supir: { pinggul: [0.91, -0.27], condong: 0.02, stang: [0.31, 1.06, 0.27], pijak: [0.12, 0.425, 0.18], lutut: 0.22 }, bonceng: { pinggul: [0.94, -0.62], condong: 0.02, pijak: [0.27, 0.4, -0.32], lutut: 0.55 } },
  becak: { supir: { pinggul: [0.95, -0.42], condong: 0.05, stang: [0.31, 1.1, 0.14], pijak: [0.19, 0.44, -0.08], lutut: 0.3 }, bonceng: { pinggul: [0.95, 0.86], condong: -0.08, pijak: [0.12, 0.655, 1.34], lutut: 0.12 } },
  kuda: { supir: { pinggul: [1.52, -0.42], condong: 0.05, stang: [0.13, 1.66, 0.06], pijak: [0.14, 1.1, -0.13], lutut: 0.2 }, bonceng: { pinggul: [1.52, -1.42], condong: -0.04, pijak: [0.13, 1.1, -0.92], lutut: 0.15 } },
  /* kayuh: [tinggi poros, maju, panjang engkol, jarak pedal ke samping], telapak kaki berputar mengikuti engkol */
  onthel: { supir: { pinggul: [1.0, -0.33], condong: 0.03, stang: [0.27, 1.07, 0.12], pijak: [0.13, 0.32, 0], lutut: 0.12, kayuh: [0.3, -0.02, 0.165, 0.135] }, bonceng: { pinggul: [0.92, -0.72], condong: 0.02, pijak: [0.2, 0.33, -0.56], lutut: 0.45 } },
  bebekbaru: { supir: { pinggul: [0.9, -0.3], condong: 0.08, stang: [0.31, 1.02, 0.22], pijak: [0.2, 0.385, -0.04], lutut: 0.22 }, bonceng: { pinggul: [0.95, -0.66], condong: 0.03, pijak: [0.22, 0.46, -0.44], lutut: 0.42 } },
  duatak: { supir: { pinggul: [0.9, -0.28], condong: 0.1, stang: [0.33, 1.05, 0.16], pijak: [0.2, 0.4, -0.08], lutut: 0.3 }, bonceng: { pinggul: [0.92, -0.64], condong: 0.02, pijak: [0.22, 0.42, -0.42], lutut: 0.42 } },
  laki: { supir: { pinggul: [0.92, -0.28], condong: 0.14, stang: [0.33, 1.06, 0.2], pijak: [0.2, 0.41, -0.1], lutut: 0.32 }, bonceng: { pinggul: [0.95, -0.66], condong: 0.03, pijak: [0.22, 0.44, -0.44], lutut: 0.42 } },
  roda3: { supir: { pinggul: [0.92, 0.26], condong: 0.08, stang: [0.34, 1.08, 0.72], pijak: [0.22, 0.4, 0.42], lutut: 0.3 }, bonceng: { pinggul: [1.03, -0.36], condong: -0.02, pijak: [0.24, 0.6, 0.02], lutut: 0.25 } },
  kelinci: { supir: { pinggul: [1.0, 0.76], condong: 0.02, stang: [0.17, 1.24, 1.2], pijak: [0.16, 0.62, 1.2], lutut: 0.1 }, bonceng: { pinggul: [1.0, 0.0], condong: -0.04, pijak: [0.14, 0.62, 0.36], lutut: 0.12 } },
  kayuh: { supir: { pinggul: [0.74, -0.08], condong: -0.06, stang: [0.16, 1.02, 0.36], pijak: [0.13, 0.45, 0.52], lutut: 0.1, kayuh: [0.47, 0.56, 0.12, 0.13] }, bonceng: { pinggul: [0.78, -0.7], condong: -0.04, pijak: [0.15, 0.42, -0.36], lutut: 0.14 } },
  jetski: { supir: { pinggul: [0.87, -0.32], condong: 0.12, stang: [0.31, 1.01, 0.3], pijak: [0.35, 0.64, -0.12], lutut: 0.7 }, bonceng: { pinggul: [0.9, -0.72], condong: 0.04, pijak: [0.35, 0.64, -0.5], lutut: 0.8 } },
};
// motor langka (Garasi): letak duduknya sama dengan saudaranya
for (const [k, dari] of [['jago', 'duatak'], ['pakdhe', 'vespa'], ['kumpeni', 'onthel'], ['rakitan', 'bebekbaru'], ['sepedaku', 'onthel']]) DUDUK[k] = structuredClone(DUDUK[dari]);
// roda dua tidak bisa berdiri sendiri: saat berhenti, kaki kiri pengemudi turun ke aspal sejauh ini dari tengah motor
for (const k of ['motor', 'bebek', 'sport', 'vespa', 'onthel', 'bebekbaru', 'duatak', 'laki', 'jago', 'pakdhe', 'kumpeni', 'rakitan', 'sepedaku']) DUDUK[k].supir.tumpu = k === 'vespa' || k === 'pakdhe' ? 0.36 : k === 'onthel' || k === 'kumpeni' || k === 'sepedaku' ? 0.24 : 0.31;
for (const [k, v] of Object.entries(DUDUK)) for (const [n, p] of Object.entries(v)) v[n] = { id: k + n, pos: p };

// kilap tiap bagian menurut bahannya: karet kusam, plastik hitam agak licin, cat, lalu krom, kaca dan lampu
const KILAP = new Map([[karet, 0], [hitam, 0.25], ['#16181c', 0.25], ['#7c4a2d', 0.1], ['#5a3a2a', 0.1], [besi, 0.7], [krom, 2], [lampu, 1.4], ['#9fb6c2', 2], ['#39424c', 1.4], ['#5b7f92', 2]]);
/* Bagian yang ikut setang: p.kemudi = { z, r, y1, z1 } dari garpu (poros roda depan, lalu kepala setang). Roda, garpu dan setang sudah ditandai;
   sepatbor, lampu dan batok dikenali dari letaknya, kecuali motor berfairing (atas: false) yang lampunya menempel di rangka. */
const kotak = new THREE.Box3(), mtx = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler();
function ikutSetang(q, K) {
  const [g, , x = 0, y = 0, z = 0, a = 0, b = 0, c = 0, sx = 1, sy = 1, sz = 1] = q; if (!g.boundingBox) g.computeBoundingBox(); kotak.copy(g.boundingBox).applyMatrix4(mtx.compose(new THREE.Vector3(x, y, z), qt.setFromEuler(eu.set(a, b, c)), new THREE.Vector3(sx, sy, sz)));
  const { min, max } = kotak; if (Math.max(-min.x, max.x) < 0.2 && min.z > K.z - K.r - 0.12 && max.z < K.z + K.r + 0.12 && max.y < 2 * K.r + 0.13) return true;
  return K.atas !== false && (min.y + max.y) / 2 > 0.84 && min.z > K.z1 - 0.3 && (min.z + max.z) / 2 > K.z1 - 0.2;
}
export function kilau(p, col) {
  const K = p.kemudi, S = K && { setir: 1, miring: (K.z - K.z1) / (K.y1 - K.r) }; if (S) S.z0 = K.z + K.r * S.miring; let zb = 9;
  const l = p.map((q) => { const b = [q[1] === col ? 1 : KILAP.get(q[1]) ?? 0.8, ...q]; let t = q.poros; if (t?.r) zb = Math.min(zb, t.z);
    if (K) { if (t?.r) { if (t.z === K.z) t = { ...t, ...S }; } else if (q.setang || ikutSetang(q, K)) t = { y: 0, z: 0, r: 0, ...S }; } b.poros = t; return b; });
  l.sumbu = K ? K.z - zb : p.sumbu; const g = gabung(l); if (S) g.userData.poros.stang = S; return g;
}

export function roda(p, r, t, z, jari = 5, x = 0, lebar = 1.15, cat = besi) { // ban, pelek, jari-jari, cakram
  const awal = p.length;
  p.push([G.ring(r - t, t), karet, x, r, z, 0, PI / 2, 0, 1, 1, lebar], [G.ring(r - t * 2.1, 0.013), krom, x, r, z, 0, PI / 2, 0, 1, 1, 2.6], [G.cyl(0.04, 0.04, 0.12, 12), besi, x, r, z, 0, 0, PI / 2], [G.cyl(0.095, 0.095, 0.006, 18), krom, x + 0.045, r, z, 0, 0, PI / 2]);
  const R = r - t * 2.1; for (let i = 0; i < jari; i++) { const a = i / jari * PI * 2 + 0.3; p.push([G.box(0.026, R, 0.034, 0.01), cat, x, r + cos(a) * R / 2, z + sin(a) * R / 2, a]); }
  tandai(p, awal, r, z, r);
}
// stang: pipa melengkung, grip karet, tuas rem, spion; ujung grip = titik genggam
export function stang(p, [gx, gy, gz], [cy, cz], { spion = 1, warna = besi, tinggi = 0.21, naik = 0.03 } = {}) {
  const awal = p.length;
  p.push([pipa([[-gx - 0.05, gy, gz - 0.008], [-gx + 0.06, gy + 0.004, gz + 0.012], [-0.1, cy + naik, cz], [0, cy + naik, cz + 0.01], [0.1, cy + naik, cz], [gx - 0.06, gy + 0.004, gz + 0.012], [gx + 0.05, gy, gz - 0.008]], 0.0125, 24), warna]);
  for (const s of [-1, 1]) {
    p.push([pipa([[s * (gx - 0.062), gy + 0.003, gz + 0.012], [s * (gx + 0.056), gy, gz - 0.009]], 0.019, 2, 10), karet], [G.cyl(0.024, 0.024, 0.012, 12), karet, s * (gx - 0.066), gy + 0.003, gz + 0.012, 0, 0, PI / 2], [G.cyl(0.021, 0.021, 0.016, 12), krom, s * (gx + 0.062), gy, gz - 0.01, 0, 0, PI / 2]);
    p.push([G.box(0.05, 0.036, 0.05, 0.012), hitam, s * (gx - 0.095), gy + 0.006, gz + 0.02], [pipa([[s * (gx - 0.09), gy, gz + 0.045], [s * (gx - 0.03), gy - 0.004, gz + 0.075], [s * (gx + 0.05), gy - 0.008, gz + 0.066]], 0.0055, 5, 6), krom]);
    if (spion) p.push([pipa([[s * (gx - 0.1), gy + 0.02, gz + 0.02], [s * (gx - 0.08), gy + tinggi * 0.6, gz + 0.03], [s * (gx - 0.03), gy + tinggi, gz + 0.02]], 0.0055, 6, 6), hitam], [G.ball(0.055, 14), hitam, s * (gx - 0.015), gy + tinggi + 0.015, gz + 0.015, 0, 0, 0, 1.15, 0.78, 0.36], [G.ball(0.047, 14), '#9fb6c2', s * (gx - 0.015), gy + tinggi + 0.015, gz + 0.004, 0, 0, 0, 1.15, 0.78, 0.36]);
  }
  for (let i = awal; i < p.length; i++) p[i].setang = true;
}
export const garpu = (p, r, z, y1, z1, x = 0.062) => { const awal = p.length; for (const s of [-1, 1]) p.push([pipa([[s * x, r, z], [s * x, (r + y1) / 2, (z + z1) / 2], [s * x * 0.9, y1, z1]], 0.018, 4), krom], [pipa([[s * x, r - 0.02, z + 0.004], [s * x, r + (y1 - r) * 0.42, z + (z1 - z) * 0.42]], 0.026, 3), hitam]); for (let i = awal; i < p.length; i++) p[i].setang = true; p.kemudi = { r, z, y1, z1 }; };
export const knalpot = (p, y, z0, z1, r = 0.045, x = -0.17) => p.push([pipa([[x * 0.4, y + 0.02, z1 + 0.34], [x * 0.8, y - 0.07, z1 + 0.16], [x, y, z1]], 0.016, 8), krom], [loft([[z0, y + 0.06, r * 0.8, r * 0.85], [z0 + 0.03, y + 0.055, r, r * 1.15], [z1 - 0.06, y + 0.01, r, r * 1.05], [z1, y, r * 0.5, r * 0.5]].map((q) => [...q, 2.6, x])), hitam], [G.box(0.012, r * 1.3, 0.24, 0.005), krom, x - r, y + 0.04, (z0 + z1) / 2, 0.12]);

/* skuter matik (seukuran Beat atau Vario) */
export function scooterGeo(col) {
  const p = []; roda(p, 0.28, 0.05, -0.62); roda(p, 0.28, 0.046, 0.66);
  p.push([loft([[-0.99, 0.74, 0.035, 0.03], [-0.93, 0.72, 0.09, 0.07], [-0.75, 0.665, 0.135, 0.125], [-0.5, 0.61, 0.162, 0.165], [-0.25, 0.56, 0.165, 0.185], [-0.1, 0.5, 0.15, 0.17], [-0.03, 0.44, 0.12, 0.11]].map((q) => [...q.slice(0, 4), 2.7])), col]);             // bodi belakang
  p.push([loft([[-0.93, 0.79, 0.06, 0.022], [-0.86, 0.8, 0.11, 0.04], [-0.64, 0.795, 0.135, 0.05], [-0.5, 0.775, 0.14, 0.05], [-0.3, 0.75, 0.14, 0.055], [-0.12, 0.735, 0.1, 0.045], [-0.05, 0.715, 0.05, 0.02]].map((q) => [...q, 2.8])), karet]);                              // jok
  p.push([loft([[-0.12, 0.33, 0.15, 0.05], [0.05, 0.325, 0.165, 0.035], [0.25, 0.33, 0.165, 0.035], [0.38, 0.36, 0.14, 0.06]].map((q) => [...q, 5])), hitam], [G.box(0.27, 0.012, 0.3, 0.005), karet, 0, 0.364, 0.13]);                                                             // lantai pijakan
  for (const s of [-1, 1]) p.push([loft([[-0.2, 0.36, 0.02, 0.06], [0.05, 0.33, 0.022, 0.045], [0.3, 0.35, 0.022, 0.05], [0.42, 0.42, 0.015, 0.06]].map((q) => [...q, 2.6, s * 0.16])), col]);
  p.push([loft([[0.3, 0.38, 0.13, 0.05], [0.42, 0.42, 0.175, 0.06], [0.6, 0.425, 0.195, 0.07], [0.78, 0.4, 0.18, 0.085], [0.9, 0.365, 0.12, 0.07], [0.97, 0.34, 0.055, 0.045]].map((q) => [...q, 2.6]), { sumbu: 'y' }), col]);                                                 // tameng depan
  p.push([loft([[0.4, 0.365, 0.12, 0.03], [0.55, 0.36, 0.15, 0.035], [0.78, 0.33, 0.14, 0.035], [0.9, 0.305, 0.08, 0.03]].map((q) => [...q, 3]), { sumbu: 'y' }), hitam], [G.box(0.03, 0.03, 0.05, 0.01), krom, 0, 0.68, 0.29]);                                                  // sisi dalam + gantungan barang
  for (const s of [-1, 1]) p.push([G.ball(0.07, 14), lampu, s * 0.085, 0.72, 0.472, -0.15, s * 0.35, s * 0.5, 1.15, 0.5, 0.4], [G.ball(0.03, 10), '#f0962e', s * 0.15, 0.8, 0.42, 0, s * 0.6, 0, 1, 0.6, 0.6]);
  p.push([loft([[0.94, 0.33, 0.05, 0.05], [1.0, 0.33, 0.13, 0.075], [1.06, 0.33, 0.14, 0.075], [1.1, 0.335, 0.08, 0.04]].map((q) => [...q, 2.6]), { sumbu: 'y' }), col], [G.box(0.13, 0.012, 0.06, 0.005), '#39424c', 0, 1.09, 0.3, 0.5]);                                           // batok stang + spidometer
  stang(p, DUDUK.motor.supir.pos.stang, [1.0, 0.3]); garpu(p, 0.28, 0.66, 0.62, 0.45);
  p.push([pipa(busur(0.28, 0.66, 0.318, 5, 160), 0.05, 14, 10), col, 0, 0, 0, 0, 0, 0, 1.25]);                                                                                                                                                                                      // sepatbor depan
  p.push([pipa(busur(0.28, -0.62, 0.32, 60, 175), 0.04, 12, 10), hitam, 0, 0, 0, 0, 0, 0, 1.5], [G.box(0.17, 0.09, 0.012, 0.004), '#16181c', 0, 0.55, -0.985, 0.2], [G.box(0.15, 0.022, 0.014, 0.004), '#f3f3ee', 0, 0.553, -0.994, 0.2]);
  p.push([loft([[-1.0, 0.725, 0.05, 0.022], [-0.975, 0.725, 0.085, 0.034], [-0.94, 0.72, 0.092, 0.036]].map((q) => [...q, 3])), merah], [pipa([[-0.1, 0.78, -0.72], [-0.12, 0.83, -0.9], [0, 0.84, -0.97], [0.12, 0.83, -0.9], [0.1, 0.78, -0.72]], 0.013, 18), hitam]);
  p.push([loft([[-0.72, 0.3, 0.035, 0.06], [-0.6, 0.31, 0.05, 0.08], [-0.35, 0.32, 0.055, 0.075], [-0.18, 0.33, 0.04, 0.05]].map((q) => [...q, 3, 0.11])), besi], [pipa([[0.12, 0.33, -0.66], [0.13, 0.55, -0.6]], 0.022, 3), hitam]); knalpot(p, 0.33, -0.86, -0.42, 0.045, -0.165);
  for (const s of [-1, 1]) p.push([G.box(0.09, 0.02, 0.035, 0.008), karet, s * 0.2, 0.36, -0.42], [G.caps(0.009, 0.1), besi, s * 0.16, 0.36, -0.42, 0, 0, PI / 2]);
  return kilau(p, col);
}

/* motor bebek lawas: rangka rendah yang bisa dilangkahi, sayap pelindung kaki, mesin tidur bersirip, roda jari-jari */
export function rodaJari(p, r, t, z) {
  const awal = p.length, R = r - t * 1.75; p.push([G.ring(r - t, t), karet, 0, r, z, 0, PI / 2, 0, 1, 1, 1.05], [G.ring(R, 0.012), krom, 0, r, z, 0, PI / 2, 0, 1, 1, 2.4]);
  p.push([G.cyl(0.062, 0.062, 0.075, 18), besi, 0, r, z, 0, 0, PI / 2], [G.cyl(0.074, 0.074, 0.012, 18), krom, 0.034, r, z, 0, 0, PI / 2], [G.cyl(0.074, 0.074, 0.012, 18), krom, -0.034, r, z, 0, 0, PI / 2], [G.cyl(0.011, 0.011, 0.17, 8), krom, 0, r, z, 0, 0, PI / 2]);
  for (let i = 0; i < 28; i++) { const s = i % 2 ? 1 : -1, a = i / 28 * 2 * PI, b = a + (i % 4 < 2 ? 0.42 : -0.42); p.push([pipa([[s * 0.034, r + sin(a) * 0.066, z + cos(a) * 0.066], [0, r + sin(b) * R, z + cos(b) * R]], 0.0026, 1, 4), krom]); }
  tandai(p, awal, r, z, r);
}
export function bebekGeo(col) {
  const p = [], sayap = '#e9e4d6', jok = '#5a3a2a'; rodaJari(p, 0.29, 0.042, -0.6); rodaJari(p, 0.29, 0.038, 0.64);
  // rangka: tulang tunggal dari kepala setang turun ke tengah lalu naik ke bawah jok
  p.push([loft([[-0.2, 0.64, 0.055, 0.075], [-0.08, 0.565, 0.055, 0.075], [0.06, 0.555, 0.05, 0.065], [0.2, 0.64, 0.047, 0.065], [0.32, 0.76, 0.045, 0.07], [0.4, 0.85, 0.036, 0.06]].map((q) => [...q, 2.6])), col], [pipa([[0, 0.7, 0.42], [0, 0.96, 0.33]], 0.034, 2, 12), col]);
  // bodi belakang di bawah jok, menyambung ke sepatbor
  p.push([loft([[-0.99, 0.7, 0.05, 0.02], [-0.9, 0.7, 0.085, 0.045], [-0.7, 0.695, 0.105, 0.06], [-0.4, 0.68, 0.11, 0.075], [-0.2, 0.655, 0.09, 0.085], [-0.1, 0.625, 0.055, 0.06]].map((q) => [...q, 3])), col]);
  for (const s of [-1, 1]) p.push([loft([[-0.42, 0.545, 0.01, 0.04], [-0.36, 0.545, 0.022, 0.075], [-0.2, 0.54, 0.026, 0.085], [-0.08, 0.535, 0.012, 0.05]].map((q) => [...q, 3, s * 0.088])), col], [G.box(0.006, 0.022, 0.17, 0.002), krom, s * 0.116, 0.555, -0.24]);
  p.push([loft([[-0.42, 0.55, 0.05, 0.07], [-0.1, 0.55, 0.06, 0.08]].map((q) => [...q, 4])), hitam]);
  { const S = []; for (let i = 0; i <= 48; i++) { const t = i / 48, z = -0.94 + 0.83 * t, e = Math.min(1, t / 0.05, (1 - t) / 0.05), alur = t > 0.06 && t < 0.94 && i % 4 === 0 ? 0.008 : 0; S.push([z, 0.79 + 0.022 * (1 - t) ** 2 - 0.016 * sin(t * PI) - alur * 0.5, (0.105 + 0.022 * sin(t * PI * 0.9)) * (0.6 + 0.4 * Math.sqrt(e)), 0.05 * (0.45 + 0.55 * Math.sqrt(e)) - alur, 2.9]); } p.push([loft(S), jok], [loft([[-0.93, 0.752, 0.095, 0.012], [-0.5, 0.735, 0.122, 0.012], [-0.12, 0.742, 0.1, 0.012]].map((q) => [...q, 4])), hitam]); } // jok berjahit
  // mesin tidur: bak mesin, silinder bersirip ke depan, tutup bulat, karburator
  p.push([loft([[-0.2, 0.355, 0.05, 0.05], [-0.16, 0.355, 0.085, 0.085], [-0.02, 0.36, 0.095, 0.095], [0.07, 0.365, 0.075, 0.075], [0.1, 0.365, 0.045, 0.05]].map((q) => [...q, 3.2])), besi]);
  for (const s of [-1, 1]) p.push([G.cyl(0.068, 0.074, 0.03, 20), besi, s * 0.1, 0.36, -0.045, 0, 0, s * -PI / 2], [G.cyl(0.026, 0.026, 0.012, 14), krom, s * 0.118, 0.36, -0.045, 0, 0, PI / 2]);
  for (let i = 0; i < 6; i++) p.push([G.box(0.125 - (i > 3 ? 0.01 : 0), 0.115, 0.009, 0.004), besi, 0, 0.37, 0.115 + i * 0.019]); p.push([G.box(0.075, 0.075, 0.13, 0.01), hitam, 0, 0.37, 0.16], [loft([[0.222, 0.37, 0.058, 0.055], [0.262, 0.37, 0.054, 0.05], [0.276, 0.37, 0.036, 0.034]].map((q) => [...q, 3.4])), besi], [G.cyl(0.026, 0.03, 0.09, 12), hitam, 0, 0.46, 0.15, 0.25]);
  p.push([pipa([[0, 0.55, -0.02], [0, 0.43, -0.03]], 0.03, 1, 8), hitam]);
  // sayap pelindung kaki: menyatu di atas, dua lidah meruncing di samping mesin
  for (const s of [-1, 1]) p.push([loft([[0.24, 0.165, 0.012, 0.007, 0.2], [0.3, 0.18, 0.036, 0.013, 0.195], [0.42, 0.235, 0.062, 0.016, 0.182], [0.56, 0.3, 0.08, 0.018, 0.16], [0.7, 0.36, 0.094, 0.02, 0.125], [0.81, 0.4, 0.092, 0.021, 0.088], [0.885, 0.415, 0.07, 0.018, 0.055], [0.915, 0.418, 0.03, 0.01, 0.03]].map(([y, z, w, t, x]) => [y, z, w, t, 2.7, s * x]), { sumbu: 'y' }), sayap]);
  // garpu depan dengan selongsong, sepatbor, lampu bulat, spion
  garpu(p, 0.29, 0.64, 0.76, 0.46, 0.066); for (const s of [-1, 1]) p.push([loft([[0.46, 0.585, 0.022, 0.026], [0.6, 0.53, 0.026, 0.032], [0.76, 0.468, 0.026, 0.034]].map((q) => [...q, 2.6, s * 0.064]), { sumbu: 'y' }), col], [G.ball(0.024, 10), '#f0962e', s * 0.125, 0.87, 0.455, 0, 0, 0, 0.9, 0.9, 1.1]);
  p.push([G.box(0.15, 0.05, 0.06, 0.02), col, 0, 0.765, 0.465, -0.35], [pipa(busur(0.29, 0.64, 0.33, 28, 158, 12), 0.04, 18, 10), col, 0, 0, 0, 0, 0, 0, 1.3]);
  p.push([loft([[0.38, 0.955, 0.03, 0.03], [0.42, 0.955, 0.07, 0.07], [0.49, 0.95, 0.083, 0.083], [0.515, 0.95, 0.083, 0.083]].map((q) => [...q, 2])), col], [G.ring(0.081, 0.009), krom, 0, 0.95, 0.518], [G.ball(0.077, 20), lampu, 0, 0.95, 0.512, 0, 0, 0, 1, 1, 0.32], [G.cyl(0.042, 0.042, 0.02, 18), '#39424c', 0, 1.02, 0.355, 0.45], [G.ring(0.042, 0.006), krom, 0, 1.03, 0.36, 0.45 - PI / 2]);
  stang(p, DUDUK.bebek.supir.pos.stang, [0.98, 0.31], { warna: krom, tinggi: 0.2, naik: 0.02 });
  // buritan: sepatbor, lampu rem, pelat, gagang belakang, dua sokbreker, rumah rantai, lengan ayun
  p.push([pipa(busur(0.29, -0.6, 0.335, 62, 168, 12), 0.045, 16, 10), hitam, 0, 0, 0, 0, 0, 0, 1.35], [loft([[-1.03, 0.69, 0.035, 0.022], [-1.015, 0.69, 0.058, 0.036], [-0.96, 0.69, 0.062, 0.038]].map((q) => [...q, 3])), merah], [G.box(0.17, 0.09, 0.008, 0.003), '#16181c', 0, 0.565, -1.0, 0.18], [G.box(0.14, 0.024, 0.01, 0.003), '#f3f3ee', 0, 0.568, -1.006, 0.18]);
  p.push([pipa([[-0.1, 0.71, -0.74], [-0.115, 0.78, -0.93], [-0.075, 0.85, -1.01], [0.075, 0.85, -1.01], [0.115, 0.78, -0.93], [0.1, 0.71, -0.74]], 0.011, 22), hitam]);
  for (const s of [-1, 1]) {
    p.push([pipa([[s * 0.075, 0.29, -0.6], [s * 0.08, 0.34, -0.2]], 0.017, 2), hitam], [pipa([[s * 0.108, 0.3, -0.6], [s * 0.112, 0.47, -0.565]], 0.017, 1, 10), krom], [pipa([[s * 0.112, 0.46, -0.567], [s * 0.114, 0.655, -0.525]], 0.026, 1, 12), krom], [G.ball(0.022, 10), '#f0962e', s * 0.1, 0.665, -0.985]);
    for (let i = 0; i < 6; i++) p.push([G.ring(0.027, 0.0045), hitam, s * 0.113, 0.49 + i * 0.026, -0.562 + i * 0.0056, PI / 2 - 0.2]);
    p.push([G.caps(0.009, 0.16), besi, s * 0.13, 0.285, -0.04, 0, 0, PI / 2], [G.box(0.095, 0.022, 0.034, 0.008), karet, s * 0.205, 0.292, -0.04], [G.caps(0.008, 0.1), besi, s * 0.15, 0.325, -0.46, 0, 0, PI / 2], [G.box(0.08, 0.02, 0.032, 0.008), karet, s * 0.21, 0.33, -0.46]);
  }
  p.push([loft([[-0.68, 0.29, 0.008, 0.035], [-0.6, 0.295, 0.014, 0.062], [-0.4, 0.32, 0.014, 0.05], [-0.14, 0.355, 0.014, 0.062], [-0.08, 0.36, 0.008, 0.035]].map((q) => [...q, 3, 0.1])), hitam]);
  // knalpot panjang di sisi kanan
  p.push([pipa([[-0.02, 0.32, 0.225], [-0.04, 0.24, 0.23], [-0.1, 0.215, 0.12], [-0.135, 0.225, -0.1], [-0.145, 0.245, -0.36]], 0.017, 14, 10), krom], [loft([[-1.0, 0.325, 0.022, 0.022], [-0.97, 0.322, 0.036, 0.036], [-0.86, 0.31, 0.042, 0.042], [-0.46, 0.26, 0.04, 0.04], [-0.36, 0.247, 0.018, 0.018]].map((q) => [...q, 2, -0.152])), krom], [G.cyl(0.013, 0.013, 0.05, 10), hitam, -0.152, 0.328, -1.0, PI / 2]);
  return kilau(p, col);
}

/* standar samping: bagian terpisah di sisi kiri, turun saat parkir dan terlipat ke belakang saat dinaiki. x, y, z = engselnya di rangka.
   Motor yang diparkir rebah SANDAR ke kiri, jadi ujung standar dibuat menyentuh tanah pada kemiringan itu. */
export const SANDAR = 0.1;
export function standar(g, col, x = 0.09, y = 0.27, z = -0.12) {
  const h = y - (x + 0.145) * Math.tan(SANDAR) - 0.005, ujung = new THREE.Vector3(0.14, -h, 0.09), lama = g.userData.gerak;
  const m = new THREE.Mesh(kilau([[pipa([[0, 0, 0], [0.07, -h * 0.5, 0.055], [0.14, -h + 0.004, 0.09]], 0.012, 4), hitam], [G.box(0.05, 0.01, 0.06, 0.003), hitam, 0.145, -h, 0.092, 0, 0, SANDAR], [G.cyl(0.02, 0.02, 0.03, 10), besi, -0.005, 0, 0, 0, 0, PI / 2]], col), matMobil);
  const turun = new THREE.Quaternion(), lipat = new THREE.Quaternion().setFromUnitVectors(ujung.normalize(), new THREE.Vector3(0.05, -0.03, -0.3).normalize()); let k = 0;
  m.position.set(x, y, z); g.add(m); g.userData.sandar = SANDAR;
  g.userData.gerak = (dt, v, on) => { lama?.(dt, v, on); const t = on ? 1 : 0; if (k !== t) { k += Math.sign(t - k) * Math.min(Math.abs(t - k), dt * 4); m.quaternion.slerpQuaternions(turun, lipat, k); g.userData.sandar = SANDAR * (1 - k); } }; return g;
}

/* motor sport berfairing */
export function sportGeo(col) {
  const p = []; roda(p, 0.305, 0.06, -0.68, 6, 0, 1.3); roda(p, 0.3, 0.052, 0.7, 6);
  p.push([loft([[-0.2, 0.86, 0.09, 0.04], [-0.1, 0.89, 0.13, 0.085], [0.08, 0.925, 0.155, 0.105], [0.24, 0.92, 0.15, 0.1], [0.36, 0.87, 0.09, 0.07]].map((q) => [...q, 2.5])), col], [G.cyl(0.035, 0.035, 0.012, 14), krom, 0, 1.032, 0.1]);                                                   // tangki
  p.push([loft([[-0.52, 0.845, 0.1, 0.02], [-0.42, 0.835, 0.13, 0.03], [-0.25, 0.825, 0.12, 0.032], [-0.13, 0.84, 0.07, 0.025]].map((q) => [...q, 3])), karet], [loft([[-0.98, 1.03, 0.035, 0.02], [-0.86, 0.985, 0.075, 0.045], [-0.66, 0.92, 0.105, 0.065], [-0.46, 0.83, 0.12, 0.07], [-0.24, 0.76, 0.1, 0.06]].map((q) => [...q, 2.6])), col], [loft([[-0.84, 1.035, 0.06, 0.012], [-0.72, 1.0, 0.085, 0.024], [-0.58, 0.945, 0.09, 0.024]].map((q) => [...q, 3])), karet]);
  p.push([loft([[-0.99, 1.02, 0.03, 0.012], [-0.95, 1.01, 0.05, 0.022]].map((q) => [...q, 3])), merah]);
  p.push([loft([[-0.3, 0.52, 0.09, 0.12], [-0.1, 0.5, 0.13, 0.17], [0.2, 0.5, 0.13, 0.17], [0.34, 0.55, 0.1, 0.12]].map((q) => [...q, 4])), hitam], [G.cyl(0.075, 0.075, 0.3, 16), besi, 0, 0.44, -0.02, 0, 0, PI / 2], [G.box(0.1, 0.2, 0.17, 0.02), besi, 0, 0.64, 0.24, 0.3]);         // mesin
  for (const s of [-1, 1]) {
    p.push([loft([[-0.12, 0.34, 0.012, 0.05], [0.08, 0.42, 0.02, 0.14], [0.28, 0.56, 0.022, 0.21], [0.46, 0.72, 0.022, 0.18], [0.62, 0.82, 0.016, 0.09]].map((q, i) => [...q, 2.6, s * [0.13, 0.17, 0.185, 0.175, 0.13][i]])), col], [G.box(0.006, 0.05, 0.3, 0.002), '#f4f1e8', s * 0.205, 0.6, 0.3, -0.62]);
    p.push([pipa([[s * 0.08, 0.305, -0.68], [s * 0.1, 0.42, -0.4], [s * 0.1, 0.46, -0.2]], 0.026, 6), besi], [G.box(0.1, 0.018, 0.03, 0.006), krom, s * 0.2, 0.41, -0.33], [G.caps(0.01, 0.1), besi, s * 0.14, 0.41, -0.33, 0, 0, PI / 2], [G.box(0.08, 0.018, 0.03, 0.006), krom, s * 0.19, 0.51, -0.55], [pipa([[s * 0.1, 0.72, -0.4], [s * 0.15, 0.52, -0.54]], 0.01, 2), besi]);
    p.push([G.ball(0.075, 14), lampu, s * 0.075, 0.86, 0.735, 0.35, s * 0.4, s * 0.35, 1.05, 0.45, 0.5]);
  }
  p.push([loft([[0.4, 0.9, 0.13, 0.1], [0.55, 0.9, 0.17, 0.12], [0.68, 0.87, 0.15, 0.1], [0.78, 0.84, 0.085, 0.06], [0.84, 0.82, 0.03, 0.02]].map((q) => [...q, 2.4])), col], [loft([[0.42, 1.1, 0.09, 0.035], [0.5, 1.08, 0.125, 0.045], [0.6, 1.02, 0.13, 0.05], [0.7, 0.95, 0.1, 0.03]].map((q) => [...q, 2.2])), '#5b7f92'], [G.box(0.14, 0.05, 0.02, 0.006), '#39424c', 0, 1.02, 0.44, -0.5]);
  stang(p, DUDUK.sport.supir.pos.stang, [0.95, 0.42], { tinggi: 0.15, naik: 0.02 }); garpu(p, 0.3, 0.7, 0.92, 0.45, 0.08); p.kemudi.atas = false;
  p.push([pipa(busur(0.3, 0.7, 0.34, 25, 150), 0.045, 12, 10), col, 0, 0, 0, 0, 0, 0, 1.4], [pipa(busur(0.305, -0.68, 0.35, 70, 150), 0.03, 8, 8), hitam, 0, 0, 0, 0, 0, 0, 1.8], [G.box(0.16, 0.08, 0.01, 0.004), '#16181c', 0, 0.74, -0.96, 0.4]); knalpot(p, 0.44, -0.84, -0.42, 0.055, -0.17);
  return kilau(p, col);
}

/* skuter klasik bulat */
export function vespaGeo(col) {
  const p = [], krem = '#f1e8d2'; roda(p, 0.23, 0.048, -0.56, 5); roda(p, 0.23, 0.045, 0.66, 5); p.kemudi = { r: 0.23, z: 0.66, y1: 1.0, z1: 0.32 };
  p.push([loft([[-0.93, 0.62, 0.05, 0.08], [-0.86, 0.6, 0.13, 0.17], [-0.65, 0.58, 0.165, 0.2], [-0.4, 0.56, 0.16, 0.2], [-0.18, 0.5, 0.13, 0.17], [-0.06, 0.4, 0.1, 0.09]].map((q) => [...q, 2.6])), col]);
  for (const s of [-1, 1]) p.push([loft([[-0.92, 0.5, 0.02, 0.04], [-0.82, 0.5, 0.055, 0.12], [-0.6, 0.49, 0.075, 0.155], [-0.38, 0.48, 0.065, 0.14], [-0.2, 0.46, 0.02, 0.06]].map((q) => [...q, 2.1, s * 0.16])), col], [G.box(0.005, 0.012, 0.42, 0.002), krom, s * 0.238, 0.5, -0.6]);
  p.push([loft([[-0.14, 0.31, 0.16, 0.04], [0.1, 0.3, 0.2, 0.026], [0.32, 0.31, 0.19, 0.03]].map((q) => [...q, 5])), col], [G.box(0.26, 0.012, 0.32, 0.005), karet, 0, 0.332, 0.1]);
  p.push([loft([[0.28, 0.35, 0.16, 0.035], [0.45, 0.42, 0.24, 0.03], [0.65, 0.42, 0.25, 0.03], [0.82, 0.4, 0.2, 0.035], [0.93, 0.365, 0.1, 0.04]].map((q) => [...q, 2.8]), { sumbu: 'y' }), col], [loft([[0.4, 0.46, 0.02, 0.02], [0.62, 0.465, 0.036, 0.034], [0.85, 0.435, 0.03, 0.03]], { sumbu: 'y' }), krem]);
  p.push([loft([[-0.52, 0.81, 0.09, 0.035], [-0.42, 0.815, 0.145, 0.052], [-0.2, 0.795, 0.13, 0.05], [-0.09, 0.775, 0.06, 0.028]].map((q) => [...q, 2.6])), '#7c4a2d'], [loft([[-0.88, 0.835, 0.07, 0.03], [-0.78, 0.845, 0.135, 0.048], [-0.6, 0.835, 0.13, 0.048], [-0.52, 0.82, 0.07, 0.03]].map((q) => [...q, 2.6])), '#7c4a2d']);
  p.push([pipa([[0, 0.9, 0.38], [0, 1.02, 0.35]], 0.032, 3), col], [loft([[0.22, 1.055, 0.05, 0.04], [0.3, 1.06, 0.11, 0.055], [0.38, 1.06, 0.095, 0.075], [0.44, 1.06, 0.075, 0.072]].map((q) => [...q, 2.2])), col], [G.cyl(0.066, 0.066, 0.02, 20), lampu, 0, 1.06, 0.448, PI / 2], [G.ring(0.068, 0.009), krom, 0, 1.06, 0.45], [G.cyl(0.036, 0.036, 0.012, 16), '#39424c', 0, 1.115, 0.3, 0.25]);
  stang(p, DUDUK.vespa.supir.pos.stang, [1.04, 0.3], { warna: krom });
  p.push([pipa([[0.05, 0.23, 0.66], [0.06, 0.44, 0.6], [0.02, 0.6, 0.48]], 0.022, 6), col], [pipa(busur(0.23, 0.66, 0.262, 15, 165), 0.058, 14, 10), col, 0, 0, 0, 0, 0, 0, 1.35], [G.ball(0.05, 14), merah, 0, 0.66, -0.925, 0, 0, 0, 1.1, 0.7, 0.4], [G.box(0.17, 0.09, 0.012, 0.004), '#16181c', 0, 0.5, -0.94]);
  p.push([pipa([[-0.13, 0.82, -0.82], [-0.13, 0.9, -0.93], [0.13, 0.9, -0.93], [0.13, 0.82, -0.82]], 0.011, 14), krom]); knalpot(p, 0.24, -0.76, -0.42, 0.04, -0.12);
  return kilau(p, col);
}

/* becak motor: dua roda dan bangku penumpang di depan, separuh belakang motor bebek */
export function becakGeo(col) {
  const p = [], kursi = '#7c4a2d'; roda(p, 0.29, 0.05, -0.8, 6); p.sumbu = 1.8;
  p.push([loft([[-1.04, 0.74, 0.03, 0.03], [-0.95, 0.72, 0.09, 0.07], [-0.7, 0.68, 0.125, 0.11], [-0.4, 0.65, 0.12, 0.12], [-0.2, 0.62, 0.09, 0.09]].map((q) => [...q, 2.6])), col], [loft([[-1.0, 0.83, 0.07, 0.025], [-0.85, 0.835, 0.13, 0.045], [-0.5, 0.82, 0.135, 0.05], [-0.25, 0.8, 0.09, 0.04], [-0.16, 0.78, 0.04, 0.02]].map((q) => [...q, 2.8])), karet]);
  p.push([loft([[-0.55, 0.42, 0.07, 0.09], [-0.35, 0.42, 0.11, 0.12], [-0.12, 0.45, 0.1, 0.11], [0.02, 0.5, 0.06, 0.07]].map((q) => [...q, 3.5])), besi], [pipa([[0, 0.68, -0.3], [0, 0.56, -0.04], [0, 0.6, 0.2], [0, 0.72, 0.4]], 0.035, 10), hitam], [pipa([[0, 0.6, 0.2], [0, 0.9, 0.24], [0, 1.08, 0.2]], 0.024, 6), hitam]);
  for (const s of [-1, 1]) p.push([pipa([[s * 0.09, 0.29, -0.8], [s * 0.1, 0.38, -0.45]], 0.022, 3), hitam], [pipa([[s * 0.12, 0.33, -0.76], [s * 0.12, 0.68, -0.68]], 0.02, 3), krom], [G.box(0.11, 0.022, 0.04, 0.008), karet, s * 0.2, 0.35, -0.06], [G.caps(0.01, 0.14), besi, s * 0.13, 0.35, -0.06, 0, 0, PI / 2]);
  stang(p, DUDUK.becak.supir.pos.stang, [1.08, 0.2], { spion: 0 }); knalpot(p, 0.36, -1.02, -0.56, 0.042, -0.17);
  p.push([pipa(busur(0.29, -0.8, 0.335, 40, 175), 0.045, 12, 10), col, 0, 0, 0, 0, 0, 0, 1.4], [G.box(0.12, 0.05, 0.02, 0.008), merah, 0, 0.73, -1.05], [G.box(0.17, 0.09, 0.012, 0.004), '#16181c', 0, 0.56, -1.12]);
  // bak penumpang
  p.push([G.box(1.16, 0.07, 1.06, 0.03), col, 0, 0.52, 1.0], [G.box(1.14, 0.62, 0.05, 0.02), col, 0, 0.92, 0.5], [loft([[0.52, 0.76, 0.46, 0.05], [0.6, 0.79, 0.5, 0.075], [1.0, 0.79, 0.5, 0.075], [1.1, 0.76, 0.46, 0.05]].map((q) => [...q, 6])), kursi], [loft([[0.8, 0.6, 0.46, 0.03], [0.88, 0.59, 0.5, 0.055], [1.2, 0.56, 0.5, 0.055], [1.28, 0.55, 0.46, 0.03]].map((q) => [...q, 6]), { sumbu: 'y' }), kursi], [G.box(1.0, 0.3, 0.04, 0.02), kursi, 0, 0.67, 1.12], [G.box(1.1, 0.34, 0.04, 0.02), '#f1e8d2', 0, 0.7, 1.52], [G.box(0.9, 0.1, 0.02, 0.01), col, 0, 0.72, 1.545]);
  p.push([loft([[0.3, 2.02, 0.6, 0.012], [0.55, 2.12, 0.62, 0.016], [1.05, 2.16, 0.63, 0.016], [1.5, 2.12, 0.62, 0.016], [1.72, 2.02, 0.6, 0.012]].map((q) => [...q, 8])), '#e0a437'], [G.box(1.2, 0.12, 0.012, 0.005), '#d24f35', 0, 1.97, 1.72], [G.box(1.2, 0.12, 0.012, 0.005), '#d24f35', 0, 1.97, 0.3]);
  for (const s of [-1, 1]) {
    p.push([loft([[0.5, 0.86, 0.018, 0.22], [0.7, 0.78, 0.02, 0.26], [1.2, 0.72, 0.02, 0.2], [1.5, 0.68, 0.018, 0.16]].map((q) => [...q, 4, s * 0.575])), col], [pipa([[s * 0.575, 1.08, 0.5], [s * 0.6, 1.03, 0.8], [s * 0.585, 0.94, 1.2]], 0.018, 8), krom], [pipa([[s * 0.56, 0.9, 0.5], [s * 0.56, 1.5, 0.48], [s * 0.57, 2.1, 0.5]], 0.014, 6), krom], [pipa([[s * 0.56, 0.7, 1.52], [s * 0.56, 1.4, 1.54], [s * 0.57, 2.1, 1.5]], 0.014, 6), krom]);
    const awal = p.length; p.push([G.ring(0.325, 0.026), karet, s * 0.7, 0.35, 1.0, 0, PI / 2], [G.ring(0.292, 0.01), krom, s * 0.7, 0.35, 1.0, 0, PI / 2], [G.cyl(0.035, 0.035, 0.12, 12), krom, s * 0.7, 0.35, 1.0, 0, 0, PI / 2], [pipa(busur(0.35, 1.0, 0.375, 10, 170), 0.03, 14, 8), col, s * 0.7, 0, 0, 0, 0, 0, 1.4]); const spat = p.length - 1;
    for (let i = 0; i < 9; i++) p.push([G.cyl(0.0035, 0.0035, 0.58, 5), krom, s * 0.7, 0.35, 1.0, i * PI / 9]);
    for (let i = awal; i < p.length; i++) p[i].poros = { y: 0.35, z: 1.0, r: i === spat ? 0 : 0.35, setir: 1, px: s * 0.7 }; // tiap roda depan membelok di porosnya sendiri
  }
  p.push([G.cyl(0.018, 0.018, 1.36, 8), besi, 0, 0.35, 1.0, 0, 0, PI / 2], [G.ball(0.07, 14), lampu, 0, 0.84, 1.56, 0, 0, 0, 1, 1, 0.5]);
  return kilau(p, col);
}
