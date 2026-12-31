/* =========================================================
   Dolan Kediri - Kali Brantas dan kolam: permukaan air berada di bawah tanah, tepinya talud batu miring,
   dan setiap jalan yang menyeberang berdiri di atas lantai jembatan yang tebal dengan tiang penyangga.
   Tanah tetap satu bidang datar: bagian di atas air dilubangi memakai stencil (lihat S.lubang).
   ========================================================= */
import * as THREE from 'three';
import { bukit } from './bukit.js?v=1.13.0';
const { hypot, min, max, ceil, abs, floor } = Math;
export const MUKA = -4; // tinggi permukaan Kali Brantas
const LANTAI = 0.75, LANDAI = 3; // tebal lantai jembatan, lebar talud

export function createSungai({ scene, lam, canvasTex, offsetLine, shapeGeo, airMat }) {
  const S = { pilar: [] }; let grup = null, daftar = [];
  // bahan tanah dan rumput tidak digambar di atas air
  S.lubang = (m) => { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.NotEqualStencilFunc; m.stencilZPass = THREE.KeepStencilOp; return m; };
  const topeng = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }); topeng.userData.tb = true;
  const batu = canvasTex(256, 256, (g) => { g.fillStyle = '#8d8578'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { const x = i * 37 + (j % 2) * 18 + Math.random() * 6 - 8, y = j * 32 + 2 + Math.random() * 4, c = 150 + Math.random() * 46 | 0; g.fillStyle = `rgb(${c + 4},${c - 2},${c - 14})`; g.beginPath(); g.roundRect(x, y, 31 + Math.random() * 4, 26, 9); g.fill(); } }); batu.wrapS = batu.wrapT = THREE.RepeatWrapping; batu.anisotropy = 4;
  const mTalud = lam({ map: batu, vertexColors: true, side: THREE.DoubleSide }), mLantai = lam({ color: '#cfc8b9', side: THREE.DoubleSide }), mPilar = lam({ color: '#b9b2a4' });
  const luas = (p) => { let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; return a / 2; };
  const dlm = (p, x, z) => { let k = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) k = !k; return k; };
  S.di = (x, z) => daftar.some((q) => x > q.a && x < q.b && z > q.c && z < q.e && dlm(q.w.o, x, z) && !q.w.h.some((h) => dlm(h, x, z)));
  S.pilarDi = (x, z, r) => S.pilar.some(([a, b, ux, uz, hw]) => { const dx = x - a, dz = z - b; return abs(dx * ux + dz * uz) < 0.6 + r && abs(-dx * uz + dz * ux) < hw + r; });

  function talud(B, p, y) { // satu garis tepi, dari y = 0 di tepi sampai di bawah muka air
    const n = p.length / 2, mir = min(LANDAI, -y * 0.75), D = []; let s = 0;
    const arah = (i) => { const x0 = p[((i - 1 + n) % n) * 2], z0 = p[((i - 1 + n) % n) * 2 + 1], x = p[i * 2], z = p[i * 2 + 1], x1 = p[((i + 1) % n) * 2], z1 = p[((i + 1) % n) * 2 + 1]; let a = hypot(x - x0, z - z0) || 1, b = hypot(x1 - x, z1 - z) || 1, nx = -(z - z0) / a - (z1 - z) / b, nz = (x - x0) / a + (x1 - x) / b, l = hypot(nx, nz) || 1; return [nx / l, nz / l]; };
    const sg = (() => { let k = 0; for (let i = 0; i < n; i++) { const [a, b] = arah(i); k += S.di(p[i * 2] + a * 0.4, p[i * 2 + 1] + b * 0.4) ? 1 : -1; } return k >= 0 ? 1 : -1; })();
    // sisi yang menempel ke poligon sungai lain bukan tepi. Di ujungnya kaki talud mengikuti garis sambungan, supaya bertemu dengan talud poligon sebelah
    const sisi = (i) => { const j = (i + 1) % n, dx = p[j * 2] - p[i * 2], dz = p[j * 2 + 1] - p[i * 2 + 1], L = hypot(dx, dz) || 1; return { x: dx / L, z: dz / L, luar: S.di((p[i * 2] + p[j * 2]) / 2 + dz / L * sg * 0.7, (p[i * 2 + 1] + p[j * 2 + 1]) / 2 - dx / L * sg * 0.7) }; }, tepi = Array.from({ length: n }, (_, i) => sisi(i));
    for (let i = 0; i < n; i++) { const q = tepi[(i - 1 + n) % n], r = tepi[i], temu = q.luar !== r.luar, [a, b] = !temu ? arah(i) : r.luar ? [r.x * sg, r.z * sg] : [-q.x * sg, -q.z * sg]; let m = mir; for (const t of [1, 0.6, 0.3, 0.12]) { m = mir * t; if (temu || S.di(p[i * 2] + a * sg * m * 1.8, p[i * 2 + 1] + b * sg * m * 1.8)) break; } D.push([p[i * 2] + a * sg * m, p[i * 2 + 1] + b * sg * m]); }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1], L = hypot(bx - ax, bz - az); if (L < 0.01) continue;
      const s1 = s + L, k = B.pos.length / 3, y1 = y - 0.7;
      if (!tepi[i].luar) { const { x: ux, z: uz } = tepi[i], e = tepi[(i - 1 + n) % n].luar ? 0.15 : 0, f = tepi[j].luar ? 0.15 : 0; // di sambungan kedua talud saling menumpuk sedikit, titik petanya tidak persis sama
        B.pos.push(ax - ux * e, 0.01, az - uz * e, bx + ux * f, 0.01, bz + uz * f, D[i][0] - ux * e, y1, D[i][1] - uz * e, D[j][0] + ux * f, y1, D[j][1] + uz * f); B.uv.push(s / 3, 0, s1 / 3, 0, s / 3, 1.7, s1 / 3, 1.7); for (const c of [1, 1, 0.55, 0.55]) B.col.push(c, c, c); if (sg > 0) B.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); else B.idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      s = s1;
    }
  }
  function lantai(B, p, w, tiang) { // lantai jembatan di bawah satu ruas jalan
    const hw = w / 2, A = offsetLine(p, -hw), C = offsetLine(p, hw); let jalan = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); if (L < 0.05) continue; const n = max(1, ceil(L / 3)), at = (P, t) => [P[i] + (P[i + 2] - P[i]) * t, P[i + 1] + (P[i + 3] - P[i + 1]) * t], basah = [];
      for (let q = 0; q <= n; q++) basah.push([A, p, C].some((P) => S.di(...at(P, q / n))));
      for (let q = 0; q < n; q++) {
        if (!basah[q] && !basah[q + 1]) continue; const a0 = at(A, q / n), a1 = at(A, (q + 1) / n), c0 = at(C, q / n), c1 = at(C, (q + 1) / n), k = B.pos.length / 3, t = 0.022, b = -LANTAI;
        for (const [[x, z], y] of [[a0, t], [a1, t], [c0, t], [c1, t], [a0, t], [a1, t], [a0, b], [a1, b], [c0, t], [c1, t], [c0, b], [c1, b], [a0, b], [a1, b], [c0, b], [c1, b]]) B.pos.push(x, y, z);
        for (const [m, f] of [[0, 1], [4, 0], [8, 1], [12, 0]]) f ? B.idx.push(k + m, k + m + 2, k + m + 1, k + m + 1, k + m + 2, k + m + 3) : B.idx.push(k + m, k + m + 1, k + m + 2, k + m + 1, k + m + 3, k + m + 2);
      }
      if (tiang) { const ux = (p[i + 2] - p[i]) / L, uz = (p[i + 3] - p[i + 1]) / L; for (let s = (24 - jalan % 24) % 24; s < L; s += 24) { const x = p[i] + ux * s, z = p[i + 1] + uz * s; if ([[0, 0], [5, 0], [-5, 0]].every(([f]) => S.di(x + ux * f, z + uz * f))) S.pilar.push([x, z, ux, uz, max(0.5, hw - 0.8)]); } jalan += L; }
    }
  }
  const jadi = (B, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); if (B.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2)); if (B.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3)); g.setIndex(B.idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; };
  const buf = () => ({ pos: [], uv: [], col: [], idx: [] });
  // ruas = [garis, lebar, bertiang]; dipanggil lagi saat peta seluruh kota sudah dimuat
  S.bangun = (air, ruas) => {
    if (grup) { grup.removeFromParent(); grup.children.forEach((m) => m.geometry.dispose()); }
    grup = new THREE.Group(); S.pilar = []; daftar = air.map((w) => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i < w.o.length; i += 2) { a = min(a, w.o[i]); b = max(b, w.o[i]); c = min(c, w.o[i + 1]); e = max(e, w.o[i + 1]); } return { w, a, b, c, e }; });
    const T = buf(), D = buf(); S.topeng = [];
    for (const w of air) {
      const y = abs(luas(w.o)) > 20000 ? MUKA : -0.9, g = shapeGeo(w.o, w.h, 0.08);
      const y0 = w.o[0] < -3300 ? bukit(w.o[0], w.o[1]) : 0, n0 = T.pos.length; // kolam di lereng barat
      const m = new THREE.Mesh(g, airMat); m.position.y = y0 + y; m.receiveShadow = true; grup.add(m);
      const t = new THREE.Mesh(g, topeng); t.position.y = y0; if (y0) S.topeng.push([t, w.o[0], w.o[1]]); t.renderOrder = -1000; t.userData.noShadow = true; t.castShadow = false; grup.add(t);
      for (const p of [w.o, ...w.h]) talud(T, p, y);
      if (y0) for (let i = n0 + 1; i < T.pos.length; i += 3) T.pos[i] += y0;
    }
    const dekat = (p) => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i < p.length; i += 2) { a = min(a, p[i]); b = max(b, p[i]); c = min(c, p[i + 1]); e = max(e, p[i + 1]); } return daftar.some((q) => a < q.b + 9 && b > q.a - 9 && c < q.e + 9 && e > q.c - 9); };
    for (const [p, w, tiang] of ruas) if (dekat(p)) lantai(D, p, w, tiang);
    grup.add(jadi(T, mTalud), jadi(D, mLantai));
    if (S.pilar.length) { const I = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mPilar, S.pilar.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); S.pilar.forEach(([x, z, ux, uz, hw], i) => I.setMatrixAt(i, M.compose(new THREE.Vector3(x, -3.4, z), q.setFromAxisAngle(Y, Math.atan2(ux, uz)), new THREE.Vector3(hw * 2, 5.3, 1.2)))); I.computeBoundingSphere(); grup.add(I); }
    scene.add(grup);
  };
  return S;
}
