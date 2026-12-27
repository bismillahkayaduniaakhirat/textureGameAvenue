/* =========================================================
   Dolan Kediri - renang: pemain dan perenang lain di kolam (Pagora, Tirtoyoso).
   Tanah game tidak bisa dilubangi, jadi air kolam tidak tembus pandang: badan yang tenggelam tertutup
   permukaannya. Diam = mengapung tegak sampai bahu, bergerak = gaya bebas telungkup di permukaan.
   Renang cepat memakai napas; napas pulih waktu berenang santai.
   ========================================================= */
const { PI, sin, cos, min, max, abs, exp } = Math;
const mix = (a, b, t) => a + (b - a) * t, halus = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => max(a, min(b, v));
export const LAJU = { santai: 2.1, cepat: 3.3, habis: 1.45 }; // m/detik

/* c = orang, y = muka air, v = laju. Menempatkan sekaligus menggerakkan badannya. */
export function renang(c, x, y, z, h, v, dt) {
  const p = c.parts, g = c.group, D = min(dt, 0.1), a = (c.air ??= { w: 0, f: 0, n: 0 }); c.lompat = null; c.py = null; c.laju = 0;
  a.w += (clamp((v - 0.15) / 0.7, 0, 1) - a.w) * (1 - exp(-5 * D)); a.f += D * (1.6 + v * 1.55) * mix(0.75, 1, a.w); a.n += D * 1.9;
  const w = halus(a.w), miring = mix(0.1, 1.47, w), H = 1.12, t = c.group.scale.y, dada = mix(y - 1.42 + H, y - 0.05, w) + sin(a.n) * 0.025; // dada = tinggi titik di badan setinggi H
  g.rotation.order = 'YXZ'; g.rotation.set(miring, h, 0); g.position.set(x - sin(h) * sin(miring) * H * t, dada - cos(miring) * H * t, z - cos(h) * sin(miring) * H * t);
  const guling = sin(a.f) * 0.38 * w, k = a.f * 2.6;
  p.pelvis.position.y = p.pelvisY; p.pelvis.position.x = 0; p.pelvis.rotation.set(0, guling * 0.5, 0); p.torso.rotation.set(mix(0.05, -0.06, w), guling * 0.7, 0);
  const napas = max(0, sin(a.f)) ** 3; p.head.rotation.set(mix(-0.05, -0.55 + napas * 0.25, w), napas * 0.95 * w, 0); // mengambil napas ke satu sisi tiap putaran lengan
  for (const [S, sd, q] of [['L', 1, 0], ['R', -1, PI]]) {
    // bebas: lengan memutar terus, siku menekuk waktu lewat di atas air. Mengapung: kedua lengan menyapu ke samping
    const u = ((a.f + q) % (2 * PI) + 2 * PI) % (2 * PI), atas = u < PI ? sin(u) : 0, tarik = u > PI ? sin(u - PI) : 0;
    const sapu = sin(a.n * 1.6) * 0.3; p['arm' + S].rotation.set(mix(-0.55 + sapu * 0.3, u, w), 0, sd * mix(-1.05 - sapu, -0.12 - atas * 0.3, w)); p['elbow' + S].rotation.set(-mix(0.45, 0.12 + atas * 1.15 + tarik * 0.55, w), 0, 0);
    if (p['hand' + S]) p['hand' + S].rotation.set(0, 0, 0);
    const y1 = sin(k + q); p['leg' + S].rotation.set(mix(-0.35 + sin(a.n * 2.2 + q) * 0.3, y1 * 0.24, w), 0, sd * mix(0.12, 0.03, w)); p['knee' + S].rotation.set(mix(0.6 + sin(a.n * 2.2 + q + 0.8) * 0.3, 0.16 + max(0, -y1) * 0.25, w), 0, 0); p['foot' + S].rotation.set(mix(0.4, 0.75, w), 0, 0);
  }
}
/* dipanggil gerak.js begitu orangnya berjalan lagi */
export const mentas = (c) => { c.air = null; c.group.rotation.order = 'XYZ'; };

export function createRenang({ THREE, scene, P, sfx, toast, isTouch, kolam }) {
  // riak: cincin yang melebar lalu hilang, dipakai bergiliran
  const N = 14, geo = new THREE.RingGeometry(0.72, 1, 26).rotateX(-PI / 2), R = Array.from({ length: N }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData = { t: 9, noShadow: true }; m.renderOrder = 2; scene.add(m); return m; }); let n = 0;
  const kotak = document.createElement('div'); kotak.id = 'napas'; kotak.className = 'hidden'; kotak.innerHTML = '<span>Napas</span><i><b></b></i>'; document.getElementById('hud').append(kotak); const isi = kotak.querySelector('b');
  const S = { napas: 1, habis: false, di: null, jeda: 0 };
  S.riak = (x, y, z, besar = 1) => { const m = R[n = (n + 1) % N]; m.userData.t = 0; m.userData.b = besar; m.position.set(x, y + 0.02, z); m.visible = true; };
  S.kecipak = (o, x, y, z, v, dt) => { o.tRiak = (o.tRiak || 0) - dt * (0.6 + v); if (o.tRiak < 0) { o.tRiak = 1.3; S.riak(x, y, z, v > 0.5 ? 0.8 : 0.6); } };
  S.masuk = () => { // dipanggil tiap frame sebelum bergerak: kolam tempat pemain berada, atau null
    const k = !P.onBike && kolam(P.pos.x, P.pos.z), di = k && P.pos.y <= k.y + 0.06 ? k : null;
    if (di && !S.di) { S.napas = 1; S.habis = false; S.riak(P.pos.x, di.y, P.pos.z, 1.8); S.riak(P.pos.x, di.y, P.pos.z, 1.1); sfx('whoosh', 0.5); if (!S.tahu) { S.tahu = true; toast(isTouch ? 'Berenang! Tombol Lari = renang cepat, memakai napas.' : 'Berenang! Tahan Shift = renang cepat, memakai napas.', 3200); } }
    S.di = di; return di;
  };
  S.laju = (cepat, gerak, dt) => { // laju pemain di air, dengan napas
    const ngebut = cepat && gerak && !S.habis; S.napas = clamp(S.napas + dt * (ngebut ? -1 / 9 : gerak ? 1 / 11 : 1 / 5), 0, 1);
    if (S.napas <= 0 && !S.habis) { S.habis = true; toast('Kehabisan napas! Pelan dulu.', 1600); } if (S.habis && S.napas > 0.35) S.habis = false;
    return !gerak ? 0 : ngebut ? LAJU.cepat : S.habis ? LAJU.habis : LAJU.santai;
  };
  S.update = (dt) => {
    for (const m of R) if (m.visible) { const u = m.userData; u.t += dt; const q = u.t / 1.1; if (q >= 1) { m.visible = false; continue; } const s = (0.35 + q * 1.1) * u.b; m.scale.set(s, 1, s); m.material.opacity = 0.55 * (1 - q); }
    kotak.classList.toggle('hidden', !S.di); if (S.di) { isi.style.width = Math.round(S.napas * 100) + '%'; isi.classList.toggle('habis', S.habis); S.kecipak(S, P.pos.x, S.di.y, P.pos.z, P.speed || 0, dt); }
  };
  return S;
}
