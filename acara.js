/* Hiasan acara musiman: umbul-umbul di sepanjang jalan besar (hidup.js), spanduk melintang di atas jalan,
   dan kembang api di Alun-Alun pada malam tahun baru. Acara dibaca dari database (tabel dolan_event, lihat MISI.md);
   awalan id menentukan tema: tahun_baru, hari_jadi, agustusan. Acara lain tetap jalan, hanya tanpa hiasan. */
const TEMA = {
  tahun_baru: { warna: ['#f2b53c', '#5b8fd0', '#c86aa0', '#fffaf0'], kain: '#24406b', pinggir: '#f2b53c', huruf: '#fff6dc', tulis: (th) => [`SELAMAT TAHUN BARU ${th}`, 'Semoga rezekinya lancar seperti jalan subuh'], api: true },
  hari_jadi: { warna: ['#d9a93a', '#8a3a4a', '#3f8f83', '#fffaf0'], kain: '#8a3a4a', pinggir: '#f2b53c', huruf: '#fff6dc', tulis: () => ['DIRGAHAYU KOTA KEDIRI', 'Sugeng ambal warsa, kotaku'] },
  agustusan: { warna: ['#d3281e', '#ffffff'], kain: '#d3281e', pinggir: '#ffffff', huruf: '#ffffff', tulis: () => ['DIRGAHAYU REPUBLIK INDONESIA', 'Merdeka! Lomba dimulai pukul delapan, hadir pukul sembilan'] },
};
const TITIK = [[285, -352], [69.8, 740]], ALUN = [69.8, 759.5]; // spanduk dekat titik mulai dan dekat Alun-Alun
const PI = Math.PI, JUMLAH = 90, LETUS = 4;

export function createAcara(d) {
  const { THREE, scene, P, canvasTex, lam, merge, G, propMat, freeAt, onRoad, edgesNear, vx, vz, addSolid, solids } = d, H = { tema: '', id: '' }, pasang = [];
  let cek = 0;
  const kunci = (id = '') => Object.keys(TEMA).find((k) => id.startsWith(k)) || '';
  H.warna = () => TEMA[H.tema]?.warna || null;

  function kain(T, id) {
    const [a, b] = T.tulis(id.match(/\d{4}/)?.[0] || '');
    const map = canvasTex(1024, 144, (g, w, h) => {
      g.fillStyle = T.kain; g.fillRect(0, 0, w, h); g.fillStyle = T.pinggir; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
      g.fillStyle = T.huruf; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 62; do g.font = `800 ${s--}px "Baloo 2", sans-serif`; while (g.measureText(a).width > w - 70);
      g.fillText(a, w / 2, 58); s = 30; do g.font = `600 ${s--}px "Baloo 2", sans-serif`; while (g.measureText(b).width > w - 90); g.fillText(b, w / 2, 110);
    }); return lam({ map, side: THREE.FrontSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 });
  }
  function spanduk([cx, cz], i) { // ruas jalan lurus terdekat yang kedua tepinya kosong
    const T = TEMA[H.tema];
    for (const e of edgesNear(5, 0, 75, cx, cz).filter((q) => q.L > 9).sort((a, b) => Math.hypot(a.mx - cx, a.mz - cz) - Math.hypot(b.mx - cx, b.mz - cz))) {
      const ux = (vx(e.b) - vx(e.a)) / e.L, uz = (vz(e.b) - vz(e.a)) / e.L, r = e.w / 2 + 0.55, kiri = [e.mx - uz * r, e.mz + ux * r], kanan = [e.mx + uz * r, e.mz - ux * r];
      if (![kiri, kanan].every(([x, z]) => freeAt(x, z, 0.3) && !onRoad(x, z))) continue;
      const g = new THREE.Group(), L = r * 2, tinggi = Math.min(1.5, L * 0.144), bahan = kain(T, H.id); g.position.set(e.mx, 0, e.mz); g.rotation.y = Math.atan2(ux, uz);
      const tiang = new THREE.Mesh(merge([...[-r, r].flatMap((x) => [[G.cyl(0.06, 0.075, 6.9, 10), '#c79a62', x, 3.45, 0], [G.ball(0.1, 10), T.pinggir, x, 6.95, 0]]), ...[0, tinggi].map((y) => [G.cyl(0.014, 0.014, L, 6), '#6a5a48', 0, 5.2 + y, 0, 0, 0, PI / 2])]), propMat()); tiang.castShadow = true; g.add(tiang);
      const lebar = Math.min(L - 0.3, 10.4); for (const s of [0, PI]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggi), bahan); k.position.set(0, 5.2 + tinggi / 2, s ? -0.012 : 0.012); k.rotation.y = s; g.add(k); }
      scene.add(g); const keras = [kiri, kanan].map(([x, z]) => { const q = { x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1 }; addSolid(q.x0, q.x1, q.z0, q.z1); return solids[solids.length - 1]; });
      pasang[i] = { g, bahan, keras }; return;
    }
  }
  function lepas() {
    for (const p of pasang) if (p) { scene.remove(p.g); p.g.traverse((o) => o.geometry?.dispose()); p.bahan.map.dispose(); p.bahan.dispose(); for (const k of p.keras) { const i = solids.indexOf(k); if (i >= 0) solids.splice(i, 1); } }
    pasang.length = 0;
  }

  /* ---------- kembang api: titik cahaya yang meletus, jatuh, lalu padam ---------- */
  const letusan = []; const C = new THREE.Color();
  function buatApi() {
    const map = canvasTex(32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
    for (let i = 0; i < LETUS; i++) {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(JUMLAH * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(JUMLAH * 3), 3));
      const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), uT = { value: 0 }; m.frustumCulled = false; m.visible = false; scene.add(m);
      // position menyimpan kecepatan awal; hambatan 1,5 dan gravitasi 3,2 dihitung dari umur letusan
      m.material.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'float rem = (1.0 - exp(-1.5 * uT)) / 1.5; vec3 transformed = position * rem; transformed.y -= 3.2 * (uT - rem) / 1.5;'); };
      letusan.push({ m, uT, t: 9, tunda: i * 1.1 });
    }
  }
  function nyalakan(l) {
    const p = l.m.geometry.attributes.position, c = l.m.geometry.attributes.color, W = TEMA[H.tema].warna, w1 = W[Math.floor(Math.random() * W.length)], laju = 11 + Math.random() * 7;
    l.m.position.set(ALUN[0] + (Math.random() - 0.5) * 60, 42 + Math.random() * 26, ALUN[1] + (Math.random() - 0.5) * 60);
    for (let i = 0; i < JUMLAH; i++) { const a = Math.random() * 2 * PI, b = Math.acos(2 * Math.random() - 1), s = laju * (0.75 + Math.random() * 0.25); p.setXYZ(i, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s); C.set(i % 5 ? w1 : '#ffffff'); c.setXYZ(i, C.r, C.g, C.b); }
    p.needsUpdate = c.needsUpdate = true; l.t = 0; l.m.visible = true; l.m.material.opacity = 1;
  }
  function api(dt, malam) {
    const boleh = TEMA[H.tema]?.api && malam > 0.6 && Math.hypot(P.pos.x - ALUN[0], P.pos.z - ALUN[1]) < 600; if (!boleh && !letusan.some((l) => l.m.visible)) return;
    if (!letusan.length) buatApi();
    for (const l of letusan) {
      if (!l.m.visible) { if (boleh && (l.tunda -= dt) < 0) nyalakan(l); continue; }
      l.t += dt; if (l.t > 2.6) { l.m.visible = false; l.tunda = 0.6 + Math.random() * 2.6; continue; }
      l.uT.value = l.t; l.m.material.opacity = Math.min(1, (2.6 - l.t) / 1.3);
    }
  }
  H.update = (dt, malam = 0) => {
    api(dt, malam); if ((cek -= dt) > 0) return; cek = 1;
    const e = (d.event() || []).find((q) => kunci(q.id)), id = e?.id || ''; if (id !== H.id) { lepas(); H.id = id; H.tema = kunci(id); }
    if (H.tema) TITIK.forEach((t, i) => { if (!pasang[i] && Math.hypot(P.pos.x - t[0], P.pos.z - t[1]) < 260) spanduk(t, i); });
    for (const p of pasang) if (p) p.bahan.emissiveIntensity = 0.12 + malam * 0.4;
  };
  H.pasang = pasang; return H;
}
