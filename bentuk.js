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
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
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
export function scooterGeo(col) {
  const dark = '#2b2d35', grey = '#8f949c', cream = '#fff3dc';
  const p = [
    [G.box(0.34, 0.1, 0.62, 0.05), dark, 0, 0.36, 0.14], [G.box(0.42, 0.42, 0.95, 0.18), col, 0, 0.62, -0.46], [G.box(0.44, 0.1, 0.8, 0.05), cream, 0, 0.53, -0.46],
    [G.box(0.36, 0.15, 0.86, 0.07), dark, 0, 0.87, -0.4], [G.box(0.48, 0.66, 0.15, 0.07), col, 0, 0.7, 0.5, -0.22], [G.box(0.3, 0.3, 0.26, 0.1), cream, 0, 0.86, 0.58, -0.15],
    [G.ball(0.15), col, 0, 0.52, 0.74, 0, 0, 0, 0.8, 0.75, 1.7], [G.caps(0.055, 0.42), grey, 0, 0.95, 0.46, -0.2],
    [G.caps(0.032, 0.6), dark, 0, 1.12, 0.42, 0, 0, PI / 2], [G.box(0.3, 0.2, 0.2, 0.08), col, 0, 1.13, 0.46], [G.ball(0.09), '#fff0b0', 0, 1.13, 0.56, 0, 0, 0, 1, 1, 0.5],
    [G.box(0.22, 0.08, 0.06, 0.03), '#e8453a', 0, 0.7, -0.95], [G.box(0.24, 0.14, 0.02, 0.01), '#1d1f25', 0, 0.5, -0.96], [G.caps(0.055, 0.34), grey, 0.24, 0.36, -0.55, PI / 2 - 0.12],
  ];
  for (const s of [-1, 1]) p.push([G.caps(0.012, 0.16), dark, s * 0.24, 1.23, 0.42, 0, 0, -s * 0.4], [G.ball(0.06, 10), dark, s * 0.28, 1.34, 0.42, 0, 0, 0, 1, 0.75, 0.35]);
  for (const z of [-0.64, 0.74]) p.push([G.ring(0.215, 0.085), dark, 0, 0.3, z, 0, PI / 2], [G.cyl(0.13, 0.13, 0.1, 12), '#d8dade', 0, 0.3, z, 0, 0, PI / 2]);
  return merge(p);
}
export function carGeo(col, kind = 0, L = 4) { // kind 0 city car, 1 minibus (angkot), 2 pickup
  const dark = '#2b2d35', glass = '#5f8c9c', cream = '#fff3dc', k = L / 4, p = [];
  if (kind === 1) {
    p.push([G.box(1.78, 1.3, 3.9, 0.24), col, 0, 1.02, 0], [G.box(1.8, 0.24, 3.92, 0.1), cream, 0, 0.66, 0], [G.box(1.5, 0.1, 3.3, 0.05), cream, 0, 1.69, -0.1]);
    p.push([G.box(1.46, 0.52, 0.1, 0.05), glass, 0, 1.3, 1.93, -0.06], [G.box(1.3, 0.42, 0.06, 0.03), glass, 0, 1.32, -1.94]);
    for (const s of [-1, 1]) for (const z of [-1.35, -0.45, 0.45, 1.32]) p.push([G.box(0.05, 0.46, 0.72, 0.02), glass, s * 0.88, 1.32, z]);
  } else if (kind === 2) {
    p.push([G.box(1.78, 0.62, 3.9, 0.18), col, 0, 0.68, 0], [G.box(1.62, 0.78, 1.5, 0.22), glass, 0, 1.24, 0.75], [G.box(1.56, 0.12, 1.3, 0.05), col, 0, 1.62, 0.72], [G.box(1.6, 0.1, 1.9, 0.02), dark, 0, 0.99, -0.95]);
    for (const s of [-1, 1]) p.push([G.box(0.1, 0.36, 2, 0.04), col, s * 0.84, 1.12, -0.95]); p.push([G.box(1.7, 0.36, 0.1, 0.04), col, 0, 1.12, -1.9]);
    for (const [x, z, h, q] of [[-0.4, -0.6, 0.5, '#d9a15c'], [0.35, -0.7, 0.62, '#c98a45'], [0, -1.4, 0.55, '#e3b273']]) p.push([G.box(0.66, h, 0.62, 0.03), q, x, 1.02 + h / 2, z]);
  } else {
    p.push([G.box(1.78, 0.66, 3.95 * k, 0.26), col, 0, 0.66, 0], [G.box(1.6, 0.74, 2.35 * k, 0.3), glass, 0, 1.18, -0.2 * k], [G.box(1.5, 0.16, 1.85 * k, 0.08), col, 0, 1.55, -0.2 * k]);
    for (const s of [-1, 1]) p.push([G.box(0.09, 0.66, 0.12, 0.03), col, s * 0.76, 1.2, -0.25 * k]);
  }
  const f = 1.97 * (kind ? 0.985 : k);
  for (const s of [-1, 1]) {
    p.push([G.ball(0.15, 10), '#fff6d2', s * 0.62, 0.76, f - 0.04, 0, 0, 0, 1.25, 0.8, 0.5], [G.box(0.26, 0.16, 0.06, 0.03), '#e8453a', s * 0.64, 0.78, -f], [G.box(0.12, 0.12, 0.16, 0.05), col, s * 0.98, 1.05, 0.75 * k]);
    for (const z of [-1.2 * k, 1.22 * k]) p.push([G.cyl(0.34, 0.34, 0.24, 18), dark, s * 0.8, 0.34, z, 0, 0, PI / 2], [G.cyl(0.19, 0.19, 0.26, 12), '#dfe1e4', s * 0.8, 0.34, z, 0, 0, PI / 2]);
  }
  p.push([G.box(1.6, 0.16, 0.14, 0.06), cream, 0, 0.46, f], [G.box(1.6, 0.16, 0.14, 0.06), cream, 0, 0.46, -f], [G.box(0.44, 0.14, 0.03, 0.01), '#1d1f25', 0, 0.5, f + 0.07]);
  return merge(p);
}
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
  hip_L: [-0.105, 0.94, 0], knee_L: [-0.11, 0.52, 0], hip_R: [0.105, 0.94, 0], knee_R: [0.11, 0.52, 0] };
const PARENT = { spine: 'pelvis', head: 'spine', shoulder_L: 'spine', shoulder_R: 'spine', elbow_L: 'shoulder_L', elbow_R: 'shoulder_R', hip_L: 'pelvis', hip_R: 'pelvis', knee_L: 'hip_L', knee_R: 'hip_R' };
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
        const a = a0 + (a1 - a0) * i / S, sx = sin(a), cz = cos(a), k = o.sq ? 1 / Math.pow(Math.pow(abs(sx), o.sq) + Math.pow(abs(cz), o.sq), 1 / o.sq) : 1;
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
const mix = (a, b, k) => C(a).clone().lerp(C(b), k);

/* o: { shirt, sleeve: 'short'|'long', bottom: 'long'|'short'|'skirt'|'sarong', pants, shoes, skin, hair, style: 'short'|'side'|'long'|'bun'|'hijab', scarf,
        hat: 'peci'|'cap'|'bucket'|'helmet'|'caping', hatCol, apron, glasses, moustache, bag, build: {h, w}, wear: true = separate shirt mesh for the wardrobe } */
export function makePerson(o = {}) {
  const B = new Body(), S = o.wear ? new Body() : B, white = '#ffffff';
  const skin = o.skin || SKIN[1], shirt = o.shirt || '#fff3dc', sc = o.wear ? white : shirt, pants = o.pants || '#4b6a94', shoe = o.shoes || '#f4efe4', hair = o.hair || '#2a1c16', trim = o.trim || mix(shirt, '#5a2a12', 0.18);
  const long = o.sleeve === 'long', gown = o.bottom === 'skirt' || o.bottom === 'sarong', sl = o.wear ? white : trim;
  // torso
  S.tube([[1.648, 0.066, 0.064, 'spine', 0], [1.625, 0.095, 0.08, 'spine', 0.03], [1.595, 0.145, 0.098, 'spine', 0.08], [1.54, 0.182, 0.116, 'spine', 0.16], [1.43, 0.186, 0.13, 'spine', 0.3], [1.27, 0.166, 0.122, 'spine', 0.48], [1.1, 0.162, 0.122, [['spine', 0.6], ['pelvis', 0.4]], 0.66], [0.96, 0.186, 0.138, 'pelvis', 0.76], [0.885, 0.196, 0.144, 'pelvis', 0.8]]
    .map(([y, rx, rz, w, v], i) => ({ y, rx, rz, w, v, c: i === 0 || i === 8 ? sl : sc })), { seg: 18, sq: 2.15, bot: true });
  if (!o.wear && !o.style?.includes('hijab')) B.tube([{ y: 1.652, rx: 0.074, rz: 0.072, c: trim, w: 'spine' }, { y: 1.63, rx: 0.088, rz: 0.082, c: trim, w: 'spine' }], { seg: 14 });
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'L' : 'R', sh = 'shoulder_' + L, el = 'elbow_' + L, hp = 'hip_' + L, kn = 'knee_' + L;
    // sleeve + arm + hand
    const cuff = long ? [[1.3, 0.224, 0.058, [[sh, 0.8], [el, 0.2]]], [1.25, 0.226, 0.056, [[sh, 0.3], [el, 0.7]]], [1.12, 0.23, 0.05, el], [1.02, 0.232, 0.046, el]] : [[1.42, 0.221, 0.07, sh], [1.375, 0.224, 0.071, sh]];
    S.tube([[1.612, 0.14, 0.03, [['spine', 0.6], [sh, 0.4]]], [1.594, 0.172, 0.056, [['spine', 0.4], [sh, 0.6]]], [1.548, 0.193, 0.069, [['spine', 0.15], [sh, 0.85]]], [1.48, 0.209, 0.068, sh], ...cuff].map(([y, x, r, w], i, a) => ({ y, x: x * s, rx: r, rz: r * 1.06, w, c: i === a.length - 1 ? sl : sc, v: 0.82 + 0.17 * i / a.length })), { seg: 12, bot: true });
    if (!long) B.tube([[1.43, 0.222, 0.052, sh], [1.31, 0.225, 0.047, sh], [1.26, 0.226, 0.045, [[sh, 0.5], [el, 0.5]]], [1.2, 0.228, 0.046, el], [1.1, 0.231, 0.04, el], [1.0, 0.232, 0.032, el]].map(([y, x, r, w]) => ({ y, x: x * s, rx: r, rz: r, w, c: skin })), { seg: 10 });
    else B.tube([[1.03, 0.232, 0.033, el], [0.99, 0.232, 0.032, el]].map(([y, x, r, w]) => ({ y, x: x * s, rx: r, rz: r, w, c: skin })), { seg: 10 });
    B.ball(0.233 * s, 0.935, 0.006, 0.037, 0.075, 0.052, skin, el, { seg: 10 }); B.ball(0.222 * s, 0.955, 0.052, 0.019, 0.04, 0.022, skin, el, { seg: 8, rows: 6 });
    // legs
    if (!gown) {
      const short = o.bottom === 'short', cl = short ? [[0.62, 0.108, 0.088, [[hp, 1]]], [0.5, 0.11, 0.088, [[hp, 0.6], [kn, 0.4]]], [0.47, 0.11, 0.086, [[hp, 0.5], [kn, 0.5]]]] : [[0.6, 0.108, 0.08, hp], [0.52, 0.11, 0.074, [[hp, 0.5], [kn, 0.5]]], [0.44, 0.111, 0.072, kn], [0.28, 0.112, 0.067, kn], [0.13, 0.112, 0.064, kn], [0.105, 0.112, 0.066, kn]];
      B.tube([[0.97, 0.078, 0.086, [['pelvis', 0.7], [hp, 0.3]]], [0.87, 0.09, 0.092, [['pelvis', 0.2], [hp, 0.8]]], [0.74, 0.104, 0.093, hp], ...cl].map(([y, x, r, w], i, a) => ({ y, x: x * s, rx: r, rz: r * 1.08, w, c: i === a.length - 1 ? mix(pants, '#1a1420', 0.25) : pants })), { seg: 12, bot: true });
      if (short) B.tube([[0.5, 0.05, [[hp, 0.4], [kn, 0.6]]], [0.42, 0.052, kn], [0.33, 0.056, kn], [0.2, 0.042, kn], [0.1, 0.036, kn]].map(([y, r, w]) => ({ y, x: 0.111 * s, z: y < 0.4 ? -0.006 : 0, rx: r, rz: r, w, c: skin })), { seg: 10 });
    } else B.tube([[0.4, 0.045, kn], [0.1, 0.038, kn]].map(([y, r, w]) => ({ y, x: 0.1 * s, rx: r, rz: r, w, c: skin })), { seg: 8 });
    if (o.shoes === 'sandal') { B.ball(0.112 * s, 0.055, 0.045, 0.048, 0.04, 0.115, skin, kn); B.ball(0.112 * s, 0.022, 0.045, 0.058, 0.022, 0.13, '#5a3a2a', kn); B.ball(0.112 * s, 0.075, 0.07, 0.052, 0.026, 0.026, '#5a3a2a', kn); }
    else { B.ball(0.112 * s, 0.075, 0.04, 0.06, 0.062, 0.122, shoe, kn, { f: (x, y, z) => (z > 0.3 && y > 0 ? 1 - y * 0.25 : 1) }); B.ball(0.112 * s, 0.028, 0.042, 0.066, 0.028, 0.134, o.sole || '#ffffff', kn); }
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
  const H = 'head', hy = 1.85, hij = o.style === 'hijab';
  B.tube([{ y: 1.76, rx: 0.056, rz: 0.056, c: skin, w: H }, { y: 1.68, rx: 0.053, rz: 0.053, c: skin, w: [['head', 0.5], ['spine', 0.5]] }, { y: 1.6, rx: 0.062, rz: 0.06, c: skin, w: 'spine' }], { seg: 12 });
  const jaw = (nx, ny, nz) => 1 - (ny < -0.1 ? step(0.1, 1, -ny) * 0.1 * (1 - max(0, nz) * 0.55) : 0);
  B.ball(0, hy, 0.004, 0.13, 0.155, 0.14, skin, H, { seg: 20, rows: 14, f: jaw });
  const dark = mix(skin, '#5a1f12', 0.42);
  B.ball(0, hy - 0.022, 0.143, 0.019, 0.021, 0.021, mix(skin, '#c0563a', 0.14), H, { seg: 10, rows: 6 });
  for (const s of [-1, 1]) {
    if (!hij) B.ball(0.13 * s, hy - 0.008, -0.002, 0.02, 0.036, 0.026, skin, H, { seg: 8, rows: 6 });
    B.ball(0.048 * s, hy + 0.012, 0.121, 0.024, 0.027, 0.016, '#fffdf8', H, { seg: 10, rows: 8 }); B.ball(0.046 * s, hy + 0.011, 0.131, 0.0145, 0.019, 0.0085, '#2a1a14', H, { seg: 10, rows: 8 }); B.ball(0.051 * s - 0.001, hy + 0.019, 0.138, 0.0045, 0.0055, 0.003, '#ffffff', H, { seg: 6, rows: 4 });
    B.ball(0.05 * s, hy + 0.056, 0.124, 0.027, 0.0068, 0.009, hij ? '#2a1c16' : mix(hair, '#1a100c', 0.3), H, { seg: 8, rows: 6, rz: -0.14 * s });
  }
  { const R = []; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1, x = t * 0.034, y = hy - 0.076 + t * t * 0.013, z = 0.1345 - t * t * 0.0085, h = 0.0052 * (1 - t * t * 0.75); R.push([B.v(x, y + h, z - 0.001, dark, H), B.v(x, y - h, z, dark, H)]); } for (let i = 0; i < 8; i++) B.idx.push(R[i][0], R[i][1], R[i + 1][0], R[i + 1][0], R[i][1], R[i + 1][1]); } // smile
  if (o.moustache) for (const s of [-1, 1]) B.ball(0.018 * s, hy - 0.052, 0.137, 0.022, 0.009, 0.01, hair, H, { seg: 8, rows: 6, rz: -0.3 * s });
  // hair: a shell that sinks into the head below the hairline
  const shell = (line, th = 0.075) => (nx, ny, nz) => { const l = line(nx, nz); const k = step(l - 0.1, l + 0.09, ny); return k <= 0 ? 0.8 * jaw(nx, ny, nz) : 0.93 + (0.07 + th) * k; };
  if (hij) {
    const sf = o.scarf || '#3f8f83', d2 = mix(sf, '#101828', 0.14);
    B.ball(0, hy, -0.004, 0.13, 0.155, 0.14, sf, H, { seg: 44, rows: 34, f: (x, y, z) => { const q = Math.hypot(x / 0.74, (y - 0.02) / 0.78); return z > 0 ? (q < 0.9 ? 0.78 : 0.94 + 0.19 * step(0.9, 1.02, q)) : 1.13; } });
    B.tube([[1.79, 0.128, 0.13, H, sf], [1.73, 0.13, 0.13, H, sf], [1.67, 0.142, 0.128, [['head', 0.5], ['spine', 0.5]], d2], [1.6, 0.2, 0.146, 'spine', sf], [1.5, 0.238, 0.165, 'spine', sf], [1.38, 0.236, 0.17, 'spine', sf], [1.35, 0.226, 0.166, 'spine', d2]].map(([y, rx, rz, w, c]) => ({ y, rx, rz, w, c, z: -0.002 })), { seg: 20 });
  } else if (o.hat !== 'helmet') {
    const wo = o.style === 'long' || o.style === 'bun';
    B.ball(0, hy, 0, 0.13, 0.155, 0.142, hair, H, { seg: 24, rows: 18, f: shell(wo ? (x, z) => (z > 0 ? 0.36 + z * 0.22 - abs(x) * 0.5 : -0.5) : (x, z) => (z > 0.1 ? 0.42 + z * 0.12 : z > -0.35 ? 0.12 : -0.38)) });
    if (!o.hat) { if (o.style === 'side') { B.ball(0.03, hy + 0.12, 0.075, 0.1, 0.05, 0.075, hair, H, { rz: -0.22 }); } else if (!wo) for (const [x, y, z, r] of [[-0.06, 0.128, 0.07, 0.052], [0.02, 0.142, 0.075, 0.058], [0.078, 0.122, 0.052, 0.048]]) B.ball(x, hy + y, z, r, r * 0.75, r, hair, H, { seg: 8, rows: 6 }); }
    if (o.style === 'bun') B.ball(0, hy + 0.06, -0.17, 0.07, 0.065, 0.06, hair, H);
    if (o.style === 'long') B.tube([[1.9, 0.12, 0.05, H, -0.095], [1.78, 0.132, 0.055, H, -0.1], [1.64, 0.125, 0.045, [['head', 0.6], ['spine', 0.4]], -0.115], [1.54, 0.09, 0.03, [['head', 0.3], ['spine', 0.7]], -0.13]].map(([y, rx, rz, w, z]) => ({ y, rx, rz, w, z, c: hair })), { seg: 14, bot: true });
  }
  const hc = o.hatCol || '#2f6b66', dome = (r, c, y, f) => B.ball(0, hy + y, -0.002, r, r * 1.1, r * 1.07, c, H, { seg: 20, rows: 14, f });
  if (o.hat === 'peci') B.tube([{ y: hy + 0.185, rx: 0.112, rz: 0.13, c: '#26262e', w: H }, { y: hy + 0.18, rx: 0.124, rz: 0.142, c: '#26262e', w: H }, { y: hy + 0.07, rx: 0.138, rz: 0.15, c: '#1a1a20', w: H }], { seg: 18, top: true });
  if (o.hat === 'cap') { dome(0.147, hc, 0.012, (x, y) => (y > 0.3 ? 1 : 0.86)); B.ball(0, hy + 0.066, 0.168, 0.095, 0.012, 0.085, mix(hc, '#101018', 0.2), H, { seg: 14 }); B.ball(0, hy + 0.176, 0, 0.014, 0.01, 0.014, '#fff3dc', H, { seg: 6, rows: 4 }); }
  if (o.hat === 'bucket') B.tube([[0.18, 0.09], [0.175, 0.118], [0.09, 0.142], [0.085, 0.146], [0.045, 0.205], [0.04, 0.2]].map(([y, r]) => ({ y: hy + y, rx: r, rz: r * 1.06, c: hc, w: H })), { seg: 18, top: true, bot: true });
  if (o.hat === 'caping') B.tube([[0.27, 0.01, '#d9b061'], [0.2, 0.12, '#e8c67a'], [0.13, 0.24, '#d9b061'], [0.075, 0.33, '#c79a4a'], [0.07, 0.32, '#a87c38']].map(([y, r, c]) => ({ y: hy + y, rx: r, rz: r, c, w: H })), { seg: 20, top: true, bot: true });
  if (o.hat === 'helmet') { dome(0.172, hc, 0.018, (x, y, z) => (z > 0.35 && y < 0.38 && y > -0.75 && abs(x) < 0.72 ? 0.78 : y < -0.62 ? 0.8 : 1)); B.ball(0, hy + 0.082, 0.128, 0.128, 0.018, 0.075, mix(hc, '#101018', 0.35), H, { seg: 14 }); B.ball(0, hy + 0.2, -0.01, 0.022, 0.012, 0.15, '#fff3dc', H, { seg: 8, rows: 6 }); }

  // skeleton
  const bones = {}, list = BN.map((n) => { const b = bones[n] = new THREE.Bone(); b.name = n; return b; });
  for (const n of BN) { const p = PARENT[n], a = J[n], b = p ? J[p] : [0, 0, 0]; bones[n].position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (p) bones[p].add(bones[n]); }
  const grp = new THREE.Group(), model = new THREE.Group(); grp.add(model); model.add(bones.pelvis); model.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list), mesh = (b, mat) => { const m = new THREE.SkinnedMesh(b.geo(), mat); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; model.add(m); m.bind(skel, new THREE.Matrix4()); return m; };
  mesh(B, bodyMat); const top = o.wear ? mesh(S, new THREE.MeshLambertMaterial({ vertexColors: true })) : null;
  const glasses = new THREE.Group(); glasses.visible = !!o.glasses; bones.head.add(glasses);
  if (o.glasses) glasses.add(new THREE.Mesh(merge([[G.ring(0.031, 0.005), '#33261f', -0.05, 0.12, 0.142], [G.ring(0.031, 0.005), '#33261f', 0.05, 0.12, 0.142], [G.box(0.04, 0.008, 0.008, 0.003), '#33261f', 0, 0.125, 0.146], [G.box(0.006, 0.008, 0.14, 0.003), '#33261f', -0.108, 0.125, 0.07, 0, -0.35], [G.box(0.006, 0.008, 0.14, 0.003), '#33261f', 0.108, 0.125, 0.07, 0, 0.35]]), propM));
  if (o.build) model.scale.set(o.build.w, o.build.h, o.build.w);
  const parts = { legL: bones.hip_L, legR: bones.hip_R, kneeL: bones.knee_L, kneeR: bones.knee_R, armL: bones.shoulder_L, armR: bones.shoulder_R, elbowL: bones.elbow_L, elbowR: bones.elbow_R, torso: bones.spine, pelvis: bones.pelvis, head: bones.head, shirt: top, glasses, pelvisY: 0.95 };
  return { group: grp, parts, phase: Math.random() * 6, gown };
}
const bodyMat = new THREE.MeshLambertMaterial({ vertexColors: true }); bodyMat.userData.solid = true;
const propM = propMat(); propM.userData.solid = true;

/* the crowd: ordinary people of Kediri, never the same twice */
export function randomPerson(rnd = Math.random, extra = {}) {
  const pick = (a) => a[Math.floor(rnd() * a.length)], woman = rnd() < 0.48;
  const tops = ['#e2583e', '#f2b53c', '#3f8f83', '#5b8fd0', '#f4e3c3', '#e98a9c', '#7fb352', '#8d6cc0', '#f08a4b', '#fafafa', '#2f5f8f'], o = { shirt: pick(tops), skin: pick(SKIN), hair: pick(['#2a1c16', '#1d1512', '#3a261c', '#2a1c16']), build: { h: 0.9 + rnd() * 0.12, w: 0.94 + rnd() * 0.16 }, glasses: rnd() < 0.12 };
  if (woman) {
    const hij = rnd() < 0.55; Object.assign(o, { style: hij ? 'hijab' : pick(['long', 'bun']), scarf: pick(['#f0c9a8', '#3f8f83', '#c9586a', '#5b7fb8', '#f4e3c3', '#8a5f86', '#d98a3c']), sleeve: hij || rnd() < 0.3 ? 'long' : 'short', bottom: hij ? pick(['skirt', 'skirt', 'long']) : pick(['long', 'skirt']), pants: pick(['#4b6a94', '#7a4f5a', '#3d4658', '#b9774a', '#5f7f6a']), shoes: pick(['#f4efe4', 'sandal', '#c9586a']) });
    o.build.h *= 0.96;
  } else {
    const sar = rnd() < 0.2; Object.assign(o, { style: pick(['short', 'short', 'side']), sleeve: rnd() < 0.25 ? 'long' : 'short', bottom: sar ? 'sarong' : pick(['long', 'long', 'short']), pants: sar ? pick(['#7a3f3a', '#3f6b5a', '#4a4f86']) : pick(['#4b6a94', '#3d4658', '#9a7a55', '#5a5f52']), shoes: sar ? 'sandal' : pick(['#f4efe4', '#3a3f4a', 'sandal', '#d9583e']), hat: sar ? pick(['peci', 'peci', '']) : pick(['', '', '', 'cap', 'bucket']), hatCol: pick(['#2f6b66', '#d9583e', '#f2b53c', '#3d4658']), moustache: rnd() < 0.18 });
  }
  return { ...o, ...extra };
}
