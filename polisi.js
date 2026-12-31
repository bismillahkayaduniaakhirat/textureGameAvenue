/* =========================================================
   Dolan Kediri - razia helm dan kejaran Pak Pol.
   Papan razia pindah tiap jam ke salah satu dari tiga jalan besar yang jauh dari toko. Yang lewat naik motor
   terbuka tanpa helm sambil ngebut dikejar; yang berhenti baik-baik dapat stempel. Tidak ada koin yang hilang,
   motor tidak disita, tidak ada senjata. Kejaran hanya terlihat oleh pemain itu sendiri.
   ========================================================= */
const { PI, sin, cos, min, max, hypot, floor } = Math;
export const RAZIA = [['Jl. Brawijaya', -599, -614], ['Jl. Joyoboyo', 778, -389], ['Jl. Diponegoro', 84, -935]];
// seragam umum, sengaja tanpa lambang dan pangkat
export const PAKPOL = { shirt: '#c9b48a', bottom: 'long', pants: '#5a4a36', shoes: '#1d1f22', hat: 'helmet', hatCol: '#f2f2ee', moustache: true };
const CERAMAH = ['Kepala itu cuma satu, Dik. Tidak ada cicilannya.', 'Helm itu bukan hiasan spion.', 'Rambut rusak bisa disisir. Kepala tidak.', 'Dekat atau jauh, aspalnya sama kerasnya.'];
const TERIAK = ['Helmnya mana, Dik?', 'Minggir dulu, Dik!', 'Saya cuma mau ngomong sebentar!', 'Pelan-pelan! Motor saya belum lunas!'];
const TERIAK2 = ['Dik! Dom... pet...!', 'Berhenti! Ini lho! Ininya!', 'Dik! Jatuh! Anumu jatuh!', 'Saya tidak marah! Saya bawa sesuatu!'];
const JAUH = 120, LAMA = 75, PINJAM = 300;

export function createPolisi(d) {
  const { THREE, scene, P, JENIS, G, mesh, canvasTex, freeAt, onRoad, edgesNear, agentPos, groundY, makeChar, animChar, dudukkan, jalankan, tumpu, MIRING, toast, say, emotePose, showEmote } = d;
  const S = { pinjam: 0 }, pick = (a) => a[(Math.random() * a.length) | 0];
  let papan = null, pos = null, ke = -1, cek = 0, T = 0, K = null, jejak = [], S0 = 0, siap = false, diam = 0, sudah = false, pergi = 0, O = null;

  /* ---------- Pak Pol: satu orang dan satu motor ---------- */
  const petugas = () => { if (O) return O; const c = makeChar(PAKPOL), g = JENIS.laki.buat('#f1f1ec'); O = { c, g, x: 0, z: 0, h: 0, v: 0, naik: false, ada: false }; scene.add(c.group, g); c.group.visible = g.visible = false; return O; };
  const sembunyi = () => { if (O) { O.ada = false; O.c.group.visible = O.g.visible = false; } };

  /* ---------- papan razia ---------- */
  function buatPapan() {
    const g = new THREE.Group(), muka = new THREE.MeshLambertMaterial({ map: canvasTex(512, 320, (c) => {
      c.fillStyle = '#f6c21c'; c.fillRect(0, 0, 512, 320); c.lineWidth = 14; c.strokeStyle = '#1d1f22'; c.strokeRect(14, 14, 484, 292); c.fillStyle = '#1d1f22'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 92px "Baloo 2", sans-serif'; c.fillText('RAZIA HELM', 256, 112); c.font = '700 46px "Baloo 2", sans-serif'; c.fillText('Pelan dulu, ya', 256, 218); }) });
    const p = [[G.box(1.94, 1.24, 0.05, 0.02), '#1d1f22', 0, 1.62, 0]]; for (const s of [-1, 1]) p.push([G.cyl(0.03, 0.03, 2.2, 8), '#8d929a', s * 0.8, 1.1, 0], [G.box(0.08, 0.05, 0.9, 0.02), '#8d929a', s * 0.8, 0.03, 0]);
    g.add(mesh(p)); for (const s of [0, PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.18), muka); m.position.set(0, 1.62, s ? -0.03 : 0.03); m.rotation.y = s; g.add(m); }
    const k = mesh([-1, 1].flatMap((s) => [[G.cyl(0.04, 0.17, 0.62, 14), '#e8602c', s * 1.35, 0.33, 0], [G.cyl(0.1, 0.125, 0.12, 14), '#fbf6ea', s * 1.35, 0.36, 0], [G.box(0.4, 0.04, 0.4, 0.02), '#e8602c', s * 1.35, 0.02, 0]])); g.add(k);
    scene.add(g); return g;
  }
  // papan, petugas dan motornya berjajar di tepi jalan; titik yang tertutup bangunan dilewati
  function pasang(i) {
    const [nama, x, z] = RAZIA[i], es = edgesNear(5, 0, 90, x, z).filter((e) => e.L > 24).sort((a, b) => hypot(a.mx - x, a.mz - z) - hypot(b.mx - x, b.mz - z));
    for (const e of es) for (let n = 0; n < e.L / 2; n++) { // dari tengah ruas ke ujungnya; jalan dua arah dicoba di kedua sisi
      const q = e.L / 2 + (n % 4 < 2 ? 1 : -1) * floor(n / 4) * 4, from = e.one ? (e.one < 0 ? e.b : e.a) : n % 2 ? e.b : e.a; if (q < 9 || q > e.L - 9) continue;
      const di = (t, off) => agentPos({ e, from, s: q + t }, e.w / 2 + off), A = di(0, 1.65), B = di(3.4, 1.1), C = di(6.6, 0.8);
      if (![[A, 0.9], [B, 0.45], [C, 0.6]].every(([p, r]) => freeAt(p[0], p[1], r) && !onRoad(p[0], p[1], 0.1))) continue;
      papan ||= buatPapan(); papan.position.set(A[0], groundY(A[0], A[1]), A[1]); papan.rotation.y = A[2];
      pos = { x: A[0], z: A[1], h: A[2], nama, jalan: agentPos({ e, from, s: q }, 0), orang: B, motor: C }; ke = i; siap = false; sudah = false; parkir(); return true;
    }
    return false;
  }
  function parkir() { if (!pos) return; const o = petugas(); Object.assign(o, { ada: true, naik: false, kaki: null, v: 0, x: pos.orang[0], z: pos.orang[1], h: pos.h + PI, mx: pos.motor[0], mz: pos.motor[1], mh: pos.h }); }

  /* ---------- kejaran: Pak Pol mengikuti jejak pemain, jadi tidak pernah menembus rumah ---------- */
  const total = () => (jejak.length ? jejak[jejak.length - 1][2] : 0);
  const catat = () => { const n = jejak[jejak.length - 1]; if (!n) { jejak.push([P.pos.x, P.pos.z, 0]); return; } const D = hypot(P.pos.x - n[0], P.pos.z - n[1]); if (D > 25) { jejak = [[P.pos.x, P.pos.z, 0]]; if (K) selesai('hilang'); } else if (D > 1.2) { jejak.push([P.pos.x, P.pos.z, n[2] + D]); if (jejak.length > 500) jejak.splice(0, 120); } };
  const diJejak = (s) => { let i = jejak.length - 1; while (i > 0 && jejak[i - 1][2] > s) i--; const b = jejak[i], a = jejak[i - 1] || b, L = b[2] - a[2], t = L > 0 ? min(1, max(0, (s - a[2]) / L)) : 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, L > 0 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : null]; };
  function kejar(o = {}) {
    if (K) return; const q = petugas();
    if (o.misi) S0 = max(jejak[0]?.[2] || 0, total() - 45); else { const x = q.mx, z = q.mz; jejak = [[x, z, 0], [P.pos.x, P.pos.z, hypot(P.pos.x - x, P.pos.z - z)]]; S0 = 0; }
    const [x, z, h] = diJejak(S0 + 0.1); Object.assign(q, { ada: true, naik: true, x, z, h: h ?? q.h, v: o.misi ? d.laju() : 4 }); K = { ...o, t: 0, diam: 0, jauh: 0, teriak: 2.5, s: S0 }; pergi = 0;
    if (!o.misi) toast('Pak Pol: "Helmnya mana, Dik?" Berhenti baik-baik, atau kabur.', 4000);
  }
  function selesai(hasil) {
    const k = K; if (!k) return; K = null; pergi = 30; siap = false; sudah = true; if (O) O.v = 0; if (hasil === 'hilang') sembunyi();
    if (k.misi) return k.selesai?.(hasil);
    if (hasil === 'lolos') toast('Pak Pol kehabisan bensin. Beli helm, yuk, sebelum beliau isi lagi.', 4500);
    else if (hasil === 'ngopi') toast('Pak Pol ikut ngopi, lalu lupa.', 3800);
    else if (hasil === 'tangkap') nasihat(k.t < 12);
  }
  function nasihat(baik) { say([pick(CERAMAH), 'Ini, pakai helm saya dulu. Lima menit. Warnanya memang begitu.'], 'Pak Pol', () => { pinjami(); if (baik) stempel(); }); }
  function stempel() { d.teladan(); }
  function pinjami() { S.pinjam = PINJAM; d.pinjam(true); toast('Dipinjami helm kuning selama 5 menit. Modelnya jangan dibahas.', 4200); }

  // misi "Dikejar Pak Pol": mulai kalau ada jejak cukup panjang, jadi beliau datang dari belakang dan tidak muncul di depan mata
  S.siapKejar = () => { if (S.panjangJejak() < 40 || d.laju() < 4) return false; const [x, z] = diJejak(max(jejak[0][2], total() - 45)); return hypot(x - P.pos.x, z - P.pos.z) > 25; };
  S.laju = () => d.laju();
  S.susul = () => { // jalan kaki menyusul lewat jejak yang sama
    const q = petugas(), s = max(jejak[0]?.[2] || 0, total() - 18), [x, z, h] = diJejak(s); Object.assign(q, { ada: true, naik: false, kaki: s, x, z, h: h ?? P.heading, v: 0, mx: 1e6, mz: 1e6 }); pergi = 30;
    if (total() - s < 5) { const a = [0.5, -0.5, 1, -1, 0].map((t) => [P.pos.x + sin(P.heading + PI / 2 + t) * 2.4, P.pos.z + cos(P.heading + PI / 2 + t) * 2.4]).find((p) => freeAt(p[0], p[1], 0.4)); if (a) [q.x, q.z] = a; }
  };
  S.sampai = () => !O || O.kaki == null;
  function lari(dt) { const D = hypot(P.pos.x - O.x, P.pos.z - O.z); O.v = D > 2.6 && O.kaki < total() ? 6 : 0; if (!O.v) { O.kaki = null; O.h = Math.atan2(P.pos.x - O.x, P.pos.z - O.z); return; } O.kaki += O.v * dt; const [x, z, h] = diJejak(O.kaki); O.x = x; O.z = z; if (h != null) O.h = h; }

  const tanpaHelm = () => P.onBike && JENIS[d.bike().k].ikon === 'M' && !d.helm();
  function razia(dt) {
    const D = hypot(P.pos.x - pos.jalan[0], P.pos.z - pos.jalan[1]); if (D > 62) { siap = T > 20; sudah = false; diam = 0; return; } // harus datang dari jauh, bukan baru muncul di sini
    if (!siap || sudah || d.sibuk()) return;
    if (tanpaHelm() && D < 11 && d.laju() > 10) { sudah = true; kejar(); return; }
    if (D < 20 && P.onBike && JENIS[d.bike().k].ikon === 'M' && d.laju() < 2) { if ((diam += dt) > 1.6) { sudah = true; diam = 0; if (tanpaHelm()) nasihat(true); else say(['Helm terpasang, tali terkunci. Nah, begini.', 'Lanjut, hati-hati.'], 'Pak Pol', stempel); } } else diam = 0;
  }
  function gerakKejar(dt) {
    const k = K, v = d.laju(), D = hypot(P.pos.x - O.x, P.pos.z - O.z), sisa = total() + hypot(P.pos.x - jejak[jejak.length - 1][0], P.pos.z - jejak[jejak.length - 1][1]) - k.s; k.t += dt;
    if (P.onBike && (JENIS[d.bike().k].terbang || JENIS[d.bike().k].air)) return selesai('lolos');
    const mau = sisa < 3.4 ? 0 : max(12, v * (0.975 + 0.075 * sin(k.t * 0.5))) * min(1, (sisa - 2.6) / 5); O.v += Math.sign(mau - O.v) * min(Math.abs(mau - O.v), (mau > O.v ? 11 : 22) * dt); k.s = min(k.s + O.v * dt, total());
    const [x, z, h] = diJejak(k.s); O.x = x; O.z = z; if (h != null) { let a = (h - O.h) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; O.h += a * min(1, 9 * dt); }
    if ((k.teriak -= dt) < 0) { k.teriak = 9; if (D < 60) { toast(`Pak Pol: "${pick(k.misi ? TERIAK2 : TERIAK)}"`, 2600); showEmote?.(O.c, 0); } }
    k.diam = D < 4.6 && v < 3 && k.t > (k.misi ? 5 : 1) ? k.diam + dt : 0; k.jauh = D > JAUH ? k.jauh + dt : 0;
    if (k.diam > 2.5) selesai('tangkap'); else if (k.jauh > 8 || k.t > LAMA) selesai('lolos');
  }
  function gambar(dt) {
    if (!O?.ada) return; const D = hypot(O.x - P.pos.x, O.z - P.pos.z), t = D < 170; O.c.group.visible = O.g.visible = t; if (!t) return;
    if (O.naik) {
      const y = groundY(O.x, O.z); O.mx = O.x; O.mz = O.z; O.mh = O.h; O.g.position.set(O.x, y, O.z); O.g.rotation.set(0, O.h, 0); jalankan(O.g, dt, O.v, O.h); dudukkan(O.c.group, O.x, y, O.z, O.h, JENIS.laki.duduk);
      const kk = tumpu(O.g, 'laki', O.v, dt); O.g.userData.gerak(dt, O.v, true); O.g.rotateZ(-MIRING * kk); O.c.group.rotateZ(-MIRING * kk); animChar(O.c, 0, dt, 'ride', JENIS.laki.naik.supir, 0, O.g.userData.jalan, kk);
    } else {
      O.g.position.set(O.mx, groundY(O.mx, O.mz), O.mz); O.g.rotation.set(0, O.mh, -(O.g.userData.sandar || 0)); O.g.userData.gerak(dt, 0, false); if (pos && O.x === pos.orang[0]) { const mau = D < 14 ? Math.atan2(P.pos.x - O.x, P.pos.z - O.z) : Math.atan2(pos.jalan[0] - O.x, pos.jalan[1] - O.z); let a = (mau - O.h) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; O.h += a * min(1, 4 * dt); }
      O.c.group.position.set(O.x, groundY(O.x, O.z), O.z); O.c.group.rotation.set(0, O.h, 0); animChar(O.c, O.v, dt);
    }
    emotePose(O.c, dt);
  }

  S.update = (dt) => {
    T += dt; catat();
    if (S.pinjam > 0 && (S.pinjam -= dt) <= 0) { S.pinjam = 0; d.pinjam(false); toast('Helm kuningnya sudah diambil lagi. Ada helm bagus di Dolan Mart.', 3600); }
    if ((cek -= dt) < 0) { cek = 4; const i = floor(Date.now() / 3600e3) % RAZIA.length; const D = pos ? hypot(P.pos.x - pos.x, P.pos.z - pos.z) : 1e9;
      if (!K && !pergi && i !== ke && D > 180) { pos = null; ke = -1; sembunyi(); if (hypot(P.pos.x - RAZIA[i][1], P.pos.z - RAZIA[i][2]) < 330) pasang(i); } // rumah di sana baru dimuat saat pemain mendekat; kalau belum, dicoba lagi 4 detik kemudian
      if (papan) papan.visible = !!pos && hypot(P.pos.x - pos.x, P.pos.z - pos.z) < 260; }
    if (O?.kaki != null) lari(dt); else if (O && !O.naik) O.v = 0;
    if (P.pos.y - groundY(P.pos.x, P.pos.z) < 2 && !P.onBike) for (const [x, z, r] of [pos && [pos.x, pos.z, 0.9], O?.ada && [O.x, O.z, 0.62], O?.ada && [O.mx, O.mz, 0.75]].filter(Boolean)) { const dx = P.pos.x - x, dz = P.pos.z - z, D = hypot(dx, dz); if (D < r && D > 1e-3) { P.pos.x = x + dx / D * r; P.pos.z = z + dz / D * r; } }
    if (K) gerakKejar(dt);
    else if (pergi > 0) { pergi = max(0, pergi - dt); if (O && O.v > 0) O.v = max(0, O.v - 9 * dt); if (pergi < 26 && O?.ada && hypot(O.x - P.pos.x, O.z - P.pos.z) > 70) pergi = 0; if (!pergi) { if (O?.ada && hypot(O.x - P.pos.x, O.z - P.pos.z) < 60) pergi = 5; else { sembunyi(); parkir(); } } }
    else if (pos) razia(dt);
    gambar(dt);
  };
  // masuk toko atau mall mengakhiri kejaran: pembeli tidak boleh terganggu
  S.ngopi = () => { if (K) selesai('ngopi'); };
  S.kejar = kejar; S.bubar = () => { if (K) { K = null; pergi = 6; if (O) O.v = 0; } }; S.dikejar = () => !!K; S.panjangJejak = () => total() - (jejak[0]?.[2] || 0); S.orang = () => O;
  S.titik = () => (K ? [[O.x, O.z, '#e2392e', 'P', '']] : pos && hypot(P.pos.x - pos.x, P.pos.z - pos.z) < 400 ? [[pos.x, pos.z, '#f6c21c', 'P', '']] : []);
  Object.defineProperty(S, 'pos', { get: () => pos }); S._pasang = pasang; S._k = () => K;
  return S;
}
