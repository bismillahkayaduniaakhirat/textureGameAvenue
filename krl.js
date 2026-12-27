/* =========================================================
   Dolan Kediri - KRL: kereta listrik komuter baja tahan karat bergaris merah, kabin di dua ujung, pantograf di atap.
   Rel Kediri yang asli tidak berlistrik; rangkaian ini hiburan game, bergantian dengan kereta diesel. Tanpa logo atau nomor asli.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.11.0';
import { mat, tarikZ, tarikX, cermin, bogie } from './kereta.js?v=1.11.0';
import { pipa } from './lengkung.js?v=1.11.0';
const { PI } = Math, BAJA = '#c9cdd0', RUSUK = '#b3b8bc', MERAH = '#c4202a', KELABU = '#5a6068', GELAP = '#1d2026', KACA = '#232d36', KUNING = '#f0c02c', PINTU = '#d9dcde';
const L = 14.4;

function badan(p, z0, z1, pintu) { // dinding, atap, jendela dan pintu geser dari z0 sampai z1
  const D = z1 - z0, m = (z0 + z1) / 2, dekatPintu = (z, r) => pintu.some((q) => Math.abs(q - z) < r);
  p.push([tarikZ(cermin([[0, 3.74], [0.62, 3.7], [1.08, 3.54], [1.32, 3.24], [1.4, 2.9], [1.4, 1.4], [1.34, 1.06]]), D, 0.03).translate(0, 0, m), BAJA], [tarikZ(cermin([[0, 3.755], [0.62, 3.715], [1.09, 3.552], [1.2, 3.42]]), D - 0.06, 0.02).translate(0, 0, m), '#8f959a'], [G.box(2.5, 0.14, D - 0.2, 0.03), GELAP, 0, 1.06, m]);
  for (const s of [-1, 1]) {
    p.push([G.flat(0.02, 0.17, D - 0.04), MERAH, s * 1.4, 1.98, m], [G.flat(0.02, 0.06, D - 0.04), KELABU, s * 1.4, 1.84, m], [G.flat(0.02, 0.12, D - 0.04), MERAH, s * 1.362, 3.13, m, 0, 0, s * 0.24]);
    for (let i = 0; i < 4; i++) p.push([G.flat(0.022, 0.018, D - 0.06), RUSUK, s * 1.4, 1.26 + i * 0.14, m]);
    for (const z of pintu) {
      p.push([G.box(0.03, 2.02, 1.36, 0.01), '#7b8187', s * 1.392, 2.13, z]);
      for (const q of [-0.33, 0.33]) p.push([G.box(0.05, 1.96, 0.64, 0.015), PINTU, s * 1.39, 2.12, z + q], [G.box(0.056, 0.78, 0.44, 0.03), KACA, s * 1.392, 2.55, z + q], [G.flat(0.058, 0.17, 0.62), MERAH, s * 1.389, 1.98, z + q]);
      p.push([G.box(0.07, 0.05, 1.4, 0.015), KELABU, s * 1.4, 1.1, z], [G.box(0.04, 0.07, 0.1, 0.01), KUNING, s * 1.392, 3.2, z, 0, 0, s * 0.24]);
    }
    for (let z = z0 + 0.75; z < z1 - 0.6; z += 0.55) { if (dekatPintu(z, 1.18)) continue; p.push([G.box(0.045, 0.82, 0.5, 0.03), KACA, s * 1.392, 2.55, z], [G.flat(0.047, 0.025, 0.46), '#8d949a', s * 1.394, 2.76, z]); }
  }
}
const pendingin = (p, z) => { p.push([G.box(1.75, 0.3, 2.5, 0.1), '#a5abb0', 0, 3.84, z]); for (const q of [-0.62, 0.62]) p.push([G.cyl(0.42, 0.42, 0.03, 20), KELABU, 0, 4.0, z + q]); for (let i = -3; i <= 3; i++) p.push([G.flat(1.78, 0.03, 0.06), KELABU, 0, 3.86, z + i * 0.32]); };
const kolong = (p) => { bogie(p, 4.9, [-0.95, 0.95]); bogie(p, -4.9, [-0.95, 0.95]); p.push([G.box(2.2, 0.5, 2.4, 0.06), KELABU, 0, 0.8, 1.2], [G.box(1.9, 0.44, 1.7, 0.06), '#474c53', 0, 0.84, -1.5]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.push([G.flat(0.02, 0.32, 0.05), GELAP, s * 1.105, 0.82, 0.4 + i * 0.32]); };
const lorong = (p, z) => { const s = Math.sign(z); p.push([G.box(1.16, 2.2, 0.36, 0.05), GELAP, 0, 2.16, z + s * 0.16], [G.box(1.24, 2.28, 0.05, 0.02), KELABU, 0, 2.16, z + s * 0.03], [G.box(0.28, 0.24, 0.6, 0.05), GELAP, 0, 0.98, z + s * 0.2]); };
function pantograf(p, z) { // lengan tunggal terlipat ke atas, kepala geser di puncak
  for (const x of [-0.5, 0.5]) for (const q of [-0.55, 0.55]) p.push([G.cyl(0.05, 0.08, 0.2, 10), '#8a4a34', x, 3.82, z + q]);
  const t = (P, r, c = MERAH) => p.push([pipa(P, r, 1, 8), c]); for (const x of [-0.5, 0.5]) t([[x, 3.94, z - 0.62], [x, 3.94, z + 0.62]], 0.03); for (const q of [-0.6, 0.6]) t([[-0.52, 3.94, z + q], [0.52, 3.94, z + q]], 0.03);
  t([[0, 3.96, z - 0.5], [0, 4.36, z + 0.7]], 0.045); t([[0.1, 3.96, z - 0.3], [0.05, 4.32, z + 0.72]], 0.018, KELABU); for (const x of [-1, 1]) t([[0, 4.36, z + 0.7], [x * 0.3, 4.86, z - 0.42]], 0.026); t([[-0.32, 4.86, z - 0.42], [0.32, 4.86, z - 0.42]], 0.022);
  for (const q of [-0.16, 0.12]) p.push([pipa([[-0.86, 4.78, z - 0.42 + q], [-0.66, 4.93, z - 0.42 + q], [0.66, 4.93, z - 0.42 + q], [0.86, 4.78, z - 0.42 + q]], 0.022, 14, 7), GELAP]); for (const x of [-0.45, 0.45]) t([[x, 4.92, z - 0.6], [x, 4.92, z - 0.28]], 0.014, KELABU);
}
export function krlTengah(panto = false) {
  const p = []; kolong(p); badan(p, -L / 2, L / 2, [-5.1, -1.7, 1.7, 5.1]); lorong(p, L / 2); lorong(p, -L / 2);
  if (panto) { pantograf(p, 4.4); pendingin(p, 0.6); pendingin(p, -3.8); } else { pendingin(p, -3.6); pendingin(p, 3.6); }
  return new THREE.Mesh(merge(p), mat);
}
export function krlKabin() { // hidung di +z
  const p = [], z = 5.7; kolong(p); badan(p, -L / 2, z, [-5.1, -1.7, 1.7]); lorong(p, -L / 2); pendingin(p, -3.6); pendingin(p, 1.4);
  const muka = [[z - 0.02, 1.06], [7.0, 1.06], [7.16, 1.35], [7.16, 1.95], [6.98, 2.3], [6.5, 3.36], [6.2, 3.66], [z - 0.02, 3.72]];
  p.push([tarikX(muka, 2.76, 0.14), BAJA], [tarikX([[z, 1.35], [7.17, 1.35], [7.175, 1.9], [7.1, 2.08], [z, 2.08]], 2.79, 0.12), MERAH], [tarikX([[z, 1.08], [7.02, 1.08], [7.14, 1.3], [z, 1.3]], 2.79, 0.1), KELABU]);
  /* kaca depan lebar berbingkai hitam, penyeka, papan tujuan */
  p.push([G.box(2.42, 1.2, 0.06, 0.03).rotateX(-0.425).translate(0, 2.76, 6.79), GELAP]); for (const x of [-0.6, 0.6]) p.push([G.box(1.12, 0.94, 0.05, 0.04).rotateX(-0.425).translate(x, 2.69, 6.85), KACA], [G.flat(0.03, 0.66, 0.02).rotateZ(x * 0.4).rotateX(-0.425).translate(x, 2.58, 6.91), '#0d0f12']);
  p.push([G.box(1.3, 0.2, 0.05, 0.02).rotateX(-0.6).translate(0, 3.4, 6.5), GELAP], [G.flat(1.1, 0.11, 0.05).rotateX(-0.6).translate(0, 3.405, 6.515), '#ffb347']);
  for (const x of [-1, 1]) {
    p.push([G.box(0.52, 0.26, 0.08, 0.05), GELAP, x * 0.94, 1.66, 7.15], [G.cyl(0.095, 0.095, 0.06, 18), '#fff6d8', x * 1.05, 1.66, 7.19, PI / 2], [G.cyl(0.07, 0.07, 0.06, 16), '#e0342c', x * 0.81, 1.66, 7.19, PI / 2]);
    p.push([G.box(0.05, 0.72, 0.62, 0.03), KACA, x * 1.37, 2.62, 6.18], [G.box(0.04, 1.96, 0.02, 0.005), KELABU, x * 1.385, 2.1, 5.76], [G.cyl(0.017, 0.017, 1.0, 8), '#8f959b', x * 1.44, 2.05, 5.6], [G.box(0.3, 0.05, 0.5, 0.02), KELABU, x * 1.24, 0.7, 5.7]);
    p.push([pipa([[x * 1.36, 2.95, 6.3], [x * 1.62, 2.98, 6.42]], 0.014, 1, 6), GELAP], [G.box(0.05, 0.34, 0.2, 0.02), GELAP, x * 1.64, 2.86, 6.44]);
  }
  p.push([G.box(2.3, 0.4, 0.12, 0.04), GELAP, 0, 0.86, 7.02], [tarikX([[6.75, 0.24], [7.2, 0.24], [7.06, 0.7], [6.75, 0.7]], 2.2, 0.03), KELABU], [G.box(0.34, 0.3, 0.44, 0.05), '#33373d', 0, 0.94, 7.2]);
  return new THREE.Mesh(merge(p), mat);
}
export function rangkaianKRL(n = 6) { // kabin, gerbong tengah, kabin terbalik
  return Array.from({ length: n }, (_, i) => { const ujung = i === 0 || i === n - 1, g = ujung ? krlKabin() : krlTengah(i === 1 || i === n - 2); g.userData.balik = i === n - 1; return g; });
}
