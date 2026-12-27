/* =========================================================
   Dolan Kediri - lengkung: alat bentuk untuk badan yang mulus (motor, kucing).
   loft = kulit yang ditarik melewati deret penampang; pipa = tabung mengikuti titik.
   ========================================================= */
import * as THREE from 'three';
const { sin, cos, PI, abs, sign, pow, max, min, floor } = Math;

/* penampang sumbu z: [z, y, lebar/2, tinggi/2, kotak, x]; sumbu y: [y, z, lebar/2, tebal/2, kotak, x].
   kotak: 2 = lonjong, makin besar makin persegi. o: { seg, sub, sumbu, warna(x, y, z, nx, ny, nz) -> '#rrggbb' } */
export function loft(S, o = {}) {
  const seg = o.seg || 16, sub = o.sub ?? 3, y0 = o.sumbu === 'y', R = [];
  const p = (i, k) => { const s = S[max(0, min(S.length - 1, i))]; return s[k] ?? (k === 4 ? 2.2 : 0); };
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < sub; j++) { const t = j / sub; R.push([0, 1, 2, 3, 4, 5].map((k) => { const a = p(i - 1, k), b = p(i, k), c = p(i + 1, k), d = p(i + 2, k), v = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); return k === 2 || k === 3 ? max(0.0008, v) : k === 0 ? b + (c - b) * t : v; })); }
  R.push([0, 1, 2, 3, 4, 5].map((k) => p(S.length - 1, k)));
  const pos = [], idx = [], titik = (r, a) => { const c = cos(a), s = sin(a), e = 2 / r[4], u = sign(c) * pow(abs(c), e) * r[2] + r[5], v = sign(s) * pow(abs(s), e) * r[3] + r[1]; y0 ? pos.push(u, r[0], v) : pos.push(u, v, r[0]); };
  for (const r of R) for (let i = 0; i < seg; i++) titik(r, i / seg * PI * 2);
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
  for (const [r, j] of [[R[0], 0], [R.at(-1), R.length - 1]]) { const m = pos.length / 3; y0 ? pos.push(r[5], r[0], r[1]) : pos.push(r[5], r[1], r[0]); for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; j ? idx.push(a, b, m) : idx.push(b, a, m); } }
  let V = 0; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; V += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
  if (V < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (o.warna) { const c = new THREE.Color(), n = g.attributes.normal, w = []; for (let i = 0; i < pos.length / 3; i++) { c.set(o.warna(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], n.getX(i), n.getY(i), n.getZ(i))); w.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(w, 3)); }
  return g;
}
export const pipa = (P, r, n = 0, seg = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), n || max(2, (P.length - 1) * 4), r, seg);
// lengkung sepatbor: busur di bidang samping, a = sudut derajat dari depan (+z) ke atas
export const busur = (y, z, r, a0, a1, n = 9) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * PI / 180; return [0, y + sin(a) * r, z + cos(a) * r]; });
