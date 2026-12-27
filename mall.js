/* =========================================================
   Mall Alun-Alun Kediri, bagian dalam: 5 lantai, satu lantai satu kategori, 12 unit per lantai, atrium, eskalator dan lift.
   Lantai 6 adalah rooftop: digambar di dunia kota yang asli, di atap gedung (L.atap di landmark.js).
   Penyewa unit adalah pemain yang pengajuannya disetujui admin (supabase/mall.sql); isi tokonya dibuka lewat toko.js.
   Unit tanpa penyewa ditutup rolling door dan bisa diajukan di tempat (lapak.js). Bagian luar gedung ada di landmark.js.
   Denah: pintu masuk di z = 0, +z ke dalam. Aula x -22..22, z 0..34. Semua ukuran meter.
   ========================================================= */
import * as THREE from 'three';
import { G, merge, propMat } from './bentuk.js?v=1.11.0';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor } = Math;

const FH = 5, SLAB = 0.4, X = 22, Z = 34;                       // tinggi lantai, tebal pelat, batas aula
const HX = 13, HZ0 = 8, HZ1 = 20;                               // lubang atrium
const EX = 5.3, EZ1 = 23.4, NAIK = 20.95, TURUN = 22.45, DATAR = 1, PJ = EX * 2; // lubang eskalator menempel di belakang atrium
const undak = (s) => FH * max(0, min(1, (s - DATAR) / (PJ - 2 * DATAR)));        // tinggi anak tangga di jarak s dari ujung bawah
const berlubang = (x, z) => abs(x) < HX && z > HZ0 && z < HZ1 || abs(x) < EX && z >= HZ1 && z < EZ1;
const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const sudut = (a) => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; };

// dipakai kalau server belum bisa dihubungi: lantainya tetap ada, penyewanya kosong
export const LANTAI = [[1, 'Fashion', 'Baju, hijab, sepatu, tas', '👕', '#b8405e'], [2, 'Kecantikan & Aksesori', 'Skincare, parfum, perhiasan, jam', '💄', '#8e5aa8'], [3, 'Elektronik & HP', 'HP, casing, charger, komputer', '📱', '#2c6fae'],
  [4, 'Rumah, Hobi & Anak', 'Perabot, mainan, buku, tanaman', '🧸', '#3c8a57'], [5, 'Kuliner', 'Makanan, minuman, camilan, oleh-oleh', '🍜', '#cf6a2c']].map(([no, nama, ket, ikon, warna]) => ({ no, nama, ket, ikon, warna, unit: 12 }));
const LIFT = { z: 4, w: 2, h: 2.4, x: X + 1.35 };                 // lift di dinding kiri dan kanan dekat pintu masuk: lebar pintu, tinggi pintu, titik tengah kabin
export const kodeUnit = (l, u) => `${l}-${String(u).padStart(2, '0')}`;

// unit 1-3 di sisi kiri dari pintu masuk, 4-9 di belakang, 10-12 di sisi kanan. ry = arah muka toko (+z lokal) ke aula
const PETAK = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1, p = n < 4 ? { x: X, z: 12 + i * 8, ry: -PI / 2, w: 8 } : n < 10 ? { x: X - (n - 3.5) * (2 * X / 6), z: Z, ry: PI, w: 2 * X / 6 } : { x: -X, z: 28 - (n - 10) * 8, ry: PI / 2, w: 8 };
  const s = sin(p.ry), c = cos(p.ry); p.n = n; p.ke = (a, b) => [p.x + a * c + b * s, p.z - a * s + b * c]; return p;
});

export function createMall(d) {
  const { $, P, cam, keys, stick, lam, canvasTex, renderer, toast, esc, TOKO, NET } = d, FONT = '"Baloo 2", sans-serif';
  const M = { inside: null, lantai: LANTAI, tenant: [], siap: false, pintu: d.pintu };
  const ATAP = d.atap, namaLantai = (f) => (f > 5 ? 'Rooftop' : lt(f).nama);
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
  let R = null, sup = false, muatNo = 0;

  /* ---------- data ---------- */
  M.muat = async () => {
    const no = ++muatNo;
    try { const r = await NET.mall(); if (no !== muatNo) return; M.lantai = r.lantai.length ? r.lantai : LANTAI; M.tenant = r.tenant.map((t) => ({ ...t, address: `Mall Alun-Alun lantai ${t.lantai} unit ${kodeUnit(t.lantai, t.unit)}` })); M.siap = true; }
    catch (e) { console.warn('mall: server belum siap', e?.message || e); }
    if (R) { isiUnit(); }
  };
  const lt = (no) => M.lantai.find((l) => l.no === no) || LANTAI[no - 1];
  const penyewa = (l, u) => M.tenant.find((t) => t.lantai === l && t.unit === u);
  M.tujuan = { name: 'Mall Alun-Alun', x: M.pintu[0], z: M.pintu[1] };
  M.toko = (id) => M.tenant.find((t) => String(t.id) === String(id));

  /* ---------- gambar tulisan ---------- */
  const muat1 = (g, t, w, f, berat = 800) => { do g.font = `${berat} ${f}px ${FONT}`; while (g.measureText(t).width > w && --f > 9); return f; };
  const papan = (t, bg, w, h, kecil = '') => canvasTex(640, Math.round(640 * h / w), (g, a, b) => {
    g.fillStyle = bg; g.fillRect(0, 0, a, b); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    muat1(g, t, a - 50, b * (kecil ? 0.5 : 0.62)); g.fillText(t, a / 2, b * (kecil ? 0.4 : 0.54)); if (kecil) { g.globalAlpha = 0.88; muat1(g, kecil, a - 60, b * 0.24, 600); g.fillText(kecil, a / 2, b * 0.78); }
  });
  const gambar = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  const buang = (o) => o.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh) { m.geometry.dispose(); for (const q of [m.material].flat()) if (q.map) { q.map.dispose(); q.dispose(); } } });

  /* ---------- etalase satu unit: bagian dalam 3 m, pintu terbuka di tengah ---------- */
  const HUE = ['#e2583e', '#f2b53c', '#3f8f83', '#5b8fd0', '#fff3dc', '#7fb352', '#e98a9c', '#8d6cc0'];
  function etalase(Q, U, y, l, warna) {
    const K = (c, a, h0, b, w, h, dp, r = 0) => { const [x, z] = U.ke(a, b); Q.push([r ? G.box(w, h, dp, r) : G.flat(w, h, dp), c, x, y + h0 + h / 2, z, 0, U.ry]); };
    const B = (g, c, a, h0, b) => { const [x, z] = U.ke(a, b); Q.push([g, c, x, y + h0, z, 0, U.ry]); };
    const w = U.w - 0.5, kayu = '#b9713f', putih = '#f7f3ea';
    K('#fff2d8', 0, 0, -3.1, w, 3.1, 0.1); for (const s of [-1, 1]) K('#f6e4c4', s * w / 2, 0, -1.55, 0.08, 3.1, 3.1); K('#e2c39a', 0, 0.005, -1.5, w, 0.02, 3); K('#fffbe9', 0, 3.04, -1.5, w, 0.06, 3);
    for (const s of [-1, 1]) { K('#5b4a3e', s * (w / 2 - 0.05), 0, 0, 0.1, 3, 0.12); K('#5b4a3e', s * 1.15, 0, 0, 0.1, 3, 0.12); K(putih, s * (w / 4 + 0.55), 0, -0.45, w / 2 - 1.2, 0.35, 0.8, 0.02); } K('#5b4a3e', 0, 2.92, 0, w, 0.1, 0.14);
    const ac = (n) => abs(sin(n * 12.9 + U.n * 4.1 + l) * 43758.5) % 1, etal = [-1, 1].flatMap((s) => [0.28, 0.72].map((t) => s * (1.2 + (w / 2 - 1.3) * t))); // titik pajangan di balik kaca
    if (l === 1) { // manekin di etalase, baju bergantung di dalam
      etal.forEach((a, i) => { const c = HUE[(i * 3 + U.n) % 8]; B(G.cyl(0.05, 0.05, 0.75, 8), '#8d8d8d', a, 0.72, -0.45); B(G.caps(0.17, 0.5), c, a, 1.35, -0.45); B(new THREE.ConeGeometry(0.27, 0.55, 14), c, a, 1.02, -0.45); B(G.cyl(0.05, 0.06, 0.12, 8), '#e8d3bd', a, 1.82, -0.45); B(G.ball(0.12), '#e8d3bd', a, 1.97, -0.45); });
      for (const s of [-1, 1]) { K('#8f979c', s * w * 0.27, 1.75, -2.5, w * 0.36, 0.05, 0.05); for (let i = 0; i < 9; i++) K(HUE[floor(ac(i + s * 9) * 8)], s * w * 0.27 + (i - 4) * w * 0.036, 0.85, -2.5, 0.07, 0.88, 0.45, 0.03); }
    } else if (l === 5) { // kedai: meja saji, kompor, papan menu, lampu
      K(kayu, 0, 0, -1.6, w * 0.8, 0.95, 0.7, 0.05); K('#efe9dc', 0, 0.95, -1.6, w * 0.84, 0.07, 0.85, 0.03); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * w * 0.12; B(G.cyl(0.2, 0.14, 0.14, 16), HUE[(i + U.n) % 8], a, 1.09, -1.6); B(G.ball(0.15, 10), ['#d9a441', '#7fa843', '#c2552e'][i % 3], a, 1.13, -1.6); }
      for (let i = 0; i < 3; i++) K('#33302c', (i - 1) * w * 0.28, 1.75, -3.02, w * 0.25, 0.95, 0.05); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) K(k ? '#f4efe4' : '#f2b53c', (i - 1) * w * 0.28 - 0.1, 2.5 - k * 0.18, -2.98, w * (0.17 - k * 0.012), 0.05, 0.02);
      for (const a of etal) { B(G.cyl(0.02, 0.02, 0.6, 6), '#333', a, 2.75, -0.6); B(new THREE.ConeGeometry(0.24, 0.26, 16), warna, a, 2.4, -0.6); }
    } else { // rak berisi barang
      for (const h of [0.45, 1.0, 1.55, 2.1]) { K(kayu, 0, h, -2.8, w - 0.3, 0.05, 0.42); for (let a = -w / 2 + 0.35, i = 0; a < w / 2 - 0.3; i++) { const v = ac(i + h * 31), c = HUE[(floor(i / 3) + floor(h * 5)) % 8];
        if (l === 2) { B(G.cyl(0.06, 0.07, 0.18 + v * 0.14, 10), c, a, h + 0.05 + (0.18 + v * 0.14) / 2, -2.75); B(G.cyl(0.03, 0.03, 0.07, 8), '#e9cf8b', a, h + 0.26 + v * 0.14, -2.75); a += 0.2; } else if (l === 3) { K(c, a, h + 0.05, -2.75, 0.2, 0.22 + v * 0.16, 0.12, 0.02); a += 0.27; } else if (v < 0.35) { B(G.ball(0.15, 12), c, a, h + 0.2, -2.75); a += 0.36; } else { K(c, a, h + 0.05, -2.75, 0.26, 0.2 + v * 0.18, 0.24, 0.03); a += 0.34; } } }
      etal.forEach((a, i) => { if (l === 3) { K('#22252b', a, 0.62, -0.5, 0.85, 0.52, 0.05, 0.02); K(['#59b7e8', '#f2b53c', '#e98a9c', '#7fb352'][(i + U.n) % 4], a, 0.66, -0.47, 0.77, 0.44, 0.01); K('#22252b', a, 0.35, -0.5, 0.3, 0.27, 0.12, 0.02); } else if (l === 2) for (let k = 0; k < 3; k++) { B(G.cyl(0.1 - k * 0.015, 0.11, 0.24 + k * 0.12, 14), HUE[(i + k * 2) % 8], a + (k - 1) * 0.27, 0.47 + k * 0.06, -0.45); B(G.cyl(0.05, 0.05, 0.1, 10), '#e9cf8b', a + (k - 1) * 0.27, 0.64 + k * 0.12, -0.45); }
        else if (i % 2) { B(G.ball(0.23), '#a9743f', a, 0.58, -0.45); B(G.ball(0.17), '#b98450', a, 0.93, -0.42); for (const s of [-1, 1]) { B(G.ball(0.065, 8), '#a9743f', a + s * 0.13, 1.07, -0.44); B(G.ball(0.09, 8), '#b98450', a + s * 0.21, 0.62, -0.36); } B(G.ball(0.07, 8), '#e6c79c', a, 0.9, -0.27); } else { B(G.cyl(0.2, 0.15, 0.28, 14), '#d8714a', a, 0.49, -0.45); for (const [p, q, r] of [[0, 0.9, 0.24], [0.15, 0.78, 0.17], [-0.15, 0.8, 0.18]]) B(G.ball(r, 10), '#5da23c', a + p, q, -0.45); } });
      K(kayu, -w * 0.28, 0, -1.55, 1.5, 0.9, 0.55, 0.04); K('#8a5230', -w * 0.28, 0.9, -1.55, 1.6, 0.06, 0.65, 0.02); K('#3d4658', -w * 0.28, 0.96, -1.55, 0.34, 0.24, 0.24, 0.03);
    }
  }
  const kacaMat = new THREE.MeshLambertMaterial({ color: '#cdeaf2', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });

  // isi ulang semua muka toko sesuai data terbaru
  function isiUnit() {
    for (const L of R.lt) {
      if (L.unit) { L.g.remove(L.unit); buang(L.unit); }
      const g = L.unit = new THREE.Group(), y = 0, Q = [], ks = [], info = lt(L.no); L.g.add(g); L.pintu = [];
      const kosong = canvasTex(512, 352, (c, a, b) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, a, b); c.fillStyle = info.warna; c.fillRect(0, 0, a, 92); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; muat1(c, 'DISEWAKAN', a - 60, 66); c.fillText('DISEWAKAN', a / 2, 52); c.fillStyle = '#3b2a20'; muat1(c, 'Mau jualan di sini?', a - 60, 46); c.fillText('Mau jualan di sini?', a / 2, 150); muat1(c, `Khusus ${info.nama}`, a - 60, 36, 600); c.fillText(`Khusus ${info.nama}`, a / 2, 212); c.fillStyle = info.warna; muat1(c, 'Ajukan tokomu, dekati pintu ini', a - 60, 34, 700); c.fillText('Ajukan tokomu, dekati pintu ini', a / 2, 290); });
      const kosongMat = new THREE.MeshBasicMaterial({ map: kosong }), cincin = [];
      for (const U of PETAK) {
        if (U.n > info.unit) continue; const t = penyewa(L.no, U.n), w = U.w - 0.5;
        const taruh = (m, a, h, b) => { const [x, z] = U.ke(a, b); m.position.set(x, y + h, z); m.rotation.y = U.ry; g.add(m); return m; };
        taruh(gambar(papan(t ? t.name : `Unit ${kodeUnit(L.no, U.n)}`, t ? t.color : '#8d8779', w - 0.3, 0.85, t ? `${t.category || info.nama} · Unit ${kodeUnit(L.no, U.n)}` : 'Belum ada penyewa'), w - 0.3, 0.85), 0, 3.62, 0.2);
        if (t) { etalase(Q, U, y, L.no, t.color); for (const s of [-1, 1]) { const k = new THREE.PlaneGeometry(w / 2 - 1.2, 2.9), [x, z] = U.ke(s * (w / 4 + 0.55), 0); k.rotateY(U.ry); k.translate(x, 1.47, z); ks.push([k, '#ffffff']); } }
        else { const [x, z] = U.ke(0, -0.25); Q.push([G.flat(w, 3, 0.06), '#b7bcbe', x, 1.5, z, 0, U.ry]); for (let i = 0; i < 15; i++) { const [a, b] = U.ke(0, -0.2); Q.push([G.flat(w, 0.05, 0.05), i % 2 ? '#a3a9ac' : '#ced2d3', a, 0.12 + i * 0.2, b, 0, U.ry]); } const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.79), kosongMat); taruh(m, 0, 1.6, -0.14); }
        const [px, pz] = U.ke(0, 1.35); L.pintu.push({ x: px, z: pz, u: U.n, t }); if (t) cincin.push([px, pz]);
      }
      g.add(new THREE.Mesh(merge(Q), R.mat)); if (ks.length) g.add(new THREE.Mesh(merge(ks), kacaMat));
      for (const [x, z] of cincin) { const m = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 36), R.emas); m.rotation.x = -PI / 2; m.position.set(x, 0.02, z); g.add(m); }
    }
  }

  /* ---------- bangunan ---------- */
  function bangun() {
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#dff0f6'); sc.fog = null; sc.add(new THREE.HemisphereLight('#ffffff', '#cdbfae', 2.3)); const dl = new THREE.DirectionalLight('#fff1d8', 1.1); dl.position.set(-8, 20, -14); sc.add(dl);
    const r = { sc, c: new THREE.PerspectiveCamera(58, 1, 0.1, 120), lt: [], mat: propMat(), emas: new THREE.MeshBasicMaterial({ color: '#f2b53c' }), x: 0, z: 2.2, y: 0, h: 0, f: 1, spd: 0, esk: null, dekat: null, masuk: false, T: 0, lf: null, LF: { [-1]: { lift: -1 }, 1: { lift: 1 } } };
    r.mat.side = THREE.DoubleSide;
    const ubin = canvasTex(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f1ece2' : '#e6dfd2'; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = '#d3cabb'; g.lineWidth = 2; g.strokeRect(i * 128, j * 128, 128, 128); } });
    const ubinMat = lam({ map: ubin }), relMat = new THREE.MeshLambertMaterial({ color: '#bfe6f0', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
    const petak = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); return g; };
    const R0 = { pintu: new THREE.BoxGeometry(0.07, LIFT.h, 1), baja: new THREE.MeshLambertMaterial({ color: '#b9c1c5' }), tulis: papan('LIFT', '#2f3338', 2.2, 0.6, 'Lantai 1 sampai rooftop') };
    for (let no = 1; no <= 5; no++) {
      const g = new THREE.Group(), info = lt(no), Q = [], kaca = [], L = { no, g, solid: [], pintu: [], lift: {} }; g.position.y = (no - 1) * FH; sc.add(g); r.lt.push(L);
      const K = (c, x, y, z, w, h, dp, q = 0) => Q.push([q ? G.box(w, h, dp, q) : G.flat(w, h, dp), c, x, y + h / 2, z]);
      const blok = (x, z, w, dp) => L.solid.push([x - w / 2, x + w / 2, z - dp / 2, z + dp / 2]);
      // lantai dan tepi pelat
      const bidang = no === 1 ? [[-X, X, 0, Z]] : [[-X, X, 0, HZ0], [-X, -HX, HZ0, HZ1], [HX, X, HZ0, HZ1], [-X, -EX, HZ1, EZ1], [EX, X, HZ1, EZ1], [-X, X, EZ1, Z]];
      for (const b of bidang) { g.add(new THREE.Mesh(petak(...b.map((v) => (abs(v) === X ? v * 1.03 : v === Z ? Z + 0.7 : v))), ubinMat)); if (no > 1) K('#f4f1ea', (b[0] + b[1]) / 2, -SLAB, (b[2] + b[3]) / 2, b[1] - b[0], SLAB - 0.01, b[3] - b[2]); }
      const pagar = (x0, z0, x1, z1) => { const w = hypot(x1 - x0, z1 - z0), hz = abs(x1 - x0) > abs(z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const k = new THREE.PlaneGeometry(w, 1); if (!hz) k.rotateY(PI / 2); k.translate(cx, 0.56, cz); kaca.push([k, '#ffffff']); K('#c9a765', cx, 1.06, cz, hz ? w : 0.08, 0.06, hz ? 0.08 : w); K(info.warna, cx, -SLAB, cz, hz ? w : 0.1, SLAB + 0.06, hz ? 0.1 : w); for (let i = 0, n = max(1, Math.round(w / 2.2)); i <= n; i++) K('#9b9384', lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n), 0.05, 1.06, 0.05); };
      if (no > 1) {
        pagar(-HX, HZ0, HX, HZ0); pagar(-HX, HZ0, -HX, HZ1); pagar(HX, HZ0, HX, HZ1); pagar(-HX, HZ1, -EX, HZ1); pagar(EX, HZ1, HX, HZ1); pagar(-EX, EZ1, EX, EZ1); if (no === 5) pagar(-EX, HZ1, -EX, EZ1);
        L.solid.push([-HX, HX, HZ0, HZ1]);
      }
      L.solid.push([-EX, EX, HZ1, EZ1]);
      // dinding: pilar antar toko, bidang di atas papan nama, dinding depan berjendela
      for (const U of PETAK) { for (const s of [-1, 1]) { const [x, z] = U.ke(s * U.w / 2, 0.02); Q.push([G.flat(0.5, FH - SLAB, 0.5), '#fbf8f1', x, (FH - SLAB) / 2, z, 0, U.ry]); } const [x, z] = U.ke(0, -0.1); Q.push([G.flat(U.w, 1.6, 0.3), '#fbf8f1', x, 3.8, z, 0, U.ry], [G.flat(U.w - 0.5, 0.1, 0.36), info.warna, x, 3.06, z, 0, U.ry]); }
      for (const s of [-1, 1]) { K('#fbf8f1', s * X, 0, 1.5, 0.3, FH - SLAB, 3); K('#fbf8f1', s * X, 0, 6.5, 0.3, FH - SLAB, 3); K('#fbf8f1', s * X, LIFT.h, LIFT.z, 0.3, FH - SLAB - LIFT.h, LIFT.w);
        for (const q of [-1, 1]) { K('#6f777d', s * (X - 0.17), 0, LIFT.z + q * 1.07, 0.08, LIFT.h + 0.14, 0.14); const p = new THREE.Mesh(R0.pintu, R0.baja); p.position.set(s * X, LIFT.h / 2, LIFT.z + q * 0.5); g.add(p); (L.lift[s] ??= { buka: 0, p: [] }).p.push([p, q]); }
        K('#6f777d', s * (X - 0.17), LIFT.h, LIFT.z, 0.08, 0.14, 2.28); K('#33383d', s * (X - 0.17), 1, LIFT.z + 1.45, 0.06, 0.36, 0.2, 0.01); K('#ffd76a', s * (X - 0.205), 1.2, LIFT.z + 1.45, 0.02, 0.06, 0.06); K('#ffd76a', s * (X - 0.205), 1.08, LIFT.z + 1.45, 0.02, 0.06, 0.06); K('#8f979c', s * (X - 0.7), 0, LIFT.z, 1.1, 0.012, 2.2);
        { const m = gambar(R0.tulis, 2.2, 0.6); m.position.set(s * (X - 0.2), LIFT.h + 0.62, LIFT.z); m.rotation.y = -s * PI / 2; g.add(m); }  K('#fbf8f1', s * X, 0, 33, 0.3, FH - SLAB, 2); }
      K('#fbf8f1', 0, 3.9, 0, 2 * X, FH - SLAB - 3.9, 0.3); for (let x = -X; x <= X; x += 4) if (no > 1 || abs(x) > 3) K('#e8e3d8', x, 0, 0, 0.22, 3.9, 0.3); K('#e8e3d8', 0, 1.9, 0, no === 1 ? 0.01 : 2 * X, 0.08, 0.14);
      { const k = new THREE.PlaneGeometry(2 * X, 3.9); k.translate(0, 1.95, -0.05); const m = new THREE.Mesh(k, new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (c, a, b) => { const q = c.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#9fd3ec'); q.addColorStop(0.75, '#e4f4f8'); q.addColorStop(1, '#cfe3cf'); c.fillStyle = q; c.fillRect(0, 0, a, b); }), side: THREE.DoubleSide })); g.add(m); }
      // langit-langit dan lampu
      if (no < 5) for (let x = -19; x <= 19; x += 4.75) for (const z of [2.6, 5.6, 26, 31]) K('#fffdf2', x, FH - SLAB - 0.05, z, 2, 0.05, 0.28);
      // papan gantung kategori lantai
      for (const [x, z, a, k] of [[0, 7.4, PI, 0.62], [9, 25.3, PI, 1], [-9, 25.3, PI, 1]]) { const t = papan(`${info.ikon} ${info.nama}`, info.warna, 5.2, 0.95, `Lantai ${no} · ${info.ket}`), y = k < 1 ? 4.05 : 3.75; for (const s of [0, PI]) { const m = gambar(t, 5.2 * k, 0.95 * k); m.position.set(x, y, z + (s ? 0.04 : -0.04)); m.rotation.y = a + s; g.add(m); } K('#5b4a3e', x, y - 0.51 * k, z, 5.3 * k, 1.02 * k, 0.05); for (const s of [-1, 1]) K('#5b4a3e', x + s * 2.2 * k, y + 0.45 * k, z, 0.04, 4.6 - y - 0.45 * k, 0.04); }
      // tanaman, bangku, meja makan
      const pot = (x, z, k = 1) => { Q.push([G.cyl(0.36 * k, 0.26 * k, 0.6 * k, 18), '#fbf8f1', x, 0.3 * k, z], [G.cyl(0.31 * k, 0.31 * k, 0.05, 16), '#6b4a33', x, 0.6 * k, z]); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.22 * k; Q.push([G.ball((0.2 + (i % 3) * 0.05) * k, 9), ['#4f8f3a', '#6bb043', '#3f7a35'][i % 3], x + sin(a) * q, (0.85 + (i % 4) * 0.2) * k, z + cos(a) * q]); } blok(x, z, 0.7 * k, 0.7 * k); };
      const bangku = (x, z, w, dp) => { K('#b9713f', x, 0.4, z, w, 0.09, dp, 0.03); for (const s of [-1, 1]) w > dp ? K('#5b4a3e', x + s * (w / 2 - 0.25), 0, z, 0.1, 0.4, dp * 0.8) : K('#5b4a3e', x, 0, z + s * (dp / 2 - 0.25), w * 0.8, 0.4, 0.1); blok(x, z, w, dp); };
      for (const s of [-1, 1]) { pot(s * 20.6, 1.4, 1.2); pot(s * 20.8, 32.9, 1.1); if (no > 1) { bangku(s * 14.1, 14, 0.6, 3); pot(s * 14, 10.6); pot(s * 14, 17.4); } }
      if (no === 4) { // kios milik game di antara dua unit belakang: bukan unit sewa
        K('#f7f3ea', 0, 0, 33.3, 3.4, 2.7, 0.2); K('#b5543f', 0, 2.25, 33.05, 3.4, 0.5, 0.3); K('#b9713f', 0, 0, 32.1, 2.6, 0.95, 0.6); K('#8a5230', 0, 0.95, 32.1, 2.7, 0.06, 0.7);
        const t = gambar(papan('Dolan Perabot', '#b5543f', 3.2, 0.46), 3.2, 0.46); t.position.set(0, 2.5, 32.88); t.rotation.y = PI; g.add(t);
        K('#3f9b52', -1.1, 1.01, 32.1, 0.3, 0.28, 0.3); K('#f2b53c', -0.1, 1.01, 32.1, 0.24, 0.4, 0.24); K('#5b8fd0', 0.9, 1.01, 32.1, 0.5, 0.36, 0.34); K('#22262b', 0.9, 1.05, 31.92, 0.4, 0.27, 0.02);
        blok(0, 32.6, 3.4, 1.7);
      }
      if (no === 5) for (const x of [-10.5, -5.5, 5.5, 10.5]) for (const z of [2.1]) { Q.push([G.cyl(0.62, 0.62, 0.06, 20), '#b9713f', x, 0.76, z], [G.cyl(0.05, 0.05, 0.74, 8), '#5b4a3e', x, 0.38, z], [G.cyl(0.32, 0.32, 0.04, 16), '#5b4a3e', x, 0.03, z]); for (const s of [-1, 1]) Q.push([G.cyl(0.23, 0.23, 0.07, 14), info.warna, x + s * 1.02, 0.46, z], [G.cyl(0.04, 0.04, 0.44, 8), '#5b4a3e', x + s * 1.02, 0.22, z]); blok(x, z, 2.5, 1.2); }
      if (no === 1) { // meja informasi, taman atrium, keset keluar
        const cincin = (r0, r1, h) => { const s = new THREE.Shape(), a = -PI / 2 + 0.45, b = PI * 1.5 - 0.45; s.absarc(0, 0, r1, a, b, false); s.absarc(0, 0, r0, b, a, true); const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); q.rotateX(-PI / 2); return q; };
        // meja berbentuk cincin, petugas berdiri di lubang tengahnya; celah di belakang untuk keluar masuk
        Q.push([cincin(1.4, 1.7, 0.9), '#fbf8f1', 0, 0, 13], [cincin(1.38, 1.73, 0.2), '#c43d2f', 0, 0.1, 13], [cincin(1.2, 1.85, 0.06), '#b9713f', 0, 0.9, 13], [G.cyl(1.38, 1.38, 0.015, 36), '#c98f6b', 0, 0.01, 13]); blok(0, 13, 3.4, 3.4);
        for (const s of [-1, 1]) Q.push([G.cyl(0.05, 0.05, 1.8, 10), '#5b4a3e', s * 1.52, 1.85, 13]);
        K('#25262a', 0.85, 1.1, 11.95, 0.5, 0.32, 0.04, 0.01); K('#25262a', 0.85, 0.96, 11.95, 0.08, 0.16, 0.06); K('#f4efe4', -0.7, 0.96, 11.75, 0.3, 0.04, 0.22);
        const t = papan('ℹ️ Informasi', '#c43d2f', 3.4, 0.9, 'Ajukan toko, lihat daftar toko'); for (const s of [0, PI]) { const m = gambar(t, 3.4, 0.9); m.position.set(0, 3.2, 13 + (s ? -0.05 : 0.05)); m.rotation.y = s; g.add(m); } K('#5b4a3e', 0, 2.72, 13, 3.5, 0.98, 0.06);
        for (const s of [-1, 1]) { const x = s * 8.6; Q.push([G.cyl(1.9, 2, 0.5, 32), '#e8e0d0', x, 0.25, 14], [G.cyl(1.7, 1.7, 0.05, 32), '#5f8f3f', x, 0.5, 14], [G.cyl(0.13, 0.2, 3.2, 12), '#8a5a38', x, 2.1, 14]); for (const [a, b, c, q] of [[0, 4.1, 0, 1.15], [0.8, 3.7, 0.3, 0.8], [-0.8, 3.8, -0.2, 0.85], [0.1, 3.6, -0.8, 0.8], [-0.2, 3.65, 0.8, 0.8], [0, 4.9, 0, 0.75]]) Q.push([G.ball(q, 14), a ? '#5da23c' : '#7cbc48', x + a, b, 14 + c]); blok(x, 14, 3.9, 3.9); }
        const m = gambar(canvasTex(512, 160, (c, a, b) => { c.fillStyle = '#c43d2f'; c.fillRect(0, 0, a, b); c.fillStyle = '#fff'; c.font = `800 100px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KELUAR', a / 2, b / 2 + 8); }), 3.6, 1.1); m.rotation.set(-PI / 2, 0, PI); m.position.set(0, 0.015, 0.85); g.add(m);
        K('#f4f1ea', 0, 0, (HZ1 + EZ1) / 2, 2.5, 0.02, 0.02);
      }
      if (no === 5) { // atap kaca di atas atrium
        const H = FH - SLAB; for (const b of [[-X, X, 0, HZ0], [-X, -HX, HZ0, EZ1], [HX, X, HZ0, EZ1], [-X, X, EZ1, Z]]) K('#f4f1ea', (b[0] + b[1]) / 2, H, (b[2] + b[3]) / 2, b[1] - b[0], 0.3, b[3] - b[2]);
        for (let x = -HX; x <= HX; x += 3.25) K('#d9d3c6', x, H + 0.1, (HZ0 + EZ1) / 2, 0.14, 0.2, EZ1 - HZ0); for (let z = HZ0; z <= EZ1; z += 3.08) K('#d9d3c6', 0, H + 0.1, z, 2 * HX, 0.2, 0.14); for (let x = -19; x <= 19; x += 4.75) for (const z of [2.6, 5.6, 26, 31]) K('#fffdf2', x, H - 0.05, z, 2, 0.05, 0.28);
      }
      g.add(new THREE.Mesh(merge(Q), r.mat)); if (kaca.length) { const m = new THREE.Mesh(merge(kaca), relMat); m.renderOrder = 2; g.add(m); }
    }
    // eskalator: rangka, kaca samping, pegangan tangan, anak tangga yang bergerak
    const pita = (a, b, tebal) => { const s = new THREE.Shape(), T = [0, DATAR, PJ - DATAR, PJ]; T.forEach((t, i) => s[i ? 'lineTo' : 'moveTo'](t - EX, undak(t) + a)); [...T].reverse().forEach((t) => s.lineTo(t - EX, undak(t) + b)); const g = new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false }); g.translate(0, 0, -tebal / 2); return g; };
    const E = [], EK = []; for (let k = 0; k < 4; k++) { const y = k * FH; E.push([pita(-0.95, -0.32, 3.2), '#e3ded2', 0, y, (HZ1 + EZ1) / 2]); for (const z of [20.27, 21.62, 21.78, 23.13]) { E.push([pita(-0.4, 0.1, 0.14), '#b9b4a8', 0, y, z], [pita(0.92, 1.0, 0.11), '#25262a', 0, y, z]); EK.push([pita(0.1, 0.92, 0.03), '#ffffff', 0, y, z]); } for (const x of [-EX - 0.35, EX + 0.35]) E.push([G.flat(0.7, 0.03, 3.1), '#8f979c', x, y + (x > 0 ? FH : 0) + 0.012, (HZ1 + EZ1) / 2]); }
    { const s = new THREE.Shape(); s.moveTo(-EX, 0); s.lineTo(EX, 0); s.lineTo(EX, FH - 0.95); s.lineTo(-EX + DATAR + 1.6, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 3.1, bevelEnabled: false }); E.push([g, '#f4f1ea', 0, 0, HZ1 + 0.15]); }
    sc.add(new THREE.Mesh(merge(E), r.mat)); { const m = new THREE.Mesh(merge(EK), relMat); m.renderOrder = 2; sc.add(m); }
    r.nTangga = Math.round(PJ / 0.4); const tg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.385, 0.3, 1.16), new THREE.MeshLambertMaterial({ color: '#6f757b' }), r.nTangga * 8); tg.frustumCulled = false; sc.add(tg); r.tangga = tg;
    const kn = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.012, 1.16), new THREE.MeshBasicMaterial({ color: '#f2c53c' }), r.nTangga * 8); kn.frustumCulled = false; sc.add(kn); r.kuning = kn;
    // kabin lift: satu, dipindah ke sisi dan lantai yang dipakai. +z kabin = pintu
    { const k = r.kabin = new THREE.Group(), Q = [], K = (c, x, y, z, w, h, dp) => Q.push([G.flat(w, h, dp), c, x, y + h / 2, z]); K('#8a7a66', 0, -0.05, 0, 2.3, 0.06, 2.3); K('#e9ecec', 0, 2.5, 0, 2.3, 0.06, 2.3); K('#fffdf2', 0, 2.47, 0, 1.4, 0.03, 1.4); K('#cfd6d9', 0, 0, -1.13, 2.3, 2.5, 0.05); K('#a9d0da', 0, 0.95, -1.095, 1.9, 1.3, 0.02);
      for (const s of [-1, 1]) { K('#d9d3c6', s * 1.13, 0, 0, 0.05, 2.5, 2.3); K('#b9713f', s * 1.095, 0.1, 0, 0.02, 0.75, 2.2); K('#c9a765', s * 1.05, 0.95, 0, 0.05, 0.05, 1.9); } K('#c9a765', 0, 0.95, -1.05, 1.9, 0.05, 0.05); K('#c3cacd', 0, 2.38, 1.1, 2.3, 0.14, 0.08); K('#33383d', 1.09, 1, 0.7, 0.03, 0.75, 0.3); for (let i = 0; i < 6; i++) K('#ffd76a', 1.07, 1.06 + i * 0.11, 0.7, 0.02, 0.07, 0.07);
      k.add(new THREE.Mesh(merge(Q), r.mat)); r.layar = canvasTex(256, 96, () => {}); const m = gambar(r.layar, 0.72, 0.27); m.position.set(0, 2.22, 1.03); m.rotation.y = PI; k.add(m); r.pKabin = [-1, 1].map((q) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.4, 0.05), R0.baja); p.position.set(q * 0.57, 1.2, 1.1); k.add(p); return [p, q]; }); k.visible = false; sc.add(k); }
    // orang
    r.ch = d.makeChar(d.WARGA); d.applyLook(r.ch, d.look()); r.ch.group.rotation.order = 'YXZ'; sc.add(r.ch.group);
    r.meja = d.makeChar({ shirt: '#c43d2f', sleeve: 'long', style: 'hijab', scarf: '#f0c9a8', pants: '#3d4658', skin: '#d9a070', build: { h: 0.94, w: 1 } }); r.meja.group.position.set(0, 0.015, 12.75); r.meja.group.rotation.y = PI; sc.add(r.meja.group);
    r.tamu = []; const orang = (o) => { const c = d.makeChar(d.randomPerson(Math.random)); sc.add(c.group); r.tamu.push({ c, h: 0, spd: 0, i: 0, tunggu: 0, macet: 0, esk: null, ...o }); };
    for (let f = 1; f <= 5; f++) for (let i = 0; i < 3; i++) { const luar = i % 2, a = luar ? 18.4 : 16.4, z0 = luar ? 3.6 : 5.4, z1 = luar ? 29.4 : 27, J = [[-a, z0], [-a, z1], [a, z1], [a, z0]]; if (luar) J.reverse(); const m = (i * 2 + f) % 4; orang({ f, x: J[m][0], z: J[m][1], jalur: J, i: (m + 1) % 4, v: 1.05 + i * 0.12 }); }
    for (let f = 1; f <= 4; f++) orang({ f, x: -7.4, z: 25.6 + f * 0.3, v: 1.15, k: f, naik: true, jalur: [[-7.4, NAIK], [-EX - 0.2, NAIK]] });
    return r;
  }

  function gerakTangga(r) {
    const n = r.nTangga, M4 = new THREE.Matrix4(), fase = (r.T * 0.75) % 0.4; let i = 0;
    for (let k = 0; k < 4; k++) for (const naik of [1, 0]) for (let q = 0; q < n; q++, i++) { const s = (q * 0.4 + (naik ? fase : 0.4 - fase)) % PJ, y = k * FH + undak(s), z = naik ? NAIK : TURUN; r.tangga.setMatrixAt(i, M4.makeTranslation(s - EX, y - 0.15, z)); r.kuning.setMatrixAt(i, M4.makeTranslation(s - EX - 0.17, y + 0.004, z)); }
    r.tangga.instanceMatrix.needsUpdate = r.kuning.instanceMatrix.needsUpdate = true;
  }
  // majukan orang di eskalator; true = sudah turun di ujung
  function numpang(o, dt, v) {
    const e = o.esk; e.s += (e.naik ? 1 : -1) * v * dt; o.z = lerp(o.z, e.naik ? NAIK : TURUN, min(1, 6 * dt)); const s = clamp(e.s, 0, PJ); o.x = s - EX; o.y = (e.k - 1) * FH + undak(s); o.h += sudut((e.naik ? PI / 2 : -PI / 2) - o.h) * min(1, 8 * dt);
    if (e.naik ? e.s >= PJ + 0.45 : e.s <= -0.45) { o.x = e.s - EX; o.f = e.naik ? e.k + 1 : e.k; o.y = (o.f - 1) * FH; o.esk = null; return true; } o.x = e.s - EX; return false;
  }

  /* ---------- masuk dan keluar ---------- */
  M.masuk = (f = 1, u = 0) => {
    if (M.inside || TOKO.inside) return; if (!P.onBike) { P.pos.x = M.pintu[0]; P.pos.z = M.pintu[1]; } R = M.inside = bangun(); // badan pemain menunggu di pintu mall, jadi kota di sekitarnya sudah termuat saat ke rooftop
    isiUnit(); R.lama = [cam.pitch, cam.dist, cam.yaw, d.camera.fov]; cam.yaw = 0; cam.pitch = 0.2; cam.dist = 6.5;
    if (u) M.ke(f, u); d.releaseInput(); document.body.classList.add('inShop', 'inMall'); show('mallHud'); judul(); d.sfx('whoosh', 0.5); M.muat();
  };
  M.keluar = () => {
    if (!M.inside) return; turun(); show('mlLift', false); [cam.pitch, cam.dist] = R.lama; buang(R.sc); R = M.inside = null; document.body.classList.remove('inShop', 'inMall'); show('mallHud', false); show('mlDaftar', false); d.releaseInput();
    P.pos.x = M.pintu[0]; P.pos.z = M.pintu[1]; P.heading = M.pintu[2]; cam.yaw = P.heading + 2.5; sup = true;
  };
  M.ke = (f, u) => { const U = PETAK[u - 1]; if (!U || !R) return; turun(); R.lf = null; R.kabin.visible = false; const [x, z] = U.ke(0, 2.6); R.f = f; R.y = (f - 1) * FH; R.esk = null; R.x = x; R.z = z; R.h = U.ry + PI; cam.yaw = R.h; R.tx = null; judul(); };
  M.antar = async (t) => { if (!M.inside) M.masuk(t.lantai, t.unit); else M.ke(t.lantai, t.unit); await buka(t); };
  const judul = () => { $('mlJudul').textContent = R.f > 5 ? 'Rooftop' : `Lantai ${R.f} · ${namaLantai(R.f)}`; };

  /* ---------- lift ---------- */
  function layar(r, n) { if (r.layarN === n) return; r.layarN = n; const c = r.layar.image, g = c.getContext('2d'); g.fillStyle = '#16181b'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ff9d3c'; g.font = `800 ${n > 5 ? 54 : 84}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n > 5 ? 'ROOFTOP' : String(n), c.width / 2, c.height * 0.55, c.width - 20); r.layar.needsUpdate = true; }
  function pilihLift(s) {
    d.releaseInput(); $('mlLiftRows').innerHTML = [6, 5, 4, 3, 2, 1].map((f) => `<button class="full${f === R.f ? ' ghost' : ''}" data-f="${f}"${f === R.f ? ' disabled' : ''}>${f > 5 ? '🌇 Rooftop' : `${esc(lt(f).ikon)} Lantai ${f} · ${esc(namaLantai(f))}`}${f === R.f ? ' (kamu di sini)' : ''}</button>`).join('');
    for (const b of $('mlLiftRows').querySelectorAll('button')) b.onclick = () => { show('mlLift', false); naikLift(s, +b.dataset.f); }; show('mlLift');
  }
  function naikLift(s, ke) {
    const r = R; if (!r || r.lf || r.esk || ke === r.f) return; const dari = r.f; if (dari > 5) { turun(); r.x = s * LIFT.x; r.z = LIFT.z; r.y = 5 * FH; r.h = -s * PI / 2; }
    r.lf = { s, dari, ke, t: 0, fase: dari > 5 ? 'jalan' : 'datang', x: r.x, z: r.z }; r.kabin.visible = true; r.kabin.position.set(s * LIFT.x, (dari - 1) * FH, LIFT.z); r.kabin.rotation.y = -s * PI / 2; layar(r, dari); d.sfx('whoosh', 0.3);
  }
  M.lift = naikLift;
  // urutan: datang ke depan pintu, masuk, pintu menutup, jalan, pintu membuka, keluar
  function langkahLift(r, dt) {
    const f = r.lf, s = f.s, mulus = (k) => k * k * (3 - 2 * k), depan = s * (X - 1.5); f.t += dt; let v = 0;
    const jalanKe = (x, z, lama, lanjut) => { const k = min(1, f.t / lama), a = x - f.x, b = z - f.z, D = hypot(a, b); r.x = lerp(f.x, x, k); r.z = lerp(f.z, z, k); if (D > 0.1) { r.h += sudut(atan2(a, b) - r.h) * min(1, 10 * dt); v = D / lama; } if (k >= 1) ganti(lanjut); };
    const ganti = (fase) => { f.fase = fase; f.t = 0; f.x = r.x; f.z = r.z; };
    if (f.fase === 'datang') jalanKe(depan, LIFT.z, 0.7, 'masuk');
    else if (f.fase === 'masuk') jalanKe(s * LIFT.x, LIFT.z, 1.1, 'tutup');
    else if (f.fase === 'tutup') { r.h += sudut(-s * PI / 2 - r.h) * min(1, 8 * dt); if (f.t > 0.9) ganti('jalan'); }
    else if (f.fase === 'jalan') { const lama = 0.7 + 0.45 * abs(f.ke - f.dari), k = min(1, f.t / lama), y = lerp(f.dari - 1, f.ke - 1, mulus(k)); r.y = y * FH; r.h = -s * PI / 2; layar(r, Math.round(y) + 1); if (k >= 1) { r.f = f.ke; d.sfx('coin', 0.4); judul(); if (f.ke > 5) return naikAtap(s); ganti('buka'); } }
    else if (f.fase === 'buka') { if (f.t > 0.6) ganti('keluar'); }
    else { jalanKe(s * (X - 2.4), LIFT.z, 1.1, 'habis'); if (f.fase === 'habis') { r.lf = null; r.kabin.visible = false; r.tx = null; cam.yaw = -s * 0.6; } }
    r.kabin.position.y = r.y; return v;
  }
  function pintuLift(r, dt) {
    const f = r.lf, buka = f && ['datang', 'masuk', 'buka', 'keluar'].includes(f.fase), kini = buka ? r.f : 0;
    for (const L of r.lt) for (const s of [-1, 1]) { const P = L.lift[s], mau = buka && L.no === kini && s === f.s ? 1 : 0; if (P.buka === mau) continue; P.buka = clamp(P.buka + (mau ? 1 : -1) * 2 * dt, 0, 1); for (const [p, q] of P.p) p.position.z = LIFT.z + q * (0.5 + P.buka * 0.97); }
    r.kb = clamp((r.kb ?? 0) + (buka ? 1 : -1) * 2 * dt, 0, 1); for (const [p, q] of r.pKabin) p.scale.x = 1 - r.kb * 0.97, p.position.x = q * (0.57 + r.kb * 0.55);
  }

  /* ---------- rooftop: pemain berdiri di kota yang asli, di atap gedung ---------- */
  const F = ATAP.F;
  function naikAtap(s) {
    const r = R; r.lf = null; r.kabin.visible = false; r.f = 6; M.diAtap = true; const sisi = -s, [x, z] = F.ke(sisi * (ATAP.lift - 2.6), ATAP.liftZ); // kanan di dalam mall = kiri kalau dilihat dari depan gedung
    r.x = x; r.z = z; r.y = ATAP.y; r.h = F.h + (sisi > 0 ? -PI / 2 : PI / 2); r.tx = null; cam.yaw = F.h + PI + sisi * 0.5; cam.pitch = 0.16; cam.dist = 7; d.scene.add(r.ch.group); r.kabut = [d.scene.fog.near, d.scene.fog.far]; d.scene.fog.near = 120; d.scene.fog.far = 330;
    if (!M.tamuAtap) { const W = (o) => { const c = d.makeChar(d.randomPerson(Math.random)); M.tamuAtap.push({ c, spd: 0, h: 0, i: 0, ...o }); }; M.tamuAtap = [];
      for (const [a, b] of [[-15.2, 1], [-23.6, -1], [15.4, 1], [25.6, -1]]) W({ x: a, z: -1.75, hadap: 0, diam: 1 }); // melihat pemandangan dari pagar depan
      for (const [x0, x1, z0, z1, v] of [[-12, 12, -40.5, -19.1, 1], [-13, 13, -41.5, -19.1, 1], [-12, 12, -40.5, -19.1, 1]]) { const J = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; const m = M.tamuAtap.length % 4; W({ x: J[m][0], z: J[m][1], jalur: J, i: (m + 1) % 4, v: 1.1 }); } }
    for (const o of M.tamuAtap) d.scene.add(o.c.group); judul();
  }
  function turun() { if (!M.diAtap) return; M.diAtap = false; const r = R; for (const L of r.lt) L.g.visible = true; r.sc.add(r.ch.group); for (const o of M.tamuAtap) d.scene.remove(o.c.group); [d.scene.fog.near, d.scene.fog.far] = r.kabut; d.camera.fov = r.lama[3]; d.camera.updateProjectionMatrix(); r.tx = null; }
  const dorong = (a, b, q = 0.35) => { // keluarkan titik dari benda padat di atap
    a = clamp(a, -ATAP.x + q, ATAP.x - q); b = clamp(b, ATAP.z0 + q, ATAP.z1 - q);
    for (const [x0, x1, z0, z1] of ATAP.solid) if (a > x0 - q && a < x1 + q && b > z0 - q && b < z1 + q) { const p = [a - x0 + q, x1 + q - a, b - z0 + q, z1 + q - b], m = min(...p); if (m === p[0]) a -= m; else if (m === p[1]) a += m; else if (m === p[2]) b -= m; else b += m; }
    for (const [x, z, R1] of ATAP.bulat) { const D = hypot(a - x, b - z) || 1e-3, m = R1 + q; if (D < m) { a = x + (a - x) / D * m; b = z + (b - z) / D * m; } } return [a, b];
  };
  function renderAtap(r, dt, v, arah, tahan) {
    if (v) { r.h += sudut(arah - r.h) * min(1, 12 * dt); const [a, b] = dorong(...F.dari(r.x + sin(arah) * v * dt, r.z + cos(arah) * v * dt)); [r.x, r.z] = F.ke(a, b); }
    r.y = ATAP.y; r.spd = lerp(r.spd, v, min(1, 10 * dt)); r.ch.group.position.set(r.x, r.y, r.z); r.ch.group.rotation.set(0, r.h, 0); d.animChar(r.ch, r.spd, dt); const [pa, pb] = F.dari(r.x, r.z);
    for (const o of M.tamuAtap) {
      let v = 0; const lain = M.tamuAtap.some((q) => { if (q === o) return false; const a = q.x - o.x, b = q.z - o.z, D = hypot(a, b); return D < 1 && a * sin(o.h) + b * cos(o.h) > 0.3 * D; }) || (() => { const a = pa - o.x, b = pb - o.z, D = hypot(a, b); return D < 1 && a * sin(o.h) + b * cos(o.h) > 0.3 * D; })();
      if (o.jalur && !lain) { const [x, z] = o.jalur[o.i], a = x - o.x, b = z - o.z, D = hypot(a, b); if (D < 0.15) o.i = (o.i + 1) % o.jalur.length; else { v = o.v; o.h += sudut(atan2(a, b) - o.h) * min(1, 6 * dt); const m = min(D, v * dt); o.x += a / D * m; o.z += b / D * m; } } else if (o.diam) o.h = o.hadap;
      const [x, z] = F.ke(o.x, o.z); o.spd = lerp(o.spd, v, min(1, 8 * dt)); o.c.group.position.set(x, ATAP.y, z); o.c.group.rotation.set(0, F.h + o.h, 0); d.animChar(o.c, o.spd, dt);
    }
    let n = null; if (!tahan) for (const s of [-1, 1]) if (hypot(pa - s * (ATAP.lift - 2.4), pb - ATAP.liftZ) < 1.7) n = R.LF[-s]; dekat(r, n);
    // kamera: berhenti di depan benda yang lebih tinggi dari garis pandang, dan tidak turun ke bawah lantai atap
    cam.pitch = clamp(cam.pitch, -0.12, 1); cam.dist = clamp(cam.dist, 3, 16); const k = min(1, 9 * dt); if (r.tx == null) { r.tx = r.x; r.ty = r.y; r.tz = r.z; } r.tx = lerp(r.tx, r.x, k); r.ty = r.y; r.tz = lerp(r.tz, r.z, k);
    const cp = cos(cam.pitch), dx = -sin(cam.yaw) * cp, dy = sin(cam.pitch), dz = -cos(cam.yaw) * cp, ay = r.ty + 1.55; let D = 0.6;
    for (; D < cam.dist; D += 0.15) { const [a, b] = F.dari(r.tx + dx * D, r.tz + dz * D), h = ay + dy * D - ATAP.y; if (h < 0.3 || h < 3 && b < -43.2 || ATAP.solid.some(([x0, x1, z0, z1, t]) => t > 1.2 && h < t + 0.2 && a > x0 - 0.25 && a < x1 + 0.25 && b > z0 - 0.25 && b < z1 + 0.25) || ATAP.bulat.some(([x, z, q, t]) => h < t + 0.3 && hypot(a - x, b - z) < q + 0.2)) break; }
    const C = d.camera; C.position.set(r.tx + dx * D, ay + dy * D, r.tz + dz * D); C.fov = C.aspect < 1 ? 66 : 55; C.updateProjectionMatrix(); C.lookAt(r.tx, ay, r.tz); r.ch.group.visible = D > 1.1; d.langit.position.set(C.position.x, 0, C.position.z); renderer.render(d.scene, C);
  }
  const dekat = (r, n) => { if (n !== r.dekat) { r.dekat = n; if (n) $('mlDekat').firstChild.textContent = n.lift ? 'Naik lift ' : n === 'info' ? 'Tanya informasi ' : n === 'perabot' ? 'Lihat Dolan Perabot ' : n.t ? `Masuk ${n.t.name} ` : `Ajukan unit ${kodeUnit(r.f, n.u)} `; } show('mlDekat', !!n); };
  async function buka(t) { const r = R; show('mallHud', false); await TOKO.enter(t); if (!TOKO.inside && R === r) show('mallHud'); }
  M.kembali = () => { if (!M.inside) return false; document.body.classList.add('inShop', 'inMall'); show('mallHud'); cam.yaw = R.h = R.h + PI; cam.pitch = 0.2; cam.dist = 6.5; R.tx = null; return true; }; // keluar dari toko penyewa: kembali ke lorong
  M.update = () => { const D = hypot(P.pos.x - M.pintu[0], P.pos.z - M.pintu[1]); if (D > 1.6) sup = false; else if (D < 1.2 && !sup && !P.onBike && P.pos.y < 2) M.masuk(); };

  /* ---------- tiap frame ---------- */
  M.render = (dt) => {
    const r = R, tahan = d.sibuk(); r.T += dt; pintuLift(r, dt); if (!M.diAtap) gerakTangga(r);
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y; ix = clamp(ix, -1, 1); iy = clamp(iy, -1, 1); if (tahan) ix = iy = 0;
    const mag = min(1, hypot(ix, iy)), lari = keys.ShiftLeft || keys.ShiftRight || d.running(); let v = mag > 0.08 ? (lari ? 5.6 : 3.2) * max(mag, 0.5) : 0, jalan = v;
    const sy = sin(cam.yaw), cy = cos(cam.yaw), arah = atan2(sy * iy - cy * ix, cy * iy + sy * ix);
    if (M.diAtap) return renderAtap(r, dt, v, arah, tahan);
    if (r.lf) { jalan = langkahLift(r, dt) || 0; if (M.diAtap) return renderAtap(r, dt, 0, 0, true); }
    else if (r.esk) { const maju = v ? cos(arah - (r.esk.naik ? PI / 2 : -PI / 2)) : 0; jalan = maju > 0.3 ? 1.5 : 0; if (numpang(r, dt, 1.5 + jalan)) judul(); }
    else if (v) {
      r.h += sudut(arah - r.h) * min(1, 12 * dt); r.x += sin(arah) * v * dt; r.z += cos(arah) * v * dt;
      if (r.f < 5 && abs(r.z - NAIK) < 0.55 && r.x > -EX - 0.45 && r.x < -EX + 0.4 && sin(arah) > 0.3) r.esk = { k: r.f, naik: true, s: r.x + EX }; else if (r.f > 1 && abs(r.z - TURUN) < 0.55 && r.x < EX + 0.45 && r.x > EX - 0.4 && sin(arah) < -0.3) r.esk = { k: r.f - 1, naik: false, s: r.x + EX };
    }
    if (!r.esk && !r.lf) {
      r.x = clamp(r.x, -X + 0.65, X - 0.65); r.z = clamp(r.z, 0.45, Z - 0.65); r.y = (r.f - 1) * FH;
      for (const [x0, x1, z0, z1] of r.lt[r.f - 1].solid) { const q = 0.35; if (r.x > x0 - q && r.x < x1 + q && r.z > z0 - q && r.z < z1 + q) { const a = r.x - x0 + q, b = x1 + q - r.x, c = r.z - z0 + q, e = z1 + q - r.z, m = min(a, b, c, e); if (m === a) r.x -= a; else if (m === b) r.x += b; else if (m === c) r.z -= c; else r.z += e; } }
    }
    r.spd = lerp(r.spd, jalan, min(1, 10 * dt)); r.ch.group.position.set(r.x, r.y, r.z); r.ch.group.rotation.y = r.h; d.animChar(r.ch, r.spd, dt);
    // pengunjung
    for (const o of r.tamu) {
      if (o.y == null) o.y = (o.f - 1) * FH; let v = 0;
      const hx = sin(o.h), hz = cos(o.h), depan = (q) => { const a = q.x - o.x, b = q.z - o.z, D = hypot(a, b); return abs((q.y ?? 0) - o.y) < 1.5 && D < 0.95 && a * hx + b * hz > 0.25 * D; }, halang = depan(r) || r.tamu.some((q) => q !== o && depan(q));
      if (o.esk) { if (numpang(o, dt, 0.75)) { const f = o.f, atas = f === o.k + 1; o.i = 0; o.jalur = atas ? [[7.6, NAIK], [9 + o.k * 0.5, 25], [9.5, 31.6], 0, [7.9, 25], [7.6, TURUN], [EX + 0.2, TURUN]] : [[-7.6, TURUN], [-9.4, 25], [-9.8, 31.4], 0, [-7.4, 26], [-7.6, NAIK], [-EX - 0.2, NAIK]]; } }
      else if (o.tunggu > 0) o.tunggu -= dt;
      else if (halang && (o.macet += dt) < 2.5) { /* menunggu orang di depannya lewat */ }
      else {
        if (!halang) o.macet = 0; const j = o.jalur[o.i];
        if (j === 0) { o.tunggu = 3 + Math.random() * 5; o.i++; }
        else { const a = j[0] - o.x, b = j[1] - o.z, D = hypot(a, b), w = atan2(a, b); if (D < 0.12) { o.i++; if (o.i >= o.jalur.length) { if (o.k) { o.i = o.jalur.length - 1; const naik = o.f === o.k; if (!r.tamu.some((q) => q.esk && q.esk.k === o.k && q.esk.naik === naik && abs(q.x - o.x) < 1)) o.esk = { k: o.k, naik, s: o.x + EX }; } else o.i = 0; } } else { v = o.v; o.h += sudut(w - o.h) * min(1, 7 * dt); const m = min(D, v * dt); o.x += a / D * m; o.z += b / D * m; } }
      }
      const tampak = abs(o.y - r.y) < FH * 1.3; o.c.group.visible = tampak; o.spd = lerp(o.spd, v, min(1, 8 * dt)); if (tampak) { o.c.group.position.set(o.x, o.y, o.z); o.c.group.rotation.y = o.h; d.animChar(o.c, o.spd, dt); }
    }
    r.meja.group.visible = r.f < 3; if (r.meja.group.visible) d.animChar(r.meja, 0, dt);
    // yang ada di dekat pemain
    let n = null; if (!r.esk && !r.lf && !tahan) { let bd = 1.7; for (const p of r.lt[r.f - 1].pintu) { const D = hypot(p.x - r.x, p.z - r.z); if (D < bd) { bd = D; n = p; } } if (!n && r.f === 1 && hypot(r.x, r.z - 13) < 3) n = 'info'; if (!n && r.f === 4 && hypot(r.x, r.z - 31.2) < 1.7) n = 'perabot'; if (!n) for (const s of [-1, 1]) if (hypot(r.x - s * (X - 1.3), r.z - LIFT.z) < 1.8) n = r.LF[s]; }
    dekat(r, n);
    // kamera di belakang pemain, berhenti sebelum menembus dinding atau pelat lantai
    if (r.esk) cam.yaw += sudut((r.esk.naik ? 0.75 : -0.75) - cam.yaw) * min(1, 2.5 * dt); // di eskalator kamera pindah ke sisi atrium, supaya tidak terjepit pelat lantai
    cam.pitch = clamp(cam.pitch, -0.05, 0.75); cam.dist = clamp(cam.dist, 3, 11); const k = min(1, 9 * dt); if (r.tx == null) { r.tx = r.x; r.ty = r.y; r.tz = r.z; } r.tx = lerp(r.tx, r.x, k); r.ty = lerp(r.ty, r.y, k); r.tz = lerp(r.tz, r.z, k);
    const cp = cos(cam.pitch), dx = -sin(cam.yaw) * cp, dy = sin(cam.pitch), dz = -cos(cam.yaw) * cp, ay = r.ty + 1.55; let D = 0.6; for (; D < cam.dist; D += 0.15) { const x = r.tx + dx * D, y = ay + dy * D, z = r.tz + dz * D; if (abs(x) > X - 0.7 || z < 0.45 || z > Z - 0.7 || y > 5 * FH - SLAB - 0.3) break; const p = ((y % FH) + FH) % FH; if ((p > FH - SLAB - 0.3 || p < 0.25) && !berlubang(x, z)) break; }
    r.c.position.set(r.tx + dx * D, ay + dy * D, r.tz + dz * D); r.c.lookAt(r.tx, ay, r.tz); r.ch.group.visible = D > 1.1; r.c.aspect = d.camera.aspect; r.c.fov = r.c.aspect < 1 ? 68 : 58;
    if (r.lf) { const s = r.lf.s, dalam = !['datang', 'masuk'].includes(r.lf.fase); r.ch.group.visible = true; for (const L of r.lt) L.g.visible = r.lf.fase !== 'jalan'; // pelat lantai tidak boleh lewat di dalam kabin; di dalam kabin kamera di sudut belakang, melihat pintu dan angka lantai
      if (dalam) { r.c.position.set(s * (LIFT.x + 0.98), r.y + 2.2, LIFT.z + 0.95); r.c.lookAt(s * (X - 0.6), r.y + 1.35, LIFT.z - 0.3); r.c.fov = 82; } else { r.c.position.set(s * (X - 5.2), r.y + 2.5, LIFT.z + 1.6); r.c.lookAt(s * X, r.y + 1.2, LIFT.z); } } r.c.updateProjectionMatrix(); renderer.render(r.sc, r.c);
    if (r.z > 2) r.masuk = true; if (r.masuk && r.f === 1 && !r.esk && r.z < 0.8 && abs(r.x) < 2.2) M.keluar();
  };
  const aksi = () => { const n = R?.dekat; if (!n || d.sibuk()) return; if (n.lift) pilihLift(n.lift); else if (n === 'info') daftar(); else if (n === 'perabot') d.perabot(); else if (n.t) { cam.yaw = R.h; buka(n.t); } else d.ajukan(R.f, n.u); };
  M.key = (e) => { if (!M.inside) return false; if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat && e.target?.tagName !== 'BUTTON') aksi(); return true; };
  $('mlDekat').onclick = aksi; $('mlKeluar').onclick = M.keluar; $('mlToko').onclick = () => { if (!d.sibuk()) d.lapak(); }; $('mlCari').onclick = () => daftar();

  /* ---------- daftar toko per lantai ---------- */
  function daftar() {
    if (d.sibuk()) return; d.releaseInput();
    $('mdRows').innerHTML = M.lantai.map((l) => { const isi = M.tenant.filter((t) => t.lantai === l.no), k = PETAK.find((U) => U.n <= l.unit && !penyewa(l.no, U.n));
      return `<h3>${esc(l.ikon)} Lantai ${l.no} · ${esc(l.nama)}</h3>` + (isi.map((t) => `<div class="cRow"><span class="ic">${esc(l.ikon)}</span><div><b>${esc(t.name)}</b><br><span class="muted">Unit ${kodeUnit(t.lantai, t.unit)}${t.category ? ' · ' + esc(t.category) : ''}</span></div><div class="cBtns"><button data-l="${l.no}" data-u="${t.unit}">Ke sana</button></div></div>`).join('') || '<p class="muted">Belum ada toko.</p>') + (k ? `<button class="ghost full" data-l="${l.no}" data-u="${k.n}">Lihat unit kosong (${l.unit - isi.length})</button>` : ''); }).join('');
    for (const b of $('mdRows').querySelectorAll('button')) b.onclick = () => { show('mlDaftar', false); M.ke(+b.dataset.l, +b.dataset.u); }; show('mlDaftar');
  }
  M.ruang = () => R; M.PETAK = PETAK;
  return M;
}
