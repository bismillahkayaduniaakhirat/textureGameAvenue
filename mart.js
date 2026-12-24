/* =========================================================
   Dolan Kediri - Dolan Mart: belanja merchandise dengan koin misi.
   Siapa pun boleh melihat dan mencoba. Beli dan pakai wajib masuk akun.
   ========================================================= */
import { BARANG, SLOT, barang } from './busana.js?v=1.10.0';

export function createMart(d) {
  const { THREE, $, AKUN, BUSANA, NET, esc, fmt, toast, sfx, ask, animChar } = d;
  const M = { open: false, slot: 'kaos', coba: null };
  let V = null; const foto = new Map();

  // panggung kecil dengan renderer sendiri: karakter pemain, bisa diputar
  function panggung() {
    if (V) return V;
    const cv = $('mtView'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = d.renderer.outputColorSpace;
    // the city materials cut a see-through hole around the player; switch it off here, or it also cuts the merchandise
    const gambar = r.render.bind(r); r.render = (s, c) => { const w = d.TEMBUS.value.w; d.TEMBUS.value.w = 0; gambar(s, c); d.TEMBUS.value.w = w; };
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#fff6e6', '#b98f63', 1.9));
    const k = new THREE.DirectionalLight('#fff0d2', 1.9); k.position.set(2, 4, 4); sc.add(k);
    const lantai = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.12, 40), new THREE.MeshLambertMaterial({ color: '#f08a4b' })); lantai.position.y = -0.06; sc.add(lantai);
    const ch = d.makeChar(); sc.add(ch.group);
    V = { r, sc, c: new THREE.PerspectiveCamera(26, 1, 0.1, 50), ch, lantai, rot: 0, drag: null, diam: 0, w: 0, h: 0, t: 0 };
    cv.addEventListener('pointerdown', (e) => { V.drag = e.clientX; V.diam = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (V.drag == null) return; V.rot += (e.clientX - V.drag) * 0.012; V.drag = e.clientX; });
    const up = () => { if (V.drag != null) { V.drag = null; V.diam = 0; } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    return V;
  }
  // foto barang untuk katalog, dipotret sekali dari modelnya sendiri
  function potret(id) {
    if (foto.has(id)) return foto.get(id);
    const v = panggung(), b = barang(id), n = 168, cam = new THREE.PerspectiveCamera(24, 1, 0.01, 50), sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight('#fff6e6', '#c9a47a', 2.0)); const k = new THREE.DirectionalLight('#fff0d2', 1.8); k.position.set(2, 3, 4); sc.add(k);
    let mdl = null;
    if (b.slot === 'kaos') { mdl = d.makeChar(); BUSANA.pakaikan(mdl, { kaos: id }); animChar(mdl, 0, 0.016); mdl.group.rotation.y = -0.25; sc.add(mdl.group); cam.position.set(0, 1.34, 2.15); cam.lookAt(0, 1.27, 0); }
    else {
      mdl = { group: new THREE.Group() }; const m = BUSANA.mesh(id); m.geometry.computeBoundingSphere(); const s = m.geometry.boundingSphere;
      m.position.copy(s.center).negate(); mdl.group.add(m); mdl.group.rotation.set(0.12, id === 'kuda_lumping' ? 1.15 : b.slot === 'punggung' ? Math.PI - 0.5 : -0.45, 0); sc.add(mdl.group);
      cam.position.set(0, 0, s.radius / Math.sin(THREE.MathUtils.degToRad(12)) * 0.98);
    }
    v.r.setPixelRatio(1); v.r.setSize(n, n, false); v.r.render(sc, cam); const url = v.r.domElement.toDataURL();
    v.r.setPixelRatio(Math.min(devicePixelRatio, 2)); v.w = 0; if (mdl.parts) BUSANA.lepas(mdl); foto.set(id, url); return url;
  }
  const dilihat = () => M.coba || AKUN.pakai();
  function tampil() {
    BUSANA.pakaikan(panggung().ch, dilihat());
    const n = Object.values(dilihat()).map((id) => barang(id)?.nama).filter(Boolean);
    $('mtNow').textContent = (M.coba ? 'Coba: ' : 'Dipakai: ') + (n.length ? n.join(' + ') : 'kaos krem polos');
  }
  function gambar() {
    const punya = new Set(AKUN.punya()), pakai = AKUN.pakai(), koin = AKUN.koin();
    $('mtKoin').textContent = fmt(koin); $('mtTamu').classList.toggle('hidden', AKUN.masuk());
    $('mtSlots').innerHTML = SLOT.map(([k, n]) => `<button data-s="${k}" class="${k === M.slot ? 'on' : ''}">${n}</button>`).join('');
    for (const b of $('mtSlots').children) b.onclick = () => { M.slot = b.dataset.s; gambar(); };
    const box = $('mtList'); box.innerHTML = '';
    for (const b of BARANG.filter((x) => x.slot === M.slot)) {
      const has = punya.has(b.id), on = pakai[b.slot] === b.id, el = document.createElement('div');
      el.className = 'mtItem' + (on ? ' on' : '') + (M.coba?.[b.slot] === b.id ? ' coba' : '');
      const tombol = on ? '<button data-a="lepas" class="ghost">Lepas</button>' : has ? '<button data-a="pakai">Pakai</button>'
        : `<button data-a="beli">${AKUN.masuk() && koin < b.harga ? `Kurang ${fmt(b.harga - koin)}` : 'Beli'}</button>`;
      el.innerHTML = `<img alt="" src="${potret(b.id)}"><b>${esc(b.nama)}</b><small>${esc(b.ket)}</small><div class="pr">${on ? 'Dipakai' : has ? 'Punyamu' : `<span class="coinIcon">◉</span>${fmt(b.harga)}`}</div>${tombol}`;
      el.onclick = (e) => aksi(e.target.closest('button')?.dataset.a || 'coba', b);
      box.appendChild(el);
    }
  }
  let sibuk = false;
  async function aksi(a, b) {
    if (sibuk) return;
    if (a === 'coba') { M.coba = { ...dilihat(), [b.slot]: b.id }; if (V) V.diam = 0; tampil(); gambar(); return; }
    if (!AKUN.masuk()) { // belanja wajib masuk; setelah masuk, lanjut di barang yang sama
      if (await ask('Masuk dulu, ya', `Buat beli ${b.nama} kamu perlu akun Dolan Kediri, biar barangnya tidak hilang.`, 'Bikin akun / masuk', 'Nanti saja')) AKUN.buka('daftar', () => { if (M.open) { gambar(); tampil(); } });
      return;
    }
    if (a === 'beli') {
      if (AKUN.koin() < b.harga) { toast(`Koinmu kurang ${fmt(b.harga - AKUN.koin())}. Ambil misi lagi, yuk.`, 3000); return; }
      if (!(await ask(`Beli ${b.nama}?`, `Harganya ${fmt(b.harga)} koin. Sisa koinmu nanti ${fmt(AKUN.koin() - b.harga)}.`, 'Beli', 'Tidak jadi'))) return;
    }
    sibuk = true;
    try {
      if (a === 'beli') { await AKUN.beli(b.id); sfx('buy', 0.9); toast(`${b.nama} jadi milikmu, langsung dipakai!`, 3000); }
      else await AKUN.setPakai(b.slot, a === 'pakai' ? b.id : null);
      M.coba = null;
    } catch (e) { toast(NET.errText(e), 3500); }
    sibuk = false; if (M.open) { gambar(); tampil(); }
  }
  M.buka = () => { if (M.open) return; M.open = true; M.coba = null; d.releaseInput(); $('mart').classList.remove('hidden'); $('hud').classList.add('shopHide'); sfx('whoosh', 0.5); panggung().rot = 0; gambar(); tampil(); };
  M.tutup = () => { M.open = false; M.coba = null; $('mart').classList.add('hidden'); $('hud').classList.remove('shopHide'); d.onTutup?.(); };
  $('mtTutup').onclick = M.tutup;
  $('mtMasuk').onclick = () => AKUN.buka('daftar', () => { if (M.open) { gambar(); tampil(); } });
  M.render = (dt) => {
    const v = V, cv = $('mtView'), w = cv.clientWidth, h = cv.clientHeight; if (!v || !w || !h) return;
    if (w !== v.w || h !== v.h) { v.w = w; v.h = h; v.r.setSize(w, h, false); v.c.aspect = w / h; v.c.updateProjectionMatrix(); }
    const tn = Math.tan(THREE.MathUtils.degToRad(13)), fit = Math.max(1.5 / tn, 1.05 / (tn * v.c.aspect));
    v.c.position.set(0, 1.45, fit); v.c.lookAt(0, 1.18, 0); v.t += dt;
    if (v.drag == null && (v.diam += dt) > 3) v.rot += dt * 0.5;
    v.ch.group.rotation.y = v.rot; animChar(v.ch, 0, dt); BUSANA.update(dt, v.t); v.r.render(v.sc, v.c);
  };
  return M;
}
