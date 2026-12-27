/* =========================================================
   Dolan Kediri - mobil: badan mobil dari kulit pelat yang utuh, ukuran nyata dalam meter (depan = +z).
   Satu badan = deret penampang sepanjang z. Tiap penampang punya baris yang sama (ambang, pintu, garis kaca, atap),
   jadi kaca, lampu, sela pintu dan ruang roda adalah bagian dari pelatnya sendiri, bukan kotak yang ditempel.
   Rancangan sendiri: jenis mobil yang lazim di jalan Indonesia, tanpa merek.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { G as G0, merge } from './bentuk.js?v=1.13.0';
import { loft, pipa } from './lengkung.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, sqrt, hypot } = Math, mix = (a, b, t) => a + (b - a) * t, jepit = (v, a, b) => max(a, min(b, v));
// bentuk dasar yang lebih hemat dari bentuk.js, karena satu mobil memakai puluhan bagian kecil dan jalan penuh mobil
export const G = { ...G0, box: (w, h, d, r = 0.05) => (max(w, h, d) < 0.2 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, min(r, w / 2.01, h / 2.01, d / 2.01))) };
export const KACA = '#12181d', HITAM = '#17181b', KARET = '#1a1b1e', PLASTIK = '#25272b', KROM = '#cfd4d9', PELEK = '#b4b9bf', LAMPU = '#eaf0f4', REM = '#d3161d', SEIN = '#e8871e';
// kilap: 0 kusam (ban, plastik), 1 cat, 2 kaca dan krom
export const KUSAM = 0, PLAS = 0.25, CAT = 1, KILAT = 2;

/* ---------- bahan: cat dan kaca memantulkan langit, plastik tidak ---------- */
/* Roda berputar dan membelok di shader, jadi satu kendaraan tetap satu kali gambar. Tiap titik menyimpan `gerakan` = [nomor poros, lampu];
   tabel poros milik geometrinya, sedangkan jarak tempuh, sudut setir, lampu dan rem milik kendaraannya (uGerak). */
const POROS = 8; export const MALAM = { value: 0 }; // 0 siang, 1 malam; dipakai bersama semua kendaraan
const kosong = () => Array.from({ length: POROS }, () => new THREE.Vector4());
function bahanMobil(tabel) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.userData.solid = true; // tidak pernah dipotong lubang pandang kamera
  m.userData.u = { uGerak: { value: new THREE.Vector4() }, uMalam: MALAM, uPorosA: { value: tabel?.A || kosong() }, uPorosB: { value: tabel?.B || kosong() } };
  m.onBeforeCompile = olahMobil; return m;
}
function olahMobil(s) {
  Object.assign(s.uniforms, this.userData.u);
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    attribute float kilap; attribute vec4 gerakan; varying float vKilap; varying float vLampu; uniform vec4 uGerak; uniform vec4 uPorosA[${POROS}]; uniform vec4 uPorosB[${POROS}];
    vec3 ikutPoros(vec3 v, float titik) {
      int i = int(gerakan.x + 0.5); if (i == 0) return v; vec4 A = uPorosA[i], B = uPorosB[i];
      if (A.z > 0.0) { float a = uGerak.x * A.z, c = cos(a), s = sin(a); vec2 o = A.xy * titik, d = v.yz - o; v.yz = o + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
      if (A.w != 0.0) { float a = uGerak.y * A.w, c = cos(a), s = sin(a); vec2 o = vec2(B.x, B.y - B.z * v.y) * titik, d = v.xz - o; v.xz = o + vec2(c * d.x + s * d.y, c * d.y - s * d.x); }
      return v;
    }`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = ikutPoros(objectNormal, 0.0);')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = ikutPoros(transformed, 1.0); vKilap = kilap; vLampu = gerakan.y;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKilap; varying float vLampu; uniform vec4 uGerak; uniform float uMalam;').replace('#include <opaque_fragment>', `
    { vec3 vv = normalize(vViewPosition), nn = normalize(normal); float ndv = saturate(dot(nn, vv)), fr = pow(1.0 - ndv, 4.0);
      vec3 rf = reflect(-vv, nn), rw = inverseTransformDirection(rf, viewMatrix); vec3 langit = vec3(1.0);
      #if NUM_HEMI_LIGHTS > 0
        langit = hemisphereLights[0].skyColor * RECIPROCAL_PI;
      #endif
      float atas = smoothstep(-0.05, 0.12, rw.y); vec3 lingkung = langit * mix(vec3(0.16, 0.15, 0.13), mix(vec3(1.0, 0.98, 0.94), vec3(0.55, 0.68, 0.86), smoothstep(0.1, 0.8, rw.y)), atas);
      float kuat = vKilap > 1.0 ? mix(0.16, 0.34, vKilap - 1.0) : 0.16 * vKilap; outgoingLight = mix(outgoingLight, lingkung, saturate(kuat + fr * 0.55 * min(vKilap, 1.0)));
      #if NUM_DIR_LIGHTS > 0
        outgoingLight += directionalLights[0].color * RECIPROCAL_PI * pow(saturate(dot(rf, directionalLights[0].direction)), 90.0) * min(vKilap, 1.0) * 0.9;
      #endif
      float nyala = uMalam * uGerak.z;
      if (vLampu > 1.5) outgoingLight += vec3(1.0, 0.05, 0.03) * (0.4 * nyala + 0.85 * uGerak.w); // lampu belakang, lebih terang saat mengerem
      else if (vLampu > 0.5) outgoingLight = mix(outgoingLight, vec3(1.25, 1.18, 0.98), nyala);
    }
    #include <opaque_fragment>`);
}
export const matMobil = bahanMobil();
export const mobil3d = (geo) => { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, matMobil)); return g; };

/* Dipanggil tiap frame untuk kendaraan yang dipakai: v = laju (m/s), arah = hadap kendaraan (radian).
   Sudut setir dihitung dari belokan yang benar-benar terjadi; `setir` memberi sudut saat kendaraan diam. */
export function jalankan(g, dt, v, arah, { nyala = 1, setir = 0, rem = null } = {}) {
  let J = g.userData.jalan;
  if (!J) {
    J = g.userData.jalan = { jarak: 0, belok: 0, arah, v, rem: 0, sumbu: 1.3, u: new THREE.Vector4() }; const per = new Map();
    g.traverse((m) => { if (!m.isMesh || m.material !== matMobil) return; const t = m.geometry.userData.poros; if (t?.sumbu) J.sumbu = t.sumbu; if (t?.stang) { J.miring = t.stang.miring; J.z0 = t.stang.z0; } if (!per.has(t)) { const b = bahanMobil(t); b.userData.u.uGerak.value = J.u; per.set(t, b); } m.material = per.get(t); });
  }
  if (dt <= 0) return J; const d = Math.atan2(sin(arah - J.arah), cos(arah - J.arah)); J.arah = arah; J.jarak = (J.jarak + v * dt) % 1000;
  const ingin = abs(v) > 0.6 && abs(d) < 1 ? jepit(Math.atan(J.sumbu * d / dt / v), -0.6, 0.6) : setir; J.belok += (ingin - J.belok) * min(1, 9 * dt);
  const ngerem = rem ?? (abs(v) < 0.15 || (abs(J.v) - abs(v)) / dt > 1.2); J.v = v; J.rem += ((ngerem ? 1 : 0) - J.rem) * min(1, 10 * dt); J.u.set(J.jarak, J.belok, nyala, nyala ? J.rem : 0); return J;
}
// tandai bagian p[dari..] sebagai roda dengan poros (y, z) dan jari-jari r; as = letak samping sumbu belok
export const tandai = (p, dari, y, z, r, as = 0) => { for (let i = dari; i < p.length; i++) p[i].poros = { y, z, r, as }; };

// daftar bagian [kilap, geometri, warna, x, y, z, rx, ry, rz, sx, sy, sz] menjadi satu geometri
const linier = (h) => new THREE.Color(h).toArray(), WARNA_LAMPU = [[1, 1.3, ['#eaf0f4', '#fff4cf']], [2, 0.7, ['#d3161d', '#d8342b']]].map(([n, k, l]) => [n, k, l.map(linier)]);
export function gabung(daftar) {
  const per = new Map(); for (const q of daftar) { const [k, ...b] = q; b.poros = q.poros; if (!per.has(k)) per.set(k, []); per.get(k).push(b); }
  /* tabel poros: roda mobil yang paling depan ikut setir, roda motor sudah membawa sumbu setangnya sendiri */
  const mob = daftar.filter((q) => q.poros?.as).map((q) => q.poros.z), depan = max(...mob), belakang = min(...mob), A = kosong(), B = kosong(), no = new Map(); let sumbu = mob.length && depan - belakang > 0.5 ? depan - belakang : daftar.sumbu || 0;
  const nomor = (t) => { if (!t) return 0; const w = t.as && sumbu && t.z === depan ? 1 : t.setir || 0, x = w ? t.as || t.px || 0 : 0, kn = [t.y, t.z, t.r, w, x, t.z0, t.miring].join(); let i = no.get(kn); if (i === undefined) { no.set(kn, i = no.size + 1); if (i >= POROS) throw new Error('poros terlalu banyak'); A[i].set(t.y, t.z, t.r ? 1 / t.r : 0, w); B[i].set(x, t.z0 ?? t.z, t.miring || 0, 0); } return i; };
  const o = { position: [], normal: [], color: [], kilap: [] }, idx = [], grk = []; let n = 0;
  for (const [k, l] of per) {
    const g = merge(l), W = g.attributes.color.array; for (const a of ['position', 'normal', 'color']) for (const v of g.attributes[a].array) o[a].push(v); for (const i of g.index.array) idx.push(i + n); const c = g.attributes.position.count; let e = 0;
    for (const b of l) { const i = nomor(b.poros); for (let j = b[0].attributes.position.count; j--; e++) { let lam = 0; for (const [m, kl, h] of WARNA_LAMPU) if (k >= kl && k !== CAT && h.some((q) => abs(q[0] - W[e * 3]) + abs(q[1] - W[e * 3 + 1]) + abs(q[2] - W[e * 3 + 2]) < 0.004)) lam = m; o.kilap.push(k); grk.push(i, lam, 0, 0); } }
    n += c;
  }
  const g = new THREE.BufferGeometry(); for (const a in o) g.setAttribute(a, new THREE.Float32BufferAttribute(o[a], a === 'kilap' ? 1 : 3)); g.setAttribute('gerakan', new THREE.Uint8BufferAttribute(grk, 4)); g.setIndex(idx); g.computeBoundingSphere(); g.userData.poros = { A, B, sumbu }; return g;
}

/* ---------- garis bentuk: titik [z, nilai], sudutnya dibulatkan sedikit ---------- */
const garis = (T, d = 0.035) => {
  const P = [...T].sort((a, b) => a[0] - b[0]), lurus = (z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) return mix(P[i - 1][1], P[i][1], (z - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P.at(-1)[1]; };
  const f = (z) => { const e = min(d, z - P[0][0], P.at(-1)[0] - z); return e <= 0 ? lurus(z) : (lurus(z - e) + 2 * lurus(z - e / 2) + 2 * lurus(z) + 2 * lurus(z + e / 2) + lurus(z + e)) / 8; }; f.z = P.map((p) => p[0]); return f;
};
const F = [1, 0.64, 0.4, 0.13, 0]; // pembagian melintang: atap, kap, muka dan buritan

/* badan: o = { atas, sabuk, lebar, atap, ambang, roda: [z, r, jari ruang roda], kaca: { depan, belakang, samping }, pintu, warna, ... } */
function badan(o) {
  const atas = garis(o.atas), sabuk = garis(o.sabuk, 0.15), lebar = garis(o.lebar, 0.12), z0 = atas.z[0], z1 = atas.z.at(-1), am = o.ambang ?? 0.2, Z = new Set(), kaca = { samping: [], ...o.kaca }, cat = o.cat;
  for (let z = z0; z < z1; z += 0.13) Z.add(z); for (const f of [atas, sabuk, lebar]) for (const z of f.z) if (z >= z0 && z <= z1) Z.add(z);
  for (const [zr, , Ra] of o.roda) for (let i = 0; i <= 14; i++) Z.add(zr - Ra * cos(i / 14 * PI));
  const tegas = [...(o.pintu || []).flatMap((z) => [z - 0.006, z + 0.006]), ...[kaca.depan, kaca.belakang, ...kaca.samping].filter(Boolean).flat(), ...o.roda.flatMap(([z, , R]) => [z - R - 0.002, z - R + 0.002, z + R - 0.002, z + R + 0.002]), ...(o.batas || []), z0, z1].filter((z) => z >= z0 && z <= z1);
  const zs = [...new Set(tegas)].sort((a, b) => a - b); for (const z of Z) if (zs.every((q) => abs(q - z) > 0.02)) zs.push(z); zs.sort((a, b) => a - b);
  const penampang = (z) => {
    const w = lebar(z), b = sabuk(z), T = atas(z), h = max(0, T - b), t = jepit(h / 0.38, 0, 1); let yb = am, lip = 0;
    for (const [zr, r, Ra] of o.roda) { const d = abs(z - zr); if (d <= Ra) yb = max(yb, r + sqrt(max(0, Ra * Ra - d * d))); lip = max(lip, jepit(1 - (d - Ra) / 0.16, 0, 1)); }
    const y5 = b - 0.17, y2 = am + 0.09, R = typeof o.atap === 'function' ? o.atap(z) : o.atap, yy = (y) => max(yb, y), c = mix(0.012, 0.04, t), xa = mix(w - 0.085, R - 0.035, t), l = lip * (o.bibir ?? 0.014);
    const s = [[w - 0.3, yb], [w - 0.035 + l, yb], [w - 0.008 + l, yy(y2)], [w + l * 0.8, yy(mix(y2, y5, 0.34))], [w + 0.004 + l * 0.4, yy(mix(y2, y5, 0.7))], [w + 0.002, yy(y5)], [w - 0.004, yy(b - 0.045)], [w - 0.03, yy(b)], [w - 0.045, yy(b + min(h * 0.3, 0.022))], [mix(w - 0.06, R + 0.012, t), yy(h < 0.03 ? b : max(b + 0.022 * t, T - mix(0.02, 0.105, t)))]];
    for (const f of F) s.push([xa * f, T - c * f * f]); return s;
  };
  const cin = zs.map(penampang), muka = []; // muka: [4 titik], warna, kilap, titik acuan di dalam
  const N = cin[0].length, sisi = (z) => kaca.samping.some(([a, b]) => z > a && z < b), dl = (k, z) => k && z > k[0] && z < k[1], kab = kaca.samping.length ? [min(...kaca.samping.map((q) => q[0])), max(...kaca.samping.map((q) => q[1]))] : [9, 9];
  for (let i = 0; i + 1 < zs.length; i++) for (let j = 0; j + 1 < N; j++) {
    const z = (zs[i] + zs[i + 1]) / 2, y = (cin[i][j][1] + cin[i + 1][j][1] + cin[i][j + 1][1] + cin[i + 1][j + 1][1]) / 4, tg = atas(z) - sabuk(z), sela = (o.pintu || []).some((p) => abs(p - z) < 0.004); let w = [cat, CAT];
    if (j === 0) w = [HITAM, KUSAM]; else if (j === 1) w = o.bawah || [PLASTIK, PLAS]; else if (sela && j < 7) w = ['#0d0e10', KUSAM];
    else if (j === 7) { if (tg > 0.12 && z > kab[0] && z < kab[1]) w = [HITAM, PLAS]; } else if (j === 8) { if (tg > 0.14) { if (sisi(z)) w = [KACA, KILAT]; else if (z > kab[0] && z < kab[1]) w = o.tiang || [HITAM, PLAS]; } }
    else if (j >= 10) { if (dl(kaca.depan, z) || dl(kaca.belakang, z)) w = [KACA, KILAT]; else if (o.warnaAtap && tg > 0.3) w = o.warnaAtap; }
    w = o.warna?.(j, z, y, w, tg) || w;
    muka.push([[cin[i][j], cin[i + 1][j], cin[i + 1][j + 1], cin[i][j + 1]].map((q, k) => [q[0], q[1], zs[k === 0 || k === 3 ? i : i + 1]]), w, j === 0 ? [0, y + 1, z] : [0, j >= 10 ? y - 1 : y, z]]);
  }
  // muka (depan) dan buritan: pelat yang menutup penampang terluar, sedikit cembung
  for (const [zc, q, sg, fn, cemb] of [[z1, cin.at(-1), 1, o.muka, o.cembung ?? 0.06], [z0, cin[0], -1, o.buritan, 0.035]]) {
    const brs = [...q.slice(1, 11).map(([x, y]) => F.map((f) => [x * f, y])), q.slice(10)]; const tk = brs.map((b) => b.map(([x, y]) => { const e = 1 - (x / (q[5][0] || 1)) ** 2; return [x, y, zc + sg * cemb * max(0, e)]; }));
    for (let j = 0; j + 1 < tk.length; j++) for (let i = 0; i + 1 < F.length; i++) { const y = (tk[j][0][1] + tk[j + 1][0][1]) / 2; muka.push([[tk[j][i], tk[j][i + 1], tk[j + 1][i + 1], tk[j + 1][i]], fn?.(j + 1, i, y) || [cat, CAT], [0, y, zc - sg * 2]]); }
  }
  return { p: kulit(muka), atas, sabuk, lebar, z0, z1 };
}
// muka [4 titik, [warna, kilap] atau fungsi sisi, titik acuan di dalam]: cerminkan, hadapkan ke luar, haluskan sambungan yang tidak patah
export function kulit(muka) {
  const segi = []; for (const [t, wr, a] of muka) for (const s of [1, -1]) { const w = typeof wr === 'function' ? wr(s) : wr;
    const p = t.map((q) => [q[0] * s, q[1], q[2]]), u = [0, 1, 2].map((k) => p[2][k] - p[0][k]), v = [0, 1, 2].map((k) => p[3][k] - p[1][k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = hypot(...n); if (L < 1e-7) continue;
    const c = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4 - a[k]), blk = n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0; segi.push({ p: blk ? [p[0], p[3], p[2], p[1]] : p, n: n.map((x) => (blk ? -x : x)), L, w });
  }
  const di = new Map(), kn = (q) => q.map((x) => Math.round(x * 2000)).join(); for (const s of segi) for (const q of s.p) { const k = kn(q); let l = di.get(k); if (!l) di.set(k, l = []); l.push(s); }
  const per = new Map(); for (const s of segi) { const k = s.w[1]; let g = per.get(k); if (!g) per.set(k, g = { pos: [], nor: [], col: [], idx: [] }); const c = new THREE.Color(s.w[0]), b = g.pos.length / 3;
    for (const q of s.p) { const m = [0, 0, 0]; for (const t of di.get(kn(q))) if ((t.n[0] * s.n[0] + t.n[1] * s.n[1] + t.n[2] * s.n[2]) / (t.L * s.L) > 0.72) for (let e = 0; e < 3; e++) m[e] += t.n[e]; const l = hypot(...m) || 1; g.pos.push(...q); g.nor.push(m[0] / l, m[1] / l, m[2] / l); g.col.push(c.r, c.g, c.b); }
    g.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const hasil = []; for (const [k, g] of per) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3)); q.setIndex(g.idx); hasil.push([k, q, '#ffffff']); }
  return hasil;
}

/* ---------- bagian yang dipasang ---------- */
export const bulat = (T, a = 20) => new THREE.LatheGeometry(T.map(([r, y]) => new THREE.Vector2(r, y)), a);
export function roda(p, x, z, r, w, gaya = 'palang', warna = PELEK) { // satu roda; x bertanda, sisi luar mengikuti tandanya
  const s = Math.sign(x), h = w / 2, d = r * (gaya === 'tebal' ? 0.56 : 0.66), rz = -s * PI / 2, ke = (y) => x + s * y, pas = [z, 0, 0, rz], awal = p.length;
  p.push([KUSAM, bulat([[d, -h * 0.9], [r - 0.035, -h], [r - 0.008, -h * 0.82], [r, -h * 0.55], [r, h * 0.55], [r - 0.008, h * 0.82], [r - 0.035, h], [d + 0.012, h * 0.94], [d, h * 0.8]]), KARET, x, r, ...pas]);
  p.push([CAT, bulat([[d + 0.004, h * 0.84], [d - 0.012, h * 0.88], [d - 0.022, h * 0.7], [d - 0.03, h * 0.1]]), warna, x, r, ...pas], [KUSAM, G.cyl(d - 0.01, d - 0.01, 0.02, 20), '#0f1012', ke(h * 0.12), r, ...pas]);
  if (gaya === 'baja' || gaya === 'tebal') { // pelek kaleng berlubang
    p.push([CAT, bulat([[d * 0.96, h * 0.7], [d * 0.72, h * 0.34], [d * 0.42, h * 0.36], [d * 0.3, h * 0.62], [0.001, h * 0.62]]), warna, x, r, ...pas], [KILAT, G.cyl(d * 0.2, d * 0.24, 0.03, 14), KROM, ke(h * 0.66), r, ...pas]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.push([KUSAM, G.cyl(d * 0.09, d * 0.09, 0.012, 8), '#0f1012', ke(h * 0.38), r + cos(a) * d * 0.6, z + sin(a) * d * 0.6, 0, 0, rz]); }
  } else { // pelek palang
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + z; for (const e of [-0.13, 0.13]) p.push([CAT, G.box(0.028, d * 0.92, 0.04, 0.01), warna, ke(h * 0.66), r + cos(a + e) * d * 0.5, z + sin(a + e) * d * 0.5, a + e * 0.55]); }
    p.push([CAT, G.cyl(d * 0.2, d * 0.24, 0.05, 14), warna, ke(h * 0.66), r, ...pas], [KILAT, G.cyl(d * 0.1, d * 0.1, 0.06, 10), '#6d7278', ke(h * 0.68), r, ...pas], [KILAT, G.cyl(d * 0.62, d * 0.62, 0.012, 20), '#5b5f64', ke(h * 0.26), r, ...pas]);
  }
  tandai(p, awal, r, z, r, x);
}
export const plat = (p, y, z, sg) => { p.push([PLAS, G.box(0.4, 0.125, 0.014, 0.004), '#f2f2ee', 0, y, z], [KUSAM, G.box(0.38, 0.105, 0.014, 0.003), '#f7f7f3', 0, y, z + sg * 0.002]); let x = -0.15; for (const l of [0.032, 0, 0.03, 0.03, 0.026, 0.032, 0, 0.032, 0.03]) { if (l) p.push([KUSAM, G.flat(l * 0.72, 0.05, 0.004), '#15161a', x * sg, y + 0.008, z + sg * 0.01]); x += l ? 0.037 : 0.02; } };
export const spion = (p, B, z, cat, k = 1) => { const y = B.sabuk(z) + 0.075, x = B.lebar(z); for (const s of [-1, 1]) p.push([PLAS, G.box(0.09, 0.03, 0.05, 0.012), HITAM, s * (x + 0.0), y - 0.045, z, 0, 0, s * 0.35], [CAT, G.ball(0.1, 14), cat, s * (x + 0.1), y + 0.005, z + 0.01, 0, s * -0.12, 0, 0.98 * k, 0.72 * k, 0.55], [KILAT, G.box(0.15 * k, 0.1 * k, 0.012, 0.005), '#8ea1ad', s * (x + 0.1), y + 0.005, z - 0.045, 0, s * -0.12, 0]); };
const gagang = (p, B, zs, warna, dy = 0.115) => { for (const z of zs) for (const s of [-1, 1]) { const y = B.sabuk(z) - dy, x = B.lebar(z); p.push([PLAS, G.box(0.012, 0.045, 0.15, 0.005), '#0f1012', s * (x + 0.002), y - 0.004, z], [CAT, G.box(0.028, 0.026, 0.17, 0.01), warna, s * (x + 0.012), y + 0.006, z]); } };
export const wiper = (p, B, za, zb, x = 0.55) => { for (const [a, b] of [[x * 0.95, x * 0.12], [-x * 0.05, -x * 0.88]]) p.push([PLAS, pipa([0, 0.33, 0.66, 1].map((t) => { const z = mix(za, zb, t * 0.55), u = mix(a, b, t); return [u, B.atas(z) - 0.035 * (u / 0.7) ** 2 + 0.012, z + 0.008]; }), 0.008, 6, 5), HITAM]); };
export const kolong = (p, z0, z1, w, y = 0.2) => p.push([KUSAM, G.box(w * 2, 0.34, z1 - z0, 0.05), '#0e0f11', 0, y + 0.19, (z0 + z1) / 2], [KUSAM, G.flat(w * 1.9, 0.3, z1 - z0 - 0.55), '#0e0f11', 0, y + 0.45, (z0 + z1) / 2 - 0.12]);
export const mata = (p, x, y, z, r, sg = 1) => p.push([KILAT, G.cyl(r * 1.16, r * 1.16, 0.05, 20), KROM, x, y, z, PI / 2], [KILAT, G.ball(r, 16), LAMPU, x, y, z + sg * 0.02, 0, 0, 0, 1, 1, 0.42]);

/* ---------- mobil kecil lima pintu ---------- */
export function hatchGeo(cat) {
  const lampuD = (j, z) => (j === 5 && z > 1.53 ? [LAMPU, KILAT] : null), B = badan({ cat, ambang: 0.2, atap: 0.61, roda: [[1.18, 0.29, 0.345], [-1.24, 0.29, 0.345]],
    atas: [[-1.88, 0.98], [-1.8, 1.08], [-1.5, 1.42], [-1.3, 1.475], [-0.6, 1.52], [0, 1.49], [0.3, 1.42], [1.02, 1.0], [1.45, 0.92], [1.72, 0.82], [1.86, 0.73]],
    sabuk: [[-1.88, 0.94], [-1.4, 0.985], [-0.6, 0.955], [0.6, 0.915], [1.2, 0.86], [1.6, 0.77], [1.86, 0.69]], lebar: [[-1.88, 0.66], [-1.8, 0.75], [-1.5, 0.815], [-0.8, 0.825], [0.9, 0.825], [1.4, 0.8], [1.68, 0.73], [1.86, 0.58]],
    kaca: { depan: [0.33, 0.98], belakang: [-1.78, -1.5], samping: [[-1.34, -0.98], [-0.93, -0.13], [-0.05, 0.78]] }, pintu: [-0.09, 0.8, -0.955], batas: [1.53, -1.62],
    warna: (j, z) => lampuD(j, z) || ((j === 5 || j === 6) && z < -1.62 ? [REM, KILAT] : null),
    muka: (j, i) => (j === 1 ? [PLASTIK, PLAS] : j === 5 && i === 0 ? [LAMPU, KILAT] : j === 5 ? [HITAM, PLAS] : (j === 2 || j === 3) && i > 0 ? [HITAM, KUSAM] : null),
    buritan: (j, i) => (j <= 1 ? [PLASTIK, PLAS] : (j === 5 || j === 6) && i === 0 ? [REM, KILAT] : null) }), p = [...B.p];
  kolong(p, -1.7, 1.7, 0.5); for (const s of [-1, 1]) { for (const z of [1.18, -1.24]) roda(p, s * 0.725, z, 0.29, 0.185); p.push([KILAT, G.ball(0.05, 12), LAMPU, s * 0.42, 0.4, 1.885, 0, 0, 0, 1, 1, 0.4], [KILAT, G.box(0.12, 0.025, 0.02, 0.008), SEIN, s * 0.62, 0.6, 1.83, 0, s * 0.5]); }
  p.push([KILAT, G.box(0.66, 0.02, 0.02, 0.008), KROM, 0, 0.62, 1.918], [KILAT, G.cyl(0.05, 0.05, 0.014, 18), KROM, 0, 0.67, 1.915, PI / 2], [CAT, loft([[-1.62, 1.44, 0.5, 0.012], [-1.52, 1.452, 0.54, 0.02], [-1.36, 1.462, 0.5, 0.012]].map((q) => [...q, 5])), cat], [KILAT, G.box(0.3, 0.02, 0.02, 0.006), REM, 0, 1.425, -1.62]);
  plat(p, 0.42, 1.93, 1); plat(p, 0.66, -1.93, -1); spion(p, B, 0.72, cat); gagang(p, B, [0.08, -0.78], cat); wiper(p, B, 0.98, 0.4); p.push([PLAS, G.cyl(0.006, 0.004, 0.24, 6), HITAM, 0, 1.58, -1.2, -0.7]);
  return gabung(p);
}

/* ---------- mobil keluarga tujuh penumpang ---------- */
export function keluargaGeo(cat) {
  const B = badan({ cat, ambang: 0.23, atap: 0.62, roda: [[1.36, 0.31, 0.37], [-1.32, 0.31, 0.37]],
    atas: [[-2.1, 1.02], [-2.05, 1.12], [-1.93, 1.5], [-1.78, 1.6], [-1.2, 1.66], [-0.2, 1.67], [0.35, 1.58], [1.17, 1.1], [1.6, 1.02], [1.92, 0.9], [2.1, 0.78]],
    sabuk: [[-2.1, 0.99], [-1.5, 1.01], [0.6, 0.98], [1.3, 0.93], [1.8, 0.82], [2.1, 0.73]], lebar: [[-2.1, 0.72], [-2.02, 0.79], [-1.7, 0.84], [1, 0.84], [1.6, 0.81], [1.92, 0.73], [2.1, 0.58]],
    kaca: { depan: [0.38, 1.13], belakang: [-2.03, -1.86], samping: [[-1.86, -1.02], [-0.95, -0.13], [-0.05, 0.9]] }, pintu: [-0.09, 0.93, -0.985], batas: [1.72, -1.92],
    warna: (j, z, y, w, tg) => (j === 5 && z > 1.72 ? [LAMPU, KILAT] : (j >= 5 && j <= 7) && z < -1.92 ? [REM, KILAT] : null),
    muka: (j, i) => (j === 1 ? [PLASTIK, PLAS] : j === 5 && i === 0 ? [LAMPU, KILAT] : j === 5 ? ['#2b2e33', PLAS] : j === 2 && i > 0 ? [HITAM, KUSAM] : null),
    buritan: (j, i) => (j <= 1 ? [PLASTIK, PLAS] : j >= 5 && j <= 7 && i === 0 ? [REM, KILAT] : null) }), p = [...B.p];
  kolong(p, -1.9, 1.9, 0.5); for (const s of [-1, 1]) { for (const z of [1.36, -1.32]) roda(p, s * 0.735, z, 0.31, 0.19); p.push([KILAT, G.ball(0.05, 12), LAMPU, s * 0.46, 0.46, 2.12, 0, 0, 0, 1, 1, 0.4], [PLAS, pipa([[s * 0.6, 1.655, 0.15], [s * 0.605, 1.71, 0], [s * 0.605, 1.71, -1.4], [s * 0.59, 1.63, -1.62]], 0.014, 14, 6), HITAM]); }
  for (const y of [0.6, 0.645]) p.push([KILAT, G.box(0.68, 0.016, 0.02, 0.006), KROM, 0, y, 2.162]); p.push([KILAT, G.cyl(0.055, 0.055, 0.014, 18), KROM, 0, 0.7, 2.165, PI / 2], [KILAT, G.box(0.7, 0.03, 0.02, 0.008), KROM, 0, 0.93, -2.14]);
  plat(p, 0.45, 2.172, 1); plat(p, 0.72, -2.15, -1); spion(p, B, 0.84, cat); gagang(p, B, [0.08, -0.8], cat); wiper(p, B, 1.13, 0.48, 0.58); return gabung(p);
}

/* ---------- sedan tiga ruang ---------- */
export function sedanGeo(cat) {
  const B = badan({ cat, ambang: 0.19, atap: 0.56, roda: [[1.32, 0.295, 0.345], [-1.25, 0.295, 0.345]],
    atas: [[-2.13, 0.88], [-2.05, 0.95], [-1.45, 0.99], [-0.86, 1.33], [-0.5, 1.37], [0, 1.365], [0.22, 1.32], [0.92, 0.95], [1.6, 0.865], [2.0, 0.78], [2.13, 0.71]],
    sabuk: [[-2.13, 0.84], [-1.6, 0.89], [0.5, 0.87], [1.4, 0.81], [2.13, 0.68]], lebar: [[-2.13, 0.76], [-2.06, 0.8], [-1.6, 0.835], [1.2, 0.835], [1.85, 0.8], [2.04, 0.75], [2.13, 0.68]],
    kaca: { depan: [0.25, 0.9], belakang: [-1.42, -0.88], samping: [[-1.2, -0.92], [-0.87, -0.1], [-0.02, 0.76]] }, pintu: [-0.06, 0.78, -0.895], batas: [1.86, -1.93], tiang: [cat, CAT], cembung: 0.04,
    warna: (j, z) => (j === 5 && z > 1.96 ? [SEIN, KILAT] : j === 5 && z < -1.93 ? [REM, KILAT] : j === 3 ? null : null),
    muka: (j, i) => (j <= 1 ? [PLASTIK, PLAS] : j === 5 && i === 0 ? [LAMPU, KILAT] : j === 5 ? [HITAM, KUSAM] : j === 3 && i > 0 ? [HITAM, KUSAM] : null),
    buritan: (j, i) => (j <= 1 ? [PLASTIK, PLAS] : j === 5 && i === 0 ? [REM, KILAT] : j === 5 && i === 1 ? ['#7d1015', KILAT] : null) }), p = [...B.p];
  kolong(p, -1.9, 1.9, 0.5); for (const s of [-1, 1]) { for (const z of [1.32, -1.25]) roda(p, s * 0.735, z, 0.295, 0.185); p.push([PLAS, G.box(0.016, 0.04, 1.62, 0.006), HITAM, s * 0.843, 0.5, -0.02]); }
  for (const y of [0.545, 0.575, 0.605]) p.push([KILAT, G.box(0.84, 0.009, 0.014, 0.004), KROM, 0, y, 2.172]);
  for (const [z, sg] of [[2.13, 1], [-2.13, -1]]) p.push([PLAS, loft([[-0.8, 0.43, 0.05, 0.05], [-0.7, 0.43, 0.085, 0.062], [0, 0.43, 0.09, 0.062], [0.7, 0.43, 0.085, 0.062], [0.8, 0.43, 0.05, 0.05]].map((q) => [...q, 4])), HITAM, 0, 0, z - sg * 0.02, 0, PI / 2]);
  p.push([KILAT, G.box(0.05, 0.05, 0.012, 0.01), KROM, 0, 0.665, 2.175], [KILAT, G.cyl(0.022, 0.022, 0.14, 10), '#8b8f95', 0.45, 0.24, -2.14, PI / 2]);
  plat(p, 0.43, 2.222, 1); plat(p, 0.62, -2.175, -1); spion(p, B, 0.68, HITAM, 0.92); gagang(p, B, [0.1, -0.74], HITAM); wiper(p, B, 0.9, 0.3, 0.52); return gabung(p);
}

/* ---------- jip kotak ---------- */
export function jipGeo(cat) {
  const B = badan({ cat, ambang: 0.34, atap: 0.68, bibir: 0, roda: [[1.12, 0.36, 0.43], [-1.12, 0.36, 0.43]],
    atas: [[-1.72, 1.72], [-1.68, 1.77], [-1, 1.8], [0.2, 1.8], [0.38, 1.75], [0.68, 1.16], [1.5, 1.12], [1.66, 1.08], [1.72, 1.02]], sabuk: [[-1.72, 1.09], [0.6, 1.09], [1.6, 1.04], [1.72, 0.98]], lebar: [[-1.72, 0.735], [-1.66, 0.77], [0.6, 0.77], [0.9, 0.72], [1.62, 0.7], [1.72, 0.66]],
    kaca: { depan: [0.4, 0.66], samping: [[-1.56, -0.62], [-0.44, 0.5]] }, pintu: [-0.53, 0.62], tiang: [cat, CAT], warnaAtap: ['#f0eee6', CAT], cembung: 0.012,
    muka: (j, i) => (j >= 4 && j <= 5 ? [i ? HITAM : cat, i ? KUSAM : CAT] : null), buritan: (j, i) => (j === 8 && i < 3 ? [KACA, KILAT] : j === 8 ? [KACA, KILAT] : null) }), p = [...B.p];
  kolong(p, -1.6, 1.6, 0.42, 0.34);
  for (const s of [-1, 1]) {
    for (const z of [1.12, -1.12]) { roda(p, s * 0.7, z, 0.36, 0.23, 'tebal', '#d5d8db'); const n = 13, T = Array.from({ length: n }, (_, i) => { const a = PI * i / (n - 1); return [s * 0.79, 0.36 + sin(a) * 0.45, z + cos(a) * 0.45]; }); p.push([PLAS, pipa([[s * 0.77, 0.3, z + 0.47], ...T, [s * 0.77, 0.3, z - 0.47]], 0.05, 26, 8), HITAM]); }
    mata(p, s * 0.52, 0.84, 1.73, 0.095); p.push([KILAT, G.cyl(0.035, 0.035, 0.03, 12), SEIN, s * 0.52, 0.66, 1.735, PI / 2], [PLAS, G.box(0.13, 0.05, 0.9, 0.02), HITAM, s * 0.78, 0.31, 0], [KILAT, G.box(0.1, 0.17, 0.03, 0.012), REM, s * 0.6, 0.6, -1.755], [KILAT, G.box(0.1, 0.05, 0.034, 0.01), SEIN, s * 0.6, 0.71, -1.755], [PLAS, pipa([[s * 0.6, 1.79, 0.1], [s * 0.6, 1.86, 0], [s * 0.6, 1.86, -1.4], [s * 0.6, 1.78, -1.5]], 0.014, 14, 6), HITAM]);
  }
  for (let i = -3; i <= 3; i++) p.push([CAT, G.box(0.045, 0.24, 0.03, 0.012), cat, i * 0.105, 0.84, 1.74]);
  for (const z of [-1.2, -0.7, -0.2]) p.push([PLAS, G.caps(0.011, 1.18), HITAM, 0, 1.86, z, 0, 0, PI / 2]);
  p.push([PLAS, G.box(1.46, 0.13, 0.14, 0.04), HITAM, 0, 0.47, 1.79], [PLAS, G.box(1.4, 0.12, 0.12, 0.04), HITAM, 0, 0.45, -1.77], [PLAS, pipa([[-0.42, 0.5, 1.85], [-0.42, 0.72, 1.88], [0.42, 0.72, 1.88], [0.42, 0.5, 1.85]], 0.022, 18, 8), HITAM]);
  { const q = []; roda(q, 0.001, 0, 0.345, 0.21, 'tebal', '#d5d8db'); for (const [k, g, c, x, y, z, rx, ry, rz] of q) { const m = merge([[g, c, x, y, z, rx, ry, rz]]); m.rotateY(PI / 2); m.translate(0.08, 0.4, -1.86); p.push([k, m, '#ffffff']); } }
  plat(p, 0.47, 1.872, 1); plat(p, 0.47, -1.84, -1); spion(p, B, 0.56, HITAM); gagang(p, B, [-0.38], HITAM, 0.14); wiper(p, B, 0.66, 0.4, 0.56); return gabung(p);
}

/* ---------- mobil balap: coupe rendah ---------- */
export function balapGeo(cat) {
  const B = badan({ cat, ambang: 0.13, atap: 0.52, bibir: 0.03, roda: [[1.3, 0.33, 0.37], [-1.28, 0.33, 0.37]], cembung: 0.1,
    atas: [[-2.12, 0.84], [-2.02, 0.92], [-1.7, 0.93], [-0.75, 1.21], [-0.35, 1.255], [-0.02, 1.225], [0.95, 0.83], [1.5, 0.75], [1.95, 0.6], [2.12, 0.5]],
    sabuk: [[-2.12, 0.8], [-1.6, 0.87], [-1.1, 0.885], [-0.4, 0.83], [0.7, 0.8], [1.3, 0.79], [1.8, 0.64], [2.12, 0.47]], lebar: [[-2.12, 0.74], [-2, 0.84], [-1.4, 0.905], [-0.7, 0.875], [0.4, 0.86], [1.3, 0.89], [1.75, 0.83], [1.98, 0.7], [2.12, 0.5]],
    kaca: { depan: [0.0, 0.92], belakang: [-1.62, -0.78], samping: [[-1.05, -0.62], [-0.56, 0.62]] }, pintu: [-0.6, 0.72], batas: [1.62, 1.9, -1.86],
    warna: (j, z, y, w, tg) => (j === 5 && z > 1.62 && z < 1.96 ? [LAMPU, KILAT] : j === 5 && z < -1.86 ? [REM, KILAT] : j === 12 && w[1] === CAT ? ['#f4f3ee', CAT] : null),
    muka: (j, i) => (j <= 3 ? [HITAM, KUSAM] : j >= 7 && i === 2 ? ['#f4f3ee', CAT] : null), buritan: (j, i) => (j <= 2 ? [HITAM, KUSAM] : j === 5 ? [i < 2 ? REM : HITAM, i < 2 ? KILAT : PLAS] : null) }), p = [...B.p];
  kolong(p, -1.9, 1.7, 0.5, 0.12);
  for (const s of [-1, 1]) {
    roda(p, s * 0.79, 1.3, 0.33, 0.23, 'palang', '#33363b'); roda(p, s * 0.78, -1.28, 0.33, 0.27, 'palang', '#33363b');
    p.push([PLAS, G.box(0.05, 0.035, 1.75, 0.012), HITAM, s * 0.9, 0.13, 0], [KILAT, G.cyl(0.05, 0.05, 0.14, 14), KROM, s * 0.42, 0.24, -2.15, PI / 2], [KUSAM, G.cyl(0.038, 0.038, 0.146, 14), '#0c0d0f', s * 0.42, 0.24, -2.152, PI / 2]);
    p.push([PLAS, loft([[-0.09, 1.0, 0.012, 0.13], [0, 1.0, 0.016, 0.13], [0.09, 1.0, 0.012, 0.13]].map((q) => [...q, 6])), HITAM, s * 0.52, 0, -1.86], [PLAS, G.box(0.02, 0.16, 0.36, 0.008), cat, s * 0.79, 1.15, -1.92]);
  }
  p.push([CAT, loft([[-2.1, 1.155, 0.78, 0.008], [-2.0, 1.14, 0.78, 0.018], [-1.86, 1.135, 0.78, 0.02], [-1.76, 1.14, 0.78, 0.008]].map((q) => [...q, 12])), cat], [PLAS, G.box(1.5, 0.025, 0.3, 0.01), HITAM, 0, 0.125, 2.06]);
  plat(p, 0.6, -2.165, -1); spion(p, B, 0.56, cat, 0.9); wiper(p, B, 0.92, 0.2, 0.5); return gabung(p);
}

/* ---------- mobil kabin depan: angkot, pikap ---------- */
const mukaCarry = (cat) => (j, i) => (j <= 1 ? [PLASTIK, PLAS] : j === 5 && i === 0 ? [LAMPU, KILAT] : j === 5 ? [HITAM, PLAS] : null);
export function angkotGeo(cat) {
  const B = badan({ cat, ambang: 0.26, atap: 0.66, roda: [[1.2, 0.285, 0.34], [-1.12, 0.285, 0.34]], cembung: 0.05,
    atas: [[-1.95, 1.74], [-1.9, 1.82], [-1.2, 1.87], [0.4, 1.87], [0.86, 1.8], [1.5, 1.14], [1.82, 1.02], [1.95, 0.9]], sabuk: [[-1.95, 1.07], [0.9, 1.07], [1.5, 1.0], [1.95, 0.85]], lebar: [[-1.95, 0.74], [-1.88, 0.79], [1.3, 0.79], [1.75, 0.755], [1.95, 0.66]],
    kaca: { depan: [0.9, 1.47], samping: [[-1.8, -1.12], [-1.05, -0.42], [-0.35, 0.28], [0.36, 1.18]] }, pintu: [0.32, 1.2, -0.4], batas: [1.8, -1.86], tiang: [cat, CAT],
    warna: (j, z) => (j === 5 && z > 1.8 ? [SEIN, KILAT] : (j === 5 || j === 6) && z < -1.86 ? [REM, KILAT] : j === 3 ? ['#f3efe2', CAT] : null),
    muka: (j, i) => mukaCarry(cat)(j, i) || (j === 3 ? ['#f3efe2', CAT] : null), buritan: (j, i) => (j <= 1 ? [PLASTIK, PLAS] : j === 8 ? [KACA, KILAT] : (j === 5 || j === 6) && i === 0 ? [REM, KILAT] : j === 3 ? ['#f3efe2', CAT] : null) }), p = [...B.p];
  kolong(p, -1.8, 1.75, 0.46, 0.24); for (const s of [-1, 1]) { for (const z of [1.2, -1.12]) roda(p, s * 0.69, z, 0.285, 0.175, 'baja', '#c9ccd0'); }
  p.push([PLAS, G.box(1.44, 0.13, 0.1, 0.04), HITAM, 0, 0.36, 1.98], [PLAS, G.box(1.46, 0.13, 0.1, 0.04), HITAM, 0, 0.36, -1.97], [PLAS, G.box(0.012, 0.03, 1.3, 0.005), HITAM, 0.797, 0.86, -0.72], [KILAT, G.cyl(0.05, 0.05, 0.014, 18), KROM, 0, 0.76, 2.0, PI / 2]);
  p.push([PLAS, G.box(0.86, 0.17, 0.07, 0.02), '#f6d03a', 0, 1.95, 0.78, -0.12], [PLAS, G.box(0.8, 0.12, 0.074, 0.01), '#1b3f8f', 0, 1.95, 0.782, -0.12], [KUSAM, G.box(0.5, 0.035, 0.08, 0.004), '#f7f7f3', 0, 1.952, 0.783, -0.12]);
  plat(p, 0.37, 2.036, 1); plat(p, 0.62, -2.0, -1); spion(p, B, 1.12, HITAM, 1.05); gagang(p, B, [0.46], HITAM); wiper(p, B, 1.47, 0.95, 0.56); return gabung(p);
}
export function pikapGeo(cat) {
  const B = badan({ cat, ambang: 0.28, atap: 0.62, roda: [[1.3, 0.295, 0.35]], cembung: 0.05,
    atas: [[0.36, 1.72], [0.42, 1.78], [0.6, 1.81], [0.95, 1.8], [1.1, 1.75], [1.72, 1.14], [1.96, 1.02], [2.08, 0.9]], sabuk: [[0.36, 1.07], [1.2, 1.07], [1.7, 1.0], [2.08, 0.85]], lebar: [[0.36, 0.77], [1.4, 0.79], [1.88, 0.755], [2.08, 0.66]],
    kaca: { depan: [1.12, 1.69], samping: [[0.5, 1.4]] }, pintu: [0.45, 1.42], batas: [1.93], tiang: [cat, CAT], warna: (j, z) => (j === 5 && z > 1.93 ? [SEIN, KILAT] : null), muka: mukaCarry(cat), buritan: (j, i) => (j === 8 ? [KACA, KILAT] : null) }), p = [...B.p];
  kolong(p, 0.45, 1.9, 0.46, 0.26); p.push([KUSAM, G.box(0.7, 0.16, 2.6, 0.03), '#141517', 0, 0.5, -0.8], [KUSAM, G.cyl(0.05, 0.05, 1.2, 10), '#141517', 0, 0.295, -1.2, 0, 0, PI / 2], [KUSAM, G.ball(0.12, 12), '#141517', 0, 0.295, -1.2]);
  for (const s of [-1, 1]) {
    for (const z of [1.3, -1.2]) roda(p, s * 0.7, z, 0.295, 0.18, 'baja', '#c9ccd0');
    p.push([CAT, G.box(0.035, 0.38, 2.36, 0.012), cat, s * 0.795, 0.95, -0.88], [CAT, G.box(0.06, 0.04, 2.38, 0.015), cat, s * 0.795, 1.145, -0.88], [PLAS, G.box(0.02, 0.24, 0.62, 0.008), HITAM, s * 0.74, 0.63, -1.2], [KILAT, G.box(0.13, 0.11, 0.03, 0.01), REM, s * 0.68, 0.64, -2.05], [KILAT, G.box(0.05, 0.11, 0.032, 0.01), SEIN, s * 0.585, 0.64, -2.05]);
    for (let i = 0; i < 6; i++) p.push([CAT, G.box(0.05, 0.36, 0.035, 0.01), cat, s * 0.8, 0.94, 0.2 - i * 0.43]);
  }
  p.push([CAT, G.box(1.6, 0.05, 2.36, 0.012), '#3a3c40', 0, 0.77, -0.88], [CAT, G.box(1.58, 0.38, 0.035, 0.012), cat, 0, 0.95, -2.05], [CAT, G.box(1.58, 0.38, 0.035, 0.012), cat, 0, 0.95, 0.29], [CAT, G.box(1.6, 0.04, 0.06, 0.015), cat, 0, 1.145, -2.05]);
  p.push([PLAS, pipa([[-0.7, 1.15, 0.28], [-0.7, 1.78, 0.28], [-0.6, 1.86, 0.28], [0.6, 1.86, 0.28], [0.7, 1.78, 0.28], [0.7, 1.15, 0.28]], 0.022, 26, 8), HITAM], [PLAS, G.caps(0.016, 1.34), HITAM, 0, 1.48, 0.28, 0, 0, PI / 2]);
  for (const [x, z, h, c, w] of [[-0.38, -0.3, 0.42, '#b98a55', 0.62], [0.36, -0.36, 0.5, '#a87a48', 0.66], [-0.05, -1.15, 0.36, '#c29a66', 0.8]]) { p.push([KUSAM, G.box(w, h, 0.58, 0.012), c, x, 0.8 + h / 2, z], [KUSAM, G.flat(w + 0.004, 0.012, 0.09), '#d9c49a', x, 0.802 + h, z], [KUSAM, G.flat(0.09, h * 0.4, 0.584), '#d9c49a', x, 0.8 + h * 0.8, z]); }
  p.push([PLAS, G.box(1.44, 0.13, 0.1, 0.04), HITAM, 0, 0.37, 2.11], [KILAT, G.cyl(0.05, 0.05, 0.014, 18), KROM, 0, 0.76, 2.13, PI / 2]); plat(p, 0.38, 2.166, 1); plat(p, 0.6, -2.06, -1); spion(p, B, 1.36, HITAM, 1.05); gagang(p, B, [0.62], HITAM); wiper(p, B, 1.69, 1.17, 0.54); return gabung(p);
}

/* ---------- truk engkel bak kayu ---------- */
export function trukGeo(cat) {
  const B = badan({ cat, ambang: 0.46, atap: 0.76, roda: [[1.86, 0.38, 0.45]], cembung: 0.04,
    atas: [[1.02, 2.02], [1.08, 2.1], [1.3, 2.14], [1.9, 2.13], [2.05, 2.08], [2.42, 1.32], [2.56, 1.18], [2.6, 1.08]], sabuk: [[1.02, 1.27], [2.2, 1.27], [2.6, 1.03]], lebar: [[1.02, 0.86], [2.2, 0.88], [2.5, 0.85], [2.6, 0.78]],
    kaca: { depan: [2.07, 2.4], samping: [[1.2, 2.14]] }, pintu: [1.12, 2.22], batas: [2.5], tiang: [cat, CAT], warna: (j, z) => (j === 5 && z > 2.5 ? [SEIN, KILAT] : null), muka: (j, i) => (j <= 1 ? [HITAM, PLAS] : j === 5 && i === 0 ? [LAMPU, KILAT] : j === 5 || (j === 4 && i > 0) ? [HITAM, PLAS] : null), buritan: (j, i) => (j === 8 ? [KACA, KILAT] : null) }), p = [...B.p], kayu = ['#b98444', '#a97538', '#c39150'], bes = '#1d1f23';
  kolong(p, 1.1, 2.4, 0.5, 0.42); for (const s of [-1, 1]) p.push([KUSAM, G.box(0.09, 0.18, 4.0, 0.02), bes, s * 0.36, 0.68, -0.6]); p.push([KUSAM, G.cyl(0.06, 0.06, 1.3, 10), bes, 0, 0.38, -1.5, 0, 0, PI / 2], [KUSAM, G.ball(0.17, 12), bes, 0, 0.38, -1.5]);
  for (const s of [-1, 1]) {
    roda(p, s * 0.78, 1.86, 0.38, 0.21, 'baja', '#c9a23a'); roda(p, s * 0.79, -1.5, 0.38, 0.21, 'baja', '#c9a23a'); roda(p, s * 0.56, -1.5, 0.38, 0.2, 'baja', '#c9a23a');
    for (let j = 0; j < 4; j++) p.push([KUSAM, G.box(0.035, 0.155, 3.34, 0.008), kayu[(j + (s > 0 ? 1 : 0)) % 3], s * 0.915, 1.0 + j * 0.18, -0.78]);
    for (let i = 0; i < 6; i++) p.push([PLAS, G.box(0.03, 0.74, 0.06, 0.008), cat, s * 0.94, 1.25, 0.82 - i * 0.64]); p.push([KILAT, G.box(0.16, 0.1, 0.03, 0.01), REM, s * 0.7, 0.72, -2.46], [PLAS, G.box(0.36, 0.4, 0.02, 0.008), HITAM, s * 0.7, 0.52, -2.06]);
  }
  for (const [z, w] of [[0.9, 1.8], [-2.46, 1.8]]) for (let j = 0; j < 4; j++) p.push([KUSAM, G.box(w, 0.155, 0.035, 0.008), kayu[(j + 2) % 3], 0, 1.0 + j * 0.18, z]);
  p.push([KUSAM, G.box(1.82, 0.08, 3.4, 0.015), '#7d5a30', 0, 0.86, -0.78], [PLAS, G.box(1.7, 0.18, 0.12, 0.04), HITAM, 0, 0.53, 2.63], [KUSAM, G.box(0.5, 0.36, 0.7, 0.05), bes, 0.6, 0.62, 0.2]);
  for (const [x, z, a] of [[-0.45, 0.35, 0.1], [0.4, 0.3, -0.2], [-0.4, -0.55, 0.3], [0.42, -0.6, 0], [0, -1.4, 0.2], [0, 0.3, 0.1]]) p.push([KUSAM, loft([[-0.42, 0, 0.16, 0.07], [-0.32, 0, 0.27, 0.13], [0, 0, 0.3, 0.16], [0.32, 0, 0.27, 0.13], [0.42, 0, 0.16, 0.07]].map((q) => [...q, 3])), '#ddd6c2', x, x ? 1.06 : 1.36, z, 0, a]);
  plat(p, 0.53, 2.698, 1); plat(p, 0.72, -2.49, -1); spion(p, B, 2.1, HITAM, 1.25); gagang(p, B, [1.3], HITAM, 0.16); wiper(p, B, 2.4, 2.1, 0.66); p.push([KILAT, G.cyl(0.055, 0.055, 0.014, 18), KROM, 0, 0.98, 2.645, PI / 2]); return gabung(p);
}
