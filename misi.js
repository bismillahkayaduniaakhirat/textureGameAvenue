/* =========================================================
   Dolan Kediri - misi: ojek (antar orang dan barang) dan misi lucu dengan warganya.
   Isinya (cerita, tokoh, hadiah, event) diambil dari database, tabel dolan_misi dan kawan-kawan;
   assets/misi.json hanya cadangan saat database tidak terjangkau. File ini mesinnya: tiap
   langkah cerita dijalankan LANGKAH, dan `konteks` menunggu pemain sampai, menangkap, melompat.
   ========================================================= */
import { GUA } from './wahana.js?v=1.10.0';
import { barang } from './busana.js?v=1.10.0';

const { PI, sin, cos, abs, min, max, hypot, random } = Math;
const pick = (a) => a[(random() * a.length) | 0], acak = (a, b) => a + random() * (b - a);
const kocok = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function createMisi(d) {
  const { THREE, scene, P, $, AKUN, TOKO, NET, BUSANA, makePerson, animChar, randomPerson, emotePose, showEmote, makeMarker, player, say, ask, toast, big, sfx, fmt, esc, kerbFront, freeAt, onRoad, edgesNear, agentPos, advance, roadNameAt, merge, G, propMat, BANDARA, JENIS, save, releaseInput } = d;
  const M = { open: false, get aktif() { return A; }, get sumber() { return sumber; } };
  let A = null, bicaraDgn = null; // misi yang sedang berjalan, tokoh yang sedang diajak bicara
  const padat = propMat(), mesh = (parts) => { const m = new THREE.Mesh(merge(parts), padat); m.castShadow = true; return m; };
  const bike = () => (P.onBike ? d.bike() : null), laju = () => (P.onBike ? abs(d.bike().speed) : P.speed), jarak = (o) => hypot(o.x - P.pos.x, o.z - P.pos.z);
  const lapang = (x, z, r = 0.45, R = 16) => { for (let k = 0; k <= R; k += 1) for (let i = 0; i < (k ? 8 : 1); i++) { const a = i * PI / 4 + k * 0.4, u = x + sin(a) * k, v = z + cos(a) * k; if (freeAt(u, v, r) && !onRoad(u, v)) return [u, v]; } return null; };

  /* ---------- bentuk khusus ---------- */
  const KHUSUS = {
    pocong() { const w = '#fbf8ee', t = '#cfc6ae', g = new THREE.Group(), b = mesh([[G.caps(0.27, 0.95), w, 0, 0.82, 0, 0, 0, 0, 1, 1, 0.82], [G.ball(0.23), w, 0, 1.62, 0], [G.ball(0.15), '#e2c9a6', 0, 1.62, 0.115, 0, 0, 0, 1, 1.1, 0.75], [G.cyl(0.05, 0.14, 0.2, 12), w, 0, 1.88, 0], [G.ball(0.1), w, 0, 2.0, 0, 0, 0, 0, 1.4, 0.6, 1],
      [G.ring(0.255, 0.02), t, 0, 1.3, 0, PI / 2, 0, 0, 1, 0.82, 1], [G.ring(0.28, 0.02), t, 0, 0.8, 0, PI / 2, 0, 0, 1, 0.82, 1], [G.ring(0.07, 0.02), t, 0, 1.9, 0, PI / 2], [G.ball(0.035), '#1a1412', 0.06, 1.66, 0.215], [G.ball(0.035), '#1a1412', -0.06, 1.66, 0.215], [G.ball(0.03), '#e98a9c', 0.1, 1.59, 0.2], [G.ball(0.03), '#e98a9c', -0.1, 1.59, 0.2], [G.ball(0.022), '#8a2f2a', 0, 1.565, 0.23, 0, 0, 0, 1.6, 0.7, 0.6]]);
      g.add(b); let f = 0; return { group: g, tinggi: 0.42, gerak(dt, v) { f += dt * (v > 0.3 ? 9 : 2); b.position.y = v > 0.3 ? abs(sin(f)) * 0.42 : 0; b.rotation.z = sin(f) * (v > 0.3 ? 0.06 : 0.025); } }; },
    kambing() { const w = '#f7f1e4', k = '#5a4638', g = new THREE.Group(), kaki = [], b = mesh([[G.caps(0.24, 0.5), w, 0, 0.62, 0, PI / 2], [G.caps(0.11, 0.2), w, 0, 0.86, 0.42, -0.5], [G.box(0.17, 0.18, 0.32, 0.07), w, 0, 1.04, 0.6, 0.25], [G.cyl(0.006, 0.035, 0.2, 8), k, 0.06, 1.2, 0.5, -0.6], [G.cyl(0.006, 0.035, 0.2, 8), k, -0.06, 1.2, 0.5, -0.6],
      [G.ball(0.05), w, 0.14, 1.06, 0.5, 0, 0, -0.5, 1.6, 0.5, 0.8], [G.ball(0.05), w, -0.14, 1.06, 0.5, 0, 0, 0.5, 1.6, 0.5, 0.8], [G.cyl(0.03, 0.005, 0.14, 8), '#d8cfbd', 0, 0.88, 0.72], [G.ball(0.022), '#1a1412', 0.075, 1.09, 0.7], [G.ball(0.022), '#1a1412', -0.075, 1.09, 0.7], [G.ball(0.07), w, 0, 0.78, -0.5], [G.ring(0.13, 0.025), '#e2583e', 0, 0.84, 0.42, 1.1]]); g.add(b);
      for (const [x, z] of [[0.13, 0.28], [-0.13, 0.28], [0.13, -0.28], [-0.13, -0.28]]) { const q = new THREE.Group(); q.position.set(x, 0.45, z); q.add(mesh([[G.caps(0.045, 0.32), w, 0, -0.2, 0], [G.cyl(0.045, 0.05, 0.08, 8), k, 0, -0.41, 0]])); g.add(q); kaki.push(q); }
      let f = 0; return { group: g, tinggi: 0.5, gerak(dt, v) { f += dt * (2 + v * 3); const a = min(0.6, v * 0.3); kaki.forEach((q, i) => { q.rotation.x = sin(f + (i % 3 ? PI : 0)) * a; }); b.rotation.x = sin(f * 0.6) * 0.03; } }; },
    galon() { const g = new THREE.Group(); g.add(mesh([[G.cyl(0.24, 0.24, 0.5, 20), '#7fc4e6', 0, 0.28, 0], [G.ring(0.24, 0.02), '#a9dcf2', 0, 0.18, 0, PI / 2], [G.ring(0.24, 0.02), '#a9dcf2', 0, 0.36, 0, PI / 2], [G.cyl(0.08, 0.23, 0.14, 20), '#7fc4e6', 0, 0.6, 0], [G.cyl(0.075, 0.075, 0.1, 14), '#2f6fae', 0, 0.71, 0],
      [G.ball(0.03), '#1a2a3a', 0.08, 0.34, 0.225], [G.ball(0.03), '#1a2a3a', -0.08, 0.34, 0.225], [G.ball(0.03), '#e98a9c', 0, 0.26, 0.24, 0, 0, 0, 1.6, 0.6, 0.5]])); let f = 0; return { group: g, tinggi: 0.62, gerak(dt, v) { f += dt * (3 + v); g.children[0].rotation.z = sin(f) * min(0.12, 0.03 + v * 0.01); } }; },
    kucing(col = '#f08a2a') { const w = '#fff3dc', g = new THREE.Group(), kaki = [], b = mesh([[G.caps(0.13, 0.28), col, 0, 0.3, 0, PI / 2], [G.ball(0.15), col, 0, 0.47, 0.28], [G.ball(0.075), w, 0, 0.43, 0.38, 0, 0, 0, 1.2, 0.8, 0.8], [G.cyl(0.002, 0.055, 0.11, 6), col, 0.08, 0.61, 0.27], [G.cyl(0.002, 0.055, 0.11, 6), col, -0.08, 0.61, 0.27], [G.ball(0.026), '#1a1412', 0.06, 0.5, 0.415], [G.ball(0.026), '#1a1412', -0.06, 0.5, 0.415],
      [G.ball(0.016), '#e98a9c', 0, 0.455, 0.45], [G.caps(0.03, 0.34), col, 0, 0.48, -0.32, -0.55], [G.box(0.27, 0.03, 0.05, 0.01), '#c8641a', 0, 0.42, 0.02], [G.box(0.27, 0.03, 0.05, 0.01), '#c8641a', 0, 0.42, -0.1], [G.box(0.27, 0.03, 0.05, 0.01), '#c8641a', 0, 0.42, 0.13]]); g.add(b);
      for (const [x, z] of [[0.07, 0.15], [-0.07, 0.15], [0.07, -0.15], [-0.07, -0.15]]) { const q = new THREE.Group(); q.position.set(x, 0.24, z); q.add(mesh([[G.caps(0.035, 0.15), col, 0, -0.1, 0], [G.ball(0.04), w, 0, -0.2, 0.01]])); g.add(q); kaki.push(q); }
      g.scale.setScalar(1.35); let f = 0; return { group: g, tinggi: 0.55, gerak(dt, v) { f += dt * (2 + v * 3.2); kaki.forEach((q, i) => { q.rotation.x = sin(f + (i % 3 ? PI : 0)) * min(0.8, v * 0.25); }); b.position.y = abs(sin(f)) * min(0.06, v * 0.012); } }; },
    ayam(col = '#c8502c') { const g = new THREE.Group(), b = mesh([[G.ball(0.17), col, 0, 0.32, 0, 0, 0, 0, 0.85, 0.9, 1.15], [G.caps(0.07, 0.14), '#f2b53c', 0, 0.52, 0.13, 0.25], [G.ball(0.085), '#f2b53c', 0, 0.65, 0.17], [G.cyl(0.0, 0.03, 0.09, 6), '#e0982a', 0, 0.645, 0.28, PI / 2], [G.box(0.025, 0.09, 0.13, 0.012), '#d6281e', 0, 0.74, 0.16], [G.ball(0.03), '#d6281e', 0, 0.58, 0.25],
      [G.ball(0.016), '#1a1412', 0.06, 0.67, 0.225], [G.ball(0.016), '#1a1412', -0.06, 0.67, 0.225], ...[-0.5, -0.1, 0.3].map((a, i) => [G.caps(0.035, 0.26), ['#1f5f4a', '#24406b', '#2a2027'][i], 0, 0.5 + a * 0.1, -0.24 - a * 0.05, -0.5 - a]), [G.ball(0.1), '#8f2f1c', 0.12, 0.34, -0.02, 0, 0, 0, 0.4, 0.8, 1.2], [G.ball(0.1), '#8f2f1c', -0.12, 0.34, -0.02, 0, 0, 0, 0.4, 0.8, 1.2], [G.cyl(0.014, 0.014, 0.2, 6), '#e0982a', 0.05, 0.1, 0], [G.cyl(0.014, 0.014, 0.2, 6), '#e0982a', -0.05, 0.1, 0]]); g.add(b);
      g.scale.setScalar(1.3); let f = random() * 6; return { group: g, tinggi: 0.6, gerak(dt, v) { f += dt * (2 + v * 4); b.position.y = abs(sin(f)) * min(0.12, v * 0.03); b.rotation.x = v < 0.2 ? max(0, sin(f * 0.7)) * 0.7 : 0.1; b.rotation.z = sin(f) * min(0.15, v * 0.05); } }; },
  };
  const TAMBAHAN = { // benda yang menempel di badan orang
    astronot: (p) => { p.head.add(mesh([[G.ball(0.25), '#f7f7f5', 0, 0.11, -0.02], [G.ball(0.2), '#2f4f7a', 0, 0.11, 0.085, 0, 0, 0, 1, 0.8, 0.9], [G.box(0.1, 0.02, 0.02, 0.01), '#bfe0f5', -0.06, 0.17, 0.26, 0, 0, 0.3]])); p.torso.add(mesh([[G.box(0.4, 0.5, 0.2, 0.07), '#e6e6e6', 0, 0.3, -0.22], [G.box(0.2, 0.13, 0.05, 0.02), '#8f98a8', 0, 0.28, 0.15], [G.ball(0.02), '#e2392e', 0.05, 0.3, 0.18], [G.ball(0.02), '#3f9b52', -0.05, 0.3, 0.18]])); },
    kardus: (p) => { const c = '#c79a5e', k = '#8a6430'; p.head.add(mesh([[G.box(0.46, 0.42, 0.42, 0.02), c, 0, 0.13, 0], [G.box(0.12, 0.12, 0.02, 0.01), '#fff8ea', 0.1, 0.16, 0.21], [G.box(0.12, 0.12, 0.02, 0.01), '#fff8ea', -0.1, 0.16, 0.21], [G.ball(0.03), '#1a1412', 0.1, 0.15, 0.225], [G.ball(0.03), '#1a1412', -0.08, 0.18, 0.225], [G.box(0.2, 0.04, 0.02, 0.01), k, 0, 0.0, 0.21], [G.cyl(0.01, 0.01, 0.2, 6), k, 0, 0.42, 0], [G.ball(0.04), '#e2583e', 0, 0.53, 0]]));
      p.torso.add(mesh([[G.box(0.54, 0.56, 0.4, 0.02), c, 0, 0.27, 0], [G.box(0.3, 0.2, 0.02, 0.01), '#fff8ea', 0, 0.32, 0.2], [G.ball(0.03), '#e2583e', -0.08, 0.34, 0.21], [G.ball(0.03), '#f2b53c', 0, 0.34, 0.21], [G.ball(0.03), '#3f9b52', 0.08, 0.34, 0.21]])); },
    badut: (p) => p.head.add(mesh([[G.ball(0.045), '#e2392e', 0, 0.09, 0.165], [G.ball(0.1), '#e2583e', 0.17, 0.16, -0.02], [G.ball(0.1), '#e2583e', -0.17, 0.16, -0.02], [G.cyl(0.01, 0.09, 0.2, 14), '#5b8fd0', 0, 0.36, 0], [G.ball(0.035), '#fff', 0, 0.47, 0]])),
    karung: (p) => p.torso.add(mesh([[G.ball(0.22), '#b58548', 0, 0.26, -0.24, 0, 0, 0, 1, 1.1, 0.8], [G.cyl(0.09, 0.05, 0.1, 10), '#9a6c34', 0, 0.52, -0.22], [G.cyl(0.07, 0.07, 0.02, 14), '#f6c453', 0, 0.28, -0.42, PI / 2]])),
  };
  function buat(r) { // r = { rupa, barang, khusus }
    if (Object.hasOwn(KHUSUS, r.khusus || '')) return KHUSUS[r.khusus](r.warna);
    const c = makePerson(r.rupa || randomPerson()); for (const id of r.barang || []) if (barang(id) && barang(id).slot !== 'kaos') BUSANA.tempel(c, id); if (Object.hasOwn(TAMBAHAN, r.khusus || '')) TAMBAHAN[r.khusus](c.parts); if (r.skala) c.group.scale.setScalar(r.skala);
    c.gerak = (dt, v, mode) => { animChar(c, v, dt, mode); emotePose(c, dt); }; return c;
  }
  const buang = (c) => { scene.remove(c.group); if (c.parts) BUSANA.lepas(c); };
  const salam = (c, k = 0) => { if (c.parts) showEmote(c, k); };

  /* ---------- pemberi misi ---------- */
  const muka = (o, dt) => { const h = Math.atan2(P.pos.x - o.x, P.pos.z - o.z); let a = (h - o.h) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; o.h += a * min(1, 6 * dt); };
  function rawat(o, dt) { // muncul saat pemain dekat, melambai, menghadap pemain
    const D = jarak(o), lihat = D < 110 && !o.pergi;
    if (o.c) o.c.group.visible = lihat; if (o.tanda) o.tanda.grp.visible = lihat && !A && !CINE();
    if (!lihat) return D;
    if (!o.c) { o.c = buat(o.r); scene.add(o.c.group); o.tanda = makeMarker(o.ojek ? '🛵' : o.m.event ? '🎉' : '!', o.ojek ? '#7fd0a8' : o.m.event ? '#ffb1c8' : '#ffd24a'); scene.add(o.tanda.grp); o.h = o.h ?? 0; }
    if (!o.siap && D < 90) { const q = lapang(o.x, o.z); if (q || (o.coba = (o.coba || 0) + dt) > 4) { if (q) [o.x, o.z] = q; o.siap = true; } }
    if (D < 16) { muka(o, dt); if ((o.sapa = (o.sapa ?? 0.5) - dt) < 0) { o.sapa = 5 + random() * 4; if (!A) salam(o.c, 0); } }
    o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, 0);
    o.tanda.grp.position.set(o.x, d.groundY(o.x, o.z), o.z); o.tanda.icon.position.y = 2.75 + sin(T * 3) * 0.12;
    return D;
  }
  const CINE = d.cine; let T = 0;

  /* ---------- pembantu cerita ---------- */
  const BATAL = { batal: true };
  const penanda = makeMarker('★', '#ffb454'); penanda.grp.visible = false; penanda.grp.scale.setScalar(1.6); scene.add(penanda.grp);
  function konteks(a) {
    const cekHidup = () => { if (A !== a || a.mati) throw BATAL; };
    const tunggu = (cek) => { cekHidup(); return new Promise((ok, no) => { a.cek = cek; a.ok = ok; a.no = no; }); };
    const c = {
      a, v: {}, teks: (t) => { a.teks = t; }, tunggu,
      tidur: (s) => tunggu((dt) => (s -= dt) <= 0),
      bicara: (lines, who = a.m.nama) => { cekHidup(); return new Promise((ok, no) => say(lines.map((t) => isi(t, c.v)), who, () => { a.v0 = 0; if (A === a && !a.mati) ok(); else no(BATAL); })); },
      waktu: (s, gagal) => { a.sisa = s; a.gagalWaktu = gagal || 'Waktunya habis.'; }, stopWaktu: () => { a.sisa = null; },
      gagal: (t) => { throw { gagal: t }; },
      // pergi ke satu titik. bablas: cukup lewat, tidak perlu berhenti
      async ke(x, z, nama, o = {}) {
        const s = a.sasaran = { x, z, name: nama, m: true, y: o.y }; TOKO.guide(s); if (o.teks) a.teks = o.teks;
        await tunggu((dt) => {
          const D = jarak(s); if (!o.pas && !s.rapi && D < 80) { const q = lapang(s.x, s.z, 0.6); if (q) [s.x, s.z] = q; s.rapi = true; }
          return D < (o.r || (P.onBike ? 7 : 3.4)) && (o.bablas || (laju() < 7 && P.pos.y < 2)) && (!o.syarat || o.syarat());
        });
        a.sasaran = null; if (TOKO.target === s) TOKO.guide(null); return s;
      },
      naik: (cocok, teks) => { a.teks = teks; return tunggu(() => P.onBike && cocok(d.bike())); },
      aksi: async (label) => { a.tombol = label; await tunggu(() => a.ditekan); a.tombol = null; a.ditekan = false; },
      ikut(r) { const o = a.ikut = { c: buat(r), x: a.o.x, z: a.o.z, h: a.o.h || 0, oceh: kocok(r.oceh || []), t: 9, nama: r.nama }; scene.add(o.c.group); return o; },
      turun() { const o = a.ikut; a.ikut = null; if (!o) return; const h = P.heading, q = [[1.7, 0], [-1.7, 0], [2.4, 1.5], [-2.4, 1.5], [0, -2.4]].map(([s, f]) => [P.pos.x + cos(h) * s + sin(h) * f, P.pos.z - sin(h) * s + cos(h) * f]).find(([x, z]) => freeAt(x, z, 0.4)); if (q) [o.x, o.z] = q; o.y = 0; o.umur = 14; SISA.push(o); salam(o.c, 1); },
      orang(r, x, z) { const o = { c: buat(r), x, z, h: 0 }; scene.add(o.c.group); a.orang.push(o); return o; },
      benda(m, x, y, z) { m.position.set(x, y, z); scene.add(m); a.benda.push(m); return m; },
      buangBenda(m) { scene.remove(m); a.benda = a.benda.filter((q) => q !== m); },
      lepasOrang(o) { a.orang = a.orang.filter((q) => q !== o); o.umur = 12; SISA.push(o); },
      hilang(o) { a.orang = a.orang.filter((q) => q !== o); buang(o.c); },
    };
    return c;
  }
  const SISA = []; // orang yang sudah selesai urusannya, melambai sebentar lalu pergi
  const jalanDekat = (rMin, rMax, x = P.pos.x, z = P.pos.z) => { // titik trotoar acak
    const es = edgesNear(6, rMin, rMax, x, z); if (!es.length) return kerbFront(x + rMin, z);
    const e = pick(es), ag = { e, from: random() < 0.5 ? e.a : e.b, s: e.L * acak(0.25, 0.75) }; return agentPos(ag, e.w / 2 + 2).slice(0, 2);
  };
  const WARGA_LUCU = [{ rupa: { shirt: '#f2b53c', bottom: 'sarong', pants: '#3f6b5a', hat: 'peci', shoes: 'sandal' } }, { rupa: { shirt: '#e98a9c', style: 'hijab', scarf: '#5b7fb8', bottom: 'skirt', sleeve: 'long', apron: '#fff3dc' } }, { rupa: { shirt: '#7fb352', bottom: 'short', style: 'side', shoes: 'sandal' }, barang: ['es_teh'] }, { rupa: { shirt: '#5b8fd0', style: 'bun', bottom: 'skirt', pants: '#c86aa0', glasses: true } }, { rupa: { shirt: '#e2583e', bottom: 'short', build: { h: 0.7, w: 0.95 } }, barang: ['bando_tahu'] }, { rupa: { shirt: '#f4e3c3', bottom: 'sarong', moustache: true, hair: '#cfcfcf' }, barang: ['blangkon'] }];

  // hewan atau tuyul yang kabur dari pemain
  function lari(o, dt, v, takut, R) {
    const D = jarak(o); o.t = (o.t ?? 0) - dt;
    if (D < takut || o.panik > 0) {
      if (!(o.panik > 0)) o.t = 0; // baru kaget: langsung lari, tidak menunggu
      o.panik = D < takut ? 1.2 : o.panik - dt;
      if (o.t <= 0) { o.t = 0.22; let bs = -1e9; const h0 = Math.atan2(o.x - P.pos.x, o.z - P.pos.z);
        for (let i = 0; i < 14; i++) { const h = h0 + i * PI / 7, x = o.x + sin(h) * 2.2, z = o.z + cos(h) * 2.2; if (!freeAt(x, z, 0.42) || !freeAt(o.x + sin(h), o.z + cos(h), 0.42)) continue; const s = hypot(x - P.pos.x, z - P.pos.z) - max(0, hypot(x - o.hx, z - o.hz) - R) * 1.4 - (abs(((h - o.h + 3 * PI) % (2 * PI)) - PI)) * 0.25 + random() * 0.4; if (s > bs) { bs = s; o.arah = h; } } if (bs === -1e9) o.v = 0; else o.v = v; }
    } else if (o.t <= 0) { o.t = 1 + random() * 2; o.v = random() < 0.6 ? 0.8 : 0; o.arah = random() * 2 * PI; }
    const h = o.arah ?? o.h; let a = (h - o.h) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; o.h += a * min(1, 12 * dt);
    const x = o.x + sin(h) * (o.v || 0) * dt, z = o.z + cos(h) * (o.v || 0) * dt; if (freeAt(x, z, 0.42)) { o.x = x; o.z = z; } else o.t = 0;
    o.c.group.position.set(o.x, 0, o.z); o.c.group.rotation.y = o.h; o.c.gerak(dt, o.v || 0); return D;
  }
  // titik yang bisa dicapai pemain dengan jalan kaki (petak 1 m), supaya tidak ada yang muncul di celah tertutup
  const capai = (R) => { const x0 = P.pos.x, z0 = P.pos.z, N = 2 * R + 1, ada = new Uint8Array(N * N), out = [[x0, z0]], q = [[0, 0]]; ada[R * N + R] = 1;
    for (let k = 0; k < q.length; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = q[k][0] + a, j = q[k][1] + b; if (abs(i) > R || abs(j) > R || ada[(j + R) * N + i + R]) continue; ada[(j + R) * N + i + R] = 1; if (freeAt(x0 + i, z0 + j, 0.42)) { q.push([i, j]); out.push([x0 + i, z0 + j]); } }
    return out; };
  const lega = (x, z) => { let n = 0; for (let i = 0; i < 8; i++) if (freeAt(x + sin(i * PI / 4) * 2.2, z + cos(i * PI / 4) * 2.2, 0.35)) n++; return n; };
  const lepasLiar = (c, r, x, z) => { const T9 = capai(34).sort((a, b) => hypot(a[0] - x, a[1] - z) - hypot(b[0] - x, b[1] - z)), q = T9.find((p) => lega(p[0], p[1]) > 6 && hypot(p[0] - P.pos.x, p[1] - P.pos.z) > 7) || T9[0], o = c.orang(r, q[0], q[1]); o.hx = q[0]; o.hz = q[1]; o.liar = true; return o; };

  /* ---------- langkah misi ----------
     Cerita misi adalah data: kolom "langkah" di tabel dolan_misi, atau assets/misi.json saat database
     tidak terjangkau. Tiap langkah punya "do" yang cocok dengan satu fungsi di LANGKAH. Panduan: MISI.md.
     Langkah baru di sini harus didaftarkan juga di dolan__cek_misi() pada supabase/dolan.sql. */
  const sekitar = (o, n, r0, r1) => { const out = []; for (const [x, z] of kocok(capai(r1 + 6))) { const D = hypot(x - o.x, z - o.z); if (D < r0 || D > r1 || !freeAt(x, z, 0.6) || out.some((q) => hypot(q[0] - x, q[1] - z) < 5)) continue; out.push([x, z]); if (out.length === n) break; } return out; };
  const isi = (t, v) => String(t ?? '').replace(/\{(\w+)\}/g, (s, k) => v[k] ?? s); // "{i} dari {n}" diisi angka
  const daftar = (t) => (Array.isArray(t) ? t : t ? [t] : []);
  const bolehNaik = (mau, k) => (mau === 'darat' ? !JENIS[k].terbang && !JENIS[k].air : k === mau);
  const letak = (t) => (typeof t === 'string' ? TEMPAT.find((q) => q.nama === t) : Array.isArray(t) && t.length === 2 && t.every(Number.isFinite) ? { x: t[0], z: t[1] } : null);
  const titik = (c, s) => { if (s.tempat === 'pemberi') return { x: c.a.o.x, z: c.a.o.z, nama: c.a.m.nama, pas: true }; const t = letak(s.tempat), [x, z] = s.pas ? [t.x, t.z] : kerbFront(t.x, t.z); return { x, z, nama: s.nama || t.nama || 'Tujuan', pas: s.pas }; };
  const pusat = (c) => (jarak(c.a.o) < 30 ? c.a.o : { x: P.pos.x, z: P.pos.z }); // misi bisa saja sudah berpindah tempat
  const bendaCari = (j, w) => j === 'sandal' ? mesh([[G.box(0.3, 0.08, 0.7, 0.04), w, 0, 0.08, 0], [G.ring(0.13, 0.03), '#fff8ea', 0, 0.13, 0.08, 0.3, 0, 0], [G.cyl(0.02, 0.02, 0.1, 6), '#fff8ea', 0, 0.15, 0.2]])
    : j === 'balon' ? mesh([[G.ball(0.34, 18), w, 0, 0, 0, 0, 0, 0, 1, 1.15, 1], [G.cyl(0.0, 0.05, 0.07, 8), w, 0, -0.41, 0], [G.cyl(0.006, 0.006, 0.9, 5), '#fff1d2', 0, -0.86, 0]])
      : makeMarker(j, w).icon; // emoji apa saja
  const WARNA = ['#e2583e', '#5b8fd0', '#f2b53c', '#7fb352', '#c86aa0', '#f08a4b', '#8d6cc0'];
  const LANGKAH = {
    bicara: (c, s) => c.bicara(daftar(s.teks), s.siapa),
    async ke(c, s) {
      const t = titik(c, s); if (s.waktu) c.waktu(hypot(t.x - P.pos.x, t.z - P.pos.z) / (s.waktu.laju || 8) + (s.waktu.tambah ?? 25), s.waktu.gagal);
      const w = s.orang && c.orang(s.orang.tokoh || pick(WARGA_LUCU), t.x, t.z), teks = isi(s.teks || `Pergi ke ${t.nama}`, c.v);
      const naik = s.kendaraan && (() => { const b = bike(); if (!b || !bolehNaik(s.kendaraan, b.k)) { c.teks(s.salah || `Harus naik ${JENIS[s.kendaraan]?.nama || 'kendaraan darat'}`); return false; } return !JENIS[b.k].terbang || P.pos.y < 0.6; });
      const q = await c.ke(t.x, t.z, t.nama, { teks, r: s.r, pas: t.pas, syarat: naik }); if (s.waktu) c.stopWaktu();
      if (w) { w.x = q.x; w.z = q.z; } if (s.kata) await c.bicara(daftar(s.kata), s.siapa || s.orang?.nama); if (w) c.lepasOrang(w);
    },
    async antar(c, s) { // ke beberapa orang di trotoar acak, satu per satu
      let { x, z } = c.a.o; const n = s.orang.length, [r0, r1] = s.jarak || [120, 280];
      for (let i = 0; i < n; i++) {
        const u = s.orang[i]; [x, z] = jalanDekat(r0, r1, x, z); Object.assign(c.v, { i: i + 1, n, nama: u.nama });
        const w = c.orang(u.tokoh || pick(WARGA_LUCU), x, z), q = await c.ke(x, z, u.nama, { teks: isi(s.teks || 'Antar ke {nama} ({i} dari {n})', c.v) }); w.x = q.x; w.z = q.z; if (u.kata) await c.bicara(daftar(u.kata), u.nama); c.lepasOrang(w);
      }
    },
    bonceng(c, s) { const r = s.tokoh || c.a.o.r; if (!s.tokoh) c.a.o.pergi = true; if (c.a.ikut) c.turun(); c.ikut({ ...r, nama: s.nama || c.a.m.nama, oceh: daftar(s.oceh) }); },
    turun: (c) => c.turun(),
    naik: (c, s) => c.naik((b) => bolehNaik(s.kendaraan, b.k), s.teks || `Naik ${JENIS[s.kendaraan]?.nama || 'kendaraan darat'} dulu`),
    async kejar(c, s) { // satu atau beberapa buronan yang lari kalau didekati dan makin lama makin capek
      const D0 = s.daftar || [s.tokoh], n = D0.length, nama = s.nama || 'Buronan', takut = s.takut ?? 8, cepat = s.cepat ?? 7, lambat = min(cepat, s.lambat ?? 4.8), o0 = pusat(c); let dapat = 0, ejek = 4, akhir = null;
      const sisa = new Set(D0.map((r, i) => Object.assign(lepasLiar(c, r, o0.x + sin(i * 2 * PI / n + 1) * 14, o0.z + cos(i * 2 * PI / n + 1) * 14), { name: nama, m: true, capek: 0 })));
      await c.tunggu((dt) => {
        let bd = 1e9, dk = null;
        for (const o of [...sisa]) {
          const D = lari(o, dt, max(lambat, cepat - o.capek * (s.lelah ?? 0.12)), takut, s.radius ?? 34); if (D < takut + 2) o.capek += dt;
          if (D < (P.onBike ? 2.3 : 1.35) && (s.naik || !P.onBike) && laju() < 14) { sisa.delete(o); akhir = o; dapat++; sfx('buy', 0.5); if (s.kata) toast(pick(daftar(s.kata)), 1800); if (sisa.size || !s.menyerah) c.hilang(o); } else if (D < bd) { bd = D; dk = o; }
        }
        if (dk && dk !== c.a.sasaran && (!sisa.has(c.a.sasaran) || jarak(c.a.sasaran) > bd + 3)) { c.a.sasaran = dk; TOKO.guide(dk); }
        c.teks(P.onBike && !s.naik && bd < 9 ? `Turun dulu, ${nama} takut kendaraan` : isi(s.teks || 'Tangkap {nama}: {dapat} dari {n}', { nama, dapat, n }));
        if (s.ejek && (ejek -= dt) < 0) { ejek = 5; toast(`${nama}: "${pick(daftar(s.ejek))}"`, 1500); }
        return !sisa.size;
      });
      c.a.sasaran = null; TOKO.guide(null); Object.assign(c.v, { dapat, n });
      if (s.menyerah) { akhir.v = 0; akhir.liar = false; await c.bicara(daftar(s.menyerah), nama); c.lepasOrang(akhir); }
      else if (s.bawa) { if (c.a.ikut) c.turun(); const k = c.ikut({ ...D0[0], nama, oceh: daftar(s.bawa.oceh) }); k.x = akhir.x; k.z = akhir.z; }
    },
    async cari(c, s) { // kumpulkan benda yang tersebar; lompat: true berarti melayang dan harus dilompati
      const W = s.warna || WARNA, B = sekitar(pusat(c), s.jumlah || 5, ...(s.jarak || [8, 36])).map(([x, z], i) => { const m = c.benda(bendaCari(s.benda, W[i % W.length]), x, 1, z); m.userData = { x, z, f: random() * 6 }; return m; }), n = B.length; let dapat = 0;
      if (!n) c.gagal('Tempatnya terlalu sempit untuk mencari. Coba lagi dari tempat yang lebih lapang.');
      await c.tunggu((dt) => {
        let bd = 1e9;
        for (const m of B) {
          if (!m.parent) continue; const u = m.userData; if (s.lompat) m.position.set(u.x + sin(T * 0.7 + u.f) * 0.8, 3.15 + sin(T * 1.3 + u.f) * 0.2, u.z + cos(T * 0.6 + u.f) * 0.8); else { m.rotation.y += dt * 1.6; m.position.y = (m.isSprite ? 0.8 : 0.25) + sin(T * 3 + u.f) * 0.12; }
          const D = hypot(m.position.x - P.pos.x, m.position.z - P.pos.z); if (s.lompat ? D < 1.25 && !P.onBike && P.pos.y > 0.45 : D < 1.4) { c.buangBenda(m); dapat++; sfx('buy', 0.5); toast(pick(daftar(s.kata || 'Dapat!')), 1300); } else bd = min(bd, D);
        }
        Object.assign(c.v, { dapat, n }); c.teks(dapat < n ? isi(s.teks || 'Ketemu {dapat} dari {n}. Yang terdekat {dekat} m', { ...c.v, dekat: Math.round(bd) }) : ''); return dapat >= n;
      });
    },
    async aksi(c, s) { c.teks(isi(s.teks || `Tekan tombol ${s.tombol}`, c.v)); await c.aksi(s.tombol); if (s.foto) { kilat(); if (c.a.ikut) salam(c.a.ikut.c, pick([1, 2, 3])); } sfx('whoosh', 0.5); if (s.besar || s.kata) big(esc(s.besar || ''), esc(daftar(s.kata)[0] || ''), false, 2200); await c.tidur(1.6); },
    async gerak(c, s) { // tirukan emote pemberi misi
      const E = ['👋', '👍', '😊', '💃'], n = s.jumlah || 8, perlu = min(n, s.minimal ?? Math.ceil(n * 0.75)); let ok = 0; await c.tidur(0.6);
      for (let i = 0; i < n; i++) { const k = (random() * 4) | 0; c.a.emote = null; big(E[k], `Tekan ${k + 1}`, false, 1900); c.teks(`Gerakan ${i + 1} dari ${n}, benar ${ok}`); if (c.a.o.c) salam(c.a.o.c, k); let t = 2.7; await c.tunggu((dt) => c.a.emote != null || (t -= dt) <= 0); if (c.a.emote === k) { ok++; sfx('buy', 0.35); } else toast(c.a.emote == null ? 'Kelamaan, kendangnya sudah lewat!' : 'Salah gerakan, tapi pede. Bagus.', 1100); await c.tidur(1.05); }
      Object.assign(c.v, { ok, n }); if (ok < perlu) c.gagal(isi(s.gagal || 'Benar {ok} dari {n}. Coba lagi, ya.', c.v));
    },
    async gerbang(c, s) { // balapan lewat gerbang di jalan terdekat
      const es = edgesNear(5, 0, 70), n = s.jumlah || 8; if (!es.length) c.gagal('Jalannya sedang ditutup.'); const e = es.reduce((a, b) => (hypot(a.mx - P.pos.x, a.mz - P.pos.z) < hypot(b.mx - P.pos.x, b.mz - P.pos.z) ? a : b)), ag = { e, ow: true, from: e.one ? (e.one > 0 ? e.a : e.b) : e.a, s: 0 };
      const G8 = []; for (let i = 0; i < n; i++) { advance(ag, s.jarak || 130, 5); G8.push(agentPos(ag, 0)); } let L = 0, p = [P.pos.x, P.pos.z]; for (const q of G8) { L += hypot(q[0] - p[0], q[1] - p[1]) * 1.35; p = q; } c.waktu(L / (s.laju || 12) + (s.tambah ?? 14), s.gagal); big('MULAI!', 'Lewati gerbangnya', false, 1500);
      for (let i = 0; i < n; i++) { const [x, z, h] = G8[i], g = c.benda(mesh([[G.cyl(0.22, 0.28, 5, 12), '#e2583e', -5, 2.5, 0], [G.cyl(0.22, 0.28, 5, 12), '#e2583e', 5, 2.5, 0], [G.box(11, 1.1, 0.3, 0.1), i === n - 1 ? '#3f9b52' : '#fff3dc', 0, 5.1, 0], ...[0, 1, 2, 3, 4, 5].map((k) => [G.box(0.9, 0.5, 0.34, 0.02), '#2b2d35', -4.5 + k * 1.8, k % 2 ? 5.35 : 4.85, 0])]), x, 0, z); g.rotation.y = h; await c.ke(x, z, `Gerbang ${i + 1} dari ${n}`, { teks: `Gerbang ${i + 1} dari ${n}`, r: 8, bablas: true, pas: true }); c.buangBenda(g); sfx('whoosh', 0.7); }
      c.v.sisa = Math.round(c.a.sisa); c.stopWaktu();
    },
    async cincin(c, s) { // helikopter (atau kendaraan lain, misalnya jetski) lewat cincin [x, tinggi, z]
      const n = s.titik.length, k = s.kendaraan || 'heli', terbang = JENIS[k].terbang; let [px, , pz] = [P.pos.x, 0, P.pos.z];
      for (let i = 0; i < n; i++) { const [x, y, z] = s.titik[i], m = c.benda(mesh([[G.ring(5, 0.4), '#ffd24a']]), x, y, z); m.rotation.y = Math.atan2(x - px, z - pz); [px, pz] = [x, z]; await c.ke(x, z, `${s.nama || 'Cincin'} ${i + 1} dari ${n}`, { r: 6.5, bablas: true, pas: true, y, teks: `${s.nama || 'Cincin'} ${i + 1} dari ${n}${terbang ? `, tinggi ${y} m` : ''}`, syarat: () => bike()?.k === k && abs(P.pos.y + 1.5 - y) < 6 }); c.buangBenda(m); sfx('whoosh', 0.8); }
    },
    jaga(c, s) { // bawaan yang rusak kalau ngebut, nabrak atau lompat; berlaku sampai misi selesai
      let sisa = 100, y0 = 0; const batas = s.batas ?? 13; c.a.v0 = 0;
      c.a.tiap = (dt) => { const v = laju(); if (v > batas) sisa -= (v - batas) * 1.1 * dt; if (c.a.v0 - v > 5) sisa -= 12; if (P.pos.y > 0.6 && y0 <= 0.6) sisa -= 9; c.a.v0 = v; y0 = P.pos.y; c.a.ekor = `. ${s.nama} ${max(0, Math.round(sisa))}%`; if (sisa <= 0) throw { gagal: s.gagal || `${s.nama} habis di jalan.` }; };
    },
    waktu: (c, s) => { if (s.detik > 0) c.waktu(s.detik, s.gagal); else c.stopWaktu(); },
    tunggu: (c, s) => c.tidur(s.detik),
    pesan: (c, s) => toast(isi(s.teks, c.v), 3000),
  };
  const jalankan = async (c, m) => { for (const s of m.langkah) await LANGKAH[s.do](c, s); };
  // alasan sebuah misi tidak bisa dipakai versi game ini, atau null kalau aman
  const cacat = (m) => {
    if (!m?.id || !m.judul || !m.nama || !Array.isArray(m.buka) || !m.buka.length || !Array.isArray(m.langkah) || !m.langkah.length) return 'judul, nama, buka atau langkah kosong';
    if (!letak(m.pos)) return 'pos tidak dikenal';
    for (const s of m.langkah) { if (!Object.hasOwn(LANGKAH, s?.do)) return `langkah "${s?.do}" belum ada di versi game ini`; if (s.kendaraan && s.kendaraan !== 'darat' && !Object.hasOwn(JENIS, s.kendaraan)) return `kendaraan "${s.kendaraan}" belum ada di versi game ini`; if (s.do === 'ke' && s.tempat !== 'pemberi' && !letak(s.tempat)) return `tempat "${s.tempat}" tidak dikenal`; }
    return null;
  };

  /* ---------- isi misi dari database ---------- */
  const TOKOH = [], TEMPAT = [], OJEK = [], EVENT = []; let ojekBuka = null, kabar = null, dimuat = 0, sumber = '';
  const MO = { id: 'ojek', judul: 'Ojek', hadiah: 0, detik: 10, jeda: 0 };
  const posisi = (m) => { if (m.rahasia && P.pos.x < -2500) return [GUA.x + 5, GUA.z + 4]; const p = letak(m.pos); return [p.x, p.z]; };
  const buangTokoh = (o) => { if (o.c) { buang(o.c); scene.remove(o.tanda.grp); } };
  function pasang(j) { // tokoh yang isinya tidak berubah dibiarkan, supaya tidak berkedip
    TEMPAT.splice(0, TEMPAT.length, ...(j.tempat || [])); OJEK.splice(0, OJEK.length, ...(j.penumpang || []).map((p) => ({ ...p, ...p.tokoh, oceh: daftar(p.oceh) })));
    const baru = (j.event || []).filter((e) => !EVENT.some((q) => q.id === e.id)); EVENT.splice(0, EVENT.length, ...(j.event || [])); if (baru.length) kabar = baru[0];
    AKUN.kali = Number(j.kali) || 1; ojekBuka = j.ojek; if (j.ojek) MO.detik = j.ojek.detik;
    const lama = TOKOH.splice(0);
    for (const m of j.misi || []) {
      const e = cacat(m); if (e) { console.warn(`misi "${m?.id}" dilewati: ${e}`); continue; }
      const sidik = JSON.stringify(m), i = lama.findIndex((o) => o.m.id === m.id), o = lama[i];
      if (o && (o.sidik === sidik || A?.o === o || bicaraDgn === o)) { TOKOH.push(o); lama.splice(i, 1); continue; }
      const [x, z] = posisi(m); TOKOH.push({ m, sidik, r: m.tokoh || {}, x, z, ax: x, az: z });
    }
    for (const o of lama) if (A?.o === o || bicaraDgn === o) TOKOH.push(o); else buangTokoh(o);
  }
  let ulang = 0;
  async function muat() {
    dimuat = Date.now(); let j = null;
    try { if (NET) { j = await NET.misiDaftar(); sumber = 'database'; ulang = 0; } } catch (e) {
      console.warn('misi dari database belum bisa dibaca:', e?.message || e);
      if (e?.kode !== 'server_belum' && ulang < 4) setTimeout(muat, 4000 * 3 ** ulang++); // koneksi putus sebentar: coba lagi setelah 4, 12, 36, 108 detik
    }
    if (!j && !TOKOH.length) { try { j = await (await fetch('assets/misi.json?v=1.10.0')).json(); sumber = 'cadangan'; } catch (e) { console.warn('misi cadangan', e); } }
    if (j) { pasang(j); if (M.open) M.buka(); }
  }
  M.muat = muat; muat(); setInterval(() => { if (!document.hidden) muat(); }, 300000); // event baru muncul tanpa muat ulang halaman
  const boleh = (o) => !o.m.rahasia || save.kuda || P.pos.x < -2500, bonus = (h) => Math.floor(h * AKUN.kali);
  const lama = (s) => (s < 5400 ? `${Math.ceil(s / 60)} menit` : s < 172800 ? `${Math.round(s / 3600)} jam` : `${Math.round(s / 86400)} hari`);

  /* ---------- ojek ---------- */
  const TUNGGU = []; let cari = 2, terakhir = [];
  function penumpangBaru(r0 = 30, r1 = 130) {
    const es = edgesNear(6, r0, r1); if (!es.length || !ojekBuka) return null;
    for (let t = 0; t < 14; t++) {
      const e = pick(es), ag = { e, from: random() < 0.5 ? e.a : e.b, s: e.L * acak(0.2, 0.8) }, [x, z] = agentPos(ag, e.w / 2 + 1.9); if (!freeAt(x, z, 0.5) || onRoad(x, z) || TUNGGU.some((q) => hypot(q.x - x, q.z - z) < 25)) continue;
      const pakai = new Set([...TUNGGU.map((q) => q.r.nama), ...terakhir]), r = pick(OJEK.filter((q) => !pakai.has(q.nama))); if (!r) return null;
      const o = { ojek: true, r, x, z, siap: true, h: random() * 6 }, dekat = TEMPAT.filter((t) => { const D = hypot(t.x - x, t.z - z); return t.ojek !== false && D > 260 && D < 1500; });
      if (dekat.length && random() < 0.75) { const t = pick(dekat); o.ke = [t.nama, t.x, t.z]; } else { const [a, b] = jalanDekat(260, 700, x, z); o.ke = [roadNameAt(a, b), a, b]; }
      o.jauh = hypot(o.ke[1] - x, o.ke[2] - z); TUNGGU.push(o); return o;
    }
    return null;
  }
  const ongkos = (j) => bonus(10 + Math.floor(min(j, 4000) / 40));
  const jalanOjek = (o) => async (c) => {
    const { r } = o, [n, a, b] = o.ke; terakhir = [r.nama, ...terakhir].slice(0, max(0, min(9, OJEK.length - 4))); const q = kerbFront(a, b), J = hypot(q[0] - o.x, q[1] - o.z); let sabar = 100;
    TUNGGU.splice(TUNGGU.indexOf(o), 1); o.pergi = true; buang(o.c); scene.remove(o.tanda.grp); c.ikut(r);
    if (r.gaya === 'telat') c.waktu(J / 7.5 + 40, `${r.nama} terlambat dan turun di jalan.`);
    c.a.tiap = (dt) => { if (r.gaya === 'pelan') { const v = laju(); if (v > 14) { sabar -= (v - 14) * 2 * dt; if (random() < dt * 0.5) toast(`${r.nama}: "Pelan-pelan!"`, 1300); } else sabar = min(100, sabar + 2 * dt); if (sabar <= 0) throw { gagal: `${r.nama} turun di jalan. Katanya kamu ngebut.` }; c.teks(`Pelan-pelan ke ${n}. Kesabaran ${max(0, Math.round(sabar))}%`); } };
    c.teks(`Antar ${r.nama} ke ${n}`); await c.ke(q[0], q[1], n); c.stopWaktu(); c.a.tiap = null; c.turun(); toast(`${r.nama}: "${r.tamat}"`, 4200); c.a.akhir = `${r.gaya === 'pelan' && sabar < 60 ? '★★★★' : '★★★★★'} dari ${esc(r.nama)}`; return J;
  };

  /* ---------- jalannya misi ---------- */
  async function mulai(m, o, cerita) {
    if (A) return; const a = { m, o, orang: [], benda: [], teks: '', mulai: Date.now() }; A = a;
    try { a.tiket = await AKUN.mulai(m); } catch (e) { A = null; toast(NET ? NET.errText(e) : 'Misi belum bisa dimulai.', 3500); if (e?.kode === 'misi_tutup' || e?.kode === 'misi_tak_ada') muat(); return; }
    try {
      a.siap = true; $('msJudul').textContent = m.id === 'ojek' ? o.r.nama : m.judul; const J = (await cerita(konteks(a))) || 0;
      a.selesai = true; a.sasaran = null; a.teks = 'Menghitung hadiah…';
      const kurang = m.detik + 1 - (Date.now() - a.tiket.t) / 1000; if (kurang > 0) await new Promise((ok) => setTimeout(ok, kurang * 1000));
      for (;;) {
        try { const h = await AKUN.selesai(a.tiket, J); sfx('buy', 0.9); big(`+${fmt(h)} koin`, a.akhir || `${esc(m.judul)} beres!`, false, 3400); break; }
        catch (e) { if (!(await ask('Hadiah belum terkirim', NET ? NET.errText(e) : 'Koneksi terputus.', 'Coba lagi', 'Lepas hadiahnya'))) break; }
      }
    } catch (e) {
      if (e?.batal) toast('Misi dibatalkan. Bisa diulang kapan saja.', 2400); else if (e?.gagal) big('Yah, gagal', esc(e.gagal), true, 3600); else { console.error('misi', m.id, e); toast('Misinya bermasalah, dihentikan dulu.', 3000); }
    }
    bersihkan(a);
  }
  function bersihkan(a) {
    if (a.sasaran && TOKO.target === a.sasaran) TOKO.guide(null); else if (TOKO.target?.m && !TOKO.target.slug) TOKO.guide(null);
    for (const o of a.orang) buang(o.c); for (const b of a.benda) scene.remove(b); if (a.ikut) { a.ikut.umur = 8; SISA.push(a.ikut); }
    if (A === a) A = null; penanda.grp.visible = false; $('misiHud').classList.add('hidden');
  }
  const putus = (e) => { const a = A; if (!a || a.selesai) return; a.mati = true; if (a.cek) { a.cek = null; a.no(e); } };
  M.batal = async () => { if (A && !A.selesai && await ask('Batalkan misi?', 'Hadiahnya hangus, tapi misinya bisa diulang.', 'Batalkan', 'Lanjut main')) putus(BATAL); };
  $('msBatal').onclick = M.batal;

  async function sapa(o) {
    if (A || bicaraDgn) return; bicaraDgn = o; releaseInput(); const tutup = () => { bicaraDgn = null; };
    if (o.ojek) return say([o.r.ucap, `Tujuannya ${o.ke[0]}.`], o.r.titipan ? 'Titipan' : o.r.nama, async () => {
      const ya = await ask(`${o.r.titipan ? 'Antar' : 'Bonceng'} ${o.r.nama}?`, `Ke ${o.ke[0]}, ${fmt(Math.round(o.jauh))} meter. Ongkos sekitar ${ongkos(o.jauh)} koin.${o.r.gaya === 'telat' ? ' Buru-buru, ada batas waktu.' : o.r.gaya === 'pelan' ? ' Jangan ngebut.' : ''}`, 'Gas!', 'Lain kali'); tutup(); if (ya) mulai(MO, o, jalanOjek(o)); });
    const s = AKUN.sisaJeda(o.m.id);
    if (s > 0) return say(pick([['Matur nuwun yang tadi! Aku istirahat dulu.'], ['Belum ada masalah baru. Tenang, sebentar lagi pasti ada.'], ['Kamu lagi? Aku sampai hafal suara langkahmu.']]).concat(`Balik lagi sekitar ${lama(s)} lagi, ya.`), o.m.nama, tutup);
    say(o.m.buka, o.m.nama, async () => { const ya = await ask(o.m.judul, `${o.m.info} Hadiahnya ${bonus(o.m.hadiah)} koin.`, 'Siap, bantu!', 'Nanti dulu'); tutup(); if (ya) mulai(o.m, o, (c) => jalankan(c, o.m)); });
  }
  let dekat = null;
  M.aksi = () => { if (A?.tombol) { A.ditekan = true; return true; } if (dekat && !A) { sapa(dekat); return true; } return false; };
  $('btnAksi').addEventListener('click', () => { if (!d.paused()) d.aksi(); });
  M.sibuk = () => !!A;
  M.emote = (k) => { if (A) A.emote = k; };
  function kilat() { const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:60;pointer-events:none;transition:opacity .5s'; document.body.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 650); }

  /* ---------- daftar misi (tombol Misi) ---------- */
  M.buka = () => {
    M.open = true; releaseInput(); $('misiList').classList.remove('hidden');
    $('mlInfo').textContent = A ? `Sedang jalan: ${A.m.id === 'ojek' ? `antar ${A.o.r.nama}` : A.m.judul}. Selesaikan dulu sebelum ambil yang lain.` : `${fmt(AKUN.beres())} misi beres. Koinnya bisa dibelanjakan di Dolan Mart.`;
    $('mlOjek').textContent = 'Jadi ojek: cari penumpang terdekat'; $('mlOjek').disabled = !!A; $('mlOjek').classList.toggle('hidden', !ojekBuka);
    $('mlEvent').innerHTML = EVENT.map((e) => `<div><b>${esc(e.judul)}</b>${e.info ? `<span>${esc(e.info)}</span>` : ''}<small>${[e.pengali > 1 ? `Semua hadiah ×${String(Number(e.pengali)).replace('.', ',')}` : '', e.sampai ? `Sampai ${new Date(e.sampai).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : ''].filter(Boolean).join(' · ')}</small></div>`).join('');
    const box = $('mlRows'); box.innerHTML = TOKOH.length ? '' : '<p class="muted">Belum ada misi. Coba lagi sebentar.</p>';
    for (const o of TOKOH.slice().sort((a, b) => !!b.m.event - !!a.m.event || jarak(a) - jarak(b))) {
      const m = o.m, el = document.createElement('div'), s = AKUN.sisaJeda(m.id), kunci = m.rahasia && !save.kuda; el.className = 'mlRow' + (s > 0 || kunci ? ' jeda' : ''); const D = jarak(o);
      el.innerHTML = kunci ? `<b>Misi rahasia</b><span class="sp">Kata orang, ada suara ringkik kuda di hutan dekat Goa Selomangleng.</span><div class="hd"><span>???</span><i>◉ ${bonus(m.hadiah)}</i></div>`
        : `${m.event ? `<em>${esc(EVENT.find((e) => e.id === m.event)?.judul || 'Event')}</em>` : ''}<b>${esc(m.judul)}</b><span class="sp">${esc(m.info)}</span><div class="hd"><span>${esc(m.nama)} · ${D < 1000 ? Math.round(D / 10) * 10 + ' m' : (D / 1000).toFixed(1).replace('.', ',') + ' km'}</span><i>◉ ${bonus(m.hadiah)}</i></div>${A ? '' : `<button>${s > 0 ? `Lagi istirahat ${lama(s)}` : 'Tunjukkan jalan'}</button>`}`;
      const b = el.querySelector('button'); if (b) { b.disabled = s > 0; b.onclick = () => { M.tutup(); TOKO.guide(o.tuju = { get x() { return o.x; }, get z() { return o.z; }, name: `${m.nama}: ${m.judul}` }); toast('Ikuti panahnya, lalu ajak ngobrol.', 2800); }; }
      box.appendChild(el);
    }
  };
  M.tutup = () => { M.open = false; $('misiList').classList.add('hidden'); };
  $('mlTutup').onclick = M.tutup; $('btnMisi').onclick = () => { if (M.open) M.tutup(); else if (!d.paused()) { M.buka(); if (Date.now() - dimuat > 60000) muat(); } };
  $('mlOjek').onclick = () => { M.tutup(); const o = TUNGGU.slice().sort((a, b) => jarak(a) - jarak(b))[0] || penumpangBaru(20, 200); if (!o) return toast('Belum ada penumpang di sekitar sini. Coba pindah jalan.', 2800); TOKO.guide({ x: o.x, z: o.z, name: `${o.r.nama} minta diantar` }); toast(`${o.r.nama} melambai di dekat sini. Ikuti panahnya.`, 2800); };

  /* ---------- tiap frame ---------- */
  M.titik = () => { const out = []; if (A) { if (A.sasaran) out.push([A.sasaran.x, A.sasaran.z, '#ffb454', '★', A.sasaran.name]); return out; } for (const o of TOKOH) if (boleh(o) && !(o.m.rahasia && !save.kuda) && AKUN.sisaJeda(o.m.id) <= 0) out.push([o.x, o.z, '#ffd24a', '!', o.m.judul]); for (const o of TUNGGU) out.push([o.x, o.z, '#7fd0a8', 'O', '']); return out; };
  M.update = (dt) => {
    T += dt; if (kabar && T > 6) { toast(`Event: ${kabar.judul}. Tekan Misi untuk ikut.`, 4500); kabar = null; }
    for (const o of TOKOH) {
      if (o.pergi && (!A || A.o !== o) && hypot(o.ax - P.pos.x, o.az - P.pos.z) > 45) { o.pergi = false; o.siap = false; o.x = o.ax; o.z = o.az; }
      if (o.m.rahasia && (!A || A.o !== o) && !o.pergi) { const p = posisi(o.m); if (p[0] !== o.ax) { [o.ax, o.az] = p; [o.x, o.z] = p; o.siap = false; } }
      if (boleh(o)) rawat(o, dt); else if (o.c) { o.c.group.visible = o.tanda.grp.visible = false; }
    }
    if (!A && (cari -= dt) < 0) { cari = 3; if (TUNGGU.length < 3 && P.pos.y < 3) penumpangBaru(); }
    for (let i = TUNGGU.length - 1; i >= 0; i--) { const o = TUNGGU[i]; if (rawat(o, dt) > 240 && bicaraDgn !== o) { if (o.c) { buang(o.c); scene.remove(o.tanda.grp); } TUNGGU.splice(i, 1); } }
    for (let i = SISA.length - 1; i >= 0; i--) { const o = SISA[i]; o.umur -= dt; muka(o, dt); o.c.group.visible = true; o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, 0); if (o.umur < 0 && jarak(o) > 18 || o.umur < -40) { buang(o.c); SISA.splice(i, 1); } }

    // siapa yang bisa diajak ngobrol
    dekat = null; let bd = P.onBike ? 5 : 3; if (!A && !bicaraDgn && laju() < 4 && P.pos.y < 1.5) for (const o of [...TOKOH, ...TUNGGU]) { if (!o.c || !o.c.group.visible) continue; const D = jarak(o); if (D < bd) { bd = D; dekat = o; } }
    const lab = A?.tombol || (dekat ? (dekat.ojek ? `${dekat.r.titipan ? 'Ambil' : 'Ajak'} ${dekat.r.nama}` : `Ngobrol sama ${dekat.m.nama}`) : d.aksiLain?.()); $('btnAksi').classList.toggle('hidden', !lab); if (lab && lab !== M.lab) $('btnAksi').firstElementChild.textContent = lab; M.lab = lab;

    const a = A; if (!a?.siap) return;
    for (const o of a.orang) if (!o.liar) { const D = jarak(o); o.c.group.visible = D < 120; if (D > 120) continue; muka(o, dt); o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, 0); }
    if (a.ikut) penumpang(a.ikut, dt);
    try { a.tiap?.(dt); } catch (e) { putus(e); return; }
    if (a.sisa != null) { a.sisa -= dt; if (a.sisa <= 0) { putus({ gagal: a.gagalWaktu }); return; } }
    if (a.cek && a.cek(dt)) { a.cek = null; a.ok(); }
    const s = a.sasaran; penanda.grp.visible = !!s && !s.c && s.y == null; if (s && !s.c) { penanda.grp.position.set(s.x, d.groundY(s.x, s.z), s.z); penanda.icon.position.y = 2.4 + sin(T * 3) * 0.12; }
    $('misiHud').classList.remove('hidden'); const tk = a.teks + (a.ekor && a.teks ? a.ekor : ''); if (tk !== a.tampil) $('msTeks').textContent = a.tampil = tk;
    const w = a.sisa == null ? '' : `${Math.floor(a.sisa / 60)}:${String(Math.floor(a.sisa % 60)).padStart(2, '0')}`; if (w !== a.w) { $('msWaktu').textContent = a.w = w; $('msWaktu').classList.toggle('mepet', a.sisa != null && a.sisa < 15); }
  };
  function penumpang(o, dt) { // duduk di boncengan, atau membuntuti pemain yang jalan kaki
    const g = o.c.group, b = bike();
    if (b) {
      const J = JENIS[b.k]; g.visible = !J.tutup; o.x = b.pos.x; o.z = b.pos.z; if (J.bonceng) { const [y, f] = J.bonceng, h = b.heading; g.position.set(b.pos.x + sin(h) * f, b.pos.y + y + (o.c.tinggi || 0), b.pos.z + cos(h) * f); g.rotation.set(0, h, 0); g.rotateZ(b.lean || 0); if (o.c.parts) o.c.gerak(dt, 0, 'ride'); else o.c.gerak(dt, 0); }
    } else {
      g.visible = true; let dx = P.pos.x - o.x, dz = P.pos.z - o.z, D = hypot(dx, dz); if (D > 25) { o.x = P.pos.x - sin(P.heading) * 1.6; o.z = P.pos.z - cos(P.heading) * 1.6; D = 1.6; }
      const v = D > 1.7 ? min(9, (D - 1.5) * 4) : 0; o.v = (o.v || 0) + (v - (o.v || 0)) * min(1, 8 * dt); if (D > 0.1) { const s = min(max(0, D - 1.5), o.v * dt); o.x += dx / D * s; o.z += dz / D * s; } muka(o, dt); g.position.set(o.x, d.groundY(o.x, o.z), o.z); g.rotation.set(0, o.h, 0); o.c.gerak(dt, o.v);
    }
    if ((o.t -= dt) < 0 && o.oceh.length) { o.t = 11 + random() * 6; const t = o.oceh.shift(); o.oceh.push(t); toast(t.startsWith('Mbe') || t.startsWith('Blub') || t.startsWith('Meong') || t.startsWith('Prrr') ? t : `${o.nama}: "${t}"`, 3200); }
  }
  Object.assign(M, { TOKOH, TUNGGU, OJEK, EVENT, TEMPAT, LANGKAH, pasang, sapa, mulai, jalanOjek, penumpangBaru, putus, SISA });
  return M;
}
