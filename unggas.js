/* =========================================================
   Dolan Kediri - unggas: merpati (badan, sayap terlipat + kaki, sayap terbentang) dan ayam.
   Semua menghadap +z. Merpati: y = 0 di telapak kaki, panjang 0,4 satuan. Ayam: titik nol di sendi badan, kepala dan kaki.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
import { loft } from './lengkung.js?v=1.13.0';
const { PI, sin, cos, min } = Math;
const ABU = '#a3adbb', MUDA = '#c3cad3', GELAP = '#4c5563', ARANG = '#343b46', KAKI = '#c9524a';

const jari = (x, y, z, p, r, c) => [-0.55, 0, 0.55, PI].map((a) => { const l = a === PI ? p * 0.6 : p; return [new THREE.CylinderGeometry(r * 0.5, r, l, 5), c, x + sin(a) * l * 0.5, y, z + cos(a) * l * 0.5, PI / 2, 0, -a]; });

export function badanMerpati() {
  const p = [
    [loft([[-0.17, 0.112, 0.014, 0.008], [-0.11, 0.114, 0.042, 0.03], [-0.04, 0.12, 0.064, 0.054], [0.03, 0.132, 0.067, 0.063], [0.085, 0.15, 0.048, 0.055], [0.115, 0.165, 0.018, 0.028]], { seg: 12, sub: 2, warna: (x, y) => (y > 0.135 ? ABU : MUDA) }), ABU],
    // leher naik ke kepala: hijau lalu ungu mengilap di leher, kepala abu tua
    [loft([[0.12, 0.07, 0.044, 0.046], [0.155, 0.088, 0.04, 0.04], [0.19, 0.105, 0.029, 0.03], [0.22, 0.115, 0.026, 0.03], [0.243, 0.12, 0.025, 0.031], [0.26, 0.119, 0.016, 0.02], [0.266, 0.117, 0.003, 0.004]], { sumbu: 'y', seg: 10, sub: 2, warna: (x, y) => (y < 0.135 ? ABU : y < 0.165 ? '#7d6a8c' : y < 0.2 ? '#4f8272' : '#667385') }), ABU],
    [loft([[-0.285, 0.098, 0.05, 0.003, 5], [-0.24, 0.101, 0.046, 0.005, 5], [-0.17, 0.108, 0.034, 0.008, 4], [-0.12, 0.114, 0.026, 0.012, 3]], { seg: 10, sub: 4, warna: (x, y, z) => (z < -0.245 ? ARANG : ABU) }), ABU], // ekor bergaris gelap di ujung
    [new THREE.ConeGeometry(0.0085, 0.036, 8), '#4a4548', 0, 0.234, 0.163, PI / 2 + 0.2], [G.ball(0.0085, 8), '#efece6', 0, 0.242, 0.149],
  ];
  for (const s of [-1, 1]) {
    p.push([G.ball(0.0055, 8), '#d9772a', s * 0.0215, 0.246, 0.131], [G.ball(0.0036, 6), '#17181b', s * 0.0252, 0.246, 0.133]);
  }
  return merge(p);
}

// bulu sayap: pangkal abu muda, dua garis gelap, ujung arang
const garis = (z) => (z < -0.135 ? ARANG : (z < -0.045 && z > -0.062) || (z < -0.088 && z > -0.107) ? GELAP : MUDA);
// kaki ikut mesh ini, jadi hilang (terlipat ke perut) begitu terbang
export const sayapLipat = () => merge([-1, 1].flatMap((s) => [[loft([[0.082, 0.143, 0.005, 0.014, 2.2, s * 0.045], [0.05, 0.138, 0.011, 0.038, 2.2, s * 0.058], [-0.02, 0.13, 0.012, 0.045, 2.2, s * 0.06], [-0.09, 0.123, 0.012, 0.034, 2.2, s * 0.046], [-0.16, 0.121, 0.008, 0.016, 2.2, s * 0.03], [-0.245, 0.113, 0.003, 0.005, 2.2, s * 0.016]], { seg: 10, sub: 8, warna: (x, y, z) => garis(z) }), MUDA],
  [G.cyl(0.006, 0.005, 0.07, 5), KAKI, s * 0.026, 0.036, 0.008], [G.ball(0.017, 6), MUDA, s * 0.027, 0.073, 0.004, 0, 0, 0, 1, 1.3, 1.1], ...jari(s * 0.026, 0.004, 0.008, 0.034, 0.0035, KAKI)]));

/* satu sayap terbentang, engsel di x = 0; s = 1 ke +x, -1 ke -x. Tepi depan menekuk di pergelangan, tepi belakang bergerigi bulu */
export function sayapBentang(s) {
  const U = 28, V = 6, pos = [], idx = [], col = [], c = new THREE.Color();
  for (const bawah of [0, 1]) for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
    const u = i / U, v = j / V, depan = 0.045 + 0.04 * sin(min(1, u / 0.9) * PI) - 0.13 * u ** 3, lebar = 0.135 * (1 - u ** 3) + 0.012 - (i % 4 === 0 ? 0.014 * (0.4 + u) : 0);
    pos.push(s * (u * 0.33 + v * u * 0.012), 0.022 * sin(u * PI) + 0.014 * sin(v * PI) * (1 - u) - bawah * 0.003, depan - lebar * v);
    c.set(bawah ? (u > 0.75 || v > 0.9 ? '#8d95a1' : '#dfe3e8') : u > 0.72 || v > 0.92 ? ARANG : u < 0.55 && (j === 3 || j === 5) ? GELAP : MUDA); col.push(c.r, c.g, c.b);
  }
  const n = (U + 1) * (V + 1);
  for (const b of [0, 1]) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = b * n + i * (V + 1) + j, d = a + V + 1, balik = (s > 0) === !b; balik ? idx.push(a, d, a + 1, a + 1, d, d + 1) : idx.push(a, a + 1, d, a + 1, d + 1, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- ayam: c = warna bulu, anak = anak ayam (tanpa jengger, ekor pendek) ---------- */
const gelap = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
export function badanAyam(c, anak) {
  const tua = gelap(c, 0.72), p = [[loft([[-0.165, 0.06, 0.018, 0.022], [-0.13, 0.045, 0.06, 0.06], [-0.07, 0.01, 0.098, 0.094], [0, -0.01, 0.11, 0.105], [0.07, 0.005, 0.095, 0.1], [0.12, 0.035, 0.062, 0.075], [0.15, 0.055, 0.02, 0.03]], { seg: 14 }), c]];
  if (anak) return merge(p);
  for (const s of [-1, 1]) {
    p.push([loft([[0.085, 0.03, 0.008, 0.02, 2.2, s * 0.088], [0.045, 0.02, 0.018, 0.055, 2.2, s * 0.1], [-0.02, 0.005, 0.02, 0.064, 2.2, s * 0.107], [-0.08, 0, 0.015, 0.045, 2.2, s * 0.095], [-0.14, 0.015, 0.006, 0.014, 2.2, s * 0.07]], { seg: 10, sub: 5, warna: (x, y, z) => (z < -0.09 || (z < -0.028 && z > -0.045) ? tua : c) }), c]); // sayap menempel, ujung bulunya lebih gelap
    p.push([G.ball(0.036, 8), c, s * 0.05, -0.085, 0, 0, 0, 0, 1, 1.2, 1.1]);
  }
  [[0, 0.25, 0], [0.018, 0.23, 0.02], [-0.018, 0.23, 0.02], [0.034, 0.19, 0.03], [-0.034, 0.19, 0.03]].forEach(([x, t, m]) => p.push([loft([[0.03, -0.115, 0.012, 0.03, 2.2, x * 0.6], [t * 0.5, -0.155 + m * 0.3, 0.011, 0.034, 2.2, x], [t * 0.85, -0.2 + m, 0.008, 0.026, 2.2, x * 1.2], [t, -0.235 + m, 0.003, 0.008, 2.2, x * 1.3]], { sumbu: 'y', seg: 8 }), '#33453c'])); // ekor melengkung ke belakang
  return merge(p);
}
export function kepalaAyam(c, anak) {
  const p = [[loft([[-0.045, -0.03, 0.062, 0.062], [0.01, -0.012, 0.05, 0.05], [0.07, 0.008, 0.034, 0.036], [0.115, 0.018, 0.036, 0.042], [0.15, 0.02, 0.033, 0.038], [0.178, 0.016, 0.012, 0.014]], { sumbu: 'y', seg: 12 }), c], [new THREE.ConeGeometry(0.014, 0.045, 8), '#e39a35', 0, 0.122, 0.075, PI / 2 + 0.2]];
  for (const s of [-1, 1]) { p.push([G.ball(0.0085, 8), '#e39a35', s * 0.031, 0.137, 0.036], [G.ball(0.006, 6), '#1c1a19', s * 0.0365, 0.137, 0.038]); if (!anak) p.push([G.ball(0.014, 8), '#c9302a', s * 0.012, 0.088, 0.057, 0, 0, 0, 0.6, 1.5, 0.8]); }
  if (!anak) for (const [y, z, r] of [[0.178, 0.045, 0.016], [0.19, 0.022, 0.02], [0.186, -0.003, 0.019], [0.172, -0.022, 0.014]]) p.push([G.ball(r, 8), '#c9302a', 0, y, z, 0, 0, 0, 0.35, 1.25, 0.85]);
  return merge(p);
}
export const kakiAyam = (s) => merge([[G.cyl(0.009, 0.008, 0.14, 6), '#dc9a3c', s * 0.05, -0.08, 0], ...jari(s * 0.05, -0.148, 0, 0.06, 0.007, '#dc9a3c')]);
