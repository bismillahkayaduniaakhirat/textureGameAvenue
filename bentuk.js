/* =========================================================
   Shapes of Dolan Kediri: people, scooters, cars, trees, stalls. Everything is built from soft rounded parts that are
   merged into ONE mesh with vertex colours, so a busy street stays cheap to draw.
   Own designs (no asset packs): warm colours, natural proportions, simplified shapes.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const COL = new Map();
const C = (h) => { if (h.isColor) return h; let c = COL.get(h); if (!c) COL.set(h, c = new THREE.Color(h)); return c; };
const { sin, cos, PI, max, min, abs, atan2 } = Math;
const step = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- merged props: parts = [geometry, colour, x, y, z, rx, ry, rz, sx, sy, sz] ---------- */
export const G = {
  box: (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, min(r, w / 2.01, h / 2.01, d / 2.01)),
  flat: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  ball: (r, s = 14) => new THREE.SphereGeometry(r, s, max(6, s - 4)),
  cyl: (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s),
  caps: (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10),
  ring: (r, t) => new THREE.TorusGeometry(r, t, 8, 18),
};
export function merge(parts) {
  const pos = [], nor = [], col = [], idx = []; let n = 0;
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), t = new THREE.Vector3(), s = new THREE.Vector3();
  for (const [g, c0, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] of parts) {
    m.compose(t.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz)); nm.getNormalMatrix(m);
    const P = g.attributes.position, N = g.attributes.normal, c = C(c0);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); if (g.attributes.color) col.push(g.attributes.color.getX(i), g.attributes.color.getY(i), g.attributes.color.getZ(i)); else col.push(c.r, c.g, c.b); }
    if (g.index) for (const i of g.index.array) idx.push(i + n); else for (let i = 0; i < P.count; i++) idx.push(i + n);
    n += P.count; g.dispose();
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  o.setIndex(idx); o.computeBoundingSphere(); return o;
}
export const propMat = () => new THREE.MeshLambertMaterial({ vertexColors: true });
const vehMat = propMat(); vehMat.userData.solid = true; // vehicles are never cut away (see tembus in main.js)

/* ---------- vehicles (front = +z) ---------- */
export const vehicle = (geo) => { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, vehMat)); return g; };

/* ---------- trees: one crown of soft blobs, lighter on top ---------- */
export function crownGeo() {
  const p = [], q = [[0, -0.25, 0, 1.25, '#8fbf62'], [0.85, -0.45, 0.25, 0.85, '#9dcb6c'], [-0.8, -0.35, -0.2, 0.9, '#93c365'], [0.1, -0.5, -0.85, 0.8, '#89b95d'], [-0.15, -0.55, 0.85, 0.82, '#a3d071'], [0.15, 0.65, 0.05, 0.92, '#b9e083'], [-0.45, 0.4, 0.35, 0.6, '#c6e88f']];
  for (const [x, y, z, r, c] of q) p.push([G.ball(r, 12), c, x, y, z]);
  return merge(p);
}

/* ---------- people ----------
   Skeleton: same joints as before, so walking, riding and waving keep working. The body is lofted from rings. */
const J = { pelvis: [0, 0.95, 0], spine: [0, 1.08, 0], head: [0, 1.74, 0], shoulder_L: [-0.2, 1.55, 0], elbow_L: [-0.225, 1.26, 0], shoulder_R: [0.2, 1.55, 0], elbow_R: [0.225, 1.26, 0],
  hip_L: [-0.105, 0.94, 0], knee_L: [-0.11, 0.52, 0], hip_R: [0.105, 0.94, 0], knee_R: [0.11, 0.52, 0], ankle_L: [-0.112, 0.1, 0], ankle_R: [0.112, 0.1, 0] };
const PARENT = { spine: 'pelvis', head: 'spine', shoulder_L: 'spine', shoulder_R: 'spine', elbow_L: 'shoulder_L', elbow_R: 'shoulder_R', hip_L: 'pelvis', hip_R: 'pelvis', knee_L: 'hip_L', knee_R: 'hip_R', ankle_L: 'knee_L', ankle_R: 'knee_R' };
const HEAD = 0.86; // the head bone is scaled, hats and glasses with it: about 7.3 heads tall, like a real adult
const BN = Object.keys(J), BI = Object.fromEntries(BN.map((n, i) => [n, i]));

class Body {
  constructor() { this.pos = []; this.col = []; this.uv = []; this.si = []; this.sw = []; this.idx = []; this.n = 0; }
  v(x, y, z, c, w, u = 0, v = 0) {
    this.pos.push(x, y, z); const q = C(c); this.col.push(q.r, q.g, q.b); this.uv.push(u, v);
    const a = typeof w === 'string' ? [[w, 1]] : w; for (let i = 0; i < 4; i++) { this.si.push(a[i] ? BI[a[i][0]] : 0); this.sw.push(a[i] ? a[i][1] : 0); }
    return this.n++;
  }
  // rings from top to bottom: { x, y, z, rx, rz, c, w, v }; o.arc = [from, to] for an open panel; c and w may be functions of the angle
  tube(rings, o = {}) {
    const S = o.seg || 14, [a0, a1] = o.arc || [-PI, PI], rows = [];
    for (const r of rings) {
      const row = []; for (let i = 0; i <= S; i++) {
        const a = a0 + (a1 - a0) * i / S, sx = sin(a), cz = cos(a), k = (o.sq ? 1 / Math.pow(Math.pow(abs(sx), o.sq) + Math.pow(abs(cz), o.sq), 1 / o.sq) : 1) * (o.fold ? 1 + o.fold * (sin(a * 3 + r.y * 31) * 0.6 + sin(a * 5 - r.y * 47 + 1) * 0.4) : 1);
        row.push(this.v((r.x || 0) + sx * k * r.rx, r.y, (r.z || 0) + cz * k * r.rz, typeof r.c === 'function' ? r.c(i, S) : r.c, typeof r.w === 'function' ? r.w(sx) : r.w, 0.5 + a / (2 * PI), r.v ?? 0));
      } rows.push(row);
    }
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < S; i++) { const [a, b, c, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]]; this.idx.push(a, c, b, b, c, d); }
    const cap = (r, row, up) => { const m = this.v(r.x || 0, r.y, r.z || 0, typeof r.c === 'function' ? r.c(0, S) : r.c, typeof r.w === 'function' ? r.w(0) : r.w, 0.5, r.v ?? 0); for (let i = 0; i < S; i++) up ? this.idx.push(m, row[i], row[i + 1]) : this.idx.push(m, row[i + 1], row[i]); };
    if (o.top) cap(rings[0], rows[0], true); if (o.bot) cap(rings.at(-1), rows.at(-1), false);
  }
  // ellipsoid; f(nx, ny, nz) -> radius factor (shapes the jaw, the hairline, ...)
  ball(x, y, z, rx, ry, rz, c, w, o = {}) {
    const U = o.seg || 12, V = o.rows || 8, rows = [], ca = cos(o.rz || 0), sa = sin(o.rz || 0);
    for (let j = 0; j <= V; j++) { const p = j / V * PI, row = []; for (let i = 0; i <= U; i++) { const a = -PI + i / U * 2 * PI, nx = sin(p) * sin(a), ny = cos(p), nz = sin(p) * cos(a), k = o.f ? o.f(nx, ny, nz) : 1, X = nx * rx * k, Y = ny * ry * k; row.push(this.v(x + X * ca - Y * sa, y + X * sa + Y * ca, z + nz * rz * k, c, w)); } rows.push(row); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const [a, b, q, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]]; if (j) this.idx.push(a, q, b); if (j < V - 1) this.idx.push(b, q, d); }
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    f('position', this.pos, 3); f('color', this.col, 3); f('uv', this.uv, 2); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); g.setIndex(this.idx); g.computeVertexNormals();
    // close the shading seam where a ring meets itself
    const N = g.attributes.normal, P = this.pos, seen = new Map();
    for (let i = 0; i < this.n; i++) { const k = `${P[i * 3].toFixed(4)},${P[i * 3 + 1].toFixed(4)},${P[i * 3 + 2].toFixed(4)},${this.col[i * 3].toFixed(3)}`, a = seen.get(k); if (a) a.push(i); else seen.set(k, [i]); }
    for (const a of seen.values()) if (a.length > 1) { let x = 0, y = 0, z = 0; for (const i of a) { x += N.getX(i); y += N.getY(i); z += N.getZ(i); } const l = Math.hypot(x, y, z) || 1; for (const i of a) N.setXYZ(i, x / l, y / l, z / l); }
    return g;
  }
}
const SKIN = ['#d9a070', '#c98b5c', '#b97b4e', '#a5683f', '#e0ad80'];
// extra rings between the given ones, on a smooth curve (n per gap)
const wmap = (w) => (typeof w === 'string' ? [[w, 1]] : w);
function fine(R, n = 3) {
  const out = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = R[i], b = R[i + 1], p = R[i - 1] || a, q = R[i + 2] || b, o = { c: t < 0.5 ? a.c : b.c, v: (a.v || 0) + ((b.v || 0) - (a.v || 0)) * t, y: a.y + (b.y - a.y) * t };
    for (const f of ['x', 'z', 'rx', 'rz']) o[f] = cr(p[f] || 0, a[f] || 0, b[f] || 0, q[f] || 0, t);
    const W = new Map(); for (const [s, l] of [[a, 1 - t], [b, t]]) for (const [j, w] of wmap(s.w)) if (w * l > 0) W.set(j, (W.get(j) || 0) + w * l); o.w = [...W]; out.push(o);
  }
  out.push(R.at(-1)); return out;
}
const mix = (a, b, k) => C(a).clone().lerp(C(b), k);

/* o: { shirt, sleeve: 'short'|'long', bottom: 'long'|'short'|'skirt'|'sarong', pants, shoes, skin, hair, style: 'short'|'side'|'long'|'bun'|'hijab', scarf,
        hat: 'peci'|'cap'|'bucket'|'helmet'|'caping', hatCol, apron, glasses, moustache, bag, build: {h, w}, wear: true = separate shirt mesh for the wardrobe } */
export function makePerson(o = {}) {
  const B = new Body(), S = o.wear ? new Body() : B, white = '#ffffff';
  const skin = o.skin || SKIN[1], shirt = o.shirt || '#fff3dc', sc = o.wear ? white : shirt, pants = o.pants || '#4b6a94', shoe = o.shoes || '#f4efe4', hair = o.hair || '#2a1c16', trim = o.trim || mix(shirt, '#5a2a12', 0.18);
  const long = o.sleeve === 'long', gown = o.bottom === 'skirt' || o.bottom === 'sarong', sl = o.wear ? white : trim;
  // torso
  const f = o.woman ? 1 : 0;
  S.tube(fine([[1.648, 0.066, 0.064, 'spine', 0], [1.625, 0.095, 0.08, 'spine', 0.03], [1.595, 0.15 - f * 0.01, 0.092, 'spine', 0.08], [1.54, 0.19 - f * 0.014, 0.108, 'spine', 0.16], [1.43, 0.188 - f * 0.018, 0.13 + f * 0.012, 'spine', 0.3], [1.27, 0.168 - f * 0.012, 0.122, 'spine', 0.48], [1.1, 0.16 - f * 0.008, 0.12, [['spine', 0.6], ['pelvis', 0.4]], 0.66], [0.96, 0.182 + f * 0.008, 0.138, 'pelvis', 0.76], [0.885, 0.19 + f * 0.01, 0.144, 'pelvis', 0.8]]
    .map(([y, rx, rz, w, v], i) => ({ y, rx, rz, w, v, z: y > 1.35 && y < 1.6 ? 0.006 : 0, c: i === 0 || i === 8 ? sl : sc }))), { seg: 24, sq: 2.25, bot: true, fold: 0.017 });
  if (!o.wear && !o.style?.includes('hijab')) B.tube([{ y: 1.652, rx: 0.074, rz: 0.072, c: trim, w: 'spine' }, { y: 1.63, rx: 0.088, rz: 0.082, c: trim, w: 'spine' }], { seg: 14 });
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'L' : 'R', sh = 'shoulder_' + L, el = 'elbow_' + L, hp = 'hip_' + L, kn = 'knee_' + L;
    // sleeve + arm + hand
    const cuff = long ? [[1.3, 0.224, 0.058, [[sh, 0.8], [el, 0.2]]], [1.25, 0.226, 0.056, [[sh, 0.3], [el, 0.7]]], [1.12, 0.23, 0.05, el], [1.02, 0.232, 0.046, el]] : [[1.42, 0.217, 0.064, sh], [1.375, 0.221, 0.065, sh]];
    S.tube(fine([[1.592, 0.148, 0.02, [['spine', 0.6], [sh, 0.4]]], [1.576, 0.166, 0.044, [['spine', 0.4], [sh, 0.6]]], [1.54, 0.184, 0.06, [['spine', 0.15], [sh, 0.85]]], [1.48, 0.203, 0.064, sh], ...cuff].map(([y, x, r, w], i, a) => ({ y, x: x * s, rx: r, rz: r * 1.06, w, c: i === a.length - 1 ? sl : sc, v: 0.82 + 0.17 * i / a.length })), 2), { seg: 14, bot: true, fold: 0.03 });
    if (!long) B.tube(fine([[1.43, 0.22, 0.05, sh], [1.34, 0.224, 0.049, sh], [1.26, 0.226, 0.04, [[sh, 0.5], [el, 0.5]]], [1.19, 0.229, 0.044, el], [1.09, 0.231, 0.036, el], [1.0, 0.232, 0.027, el]].map(([y, x, r, w]) => ({ y, x: x * s, rx: r * 0.95, rz: r * 1.05, w, c: skin })), 2), { seg: 12 });
    else B.tube([[1.03, 0.232, 0.033, el], [0.99, 0.232, 0.032, el]].map(([y, x, r, w]) => ({ y, x: x * s, rx: r, rz: r, w, c: skin })), { seg: 10 });
    // hand: flat palm, four slightly curled fingers, thumb forward
    B.tube(fine([[1.015, 0.0, 0.024, 0.027], [0.975, 0.002, 0.02, 0.037], [0.93, 0.006, 0.018, 0.043], [0.905, 0.01, 0.014, 0.04]].map(([y, z, rx, rz]) => ({ y, x: 0.232 * s, z, rx, rz, w: el, c: skin })), 2), { seg: 10, bot: true });
    for (let i = 0; i < 4; i++) { const z = 0.038 - i * 0.0185, l = [0.072, 0.082, 0.077, 0.06][i], r = 0.0095, g = mix(skin, '#5a2a1a', 0.06); B.tube([[0.918, 0, r], [0.918 - l * 0.5, 0.004, r], [0.918 - l * 0.92, 0.014, r * 0.85], [0.918 - l, 0.017, r * 0.4]].map(([y, q, k]) => ({ y, x: (0.232 - q) * s, z: z + 0.004, rx: k, rz: k, w: el, c: g })), { seg: 6, bot: true }); }
    B.tube([[0.985, 0.03, 0.012], [0.95, 0.052, 0.0125], [0.92, 0.06, 0.011], [0.902, 0.061, 0.005]].map(([y, z, r]) => ({ y, x: 0.224 * s, z, rx: r, rz: r, w: el, c: skin })), { seg: 7, bot: true });
    // legs
    if (!gown) {
      const short = o.bottom === 'short', cl = short ? [[0.62, 0.108, 0.088, [[hp, 1]]], [0.5, 0.11, 0.088, [[hp, 0.6], [kn, 0.4]]], [0.47, 0.11, 0.086, [[hp, 0.5], [kn, 0.5]]]] : [[0.6, 0.108, 0.08, hp], [0.52, 0.11, 0.074, [[hp, 0.5], [kn, 0.5]]], [0.44, 0.111, 0.072, kn], [0.28, 0.112, 0.067, kn], [0.13, 0.112, 0.064, kn], [0.105, 0.112, 0.066, kn]];
      B.tube(fine([[0.97, 0.078, 0.086, [['pelvis', 0.7], [hp, 0.3]]], [0.87, 0.09, 0.092, [['pelvis', 0.2], [hp, 0.8]]], [0.74, 0.104, 0.093, hp], ...cl].map(([y, x, r, w], i, a) => ({ y, x: x * s, rx: r, rz: r * 1.08, w, c: i === a.length - 1 ? mix(pants, '#1a1420', 0.25) : pants })), 2), { seg: 14, bot: true, fold: 0.028 });
      if (short) B.tube(fine([[0.5, 0.054, [[hp, 0.4], [kn, 0.6]], 0.004], [0.43, 0.048, kn, 0], [0.34, 0.056, kn, -0.014], [0.2, 0.038, kn, -0.006], [0.1, 0.031, [[kn, 0.6], ['ankle_' + L, 0.4]], 0], [0.06, 0.034, 'ankle_' + L, 0]].map(([y, r, w, z]) => ({ y, x: 0.111 * s, z, rx: r * 0.95, rz: r * 1.06, w, c: skin })), 2), { seg: 12 });
    } else B.tube([[0.4, 0.045, kn], [0.1, 0.038, kn]].map(([y, r, w]) => ({ y, x: 0.1 * s, rx: r, rz: r, w, c: skin })), { seg: 8 });
    const an = 'ankle_' + L, arch = (x, y, z) => (z > 0 && y > 0 ? 1 - y * 0.42 * min(1, z * 1.6) : 1);
    if (o.shoes === 'sandal') { B.ball(0.112 * s, 0.052, 0.045, 0.044, 0.042, 0.122, skin, an, { f: arch }); B.ball(0.112 * s, 0.018, 0.045, 0.052, 0.018, 0.134, '#5a3a2a', an); B.ball(0.112 * s, 0.062, 0.085, 0.047, 0.026, 0.02, '#5a3a2a', an); }
    else { B.ball(0.112 * s, 0.072, 0.036, 0.05, 0.06, 0.128, shoe, an, { seg: 14, rows: 10, f: arch }); B.ball(0.112 * s, 0.024, 0.04, 0.055, 0.024, 0.138, o.sole || '#ffffff', an, { seg: 14 }); }
  }
  if (gown) {
    const plaid = o.bottom === 'sarong', ln = mix(pants, '#ffffff', 0.45), dk = mix(pants, '#10101c', 0.35);
    const w = (k) => (sx) => { const l = 0.5 - sx * 0.5; return [['hip_L', l * k], ['hip_R', (1 - l) * k], ['pelvis', 1 - k]]; };
    const R = []; for (let i = 0; i <= 9; i++) { const t = i / 9, y = 0.97 - t * 0.84, r = { y, rx: 0.176 + step(0, 0.5, t) * 0.026 + t * 0.012, rz: 0.13 + step(0, 0.7, t) * 0.05, w: w(step(0, 0.45, t) * 0.9) }; R.push({ ...r, c: plaid ? (q) => (i % 3 === 1 ? ln : q % 4 === 0 ? dk : pants) : i === 9 ? mix(pants, '#ffffff', 0.35) : pants }); }
    B.tube(R, { seg: 20, bot: true });
  }
  if (o.apron) { // shopkeeper's apron
    const A = (y, k, w = 'spine') => ({ y, rx: 0.2 * k, rz: 0.145 * k, z: 0.004, w, c: o.apron });
    B.tube([A(1.44, 1.0), A(1.28, 0.97), A(1.12, 0.97), A(0.98, 1.02, 'pelvis'), A(0.72, 1.06, 'pelvis')], { arc: [-1.05, 1.05], seg: 10 });
    B.ball(0, 1.02, 0.146, 0.075, 0.05, 0.012, mix(o.apron, '#ffffff', 0.3), 'pelvis', { seg: 10, rows: 6 });
  }
  if (o.bag) { // sling bag: strap over the right shoulder, pouch on the left hip
    for (const z of [1, -1]) { const R = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = 0.13 - t * 0.3, y = 1.625 - t * 0.64; R.push([x, y, z * (0.092 + sin(min(1, t * 2.2) * PI / 2) * 0.052)]); }
      for (let i = 0; i < 8; i++) { const [x, y, q] = R[i], [a, b, c] = R[i + 1]; const w = i > 5 ? 'pelvis' : 'spine', k = [B.v(x - 0.016, y - 0.01, q, o.bag, w), B.v(x + 0.016, y + 0.01, q, o.bag, w), B.v(a - 0.016, b - 0.01, c, o.bag, w), B.v(a + 0.016, b + 0.01, c, o.bag, w)]; z > 0 ? B.idx.push(k[0], k[2], k[1], k[1], k[2], k[3]) : B.idx.push(k[0], k[1], k[2], k[1], k[3], k[2]); } }
    B.ball(-0.2, 0.93, 0.07, 0.06, 0.1, 0.12, o.bag, 'pelvis', { f: (x, y, z) => 1 / Math.pow(Math.pow(abs(x), 4) + Math.pow(abs(y), 4) + Math.pow(abs(z), 4), 0.25) * 0.86, seg: 14, rows: 10 });
    B.ball(-0.246, 0.96, 0.07, 0.014, 0.05, 0.085, mix(o.bag, '#ffffff', 0.35), 'pelvis', { seg: 10, rows: 6 });
  }
  // neck, head, face
  const H = 'head', hy = 1.85, hij = o.style === 'hijab', HX = 0.114, HZ = 0.138;
  B.tube(fine([{ y: 1.78, rx: 0.06, rz: 0.066, c: skin, w: H, z: -0.012 }, { y: 1.69, rx: 0.055, rz: 0.058, c: skin, w: [['head', 0.5], ['spine', 0.5]], z: -0.004 }, { y: 1.6, rx: 0.07, rz: 0.062, c: skin, w: 'spine' }], 2), { seg: 14 });
  // skull: narrow jaw with a chin, cheekbones, shallow eye sockets
  const jaw = (nx, ny, nz) => 1 - (ny < -0.05 ? step(0.05, 1, -ny) * 0.17 * (1 - max(0, nz) * 0.85) : 0);
  const skull = (nx, ny, nz) => jaw(nx, ny, nz) + (nz > 0.2 ? 0.022 * Math.exp(-((ny + 0.16) ** 2) * 30 - ((abs(nx) - 0.55) ** 2) * 18) - 0.045 * Math.exp(-((ny - 0.07) ** 2) * 60 - ((abs(nx) - 0.37) ** 2) * 40) + 0.02 * Math.exp(-((ny + 0.82) ** 2) * 40 - nx * nx * 12) : 0);
  B.ball(0, hy, 0.002, HX, 0.155, HZ, skin, H, { seg: 28, rows: 20, f: skull });
  const lip = mix(skin, '#8a3030', o.woman ? 0.5 : 0.34), dark = mix(skin, '#4a1a10', 0.55), lash = '#1c120e';
  B.ball(0, hy - 0.012, 0.133, 0.0105, 0.036, 0.013, skin, H, { seg: 10, rows: 8 }); B.ball(0, hy - 0.038, 0.142, 0.0145, 0.0125, 0.0145, mix(skin, '#b0553a', 0.08), H, { seg: 10, rows: 8 });
  for (const s of [-1, 1]) {
    B.ball(0.0125 * s, hy - 0.041, 0.134, 0.0095, 0.009, 0.0105, mix(skin, '#8a4028', 0.1), H, { seg: 8, rows: 6 });
    if (!hij) B.ball((HX + 0.004) * s, hy - 0.012, -0.004, 0.013, 0.034, 0.022, mix(skin, '#b0553a', 0.06), H, { seg: 8, rows: 6, rz: -0.12 * s });
    B.ball(0.0425 * s, hy + 0.01, 0.1185, 0.0175, 0.0098, 0.0085, '#f4efe8', H, { seg: 10, rows: 8 }); B.ball(0.0415 * s, hy + 0.0103, 0.1245, 0.0082, 0.0088, 0.0045, '#2c1a12', H, { seg: 10, rows: 8 });
    B.ball(0.043 * s, hy + 0.0195, 0.121, 0.0195, o.woman ? 0.0042 : 0.0032, 0.0085, lash, H, { seg: 8, rows: 6, rz: -0.1 * s });
    B.ball(0.0445 * s, hy + 0.04, 0.1215, 0.0235, o.woman ? 0.0036 : 0.0052, 0.009, hij ? '#2a1c16' : mix(hair, '#1a100c', 0.3), H, { seg: 8, rows: 6, rz: -0.12 * s });
  }
  B.ball(0, hy - 0.0735, 0.1185, 0.0245, 0.0052, 0.0095, lip, H, { seg: 12, rows: 6 }); B.ball(0, hy - 0.0835, 0.1165, 0.0205, 0.0066, 0.0095, mix(lip, skin, 0.35), H, { seg: 12, rows: 6 }); for (const s of [-1, 1]) B.ball(0.0115 * s, hy - 0.0775, 0.121, 0.0135, 0.0015, 0.0075, dark, H, { seg: 10, rows: 4, rz: 0.13 * s });
  if (o.moustache) for (const s of [-1, 1]) B.ball(0.0125 * s, hy - 0.063, 0.1235, 0.0165, 0.0042, 0.0075, hair, H, { seg: 8, rows: 6, rz: -0.12 * s });
  // hair: a shell that sinks into the head below the hairline
  const shell = (line, th = 0.075) => (nx, ny, nz) => { const l = line(nx, nz); const k = step(l - 0.1, l + 0.09, ny); return k <= 0 ? 0.8 * jaw(nx, ny, nz) : 0.93 + (0.07 + th) * k; };
  if (hij) {
    const sf = o.scarf || '#3f8f83', d2 = mix(sf, '#101828', 0.14);
    B.ball(0, hy, -0.004, HX + 0.004, 0.155, HZ, sf, H, { seg: 44, rows: 34, f: (x, y, z) => { const q = Math.hypot(x / 0.74, (y - 0.02) / 0.78); return z > 0 ? (q < 0.9 ? 0.78 : 0.94 + 0.19 * step(0.9, 1.02, q)) : 1.13; } });
    B.tube([[1.79, 0.114, 0.128, H, sf], [1.73, 0.12, 0.13, H, sf], [1.67, 0.142, 0.13, [['head', 0.5], ['spine', 0.5]], d2], [1.6, 0.2, 0.146, 'spine', sf], [1.5, 0.238, 0.165, 'spine', sf], [1.38, 0.236, 0.17, 'spine', sf], [1.35, 0.226, 0.166, 'spine', d2]].map(([y, rx, rz, w, c]) => ({ y, rx, rz, w, c, z: -0.002 })), { seg: 22, fold: 0.02 });
  } else if (o.hat !== 'helmet') {
    const wo = o.style === 'long' || o.style === 'bun';
    B.ball(0, hy, 0, HX + 0.002, 0.155, HZ + 0.002, hair, H, { seg: 24, rows: 18, f: shell(wo ? (x, z) => (z > 0 ? 0.36 + z * 0.22 - abs(x) * 0.5 : -0.5) : (x, z) => (z > 0.1 ? 0.42 + z * 0.12 : z > -0.35 ? 0.12 : -0.38)) });
    if (!o.hat) { if (o.style === 'side') { B.ball(0.024, hy + 0.12, 0.07, 0.086, 0.044, 0.07, hair, H, { rz: -0.22 }); } else if (!wo) B.ball(0.006, hy + 0.105, 0.03, 0.094, 0.062, 0.104, hair, H, { seg: 18, rows: 10 }); }
    if (o.style === 'bun') B.ball(0, hy + 0.06, -0.17, 0.07, 0.065, 0.06, hair, H);
    if (o.style === 'long') B.tube([[1.9, 0.106, 0.05, H, -0.092], [1.78, 0.12, 0.055, H, -0.098], [1.64, 0.125, 0.045, [['head', 0.6], ['spine', 0.4]], -0.115], [1.54, 0.09, 0.03, [['head', 0.3], ['spine', 0.7]], -0.13]].map(([y, rx, rz, w, z]) => ({ y, rx, rz, w, z, c: hair })), { seg: 14, bot: true });
  }
  const hc = o.hatCol || '#2f6b66', dome = (r, c, y, f) => B.ball(0, hy + y, -0.002, r * 0.89, r * 1.1, r * 1.07, c, H, { seg: 20, rows: 14, f });
  if (o.hat === 'peci') B.tube([{ y: hy + 0.185, rx: 0.1, rz: 0.126, c: '#26262e', w: H }, { y: hy + 0.18, rx: 0.11, rz: 0.138, c: '#26262e', w: H }, { y: hy + 0.07, rx: 0.124, rz: 0.148, c: '#1a1a20', w: H }], { seg: 18, top: true });
  if (o.hat === 'cap') { dome(0.147, hc, 0.012, (x, y) => (y > 0.3 ? 1 : 0.86)); B.ball(0, hy + 0.066, 0.168, 0.086, 0.01, 0.08, mix(hc, '#101018', 0.2), H, { seg: 14 }); B.ball(0, hy + 0.176, 0, 0.014, 0.01, 0.014, '#fff3dc', H, { seg: 6, rows: 4 }); }
  if (o.hat === 'bucket') B.tube([[0.18, 0.09], [0.175, 0.118], [0.09, 0.142], [0.085, 0.146], [0.045, 0.205], [0.04, 0.2]].map(([y, r]) => ({ y: hy + y, rx: r * 0.92, rz: r * 1.06, c: hc, w: H })), { seg: 18, top: true, bot: true });
  if (o.hat === 'caping') B.tube([[0.27, 0.01, '#d9b061'], [0.2, 0.12, '#e8c67a'], [0.13, 0.24, '#d9b061'], [0.075, 0.33, '#c79a4a'], [0.07, 0.32, '#a87c38']].map(([y, r, c]) => ({ y: hy + y, rx: r, rz: r, c, w: H })), { seg: 20, top: true, bot: true });
  if (o.hat === 'helmet') { dome(0.172, hc, 0.018, (x, y, z) => (z > 0.35 && y < 0.38 && y > -0.75 && abs(x) < 0.72 ? 0.78 : y < -0.62 ? 0.8 : 1)); B.ball(0, hy + 0.082, 0.128, 0.128, 0.018, 0.075, mix(hc, '#101018', 0.35), H, { seg: 14 }); B.ball(0, hy + 0.2, -0.01, 0.022, 0.012, 0.15, '#fff3dc', H, { seg: 8, rows: 6 }); }

  // skeleton
  const bones = {}, list = BN.map((n) => { const b = bones[n] = new THREE.Bone(); b.name = n; return b; });
  for (const n of BN) { const p = PARENT[n], a = J[n], b = p ? J[p] : [0, 0, 0]; bones[n].position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (p) bones[p].add(bones[n]); }
  const grp = new THREE.Group(), model = new THREE.Group(); grp.add(model); model.add(bones.pelvis); model.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list), mesh = (b, mat) => { const m = new THREE.SkinnedMesh(b.geo(), mat); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; model.add(m); m.bind(skel, new THREE.Matrix4()); return m; };
  bones.head.scale.setScalar(HEAD); mesh(B, bodyMat); const top = o.wear ? mesh(S, new THREE.MeshLambertMaterial({ vertexColors: true })) : null;
  const glasses = new THREE.Group(); glasses.visible = !!o.glasses; bones.head.add(glasses);
  if (o.glasses) glasses.add(new THREE.Mesh(merge([[G.ring(0.0235, 0.0035), '#33261f', -0.0425, 0.12, 0.134], [G.ring(0.0235, 0.0035), '#33261f', 0.0425, 0.12, 0.134], [G.box(0.034, 0.006, 0.006, 0.002), '#33261f', 0, 0.124, 0.14], [G.box(0.005, 0.006, 0.135, 0.002), '#33261f', -0.095, 0.124, 0.068, 0, -0.42], [G.box(0.005, 0.006, 0.135, 0.002), '#33261f', 0.095, 0.124, 0.068, 0, 0.42]]), propM));
  if (o.build) model.scale.set(o.build.w, o.build.h, o.build.w);
  const parts = { legL: bones.hip_L, legR: bones.hip_R, kneeL: bones.knee_L, kneeR: bones.knee_R, footL: bones.ankle_L, footR: bones.ankle_R, armL: bones.shoulder_L, armR: bones.shoulder_R, elbowL: bones.elbow_L, elbowR: bones.elbow_R, torso: bones.spine, pelvis: bones.pelvis, head: bones.head, shirt: top, glasses, pelvisY: 0.95 };
  return { group: grp, parts, phase: Math.random() * 6, gown };
}
const bodyMat = new THREE.MeshLambertMaterial({ vertexColors: true }); bodyMat.userData.solid = true;
const propM = propMat(); propM.userData.solid = true;

/* the crowd: ordinary people of Kediri, never the same twice */
export function randomPerson(rnd = Math.random, extra = {}) {
  const pick = (a) => a[Math.floor(rnd() * a.length)], woman = rnd() < 0.48;
  const tops = ['#e2583e', '#f2b53c', '#3f8f83', '#5b8fd0', '#f4e3c3', '#e98a9c', '#7fb352', '#8d6cc0', '#f08a4b', '#fafafa', '#2f5f8f'], o = { shirt: pick(tops), skin: pick(SKIN), hair: pick(['#2a1c16', '#1d1512', '#3a261c', '#2a1c16']), woman, build: { h: 0.9 + rnd() * 0.1, w: 0.88 + rnd() * 0.2 }, glasses: rnd() < 0.12 };
  if (woman) {
    const hij = rnd() < 0.55; Object.assign(o, { style: hij ? 'hijab' : pick(['long', 'bun']), scarf: pick(['#f0c9a8', '#3f8f83', '#c9586a', '#5b7fb8', '#f4e3c3', '#8a5f86', '#d98a3c']), sleeve: hij || rnd() < 0.3 ? 'long' : 'short', bottom: hij ? pick(['skirt', 'skirt', 'long']) : pick(['long', 'skirt']), pants: pick(['#4b6a94', '#7a4f5a', '#3d4658', '#b9774a', '#5f7f6a']), shoes: pick(['#f4efe4', 'sandal', '#c9586a']) });
    o.build.h *= 0.96;
  } else {
    const sar = rnd() < 0.2; Object.assign(o, { style: pick(['short', 'short', 'side']), sleeve: rnd() < 0.25 ? 'long' : 'short', bottom: sar ? 'sarong' : pick(['long', 'long', 'short']), pants: sar ? pick(['#7a3f3a', '#3f6b5a', '#4a4f86']) : pick(['#4b6a94', '#3d4658', '#9a7a55', '#5a5f52']), shoes: sar ? 'sandal' : pick(['#f4efe4', '#3a3f4a', 'sandal', '#d9583e']), hat: sar ? pick(['peci', 'peci', '']) : pick(['', '', '', 'cap', 'bucket']), hatCol: pick(['#2f6b66', '#d9583e', '#f2b53c', '#3d4658']), moustache: rnd() < 0.18 });
  }
  // clothes for the realistic people of orang.js: shirt cut, batik and other patterns, leather shoes, a jacket
  const kain = ['#f2e2c4', '#e9c9a0', '#cfe0da', '#f4efe4', '#d9b48a', '#b9cfe6'];
  if (woman) { if (o.sleeve === 'long' ? rnd() < 0.45 : rnd() < 0.3) { o.motif = pick(['polkadot', 'kawung', 'parang', 'garis']); o.shirt = pick(o.motif === 'polkadot' ? ['#ffffff', '#ffe3ea', '#ffd9a8'] : kain); } }
  else if (o.hat === 'peci' || (o.sleeve === 'long' && rnd() < 0.55)) { o.sleeve = 'long'; o.atas = 'kemeja'; o.motif = pick(['kawung', 'parang', 'lurik', 'garis', '']); if (o.motif) o.shirt = pick(kain); if (o.bottom === 'long') { o.sepatu = 'kulit'; o.shoes = pick(['#2a2422', '#5a3a28']); } }
  else if (o.sleeve === 'long') { o.atas = pick(['jaket', 'panjang']); if (o.atas === 'jaket') o.shirt = pick(['#3d4658', '#5a5f52', '#7a4a34', '#2f5f8f', '#8a3b32']); }
  return { ...o, ...extra };
}
