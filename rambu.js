/* =========================================================
   Dolan Kediri - rambu: lampu lalu lintas yang bergiliran dan palang pintu kereta.
   Keduanya menghasilkan `garis`: garis henti { x, z, dx, dz, hw, buka }. Lalu lintas (lalin.js) tidak boleh mengambil jalan
   melewati garis yang tertutup, dan `zona` (rel di perlintasan) tidak pernah menjadi tempat berhenti.
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat } from './bentuk.js?v=1.13.0';
const { PI, abs, hypot, max, min, sqrt, sin, cos, atan2, floor } = Math;

const SIMPANG = [[[-705, -610]], [[-480, -614]], [[-1116, -744], [-1104, -747]]]; // simpul simpang berlampu: dua ujung Jembatan Brawijaya, simpang SMAN 1
const HIJAU = [18, 11], KUNING = 3, KOSONG = 1.5; // detik: jalan besar, jalan kecil
const SEBELUM = 16, TURUN = 2.5; // palang mulai berbunyi sekian detik sebelum kereta tiba, lalu turun
const REM_K = 1.1, V_K = 17; // percepatan dan laju kereta di dekat pemain (main.js)

export function createRambu(d) {
  const { scene, EDGES, ADJ, vx, vz, owStart, rel, tanah, addSolid, PAV, player } = d;
  const R = { garis: [], palang: [], simpang: [] }; let grup = null, tanda = '', jam = Date.now() / 1000 % 3600;
  const mat = propMat(), P_ABU = '#3a414c', HITAM = '#17191d', MERAH = '#d3202a', PUTIH = '#f4f2ea', cat = (c) => new THREE.Color(c);
  const tiang = (x, z) => addSolid(x - 0.14, x + 0.14, z - 0.14, z + 0.14);
  // rangka setempat satu pendekatan: +z menghadap pengemudi yang datang, +x ke tengah jalan (kendaraan berjalan di kiri)
  const bingkai = (g, x, z, dx, dz) => { g.position.set(x, tanah(x, z), z); g.rotation.y = atan2(-dx, -dz); };

  /* ---------- lampu kecil yang menyala: satu InstancedMesh ---------- */
  let lensa = null, daftar = [];
  const titikLampu = (g, x, y, z, nyala, mati) => { g.updateMatrixWorld(true); daftar.push({ m: new THREE.Matrix4().multiplyMatrices(g.matrixWorld, new THREE.Matrix4().makeTranslation(x, y, z)), nyala: cat(nyala), mati: cat(mati), on: null }); return daftar.length - 1; };
  const lampu = (i, on) => { const l = daftar[i]; if (l.on === on) return; l.on = on; lensa.setColorAt(i, on ? l.nyala : l.mati); lensa.instanceColor.needsUpdate = true; };

  /* ---------- simpang berlampu ---------- */
  const simpul = (x, z) => { let b = -1, D = 6; for (const e of EDGES) if (e.c <= 5) for (const n of [e.a, e.b]) { const q = hypot(vx(n) - x, vz(n) - z); if (q < D) { D = q; b = n; } } return b; };
  function mundur(n, e, jauh) { // berjalan mundur dari simpul n menyusuri arus yang masuk
    let u = n, k = e; const kelas = max(5, e.c);
    for (let i = 0; i < 12; i++) {
      const v = k.a === u ? k.b : k.a, dx = (vx(u) - vx(v)) / k.L, dz = (vz(u) - vz(v)) / k.L; if (k.L >= jauh) return { x: vx(u) - dx * jauh, z: vz(u) - dz * jauh, dx, dz, e: k };
      jauh -= k.L; const o = ADJ[v].filter((q) => q !== k && q.c <= kelas && (!q.one || owStart(q) !== v)); if (!o.length) return { x: vx(v), z: vz(v), dx, dz, e: k };
      const lurus = (q) => { const w = q.a === v ? q.b : q.a; return ((vx(v) - vx(w)) * dx + (vz(v) - vz(w)) * dz) / q.L; }; u = v; k = o.sort((p, q) => lurus(q) - lurus(p))[0];
    }
    return null;
  }
  function bangunSimpang(titik) {
    const N = titik.map(([x, z]) => simpul(x, z)); if (N.some((n) => n < 0)) return;
    const S = { x: vx(N[0]), z: vz(N[0]), fase: [], masuk: [] };
    for (const n of N) for (const e of ADJ[n]) {
      const m = e.a === n ? e.b : e.a; if (e.c > 5 || N.includes(m) || e.one && owStart(e) === n) continue;
      const r = max(...ADJ[n].filter((q) => q.c <= 5).map((q) => q.w / 2)) + 3.4, q = mundur(n, e, r); if (!q) continue;
      let f = S.fase.find((o) => abs(o.dx * q.dx + o.dz * q.dz) > 0.7); if (!f) S.fase.push(f = { dx: q.dx, dz: q.dz, besar: false }); f.besar ||= q.e.c <= 3;
      const w = q.e.w, satu = !!q.e.one, s = { x: q.x, z: q.z, dx: q.dx, dz: q.dz, hw: w / 2 + 0.4, buka: true }; R.garis.push(s);
      const g = new THREE.Group(), p = [], kiri = w / 2 + 0.75, lx = q.dz, lz = -q.dx; bingkai(g, q.x + lx * kiri + q.dx * 0.6, q.z + lz * kiri + q.dz * 0.6, q.dx, q.dz); const L = min(3.4, kiri - 0.4);
      p.push([G.cyl(0.09, 0.12, 6, 12), P_ABU, 0, 3, 0], [G.cyl(0.2, 0.24, 0.3, 12), P_ABU, 0, 0.15, 0], [G.cyl(0.055, 0.07, L, 10), P_ABU, L / 2, 5.85, 0, 0, 0, PI / 2]);
      const kepala = (x, y) => { p.push([G.box(0.42, 1.26, 0.26, 0.05), HITAM, x, y, 0.16]); const id = []; ['#ff3b30', '#ffc02e', '#3ee07a'].forEach((c, i) => { const yy = y + 0.39 - i * 0.39; p.push([G.cyl(0.165, 0.165, 0.14, 14), HITAM, x, yy + 0.035, 0.34, PI / 2]); id.push(titikLampu(g, x, yy, 0.415, c, ['#431512', '#3d3011', '#123a20'][i])); }); return id; };
      const kep = [kepala(L, 5.2), kepala(0, 3)];
      const M = new THREE.Mesh(merge(p), mat); M.castShadow = true; g.add(M);
      const lebar = satu ? w - 0.5 : w / 2 - 0.25, garis = new THREE.Mesh(new THREE.BoxGeometry(lebar, 0.016, 0.4), new THREE.MeshLambertMaterial({ color: PUTIH })); garis.position.set(kiri - (satu ? w / 2 : w / 4), 0, 0.6 - 0.2); g.add(garis); garis.position.y = tanah(q.x, q.z) - g.position.y + 0.008;
      grup.add(g); tiang(g.position.x, g.position.z); S.masuk.push({ s, f, kep });
    }
    S.daur = S.fase.reduce((t, f) => { f.mulai = t; f.hijau = HIJAU[f.besar ? 0 : 1]; return t + f.hijau + KUNING + KOSONG; }, 0); R.simpang.push(S);
  }
  function jalanSimpang(S) {
    const t = jam % S.daur;
    for (const m of S.masuk) { const u = t - m.f.mulai, w = u >= 0 && u < m.f.hijau ? 2 : u >= m.f.hijau && u < m.f.hijau + KUNING ? 1 : 0; m.s.buka = w === 2; m.s.warna = w; for (const k of m.kep) for (let i = 0; i < 3; i++) lampu(k[i], i === w); }
  }

  /* ---------- perlintasan kereta ---------- */
  function perlintasan() { // tempat jalan memotong jalur yang dilalui kereta: [edge, x, z, s]
    const T = d.kereta(), out = []; if (!T) return out; const Q = []; for (let s = 0; s <= T.L; s += 4) Q.push([s, ...T.at(s)]);
    for (const e of EDGES) {
      if (e.c > 7) continue; const ax = vx(e.a), az = vz(e.a), bx = vx(e.b), bz = vz(e.b), n = max(1, Math.ceil(e.L / 2)); let dekat = false;
      for (let i = 0; i <= n && !dekat; i++) dekat = rel.di(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0.5); if (!dekat) continue;
      for (let i = 1; i < Q.length; i++) {
        const [s0, x0, z0] = Q[i - 1], [, x1, z1] = Q[i]; if (max(x0, x1) < min(ax, bx) || min(x0, x1) > max(ax, bx) || max(z0, z1) < min(az, bz) || min(z0, z1) > max(az, bz)) { if (abs(ax - bx) > 0.5 && abs(az - bz) > 0.5) continue; }
        const rx = x1 - x0, rz = z1 - z0, sx = bx - ax, sz = bz - az, k = rx * sz - rz * sx; if (abs(k) < 1e-6) continue; const t = ((ax - x0) * sz - (az - z0) * sx) / k, u = ((ax - x0) * rz - (az - z0) * rx) / k; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const x = x0 + rx * t, z = z0 + rz * t; if (!out.some((o) => hypot(o[1] - x, o[2] - z) < 1)) out.push([e, x, z, s0 + 4 * t, abs(rx * sx + rz * sz) / (hypot(rx, rz) * e.L)]);
      }
    }
    return out;
  }
  function bangunPalang([e, x, z, s, serong]) {
    const from = e.one ? owStart(e) : e.a, to = from === e.a ? e.b : e.a, dx = (vx(to) - vx(from)) / e.L, dz = (vz(to) - vz(from)) / e.L, w = e.w, geser = w / 2 * serong / max(0.3, sqrt(1 - serong * serong));
    const jauh = (k) => { let D = 0; for (let q = 0, g = 0; q < 40 && g < 6; q += 0.25) if (rel.di(x + dx * k * q, z + dz * k * q, 0.7)) { D = q; g = 0; } else g += 0.25; return D + geser; }; // jalur yang berjajar ikut satu perlintasan
    const C = { x, z, s, dx, dz, hw: w / 2, sisi: w / 2 + PAV(e.c) + 1, t0: -jauh(-1) - 0.5, t1: jauh(1) + 0.5, tutup: false, umur: 0, sudut: 1, lengan: [], lam: [], garis: [], bel: 0 };
    for (const k of e.one ? [1] : [1, -1]) { // tiap arah punya palang setengah jalan di sisi kirinya, jadi yang sudah di atas rel selalu bisa keluar
      const t = k > 0 ? 0.9 - C.t0 : C.t1 + 0.9, n = k > 0 ? to : from, D = hypot(vx(n) - x, vz(n) - z), q = mundur(n, e, D + t), H = mundur(n, e, D + t + 1.5); if (!q || !H) continue; // menyusuri jalan, jadi tikungan diikuti
      const ux = q.dx, uz = q.dz, lx = uz, lz = -ux, kiri = w / 2 + 0.6, px = q.x, pz = q.z, g = new THREE.Group(), p = []; bingkai(g, px + lx * kiri, pz + lz * kiri, ux, uz);
      const S = { x: H.x, z: H.z, dx: H.dx, dz: H.dz, hw: w / 2 + 0.4, buka: true, rel: true }; C.garis.push(S); R.garis.push(S);
      p.push([G.cyl(0.07, 0.09, 3.1, 12), '#e8e6de', 0, 1.55, 0.2], [G.box(0.5, 0.95, 0.42, 0.05), '#e0b52e', 0, 0.47, -0.2]); for (const y of [0.55, 1.35, 2.35]) p.push([G.cyl(0.093, 0.093, 0.32, 12), MERAH, 0, y, 0.2]);
      for (const r of [-1, 1]) p.push([G.box(1.25, 0.2, 0.05, 0.02), PUTIH, 0, 2.95, 0.31 + r * 0.02, 0, 0, r * 0.7], [G.box(0.95, 0.07, 0.05, 0.02), MERAH, 0, 2.95, 0.325 + r * 0.02, 0, 0, r * 0.7]);
      p.push([G.box(0.86, 0.36, 0.08, 0.05), HITAM, 0, 2.18, 0.31]); for (const r of [-1, 1]) { p.push([G.cyl(0.15, 0.15, 0.12, 14), HITAM, r * 0.25, 2.2, 0.38, PI / 2]); C.lam.push([titikLampu(g, r * 0.25, 2.18, 0.445, '#ff2a20', '#47110f'), r]); }
      const M = new THREE.Mesh(merge(p), mat); M.castShadow = true; g.add(M); tiang(g.position.x, g.position.z);
      const pasang = (induk, n) => { const q = [[G.box(0.55, 0.3, 0.14, 0.04), '#5a5f66', -0.45, 0, 0]], m = Math.ceil(n / 0.5); for (let i = 0; i < m; i++) q.push([G.box(n / m, 0.13 - 0.05 * i / m, 0.06, 0.01), i % 2 ? PUTIH : MERAH, (i + 0.5) * n / m, 0, 0]); const a = new THREE.Mesh(merge(q), mat); a.castShadow = true; a.position.set(0, 1.0, -0.45); induk.add(a); return a; };
      const pj = e.one ? w / 2 + 0.45 : w / 2 + 0.35; C.lengan.push({ m: pasang(g, pj), x: px + lx * kiri + ux * 0.45, z: pz + lz * kiri + uz * 0.45, rx: -lx, rz: -lz, n: pj });
      if (e.one) { const h = new THREE.Group(), kx = px - lx * kiri + ux * 0.9, kz = pz - lz * kiri + uz * 0.9; bingkai(h, kx, kz, -ux, -uz); const b = new THREE.Mesh(merge([[G.box(0.5, 0.95, 0.42, 0.05), '#e0b52e', 0, 0.47, -0.2]]), mat); b.castShadow = true; h.add(b); C.lengan.push({ m: pasang(h, pj), x: kx - ux * 0.45, z: kz - uz * 0.45, rx: lx, rz: lz, n: pj }); grup.add(h); tiang(kx, kz); }
      const lebar = e.one ? w - 0.5 : w / 2 - 0.25, garis = new THREE.Mesh(new THREE.BoxGeometry(lebar, 0.016, 0.35), new THREE.MeshLambertMaterial({ color: PUTIH })); const sm = e.one ? 0 : w / 4; garis.position.set(S.x + S.dz * sm + S.dx * 0.2, tanah(S.x, S.z) + 0.008, S.z - S.dx * sm + S.dz * 0.2); garis.rotation.y = atan2(-S.dx, -S.dz); grup.add(garis, g);
    }
    R.palang.push(C);
  }
  // berapa detik lagi hidung kereta sampai di s; 0 = sedang lewat
  function tiba(T, s) {
    if (T.state === 'wait') return 1e9; const D = (s - T.head) * T.dir; if (D < 5) return D > -T.LEN - 6 ? 0 : 1e9;
    const lari = (v, L) => { const ta = max(0, (V_K - v) / REM_K), da = v * ta + REM_K * ta * ta / 2; return L < da ? (sqrt(v * v + 2 * REM_K * L) - v) / REM_K : ta + (L - da) / V_K; };
    if (T.state === 'station') return T.wait + lari(0, D);
    const henti = (T.sSt + T.dir * T.LEN / 2 - T.head) * T.dir; if (!T.stopped && henti > 0 && henti < D) return henti / V_K + 18 + lari(0, D - henti);
    return lari(min(T.v, V_K), D);
  }
  function jalanPalang(C, T, dt) {
    const t = T ? tiba(T, C.s) : 1e9, D = hypot(C.x - player.x, C.z - player.z); const mau = t < (C.tutup ? SEBELUM + 4 : SEBELUM); if (mau !== C.tutup) { C.tutup = mau; C.umur = 0; } C.umur += dt;
    for (const s of C.garis) s.buka = !C.tutup; const arah = C.tutup && C.umur > TURUN ? 0 : C.tutup ? C.sudut : 1; C.sudut += max(-dt / 4, min(dt / 4, arah - C.sudut)); if (D > 260) return;
    const a = C.sudut * C.sudut * (3 - 2 * C.sudut) * 1.42; for (const l of C.lengan) l.m.rotation.z = a;
    const k = C.tutup || C.sudut < 0.9, f = floor(jam * 2.2) % 2 ? 1 : -1; for (const [i, r] of C.lam) lampu(i, k && r === f);
    if (k && D < 110 && (C.bel -= dt) <= 0) { C.bel = 0.42; d.bel(1 - D / 110); }
  }

  /* ---------- untuk yang lain ---------- */
  const lokal = (C, x, z) => [(x - C.x) * C.dx + (z - C.z) * C.dz, abs((x - C.x) * C.dz - (z - C.z) * C.dx)];
  R.zona = (x, z, lebih = 0, jalanKaki = false) => { for (const C of R.palang) { if (abs(x - C.x) > 45 || abs(z - C.z) > 45) continue; const [t, l] = lokal(C, x, z); if (t > C.t0 - lebih && t < C.t1 + lebih && l < (jalanKaki ? C.sisi : C.hw + 0.5)) return C; } return null; };
  // orang berjalan: 1 = berhenti di depan palang, 2 = sudah di atas rel, cepat keluar
  R.pejalan = (x, z, h) => { const C = R.zona(x, z, 0.4, true); if (C) return C.tutup ? 2 : 0; const q = R.zona(x + sin(h) * 0.8, z + cos(h) * 0.8, 1, true); return q?.tutup && !R.zona(x, z, 1, true) ? 1 : 0; };
  // lengan yang turun menahan badan pemain dan kendaraannya
  R.block = (p, r) => {
    let kena = false; if (p.y > 2) return kena;
    for (const C of R.palang) {
      if (C.sudut > 0.35 || abs(p.x - C.x) > 40 || abs(p.z - C.z) > 40) continue;
      for (const l of C.lengan) { const t = max(0, min(l.n, (p.x - l.x) * l.rx + (p.z - l.z) * l.rz)), dx = p.x - l.x - l.rx * t, dz = p.z - l.z - l.rz * t, D = hypot(dx, dz), m = r + 0.06; if (D >= m || D < 1e-5) continue; p.x += dx / D * (m - D); p.z += dz / D * (m - D); kena = true; }
    }
    return kena;
  };

  let padat = [];
  function bangun() {
    if (grup) { grup.removeFromParent(); grup.traverse((m) => m.geometry?.dispose()); lensa.removeFromParent(); lensa.dispose(); d.hapusSolid(padat); }
    grup = new THREE.Group(); scene.add(grup); daftar = []; R.garis.length = R.palang.length = R.simpang.length = 0; const n = d.jumlahSolid();
    for (const s of SIMPANG) bangunSimpang(s); for (const q of perlintasan()) bangunPalang(q); padat = d.solidSejak(n);
    lensa = new THREE.InstancedMesh(new THREE.CircleGeometry(0.135, 18), new THREE.MeshBasicMaterial(), daftar.length || 1); lensa.frustumCulled = false; lensa.userData.noShadow = true; lensa.count = daftar.length;
    daftar.forEach((l, i) => { lensa.setMatrixAt(i, l.m); lampu(i, false); }); scene.add(lensa); d.ulang();
  }
  R.update = (dt) => {
    const T = d.kereta(), k = `${EDGES.length},${T ? T.L.toFixed(1) : 0}`; if (k !== tanda) { tanda = k; bangun(); }
    jam += dt; for (const S of R.simpang) jalanSimpang(S); for (const C of R.palang) jalanPalang(C, T, dt);
    for (const g of grup.children) g.visible = hypot(g.position.x - player.x, g.position.z - player.z) < 260;
  };
  return R;
}
