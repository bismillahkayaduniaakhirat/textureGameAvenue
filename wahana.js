/* =========================================================
   Dolan Kediri - kendaraan: bentuk, rasa mengemudi, tempat parkir,
   bandara Gudang Garam (helikopter) dan kereta kuda rahasia di hutan Selomangleng.
   Semua kendaraan menghadap +z.
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat, vehicle, scooterGeo, carGeo } from './bentuk.js?v=1.10.0';
const { PI, sin, cos, abs, min, max } = Math;
const padat = propMat(); padat.userData.solid = true; // tidak pernah dipotong oleh lubang pandang kamera
const mesh = (parts) => new THREE.Mesh(merge(parts), padat);
const roda2 = (p, r, t, zs, y = r + t * 0.9) => { for (const z of zs) p.push([G.ring(r, t), '#2b2d35', 0, y, z, 0, PI / 2], [G.cyl(r * 0.6, r * 0.6, 0.1, 12), '#d8dade', 0, y, z, 0, 0, PI / 2]); };
const roda4 = (p, r, w, x, zs) => { for (const s of [-1, 1]) for (const z of zs) p.push([G.cyl(r, r, w, 18), '#2b2d35', s * x, r, z, 0, 0, PI / 2], [G.cyl(r * 0.55, r * 0.55, w + 0.02, 12), '#dfe1e4', s * x, r, z, 0, 0, PI / 2]); };

/* ---------- bentuk ---------- */
function sportGeo(col) { // motor sport berfairing
  const dark = '#2b2d35', p = [
    [G.box(0.34, 0.44, 0.7, 0.14), dark, 0, 0.55, 0.05], [G.box(0.42, 0.34, 0.62, 0.15), col, 0, 0.92, 0.18, 0.12], [G.box(0.34, 0.14, 0.62, 0.06), dark, 0, 0.88, -0.38, -0.12],
    [G.box(0.26, 0.2, 0.5, 0.08), col, 0, 1.0, -0.72, -0.35], [G.box(0.5, 0.56, 0.5, 0.18), col, 0, 0.82, 0.62, -0.25], [G.box(0.36, 0.3, 0.06, 0.03), '#5f8c9c', 0, 1.2, 0.66, -0.7],
    [G.ball(0.08), '#fff6d2', 0.12, 0.86, 0.86], [G.ball(0.08), '#fff6d2', -0.12, 0.86, 0.86], [G.caps(0.03, 0.5), dark, 0, 1.12, 0.46, 0, 0, PI / 2], [G.caps(0.07, 0.42), '#8f949c', 0.2, 0.5, -0.62, PI / 2 - 0.35],
    [G.box(0.18, 0.06, 0.05, 0.02), '#e8453a', 0, 1.02, -0.98], [G.box(0.44, 0.1, 0.5, 0.04), '#fff3dc', 0, 0.74, 0.5, -0.25],
  ];
  roda2(p, 0.235, 0.09, [-0.7, 0.8]); return merge(p);
}
function vespaGeo(col) { // skuter klasik bulat
  const cream = '#fff3dc', dark = '#2b2d35', p = [
    [G.ball(0.36), col, 0.1, 0.6, -0.46, 0, 0, 0, 0.62, 0.8, 1.25], [G.ball(0.36), col, -0.1, 0.6, -0.46, 0, 0, 0, 0.62, 0.8, 1.25], [G.box(0.4, 0.08, 0.7, 0.04), col, 0, 0.33, 0.12],
    [G.box(0.54, 0.74, 0.1, 0.05), col, 0, 0.72, 0.5, -0.16], [G.box(0.36, 0.13, 0.44, 0.06), '#8a5230', 0, 0.92, -0.26], [G.box(0.34, 0.13, 0.36, 0.06), '#8a5230', 0, 0.95, -0.68],
    [G.ball(0.17), col, 0, 0.46, 0.76, 0, 0, 0, 0.75, 0.8, 1.4], [G.caps(0.05, 0.42), cream, 0, 1.0, 0.5, -0.16], [G.caps(0.032, 0.6), dark, 0, 1.2, 0.45, 0, 0, PI / 2],
    [G.ball(0.13), cream, 0, 1.22, 0.54], [G.ball(0.095), '#fff0b0', 0, 1.22, 0.64, 0, 0, 0, 1, 1, 0.5], [G.ring(0.15, 0.06), dark, 0, 0.92, -0.98, 0.3], [G.cyl(0.1, 0.1, 0.06, 12), cream, 0, 0.92, -0.98, PI / 2 + 0.3],
  ];
  for (const s of [-1, 1]) p.push([G.caps(0.012, 0.16), dark, s * 0.24, 1.3, 0.45, 0, 0, -s * 0.4], [G.cyl(0.07, 0.07, 0.03, 14), dark, s * 0.28, 1.41, 0.45, PI / 2]);
  roda2(p, 0.2, 0.08, [-0.6, 0.78]); return merge(p);
}
function jipGeo(col) {
  const dark = '#2b2d35', glass = '#5f8c9c', p = [
    [G.box(1.7, 0.6, 3.5, 0.1), col, 0, 0.86, 0], [G.box(1.6, 0.72, 1.95, 0.08), glass, 0, 1.5, -0.6], [G.box(1.7, 0.12, 2.1, 0.05), '#fff3dc', 0, 1.9, -0.6], [G.box(1.5, 0.12, 1.0, 0.05), col, 0, 1.2, 1.1],
    [G.box(1.76, 0.18, 0.16, 0.05), dark, 0, 0.62, 1.8], [G.box(1.76, 0.18, 0.16, 0.05), dark, 0, 0.62, -1.8], [G.cyl(0.38, 0.38, 0.24, 18), dark, 0, 1.15, -1.88, PI / 2], [G.cyl(0.2, 0.2, 0.26, 12), '#dfe1e4', 0, 1.15, -1.88, PI / 2],
  ];
  for (let i = -3; i <= 3; i++) p.push([G.box(0.06, 0.32, 0.05, 0.02), dark, i * 0.13, 0.95, 1.76]);
  for (const s of [-1, 1]) {
    p.push([G.cyl(0.15, 0.15, 0.08, 14), '#fff6d2', s * 0.62, 0.95, 1.76, PI / 2], [G.box(0.18, 0.2, 0.06, 0.03), '#e8453a', s * 0.72, 0.95, -1.77], [G.box(0.4, 0.1, 0.95, 0.04), dark, s * 0.86, 0.92, 1.15], [G.box(0.4, 0.1, 0.95, 0.04), dark, s * 0.86, 0.92, -1.1]);
    for (const z of [-1.55, -0.62, 0.3]) p.push([G.box(0.1, 0.74, 0.1, 0.02), col, s * 0.78, 1.5, z]);
    p.push([G.box(0.06, 0.06, 2, 0.02), dark, s * 0.7, 2.02, -0.6]);
  }
  roda4(p, 0.42, 0.3, 0.84, [-1.1, 1.15]); return merge(p);
}
function balapGeo(col) { // mobil balap rendah
  const dark = '#2b2d35', p = [
    [G.box(1.86, 0.42, 4.1, 0.2), col, 0, 0.5, 0], [G.box(1.4, 0.44, 1.7, 0.2), '#3f5f6e', 0, 0.86, -0.25], [G.box(1.24, 0.08, 1.1, 0.04), col, 0, 1.08, -0.3], [G.box(1.7, 0.2, 1.1, 0.09), col, 0, 0.66, 1.3, 0.1],
    [G.box(0.22, 0.03, 4.0, 0.01), '#fff3dc', 0.2, 0.735, 0], [G.box(0.22, 0.03, 4.0, 0.01), '#fff3dc', -0.2, 0.735, 0], [G.box(1.8, 0.06, 0.4, 0.02), dark, 0, 1.12, -1.9], [G.box(1.9, 0.12, 0.3, 0.04), dark, 0, 0.32, 1.98],
  ];
  for (const s of [-1, 1]) p.push([G.box(0.06, 0.4, 0.2, 0.02), dark, s * 0.7, 0.92, -1.88], [G.box(0.42, 0.1, 0.12, 0.04), '#fff6d2', s * 0.62, 0.62, 2.0], [G.box(0.5, 0.08, 0.05, 0.02), '#e8453a', s * 0.58, 0.62, -2.05], [G.cyl(0.07, 0.07, 0.2, 10), '#b9bdc4', s * 0.35, 0.34, -2.08, PI / 2]);
  roda4(p, 0.36, 0.32, 0.86, [-1.3, 1.35]); return merge(p);
}
function becakGeo(col) { // becak motor: penumpang di depan
  const dark = '#2b2d35', p = [
    [G.box(1.16, 0.12, 1.0, 0.05), col, 0, 0.5, 1.0], [G.box(1.16, 0.62, 0.12, 0.05), col, 0, 0.95, 0.5], [G.box(1.0, 0.14, 0.62, 0.06), '#8a5230', 0, 0.78, 0.86], [G.box(1.0, 0.5, 0.1, 0.05), '#8a5230', 0, 1.12, 0.6],
    [G.box(1.3, 0.08, 1.35, 0.04), '#f2b53c', 0, 2.24, 1.02], [G.box(1.34, 0.2, 0.05, 0.02), '#e2583e', 0, 2.16, 1.7], [G.box(1.1, 0.4, 0.06, 0.02), '#fff3dc', 0, 0.7, 1.52],
    [G.box(0.3, 0.42, 0.7, 0.12), dark, 0, 0.6, -0.5], [G.box(0.34, 0.14, 0.62, 0.06), dark, 0, 0.88, -0.42], [G.box(0.36, 0.26, 0.5, 0.12), col, 0, 0.84, 0.06], [G.caps(0.032, 0.6), dark, 0, 1.14, 0.3, 0, 0, PI / 2], [G.caps(0.06, 0.4), '#8f949c', 0.2, 0.4, -0.66, PI / 2],
  ];
  for (const s of [-1, 1]) {
    p.push([G.caps(0.025, 1.6), '#dfe1e4', s * 0.56, 1.4, 0.48], [G.caps(0.025, 1.5), '#dfe1e4', s * 0.56, 1.45, 1.56], [G.box(0.06, 0.34, 0.95, 0.03), col, s * 0.58, 0.72, 1.0]);
    p.push([G.ring(0.3, 0.05), dark, s * 0.72, 0.35, 1.0, 0, PI / 2], [G.cyl(0.05, 0.05, 0.12, 10), '#dfe1e4', s * 0.72, 0.35, 1.0, 0, 0, PI / 2]);
    for (let i = 0; i < 4; i++) p.push([G.caps(0.01, 0.56), '#dfe1e4', s * 0.72, 0.35, 1.0, i * PI / 4]);
  }
  roda2(p, 0.215, 0.085, [-0.78]); return merge(p);
}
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
function kuda(col = '#8a5230', jambul = '#3b2a20') { // seekor kuda; g.userData.gerak(dt, v)
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  b.add(mesh([[G.ball(0.46, 16), col, 0, 1.28, 0, 0, 0, 0, 0.82, 0.88, 1.75], [G.ball(0.4), col, 0, 1.36, -0.55, 0, 0, 0, 0.92, 1, 0.9], [G.caps(0.09, 0.7), jambul, 0, 1.12, -1.0, 0.25], [G.box(0.86, 0.1, 0.3, 0.04), '#c8202c', 0, 1.5, 0.25], [G.box(0.84, 0.5, 0.08, 0.03), '#c8202c', 0, 1.3, 0.42]]));
  const K = new THREE.Group(); K.position.set(0, 1.5, 0.62); b.add(K);
  K.add(mesh([[G.caps(0.2, 0.7), col, 0, 0.36, 0.2, 0.55], [G.box(0.26, 0.3, 0.62, 0.12), col, 0, 0.8, 0.62, 0.35], [G.box(0.22, 0.2, 0.2, 0.09), '#f3dcb8', 0, 0.7, 0.88, 0.35], [G.box(0.1, 0.74, 0.16, 0.05), jambul, 0, 0.56, 0.02, 0.55], [G.box(0.12, 0.22, 0.14, 0.05), jambul, 0, 1.02, 0.52, 0.9],
    [G.caps(0.05, 0.12), col, 0.1, 1.06, 0.4], [G.caps(0.05, 0.12), col, -0.1, 1.06, 0.4], [G.ball(0.045), '#1d1f25', 0.14, 0.86, 0.62], [G.ball(0.045), '#1d1f25', -0.14, 0.86, 0.62], [G.ring(0.17, 0.02), '#f2b53c', 0, 0.74, 0.76, 0.35], [G.caps(0.05, 0.16), '#c8202c', 0, 1.2, 0.36], [G.ball(0.07), '#f2b53c', 0, 1.36, 0.34]]));
  const L = []; for (const [x, z] of [[0.2, 0.52], [-0.2, 0.52], [0.2, -0.6], [-0.2, -0.6]]) {
    const l = new THREE.Group(); l.position.set(x, 1.05, z); l.add(mesh([[G.caps(0.095, 0.34), col, 0, -0.2, 0], [G.caps(0.07, 0.42), col, 0, -0.62, 0], [G.cyl(0.085, 0.1, 0.13, 10), '#2b2d35', 0, -0.98, 0]])); b.add(l); L.push(l);
  }
  let f = 0, t = 0; g.userData.gerak = (dt, v) => {
    const a = min(1, abs(v) / 5); f += dt * (3 + abs(v) * 0.95) * Math.sign(v || 1); t += dt; const g1 = min(0.75, a * 0.62);
    L[0].rotation.x = sin(f) * g1; L[1].rotation.x = -sin(f) * g1; L[2].rotation.x = -sin(f + 0.5) * g1; L[3].rotation.x = sin(f + 0.5) * g1;
    b.position.y = abs(cos(f)) * 0.07 * a; K.rotation.x = sin(f * 2) * 0.06 * a + sin(t * 0.8) * 0.05 * (1 - a) + 0.02;
  };
  return g;
}
function keretaKuda(col = '#2f6f64') { // andong: kuda di depan, kusir dan penumpang di belakang
  const g = new THREE.Group(), gold = '#f2b53c', wood = '#8a5230', H = kuda(); H.position.z = 2.2; g.add(H);
  const p = [
    [G.box(1.5, 0.16, 2.3, 0.06), wood, 0, 0.92, -0.9], [G.box(1.46, 0.5, 0.1, 0.04), col, 0, 1.2, -0.02], [G.box(1.3, 0.16, 0.5, 0.07), '#c8202c', 0, 1.34, -0.42], [G.box(1.3, 0.16, 0.56, 0.07), '#c8202c', 0, 1.34, -1.42], [G.box(1.36, 0.62, 0.1, 0.05), col, 0, 1.62, -1.82],
    [G.box(1.9, 0.09, 2.5, 0.04), '#fff3dc', 0, 3.0, -0.95], [G.box(1.5, 0.16, 2.1, 0.07), col, 0, 3.1, -0.95], [G.ball(0.12), gold, 0, 3.26, -0.95], [G.box(1.92, 0.18, 0.05, 0.02), gold, 0, 2.9, 0.31], [G.box(1.92, 0.18, 0.05, 0.02), gold, 0, 2.9, -2.2],
  ];
  for (const s of [-1, 1]) {
    p.push([G.box(0.08, 0.5, 2.2, 0.03), col, s * 0.74, 1.2, -0.9], [G.box(0.05, 0.06, 2.25, 0.02), gold, s * 0.79, 1.42, -0.9], [G.caps(0.035, 1.7), gold, s * 0.72, 2.1, 0.15], [G.caps(0.035, 1.7), gold, s * 0.72, 2.1, -1.95]);
    p.push([G.caps(0.045, 2.5), wood, s * 0.52, 1.1, 1.6, PI / 2], [G.ball(0.12), '#fff0b0', s * 0.9, 1.75, 0.18], [G.cyl(0.1, 0.13, 0.1, 10), gold, s * 0.9, 1.9, 0.18]);
  }
  g.add(mesh(p));
  const W = []; for (const [z, r] of [[-1.5, 0.62], [0.0, 0.46]]) for (const s of [-1, 1]) {
    const q = [[G.ring(r - 0.05, 0.05), wood], [G.cyl(0.09, 0.09, 0.16, 10), gold, 0, 0, 0, PI / 2]]; for (let i = 0; i < 4; i++) q.push([G.caps(0.025, r * 1.7), gold, 0, 0, 0, 0, 0, i * PI / 4]);
    const a = new THREE.Group(), w = mesh(q); w.rotation.y = PI / 2; a.add(w); a.position.set(s * 0.9, r, z); g.add(a); W.push([a, r]);
  }
  g.userData.gerak = (dt, v) => { H.userData.gerak(dt, v); for (const [a, r] of W) a.rotation.x += v * dt / r; };
  return g;
}

function jetskiGeo(col) { // jet ski: y = 0 adalah permukaan air
  const dark = '#2b2d35', white = '#fff8ea', p = [
    [G.ball(0.5, 20), white, 0, 0.12, 0.35, 0, 0, 0, 1.0, 0.62, 2.7], [G.box(0.98, 0.34, 1.9, 0.14), white, 0, 0.14, -0.55], [G.box(1.08, 0.1, 2.5, 0.05), dark, 0, 0.27, -0.2],
    [G.box(0.9, 0.24, 2.1, 0.1), col, 0, 0.4, -0.35], [G.ball(0.44, 18), col, 0, 0.42, 0.75, 0.06, 0, 0, 1.0, 0.62, 1.85], [G.box(0.5, 0.34, 0.7, 0.14), col, 0, 0.68, 0.5, -0.35],
    [G.box(0.42, 0.26, 1.3, 0.11), dark, 0, 0.62, -0.45], [G.box(0.36, 0.16, 0.44, 0.07), col, 0, 0.72, -1.0, 0.2], [G.box(0.4, 0.3, 0.05, 0.02), '#7fb8cc', 0, 0.98, 0.62, -0.7],
    [G.caps(0.035, 0.62), dark, 0, 1.0, 0.3, 0, 0, PI / 2], [G.caps(0.05, 0.34), dark, 0, 0.88, 0.36, -0.5], [G.cyl(0.13, 0.16, 0.24, 14), dark, 0, 0.12, -1.55, PI / 2], [G.box(0.2, 0.04, 1.5, 0.015), white, 0, 0.72, 0.98, 0.22, 0, 0, 1, 1, 0.5],
  ];
  for (const s of [-1, 1]) p.push([G.box(0.05, 0.12, 1.5, 0.02), '#f2b53c', s * 0.46, 0.42, -0.3], [G.box(0.24, 0.04, 1.3, 0.015), dark, s * 0.36, 0.53, -0.4], [G.caps(0.05, 0.14), '#e8453a', s * 0.36, 1.0, 0.3, 0, 0, PI / 2]);
  return merge(p);
}

/* ---------- jenis kendaraan yang bisa dinaiki ----------
   tutup: pengemudi tidak kelihatan; duduk/bonceng = [tinggi, maju] terhadap titik kendaraan. Urutan daftar = kode multiplayer. */
export const JENIS = {
  motor: { nama: 'motor', ikon: 'M', acc: 15, brake: 26, max: 24, rev: -6, turn: 2.1, r: 0.9, drag: 0.7, duduk: [0.02, -0.25], bonceng: [0.06, -0.72], buat: (c) => vehicle(scooterGeo(c)) },
  mobil: { nama: 'mobil', ikon: 'E', tutup: true, acc: 19, brake: 30, max: 34, rev: -8, turn: 1.8, r: 1.25, drag: 0.5, buat: (c) => vehicle(carGeo(c, 0, 3.1)) },
  sport: { nama: 'motor sport', ikon: 'M', acc: 24, brake: 30, max: 33, rev: -5, turn: 2.0, r: 0.9, drag: 0.6, duduk: [0.05, -0.32], bonceng: [0.14, -0.78], buat: (c) => vehicle(sportGeo(c)) },
  vespa: { nama: 'vespa', ikon: 'M', acc: 11, brake: 20, max: 19, rev: -5, turn: 2.3, r: 0.9, drag: 0.7, duduk: [0.04, -0.26], bonceng: [0.08, -0.7], buat: (c) => vehicle(vespaGeo(c)) },
  jip: { nama: 'jip', ikon: 'E', tutup: true, acc: 16, brake: 28, max: 28, rev: -8, turn: 1.8, r: 1.35, drag: 0.5, buat: (c) => vehicle(jipGeo(c)) },
  balap: { nama: 'mobil balap', ikon: 'E', tutup: true, acc: 26, brake: 38, max: 40, rev: -8, turn: 1.7, r: 1.35, drag: 0.5, buat: (c) => vehicle(balapGeo(c)) },
  pikap: { nama: 'pikap', ikon: 'E', tutup: true, acc: 14, brake: 26, max: 26, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => vehicle(carGeo(c, 2)) },
  angkot: { nama: 'angkot', ikon: 'E', tutup: true, acc: 13, brake: 24, max: 24, rev: -7, turn: 1.6, r: 1.4, drag: 0.5, buat: (c) => vehicle(carGeo(c, 1)) },
  becak: { nama: 'becak motor', ikon: 'B', acc: 9, brake: 18, max: 15, rev: -4, turn: 1.7, r: 1.1, drag: 0.8, duduk: [0.02, -0.38], bonceng: [-0.06, 0.92], buat: (c) => vehicle(becakGeo(c)) },
  kuda: { nama: 'kereta kuda', ikon: 'K', rahasia: true, acc: 9, brake: 16, max: 17, rev: -3, turn: 1.4, r: 1.4, drag: 0.8, duduk: [0.5, -0.4], bonceng: [0.5, -1.36], buat: (c) => keretaKuda(c) },
  heli: { nama: 'helikopter', ikon: 'H', tutup: true, terbang: true, acc: 12, brake: 14, max: 30, rev: -10, turn: 1.5, r: 1.9, drag: 0.5, langit: 45, buat: (c) => heli(c) },
  jetski: { nama: 'jet ski', ikon: 'J', air: true, acc: 15, brake: 14, max: 27, rev: -5, turn: 1.75, r: 1.1, drag: 0.5, duduk: [0.0, -0.3], bonceng: [0.02, -0.85], buat: (c) => vehicle(jetskiGeo(c)) },
};
export const KODE = Object.keys(JENIS); // multiplayer: b = urutan + 1
// kendaraan warga (lalu lintas): bentuk tambahan di luar mobil kota, angkot dan pikap
export const geoLalin = { jip: jipGeo, balap: balapGeo, becak: becakGeo, vespa: vespaGeo, sport: sportGeo, motor: scooterGeo, mobil: (c) => carGeo(c, 0), angkot: (c) => carGeo(c, 1), pikap: (c) => carGeo(c, 2) };

/* ---------- bandara ---------- */
// Heliport Surya Air milik Gudang Garam berada di Jl. Mayor Bismo (barat laut kota). Bangunannya di sini karangan game.
export const BANDARA = { x0: -750, x1: -640, z0: -3200, z1: -3118 };
// Dermaga jet ski di tepi Kali Brantas: [x, z, arah ke air]. Tempatnya karangan game, dipilih yang tepinya lapang dan dekat jalan.
export const DERMAGA = [[-251, 148, -0.92], [-74.5, 884, -1.57], [-658, -524, 1.7], [-669, -1354, -1.31]];
export const GUA = { x: -4500, z: -495 }; // hutan Selomangleng: tempat kereta kuda

export function createWahana(d) {
  const { scene, P, bikes, addBike, edgesNear, agentPos, freeAt, onRoad, canvasTex, lam, addSolid, save, persist, big, toast, sfx } = d;
  const W = { bandara: null, kuda: null }, rnd = Math.random, pick = (a) => a[(rnd() * a.length) | 0];

  /* ---------- parkir keliling: selalu ada kendaraan kosong di dekat pemain ---------- */
  const POLA = ['motor', 'motor', 'mobil', 'sport', 'vespa', 'jip', 'motor', 'becak', 'balap', 'mobil', 'pikap', 'angkot', 'sport', 'vespa'];
  const WARNA = ['#e2583e', '#3f8f83', '#5b8fd0', '#f2b53c', '#fff3dc', '#7fb352', '#c86aa0', '#3d4658'];
  const kolam = POLA.map((k, i) => { const b = addBike(0, 0, 0, WARNA[(i * 3) % WARNA.length], k); b.group.visible = false; b.kosong = true; return b; });
  const letak = (b) => {
    const es = edgesNear(6, 25, 170); if (!es.length) return;
    for (let t = 0; t < 10; t++) {
      const e = pick(es), ag = { e, from: rnd() < 0.5 ? e.a : e.b, s: e.L * (0.2 + rnd() * 0.6) }, j = JENIS[b.k], [x, z, h] = agentPos(ag, e.w / 2 + j.r + 0.35);
      if (!freeAt(x, z, j.r + 0.3) || onRoad(x, z) || Math.hypot(x - P.pos.x, z - P.pos.z) < 18) continue;
      if (bikes.some((o) => o !== b && !o.kosong && Math.hypot(o.pos.x - x, o.pos.z - z) < 7)) continue;
      b.pos.set(x, 0, z); b.heading = h; b.speed = 0; b.group.visible = true; b.kosong = false; return;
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
    W.pad = [[-712, -3158], [-692, -3158]]; for (const [x, z] of W.pad) lantai(x, z, 14, 14, 0.09, H);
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
    g.add(mesh(p)); g.position.set(GUA.x - 6, 0, GUA.z - 5); g.rotation.y = 0.5; scene.add(g); addSolid(GUA.x - 7.8, GUA.x - 4.2, GUA.z - 6.7, GUA.z - 3.3); W.gubuk = g;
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
    const m = mesh(p); m.castShadow = m.receiveShadow = true; g.add(m);
    const tulis = new THREE.MeshBasicMaterial({ map: canvasTex(768, 200, (c) => { c.fillStyle = '#2f8fb0'; c.fillRect(0, 0, 768, 200); c.fillStyle = '#fff8ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px "Baloo 2", sans-serif'; c.fillText('JET SKI', 384, 74); c.font = '700 44px "Baloo 2", sans-serif'; c.fillText('Kali Brantas', 384, 152); }) }), sisi = lam({ color: gelap });
    const papan = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.02, 0.12), [sisi, sisi, sisi, sisi, tulis, tulis]); papan.position.set(0, 2.5, -4.4); g.add(papan);
    const dunia = (a, b) => [x0 + cos(h) * a + fx * b, z0 - sin(h) * a + fz * b];
    for (const [a, b] of [[-1.75, -4.4], [1.75, -4.4], [-3.9, -3.5], [3.65, -3.9]]) { const [x, z] = dunia(a, b); addSolid(x - 0.2, x + 0.2, z - 0.2, z + 0.2); }
    [-3.2, 0, 3.2].forEach((a, i) => { const [x, z] = dunia(a, 2.9), b = addBike(x, z, h, ['#e2583e', '#2ad1c2', '#f2b53c', '#c86aa0'][(i + n) % 4], 'jetski'); armada.push([b, x, z, h]); });
    return g;
  }

  /* ---------- buih dan cipratan di belakang jet ski ---------- */
  const NB = 70, NC = 60, buih = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#f4fbfb', transparent: true, opacity: 0.45, depthWrite: false }), NB), tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: '#e6f7fa' }), NC);
  const M4 = new THREE.Matrix4(), QB = Array.from({ length: NB }, () => ({ t: 1 })), QC = Array.from({ length: NC }, () => ({ y: -1 })); let kb = 0, kc = 0, laju0 = 0;
  for (const m of [buih, tetes]) { m.frustumCulled = false; m.visible = false; scene.add(m); }
  const air = (dt) => {
    const b = d.naik(), j = b && JENIS[b.k].air && b.pos.y > -0.5, v = j ? abs(b.speed) : 0;
    if (v > 1.5) {
      const fx = sin(b.heading), fz = cos(b.heading); laju0 += dt * (8 + v * 1.6);
      while (laju0 > 1) { laju0--; const s = rnd() < 0.5 ? -1 : 1, q = QB[kb = (kb + 1) % NB], w = 0.35 + rnd() * 0.25; Object.assign(q, { t: 0, x: b.pos.x - fx * 1.5 + fz * s * w, z: b.pos.z - fz * 1.5 - fx * s * w, vx: fz * s * (0.5 + v * 0.05), vz: -fx * s * (0.5 + v * 0.05), r: 0.3 + v * 0.022 });
        if (v > 9) { const c = QC[kc = (kc + 1) % NC], u = rnd() * 1.6 + abs(b.lean) * 5; Object.assign(c, { x: q.x, y: 0.15, z: q.z, vx: fz * s * u - fx * v * 0.15, vz: -fx * s * u - fz * v * 0.15, vy: 1.6 + rnd() * v * 0.12 }); } }
    }
    let ada = false;
    QB.forEach((q, i) => { let s = 0; if (q.t < 1) { ada = true; q.t += dt / 1.5; q.x += q.vx * dt; q.z += q.vz * dt; s = q.r * (0.5 + q.t * 1.5) * min(1, (1 - q.t) * 2.2); } M4.makeScale(max(s, 0), 1, max(s, 0)); M4.setPosition(q.x || 0, 0.045 + i * 0.0004, q.z || 0); buih.setMatrixAt(i, M4); });
    QC.forEach((c, i) => { if (c.y > 0) { ada = true; c.vy -= 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; } M4.makeTranslation(c.x || 0, c.y > 0 ? c.y : -5, c.z || 0); tetes.setMatrixAt(i, M4); });
    buih.visible = tetes.visible = ada; buih.instanceMatrix.needsUpdate = tetes.instanceMatrix.needsUpdate = true;
  };
  let pulang = 0;
  const kembali = (dt) => { if ((pulang -= dt) > 0) return; pulang = 2; for (const [b, x, z, h] of armada) if (b !== d.naik() && Math.hypot(b.pos.x - x, b.pos.z - z) > 3 && Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) > 160 && Math.hypot(x - P.pos.x, z - P.pos.z) > 60) { b.pos.set(x, 0, z); b.heading = h; b.speed = 0; } };

  bangunBandara(); bangunGubuk(); W.dermaga = DERMAGA.map(bangunDermaga);
  W.kuda = addBike(GUA.x, GUA.z, 0.7, '#2f6f64', 'kuda');
  if (save.kuda) addBike(41, 7, -PI / 2, '#8f2f3a', 'kuda'); // sudah pernah ketemu: satu lagi menunggu di depan Texture Coffee

  W.ketemu = () => { // dipanggil saat pemain naik kereta kuda pertama kali
    if (save.kuda) return; save.kuda = true; persist(); sfx('buy', 0.9);
    big('Kereta kuda!', 'Kendaraan rahasia ketemu. Mulai besok satu kereta menunggu di depan Texture Coffee.', false, 5200);
  };
  W.update = (dt) => {
    parkir(dt); air(dt); kembali(dt); W.dermaga.forEach((g, i) => { g.visible = Math.hypot(P.pos.x - DERMAGA[i][0], P.pos.z - DERMAGA[i][1]) < 200; });
    W.bandara.visible = Math.hypot(P.pos.x + 695, P.pos.z + 3160) < 420; W.gubuk.visible = Math.hypot(P.pos.x - GUA.x, P.pos.z - GUA.z) < 260;
  };
  return W;
}
