/* =========================================================
   Dolan Kediri - kucing: seukuran kucing kampung sungguhan, badan mulus, kaki berruas, ekor berbuku.
   buatKucing(corak) -> { group, gerak(dt, v, duduk 0..1, tengok) }; dipakai kucing jalanan (hidup.js) dan tokoh misi (misi.js).
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat } from './bentuk.js?v=1.13.0';
import { loft, pipa } from './lengkung.js?v=1.13.0';
const { sin, cos, PI, max, min, abs, exp } = Math, bahan = propMat(); bahan.userData.solid = true;
const campur = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), max(0, min(1, t))).getHexString();
/* corak: dasar, loreng (garis), putih (dada, perut, kaki), mata */
export const CORAK = {
  oranye: { dasar: '#d98a42', gelap: '#b0601f', loreng: 1, putih: '#f6ecdc', mata: '#c79a2c' },
  abu: { dasar: '#8b8378', gelap: '#46403a', loreng: 1, putih: '#e9e3d8', mata: '#8fae4c' },
  hitamputih: { dasar: '#2f2c2d', gelap: '#1f1d1e', loreng: 0, putih: '#f4f1ea', mata: '#b9b542' },
  telon: { dasar: '#f1eadc', gelap: '#c5793a', loreng: 0, belang: '#3a3230', putih: '#f7f2e8', mata: '#a9a83c' },
};
const bising = (x, y, z) => sin(x * 41 + 1.3) * sin(z * 27 + y * 19) + sin(z * 13 - x * 17 + 2) * 0.7;

export function buatKucing(corak = CORAK.oranye, skala = 1.15) {
  const c = corak, telinga = c.dasar, g = new THREE.Group(), M = (parts) => { const m = new THREE.Mesh(merge(parts), bahan); m.castShadow = true; return m; }, grup = (o, x, y, z) => { const q = new THREE.Group(); q.position.set(x, y, z); o.add(q); return q; };
  const bulu = (x, y, z, s = 1) => { let w = c.dasar; if (c.loreng) w = campur(w, c.gelap, (sin(z * 105 * s + abs(x) * 38 + y * 22) > 0.35 ? 0.62 : 0) * min(1, 0.55 + y * 2)); else if (c.belang) { const n = bising(x, y, z); w = n > 0.55 ? c.gelap : n < -0.7 ? c.belang : w; } return w; };
  const badan = grup(g, 0, 0.19, -0.12); // poros di pinggul
  const kulit = (x, y, z, nx, ny) => campur(bulu(x, y, z), c.putih, ny < -0.35 || (z > 0.255 && y < 0.03) ? 0.95 : 0);
  badan.add(M([[loft([[-0.085, 0.012, 0.012, 0.014], [-0.065, 0.01, 0.036, 0.042], [-0.02, 0.008, 0.05, 0.058], [0.05, 0.006, 0.05, 0.056], [0.12, 0.002, 0.051, 0.058], [0.19, 0.002, 0.052, 0.064], [0.245, 0.008, 0.047, 0.06], [0.285, 0.03, 0.034, 0.045], [0.305, 0.045, 0.02, 0.028]], { seg: 20, warna: kulit }), c.dasar]]));
  const leher = grup(badan, 0, 0.035, 0.265); leher.add(M([[loft([[-0.03, -0.005, 0.03, 0.036], [0.01, 0.012, 0.034, 0.038], [0.05, 0.038, 0.033, 0.036], [0.08, 0.055, 0.028, 0.03]], { warna: (x, y, z) => campur(bulu(x, y, z), c.putih, y < 0.005 ? 0.95 : 0) }), c.dasar]]));
  const kepala = grup(leher, 0, 0.058, 0.075), muka = [];
  muka.push([loft([[-0.05, 0.004, 0.014, 0.014], [-0.036, 0.006, 0.037, 0.035], [-0.008, 0.006, 0.05, 0.043], [0.018, 0.002, 0.049, 0.04], [0.036, -0.004, 0.038, 0.031], [0.05, -0.012, 0.024, 0.019], [0.058, -0.014, 0.01, 0.009]], { seg: 22, warna: (x, y, z) => campur(c.loreng && y > 0.02 && z > -0.03 ? (sin(x * 420) > 0.45 ? c.gelap : c.dasar) : bulu(x, y, z), c.putih, (z > 0.03 && y < 0.002) || (z > 0.024 && abs(x) < 0.008 + max(0, 0.02 - y) * 0.3 && !c.loreng) || y < -0.026 ? 0.95 : 0) }), c.dasar]);
  for (const s of [-1, 1]) {
    muka.push([G.ball(0.0145, 12), c.putih, s * 0.0105, -0.0195, 0.05, 0, 0, 0, 1.05, 0.8, 0.9]);
    muka.push([G.ball(0.0128, 16), c.mata, s * 0.0235, 0.0085, 0.0335, 0, s * 0.42, s * 0.12, 1.08, 0.92, 0.55], [G.ball(0.0078, 12), '#100e0d', s * 0.0247, 0.0085, 0.0372, 0, s * 0.42, 0, 0.62, 1.18, 0.5], [G.ball(0.0022, 6), '#ffffff', s * 0.0225, 0.0125, 0.0412], [pipa([[s * 0.011, 0.0065, 0.0405], [s * 0.0225, 0.0205, 0.0395], [s * 0.0365, 0.014, 0.0285]], 0.0021, 8, 5), c.gelap]);
    const t = (w, d, x, z) => { const q = new THREE.ConeGeometry(w, d, 18, 4); q.scale(1, 1, 0.42); return [q, x, s * 0.031, 0.056, z, -0.12, s * 0.3, -s * 0.24]; };
    muka.push(t(0.0205, 0.046, telinga, -0.01)); { const q = t(0.0135, 0.034, '#d8a294', -0.0052); q[3] -= 0.003; muka.push(q); }
    for (const [a, b] of [[0.012, 0.05], [0.003, 0.055], [-0.006, 0.05]]) muka.push([pipa([[s * 0.016, -0.018 + a * 0.3, 0.056], [s * (0.016 + b * 0.55), -0.014 + a, 0.053], [s * (0.016 + b), -0.018 + a * 1.4, 0.04]], 0.00055, 5, 4), '#f3f0ea']);
  }
  muka.push([G.ball(0.0062, 10), '#c97f78', 0, -0.0085, 0.0605, 0, 0, 0, 1.15, 0.75, 0.7], [G.ball(0.011, 10), c.putih, 0, -0.03, 0.043, 0, 0, 0, 1, 0.7, 1], [pipa([[-0.009, -0.0275, 0.0595], [0, -0.0235, 0.0635], [0.009, -0.0275, 0.0595]], 0.0011, 6, 4), '#6b4038']); kepala.add(M(muka));
  // kaki depan menggantung di badan, kaki belakang di pinggul
  const kaki = [], cakar = (q, y, z) => { const p = [[loft([[z - 0.016, y + 0.011, 0.01, 0.011], [z - 0.004, y + 0.0105, 0.0145, 0.0115], [z + 0.014, y + 0.009, 0.0165, 0.0095], [z + 0.026, y + 0.007, 0.011, 0.0065]]), c.putih]]; for (const s of [-1, 0, 1]) p.push([G.ball(0.0062, 8), c.putih, s * 0.0088, y + 0.0068, z + 0.0245 - abs(s) * 0.003]); q.push(...p); };
  const kelabu = (x, y, z) => bulu(x, y * 1.6, y * 0.6 + z);
  for (const s of [1, -1]) { const a = grup(badan, s * 0.034, -0.012, 0.225), b = grup(a, 0, -0.082, -0.004), q = []; a.add(M([[loft([[0.035, 0, 0.012, 0.02], [0.012, 0, 0.02, 0.032], [-0.035, 0, 0.0175, 0.022], [-0.075, -0.002, 0.013, 0.0145], [-0.09, -0.004, 0.0115, 0.0125]], { sumbu: 'y', warna: kelabu }), c.dasar]])); q.push([loft([[0.008, 0, 0.0115, 0.0125], [-0.03, 0.001, 0.0105, 0.0115], [-0.072, 0.002, 0.0098, 0.0108], [-0.086, 0.003, 0.011, 0.012]], { sumbu: 'y', warna: (x, y, z) => (y < -0.03 ? c.putih : kelabu(x, y, z)) }), c.dasar]); cakar(q, -0.0955, 0.006); b.add(M(q)); kaki.push([a, b]); }
  const pinggul = grup(g, 0, 0.19, -0.12);
  for (const s of [1, -1]) { const a = grup(pinggul, s * 0.036, -0.005, 0), b = grup(a, 0, -0.078, 0.022), q = []; a.add(M([[loft([[0.038, -0.008, 0.012, 0.022], [0.015, -0.006, 0.0225, 0.042], [-0.025, 0.002, 0.0235, 0.041], [-0.06, 0.014, 0.0175, 0.026], [-0.088, 0.022, 0.013, 0.016]], { sumbu: 'y', warna: kelabu }), c.dasar]])); q.push([loft([[0.01, 0, 0.0125, 0.0155], [-0.02, -0.014, 0.0115, 0.0155], [-0.045, -0.034, 0.0092, 0.0125], [-0.058, -0.038, 0.009, 0.0115], [-0.085, -0.032, 0.0092, 0.0105], [-0.1, -0.028, 0.0105, 0.0115]], { sumbu: 'y', warna: (x, y, z) => (y < -0.055 ? c.putih : kelabu(x, y, z)) }), c.dasar]); cakar(q, -0.107, -0.024); b.add(M(q)); kaki.push([a, b]); }
  const ekor = []; { let q = grup(badan, 0, 0.026, -0.072); for (let i = 0; i < 9; i++) { const r = 0.0135 - i * 0.0007, m = M([[loft([[-0.04, 0, r * 0.86, r * 0.86], [-0.02, 0, r, r], [0.006, 0, r * 0.9, r * 0.9]].map((e) => (i === 8 ? [e[0] * 0.9, 0, e[0] < -0.03 ? r * 0.35 : e[2], e[0] < -0.03 ? r * 0.35 : e[3]] : e)), { seg: 10, sub: 2 }), c.loreng ? (i % 2 ? c.gelap : c.dasar) : i > 6 ? c.putih : c.belang || c.dasar]]); q.add(m); ekor.push(q); q = grup(q, 0, 0, -0.034); } }
  g.scale.setScalar(skala); let f = Math.random() * 6, T = Math.random() * 9, D = 0, V = 0;
  return { group: g, gerak(dt, v = 0, duduk = 0, tengok = 0) {
    T += dt; V += (v - V) * (1 - exp(-8 * dt)); D += (duduk - D) * (1 - exp(-5 * dt)); const lari = max(0, min(1, (V - 1.2) / 1.2)), a = min(1, V / 0.5) * (0.42 + lari * 0.4), d = D * D * (3 - 2 * D); f += dt * V * (lari ? 13 - lari * 5 : 15);
    const fase = lari > 0.5 ? [0, 0.5, PI, PI + 0.5] : [PI / 2, -PI / 2, 0, PI]; // jalan: empat ketukan; lari: depan dan belakang bergantian
    kaki.forEach(([p, q], i) => { const u = f + fase[i], h = sin(u) * a, lipat = max(0, cos(u)) * a; if (i < 2) { p.rotation.x = -h + d * 0.69 - 0.04; q.rotation.x = lipat * 1.2 * (1 - d) + 0.04; } else { p.rotation.x = -h * 0.9 * (1 - d) - d * 1.4; q.rotation.x = lipat * 0.9 * (1 - d) + d * 0.05; } });
    const y = 0.19 - d * 0.133 + sin(f * 2) * 0.004 * a - lari * 0.012; pinggul.position.y = badan.position.y = y; badan.rotation.set(-d * 0.69 + sin(f) * 0.07 * lari, sin(f) * 0.05 * a, 0);
    leher.rotation.x = -0.18 + d * 0.02; kepala.rotation.set(0.18 + d * 0.65 + sin(f * 2) * 0.03 * a, tengok * 0.8, tengok * 0.12);
    ekor.forEach((e, i) => { e.rotation.x = d ? (i === 0 ? 0.7 * d + (1 - d) * 0.5 : -0.02 * d + (1 - d) * (i < 5 ? 0.13 : -0.16)) : i === 0 ? 0.5 : i < 5 ? 0.13 : -0.16; e.rotation.y = d * 0.27 + sin(T * 1.7 - i * 0.55) * (0.07 + 0.05 * (1 - d)); });
  } };
}
