/* =========================================================
   Dolan Kediri - misi: ojek (antar orang dan barang) dan misi lucu dengan warganya.
   Isinya (cerita, tokoh, hadiah, event) diambil dari database, tabel dolan_misi dan kawan-kawan;
   assets/misi.json hanya cadangan saat database tidak terjangkau. File ini mesinnya: tiap
   langkah cerita dijalankan LANGKAH, dan `konteks` menunggu pemain sampai, menangkap, melompat.
   ========================================================= */
import { createBengkel } from './rakit.js?v=1.13.0';
import { bukit } from './bukit.js?v=1.13.0';
import { GUA } from './wahana.js?v=1.13.0';
import { MUKA } from './sungai.js?v=1.13.0';
import { barang } from './busana.js?v=1.13.0';
import { MIRING } from './gerak.js?v=1.13.0';
import { renang } from './renang.js?v=1.13.0';
import { KERJA, BATAS, pangkat, labelPangkat, bintang, BUKU, GELAR_TAMAT, LANGGANAN } from './kerja.js?v=1.13.0';
import { createPentol, MP, MANGKAL } from './pentol.js?v=1.13.0';

const { PI, sin, cos, abs, min, max, hypot, random } = Math;
const pick = (a) => a[(random() * a.length) | 0], acak = (a, b) => a + random() * (b - a);
const kocok = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

import { buatKucing, CORAK } from './kucing.js?v=1.13.0';
export function createMisi(d) {
  const { THREE, scene, P, $, AKUN, TOKO, NET, BUSANA, makePerson, animChar, randomPerson, emotePose, showEmote, makeMarker, player, say, ask, toast, big, sfx, fmt, esc, kerbFront, freeAt, onRoad, edgesNear, agentPos, advance, roadNameAt, merge, G, propMat, BANDARA, JENIS, save, releaseInput } = d;
  const M = { open: false, get aktif() { return A; }, get sumber() { return sumber; } };
  let A = null, bicaraDgn = null; // misi yang sedang berjalan, tokoh yang sedang diajak bicara
  const padat = propMat(), mesh = (parts) => { const m = new THREE.Mesh(merge(parts), padat); m.castShadow = true; return m; }; padat.userData.solid = true;
  const bike = () => (P.onBike ? d.bike() : null), laju = () => (P.onBike ? abs(d.bike().speed) : P.speed), jarak = (o) => hypot(o.x - P.pos.x, o.z - P.pos.z);
  const lapang = (x, z, r = 0.45, R = 16, tolak = null) => { for (let k = 0; k <= R; k += 1) for (let i = 0; i < (k ? 8 : 1); i++) { const a = i * PI / 4 + k * 0.4, u = x + sin(a) * k, v = z + cos(a) * k; if (freeAt(u, v, r) && !onRoad(u, v, r + 0.15) && !d.diRel(u, v, r + 0.6) && !d.bridgeHalfWidth(u, v) && !tolak?.(u, v)) return [u, v]; } return null; };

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
    pesanan() { const m = '#1f8f86', t = '#ffd15c', g = new THREE.Group(); g.add(mesh([[G.box(0.4, 0.38, 0.38, 0.03), m, 0, 0.21, 0], [G.box(0.42, 0.05, 0.4, 0.02), '#166d66', 0, 0.42, 0], [G.box(0.41, 0.05, 0.39, 0.01), t, 0, 0.24, 0], [G.ring(0.07, 0.012), '#1d1f22', 0, 0.46, 0]])); return { group: g, tinggi: 0.4, gerak() {} }; }, // tas antar untuk pesanan kafe
    kucing(col) { const k = buatKucing(col ? { ...CORAK.oranye, dasar: col, gelap: '#' + new THREE.Color(col).multiplyScalar(0.55).getHexString() } : CORAK.oranye, 1.45), g = k.group; return { group: g, tinggi: 0.55, gerak(dt, v) { k.gerak(dt, v, v > 0.1 ? 0 : 1, sin(performance.now() * 0.0007) * 0.5); } }; },
    ayam(col = '#c8502c') { const g = new THREE.Group(), b = mesh([[G.ball(0.17), col, 0, 0.32, 0, 0, 0, 0, 0.85, 0.9, 1.15], [G.caps(0.07, 0.14), '#f2b53c', 0, 0.52, 0.13, 0.25], [G.ball(0.085), '#f2b53c', 0, 0.65, 0.17], [G.cyl(0.0, 0.03, 0.09, 6), '#e0982a', 0, 0.645, 0.28, PI / 2], [G.box(0.025, 0.09, 0.13, 0.012), '#d6281e', 0, 0.74, 0.16], [G.ball(0.03), '#d6281e', 0, 0.58, 0.25],
      [G.ball(0.016), '#1a1412', 0.06, 0.67, 0.225], [G.ball(0.016), '#1a1412', -0.06, 0.67, 0.225], ...[-0.5, -0.1, 0.3].map((a, i) => [G.caps(0.035, 0.26), ['#1f5f4a', '#24406b', '#2a2027'][i], 0, 0.5 + a * 0.1, -0.24 - a * 0.05, -0.5 - a]), [G.ball(0.1), '#8f2f1c', 0.12, 0.34, -0.02, 0, 0, 0, 0.4, 0.8, 1.2], [G.ball(0.1), '#8f2f1c', -0.12, 0.34, -0.02, 0, 0, 0, 0.4, 0.8, 1.2], [G.cyl(0.014, 0.014, 0.2, 6), '#e0982a', 0.05, 0.1, 0], [G.cyl(0.014, 0.014, 0.2, 6), '#e0982a', -0.05, 0.1, 0]]); g.add(b);
      g.scale.setScalar(1.3); let f = random() * 6; return { group: g, tinggi: 0.6, gerak(dt, v) { f += dt * (2 + v * 4); b.position.y = abs(sin(f)) * min(0.12, v * 0.03); b.rotation.x = v < 0.2 ? max(0, sin(f * 0.7)) * 0.7 : 0.1; b.rotation.z = sin(f) * min(0.15, v * 0.05); } }; },
  };
  const TAMBAHAN = { // benda yang menempel di badan orang
    astronot: (p) => { (p.topi || p.head).add(mesh([[G.ball(0.25), '#f7f7f5', 0, 0.11, -0.02], [G.ball(0.2), '#2f4f7a', 0, 0.11, 0.085, 0, 0, 0, 1, 0.8, 0.9], [G.box(0.1, 0.02, 0.02, 0.01), '#bfe0f5', -0.06, 0.17, 0.26, 0, 0, 0.3]])); (p.dada || p.torso).add(mesh([[G.box(0.4, 0.5, 0.2, 0.07), '#e6e6e6', 0, 0.3, -0.22], [G.box(0.2, 0.13, 0.05, 0.02), '#8f98a8', 0, 0.28, 0.15], [G.ball(0.02), '#e2392e', 0.05, 0.3, 0.18], [G.ball(0.02), '#3f9b52', -0.05, 0.3, 0.18]])); },
    kardus: (p) => { const c = '#c79a5e', k = '#8a6430'; (p.topi || p.head).add(mesh([[G.box(0.46, 0.42, 0.42, 0.02), c, 0, 0.13, 0], [G.box(0.12, 0.12, 0.02, 0.01), '#fff8ea', 0.1, 0.16, 0.21], [G.box(0.12, 0.12, 0.02, 0.01), '#fff8ea', -0.1, 0.16, 0.21], [G.ball(0.03), '#1a1412', 0.1, 0.15, 0.225], [G.ball(0.03), '#1a1412', -0.08, 0.18, 0.225], [G.box(0.2, 0.04, 0.02, 0.01), k, 0, 0.0, 0.21], [G.cyl(0.01, 0.01, 0.2, 6), k, 0, 0.42, 0], [G.ball(0.04), '#e2583e', 0, 0.53, 0]]));
      (p.dada || p.torso).add(mesh([[G.box(0.54, 0.56, 0.4, 0.02), c, 0, 0.27, 0], [G.box(0.3, 0.2, 0.02, 0.01), '#fff8ea', 0, 0.32, 0.2], [G.ball(0.03), '#e2583e', -0.08, 0.34, 0.21], [G.ball(0.03), '#f2b53c', 0, 0.34, 0.21], [G.ball(0.03), '#3f9b52', 0.08, 0.34, 0.21]])); },
    badut: (p) => (p.topi || p.head).add(mesh([[G.ball(0.045), '#e2392e', 0, 0.09, 0.165], [G.ball(0.1), '#e2583e', 0.17, 0.16, -0.02], [G.ball(0.1), '#e2583e', -0.17, 0.16, -0.02], [G.cyl(0.01, 0.09, 0.2, 14), '#5b8fd0', 0, 0.36, 0], [G.ball(0.035), '#fff', 0, 0.47, 0]])),
    karung: (p) => (p.dada || p.torso).add(mesh([[G.ball(0.22), '#b58548', 0, 0.26, -0.24, 0, 0, 0, 1, 1.1, 0.8], [G.cyl(0.09, 0.05, 0.1, 10), '#9a6c34', 0, 0.52, -0.22], [G.cyl(0.07, 0.07, 0.02, 14), '#f6c453', 0, 0.28, -0.42, PI / 2]])),
  };
  function buat(r) { // r = { rupa, barang, khusus }
    if (Object.hasOwn(KHUSUS, r.khusus || '')) return KHUSUS[r.khusus](r.warna);
    const c = makePerson(r.rupa || randomPerson()); for (const id of r.barang || []) if (barang(id) && barang(id).slot !== 'kaos') BUSANA.tempel(c, id); if (Object.hasOwn(TAMBAHAN, r.khusus || '')) TAMBAHAN[r.khusus](c.parts); if (r.skala) c.group.scale.setScalar(r.skala);
    c.gerak = (dt, v, mode, duduk) => { animChar(c, v, dt, mode, duduk); emotePose(c, dt); }; return c;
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
    if (!o.siap && D < 90) { const q = lapang(o.x, o.z, 0.45, 20, (u, v) => TOKOH.some((p) => p !== o && p.siap && !p.pergi && hypot(p.x - u, p.z - v) < 3.5)); if (q || (o.coba = (o.coba || 0) + dt) > 4) { if (q) [o.x, o.z] = q; o.siap = true; } }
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
      a, v: a.v = {}, teks: (t) => { a.teks = t; }, tunggu,
      tidur: (s) => tunggu((dt) => (s -= dt) <= 0),
      bicara: (lines, who = a.m.nama) => { cekHidup(); return new Promise((ok, no) => say(lines.map((t) => isi(t, c.v)), who, () => { a.v0 = 0; if (A === a && !a.mati) ok(); else no(BATAL); })); },
      waktu: (s, gagal) => { a.sisa = s; a.gagalWaktu = gagal || 'Waktunya habis.'; }, stopWaktu: () => { a.sisa = null; },
      gagal: (t) => { throw { gagal: t }; },
      // pergi ke satu titik. bablas: cukup lewat, tidak perlu berhenti
      async ke(x, z, nama, o = {}) {
        const s = a.sasaran = { x, z, name: nama, m: true, y: o.y }; TOKO.guide(s); if (o.teks) a.teks = o.teks;
        await tunggu((dt) => {
          const D = jarak(s); if (!o.pas && !s.rapi && D < 80) { const q = lapang(s.x, s.z, 0.6); if (q) [s.x, s.z] = q; s.rapi = true; }
          return D < (o.r || (P.onBike ? 7 : 3.4)) && (o.bablas || (laju() < 7 && tinggi() < 2)) && (!o.syarat || o.syarat());
        });
        a.sasaran = null; if (TOKO.target === s) TOKO.guide(null); return s;
      },
      naik: (cocok, teks) => { a.teks = teks; return tunggu(() => P.onBike && cocok(d.bike())); },
      aksi: async (label) => { a.tombol = label; await tunggu(() => a.ditekan); a.tombol = null; a.ditekan = false; },
      ikut(r) { const o = a.ikut = { c: buat(r), x: a.o.x, z: a.o.z, h: a.o.h || 0, oceh: kocok(r.oceh || []), t: 9, nama: r.nama }; scene.add(o.c.group); return o; },
      turun() { const o = a.ikut; a.ikut = null; if (!o) return; const h = P.heading, q = [[1.7, 0], [-1.7, 0], [2.4, 1.5], [-2.4, 1.5], [0, -2.4]].map(([s, f]) => [P.pos.x + cos(h) * s + sin(h) * f, P.pos.z - sin(h) * s + cos(h) * f]).find(([x, z]) => freeAt(x, z, 0.4)); if (q) [o.x, o.z] = q; o.y = 0; o.umur = 14; SISA.push(o); salam(o.c, 1); },
      orang(r, x, z) { const o = { c: buat(r), x, z, h: 0 }; scene.add(o.c.group); a.orang.push(o); return o; },
      benda(m, x, y, z) { m.position.set(x, y + bukit(x, z), z); scene.add(m); a.benda.push(m); return m; },
      buangBenda(m) { scene.remove(m); a.benda = a.benda.filter((q) => q !== m); },
      lepasOrang(o) { a.orang = a.orang.filter((q) => q !== o); o.umur = 12; SISA.push(o); },
      hilang(o) { a.orang = a.orang.filter((q) => q !== o); buang(o.c); },
    };
    return c;
  }
  const tinggi = () => P.pos.y - bukit(P.pos.x, P.pos.z); // di atas tanah setempat
  const SISA = []; // orang yang sudah selesai urusannya, melambai sebentar lalu pergi
  const jalanDekat = (rMin, rMax, x = P.pos.x, z = P.pos.z) => { // titik trotoar acak
    const es = edgesNear(6, rMin, rMax, x, z); if (!es.length) return kerbFront(x + rMin, z);
    const e = pick(es), ag = { e, from: random() < 0.5 ? e.a : e.b, s: e.L * acak(0.25, 0.75) }; const [u, v] = agentPos(ag, e.w / 2 + (e.c <= 3 ? 1.35 : 0.9)); return lapang(u, v, 0.45, 24) || kerbFront(u, v);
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
    o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.y = o.h; o.c.gerak(dt, o.v || 0); return D;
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
  const letak = (t) => { const q = typeof t === 'string' ? TEMPAT.find((k) => k.nama === t) : Array.isArray(t) && t.length === 2 && t.every(Number.isFinite) ? { x: t[0], z: t[1] } : null; if (!q) return q; const [x, z] = d.depan(q.x, q.z); return { ...q, x, z }; };
  const titik = (c, s) => { if (s.tempat === 'pemberi') return { x: c.a.o.x, z: c.a.o.z, nama: c.a.m.nama, pas: true }; const t = letak(s.tempat), [x, z] = s.pas ? [t.x, t.z] : kerbFront(t.x, t.z); return { x, z, nama: s.nama || t.nama || 'Tujuan', pas: s.pas }; };
  const pusat = (c) => (jarak(c.a.o) < 30 ? c.a.o : { x: P.pos.x, z: P.pos.z }); // misi bisa saja sudah berpindah tempat
  const bendaCari = (j, w) => j === 'sandal' ? mesh([[G.box(0.3, 0.08, 0.7, 0.04), w, 0, 0.08, 0], [G.ring(0.13, 0.03), '#fff8ea', 0, 0.13, 0.08, 0.3, 0, 0], [G.cyl(0.02, 0.02, 0.1, 6), '#fff8ea', 0, 0.15, 0.2]])
    : j === 'balon' ? mesh([[G.ball(0.34, 18), w, 0, 0, 0, 0, 0, 0, 1, 1.15, 1], [G.cyl(0.0, 0.05, 0.07, 8), w, 0, -0.41, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [G.cyl(0.005, 0.005, 0.16, 5), '#fff1d2', Math.sin(i * 1.1) * 0.035, -0.5 - i * 0.15, Math.cos(i * 1.1) * 0.02, 0, 0, Math.cos(i * 1.1 + 0.55) * 0.23])])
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
    async naik(c, s) { // kendaraan tertentu disiapkan di tepi jalan dekat pemain kalau tidak ada di sekitar
      const k = s.kendaraan === 'darat' ? 'vespa' : s.kendaraan; // "darat": apa saja boleh, tetapi satu vespa tetap disiapkan
      const b = !P.onBike || !bolehNaik(s.kendaraan, d.bike().k) ? !JENIS[k].terbang && !JENIS[k].air && d.siapkan(k, P.pos.x, P.pos.z) : null;
      if (b) { c.a.sasaran = { x: b.pos.x, z: b.pos.z, name: JENIS[b.k].nama, m: true }; TOKO.guide(c.a.sasaran); }
      await c.naik((q) => bolehNaik(s.kendaraan, q.k), s.teks || `Naik ${JENIS[s.kendaraan]?.nama || 'kendaraan darat'} dulu`);
      if (b) { if (TOKO.target === c.a.sasaran) TOKO.guide(null); c.a.sasaran = null; }
    },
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
      const kol = s.kolam && d.kolamId(s.kolam), W = s.warna || WARNA, B = (kol ? kocok(Array.from({ length: 40 }, (_, i) => kol.F.ke(kol.x0 + 1.5 + (kol.x1 - kol.x0 - 3) * ((i % 5) + 0.5) / 5, kol.z0 + 1.5 + (kol.z1 - kol.z0 - 3) * (Math.floor(i / 5) + 0.5) / 8))).slice(0, s.jumlah || 5) : sekitar(pusat(c), s.jumlah || 5, ...(s.jarak || [8, 36]))).map(([x, z], i) => { const m = c.benda(bendaCari(s.benda, W[i % W.length]), x, 1, z); m.userData = { x, z, f: random() * 6 }; return m; }), n = B.length; let dapat = 0;
      if (!n) c.gagal('Tempatnya terlalu sempit untuk mencari. Coba lagi dari tempat yang lebih lapang.');
      await c.tunggu((dt) => {
        let bd = 1e9;
        for (const m of B) {
          if (!m.parent) continue; const u = m.userData; if (s.lompat) m.position.set(u.x + sin(T * 0.7 + u.f) * 0.8, bukit(u.x, u.z) + 3.15 + sin(T * 1.3 + u.f) * 0.2, u.z + cos(T * 0.6 + u.f) * 0.8), m.rotation.set(-0.2 * sin(T * 0.6 + u.f), 0, -0.24 * cos(T * 0.7 + u.f)); /* condong ke arah hanyutnya */ else { m.rotation.y += dt * 1.6; m.position.y = bukit(u.x, u.z) + (kol ? kol.y - 0.05 : 0) + (m.isSprite ? (kol ? 0.45 : 0.8) : 0.25) + sin(T * 3 + u.f) * 0.12; }
          const D = hypot(m.position.x - P.pos.x, m.position.z - P.pos.z); if (s.lompat ? D < 1.25 && !P.onBike && tinggi() > 0.45 : D < 1.4) { c.buangBenda(m); dapat++; sfx('buy', 0.5); toast(pick(daftar(s.kata || 'Dapat!')), 1300); } else bd = min(bd, D);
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
      for (let i = 0; i < n; i++) { const [x, y0, z] = s.titik[i], y = y0 + (JENIS[k].air ? MUKA : 0), m = c.benda(mesh([[G.ring(5, 0.4), '#ffd24a']]), x, y, z); m.rotation.y = Math.atan2(x - px, z - pz); [px, pz] = [x, z]; await c.ke(x, z, `${s.nama || 'Cincin'} ${i + 1} dari ${n}`, { r: 6.5, bablas: true, pas: true, y, teks: `${s.nama || 'Cincin'} ${i + 1} dari ${n}${terbang ? `, tinggi ${y} m` : ''}`, syarat: () => bike()?.k === k && abs(P.pos.y + 1.5 - y) < 6 }); c.buangBenda(m); sfx('whoosh', 0.8); }
    },
    jaga(c, s) { // bawaan yang rusak kalau ngebut, nabrak atau lompat; berlaku sampai misi selesai
      let sisa = 100, y0 = 0; const batas = s.batas ?? 13; c.a.v0 = 0;
      c.a.tiap = (dt) => { const v = laju(); if (v > batas) sisa -= (v - batas) * 1.1 * dt; if (c.a.v0 - v > 5) sisa -= 12; if (tinggi() > 0.6 && y0 <= 0.6) sisa -= 9; c.a.v0 = v; y0 = tinggi(); c.a.ekor = `. ${s.nama} ${max(0, Math.round(sisa))}%`; if (sisa <= 0) throw { gagal: s.gagal || `${s.nama} habis di jalan.` }; };
    },
    /* adu cepat dengan beberapa lawan. lintas = id kolam (renang.js; "bolak" = berapa kali panjang kolam) atau
       daftar titik [x, z] untuk lomba lari. Lolos kalau masuk "juara" besar (bawaan 1). */
    async lomba(c, s) {
      const L = daftar(s.lawan), air = typeof s.lintas === 'string' ? d.kolamId(s.lintas) : null; if (!air && !Array.isArray(s.lintas)) c.gagal('Lintasannya sedang ditutup.');
      const n = L.length + 1, tengah = Math.floor(n / 2); let jalur; // jalur(i) = titik yang dilewati peserta ke-i; pemain di tengah
      if (air) { const lebar = (air.x1 - air.x0) / Math.max(air.lajur || n, n), x0 = (air.x0 + air.x1) / 2 - (n - 1) / 2 * lebar, tepi = [air.z1 - 0.9, air.z0 + 0.9]; jalur = (i) => Array.from({ length: (s.bolak || 2) + 1 }, (_, k) => air.F.ke(x0 + i * lebar, tepi[k % 2])); }
      else jalur = (i) => s.lintas.map(([x, z], k) => { const [a, b] = s.lintas[max(0, k - 1)], [e, f] = s.lintas[min(s.lintas.length - 1, k + 1)], D = hypot(e - a, f - b) || 1, g = (i - tengah) * 0.95; return [x - (f - b) / D * g, z + (e - a) / D * g]; });
      const J0 = jalur(tengah), arah = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]); let siap = 0;
      const R = L.map((u, i) => { const J = jalur(i < tengah ? i : i + 1), o = c.orang(u.tokoh || pick(WARGA_LUCU), J[0][0], J[0][1]); return Object.assign(o, { J, k: 1, u, liar: true, h: arah(J[0], J[1]), v: 0, f: random() * 6, jauh: 0, nama: u.nama || `Lawan ${i + 1}` }); });
      const gambar = (o, dt) => { o.c.group.visible = jarak(o) < 140; if (!o.c.group.visible) return; if (air && !o.naik) renang(o.c, o.x, air.y, o.z, o.h, o.v, dt); else { o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, o.v); } };
      c.a.tiapLomba = (dt) => { for (const o of R) gambar(o, dt); };
      c.a.sasaran = { x: J0[0][0], z: J0[0][1], name: 'Garis start', m: true, y: air ? 0 : undefined }; TOKO.guide(c.a.sasaran);
      await c.tunggu(() => { c.teks(P.onBike ? 'Turun dari kendaraan dulu' : air ? 'Masuk ke kolam, ambil lajur yang ada bintangnya' : 'Berdiri di garis start yang ada bintangnya'); return !P.onBike && jarak(c.a.sasaran) < 1.6 && (!air || d.berenang()); });
      for (const k of ['3', '2', '1']) { big(k, 'Siap di garis start', false, 850); c.teks('Jangan mulai dulu'); let t = 0.9; await c.tunggu((dt) => { if (!siap && jarak({ x: J0[0][0], z: J0[0][1] }) > 2.6) { siap = 1; toast('Curi start! Kembali ke bintang.', 1600); } if (siap) { if (jarak({ x: J0[0][0], z: J0[0][1] }) < 1.6) siap = 0; return false; } return (t -= dt) <= 0; }); }
      big('MULAI!', air ? 'Sentuh ujung kolam, lalu balik' : 'Ikuti bintangnya', false, 1300); sfx('whoosh', 0.8);
      const total = (J) => { let q = 0; for (let k = 1; k < J.length; k++) q += hypot(J[k][0] - J[k - 1][0], J[k][1] - J[k - 1][1]); return q; }, T0 = total(J0); let k = 1, t = 0, tiba = 0, titikku = () => { c.a.sasaran = { x: J0[k][0], z: J0[k][1], name: k === J0.length - 1 ? 'Finis' : air ? 'Ujung kolam' : `Titik ${k}`, m: true }; TOKO.guide(c.a.sasaran); }; titikku();
      const maju = (o) => { let q = o.tamat ? T0 : 0; if (!o.tamat) { for (let i = o.k; i < o.J.length; i++) q += i === o.k ? hypot(o.J[i][0] - o.x, o.J[i][1] - o.z) : hypot(o.J[i][0] - o.J[i - 1][0], o.J[i][1] - o.J[i - 1][1]); q = T0 - q; } return q; };
      await c.tunggu((dt) => {
        t += dt; const aku = maju({ J: J0, k, x: P.pos.x, z: P.pos.z }); if (P.onBike) throw { gagal: 'Naik kendaraan waktu lomba? Didiskualifikasi.' };
        if (hypot(P.pos.x - J0[k][0], P.pos.z - J0[k][1]) > 90) throw { gagal: 'Kamu keluar dari lintasan.' };
        for (const o of R) { if (o.tamat) { o.v = 0; continue; }
          const mau = (o.u.laju || (air ? 2.3 : 7.6)) * (1 + sin(t * 0.35 + o.f) * 0.09) * (maju(o) - aku > (air ? 9 : 22) ? 0.9 : 1); o.v += (mau - o.v) * min(1, dt * 2.5); let sisa = o.v * dt; // yang unggul jauh sedikit mengendur
          while (sisa > 0 && !o.tamat) { const [x, z] = o.J[o.k], D = hypot(x - o.x, z - o.z); if (D <= sisa) { o.x = x; o.z = z; sisa -= D; if (++o.k >= o.J.length) { o.tamat = ++tiba; toast(`${o.nama} sampai duluan!`, 1500); } } else { o.x += (x - o.x) / D * sisa; o.z += (z - o.z) / D * sisa; sisa = 0; } }
          if (!o.tamat) { let a = (arah([o.x, o.z], o.J[o.k]) - o.h) % (2 * PI); if (a > PI) a -= 2 * PI; if (a < -PI) a += 2 * PI; o.h += a * min(1, dt * 5); }
        }
        if (hypot(P.pos.x - J0[k][0], P.pos.z - J0[k][1]) < (air ? 1.5 : 3.2)) { if (++k >= J0.length) return true; sfx('buy', 0.4); titikku(); }
        const pos = 1 + R.filter((o) => o.tamat || maju(o) > aku).length; c.teks(`Posisi ${pos} dari ${n}. ${air ? `Lintasan ${k} dari ${J0.length - 1}` : `Sisa ${Math.max(0, Math.round(T0 - aku))} m`}`); return false;
      });
      c.a.sasaran = null; TOKO.guide(null); const juara = tiba + 1; Object.assign(c.v, { juara, n, detik: Math.round(t) }); big(juara === 1 ? 'JUARA!' : `Juara ${juara}`, `${Math.round(t)} detik`, false, 2600); await c.tidur(1.6);
      for (const o of R) { o.v = 0; if (air) { o.naik = false; } }
      if (juara > (s.juara || 1)) c.gagal(isi(s.gagal || 'Finis nomor {juara} dari {n}. Coba lagi, ya.', c.v));
    },
    /* adu penalti. bola = titik putih [x, z], gawang = tengah garis gawang [x, z] */
    async penalti(c, s) {
      const [bx, bz] = s.bola, [gx, gz] = s.gawang, D = hypot(gx - bx, gz - bz), fx = (gx - bx) / D, fz = (gz - bz) / D, sx = -fz, sz = fx, n = s.jumlah || 5, perlu = min(n, s.minimal ?? 3), LEBAR = 3.3, y0 = d.groundY(bx, bz); let gol = 0;
      const bola = c.benda(mesh([[G.ball(0.13, 14), '#fbfbf7', 0, 0, 0], ...[[0, 1, 0], [0, -1, 0], [0.89, 0.45, 0], [0.28, 0.45, 0.85], [-0.72, 0.45, 0.53], [-0.72, 0.45, -0.53], [0.28, 0.45, -0.85], [0.72, -0.45, 0.53], [-0.28, -0.45, 0.85], [-0.89, -0.45, 0], [-0.28, -0.45, -0.85], [0.72, -0.45, -0.53]].map((q) => [G.ball(0.05, 8), '#22242a', q[0] * 0.088, q[1] * 0.088, q[2] * 0.088])]), bx, 0.14, bz), panah = c.benda(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 4).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd24a' })), bx, 0.35, bz);
      const K = Object.assign(c.orang(s.kiper || pick(WARGA_LUCU), gx, gz), { liar: true, h: Math.atan2(-fx, -fz) }); let lompatK = 0, sisi = 0, jatuh = 0;
      c.a.tiapLomba = (dt) => { const q = lompatK; K.c.group.position.set(gx + sx * sisi * q * 2.1, d.groundY(gx, gz) + sin(min(1, q) * PI) * 0.5 + q * 0.18, gz + sz * sisi * q * 2.1); K.c.group.rotation.set(0, K.h, 0); K.c.gerak(dt, 0); if (q) { K.c.group.rotation.z = sisi * q * 1.35; for (const S of ['L', 'R']) K.c.parts['arm' + S].rotation.x = -2.9 * min(1, q * 2); } };
      const diri = { x: bx - fx * 2.2, z: bz - fz * 2.2, name: 'Titik penalti', m: true };
      for (let i = 0; i < n; i++) {
        bola.position.set(bx, y0 + 0.14, bz); panah.visible = false; lompatK = 0; c.a.sasaran = diri; TOKO.guide(diri); Object.assign(c.v, { i: i + 1, n, gol });
        await c.tunggu(() => { c.teks(`Tendangan ${i + 1} dari ${n}, gol ${gol}. ${P.onBike ? 'Turun dulu' : 'Berdiri di belakang bola'}`); return !P.onBike && jarak(diri) < 1.3 && laju() < 0.4; }); c.a.sasaran = null; TOKO.guide(null);
        let t = random() * 6, bidik = 0; const cepat = 1.7 + i * 0.22; panah.visible = true; c.a.tombol = 'Tendang'; c.a.ditekan = false; c.teks(`Tendangan ${i + 1} dari ${n}, gol ${gol}. Tekan Tendang waktu panahnya pas`);
        await c.tunggu((dt) => { t += dt * cepat; bidik = sin(t) * 1.25; const h = Math.atan2(fx * D + sx * bidik * LEBAR, fz * D + sz * bidik * LEBAR); panah.position.set(bx + sin(h) * 1.1, y0 + 0.3, bz + cos(h) * 1.1); panah.rotation.y = h; P.heading = Math.atan2(fx, fz); d.cam.yaw += Math.atan2(sin(P.heading - d.cam.yaw), cos(P.heading - d.cam.yaw)) * min(1, dt * 4); d.cam.pitch += (0.3 - d.cam.pitch) * min(1, dt * 3); if (jarak(diri) > 2.6) { P.pos.x = diri.x; P.pos.z = diri.z; } return c.a.ditekan; });
        c.a.tombol = null; c.a.ditekan = false; panah.visible = false; player.tendang = 0.5; c.teks('Bolanya melaju…'); sfx('whoosh', 0.8);
        const tujuan = bidik * LEBAR, tinggi1 = 0.5 + random() * 1.1, tebak = random() < 0.35 + i * 0.05 ? Math.sign(tujuan) || 1 : pick([-1, 1, 0]), luar = abs(tujuan) > LEBAR + 0.25, kena = !luar && (tebak === 0 ? abs(tujuan) < 0.9 : Math.sign(tujuan) === tebak && abs(tujuan) < 2.35); sisi = tebak; let u = 0; // sudut jauh tidak terjangkau kiper
        await c.tunggu((dt) => { u += dt / 0.55; const q = min(u, kena ? 0.94 : 1.12); lompatK = tebak ? min(1, max(0, u - 0.15) * 1.5) : 0; bola.position.set(bx + fx * D * q + sx * tujuan * q, y0 + 0.14 + sin(min(1, q) * PI * 0.6) * tinggi1, bz + fz * D * q + sz * tujuan * q); bola.rotation.x += dt * 20; return u >= 1.5; });
        if (!kena && !luar) { gol++; sfx('buy', 0.7); } big(luar ? 'Melenceng!' : kena ? 'Ditepis!' : 'GOL!', luar ? 'Panahnya terlalu ke pinggir' : kena ? pick(daftar(s.ejek || 'Kipernya sudah baca arahmu.')) : `${gol} dari ${i + 1}`, false, 1300); await c.tidur(1.3);
        const sisaT = n - i - 1; if (gol + sisaT < perlu || gol >= perlu && s.cukup) break;
      }
      c.v.gol = gol; c.v.n = n; c.buangBenda(bola); c.buangBenda(panah); c.a.tiapLomba = null; if (gol < perlu) c.gagal(isi(s.gagal || 'Gol {gol} dari {n}. Coba lagi, ya.', c.v)); c.lepasOrang(K);
    },
    waktu: (c, s) => { if (s.detik > 0) c.waktu(s.detik, s.gagal); else c.stopWaktu(); },
    tunggu: (c, s) => c.tidur(s.detik),
    pesan: (c, s) => toast(isi(s.teks, c.v), 3000),
    // masuk ke sebuah toko, lihat beberapa barang, lalu keluar. Toko yang gagal dibuka atau kosong dilewati
    async mampir(c, s) {
      for (const t of pilihToko(s.jenis, s.toko)) {
        const q = c.a.mampir = { toko: t, mau: s.lihat || 3, butuh: s.lihat || 3, ada: new Set(), selesai: false, lewat: false };
        const mall = !!t.lantai, o = mall ? d.pintuMall() : t; Object.assign(c.v, { toko: t.name, butuh: q.butuh });
        c.a.sasaran = { x: o.x, z: o.z, name: t.name, m: true }; TOKO.guide(c.a.sasaran);
        const teks = isi(s.teks || 'Mampir ke {toko}, lihat {butuh} barang', c.v) + (mall ? `. Mall Alun-Alun, lantai ${t.lantai} unit ${t.unit}` : '');
        await c.tunggu(() => { c.teks(q.ada.size ? `${teks} (${q.ada.size} dari ${q.butuh})` : teks); return q.selesai || q.lewat; });
        if (TOKO.target === c.a.sasaran) TOKO.guide(null); c.a.sasaran = null; c.a.mampir = null;
        if (q.selesai) return; toast(`${t.name} sedang tidak bisa dikunjungi. Pindah ke toko lain.`, 3000);
      }
      c.gagal('Semua tokonya sedang tutup. Coba lagi nanti, ya.');
    },
  };
  /* toko untuk langkah mampir: semua toko terdaftar yang buka punya giliran sama (diacak menurut tanggal dan nama pemain).
     Kalau belum ada yang terdaftar, dipakai kafe asli di dalam game. Toko contoh dan toko tanpa daftar barang tidak pernah dipilih. */
  const KULINER = /kopi|coffee|kafe|cafe|eatery|makan|minum|kuliner|warung|resto|bakso|jajan|kue|roti/i;
  const acakNama = (t) => { let h = 2166136261; for (const k of t) h = Math.imul(h ^ k.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
  function pilihToko(jenis, id) { // id: misi sponsor, hanya toko itu
    const buka = [...TOKO.shops.filter((t) => !t.lokal), ...(d.tenant?.() || [])].filter((t) => !t.demo && !t.belum); if (id != null) return buka.filter((t) => String(t.id) === String(id)); const cocok = (t) => jenis !== 'kuliner' || t.lantai === 5 || KULINER.test(`${t.category} ${t.name}`);
    let L = buka.filter(cocok); if (!L.length) L = TOKO.shops.filter((t) => KAFE.includes(t.slug) && !t.belum);
    const kunci = `${new Date().toLocaleDateString('en-CA')}|${AKUN.me?.nama || 'tamu'}|`; return L.map((t) => [acakNama(kunci + t.id), t]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  }
  // kabar dari toko.js. Misi hanya tahu barang yang dibuka; isi keranjang dan tombol pesan tidak pernah dibaca
  TOKO.kabar = (apa, s, p) => {
    const a = A, q = a?.mampir; if (!q || a.mati || String(q.toko.id) !== String(s.id)) return;
    if (apa === 'gagal') { q.lewat = true; return; }
    if (apa === 'masuk') { const n = s.products?.length || 0; if (!n) { q.lewat = true; return; } q.butuh = min(q.mau, n); if (!s.lokal && !q.tercatat) { q.tercatat = true; NET?.shopHit(s.id, 'misi'); } toast(`Lihat ${q.butuh} barang di rak atau di daftar, lalu keluar.`, 3500); return; }
    if (apa === 'lihat') { if (q.ada.has(p.id)) return; q.ada.add(p.id); a.v.barang = p.name; const n = q.ada.size; if (n <= q.butuh) toast(n < q.butuh ? `${n} dari ${q.butuh} sudah dilihat.` : 'Cukup. Kamu boleh keluar dari toko.', 2200); return; }
    if (apa === 'keluar') { if (q.ada.size >= q.butuh) q.selesai = true; else if (!q.lewat) toast(`Tinggal ${q.butuh - q.ada.size} barang lagi di ${s.name}.`, 3000); }
  };
  // petunjuk hari ini: daftar ke-n, n = berapa kali misinya sudah selesai
  LANGKAH.bergilir = async (c, s) => { for (const q of s.daftar[AKUN.hitung(c.a.m.id) % s.daftar.length]) await LANGKAH[q.do](c, q); };
  // Pak Pol mengejar dari belakang (polisi.js). Lolos atau berhenti sama saja: akhirnya beliau sampai juga
  LANGKAH.dikejar = async (c, s) => {
    const p = d.polisi(); let hasil = null; c.a.usai = () => p.bubar(); c.teks('Jalan dulu, ada yang aneh di belakang');
    await c.tunggu(() => p.siapKejar()); p.kejar({ misi: true, selesai: (h) => { hasil = h; } }); c.teks(s.teks || 'Kabur dari Pak Pol, atau berhenti baik-baik'); await c.tunggu(() => hasil);
    if (hasil !== 'tangkap') { toast('Pak Pol kehabisan bensin. Beliau menyusul jalan kaki.', 3600); c.teks('Berhenti dulu. Pak Pol lari menyusul'); await c.tunggu(() => p.laju() < 1.5); p.susul(); await c.tunggu(() => p.sampai()); }
  };
  const jalankan = async (c, m) => { for (const s of m.langkah) await LANGKAH[s.do](c, s); };
  // alasan sebuah misi tidak bisa dipakai versi game ini, atau null kalau aman
  const cacat = (m) => {
    if (!m?.id || !m.judul || !m.nama || !Array.isArray(m.buka) || !m.buka.length || !Array.isArray(m.langkah) || !m.langkah.length) return 'judul, nama, buka atau langkah kosong';
    if (!letak(m.pos)) return 'pos tidak dikenal';
    for (const s of m.langkah.flatMap((s) => [s, ...(s?.do === 'bergilir' ? (Array.isArray(s.daftar) && s.daftar.length ? s.daftar.flat() : [null]) : [])])) { if (!Object.hasOwn(LANGKAH, s?.do)) return `langkah "${s?.do}" belum ada di versi game ini`; if (s.kendaraan && s.kendaraan !== 'darat' && !Object.hasOwn(JENIS, s.kendaraan)) return `kendaraan "${s.kendaraan}" belum ada di versi game ini`; if (s.do === 'ke' && s.tempat !== 'pemberi' && !letak(s.tempat)) return `tempat "${s.tempat}" tidak dikenal`; if (s.do === 'lomba' && typeof s.lintas === 'string' && !d.kolamId(s.lintas) || s.kolam && !d.kolamId(s.kolam)) return `kolam "${s.kolam || s.lintas}" tidak dikenal`; }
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
    AKUN.adaHp = !!j.hp; AKUN.kali = Number(j.kali) || 1; ojekBuka = j.ojek; if (j.ojek) MO.detik = j.ojek.detik;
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
    if (!j && !TOKOH.length) { try { j = await (await fetch('assets/misi.json?v=1.13.0')).json(); sumber = 'cadangan'; } catch (e) { console.warn('misi cadangan', e); } }
    if (j) { pasang(j); if (M.open) M.buka(); }
  }
  M.muat = muat; muat(); setInterval(() => { if (!document.hidden) muat(); }, 300000); // event baru muncul tanpa muat ulang halaman
  const mampirKe = (m) => m.langkah.find((s) => s.do === 'mampir'), adaToko = (m) => { const s = mampirKe(m); return !s || pilihToko(s.jenis, s.toko).length > 0; };
  const boleh = (o) => (!o.m.rahasia || save.kuda || P.pos.x < -2500) && (o.toko ||= adaToko(o.m)), bonus = (h) => Math.floor(h * AKUN.kali);
  const lama = (s) => (s < 5400 ? `${Math.ceil(s / 60)} menit` : s < 172800 ? `${Math.round(s / 3600)} jam` : `${Math.round(s / 86400)} hari`);

  /* ---------- pangkat dan Buku Dolan ---------- */
  const pk = (id) => pangkat(AKUN.hitung(id));
  const bab = (b) => { const L = b.misi.filter((id) => TOKOH.some((o) => o.m.id === id) || AKUN.hitung(id)), cap = L.filter((id) => AKUN.hitung(id)).length; return { L, cap, tamat: L.length > 0 && cap === L.length }; }; // misi yang ditutup keluar dari hitungan, cap lama tetap
  AKUN.gelar = () => { if (!TOKOH.length) return ''; const T5 = BUKU.filter((b) => bab(b).tamat); return T5.length === BUKU.length ? GELAR_TAMAT : T5.at(-1)?.gelar || ''; };
  function catat(m) { // sesudah satu misi beres: naik pangkat, atau cap baru di Buku Dolan. Hasilnya true kalau ada yang ditampilkan
    const n = AKUN.hitung(m.id), K = KERJA[m.id]; if (K) { if (BATAS.includes(n)) setTimeout(() => { big('Naik pangkat!', esc(`${K.pangkat[pangkat(n)]}${n === BATAS[0] ? '. Seragam terbuka.' : ''}`), false, 3200); sfx('buy', 0.8); }, 3500); return BATAS.includes(n); }
    const b = n === 1 && BUKU.find((q) => q.misi.includes(m.id)); if (!b) return false; const s = bab(b);
    setTimeout(() => (s.tamat ? big('Satu bab tamat!', `Gelar baru: ${esc(b.gelar)}`, false, 3600) : toast(`Cap baru di Buku Dolan: ${b.bab}, ${s.cap} dari ${s.L.length}.`, 3200)), 3500); return true;
  }

  /* ---------- titipan hari ini (dolan_harian di supabase/dolan.sql) ---------- */
  let HARI = null, hariAmbil = 0, hariTutup = false; // hariTutup = server belum punya fungsinya
  const hariBeres = (h) => h.tugas.filter((t) => t.sudah >= t.butuh).length;
  async function muatHari() {
    if (!NET || hariTutup) return; hariAmbil = Date.now();
    try { const h = await NET.harian(); if (!h.tugas.length) return; HARI = h; AKUN.adaAjak = true; if (M.open) M.buka(); }
    catch (e) { if (e?.kode === 'server_belum') hariTutup = true; else console.warn('titipan hari ini', e?.message || e); }
  }
  const SEBAB = { harian: ['Titipan hari ini beres!', 'Tiga-tiganya tuntas'], mingguan: ['Rajin tenan!', 'Empat hari beres minggu ini'], ajak: ['Bonus teman baru!', 'Tahap 1 ajakan beres'] };
  async function catatHari(mulaiMs) { // kabar bonus satu per satu, sesudah kabar hadiah dan cap
    if (!AKUN.me || hariTutup) return; let ms = mulaiMs;
    for (const b of AKUN.bonus || []) { const [a, c] = SEBAB[b.sebab] || ['Bonus!', '']; setTimeout(() => { big(`+${fmt(b.koin)} koin`, `${a}<br>${c}`, false, 3200); sfx('buy', 0.8); }, ms); ms += 3500; }
    const lama = HARI ? hariBeres(HARI) : 0; await muatHari(); const kini = HARI ? hariBeres(HARI) : 0;
    if (kini > lama && !HARI.beres) setTimeout(() => toast(`Titipan hari ini: ${kini} dari ${HARI.tugas.length} beres.`, 3000), ms);
  }
  function lukisHari() {
    const box = $('mlHari'); box.innerHTML = ''; if (!HARI) return; const h = HARI, w = h.minggu;
    box.innerHTML = `<div class="hrInfo"><b>${h.beres ? 'Titipan hari ini beres. Besok ada lagi.' : `Beres tiga-tiganya: +${h.bonus} koin`}</b><span>Minggu ini ${w.hari} hari beres. ${w.hari >= w.butuh ? 'Bonus minggu ini sudah masuk.' : `Sampai ${w.butuh} hari, bonus ${w.bonus} koin. Tidak harus berurutan.`}</span>${AKUN.me ? '' : '<button type="button">Bikin akun supaya dihitung</button>'}</div>`;
    if (!AKUN.me) box.querySelector('button').onclick = () => { M.tutup(); AKUN.buka('daftar'); };
    for (const t of h.tugas) {
      const o = t.jenis === 'misi' && TOKOH.find((q) => q.m.id === t.id), ok = t.sudah >= t.butuh, s = o ? AKUN.sisaJeda(t.id) : 0, el = document.createElement('div'); el.className = 'mlRow' + (ok ? ' beres' : '');
      const [judul, ket, tombol] = t.jenis === 'ojek' ? ['Antar dua penumpang', 'Ojek ke mana saja, orang atau titipan.', 'Cari penumpang'] : t.jenis === 'kerja' ? ['Kerja satu shift', 'Pilih sendiri: pentol atau barista.', 'Pilih kerja'] : [o?.m.judul || t.judul, o?.m.info || '', s > 0 ? `Lagi istirahat ${lama(s)}` : 'Tunjukkan jalan'];
      el.innerHTML = `<b>${esc(judul)}</b><span class="sp">${esc(ket)}</span><div class="hd"><span>${o ? esc(o.m.nama) : ''}</span><i>${ok ? '✓ Beres' : `${t.sudah}/${t.butuh}`}</i></div>${ok || A ? '' : `<button>${tombol}</button>`}`;
      const b = el.querySelector('button'); if (b) { b.disabled = s > 0 || (t.jenis === 'misi' && !o); b.onclick = () => { if (t.jenis === 'kerja') { M.tab = 'kerja'; M.buka(); } else if (t.jenis === 'ojek') { M.tutup(); tunjuk(); } else antarKe(o); }; }
      box.appendChild(el);
    }
  }

  /* ---------- ojek ---------- */
  const TUNGGU = [], KAFE = ['texture', 'tropis', 'lastay'], PEMESAN = ['Mas Bagas', 'Mbak Rini', 'Pak Lurah', 'Bu Dokter', 'Dik Naufal', 'Mbak Kasir', 'Pak Satpam', 'Anak Kos']; let cari = 2, terakhir = [], shift = null;
  const kafe = () => TOKO.shops.filter((s) => KAFE.includes(s.slug)).sort((a, b) => jarak(a) - jarak(b));
  function pesananKafe() { // pesanan minuman dari kafe sungguhan yang dekat, memakai menunya
    const s = kafe().find((q) => jarak(q) < 350 && !TUNGGU.some((t) => t.toko === q)), L = (s?.products || []).filter((p) => p.icon === '☕' && p.ready !== false); if (!L.length) return null;
    const p = pick(L), untuk = pick(PEMESAN), [a, b] = jalanDekat(300, 750, s.x, s.z), o = { ojek: true, toko: s, x: s.x, z: s.z, h: random() * 6, ke: [`${untuk}, ${roadNameAt(a, b)}`, a, b], jauh: hypot(a - s.x, b - s.z), untuk, pesan: p.name,
      r: { nama: `Pesanan ${s.name}`, gaya: 'hangat', titipan: true, ucap: `${p.name} buat ${untuk}. Jangan diguncang, dan jangan dicicipi.`, tamat: pick(['Masih enak! Kubilang ke kafenya.', 'Cepat banget. Aku belum sempat ganti baju.', 'Terima kasih. Sedotannya mana? Oh, ini.']), oceh: [], rupa: { shirt: '#fff6e4', apron: s.color || '#3a2a22', bottom: 'long', pants: '#2c2f36' } } };
    TUNGGU.push(o); return o;
  }
  function penumpangBaru(r0 = 30, r1 = 130) {
    if (!ojekBuka) return null; if (random() < 0.4) { const o = pesananKafe(); if (o) return o; }
    const es = edgesNear(6, r0, r1), p = pk('ojek'); if (!es.length) return null;
    for (let t = 0; t < 14; t++) {
      const e = pick(es), ag = { e, from: random() < 0.5 ? e.a : e.b, s: e.L * acak(0.2, 0.8) }, [x, z] = agentPos(ag, e.w / 2 + (e.c <= 3 ? 1.6 : 1)); if (!freeAt(x, z, 0.3) || onRoad(x, z, 0.5) || d.bridgeHalfWidth(x, z) || TUNGGU.some((q) => hypot(q.x - x, q.z - z) < 25)) continue;
      const pakai = new Set([...TUNGGU.map((q) => q.r.nama), ...terakhir]), istimewa = LANGGANAN.filter((q) => q.pangkat <= p && !pakai.has(q.nama)), r = istimewa.length && random() < 0.35 ? pick(istimewa) : pick(OJEK.filter((q) => !pakai.has(q.nama))); if (!r) return null;
      const o = { ojek: true, r, x, z, // rawat() memeriksa ulang tempatnya setelah bangunan di situ termuat
        h: random() * 6 }, dekat = TEMPAT.filter((t) => { const D = hypot(t.x - x, t.z - z); return t.ojek !== false && D > 260 && D < 1500; });
      if (dekat.length && random() < 0.75) { const t = pick(dekat); o.ke = [t.nama, t.x, t.z]; } else { const [a, b] = jalanDekat(260, 700, x, z); o.ke = [roadNameAt(a, b), a, b]; }
      o.jauh = hypot(o.ke[1] - x, o.ke[2] - z); TUNGGU.push(o); return o;
    }
    return null;
  }
  const ongkos = (j) => bonus(10 + Math.floor(min(j, 4000) / 40));
  const jalanOjek = (o) => async (c) => {
    const { r } = o, [n, a, b] = o.ke; terakhir = [r.nama, ...terakhir].slice(0, max(0, min(9, OJEK.length - 4))); const q = kerbFront(a, b), J = hypot(q[0] - o.x, q[1] - o.z), pesan = r.gaya === 'hangat'; let sabar = 100, tabrak = 0, ngebut = 0, segar = 100, kaget = 0;
    TUNGGU.splice(TUNGGU.indexOf(o), 1); o.pergi = true; scene.remove(o.tanda.grp); if (pesan) { o.umur = 12; SISA.push(o); c.ikut({ khusus: 'pesanan', nama: r.nama }); } else { buang(o.c); c.ikut(r); }
    c.a.v0 = 0; const w = pesan && c.orang(pick(WARGA_LUCU), q[0], q[1]);
    const nilai = () => max(1, Math.round(5 - tabrak - min(1.5, ngebut * 0.1) - (pesan ? (100 - segar) / 40 : r.gaya === 'pelan' ? (100 - sabar) / 50 : 0) - (r.gaya === 'telat' && c.a.sisa < 8 ? 1 : 0)));
    const guncang = (dt) => { // tabrakan dan ngebut mengurangi bintang; yang buru-buru tidak keberatan ngebut
      const v = P.onBike ? abs(d.bike().speed) : 0; kaget -= dt; if (P.onBike && c.a.v0 - v > 5 && kaget <= 0) { kaget = 1.5; tabrak++; segar -= 10; toast(pesan ? 'Isinya terguncang!' : `${r.nama}: "${pick(['Aduh! Itu tembok, bukan polisi tidur!', 'Jantungku ketinggalan di belakang.', 'Remnya buat pajangan, ya?'])}"`, 1700); }
      c.a.v0 = v; if (v > 19 && r.gaya !== 'telat') ngebut += dt; if (pesan) segar = max(0, segar - dt * 70 / (J / 8 + 30));
    };
    if (r.gaya === 'telat') c.waktu(J / 7.5 + 40, `${r.nama} terlambat dan turun di jalan.`);
    c.a.tiap = (dt) => { guncang(dt); if (pesan) c.teks(`${o.pesan} ke ${n}. Segar ${Math.round(segar)}%`); if (r.gaya === 'pelan') { const v = laju(); if (v > 14) { sabar -= (v - 14) * 2 * dt; if (random() < dt * 0.5) toast(`${r.nama}: "Pelan-pelan!"`, 1300); } else sabar = min(100, sabar + 2 * dt); if (sabar <= 0) throw { gagal: `${r.nama} turun di jalan. Katanya kamu ngebut.` }; c.teks(`Pelan-pelan ke ${n}. Kesabaran ${max(0, Math.round(sabar))}%`); } };
    c.teks(`Antar ${r.nama} ke ${n}`); const t = await c.ke(q[0], q[1], n), B = nilai(), siapa = pesan ? o.untuk : r.nama; c.stopWaktu(); c.a.tiap = null;
    if (pesan) { const k = c.a.ikut; c.a.ikut = null; buang(k.c); w.x = t.x; w.z = t.z; c.lepasOrang(w); salam(w.c, 1); } else c.turun();
    toast(`${siapa}: "${B > 3 ? r.tamat : B === 3 ? 'Sampai, sih. Tapi rambutku pindah.' : 'Besok aku jalan kaki saja.'}"`, 4200); c.a.akhir = `${bintang(B)} dari ${esc(siapa)}`;
    c.a.beres = (h) => { shift ||= { n: 0, B: 0, koin: 0 }; shift.n++; shift.B += B; shift.koin += h; if (shift.n < 3) { c.a.akhir += `<br>Tarikan ${shift.n} dari 3`; setTimeout(() => { if (!A && !d.paused() && shift) tunjuk(); }, 4200); } else { c.a.akhir += `<br>Satu shift selesai: rata-rata ${(shift.B / 3).toFixed(1).replace('.', ',')} bintang, ${fmt(shift.koin)} koin`; shift = null; } };
    return J;
  };

  /* ---------- tukang pentol ---------- */
  const PENTOL = createPentol({ $, esc, THREE, P, G, mesh, canvasTex: d.canvasTex, sfx, toast, freeAt, onRoad, groundY: d.groundY, collide: d.collide, cam: d.cam, paused: d.paused, bike: d.bike, siapkan: d.siapkan, turunKendaraan: d.toggleBike, naik: (c, s) => LANGKAH.naik(c, s), batal: () => M.batal(), salam, rupa: () => (random() < 0.3 ? pick(WARGA_LUCU) : { rupa: randomPerson() }) });
  const mulaiPentol = (t) => mulai(MP, { x: P.pos.x, z: P.pos.z, r: { nama: MP.nama } }, PENTOL.cerita(t, pk('pentol')));

  /* ---------- jalannya misi ---------- */
  async function mulai(m, o, cerita) {
    if (A || !(await AKUN.wajib()) || A) return; const a = { m, o, orang: [], benda: [], teks: '', mulai: Date.now() }; A = a;
    try { a.tiket = await AKUN.mulai(m); } catch (e) { A = null; if (e?.kode === 'sesi_habis') return mulai(m, o, cerita); toast(NET ? NET.errText(e) : 'Misi belum bisa dimulai.', 3500); if (e?.kode === 'misi_tutup' || e?.kode === 'misi_tak_ada') muat(); return; }
    try {
      a.siap = true; $('msJudul').textContent = m.id === 'ojek' ? `${o.r.nama} · tarikan ${(shift?.n || 0) + 1} dari 3` : m.judul; if (KERJA[m.id] && pk(m.id)) d.seragam([m.id, pk(m.id)]); const J = (await cerita(konteks(a))) || 0;
      a.selesai = true; a.sasaran = null; a.teks = 'Menghitung hadiah…';
      const kurang = m.detik + 1 - (Date.now() - a.tiket.t) / 1000; if (kurang > 0) await new Promise((ok) => setTimeout(ok, kurang * 1000));
      for (;;) {
        try { const h = await AKUN.selesai(a.tiket, J); a.dibayar = true; a.beres?.(h); catatHari(catat(m) ? 7200 : 3600); sfx('buy', 0.9); big(`+${fmt(h)} koin`, a.akhir || `${esc(m.judul)} beres!`, false, 3400); break; }
        catch (e) { if (e?.kode === 'sesi_habis' && await AKUN.wajib('Hadiah belum terkirim', 'Kamu keluar dari akun. Masuk lagi dengan akun yang sama supaya koinnya tersimpan.')) continue; if (!(await ask('Hadiah belum terkirim', NET ? NET.errText(e) : 'Koneksi terputus.', 'Coba lagi', 'Lepas hadiahnya'))) break; }
      }
    } catch (e) {
      if (e?.batal) toast('Misi dibatalkan. Bisa diulang kapan saja.', 2400); else if (e?.gagal) big('Yah, gagal', esc(e.gagal), true, 3600); else { console.error('misi', m.id, e); toast('Misinya bermasalah, dihentikan dulu.', 3000); }
    }
    bersihkan(a);
  }
  function bersihkan(a) {
    if (a.sasaran && TOKO.target === a.sasaran) TOKO.guide(null); else if (TOKO.target?.m && !TOKO.target.slug) TOKO.guide(null);
    for (const o of a.orang) buang(o.c); for (const b of a.benda) scene.remove(b); if (a.ikut) { a.ikut.umur = 8; SISA.push(a.ikut); }
    a.usai?.(); d.seragam(null); if (a.m.id === 'ojek' && !a.dibayar) shift = null; // gagal atau batal: shift mulai dari awal
    if (A === a) A = null; penanda.grp.visible = false; $('misiHud').classList.add('hidden');
  }
  const putus = (e) => { const a = A; if (!a || a.selesai) return; a.mati = true; if (a.cek) { a.cek = null; a.no(e); } };
  M.batal = async () => { if (A && !A.selesai && await ask('Batalkan misi?', 'Hadiahnya hangus, tapi misinya bisa diulang.', 'Batalkan', 'Lanjut main')) putus(BATAL); };
  $('msBatal').onclick = M.batal;

  async function sapa(o) {
    if (A || bicaraDgn) return; bicaraDgn = o; releaseInput(); const tutup = () => { bicaraDgn = null; };
    if (o.ojek) return say([o.r.ucap, `Tujuannya ${o.ke[0]}.`], o.r.titipan ? 'Titipan' : o.r.nama, async () => {
      const ya = await ask(`${o.r.titipan ? 'Antar' : 'Bonceng'} ${o.r.nama}?`, `Ke ${o.ke[0]}, ${fmt(Math.round(o.jauh))} meter. Ongkos sekitar ${ongkos(o.jauh)} koin.${o.r.gaya === 'telat' ? ' Buru-buru, ada batas waktu.' : o.r.gaya === 'pelan' ? ' Jangan ngebut.' : o.r.gaya === 'hangat' ? ' Makin cepat dan makin halus, makin segar.' : ''}`, 'Gas!', 'Lain kali'); tutup(); if (ya) mulai(MO, o, jalanOjek(o)); });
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
  const antarKe = (o) => { M.tutup(); TOKO.guide(o.tuju = { get x() { return o.x; }, get z() { return o.z; }, name: `${o.m.nama}: ${o.m.judul}` }); toast('Ikuti panahnya, lalu ajak ngobrol.', 2800); };
  M.buka = () => {
    if (!M.open && Date.now() - hariAmbil > 20000) muatHari(); // hitungan dan tanggalnya selalu dari server
    if (!M.tab || (M.tab === 'hari' && !HARI)) M.tab = HARI && !HARI.beres ? 'hari' : 'misi';
    M.open = true; releaseInput(); $('misiList').classList.remove('hidden');
    $('mlInfo').textContent = A ? `Sedang jalan: ${A.m.id === 'ojek' ? `antar ${A.o.r.nama}` : A.m.judul}. Selesaikan dulu sebelum ambil yang lain.` : `${fmt(AKUN.beres())} misi beres. ${AKUN.me || !NET ? 'Koinnya bisa dibelanjakan di Dolan Mart.' : 'Ambil misi perlu akun, biar koinnya tersimpan.'}`;
    for (const b of $('mlTab').children) b.classList.toggle('on', b.dataset.t === M.tab), b.setAttribute('aria-pressed', b.dataset.t === M.tab);
    $('mlKerja').classList.toggle('hidden', M.tab !== 'kerja'); $('mlRows').classList.toggle('hidden', M.tab !== 'misi'); $('mlBuku').classList.toggle('hidden', M.tab !== 'buku'); $('mlHari').classList.toggle('hidden', M.tab !== 'hari'); $('mlMotor').classList.toggle('hidden', M.tab !== 'motor'); if (M.tab === 'motor') lukisMotor(); $('mlTab').querySelector('[data-t=hari]').classList.toggle('hidden', !HARI); lukisHari(); kartuKerja(); lukisBuku();
    $('mlEvent').innerHTML = EVENT.filter((e) => !e.id.startsWith('sponsor_')).map((e) => `<div><b>${esc(e.judul)}</b>${e.info ? `<span>${esc(e.info)}</span>` : ''}<small>${[e.pengali > 1 ? `Semua hadiah ×${String(Number(e.pengali)).replace('.', ',')}` : '', e.sampai ? `Sampai ${new Date(e.sampai).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : ''].filter(Boolean).join(' · ')}</small></div>`).join('');
    { const b = d.bazar(); if (b) { $('mlEvent').insertAdjacentHTML('afterbegin', `<div><b>${esc(b.judul)}</b><span>${esc(b.info)}</span><small>${esc(b.waktu)}</small><button>Tunjukkan jalan</button></div>`); $('mlEvent').querySelector('button').onclick = () => { M.tutup(); d.keBazar(); }; } }
    const box = $('mlRows'); box.innerHTML = TOKOH.length ? '' : '<p class="muted">Belum ada misi. Coba lagi sebentar.</p>';
    for (const o of TOKOH.slice().sort((a, b) => !!b.m.event - !!a.m.event || jarak(a) - jarak(b))) {
      const m = o.m, el = document.createElement('div'), s = AKUN.sisaJeda(m.id), kunci = m.rahasia && !save.kuda; el.className = 'mlRow' + (s > 0 || kunci ? ' jeda' : ''); const D = jarak(o);
      el.innerHTML = kunci ? `<b>Misi rahasia</b><span class="sp">Kata orang, ada suara ringkik kuda di hutan dekat Goa Selomangleng.</span><div class="hd"><span>???</span><i>◉ ${bonus(m.hadiah)}</i></div>`
        : `${m.event ? `<em>${esc(EVENT.find((e) => e.id === m.event)?.judul || 'Event')}</em>` : ''}<b>${esc(m.judul)}</b><span class="sp">${esc(m.info)}</span><div class="hd"><span>${esc(m.nama)} · ${D < 1000 ? Math.round(D / 10) * 10 + ' m' : (D / 1000).toFixed(1).replace('.', ',') + ' km'}</span><i>◉ ${bonus(m.hadiah)}</i></div>${A ? '' : `<button>${s > 0 ? `Lagi istirahat ${lama(s)}` : 'Tunjukkan jalan'}</button>`}${d.admin() && !kunci ? '<button data-pindah class="ghost">Pindah ke sana</button>' : ''}`;
      const b = el.querySelector('button:not([data-pindah])'); if (b) { b.disabled = s > 0; b.onclick = () => antarKe(o); }
      const pd = el.querySelector('[data-pindah]'); if (pd) pd.onclick = () => { M.tutup(); d.pindahKe(o.x, o.z, m.judul); };
      box.appendChild(el);
    }
  };
  M.tab = ''; muatHari(); for (const b of $('mlTab').children) b.onclick = () => { M.tab = b.dataset.t; M.buka(); };
  function kartuKerja() {
    const T9 = (id, jeda) => { const s = jeda ? AKUN.sisaJeda(id) : 0; return s > 0 ? `Lagi istirahat ${lama(s)}` : ''; }, box = $('mlKerja'); box.innerHTML = '';
    for (const [id, K] of Object.entries(KERJA)) {
      if (id === 'ojek' && !ojekBuka) continue; const el = document.createElement('div'), rehat = T9(id, id !== 'ojek'); el.className = 'mlRow'; const h = { pentol: MP.hadiah, barista: 45 }[id];
      el.innerHTML = `<b>${K.ikon} ${esc(K.judul)}</b><span class="sp">${esc(K.info)}</span>${id === 'pentol' ? `<select aria-label="Tempat mangkal">${MANGKAL.map((t, i) => `<option value="${i}">${esc(t.nama)}: ${esc(t.ket)}</option>`).join('')}</select>` : ''}<small class="pk">${esc(labelPangkat(id, AKUN.hitung(id)))}</small><div class="hd"><span>${h ? 'Sekali shift' : 'Menurut jarak'}</span><i>◉ ${h ? bonus(h) : `${ongkos(300)}+`}</i></div><button>${rehat || { ojek: 'Cari penumpang', pentol: 'Ambil gerobak', barista: 'Tunjukkan kafe' }[id]}</button>`;
      const b = el.querySelector('button'); b.disabled = !!A || !!rehat; b.onclick = () => { M.tutup(); if (id === 'ojek') tunjuk(); else if (id === 'pentol') mulaiPentol(MANGKAL[+el.querySelector('select').value]); else { const s = kafe()[0]; if (!s) return toast('Kafenya belum kebaca. Coba sebentar lagi.', 2600); TOKO.guide(s); toast(`Masuk ke ${s.name}, lalu tekan Bikin kopi.`, 3400); } };
      box.appendChild(el);
    }
  }
  /* ---------- Garasi: motor langka. Syarat dan hitungannya dari server ---------- */
  const MOTOR = { jago: 'Peninggalan Cak Kempling. Cepat, dan suaranya sampai duluan.', pakdhe: 'Paling nyaman sekota. Pelan, tapi sampainya bahagia.', kumpeni: 'Kendaraan paling pelan di Kediri. Gengsinya paling tinggi.' };
  let gambarKe = 0; const bengkel = createBengkel({ THREE, NET, AKUN, JENIS, TEMBUS: d.TEMBUS, ask, toast, fmt, esc, sfx, panggil: (k) => d.panggil(k), rakitUlang: d.rakitUlang, ulang: () => lukisMotor() });
  async function lukisMotor() {
    const box = $('mlMotor'), n = ++gambarKe; if (!box.children.length) box.innerHTML = '<p class="muted">Membuka pintu garasi…</p>';
    let r; try { if (!NET) throw new Error('Garasi butuh internet. Coba lagi sebentar.'); r = await NET.motor(); } catch (e) { if (n === gambarKe) box.innerHTML = `<p class="muted">${esc(e.kode ? e.message : 'Garasi belum bisa dibuka. Coba lagi sebentar.')}</p>`; return; }
    if (n !== gambarKe) return; const punya = r.motor.some((m) => m.punya);
    box.innerHTML = `<p class="muted">${punya ? `Motormu bisa dipanggil dari mana saja di jalan${d.isTouch ? ' lewat tombol Panggil' : ': tekan F saat tidak ada kendaraan di dekatmu'}.` : 'Motor langka. Tidak dijual, harus dicari ceritanya.'}${AKUN.me ? '' : ' Buat akun dulu supaya hitungannya tersimpan.'}${AKUN.garasi().includes('teladan') ? ' Stempelmu: <b>Warga Teladan</b> ✔' : ''}</p>`;
    for (const m of r.motor) {
      const J = JENIS[m.id]; if (!J) continue; const el = document.createElement('div'), siap = m.syarat.every((s) => s.sudah >= s.butuh); el.className = 'mlRow';
      el.innerHTML = `<b>${esc(J.nama)}</b><span class="sp">${esc(MOTOR[m.id] || '')}</span>${m.punya ? '' : `<ul>${m.syarat.map((s) => `<li class="${s.sudah >= s.butuh ? 'beres' : ''}"><span>${esc(s.teks)}</span><b>${s.sudah >= s.butuh ? '✔' : `${s.sudah}/${s.butuh}`}</b></li>`).join('')}</ul>`}<button>${m.punya ? 'Panggil' : `Balik nama ◉ ${fmt(r.biaya)}`}</button>`;
      const b = el.querySelector('button'); b.disabled = !m.punya && !siap;
      b.onclick = m.punya ? () => { M.tutup(); d.panggil(m.id); } : async () => {
        if (!await ask(`Balik nama ${J.nama}?`, `Biayanya ${fmt(r.biaya)} koin. Sesudah itu motornya milikmu dan bisa dipanggil kapan saja.`, 'Balik nama', 'Nanti dulu')) return;
        b.disabled = true; try { AKUN.perbarui(await NET.motorAmbil(m.id)); M.tutup(); sfx('buy', 0.9); big(J.nama, 'Resmi jadi milikmu. Surat-suratnya wangi kapur barus.', false, 4600); d.panggil(m.id); } catch (e) { toast(e.message, 3200); lukisMotor(); }
      };
      box.appendChild(el);
    }
    await bengkel(box, () => M.tutup(), () => n === gambarKe);
  }
  function lukisBuku() {
    const nama = (id) => TOKOH.find((o) => o.m.id === id)?.m.judul || id, semua = BUKU.map(bab);
    $('mlBuku').innerHTML = `<p class="muted">${semua.reduce((a, s) => a + s.cap, 0)} dari ${semua.reduce((a, s) => a + s.L.length, 0)} cap. Tiap bab yang penuh memberi gelar.${AKUN.me ? '' : ' Buat akun supaya capnya tersimpan.'}</p>` + BUKU.map((b, i) => { const s = semua[i]; return `<section class="${s.tamat ? 'tamat' : ''}"><h3>${i + 1}. ${esc(b.bab)} <small>${s.cap}/${s.L.length}</small></h3><div class="caps">${s.L.map((id) => { const o = TOKOH.find((q) => q.m.id === id), ada = AKUN.hitung(id), tutup = o?.m.rahasia && !save.kuda && !ada; return `<span class="cap${ada ? ' ada' : ''}">${ada ? '★ ' : ''}${esc(tutup ? '???' : nama(id))}</span>`; }).join('')}</div><p>${s.tamat ? 'Gelar didapat' : 'Gelar'}: <b>${esc(b.gelar)}</b></p></section>`; }).join('');
  }
  M.tutup = () => { M.open = false; if (M.tab === 'hari' && HARI?.beres) M.tab = ''; $('misiList').classList.add('hidden'); };
  $('mlTutup').onclick = M.tutup; $('btnMisi').onclick = () => { if (M.open) M.tutup(); else if (!d.paused()) { M.buka(); if (Date.now() - dimuat > 60000) muat(); } };
  const tunjuk = () => { const o = TUNGGU.slice().sort((a, b) => jarak(a) - jarak(b))[0] || penumpangBaru(20, 200); if (!o) return toast('Belum ada penumpang di sekitar sini. Coba pindah jalan.', 2800); TOKO.guide({ x: o.x, z: o.z, name: `${o.r.nama} minta diantar` }); toast(`${o.r.nama} melambai di dekat sini. Ikuti panahnya.`, 2800); };

  /* ---------- tiap frame ---------- */
  M.titik = () => { const out = []; if (A) { if (A.sasaran) out.push([A.sasaran.x, A.sasaran.z, '#ffb454', '★', A.sasaran.name]); return out; } for (const o of TOKOH) if (boleh(o) && !(o.m.rahasia && !save.kuda) && AKUN.sisaJeda(o.m.id) <= 0) out.push([o.x, o.z, '#ffd24a', '!', o.m.judul]); for (const o of TUNGGU) out.push([o.x, o.z, '#7fd0a8', 'O', '']); return out; };
  // everyone of the missions who is standing in the street now
  M.orang = () => { const L = []; for (const o of new Set([...TOKOH, ...TUNGGU, ...SISA, ...(A?.orang || []), ...(A?.ikut && !P.onBike ? [A.ikut] : [])])) if (o.c?.group.visible) L.push({ x: o.c.group.position.x, z: o.c.group.position.z, ikut: o === A?.ikut }); return L; };
  M.update = (dt) => {
    T += dt; if (kabar && T > 6) { toast(`Event: ${kabar.judul}. Tekan Misi untuk ikut.`, 4500); kabar = null; }
    for (const o of TOKOH) {
      if (o.pergi && (!A || A.o !== o) && hypot(o.ax - P.pos.x, o.az - P.pos.z) > 45) { o.pergi = false; o.siap = false; o.x = o.ax; o.z = o.az; }
      if (o.m.rahasia && (!A || A.o !== o) && !o.pergi) { const p = posisi(o.m); if (p[0] !== o.ax) { [o.ax, o.az] = p; [o.x, o.z] = p; o.siap = false; } }
      if (boleh(o)) rawat(o, dt); else if (o.c) { o.c.group.visible = o.tanda.grp.visible = false; }
    }
    if (!A && (cari -= dt) < 0) { cari = 3; if (TUNGGU.length < 3 && tinggi() < 3) penumpangBaru(); }
    for (let i = TUNGGU.length - 1; i >= 0; i--) { const o = TUNGGU[i]; if (rawat(o, dt) > (o.toko ? 420 : 240) && bicaraDgn !== o) { if (o.c) { buang(o.c); scene.remove(o.tanda.grp); } TUNGGU.splice(i, 1); } }
    for (let i = SISA.length - 1; i >= 0; i--) { const o = SISA[i]; o.umur -= dt; muka(o, dt); o.c.group.visible = true; o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, 0); if (o.umur < 0 && jarak(o) > 18 || o.umur < -40) { buang(o.c); SISA.splice(i, 1); } }

    // siapa yang bisa diajak ngobrol
    dekat = null; let bd = P.onBike ? 5 : 3; if (!A && !bicaraDgn && laju() < 4 && tinggi() < 1.5) for (const o of [...TOKOH, ...TUNGGU]) { if (!o.c || !o.c.group.visible) continue; const D = jarak(o); if (D < bd) { bd = D; dekat = o; } }
    const lab = A?.tombol || (dekat ? (dekat.ojek ? `${dekat.r.titipan ? 'Ambil' : 'Ajak'} ${dekat.r.nama}` : `Ngobrol sama ${dekat.m.nama}`) : d.aksiLain?.()); $('btnAksi').classList.toggle('hidden', !lab); if (lab && lab !== M.lab) $('btnAksi').firstElementChild.textContent = lab; M.lab = lab;

    const a = A; if (!a?.siap) return;
    a.tiapLomba?.(dt);
    for (const o of a.orang) if (!o.liar) { const D = jarak(o); o.c.group.visible = D < 120; if (D > 120) continue; muka(o, dt); o.c.group.position.set(o.x, d.groundY(o.x, o.z), o.z); o.c.group.rotation.set(0, o.h, 0); o.c.gerak(dt, 0); }
    if (a.ikut) penumpang(a.ikut, dt);
    try { a.tiap?.(dt); } catch (e) { putus(e); return; }
    if (a.sisa != null) { a.sisa -= dt; if (a.sisa <= 0) { putus({ gagal: a.gagalWaktu }); return; } }
    try { if (a.cek && a.cek(dt)) { a.cek = null; a.ok(); } } catch (e) { putus(e); return; } // langkah yang gagal di tengah menunggu, misalnya gerobak ditinggal
    const s = a.sasaran; penanda.grp.visible = !!s && !s.c && s.y == null; if (s && !s.c) { penanda.grp.position.set(s.x, d.groundY(s.x, s.z), s.z); penanda.icon.position.y = 2.4 + sin(T * 3) * 0.12; }
    $('misiHud').classList.remove('hidden'); const tk = a.teks + (a.ekor && a.teks ? a.ekor : ''); if (tk !== a.tampil) $('msTeks').textContent = a.tampil = tk;
    const w = a.sisa == null ? '' : `${Math.floor(a.sisa / 60)}:${String(Math.floor(a.sisa % 60)).padStart(2, '0')}`; if (w !== a.w) { $('msWaktu').textContent = a.w = w; $('msWaktu').classList.toggle('mepet', a.sisa != null && a.sisa < 15); }
  };
  function penumpang(o, dt) { // duduk di boncengan, atau membuntuti pemain yang jalan kaki
    const g = o.c.group, b = bike();
    if (b) {
      const J = JENIS[b.k]; g.visible = !J.tutup; o.x = b.pos.x; o.z = b.pos.z; if (J.bonceng) { const [y, f] = J.bonceng, h = b.heading; g.position.set(b.pos.x + sin(h) * f, b.pos.y + y + (o.c.parts ? 0 : 0.85), b.pos.z + cos(h) * f); g.rotation.set(0, h, 0); g.rotateZ((b.lean || 0) - MIRING * (b.group.userData.tumpu || 0)); if (o.c.parts) o.c.gerak(dt, 0, 'ride', J.naik?.bonceng); else o.c.gerak(dt, 0); }
    } else {
      g.visible = true; let dx = P.pos.x - o.x, dz = P.pos.z - o.z, D = hypot(dx, dz); if (D > 25) { o.x = P.pos.x - sin(P.heading) * 1.6; o.z = P.pos.z - cos(P.heading) * 1.6; D = 1.6; }
      const v = D > 1.7 ? min(9, (D - 1.5) * 4) : 0; o.v = (o.v || 0) + (v - (o.v || 0)) * min(1, 8 * dt); if (D > 0.1) { const s = min(max(0, D - 1.5), o.v * dt); o.x += dx / D * s; o.z += dz / D * s; } muka(o, dt); g.position.set(o.x, d.groundY(o.x, o.z), o.z); g.rotation.set(0, o.h, 0); o.c.gerak(dt, o.v);
    }
    if ((o.t -= dt) < 0 && o.oceh.length) { o.t = 11 + random() * 6; const t = o.oceh.shift(); o.oceh.push(t); toast(t.startsWith('Mbe') || t.startsWith('Blub') || t.startsWith('Meong') || t.startsWith('Prrr') ? t : `${o.nama}: "${t}"`, 3200); }
  }
  Object.assign(M, { PENTOL, mulaiPentol, MANGKAL, tunjuk, pesananKafe, get shift() { return shift; }, get ikut() { return !!A?.ikut; }, TOKOH, TUNGGU, OJEK, EVENT, TEMPAT, LANGKAH, pasang, sapa, mulai, jalanOjek, penumpangBaru, putus, SISA });
  return M;
}
