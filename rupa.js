/* =========================================================
   Dolan Kediri - rupa: penampilan pemain (badan, kulit, rambut, hijab, baju polos, celana, alas kaki) dan layar memilihnya.
   Penampilan adalah angka pilihan, bukan data bebas: { v, b, k, r, w, j, p, s, l, c, d, a, t, m, g }.
   Batas tiap angka harus sama dengan dolan_rupa di supabase/dolan.sql.
   Semua di sini gratis; barang berbayar ada di busana.js (Dolan Mart).
   ========================================================= */
import { GAYA as GAYA_BAJU, TEKAN_KOSTUM } from './busana.js?v=1.13.0';
export const BADAN = [['pm', 'Cowok muda'], ['pg', 'Cowok dewasa'], ['pt', 'Cowok tua'], ['wm', 'Cewek muda'], ['wg', 'Cewek dewasa'], ['wt', 'Cewek tua']];
const KULIT = [['#f0c9a4', 'Kuning langsat'], ['#e2b085', 'Langsat'], ['#d59c6c', 'Kuning madu'], ['#c98b5c', 'Sawo muda'], ['#b57848', 'Sawo matang'], ['#99623a', 'Cokelat'], ['#7c4c2c', 'Cokelat tua'], ['#5e3823', 'Hitam manis']];
const RAMBUT = [['#2a1c16', 'Hitam'], ['#4a2c1c', 'Cokelat tua'], ['#6e4526', 'Cokelat'], ['#9a6a38', 'Cokelat madu'], ['#7a2e1e', 'Merah bata'], ['#c8a060', 'Pirang'], ['#3a4a78', 'Biru dongker'], ['#8d8984', 'Uban']];
const GAYA = { p: [['', 'Pendek'], ['side', 'Belah samping'], ['cepak', 'Cepak']], w: [['', 'Bob'], ['long', 'Panjang'], ['bun', 'Kuncir']] };
const HIJAB = [['#26282e', 'Hitam'], ['#f3ede0', 'Putih tulang'], ['#c9b08a', 'Krem'], ['#8a6242', 'Cokelat'], ['#d98f9c', 'Merah muda'], ['#a03a48', 'Marun'], ['#3f8f83', 'Hijau toska'], ['#5f7a4a', 'Hijau sage'], ['#2f4f86', 'Biru dongker'], ['#7fa9cf', 'Biru muda'], ['#8a6bb0', 'Ungu'], ['#8b9098', 'Abu-abu']];
const BAJU = [['#fff6e4', 'Krem'], ['#ffffff', 'Putih'], ['#2b2d33', 'Hitam'], ['#c8443a', 'Merah'], ['#e8a83a', 'Kuning kunyit'], ['#3f8a6a', 'Hijau'], ['#3f6fae', 'Biru'], ['#c987a8', 'Merah muda']];
const BAWAHAN = [['', 'Celana panjang'], ['short', 'Celana pendek'], ['skirt', 'Rok'], ['sarong', 'Sarung']];
const KAIN = [['#4b6a94', 'Biru jins'], ['#2c3e5c', 'Jins tua'], ['#26282c', 'Hitam'], ['#6d7178', 'Abu-abu'], ['#c2a878', 'Krem'], ['#7a5636', 'Cokelat'], ['#59694a', 'Hijau tentara'], ['#8c3b3a', 'Marun'], ['#6a4c8c', 'Ungu'], ['#e6e0d2', 'Putih tulang']];
const ALAS = [{ shoes: '#f4efe4' }, { shoes: '#4a2f22', sepatu: 'kulit' }, { shoes: 'sandal' }], ALAS_N = ['Sepatu kets', 'Sepatu kulit', 'Sandal'];
const YATIDAK = ['Tidak', 'Ya'];

// the plain look the game always had; also the look of everyone who never chose one
export const RUPA0 = { v: 1, b: 0, k: 3, r: 0, w: 0, j: 0, p: 0, s: 0, l: 0, c: 0, d: 0, a: 0, t: 1, m: 0, g: 0 };
const BANYAK = { b: 6, k: 8, r: 3, w: 8, j: 13, p: 2, s: 8, l: 2, c: 4, d: 10, a: 3, t: 2, m: 2, g: 2 }, URUT = Object.keys(BANYAK);
export const wanita = (r) => r.b > 2;
// anything unknown falls back to the default; combinations that do not go together are settled here, once, for every screen
export function bersihRupa(x) {
  const r = { ...RUPA0 };
  for (const k of URUT) if (Number.isInteger(x?.[k]) && x[k] >= 0 && x[k] < BANYAK[k]) r[k] = x[k];
  if (wanita(r)) { r.p = 0; r.m = 0; } else { r.j = 0; if (r.c === 2) r.c = 0; }
  if (r.j) { r.l = 1; if (r.c === 1) r.c = 0; } // a hijab goes with covered arms and legs
  return r;
}
// short text for the position messages between players: a version mark, then one base-36 character per choice
export const kode = (r) => '1' + URUT.map((k) => r[k].toString(36)).join('');
export const dariKode = (s) => (typeof s === 'string' && s.length === URUT.length + 1 && s[0] === '1' ? bersihRupa(Object.fromEntries(URUT.map((k, i) => [k, parseInt(s[i + 1], 36)]))) : RUPA0);

// Dolan Mart hats that press the hair or hijab to the head; how far is set per item in orang.js (TEKANAN)
const TEKAN = { caping: 'caping', bando_tahu: 'bando_tahu', blangkon: 'blangkon', helm_ojek: 'helm_ojek', helm_pinjam: 'helm_pinjam', helm_batok: 'helm_batok', helm_bogo: 'helm_bogo', helm_full: 'helm_full', barongan: 'barongan', mahkota: 'mahkota' };
// choices + Dolan Mart items being worn -> options for buatOrang
export function opsi(rupa, pakai = {}) {
  const r = bersihRupa(rupa), w = wanita(r), o = { wear: true, badan: BADAN[r.b][0], woman: w, skin: KULIT[r.k][0], hair: RAMBUT[r.w][0], shirt: BAJU[r.s][0], pants: KAIN[r.d][0], ...ALAS[r.a] };
  if (r.j) { o.style = 'hijab'; o.scarf = HIJAB[r.j - 1][0]; } else o.style = GAYA[w ? 'w' : 'p'][r.r][0];
  if (r.c) o.bottom = BAWAHAN[r.c][0];
  if (r.l) o.sleeve = 'long';
  if (r.p && !pakai.topi && !pakai.kostum) o.hat = 'peci';
  if (r.m) o.moustache = true;
  if (r.g && !pakai.kacamata) o.glasses = true;
  if (r.t && !pakai.punggung) o.bag = '#d9583e';
  const gy = GAYA_BAJU[pakai.kaos]; // styled clothes set the cut of the top, some also the trousers or skirt and the shoes
  if (gy) { if (gy.potongan) o.potongan = gy.potongan; if (gy.dalam) o.dalam = gy.dalam; if (gy.bawah) { delete o.bottom; delete o.sepatu; Object.assign(o, gy.bawah); } if (gy.potongan === 'jaket' || (gy.bawah && pakai.kaos !== 'setelan_krem')) delete o.bag; } // the strap does not fit over a jacket, and would hide the costume
  if (TEKAN[pakai.topi]) o.tekan = TEKAN[pakai.topi]; else if (pakai.kostum) o.tekan = TEKAN_KOSTUM[pakai.kostum] || 'helm_full';
  if (r.b === 0) o.build = { h: 0.98, w: 1.04 };
  if (pakai.kostum && pakai.kostum !== 'kos_galon') o.build = { h: 0.98, w: 1.13 }; // a padded suit
  return o;
}
// pieces of the look that depend on what is worn on top: used to know when the body must be built again
export const kunci = (rupa, pakai = {}) => kode(bersihRupa(rupa)) + (pakai.topi || '') + (pakai.kacamata ? '|k' : '') + (pakai.punggung ? '|p' : '') + (GAYA_BAJU[pakai.kaos] ? '|' + pakai.kaos : '');

/* ---------- a small stage with its own renderer: one person on a round floor, turned by dragging ---------- */
export function buatPanggung(d, cv, ch) {
  const { THREE } = d, r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = d.renderer.outputColorSpace;
  // the city materials cut a see-through hole around the player; switch it off here, or it also cuts the merchandise
  const gambar = r.render.bind(r); r.render = (s, c) => { const w = d.TEMBUS.value.w; d.TEMBUS.value.w = 0; gambar(s, c); d.TEMBUS.value.w = w; };
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#fff6e6', '#b98f63', 1.9));
  const k = new THREE.DirectionalLight('#fff0d2', 1.9); k.position.set(2, 4, 4); sc.add(k);
  const lantai = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.12, 40), new THREE.MeshLambertMaterial({ color: '#f08a4b' })); lantai.position.y = -0.06; sc.add(lantai); sc.add(ch.group);
  const V = { r, sc, c: new THREE.PerspectiveCamera(26, 1, 0.1, 50), ch, lantai, rot: 0, drag: null, diam: 0, w: 0, h: 0, t: 0 };
  cv.addEventListener('pointerdown', (e) => { V.drag = e.clientX; V.diam = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (V.drag == null) return; V.rot += (e.clientX - V.drag) * 0.012; V.drag = e.clientX; });
  const up = () => { if (V.drag != null) { V.drag = null; V.diam = 0; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  V.gambar = (dt, tinggi = 1.5) => { // tinggi = half the height that must fit
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (w !== V.w || h !== V.h) { V.w = w; V.h = h; r.setSize(w, h, false); V.c.aspect = w / h; V.c.updateProjectionMatrix(); }
    const tn = Math.tan(THREE.MathUtils.degToRad(13)), fit = Math.max(tinggi / tn, (tinggi * 0.7) / (tn * V.c.aspect));
    V.c.position.set(0, tinggi * 0.97, fit); V.c.lookAt(0, tinggi * 0.787, 0); V.t += dt;
    if (V.drag == null && (V.diam += dt) > 3) V.rot += dt * 0.5;
    ch.group.rotation.y = V.rot; d.animChar(ch, 0, dt); d.BUSANA.update(dt, V.t); r.render(sc, V.c);
  };
  return V;
}

/* ---------- the screen ---------- */
const AWAL = [ // the four first choices: who is going for a stroll
  ['Cewek muda', { b: 3, r: 1, s: 3 }], ['Cewek tua', { b: 5, r: 2, w: 7, s: 7, l: 1, c: 3, d: 5, a: 2, t: 0 }],
  ['Cowok muda', {}], ['Cowok tua', { b: 2, w: 7, s: 1, c: 3, d: 7, a: 2, t: 0, m: 1 }]];
const TAB = [['badan', 'Badan'], ['rambut', 'Rambut'], ['baju', 'Baju'], ['kaki', 'Kaki']];
export function createRupa(d) {
  const { $, AKUN, NET, toast, sfx } = d, R = { open: false };
  let V = null, kini = { ...RUPA0 }, awal = false, tab = 'badan', selesai = null, foto = null, sibuk = false, pilih = 2;
  const stage = () => { if (!V) { V = buatPanggung(d, $('rpView'), d.makeChar()); V.lantai.scale.set(0.62, 1, 0.62); } return V; };
  const tampil = () => { d.applyLook(stage().ch, AKUN.pakai(), kini); };
  // small portraits for the four cards, taken once with the same renderer
  function potret() {
    if (foto) return foto;
    const v = stage(), n = 200, cam = new d.THREE.PerspectiveCamera(24, 1, 0.01, 50); v.r.setPixelRatio(1); v.r.setSize(n, n, false); v.lantai.visible = false;
    foto = AWAL.map(([, a]) => { d.applyLook(v.ch, {}, bersihRupa({ ...RUPA0, ...a })); v.ch.group.rotation.y = 0.3; d.animChar(v.ch, 0, 0.016); const y = v.ch.D ? v.ch.D.ukur.puncak * v.ch.lebar[1] : 1.7; cam.position.set(0, y - 0.24, 1.75); cam.lookAt(0, y - 0.27, 0); v.r.render(v.sc, cam); return v.r.domElement.toDataURL(); });
    v.lantai.visible = true; v.r.setPixelRatio(Math.min(devicePixelRatio, 2)); v.w = 0; return foto;
  }
  const ubah = (k, v) => { kini = bersihRupa({ ...kini, [k]: v }); if (V) V.diam = 0; tampil(); isi(); };
  function baris(judul, k, daftar, geser = 0) { // one row of choices; colours are dots with their name written under the title
    const el = document.createElement('div'), warna = Array.isArray(daftar[0]) && /^#/.test(daftar[0][0]), nama = (x) => (Array.isArray(x) ? x[1] : x); el.className = 'rpBaris';
    const v = kini[k] - geser; el.innerHTML = `<h4>${judul}${warna && daftar[v] ? ` <span>${nama(daftar[v])}</span>` : ''}</h4><div class="${warna ? 'rpWarna' : 'rpPil'}"></div>`;
    daftar.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = i === v ? 'on' : ''; b.setAttribute('aria-pressed', i === v); if (warna) { b.style.background = x[0]; b.title = nama(x); b.setAttribute('aria-label', nama(x)); } else b.textContent = nama(x); b.onclick = () => ubah(k, i + geser); el.lastChild.appendChild(b); });
    $('rpIsi').appendChild(el);
  }
  function isi() {
    const w = wanita(kini), box = $('rpIsi'), y = box.scrollTop; box.innerHTML = '';
    $('rpAwal').classList.toggle('hidden', !awal); $('rpUbah').classList.toggle('hidden', awal);
    $('rpJudul').textContent = awal ? 'Siapa yang mau dolan?' : 'Ganti penampilan';
    $('rpInfo').textContent = AKUN.masuk() ? 'Bisa diganti kapan saja, gratis.' : 'Bisa diganti kapan saja, gratis. Masuk supaya tersimpan.';
    if (awal) {
      const f = potret(); $('rpKartu').innerHTML = AWAL.map(([n], i) => `<button type="button" class="${i === pilih ? 'on' : ''}" aria-pressed="${i === pilih}"><img alt="" src="${f[i]}"><b>${n}</b></button>`).join('');
      [...$('rpKartu').children].forEach((b, i) => { b.onclick = () => { pilih = i; kini = bersihRupa({ ...RUPA0, ...AWAL[i][1] }); if (V) { V.rot = 0; V.diam = 0; } tampil(); isi(); }; }); return;
    }
    $('rpTab').innerHTML = TAB.map(([k, n]) => `<button type="button" data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
    for (const b of $('rpTab').children) b.onclick = () => { tab = b.dataset.t; isi(); $('rpIsi').scrollTop = 0; };
    if (tab === 'badan') { baris('Siapa', 'b', BADAN); baris('Warna kulit', 'k', KULIT); if (!w) baris('Kumis', 'm', YATIDAK); baris('Kacamata', 'g', YATIDAK); }
    if (tab === 'rambut') {
      if (w) baris('Hijab', 'j', ['Tidak', ...HIJAB].map((x, i) => (i ? x : ['#0000', 'Tanpa hijab']))); else baris('Peci', 'p', YATIDAK);
      if (!kini.j) { baris('Potongan', 'r', GAYA[w ? 'w' : 'p']); if (BADAN[kini.b][0][1] !== 't') baris('Warna rambut', 'w', RAMBUT); }
    }
    if (tab === 'baju') { baris('Kaos polos', 's', BAJU); if (!kini.j) baris('Lengan', 'l', ['Pendek', 'Panjang']); baris('Tas selempang', 't', YATIDAK); }
    if (tab === 'kaki') {
      const el = BAWAHAN.map((x, i) => [i, x[1]]).filter(([i]) => (w || i !== 2) && (!kini.j || i !== 1)), a = document.createElement('div'); a.className = 'rpBaris'; a.innerHTML = '<h4>Bawahan</h4><div class="rpPil"></div>';
      for (const [i, n] of el) { const b = document.createElement('button'); b.type = 'button'; b.className = kini.c === i ? 'on' : ''; b.setAttribute('aria-pressed', kini.c === i); b.textContent = n; b.onclick = () => ubah('c', i); a.lastChild.appendChild(b); }
      box.appendChild(a); baris('Warna', 'd', KAIN); baris('Alas kaki', 'a', ALAS_N);
    }
    box.scrollTop = y;
  }
  // awal = true: the four big cards (first time); cb runs after the screen closes, whatever was chosen
  R.buka = (o = {}) => {
    if (R.open) return; R.open = true; awal = !!o.awal; selesai = o.cb || null; tab = 'badan'; d.releaseInput(); pilih = 2;
    kini = awal ? bersihRupa({ ...RUPA0, ...AWAL[pilih][1] }) : bersihRupa(AKUN.rupa()); $('rupa').classList.remove('hidden'); $('hud').classList.add('shopHide'); stage().rot = 0; V.diam = 0; isi(); tampil();
  };
  R.tutup = () => { if (!R.open) return; R.open = false; $('rupa').classList.add('hidden'); $('hud').classList.remove('shopHide'); const f = selesai; selesai = null; f?.(); };
  async function simpan() {
    if (sibuk) return; sibuk = true; $('rpSimpan').disabled = $('rpJalan').disabled = true;
    try { const ok = await AKUN.setRupa(kini); sfx('buy', 0.6); if (!awal || !ok) toast(ok ? 'Penampilan tersimpan di akunmu.' : AKUN.masuk() ? 'Penampilan dipakai, tapi server belum bisa menyimpannya.' : 'Penampilan dipakai. Masuk supaya tersimpan.', 3000); R.tutup(); }
    catch (e) { toast(NET ? NET.errText(e) : 'Gagal menyimpan. Coba lagi.', 3500); }
    sibuk = false; $('rpSimpan').disabled = $('rpJalan').disabled = false;
  }
  $('rpSimpan').onclick = $('rpJalan').onclick = simpan;
  $('rpLagi').onclick = () => { awal = false; isi(); };
  $('rpBatal').onclick = $('rpTutup').onclick = () => R.tutup();
  // shuffle changes clothes, hair and colours only: body, skin, hijab and peci are who the player is
  $('rpAcak').onclick = () => { const a = (n) => Math.floor(Math.random() * n), w = wanita(kini); kini = bersihRupa({ ...kini, r: a(3), w: a(7), s: a(8), l: a(2), c: [0, 0, 1, w ? 2 : 0, 3][a(5)], d: a(10), a: a(3), t: a(2), j: kini.j ? 1 + a(12) : 0 }); V.diam = 0; tampil(); isi(); };
  R.render = (dt) => V?.gambar(dt, 1.12);
  return R;
}
