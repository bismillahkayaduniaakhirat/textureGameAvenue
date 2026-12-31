/* =========================================================
   Dolan Kediri - helikopter ringan bermesin tunggal (depan = +z, satuan meter), rancangan sendiri tanpa merek.
   Badan = satu kulit: tiap petak berwarna cat, kaca atau sela pintu, jadi tepi kaca lurus dan tidak ada bentuk yang saling tembus.
   ========================================================= */
import * as THREE from 'three';
import { merge, propMat } from './bentuk.js?v=1.13.0';
import { loft, pipa } from './lengkung.js?v=1.13.0';
import { G, gabung, kulit, mobil3d, KACA, HITAM, PLASTIK, KROM, LAMPU, REM, KUSAM, PLAS, CAT, KILAT } from './mobil.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, sign, pow } = Math, PUTIH = '#f3f1ea', BAJA = '#3a3e45';
const padat = propMat(); padat.userData.solid = true; // tidak pernah dipotong lubang pandang kamera
const halus = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/* penampang badan di z: [perut, punggung, lebar/2, kotak]. Belakang z = 1.2 dari tabel, hidungnya melengkung menutup di z = 2.62. */
const T = [[-5.75, 1.93, 2.13, 0.1, 2], [-4, 1.72, 2.14, 0.19, 2], [-2.6, 1.47, 2.17, 0.31, 2.1], [-1.9, 1.16, 2.24, 0.52, 2.2], [-1.2, 0.82, 2.31, 0.8, 2.4], [-0.4, 0.65, 2.35, 0.94, 2.6], [0.5, 0.62, 2.34, 0.96, 2.6], [1.2, 0.62, 2.28, 0.95, 2.5]];
function badan(z) {
  if (z >= 1.2) { const s = min(1, (z - 1.2) / 1.42), e = pow(1 - pow(s, 2.4), 0.55); return [1.06 - 0.44 * e, 1.06 + 1.22 * pow(1 - pow(s, 1.9), 0.72), 0.95 * e, 2.5 - 0.4 * s]; }
  let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const a = T[max(0, i - 1)], b = T[i], c = T[i + 1], d = T[min(T.length - 1, i + 2)], h = c[0] - b[0], t = max(0, z - b[0]) / h;
  return [1, 2, 3, 4].map((k) => { const m0 = (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = (d[k] - b[k]) / (d[0] - b[0]) * h; return (2 * t ** 3 - 3 * t * t + 1) * b[k] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * c[k] + (t ** 3 - t * t) * m1; });
}
const miring = (z) => 0.34 * halus(-0.3, 1.0, z) * (1 - halus(1.3, 2.5, z)); // tiang pintu depan rebah mengikuti kaca depan
function titik(z0, a) {
  const r = a * PI / 180, z = z0 - miring(z0) * max(0, sin(r)), [y0, y1, w, n] = badan(z), c = max(0, cos(r)), s = sin(r);
  return [a >= 90 || a <= -90 ? 0 : pow(c, 2 / n) * w, (y0 + y1) / 2 + sign(s) * pow(abs(s), 2 / n) * (y1 - y0) / 2, z];
}
const A = [-90, -72, -56, -44, -32, -26, -21, -12, -3, 8, 20, 32, 42, 52, 58, 66, 76, 85, 90]; // baris sudut, perut ke punggung
const JENDELA = [[-0.98, -0.2, -3, 52], [0.02, 0.92, -3, 52], [1.13, 2.43, -3, 85], [1.62, 2.2, -44, -21]]; // [z0, z1, sudut0, sudut1]: pintu belakang, pintu depan, kaca depan, kaca bawah
const SELA = [-1.1, -0.09, 1.03]; // sela pintu
function kulitBadan(cat) {
  const tegas = [...SELA.flatMap((z) => [z - 0.008, z + 0.008]), ...JENDELA.flatMap(([a, b]) => [a, a + 0.1, b - 0.1, b]), 2.52, 2.57, 2.6, 2.612, 2.62], Z = [...tegas], muka = [];
  for (let z = -5.75; z < 2.5; z += z < -2.6 ? 0.45 : 0.14) if (tegas.every((q) => abs(q - z) > 0.04)) Z.push(z); Z.sort((a, b) => a - b);
  for (let i = 0; i + 1 < Z.length; i++) for (let j = 0; j + 1 < A.length; j++) {
    const z = (Z[i] + Z[i + 1]) / 2, a = (A[j] + A[j + 1]) / 2, q = [titik(Z[i], A[j]), titik(Z[i + 1], A[j]), titik(Z[i + 1], A[j + 1]), titik(Z[i], A[j + 1])], pusat = [0, 1.5 + 0.55 * halus(-1, -4, z) - 0.4 * halus(1.8, 2.6, z), z];
    const dasar = a < -32 || (a > -26 && a < -21) ? [cat, CAT] : [PUTIH, CAT], k = JENDELA.find(([z0, z1, a0, a1]) => z > z0 && z < z1 && a > a0 && a < a1);
    if (!k) { muka.push([q, SELA.some((s) => abs(s - z) < 0.008) && a > -44 && a < 58 ? ['#0d0e10', KUSAM] : dasar, pusat]); continue; }
    // sudut jendela dipotong serong: separuh petak kaca, separuh cat
    const kiri = Z[i] === k[0], kanan = Z[i + 1] === k[1], bawah = A[j] === k[2], atas = A[j + 1] === k[3], sudut = kiri && bawah ? 0 : kanan && bawah ? 1 : kanan && atas ? 2 : kiri && atas ? 3 : -1;
    if (sudut < 0 || k[3] === 85 && atas) { muka.push([q, [KACA, KILAT], pusat]); continue; }
    const [o, m, n, l] = [0, 1, 2, 3].map((e) => q[(sudut + e) % 4]); muka.push([[o, m, l, l], dasar, pusat], [[m, n, l, l], [KACA, KILAT], pusat]);
  }
  return kulit(muka);
}
// sirip pipih dari garis tepi; tegak: titik [z, y], rebah: titik [x, z]
function sirip(P, tebal, rebah) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(...p))), { depth: tebal * 0.4, bevelEnabled: true, bevelSize: 0.03, bevelThickness: tebal * 0.3, bevelSegments: 2 }); g.translate(0, 0, -tebal * 0.2);
  return rebah ? g.rotateX(PI / 2) : g.rotateY(-PI / 2);
}
function badanGeo(cat) {
  const p = kulitBadan(cat);
  // rumah mesin di atap: saluran udara, kisi samping, knalpot
  p.push([CAT, loft([[0.9, 2.3, 0.16, 0.03], [0.7, 2.37, 0.34, 0.13], [0.25, 2.43, 0.45, 0.25], [-0.5, 2.45, 0.47, 0.29], [-1.2, 2.4, 0.42, 0.27], [-1.8, 2.3, 0.3, 0.2], [-2.35, 2.17, 0.13, 0.08]].map((q) => [...q, 2.8]), { seg: 20 }), cat]);
  p.push([PLAS, pipa([[0, 2.5, -1.35], [0, 2.62, -1.7], [0, 2.7, -2.02]], 0.13, 6, 14), '#5b5750'], [KUSAM, G.cyl(0.11, 0.11, 0.012, 14), '#0b0b0c', 0, 2.704, -2.032, 1.3 - PI]);
  for (const s of [-1, 1]) {
    p.push([KUSAM, G.box(0.03, 0.2, 0.5, 0.01), '#141518', s * 0.462, 2.5, -0.25]); for (let i = 0; i < 4; i++) p.push([PLAS, G.box(0.02, 0.016, 0.5, 0.004), BAJA, s * 0.476, 2.43 + i * 0.047, -0.25]);
    p.push([KUSAM, G.box(0.2, 0.1, 0.03, 0.01), '#141518', s * 0.17, 2.41, 0.7, -0.7]);
    for (const z of [0.12, -0.9]) p.push([KILAT, G.box(0.02, 0.03, 0.14, 0.008), KROM, s * 0.965 * (z > 0 ? 1 : 0.955), 1.34, z]);
    // kaki luncur: pipa memanjang dengan ujung depan naik, dua palang lengkung, pijakan
    p.push([PLAS, pipa([[s * 1.08, 0.055, -1.35], [s * 1.08, 0.055, 0.3], [s * 1.08, 0.055, 1.6], [s * 1.08, 0.11, 1.95], [s * 1.08, 0.3, 2.25]], 0.05, 18, 10), BAJA]); for (const [z, y] of [[-1.35, 0.055], [2.25, 0.3]]) p.push([PLAS, G.ball(0.05, 10), BAJA, s * 1.08, y, z]);
    for (const z of [1.02, -0.72]) p.push([PLAS, pipa([[s * 1.08, 0.07, z], [s * 1.02, 0.3, z], [s * 0.78, 0.58, z], [0, 0.7, z]], 0.042, 12, 8), BAJA], [PLAS, G.cyl(0.068, 0.068, 0.16, 10), HITAM, s * 1.08, 0.055, z, PI / 2]);
    p.push([PLAS, G.box(0.16, 0.025, 0.9, 0.01), PLASTIK, s * 1.02, 0.34, 0.15]); for (const z of [-0.25, 0.55]) p.push([PLAS, G.cyl(0.015, 0.015, 0.28, 6), BAJA, s * 1.06, 0.2, z]);
    p.push([KILAT, G.ball(0.035, 8), s < 0 ? '#1fae5a' : REM, s * 1.22, 2.0, -4.5]);
  }
  p.push([CAT, sirip([[-0.12, -4.32], [1.16, -4.42], [1.2, -4.72], [-0.12, -4.78], [-1.2, -4.72], [-1.16, -4.42]], 0.07, true), PUTIH, 0, 1.98]);
  p.push([CAT, sirip([[-5.0, 2.06], [-5.62, 3.2], [-6.02, 3.2], [-5.74, 2.0]], 0.1), cat], [CAT, sirip([[-5.1, 2.0], [-5.6, 1.28], [-5.88, 1.28], [-5.74, 2.0]], 0.08), cat], [PLAS, pipa([[0, 1.95, -5.2], [0, 1.3, -5.5], [0, 1.1, -5.95]], 0.022, 8, 6), BAJA]);
  p.push([PLAS, G.cyl(0.1, 0.12, 0.3, 12), BAJA, -0.12, 2.16, -5.42, 0, 0, PI / 2], [KILAT, G.ball(0.05, 10), REM, 0, 3.24, -5.8], [KILAT, G.ball(0.05, 10), REM, 0, 0.6, -0.3]);
  p.push([KILAT, G.cyl(0.1, 0.1, 0.05, 16), KROM, 0, 0.72, 1.9, 1.1], [KILAT, G.ball(0.085, 12), LAMPU, 0, 0.71, 1.92, 1.1, 0, 0, 1, 0.4, 1], [PLAS, G.cyl(0.012, 0.012, 0.36, 6), KROM, 0, 1.02, 2.76, PI / 2]);
  p.push([PLAS, G.cyl(0.2, 0.3, 0.16, 16), BAJA, 0, 2.76, -0.1], [PLAS, G.cyl(0.055, 0.075, 0.56, 12), KROM, 0, 2.98, -0.1]);
  return gabung(p);
}
// baling-baling: n bilah menjauh dari pusat, sedikit melandai ke ujung
function bilah(n, R, chord, pangkal, ujung) {
  const p = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, L = R - pangkal, d = (r) => [sin(a) * r, -0.028 * r, cos(a) * r], put = (r) => new THREE.Euler(0.028, a, 0, 'YXZ');
    const bagian = (l, w, t, warna, r) => { const g = G.box(w, t, l, t * 0.45); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...d(r)), new THREE.Quaternion().setFromEuler(put(r)), new THREE.Vector3(1, 1, 1))); p.push([g, warna]); };
    bagian(L, chord, 0.035, '#33363c', pangkal + L / 2); bagian(ujung, chord + 0.004, 0.039, '#e8b23a', R - ujung * 1.3); bagian(pangkal, chord * 0.42, 0.075, BAJA, pangkal * 0.62); }
  return p;
}
export function heli(cat = '#c8202c') {
  const g = mobil3d(badanGeo(cat)), R = new THREE.Mesh(merge([...bilah(3, 4.75, 0.29, 0.62, 0.34), [G.cyl(0.15, 0.19, 0.16, 14), BAJA], [G.ball(0.12, 12), KROM, 0, 0.09, 0, 0, 0, 0, 1, 0.6, 1]]), padat); R.position.set(0, 3.24, -0.1);
  const r = new THREE.Mesh(merge([...bilah(2, 0.88, 0.15, 0.16, 0.12), [G.cyl(0.06, 0.06, 0.14, 10), BAJA]]).rotateZ(PI / 2), padat); r.position.set(-0.32, 2.16, -5.42); g.add(R, r);
  // piringan samar saat berputar cepat: mata tidak lagi melihat bilah satu per satu
  const samar = new THREE.MeshBasicMaterial({ color: '#2f3238', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); samar.userData.solid = true;
  const D = new THREE.Mesh(new THREE.RingGeometry(0.5, 4.75, 48).rotateX(-PI / 2), samar), D2 = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.88, 24).rotateY(PI / 2), samar); D.position.copy(R.position); D.position.y -= 0.07; D2.position.copy(r.position); D.visible = D2.visible = false; g.add(D, D2);
  let w = 0; g.userData.gerak = (dt, v, on) => { w += ((on ? 26 : 0) - w) * min(1, dt * (on ? 0.9 : 0.5)); R.rotation.y += w * dt; r.rotation.x += w * 1.7 * dt; samar.opacity = 0.16 * halus(8, 24, w); D.visible = D2.visible = w > 8; D.castShadow = D2.castShadow = false; };
  return g;
}
