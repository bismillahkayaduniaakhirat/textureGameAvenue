/* =========================================================
   Dolan Kediri - Dolan Mart: belanja merchandise dengan koin misi.
   Siapa pun boleh melihat dan mencoba. Beli dan pakai wajib masuk akun.
   ========================================================= */
import { BARANG, SLOT, GAYA, barang } from './busana.js?v=1.13.0';
import { buatPanggung } from './rupa.js?v=1.13.0';

export function createMart(d) {
  const { THREE, $, AKUN, BUSANA, NET, esc, fmt, toast, sfx, ask, animChar } = d;
  const M = { open: false, slot: 'gaya', coba: null }, RAK = [['gaya', 'Baju'], ...SLOT], dirak = (b) => (b.gaya ? 'gaya' : b.slot);
  let V = null; const foto = new Map();

  // panggung kecil dengan renderer sendiri: karakter pemain, bisa diputar
  function panggung() {
    return (V ||= buatPanggung(d, $('mtView'), d.makeChar()));
  }
  // foto barang untuk katalog, dipotret sekali dari modelnya sendiri
  function potret(id) {
    if (foto.has(id)) return foto.get(id);
    const v = panggung(), b = barang(id), n = 168, cam = new THREE.PerspectiveCamera(24, 1, 0.01, 50), sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight('#fff6e6', '#c9a47a', 2.0)); const k = new THREE.DirectionalLight('#fff0d2', 1.8); k.position.set(2, 3, 4); sc.add(k);
    let mdl = null;
    if (b.slot === 'kostum') { mdl = d.makeChar({ bag: null }); d.applyLook(mdl, { kostum: id }, { b: 0, r: 1, t: 0 }); animChar(mdl, 0, 0.016); mdl.group.rotation.y = 0.4; sc.add(mdl.group); cam.position.set(0, 1, 4.9); cam.lookAt(0, 0.98, 0); }
    else if (b.slot === 'kaos') { mdl = d.makeChar({ bag: null }); /* no strap across the print */ d.applyLook(mdl, { kaos: id }, { b: id === 'kebaya' ? 3 : 0, r: 1, t: 0 }); animChar(mdl, 0, 0.016); mdl.group.rotation.y = -0.25; sc.add(mdl.group); cam.position.set(0, 1.34, 2.15); cam.lookAt(0, 1.27, 0); if (GAYA[id]?.bawah) { cam.position.set(0, 1, 4.1); cam.lookAt(0, 0.9, 0); } }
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
    d.applyLook(panggung().ch, dilihat());
    const n = Object.values(dilihat()).map((id) => barang(id)?.nama).filter(Boolean);
    $('mtNow').textContent = (M.coba ? 'Coba: ' : 'Dipakai: ') + (n.length ? n.join(' + ') : 'baju polos');
  }
  function gambar() {
    const punya = new Set(AKUN.punya()), pakai = AKUN.pakai(), koin = AKUN.koin();
    $('mtKoin').textContent = fmt(koin); $('mtTamu').classList.toggle('hidden', AKUN.masuk());
    $('mtSlots').innerHTML = RAK.map(([k, n]) => `<button data-s="${k}" class="${k === M.slot ? 'on' : ''}">${n}</button>`).join('');
    for (const b of $('mtSlots').children) b.onclick = () => { M.slot = b.dataset.s; gambar(); };
    const box = $('mtList'); box.innerHTML = '';
    for (const b of BARANG.filter((x) => dirak(x) === M.slot)) {
      const has = punya.has(b.id), on = pakai[b.slot] === b.id, el = document.createElement('div');
      el.className = 'mtItem' + (on ? ' on' : '') + (M.coba?.[b.slot] === b.id ? ' coba' : '');
      const tombol = on ? '<button data-a="lepas" class="ghost">Lepas</button>' : has ? '<button data-a="pakai">Pakai</button>'
        : `<button data-a="beli">${AKUN.masuk() && koin < b.harga ? `Kurang ${fmt(b.harga - koin)}` : 'Beli'}</button>`;
      el.innerHTML = `<img alt="" src="${potret(b.id)}"><b>${esc(b.nama)}</b><small>${b.khas ? '<b class="khas">Khas Kediri</b> ' : ''}${esc(b.ket)}</small><div class="pr">${on ? 'Dipakai' : has ? 'Punyamu' : `<span class="coinIcon">◉</span>${fmt(b.harga)}`}</div>${tombol}`;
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
      if (a === 'beli') { await AKUN.beli(b.id, b.harga); sfx('buy', 0.9); toast(`${b.nama} jadi milikmu, langsung dipakai!`, 3000); }
      else await AKUN.setPakai(b.slot, a === 'pakai' ? b.id : null);
      M.coba = null;
    } catch (e) { toast(NET.errText(e), 3500); }
    sibuk = false; if (M.open) { gambar(); tampil(); }
  }
  M.buka = () => { if (M.open) return; M.open = true; M.coba = null; d.releaseInput(); $('mart').classList.remove('hidden'); $('hud').classList.add('shopHide'); sfx('whoosh', 0.5); panggung().rot = 0; gambar(); tampil(); };
  M.tutup = () => { M.open = false; M.coba = null; $('mart').classList.add('hidden'); $('hud').classList.remove('shopHide'); d.onTutup?.(); };
  $('mtTutup').onclick = M.tutup;
  $('mtRupa').onclick = () => d.gantiRupa(() => { if (M.open) { $('hud').classList.add('shopHide'); gambar(); tampil(); } });
  $('mtMasuk').onclick = () => AKUN.buka('daftar', () => { if (M.open) { gambar(); tampil(); } });
  M.render = (dt) => V?.gambar(dt);
  return M;
}
