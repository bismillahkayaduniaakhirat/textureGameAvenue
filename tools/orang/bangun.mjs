/* Dolan Kediri - membangun model orang dari bahan MakeHuman (aset CC0).
   node tools/orang/bangun.mjs <folder bahan> <folder hasil> [bentuk]   (bentuk: pm pg pt wm wg wt; kosong = semua)
   folder bahan: src/ (base.obj, rig, target macrodetails) dan isi/ (makehuman_system_assets_cc0.zip yang sudah diekstrak).
   Hasil: satu berkas .bin (gzip) per bentuk badan: panjang JSON (uint32), JSON, lalu data (tiap potongan punya 3 tingkat detail).
   Teksturnya dibuat oleh tools/orang/tekstur.html. */
import fs from 'fs'; import zlib from 'node:zlib';
import path from 'path';
const [, , DIR, OUT, HANYA] = process.argv, { sin, cos, PI, abs, max, min, hypot, sqrt } = Math;
const teks = (p) => fs.readFileSync(path.join(DIR, p), 'utf8');
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return a.map((x) => x / l); };
const step = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- readers ---------- */
function obj(p) {
  const v = [], t = [], f = [], g = []; let k = '';
  for (const l of teks(p).split('\n')) {
    const q = l.trim().split(/\s+/);
    if (q[0] === 'v') v.push(q.slice(1, 4).map(Number)); else if (q[0] === 'vt') t.push([+q[1], +q[2]]); else if (q[0] === 'g') k = q[1];
    else if (q[0] === 'f') { f.push(q.slice(1).map((s) => { const [a, b] = s.split('/'); return [a - 1, b ? b - 1 : 0]; })); g.push(k); }
  }
  return { v, t: t.length ? t : [[0, 0]], f, g };
}
const target = (p) => teks(p).split('\n').filter((l) => /^\d/.test(l)).map((l) => l.trim().split(/\s+/).map(Number));
function mhclo(p) {
  const o = { ikat: [], hapus: new Set(), skala: {} }; let m = '';
  for (const l of teks(p).split('\n')) {
    const q = l.trim().split(/\s+/); if (!q[0] || q[0] === '#') continue;
    if (/_scale$/.test(q[0])) { o.skala[q[0][0]] = [+q[1], +q[2], +q[3]]; continue; }
    if (q[0] === 'verts') { m = 'v'; continue; } if (q[0] === 'delete_verts') { m = 'd'; continue; } if (q[0] === 'obj_file') o.obj = q[1];
    if (m === 'v') { if (/^\d/.test(q[0])) o.ikat.push(q.length < 6 ? [[+q[0], 0, 1], [1, 0, 0], [0, 0, 0]] : [[+q[0], +q[1], +q[2]], q.slice(3, 6).map(Number), q.slice(6, 9).map(Number)]); }
    if (m === 'd') for (let i = 0; i < q.length; i++) { if (q[i + 1] === '-') { for (let k = +q[i]; k <= +q[i + 2]; k++) o.hapus.add(k); i += 2; } else if (/^\d+$/.test(q[i])) o.hapus.add(+q[i]); }
  }
  return o;
}
const BASE = obj('src/3dobjs/base.obj'), RIG = JSON.parse(teks('src/rigs/default.mhskel')), BOBOT = JSON.parse(teks('src/rigs/default_weights.mhw')).weights;

/* ---------- skeleton of the game: MakeHuman ".R" is on -x, which the game calls L ---------- */
const BN = ['pelvis', 'spine', 'head', 'shoulder_L', 'elbow_L', 'shoulder_R', 'elbow_R', 'hip_L', 'knee_L', 'hip_R', 'knee_R', 'ankle_L', 'ankle_R', 'tangan_L', 'jari1_L', 'jari2_L', 'jempol_L', 'tangan_R', 'jari1_R', 'jari2_R', 'jempol_R'], BI = Object.fromEntries(BN.map((n, i) => [n, i]));
function keGame(b) {
  const s = b.endsWith('.R') ? 'L' : 'R', n = b.replace(/\.[LR]$/, '');
  if (/^(root|pelvis|spine05)/.test(n)) return [['pelvis', 1]]; if (n === 'spine04') return [['pelvis', 0.35], ['spine', 0.65]];
  if (/^(spine|breast|clavicle|shoulder01)/.test(n)) return [['spine', 1]]; if (n === 'neck01') return [['spine', 0.75], ['head', 0.25]]; if (n === 'neck02') return [['spine', 0.35], ['head', 0.65]];
  if (/^upperarm/.test(n)) return [['shoulder_' + s, 1]]; if (/^lowerarm/.test(n)) return [['elbow_' + s, 1]];
  if (/^finger1/.test(n)) return [['jempol_' + s, 1]]; if (/^finger.-1/.test(n)) return [['jari1_' + s, 1]]; if (/^finger/.test(n)) return [['jari2_' + s, 1]]; if (/^(wrist|metacarpal)/.test(n)) return [['tangan_' + s, 1]];
  if (/^upperleg/.test(n)) return [['hip_' + s, 1]]; if (/^lowerleg/.test(n)) return [['knee_' + s, 1]]; if (/^(foot|toe)/.test(n)) return [['ankle_' + s, 1]];
  return [['head', 1]];
}
const TULANG = Object.keys(RIG.bones), W = BASE.v.map(() => []); // full MakeHuman weights per vertex
TULANG.forEach((b, i) => { for (const [v, w] of BOBOT[b] || []) W[v].push([i, w]); });

/* ---------- body shapes ---------- */
const M = 'src/targets/macrodetails/', T = new Map(), tg = (n) => { if (!T.has(n)) T.set(n, target(M + n + '.target')); return T.get(n); };
const BENTUK = { // u = share of "old", g = share of "heavy"
  pm: { s: 'male', u: 0, g: 0.12, kulit: 0 }, pg: { s: 'male', u: 0.42, g: 0.62, kulit: 1 }, pt: { s: 'male', u: 0.85, g: 0, kulit: 2 },
  wm: { s: 'female', u: 0, g: 0, kulit: 3 }, wg: { s: 'female', u: 0.42, g: 0.55, kulit: 4 }, wt: { s: 'female', u: 0.85, g: 0.2, kulit: 5 },
};
function bentukkan(b) {
  const V = BASE.v.map((a) => a.slice()), add = (n, k) => { if (k) for (const [i, x, y, z] of tg(n)) { V[i][0] += x * k; V[i][1] += y * k; V[i][2] += z * k; } };
  for (const [age, k] of [['young', 1 - b.u], ['old', b.u]]) { add(`asian-${b.s}-${age}`, k); add(`universal-${b.s}-${age}-averagemuscle-averageweight`, k * (1 - b.g)); add(`universal-${b.s}-${age}-averagemuscle-maxweight`, k * b.g); }
  return V;
}

/* ---------- pose: arms hanging, legs straight, fingers relaxed ---------- */
const rot = (ax, a) => { const [x, y, z] = unit(ax), c = cos(a), s = sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mm = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], arah = (a, b, k = 1) => { a = unit(a); b = unit(b); const x = cross(a, b), l = hypot(...x); return l < 1e-6 ? I3 : rot(x, Math.atan2(l, dot(a, b)) * k); };
function pose(V) {
  const jo = (n) => { const l = RIG.joints[n]; return [0, 1, 2].map((k) => l.reduce((s, i) => s + V[i][k], 0) / l.length); }, H = {}; for (const b of TULANG) H[b] = [jo(b + '____head'), jo(b + '____tail')];
  const R = {}, telapak = {}; // world rotation per bone; palm normals
  for (const s of ['L', 'R']) {
    const q = s === 'L' ? 1 : -1, up = sub(H['lowerarm01.' + s][0], H['upperarm01.' + s][0]), lo = sub(H['wrist.' + s][0], H['lowerarm01.' + s][0]);
    const Ru = arah(up, [0.13 * q, -1, -0.03]), Rl = mm(arah(mv(Ru, lo), [0.05 * q, -1, 0.14]), Ru);
    R['clavicle.' + s] = arah(up, [0.13 * q, -1, -0.03], 0.1); R['shoulder01.' + s] = arah(up, [0.13 * q, -1, -0.03], 0.42); R['upperarm01.' + s] = arah(up, [0.13 * q, -1, -0.03], 0.93); R['upperarm02.' + s] = Ru; R['lowerarm01.' + s] = R['lowerarm02.' + s] = R['wrist.' + s] = Rl;
    // palm normal from the knuckles; fingers curl towards the palm
    const w = H['wrist.' + s][0], k2 = H['finger2-1.' + s][0], k5 = H['finger5-1.' + s][0]; let nrm = unit(cross(sub(k2, w), sub(k5, w))); const mid = H['finger3-3.' + s][1]; if (dot(nrm, [0, -1, 0]) < 0) nrm = nrm.map((x) => -x); telapak[s] = mv(Rl, nrm);
    for (let f = 2; f <= 5; f++) { let a = 0; for (let k = 1; k <= 3; k++) { a += [0.24, 0.36, 0.22][k - 1] * (0.85 + f * 0.07); const n = `finger${f}-${k}.${s}`, d = sub(H[n][1], H[n][0]); R[n] = mm(Rl, rot(cross(d, nrm), a)); } }
    { let a = 0; for (let k = 2; k <= 3; k++) { a += 0.2; const n = `finger1-${k}.${s}`, d = sub(H[n][1], H[n][0]); R[n] = mm(Rl, rot(cross(d, sub(k5, w)), a)); } }
    const th = sub(H['lowerleg01.' + s][0], H['upperleg01.' + s][0]), sh = sub(H['foot.' + s][0], H['lowerleg01.' + s][0]);
    const Rh = arah(th, [0.02 * q, -1, 0]), Rk = arah(sh, [0.0, -1, -0.015]); R['pelvis.' + s] = I3; R['upperleg01.' + s] = R['upperleg02.' + s] = Rh; R['lowerleg01.' + s] = R['lowerleg02.' + s] = Rk; R['foot.' + s] = rot([0, 1, 0], -0.02 * q);
  }
  const wr = {}, wp = {}, get = (b) => { if (wr[b]) return; const p = RIG.bones[b].parent; if (!p) { wr[b] = I3; wp[b] = H[b][0]; return; } get(p); wr[b] = R[b] || wr[p]; const d = mv(wr[p], sub(H[b][0], H[p][0])); wp[b] = d.map((x, i) => x + wp[p][i]); };
  TULANG.forEach(get);
  const MB = TULANG.map((b) => [wr[b], H[b][0], wp[b]]);
  const skin = (p, w) => { const o = [0, 0, 0]; let s = 0; for (const [i, k] of w) { const [r, a, c] = MB[i], q = mv(r, sub(p, a)); for (let j = 0; j < 3; j++) o[j] += (q[j] + c[j]) * k; s += k; } return s ? o.map((x) => x / s) : p; };
  return { skin, J: (b) => wp[b], telapak };
}
const gab = (list) => { const m = new Map(); let s = 0; for (const [w, k] of list) for (const [i, x] of w) { m.set(i, (m.get(i) || 0) + x * k); } for (const [i, x] of m) x > 1e-4 ? (s += x) : m.delete(i); return [...m].map(([i, x]) => [i, x / s]); };
const PETA = TULANG.map(keGame), keG = (w) => { const a = new Float32Array(BN.length); for (const [i, k] of w) for (const [n, q] of PETA[i]) a[BI[n]] += k * q; return a; };

/* ---------- mesh pieces: { p, n, uv, uv2, kd, w } per vertex and triangles; lay = texture layer ---------- */
const WARNA = { kulit: 0, baju: 1, celana: 2, rambut: 3, sepatu: 4, polos: 5, kerudung: 6, topi: 7, celemek: 8, tas: 9, hitam: 10, topi2: 11, alas: 12, tas2: 13, dalam: 14, celemek2: 15 };
// faces: list of [[vertex, uv], ...]; P/N/WG by vertex; split by uv (and by uv2 class)
function potong(faces, P, N, WG, uvOf, kd, lay, uv2Of) {
  const o = { p: [], n: [], uv: [], uv2: [], w: [], kd: [], src: [], tri: [], lay }, m = new Map();
  for (const f of faces) {
    const u2 = uv2Of ? uv2Of(f.map((c) => c[0])) : null, id = f.map(([v, t], i) => {
      const a = uvOf(t, v), b = u2 ? u2[i] : [0, 0], k = `${v},${a[0].toFixed(5)},${a[1].toFixed(5)},${b[0].toFixed(3)},${b[1].toFixed(3)}`;
      if (!m.has(k)) { m.set(k, o.p.length); o.p.push(P[v]); o.n.push(N[v]); o.uv.push(a); o.uv2.push(b); o.w.push(WG[v]); o.kd.push(typeof kd === 'function' ? kd(v) : kd); o.src.push(v); } return m.get(k);
    });
    for (let i = 1; i + 1 < id.length; i++) if (id[0] !== id[i] && id[i] !== id[i + 1] && id[0] !== id[i + 1]) o.tri.push([id[0], id[i], id[i + 1]]);
  }
  return o;
}
const normal = (P, faces) => { const N = P.map(() => [0, 0, 0]); for (const f of faces) { const a = P[f[0][0]], b = P[f[1][0]], c = P[f[2][0]], d = f[3] ? P[f[3][0]] : a, n = f[3] ? cross(sub(c, a), sub(d, b)) : cross(sub(b, a), sub(c, a)); for (const [v] of f) for (let k = 0; k < 3; k++) N[v][k] += n[k]; } return N.map(unit); };
const komponen = (faces, n) => { const p = Array.from({ length: n }, (_, i) => i), find = (a) => { while (p[a] !== a) a = p[a] = p[p[a]]; return a; }; for (const f of faces) for (const [v] of f) p[find(v)] = find(f[0][0]); return (v) => find(v); };

/* ---------- simplification: quadric error, half-edge collapse (vertices keep their own uv and weights) ---------- */
function ringkas(o, goal) {
  if (o.tri.length <= goal) return o.tri;
  const key = new Map(), pos = o.p.map((p) => { const k = p.map((x) => x.toFixed(4)).join(); if (!key.has(k)) key.set(k, key.size); return key.get(k); }), nP = key.size, P = []; o.p.forEach((p, i) => { P[pos[i]] ??= p; });
  const tri = o.tri.filter((t) => pos[t[0]] !== pos[t[1]] && pos[t[1]] !== pos[t[2]] && pos[t[0]] !== pos[t[2]]).map((t) => t.slice()), hid = tri.map(() => true), adj = Array.from({ length: nP }, () => new Set()), Q = Array.from({ length: nP }, () => new Float64Array(10));
  const addQ = (q, n, d, w) => { const [a, b, c] = n; const v = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; for (let i = 0; i < 10; i++) q[i] += v[i] * w; };
  const ev = (q, p) => { const [x, y, z] = p; return q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9]; };
  const edge = new Map(), ek = (a, b) => (a < b ? a * nP + b : b * nP + a);
  tri.forEach((t, i) => { const [a, b, c] = t.map((v) => pos[v]), n0 = cross(sub(P[b], P[a]), sub(P[c], P[a])), ar = hypot(...n0) / 2, n = unit(n0); for (const v of [a, b, c]) { adj[v].add(i); addQ(Q[v], n, -dot(n, P[a]), ar + 1e-7); } for (const [u, v] of [[a, b], [b, c], [c, a]]) { const k = ek(u, v); if (!edge.has(k)) edge.set(k, []); edge.get(k).push(i); } });
  const tepi = new Uint8Array(nP);
  for (const [k, l] of edge) if (l.length !== 2) { const a = Math.floor(k / nP), b = k % nP, t = tri[l[0]].map((v) => pos[v]), n = unit(cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]]))), e = sub(P[b], P[a]), q = unit(cross(e, n)), w = dot(e, e) * 4; for (const v of [a, b]) { tepi[v] = 1; addQ(Q[v], q, -dot(q, P[a]), w); } }
  const ver = new Uint32Array(nP), heap = []; const less = (a, b) => a[0] < b[0];
  const push = (x) => { heap.push(x); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (!less(heap[i], heap[p])) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } };
  const pop = () => { const r = heap[0], x = heap.pop(); if (heap.length) { heap[0] = x; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++; if (!less(heap[c], heap[i])) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return r; };
  const nb = (v) => { const s = new Set(); for (const t of adj[v]) for (const q of tri[t]) if (pos[q] !== v) s.add(pos[q]); return s; };
  const cost = (u, v) => { const q = Q[u].map((x, i) => x + Q[v][i]); return ev(q, P[v]) + 1e-9 * dot(sub(P[u], P[v]), sub(P[u], P[v])); };
  const isi = (u) => { for (const v of nb(u)) push([cost(u, v), u, v, ver[u], ver[v]]); };
  for (let u = 0; u < nP; u++) isi(u);
  let left = tri.length;
  while (left > goal && heap.length) {
    const [, u, v, a, b] = pop(); if (ver[u] !== a || ver[v] !== b) continue;
    const sh = [...adj[u]].filter((t) => tri[t].some((q) => pos[q] === v)); if (!sh.length) continue;
    if (tepi[u] && sh.length !== 1) continue;
    const map = new Map(); let ok = true;
    for (const t of sh) { const x = tri[t].find((q) => pos[q] === u), y = tri[t].find((q) => pos[q] === v); if (map.has(x) && map.get(x) !== y) ok = false; map.set(x, y); }
    if (!ok) continue;
    const nu = nb(u), nv = nb(v); let common = 0; for (const x of nu) if (nv.has(x)) common++; if (common !== sh.length) continue;
    for (const t of adj[u]) { if (sh.includes(t)) continue; const T = tri[t], i = T.findIndex((q) => pos[q] === u); if (!map.has(T[i])) { ok = false; break; } const A = T.map((q) => P[pos[q]]), n1 = cross(sub(A[1], A[0]), sub(A[2], A[0])); A[i] = P[v]; const n2 = cross(sub(A[1], A[0]), sub(A[2], A[0])); if (dot(unit(n1), unit(n2)) < 0.25) { ok = false; break; } }
    if (!ok) continue;
    for (const t of sh) { hid[t] = false; left--; for (const q of tri[t]) adj[pos[q]].delete(t); }
    for (const t of adj[u]) { const T = tri[t], i = T.findIndex((q) => pos[q] === u); T[i] = map.get(T[i]); adj[v].add(t); } adj[u].clear(); if (tepi[u]) tepi[v] = 1;
    for (let i = 0; i < 10; i++) Q[v][i] += Q[u][i]; ver[u]++; ver[v]++; isi(v); for (const x of nb(v)) push([cost(x, v), x, v, ver[x], ver[v]]);
  }
  return tri.filter((_, i) => hid[i]);
}

/* ---------- textures: 1024 px layers. q = quarter of a layer: [column, row] ---------- */
const LAP = { kaos: 6, panjang: 7, kemeja: 8, jaket: 9, kaosW: 10, blusW: 11, rambut: 12, kecil: 13 };
const seper = (c, r) => (t) => [(c + min(1, max(0, t[0]))) / 2, (r + min(1, max(0, t[1]))) / 2], utuh = (t) => [min(1, max(0, t[0])), min(1, max(0, t[1]))];
const PUTIH = () => [0.975, 0.4766]; // plain white corner of layer "kecil"

fs.mkdirSync(OUT, { recursive: true });
for (const [nama, B] of Object.entries(BENTUK).filter(([n]) => !HANYA || n === HANYA)) {
  const V0 = bentukkan(B), PO = pose(V0), wanita = B.s === 'female';
  // scale so that the hips sit where the vehicles' seats expect them, soles on the ground
  const raw = V0.map((p, i) => (W[i].length ? PO.skin(p, W[i]) : p)), HJ = (n, s) => PO.J(n + s);
  const kakiY = min(...raw.slice(0, 13380).map((p) => p[1])), SK = 0.925 / (HJ('upperleg01', '.L')[1] - kakiY), ZO = HJ('upperleg01', '.L')[2] + 0.12;
  const S = (p) => [p[0] * SK, (p[1] - kakiY) * SK + 0.018, (p[2] - ZO) * SK], PB = raw.map(S);
  const J = { pelvis: S([0, HJ('upperleg01', '.L')[1] + 0.1, HJ('upperleg01', '.L')[2]]), spine: S([0, ...HJ('spine04', '').slice(1)]), head: S([0, ...HJ('neck02', '').slice(1)]) };
  for (const [g, m] of [['L', '.R'], ['R', '.L']]) { J['shoulder_' + g] = S(HJ('upperarm01', m)); J['elbow_' + g] = S(HJ('lowerarm01', m)); J['hip_' + g] = S(HJ('upperleg01', m)); J['knee_' + g] = S(HJ('lowerleg01', m)); J['ankle_' + g] = S(HJ('foot', m)); }
  // hands: joints, and what a hand needs to close around a bar (point in the palm, palm normal, finger direction, thumb axis)
  const genggam = {}, tengah = (l) => l[0].map((_, k) => l.reduce((a, p) => a + p[k], 0) / l.length);
  for (const [g, m] of [['L', '.R'], ['R', '.L']]) {
    const jr = (f, k) => S(HJ('finger' + f + '-' + k, m)); J['tangan_' + g] = S(HJ('wrist', m)); J['jari1_' + g] = tengah([2, 3, 4, 5].map((f) => jr(f, 1))); J['jari2_' + g] = tengah([2, 3, 4, 5].map((f) => jr(f, 2))); J['jempol_' + g] = jr(1, 1);
    const n = unit(PO.telapak[m[1]]), k = unit(sub(jr(2, 1), jr(5, 1))), d0 = cross(n, k), d = unit(dot(d0, sub(J['jari1_' + g], J['tangan_' + g])) < 0 ? d0.map((x) => -x) : d0), t = unit(sub(jr(1, 3), jr(1, 1)));
    genggam[g] = { p: J['jari1_' + g].map((x, i) => x + n[i] * 0.03 + d[i] * 0.004), n, d, tekuk: unit(cross(d, n)), jempol: unit(cross(t, n)) };
  }
  const NB = normal(PB, BASE.f.filter((_, i) => BASE.g[i] === 'body')), WB = W.map(keG);
  const potongan = {}, simpan = (n, o, lod) => { if (!o.tri.length) throw Error(nama + ' ' + n + ' kosong'); potongan[n] = { o, lod: lod.map((g) => (g ? ringkas(o, g) : [])) }; };
  const badan = BASE.f.map((f, i) => [f, BASE.g[i]]).filter(([, g]) => g === 'body').map(([f]) => f);

  /* measures used by the hand-made clothes */
  const kep = badan.flat().map(([v]) => v).filter((v) => WB[v][BI.head] > 0.9), hy = kep.map((v) => PB[v]);
  const puncak = max(...hy.map((p) => p[1])), mata = S(PO.J('eye.L')), dagu = min(...hy.filter((p) => abs(p[0]) < 0.012 && p[2] > mata[2] - 0.015 && p[1] > J.head[1]).map((p) => p[1])), depan = max(...hy.map((p) => p[2]));
  const kr = hy.filter((p) => p[1] > mata[1] + 0.045), KX = max(...kr.map((p) => p[0])), KZ0 = min(...kr.map((p) => p[2])), KZ1 = max(...kr.map((p) => p[2])), KC = [0, mata[1] + 0.02, (KZ0 + KZ1) / 2], KZ = (KZ1 - KZ0) / 2;
  const mulut = [0, dagu + (mata[1] - dagu) * 0.36];

  /* uv2: where the shirt prints and the fabric patterns go (u around the body, v down; sleeves below 0.82) */
  const bungkus = (P, WG) => (vs) => {
    const arm = vs.map((v) => { const w = WG[v]; return [w[3] + w[4], w[5] + w[6]]; }), sL = arm.reduce((s, a) => s + a[0], 0) / vs.length, sR = arm.reduce((s, a) => s + a[1], 0) / vs.length, side = sL > 0.55 ? 'L' : sR > 0.55 ? 'R' : '';
    const r = vs.map((v) => { const p = P[v]; if (side) { const a = J['shoulder_' + side], b = J['elbow_' + side], t = (a[1] + 0.06 - p[1]) / 0.6, c = [a[0] + (b[0] - a[0]) * (a[1] - p[1]) / (a[1] - b[1]), a[2] + (b[2] - a[2]) * (a[1] - p[1]) / (a[1] - b[1])]; return [0.5 + Math.atan2(p[0] - c[0], p[2] - c[1]) / (2 * PI), 0.82 + 0.175 * min(1, max(0, t))]; } return [0.5 + Math.atan2(p[0], p[2] - 0.0) / (2 * PI), min(0.8, max(0, (J.shoulder_L[1] + 0.1 - p[1]) / 0.76 * 0.8))]; });
    if (max(...r.map((a) => a[0])) - min(...r.map((a) => a[0])) > 0.5) for (const a of r) if (a[0] < 0.5) a[0] += 1; return r;
  };

  /* clothes that come with MakeHuman, fitted to this body */
  const cache = new Map();
  const pasang = (dir) => {
    if (cache.has(dir)) return cache.get(dir); const f = dir.split('/').pop(), m = mhclo(`isi/${dir}/${f}.mhclo`), O = obj(`isi/${dir}/${m.obj}`), sk = [0, 1, 2].map((k) => { const q = m.skala['xyz'[k]]; return q ? abs(V0[q[0]][k] - V0[q[1]][k]) / q[2] : 1; });
    const w = m.ikat.map(([i, b]) => gab(i.map((v, k) => [W[v], max(0, b[k])]))), P = m.ikat.map(([i, b, d], n) => S(PO.skin([0, 1, 2].map((k) => i.reduce((s, v, q) => s + V0[v][k] * b[q], 0) + d[k] * sk[k]), w[n])));
    const r = { P, N: normal(P, O.f), W: w.map(keG), O, hapus: m.hapus }; cache.set(dir, r); return r;
  };
  const bagian = (dir, pilih, uv, kd, lay, up2) => { const a = pasang(dir), k = komponen(a.O.f, a.P.length), g = new Map(); a.P.forEach((p, v) => { const c = k(v); if (!g.has(c)) g.set(c, []); g.get(c).push(p); });
    const box = new Map([...g].map(([c, l]) => [c, { y0: min(...l.map((p) => p[1])), y1: max(...l.map((p) => p[1])), n: l.length }])); return potong(a.O.f.filter((f) => pilih(box.get(k(f[0][0])), f.map((c) => a.P[c[0]]))), a.P, a.N, a.W, (t) => uv(a.O.t[t]), kd, lay, up2 ? bungkus(a.P, a.W) : null); };
  // the shirt under the jacket is recognised by its place in the jacket's texture
  const dalamJaket = (dir) => { const a = pasang(dir), g = new Map(), kotak = (x, y) => (x < 0.21 && y > 0.12 && y < 0.22) || (x > 0.57 && x < 0.7 && y < 0.3) || (x > 0.83 && y > 0.25 && y < 0.55) || (x > 0.6 && x < 0.8 && y > 0.55 && y < 0.64); for (const f of a.O.f) for (const [v, t] of f) { const q = g.get(v) || [0, 0]; q[kotak(a.O.t[t][0], 1 - a.O.t[t][1]) ? 1 : 0]++; g.set(v, q); } return (v) => (g.get(v)[1] > g.get(v)[0] && abs(a.P[v][0]) < (a.P[v][1] > J.shoulder_L[1] - 0.13 ? 0.1 : 0.056) ? WARNA.dalam : WARNA.baju); };
  const atas = (b) => b.y1 > J.pelvis[1] + 0.25, bawah = (b) => !atas(b);
  const SUIT = wanita ? { pendek: ['clothes/female_casualsuit01', LAP.kaosW], panjang: ['clothes/female_elegantsuit01', LAP.blusW], kemeja: ['clothes/female_elegantsuit01', LAP.blusW], jaket: ['clothes/male_casualsuit05', LAP.jaket] }
    : { pendek: ['clothes/male_casualsuit04', LAP.kaos], panjang: ['clothes/male_casualsuit02', LAP.panjang], kemeja: ['clothes/male_casualsuit03', LAP.kemeja], jaket: ['clothes/male_casualsuit05', LAP.jaket] };
  for (const [n, [d, l]] of Object.entries(SUIT)) simpan('atas_' + n, bagian(d, atas, utuh, n === 'jaket' ? dalamJaket(d) : WARNA.baju, l, true), [3600, 1000, 240]);
  const jeans = wanita ? SUIT.pendek : SUIT.pendek; const lutut = J.knee_L[1];
  simpan('celana_panjang', bagian(jeans[0], bawah, utuh, WARNA.celana, jeans[1]), [2200, 560, 150]);
  simpan('celana_pendek', bagian(jeans[0], (b, P) => bawah(b) && P.reduce((s, p) => s + p[1], 0) / P.length > lutut - 0.07, utuh, WARNA.celana, jeans[1]), [1800, 420, 110]);
  simpan('sepatu_kets', bagian('clothes/shoes05', () => true, seper(0, 1), WARNA.sepatu, LAP.kecil), [1700, 420, 80]);
  simpan('sepatu_kulit', bagian('clothes/shoes04', () => true, seper(1, 1), WARNA.sepatu, LAP.kecil), [1700, 420, 80]);
  const RB = wanita ? { panjang: ['long01', 0, 0], kuncir: ['ponytail01', 1, 0], bob: ['short03', 1, 0, LAP.kecil] } : { pendek: ['short02', 0, 1], samping: ['short04', 1, 1] };
  for (const [n, [f, c, r, l]] of Object.entries(RB)) simpan('rambut_' + n, bagian('hair/' + f, () => true, seper(c, r), WARNA.rambut, l ?? LAP.rambut), [3400, 1100, 300]);
  if (!wanita) simpan('rambut_cepak', bagian('hair/short03', () => true, seper(1, 0), WARNA.rambut, LAP.kecil), [2400, 800, 260]);
  // eyes, brows and lashes share one quarter of the layer: [x, y, size] in 1/4 steps of that quarter
  const kecil = (x, y, w, h) => (t) => [(x + min(1, max(0, t[0])) * w) / 2, (y + min(1, max(0, t[1])) * h) / 2];
  simpan('mata', bagian('eyes/low-poly', () => true, kecil(0, 0, 0.5, 0.5), WARNA.polos, LAP.kecil), [200, 90, 24]);
  simpan('alis', bagian('eyebrows/' + (wanita ? 'eyebrow009' : 'eyebrow001'), () => true, kecil(0, wanita ? 0.5 : 0.75, 1, 0.25), WARNA.rambut, LAP.kecil), [200, 60, 0]);
  simpan('bulu', bagian('eyelashes/' + (wanita ? 'eyelashes01' : 'eyelashes02'), () => true, kecil(0.5, 0, 0.5, 0.5), WARNA.hitam, LAP.kecil), [400, 0, 0]);

  /* the skin that stays visible: head, hands, forearms, shins, feet (mouth cavity dropped by its place in the skin texture) */
  const hP = pasang(SUIT.pendek[0]).hapus, hK = pasang(SUIT.kemeja[0]).hapus, hS = pasang('clothes/shoes05').hapus, ya = (h, f) => f.every(([v]) => h.has(v)), uvB = (t) => utuh(BASE.t[t]);
  const dalam = (f) => { const u = f.reduce((s, c) => s + BASE.t[c[1]][0], 0) / f.length, v = 1 - f.reduce((s, c) => s + BASE.t[c[1]][1], 0) / f.length; return u > 0.27 && u < 0.44 && v > 0.62 && v < 0.87 && WB[f[0][0]][BI.head] > 0.5; };
  const ket = (f) => { const y = f.reduce((s, c) => s + PB[c[0]][1], 0) / f.length, w = WB[f[0][0]], tg = w.slice(13).reduce((a, b) => a + b, 0), arm = w[3] + w[4] + w[5] + w[6] + tg; return { y, arm, lengan: w[4] + w[6] + tg, kaki: w[7] + w[8] + w[9] + w[10] + w[11] + w[12] }; };
  const K = [], L = [], Tg = [], Bt = [], Kk = [];
  for (const f of badan) { const k = ket(f); if (k.kaki > 0.5) { if (ya(hS, f) || k.y < 0.1) Kk.push(f); else if (k.y < lutut + 0.09) Bt.push(f); } else if (k.arm > 0.5) { const el = PB[f[0][0]][1]; if (el < J.elbow_L[1] - 0.2) Tg.push(f); else if (!ya(hP, f)) L.push(f); } else if (!dalam(f) && k.y > J.shoulder_L[1] - 0.06 && !(ya(hP, f) && ya(hK, f))) K.push(f); }
  const kul = (F) => potong(F, PB, NB, WB, uvB, WARNA.kulit, B.kulit);
  simpan('kepala', kul(K), [6200, 1300, 320]); simpan('tangan', kul(Tg), [2200, 520, 110]); simpan('lengan', kul(L), [700, 260, 80]); simpan('betis', kul(Bt), [500, 180, 60]); simpan('kaki', kul(Kk), [1400, 320, 60]);

  /* ---------- hand-made: hijab, long skirt / sarong, sandals, hats, apron, bag, glasses ---------- */
  const tris = [...K, ...badan.filter((f) => { const w = WB[f[0][0]]; return w[1] > 0.5 && w[3] + w[4] + w[5] + w[6] < 0.35; })].flatMap((f) => (f[3] ? [[f[0][0], f[1][0], f[2][0]], [f[0][0], f[2][0], f[3][0]]] : [[f[0][0], f[1][0], f[2][0]]])).map((t) => t.map((v) => PB[v]));
  const ray = (o, d) => { let far = 0; for (const [a, b, c] of tris) { const e = sub(b, a), g = sub(c, a), h = cross(d, g), q = dot(e, h); if (abs(q) < 1e-12) continue; const s = sub(o, a), u = dot(s, h) / q; if (u < 0 || u > 1) continue; const r = cross(s, e), v = dot(d, r) / q; if (v < 0 || u + v > 1) continue; const t = dot(g, r) / q; if (t > far) far = t; } return far; };
  const bw = (o) => { const a = new Float32Array(BN.length); for (const k in o) a[BI[k]] = o[k]; return a; };
  // a grid of vertices (rows x columns, columns closed) turned into a piece
  const kisi = (rows, kd, o = {}) => {
    const P = [], WG = [], KD = [], UV2 = [], f = [], R = rows.length, C = rows[0].length;
    rows.forEach((r, j) => r.forEach((c, i) => { P.push(c.p); WG.push(c.w); KD.push(c.kd ?? kd); UV2.push(c.u2 || [i / (C - 1), j / (R - 1)]); }));
    for (let j = 0; j + 1 < R; j++) for (let i = 0; i + 1 < C; i++) { const q = [j * C + i, (j + 1) * C + i, (j + 1) * C + i + 1, j * C + i + 1]; if (o.lubang?.(j, i)) continue; f.push(q.map((v) => [v, v])); }
    const N = normal(P, f); for (let j = 0; j < R; j++) if (!o.buka) { const a = j * C, b = a + C - 1, n = unit(N[a].map((x, k) => x + N[b][k])); N[a] = N[b] = n; }
    return potong(f, P, N, WG, o.uv || PUTIH, (v) => KD[v], o.lay ?? LAP.kecil, (vs) => vs.map((v) => UV2[v]));
  };
  const satu = (...l) => { const o = { p: [], n: [], uv: [], uv2: [], w: [], kd: [], src: [], tri: [], lay: l[0].lay }; for (const q of l) { const b = o.p.length; for (const k of ['p', 'n', 'uv', 'uv2', 'w', 'kd', 'src']) for (const x of q[k]) o[k].push(x); for (const t of q.tri) o.tri.push(t.map((i) => i + b)); } return o; };

  { // hijab: a tight cloth from the crown to the chest, pulled straight over the hollows, with an oval opening for the face
    const C = 64, hem = J.shoulder_L[1] - 0.17, r0 = [], ys = [], arah0 = (i) => i / C * 2 * PI - PI, head = bw({ head: 1 });
    const NK = 18, NB2 = 26, c0 = [0, mata[1], KC[2]]; const prof = Array.from({ length: C }, () => []);
    for (let i = 0; i < C; i++) { const a = arah0(i), d = [sin(a), cos(a)];
      for (let j = 0; j <= NK; j++) { const e = PI / 2 * (1 - j / NK), v = [d[0] * cos(e), sin(e), d[1] * cos(e)], t = ray(c0, v); prof[i].push([t * cos(e), c0[1] + t * sin(e), t]); }
      for (let j = 1; j <= NB2; j++) { const y = c0[1] + (hem - c0[1]) * j / NB2, z = c0[2] + (0.0 - c0[2]) * step(dagu + 0.03, J.shoulder_L[1], y), t = ray([0, y, z], [d[0], 0, d[1]]), cap = 1 / sqrt((d[0] / 0.185) ** 2 + (d[1] / 0.2) ** 2); prof[i].push([min(t, cap), y, t, z]); } }
    // the cloth hangs straight between the parts that stick out: upper hull of radius over height
    for (const q of prof) { const L2 = q.slice(NK), h = []; for (const p of L2) { while (h.length > 1) { const [a, b] = [h.at(-2), h.at(-1)]; if ((b[0] - a[0]) * (a[1] - p[1]) <= (p[0] - a[0]) * (a[1] - b[1])) h.pop(); else break; } h.push(p); }
      let k = 0; for (const p of L2) { while (k + 2 < h.length && h[k + 1][1] >= p[1]) k++; const [a, b] = [h[k], h[k + 1] || h[k]], t = a[1] === b[1] ? 0 : (a[1] - p[1]) / (a[1] - b[1]); p[4] = a[0] + (b[0] - a[0]) * min(1, max(0, t)); } q.slice(0, NK).forEach((p) => (p[4] = p[0])); }
    for (let k = 0; k < 6; k++) { const s0 = prof.map((q) => q.map((p) => p[4])); prof.forEach((q, i) => { for (let j = 1; j < NK + 5; j++) q[j][4] = max(s0[i][j] * 0.5 + (s0[(i + 1) % C][j] + s0[(i + C - 1) % C][j] + s0[i][j - 1] + s0[i][j + 1]) / 8, q[j][0] - 0.004); }); } // no creases over the crown
    const ov = { x: KX * 0.80, y1: mata[1] + 0.062 * (puncak - dagu) / 0.225, y0: dagu + 0.004 }, oy = (ov.y1 + ov.y0) / 2, oh = (ov.y1 - ov.y0) / 2;
    const rows = []; for (let j = 0; j <= NK + NB2; j++) { const row = []; for (let i = 0; i <= C; i++) { const q = prof[i % C][j], L3 = prof[(i + C - 1) % C][j][4], L4 = prof[(i + 1) % C][j][4], a = arah0(i), jatuh = step(dagu + 0.02, hem, q[1]), k = (q[4] * 2 + L3 + L4) / 4;
        const lip = 0.012 + jatuh * (0.012 + 0.009 * sin(a * 7 + q[1] * 40) + 0.006 * sin(a * 11 - q[1] * 26 + 1)) + (1 - jatuh) * 0.0022 * sin(q[1] * 95 + abs(a) * 9), r = k + (j ? lip : 0), z = q[3] ?? c0[2];
        const y = q[1] + (j < NK ? 0.012 * sin(PI / 2 * (1 - j / NK)) : 0) - jatuh * 0.05 * max(0, cos(a)) ** 2; row.push({ p: [sin(a) * r, y, z + cos(a) * r], w: bw({ head: 1 - step(dagu + 0.015, J.shoulder_L[1] + 0.02, y), spine: step(dagu + 0.015, J.shoulder_L[1] + 0.02, y) || 1e-6 }), u2: [0.5 + a / (2 * PI), (puncak + 0.02 - y) / 0.95] }); } rows.push(row); }
    const di = (p) => p[2] > KC[2] + 0.02 ? hypot(p[0] / ov.x, (p[1] - oy) / oh) : 9, dalamO = rows.map((r) => r.map((c) => di(c.p) < 1));
    rows.forEach((r, j) => r.forEach((c, i) => { if (!dalamO[j][i]) return; const edge = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([a, b]) => rows[j + a]?.[i + b] && !dalamO[j + a][i + b]); c.tepi = edge; if (edge) { const k = di(c.p), x = c.p[0] / k, y = oy + (c.p[1] - oy) / k; let z = 0; for (const q of [0]) z = ray([x, y, -0.02], [0, 0, 1]) - 0.02; c.p = [x, y, max(z + 0.006, 0)]; c.w = bw({ head: 1 }); } }));
    simpan('hijab', kisi(rows, WARNA.kerudung, { lubang: (j, i) => [[j, i], [j + 1, i], [j, i + 1], [j + 1, i + 1]].every(([a, b]) => dalamO[a][b]) }), [5200, 1100, 300]);
  }
  { // long skirt and sarong: MakeHuman's skirt helper with folds
    const F = BASE.f.filter((_, i) => BASE.g[i] === 'helper-skirt'); const ids = [...new Set(F.flat().map((c) => c[0]))], ys = ids.map((v) => PB[v][1]), y0 = min(...ys), y1 = max(...ys);
    const Q = PB.slice(), Wq = WB.slice(); for (const v of ids) { const p = PB[v], a = Math.atan2(p[0], p[2]), t = (y1 - p[1]) / (y1 - y0), k = 1 + step(0.25, 1, t) * (0.035 * sin(a * 9) + 0.02 * sin(a * 5 + 1.3)) + 0.012; Q[v] = [p[0] * k, y1 + 0.0 - t * (y1 - 0.075), p[2] * k]; const l = 0.5 - 0.5 * min(1, max(-1, p[0] / 0.105)), g = step(0.02, 0.4, t) * 0.98, kn = step(J.knee_L[1] + 0.09, J.knee_L[1] - 0.09, Q[v][1]); Wq[v] = bw({ pelvis: 1 - g || 1e-6, hip_L: l * g * (1 - kn), hip_R: (1 - l) * g * (1 - kn), knee_L: l * g * kn, knee_R: (1 - l) * g * kn }); /* the cloth follows the knees too, so no leg comes through */ }
    simpan('rok', potong(F, Q, normal(Q, F), Wq, PUTIH, WARNA.celana, LAP.kecil, (vs) => { const r = vs.map((v) => [0.5 + Math.atan2(Q[v][0], Q[v][2]) / (2 * PI), (y1 - Q[v][1]) / 0.95]); if (max(...r.map((a) => a[0])) - min(...r.map((a) => a[0])) > 0.5) for (const a of r) if (a[0] < 0.5) a[0] += 1; return r; }), [1400, 400, 130]);
  }
  { // sandals: a sole that follows the foot outline, and two straps
    const part = []; for (const s of ['L', 'R']) { const F = badan.filter((f) => WB[f[0][0]][BI['ankle_' + s]] > 0.6), P = F.flat().map((c) => PB[c[0]]).filter((p) => p[1] < 0.06), z0 = min(...P.map((p) => p[2])) - 0.006, z1 = max(...P.map((p) => p[2])) + 0.008, w = bw({ ['ankle_' + s]: 1 }), N2 = 14, kiri = [], kanan = [];
      for (let i = 0; i <= N2; i++) { const z = z0 + (z1 - z0) * (0.5 - 0.5 * cos(PI * i / N2)), l = P.filter((p) => abs(p[2] - z) < 0.018).map((p) => p[0]); kiri.push([min(...l) - 0.005, z]); kanan.push([max(...l) + 0.005, z]); }
      for (const g of [kiri, kanan]) for (const [e, t] of [[0, 1], [N2, N2 - 1]]) g[e][0] = (kiri[t][0] + kanan[t][0]) / 2 + (g[e][0] - (kiri[t][0] + kanan[t][0]) / 2) * 0.35;
      const out = [...kiri, ...kanan.slice().reverse()], cx = out.reduce((a, p) => a + p[0], 0) / out.length, cz = (z0 + z1) / 2, ring = (y, k) => [...out, out[0]].map(([x, z]) => ({ p: [cx + (x - cx) * k, y, cz + (z - cz) * k], w }));
      part.push(kisi([ring(0.019, 0.01), ring(0.0195, 0.97), ring(0.016, 1), ring(0.003, 1), ring(0.0, 0.97)], WARNA.alas));
      for (const [zz, le] of [[z0 + (z1 - z0) * 0.62, 0.032], [z0 + (z1 - z0) * 0.72, 0.022]]) { const l = F.flat().map((c) => PB[c[0]]).filter((p) => abs(p[2] - zz) < 0.02), x0 = min(...l.map((p) => p[0])) - 0.003, x1 = max(...l.map((p) => p[0])) + 0.003, yt = max(...l.map((p) => p[1])) + 0.004, rr = []; for (const e of [-1, -0.8, 0.8, 1]) { const r = []; for (let i = 0; i <= 10; i++) { const a = PI * i / 10; r.push({ p: [(x0 + x1) / 2 - cos(a) * (x1 - x0) / 2, 0.012 + sin(a) ** 0.6 * (yt - 0.012 + (abs(e) < 1 ? 0.002 : 0)), zz + e * le / 2], w }); } rr.push(r); } part.push(kisi(rr, WARNA.sepatu, { buka: true })); } }
    simpan('sandal', satu(...part), [900, 260, 60]);
  }
  /* hats: rings around the skull (cx = half width, cz = half depth there) */
  const kw = bw({ head: 1 }), cincin = (list, kd, seg = 32) => kisi(list.map(([y, k, dz = 0, o = {}]) => { const r = []; for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * PI - PI; r.push({ p: [sin(a) * (KX * k + (o.w || 0)), KC[1] + y + (o.lengkung ? o.lengkung(a) : 0), KC[2] + dz + cos(a) * (KZ * k + (o.w || 0))], w: kw, kd: o.kd }); } return r; }), kd), T0 = puncak - KC[1];
  const bola = (r, y, kd, seg = 36, rows = 18, lub, dz = 0, ge) => { const g = []; for (let j = 0; j <= rows; j++) { const ph = j / rows * PI, row = []; for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * PI - PI, d = [sin(ph) * sin(a), cos(ph), sin(ph) * cos(a)], k = ge ? ge(d) : 1; row.push({ p: [d[0] * r[0] * k, KC[1] + y + d[1] * r[1] * k, KC[2] + dz + d[2] * r[2] * k], w: kw, d }); } g.push(row); } return kisi(g, kd, { lubang: lub ? (j, i) => lub(g[j][i].d, g[j + 1][i + 1].d) : null }); };
  simpan('topi_peci', cincin([[T0 + 0.028, 0.02], [T0 + 0.03, 0.75], [T0 + 0.026, 0.94], [T0 + 0.018, 1.0], [0.055, 1.1], [0.03, 1.12], [0.028, 1.07]], WARNA.hitam), [600, 260, 90]);
  { // cap with a curved peak
    const dome = bola([KX * 1.12, T0 + 0.016 - 0.03, KZ * 1.1], 0.03, WARNA.topi, 32, 16, (a) => a[1] < -0.02), v = []; for (let j = 0; j <= 5; j++) { const r = []; for (let i = 0; i <= 14; i++) { const a = (i / 14 - 0.5) * 2.1, k = j / 5, x = sin(a) * KX * 1.1, z = KC[2] + cos(a) * KZ * 1.08; r.push({ p: [x * (1 + 0.02 * k), KC[1] + 0.034 - k * 0.016 - (x / KX) ** 2 * 0.022 * (0.4 + k), z + sin(k * PI / 2) * 0.075 * sqrt(max(0, 1 - (a / 1.06) ** 2))], w: kw }); } v.push(r); }
    simpan('topi_cap', satu(dome, kisi(v, WARNA.topi2, { buka: true }), bola([0.009, 0.006, 0.009], T0 + 0.016, WARNA.topi2, 8, 5)), [900, 360, 120]);
  }
  simpan('topi_bucket', cincin([[T0 + 0.02, 0.02], [T0 + 0.02, 0.7], [T0 + 0.012, 0.9], [T0 - 0.0, 0.97], [0.05, 1.12], [0.045, 1.16], [0.0, 1.5], [-0.006, 1.52], [0.0, 1.46], [0.04, 1.1]], WARNA.topi), [900, 300, 100]);
  simpan('topi_caping', cincin([[T0 + 0.13, 0.02], [T0 + 0.1, 0.55], [T0 + 0.04, 1.45], [0.02, 2.75], [0.0, 3.0], [-0.004, 2.98], [0.022, 2.6], [T0, 1.2]], WARNA.topi), [800, 300, 100]);
  { // half-face helmet: shell, black rim, clear-smoked visor, chin strap
    const R = [KX * 1.32, T0 + 0.036, KZ * 1.24], buka = (d) => d[1] < -0.62 || (d[2] > 0.3 && d[1] < 0.3 && abs(d[0]) < 0.83) || (d[1] < -0.35 && d[2] > -0.1), cang = bola(R, 0, WARNA.topi, 48, 28, (a) => buka(a)), dal = bola(R.map((x) => x * 0.955), 0, WARNA.hitam, 40, 22, (a) => buka(a)), v = [];
    for (let j = 0; j <= 6; j++) { const r = []; for (let i = 0; i <= 18; i++) { const a = (i / 18 - 0.5) * 2.3, e = 0.62 - j / 6 * 0.42; r.push({ p: [sin(a) * cos(e) * R[0] * 1.04, KC[1] + sin(e) * R[1] * 1.04, KC[2] + cos(a) * cos(e) * R[2] * 1.05], w: kw }); } v.push(r); }
    const tali = [-1, 1].map((s) => { const g = []; for (let j = 0; j <= 6; j++) { const t = j / 6, y = KC[1] - 0.02 + (dagu - 0.012 - KC[1] + 0.02) * t, x = s * KX * 1.06 * sqrt(1 - t * t * 0.98), z = KC[2] + 0.012 + t * 0.05; g.push([{ p: [x, y, z - 0.007], w: kw }, { p: [x * 1.02, y, z + 0.007], w: kw }]); } return kisi(g, WARNA.hitam, { buka: true }); });
    simpan('topi_helm', satu(cang, dal, kisi(v, WARNA.hitam, { buka: true }), ...tali), [3000, 800, 200]);
  }
  { // glasses
    const ey = mata, g = []; for (const s of [-1, 1]) { const c = [ey[0] * s * 1.06, ey[1] - 0.003, depan - 0.026], rr = []; for (const [k, z] of [[1, -0.0015], [1.12, -0.0015], [1.12, 0.0025], [1, 0.0025], [1, -0.0015]]) { const r = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * 2 * PI; r.push({ p: [c[0] + cos(a) * 0.0255 * k, c[1] + sin(a) * 0.0195 * k, c[2] + z - abs(cos(a) * 0.0255 * k + c[0] * 1) * 0.12], w: kw }); } rr.push(r); } g.push(kisi(rr, WARNA.hitam)); const t = []; for (const z of [c[2] - 0.009, KC[2] + 0.02]) t.push([-1, 1, 1, -1, -1].map((q, i) => ({ p: [s * (z > c[2] - 0.02 ? abs(c[0]) + 0.027 : KX * 1.0) + (i > 1 && i < 4 ? 0.0016 : 0) * s, c[1] + 0.006 + q * 0.0022, z], w: kw }))); g.push(kisi(t, WARNA.hitam, { buka: true })); }
    g.push(kisi([-0.0022, 0.0022].map((q) => [-1, 0, 1].map((x) => ({ p: [x * (ey[0] - 0.022), ey[1] + 0.003 + q + (x ? 0 : 0.003), depan - 0.024], w: kw }))), WARNA.hitam, { buka: true })); simpan('kacamata', satu(...g), [700, 200, 0]);
  }
  { // apron and sling bag lie on the shirt: rays against the T-shirt
    const segi = (q) => q.tri.map((t) => t.map((i) => q.p[i])).filter((t) => t.every((p) => abs(p[0]) < 0.24));
    const kaus = segi(potongan.atas_pendek.o), tubuh = (q) => segi(q).filter((t) => t.every((p) => p[1] > J.elbow_L[1] + 0.06 || abs(p[0]) < 0.19)) /* without the forearm sleeves */, semua = [...kaus, ...tubuh(potongan.atas_panjang.o), ...tubuh(potongan.atas_kemeja.o)], tembak = (kain) => (o, d) => { const s = tris.splice(0, tris.length, ...kain), r = ray(o, d); tris.splice(0, tris.length, ...s); return r; }, sinar = tembak(kaus);
    /* the apron: a bib cut in at the arms, a skirt with round corners that ends above the knee and moves with the thighs, a hem all round, a pocket, a neck strap and a waist band tied at the back */
    for (const [nama2, bawah2] of [['celemek', potongan.celana_panjang.o], ['celemek_rok', potongan.rok.o]]) {
      const kena = tembak([...semua, ...segi(bawah2)]), yA = J.shoulder_L[1] - 0.15, pg = J.pelvis[1] + 0.115, yB = J.knee_L[1] + 0.1, C1 = WARNA.celemek, C2 = WARNA.celemek2, ingat = new Map();
      const lebar = (y) => { if (y >= pg) { const t = (yA - y) / (yA - pg); return 0.5 + 0.12 * t + 0.86 * step(0.35, 1, t) ** 1.6; } const t = (pg - y) / (pg - yB); return (1.48 - 0.2 * step(0, 0.5, t)) * (1 - 0.06 * t) * (t > 0.78 ? sqrt(max(0, 1 - ((t - 0.78) / 0.225) ** 2.6)) * 0.45 + 0.55 : 1); };
      const jari0 = (y, an) => { const k = Math.round(y * 200) + '_' + Math.round(an * 60); if (ingat.has(k)) return ingat.get(k); let t = kena([0, y, 0], [sin(an), 0, cos(an)]); if (y < pg - 0.03) for (let q = y + 0.03; q < pg - 0.02; q += 0.05) t = max(t, kena([0, q, 0], [sin(an), 0, cos(an)]) * 0.985); ingat.set(k, t); return t; };
      const jari = (y, an) => { let a = 0, n = 0; for (const i of [-1, 0, 1]) for (const j of [-2, -1, 0, 1, 2]) { const q = (i ? 1 : 2) * (3 - abs(j)); a += jari0(min(yA, max(yB, y + i * 0.012)), an + j * 0.055) * q; n += q; } return a / n + 0.002; }; // smoothed: cloth hangs over small folds
      const berat = (x, y) => { const g = step(J.pelvis[1] + 0.0, J.pelvis[1] - 0.24, y) * 0.9, k = step(J.pelvis[1] - 0.03, J.pelvis[1] + 0.12, y), l = 0.5 - 0.5 * min(1, max(-1, x / 0.105)); return bw({ spine: k || 1e-6, pelvis: (1 - k) * (1 - g), hip_L: (1 - k) * g * l, hip_R: (1 - k) * g * (1 - l) }); };
      const titik = (y, an, naik, kd) => { const ld = step(pg, yB, y), t = jari(y, an) + 0.011 + naik + ld * (0.006 + 0.005 * sin(an * 5 + 0.6)) - 0.005 * Math.exp(-(((y - pg) / 0.03) ** 2)), x = sin(an) * t; return { p: [x, y - (y < yB + 0.02 ? 0.003 * cos(an * 5) : 0), cos(an) * t], w: berat(x, y), kd }; };
      const U = [-1, -0.945, -0.94, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 0.94, 0.945, 1], Y = [yA, yA - 0.016, yA - 0.0165]; for (let i = 1; i <= 24; i++) Y.push(yA - 0.0165 + (yB + 0.0145 - yA + 0.0165) * i / 24); Y.push(yB + 0.014, yB);
      const kain = kisi(Y.map((y, j) => U.map((u) => titik(y, u * lebar(y), 0, j < 2 || j > Y.length - 3 || abs(u) > 0.942 ? C2 : C1))), C1, { buka: true });
      const s1 = J.pelvis[1] - 0.03, s0 = s1 - 0.15, YS = [s1, s1 - 0.018, s1 - 0.0185, s1 - 0.06, s1 - 0.1, s0 + 0.02, s0], saku = kisi(YS.map((y, j) => [-1, -0.75, -0.5, -0.25, -0.02, 0.02, 0.25, 0.5, 0.75, 1].map((u) => titik(y, u * 0.62 * (j === 6 ? 0.93 : 1), j === 6 || abs(u) === 1 ? 0.001 : j < 2 ? 0.011 : 0.008, j < 2 || abs(u) === 0.02 ? C2 : C1))), C1, { buka: true });
      const pita = (n, titikP, lb) => { const g = []; for (let i = 0; i <= n; i++) { const { c, s, w } = titikP(i / n); g.push([-1, 1].map((q) => ({ p: c.map((x, k) => x + s[k] * q * lb), w }))); } return kisi(g, C2, { buka: true }); };
      const xa = sin(0.44) * (jari(yA, 0.44) + 0.011), leher = [-1, 1].map((s) => pita(18, (t) => { const f = t * 2.36, X = s * (xa + (0.074 - xa) * min(1, t * 1.7)) * (1 - step(0.62, 1, t)), r = max(kena([X, yA - 0.004, 0], [0, sin(f), cos(f)]), 0.05); return { c: [X, yA - 0.004 + sin(f) * (r + 0.006), cos(f) * (r + 0.006)], s: [1, 0, 0], w: bw({ spine: 1 }) }; }, 0.0095));
      const ikat = [0.013, -0.013].map((q) => { const r = []; for (let i = 0; i <= 40; i++) { const an = i / 40 * 2 * PI - PI, t = (abs(an) < 1.2 ? jari(pg + q, an) : [-0.12, -0.06, 0, 0.06, 0.12].reduce((a, k) => a + kena([0, pg + q, 0], [sin(an + k), 0, cos(an + k)]), 0) / 5) + 0.0125; r.push({ p: [sin(an) * t, pg + q, cos(an) * t], w: berat(0, pg) }); } return r; });
      const zb = -(kena([0, pg, 0], [0, 0, -1]) + 0.013), wb = berat(0, pg), simpul = [];
      for (const s of [-1, 1]) { simpul.push(pita(10, (t) => { const f = t * 2 * PI; return { c: [s * 0.036 * (1 - cos(f)), pg + 0.004 + 0.016 * sin(f) - 0.012 * (1 - cos(f)), zb - 0.006 - 0.01 * abs(sin(f))], s: [0, 0.75, 0.66], w: wb }; }, 0.011)); simpul.push(pita(6, (t) => ({ c: [s * (0.006 + 0.03 * t), pg - 0.005 - 0.16 * t, zb - 0.006 - 0.012 * sin(t * 3)], s: [1, 0.15 * s, 0], w: wb }), 0.011)); }
      simpan(nama2, satu(kain, saku, kisi(ikat, C2), ...leher, ...simpul), [1500, 420, 90]);
    }
    /* bag on the left hip. The strap is one closed loop, pulled tight over the right shoulder, chest and back, and both ends run into the
       rings on the bag. It lies in the plane through the shoulder and the bag; u = along that plane from shoulder to hip, z = front/back */
    const kotak = (cx, cy, cz, sx, sy, sz, kd, w = { pelvis: 1 }) => { const g = []; for (let j = 0; j <= 10; j++) { const ph = j / 10 * PI, r = []; for (let i = 0; i <= 20; i++) { const an = i / 20 * 2 * PI, d = [sin(ph) * sin(an), cos(ph), sin(ph) * cos(an)], k = 0.92 / (abs(d[0]) ** 5 + abs(d[1]) ** 5 + abs(d[2]) ** 5) ** 0.2; r.push({ p: [cx + d[0] * k * sx, cy + d[1] * k * sy, cz + d[2] * k * sz], w: bw(w) }); } g.push(r); } return kisi(g, kd); };
    const longgar = tembak([...kaus, ...[potongan.atas_panjang.o, potongan.atas_kemeja.o].flatMap((q) => segi(q).filter((t) => t.every((p) => abs(p[0]) < 0.185)))]) /* the loosest top decides, sleeves left out */, hx = -(max(...[0.94, 0.98, 1.02].map((y) => longgar([0, y, 0], [-1, 0, 0]))) + 0.036), by = 0.95, tz = 0.088, atasTas = [hx, by + 0.085], bahu = [0.095, J.shoulder_L[1]], pus = [(bahu[0] + hx * 0.55) / 2, (bahu[1] + 1.1) / 2], ar = unit([atasTas[0] - bahu[0], atasTas[1] - bahu[1], 0]), kU = (x, y) => (x - pus[0]) * ar[0] + (y - pus[1]) * ar[1];
    const ujung = kU(atasTas[0], atasTas[1]), geserT = [atasTas[0] - pus[0] - ar[0] * ujung, atasTas[1] - pus[1] - ar[1] * ujung], ttk = [[ujung, tz], [ujung, -tz]];
    for (let q = 0; q < 72; q++) { const a = q / 72 * 2 * PI, c = cos(a), sn = sin(a); if (c > 0.8) continue; const h = longgar([pus[0], pus[1], 0], [ar[0] * c, ar[1] * c, sn]); if (h > 0) ttk.push([c * (h + 0.012), sn * (h + 0.012)]); }
    // convex outline = a tight strap; walk round it from ring to ring over the shoulder
    ttk.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const sisi = (l) => { const o = []; for (const q of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (q[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (q[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; };
    let garis = [...sisi(ttk), ...sisi([...ttk].reverse())]; const m0 = garis.findIndex((q) => abs(q[0] - ujung) < 1e-9 && q[1] > 0); garis = [...garis.slice(m0), ...garis.slice(0, m0)]; if (!(abs(garis.at(-1)[0] - ujung) < 1e-9)) throw new Error('strap does not reach the bag');
    const rapat = []; for (let q = 0; q + 1 < garis.length; q++) { const [a, b] = [garis[q], garis[q + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.035)); for (let e = 0; e < n; e++) rapat.push([a[0] + (b[0] - a[0]) * e / n, a[1] + (b[1] - a[1]) * e / n]); } rapat.push(garis.at(-1));
    const lebarT = 0.017, lintang = [-ar[1], ar[0], 0], talinya = kisi(rapat.map((q, n) => { const dekat = step(ujung - 0.3, ujung, q[0]), y0 = pus[1] + ar[1] * q[0], g = step(J.pelvis[1] + 0.16, J.pelvis[1] - 0.02, y0); return [-1, 1].map((e) => ({ p: [pus[0] + ar[0] * q[0] + geserT[0] * dekat + lintang[0] * e * lebarT, y0 + geserT[1] * dekat + lintang[1] * e * lebarT, q[1]], w: bw({ spine: 1 - g || 1e-6, pelvis: g || 1e-6 }) })); }), WARNA.tas, { buka: true });
    const cincin = [1, -1].map((e) => kotak(atasTas[0], atasTas[1] - 0.004, e * tz, 0.012, 0.022, 0.02, WARNA.tas2));
    simpan('tas', satu(talinya, ...cincin, kotak(hx, by, 0, 0.036, 0.085, 0.115, WARNA.tas), kotak(hx - 0.03, by - 0.02, 0, 0.012, 0.045, 0.08, WARNA.tas2)), [1300, 380, 110]);
  }

  /* ---------- write: one vertex block per detail level ---------- */
  const buf = [], info = {}; let off = 0; const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; buf.push(b, Buffer.alloc(pad)); const o = off; off += b.length + pad; return o; };
  for (const [n, { o, lod }] of Object.entries(potongan)) info[n] = lod.map((tri) => {
    const m = new Map(), id = []; for (const t of tri) for (const v of t) { if (!m.has(v)) { m.set(v, id.length); id.push(v); } }
    const c = id.length, P = new Int16Array(c * 3), Nn = new Int8Array(c * 3), U = new Uint16Array(c * 2), U2 = new Uint16Array(c * 2), I = new Uint8Array(c * 4), Wt = new Uint8Array(c * 4), KD = new Uint8Array(c), X = new Uint16Array(tri.length * 3);
    id.forEach((v, i) => { for (let k = 0; k < 3; k++) { P[i * 3 + k] = Math.round(o.p[v][k] * 14000); Nn[i * 3 + k] = Math.round(o.n[v][k] * 127); } U[i * 2] = o.uv[v][0] * 65535; U[i * 2 + 1] = o.uv[v][1] * 65535; if (/^(atas|rok)/.test(n)) for (let k = 0; k < 2; k++) U2[i * 2 + k] = min(1, max(0, o.uv2[v][k] / 2)) * 65535; KD[i] = o.kd[v];
      const w = [...o.w[v]].map((x, k) => [x, k]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = w.reduce((a, b) => a + b[0], 0); let r = 255; w.forEach(([x, k], q) => { const z = q === 3 ? 0 : Math.round(x / s * 255); I[i * 4 + q] = z ? k : 0; Wt[i * 4 + q] = z; r -= z; }); Wt[i * 4] += r; });
    tri.flat().forEach((v, i) => { X[i] = m.get(v); });
    return c ? [c, tri.length, put(P), put(Nn), put(U), put(U2), put(I), put(Wt), put(KD), put(X)] : [0, 0];
  });
  const bul = (a) => a.map((x) => +x.toFixed(4));
  const kepalaBerkas = { wanita, J: Object.fromEntries(BN.map((n) => [n, bul(J[n])])), ukur: { puncak, dagu, mata: bul(mata), depan, KX, KZ, KC: bul(KC), mulut: bul(mulut) }, lay: Object.fromEntries(Object.entries(potongan).map(([n, p]) => [n, p.o.lay])), isi: info };
  let js = JSON.stringify({ ...kepalaBerkas, genggam }); while (Buffer.byteLength(js) % 4) js += ' '; const pj = Buffer.alloc(4); pj.writeUInt32LE(Buffer.byteLength(js)); fs.writeFileSync(path.join(OUT, nama + '.bin'), zlib.gzipSync(Buffer.concat([pj, Buffer.from(js), ...buf]), { level: 9 }));
  console.log(nama, 'tinggi', puncak.toFixed(3), 'dagu', dagu.toFixed(3), 'KB', (off / 1024) | 0, Object.entries(info).map(([n, l]) => n + ':' + l.map((x) => x[1]).join('/')).join(' '));
}
