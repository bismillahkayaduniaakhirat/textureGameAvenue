/* =========================================================
   Real places of Kota Kediri (assets/kota/tempat.json, built by tools/build_tempat.py from OpenStreetMap and
   Overture Maps): a name board on the wall, dots + names on the map, search, and a card with a Google Maps link.
   These are listings only. Shops that joined the game (toko.js) can be entered and ordered from.
   ========================================================= */
export const CAT = { // label, colour, text colour, icon, extra search words
  makan: ['Makanan', '#b3262a', '#fff', '🍜', 'makan kuliner restoran resto warung depot'], kopi: ['Kopi & kafe', '#4a2c1a', '#ffe2b0', '☕', 'kopi ngopi cafe kafe coffee warkop nongkrong'],
  belanja: ['Toko', '#e8b32a', '#231a10', '🛍️', 'toko belanja pasar'], swalayan: ['Swalayan', '#1f5fa8', '#fff', '🛒', 'swalayan minimarket supermarket mall sembako'],
  elektronik: ['HP & elektronik', '#23355c', '#9fe0ff', '📱', 'hp handphone ponsel konter elektronik komputer laptop'], busana: ['Busana', '#7a2a6a', '#ffe0f4', '👕', 'baju pakaian sepatu butik fashion emas'],
  kesehatan: ['Kesehatan', '#e9f3ee', '#0e6b3a', '⚕️', 'apotek obat klinik dokter rumah sakit kesehatan'], kecantikan: ['Salon & perawatan', '#d86a94', '#fff', '✂️', 'salon barber potong rambut cukur spa'],
  otomotif: ['Otomotif', '#33383d', '#ffcf3a', '🔧', 'bengkel motor mobil oli ban bensin spbu dealer'], inap: ['Penginapan', '#13615f', '#fff', '🛏️', 'hotel penginapan menginap'],
  bank: ['Bank & keuangan', '#12406e', '#fff', '🏦', 'bank atm koperasi'], sekolah: ['Pendidikan', '#f0ead8', '#7a1f1f', '🎓', 'sekolah kampus kursus les'],
  ibadah: ['Tempat ibadah', '#1f6a42', '#fff', '🕌', 'masjid gereja ibadah'], kantor: ['Kantor & layanan umum', '#e6e1d4', '#23355c', '🏛️', 'kantor pemerintah polisi'],
  wisata: ['Wisata & hiburan', '#2f7d5a', '#fff', '🌳', 'wisata taman olahraga hiburan main'], jasa: ['Jasa', '#5a5148', '#fff', '🧰', 'jasa layanan'] };
const CELL = 128, NEAR = 165, DROP = 260, COLS = 4, CW = 256, CH = 56, Q = 1.5;

export function createTempat(d) {
  const { THREE, scene, P, wallAt, taken } = d, T = { list: [], ready: false, near: null, cells: new Map() }, grid = new Map();
  const ck = (i, j) => i * 4096 + j, at = (x, z) => [Math.floor(x / CELL), Math.floor(z / CELL)];
  T.load = async () => {
    const r = await fetch('assets/kota/tempat.json?v=1.8.6'); if (!r.ok) throw new Error('tempat ' + r.status); const B = await r.json();
    for (const [name, c, detail, x, z, street, src, sign, sure = 1, lapak = null] of B.p) {
      const cat = B.cats[c], p = { name, cat, detail, gx: x, gz: z, street, src, sign, sure, x, z };
      if (lapak) { const [a, b, nx, nz] = lapak; p.lapak = lapak; p.sign = [a + nx * 1.36, b + nz * 1.36, nx, nz, 3, 2.02]; } // street food: a tent at the kerb (hidup.js) with its name on the banner
      if (p.sign) { p.x = p.sign[0] + p.sign[2] * 0.9; p.z = p.sign[1] + p.sign[3] * 0.9; }
      p.hay = [name, street, detail, CAT[cat][0], CAT[cat][4]].join(' ').toLowerCase(); T.list.push(p);
      const k = ck(...at(p.x, p.z)); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p);
    }
    T.ready = true;
  };
  // ---- name boards: one texture + one mesh per 128 m cell ----
  function build(k) {
    const items = []; for (const p of grid.get(k) || []) { if (!p.sign || taken(p)) continue; const s = p.mine || p.lapak ? p.sign : wallAt(p.sign); if (s) items.push([p, s]); }
    if (!items.length) { T.cells.set(k, null); return; }
    const rows = Math.ceil(items.length / COLS), cv = document.createElement('canvas'); cv.width = COLS * CW * Q; cv.height = rows * CH * Q; const g = cv.getContext('2d'); g.scale(Q, Q);
    const pos = [], uv = [], idx = []; g.textBaseline = 'middle';
    items.forEach(([p, [x, z, nx, nz, w, y]], n) => {
      const cx = (n % COLS) * CW, cy = Math.floor(n / COLS) * CH, [, bg, fg, ic] = CAT[p.cat], h = w * CH / CW * 1.02;
      g.fillStyle = bg; g.fillRect(cx, cy, CW, CH); g.strokeStyle = fg; g.globalAlpha = 0.7; g.lineWidth = 2; g.strokeRect(cx + 3, cy + 3, CW - 6, CH - 6); g.globalAlpha = 1;
      g.textAlign = 'center'; g.fillStyle = fg; g.font = '26px sans-serif'; g.fillText(ic, cx + 25, cy + CH / 2 + 2);
      const words = p.name.split(' '); let f = 25, ls;
      for (; f >= 13; f--) { g.font = `bold ${f}px "Baloo 2", sans-serif`; ls = ['']; for (const q of words) { const t = (ls.at(-1) + ' ' + q).trim(); if (g.measureText(t).width > CW - 58 && ls.at(-1)) ls.push(q); else ls[ls.length - 1] = t; } if (ls.length * f * 1.05 <= CH - 8 && ls.every((l) => g.measureText(l).width <= CW - 54)) break; }
      ls = ls.slice(0, 3); ls.forEach((l, i) => g.fillText(l, cx + 45 + (CW - 52) / 2, cy + CH / 2 + 1 + (i - (ls.length - 1) / 2) * f * 1.05, CW - 54));
      const rx = nz * w / 2, rz = -nx * w / 2, b = pos.length / 3, u0 = cx * Q / cv.width, u1 = (cx + CW) * Q / cv.width, v1 = 1 - cy * Q / cv.height, v0 = 1 - (cy + CH) * Q / cv.height;
      pos.push(x - rx, y, z - rz, x + rx, y, z + rz, x + rx, y + h, z + rz, x - rx, y + h, z - rz); uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeBoundingSphere();
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.minFilter = THREE.LinearFilter; map.generateMipmaps = false; // no mipmaps: stop the horizontal moiré shimmer on the board text
    const me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: '#ffffff', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); me.renderOrder = 2; scene.add(me); T.cells.set(k, me); // polygon offset: board always wins the depth test against the wall behind it (no z-fighting flicker)
  }
  const drop = (k, me) => { if (me) { scene.remove(me); me.geometry.dispose(); me.material.map.dispose(); me.material.dispose(); } T.cells.delete(k); };
  T.refresh = () => { for (const [k, me] of [...T.cells]) drop(k, me); };
  let last = 0;
  T.update = () => {
    if (!T.ready) return; const { x, z } = P.pos; let left = 1;
    for (let i = Math.floor((x - NEAR) / CELL); i <= Math.floor((x + NEAR) / CELL); i++) for (let j = Math.floor((z - NEAR) / CELL); j <= Math.floor((z + NEAR) / CELL); j++) { const k = ck(i, j); if (left && !T.cells.has(k)) { build(k); left--; } }
    const now = performance.now(); if (now - last < 250) return; last = now;
    for (const [k, me] of T.cells) { const i = Math.round(k / 4096), j = k - i * 4096; if (Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z) > DROP) drop(k, me); }
    let best = null, bd = 5; for (const p of around(x, z, 6)) { if (taken(p)) continue; const D = Math.hypot(p.x - x, p.z - z); if (D < bd) { bd = D; best = p; } }
    if (best !== T.near) { T.near = best; d.onNear(best); }
  };
  function* around(x, z, R) { for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) for (let j = Math.floor((z - R) / CELL); j <= Math.floor((z + R) / CELL); j++) yield* grid.get(ck(i, j)) || []; }
  T.around = around;
  // a board put up by this player (pasang.js); not part of the shared data
  T.add = (o) => { const p = { gx: o.x, gz: o.z, ...o }; p.x = o.sign[0] + o.sign[2] * 1.6; p.z = o.sign[1] + o.sign[3] * 1.6; p.hay = [p.name, p.street, CAT[p.cat][0], CAT[p.cat][4]].join(' ').toLowerCase(); T.list.push(p); const k = ck(...at(p.x, p.z)); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); drop(k, T.cells.get(k)); return p; };
  T.dropMine = (s) => { for (const l of [T.list, ...grid.values()]) for (let i = l.length; i--;) if (l[i].mine && Math.hypot(l[i].sign[0] - s[0], l[i].sign[1] - s[1]) < 5) l.splice(i, 1); };
  T.search = (q, n = 30) => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return [];
    return T.list.filter((p) => w.every((x) => p.hay.includes(x)) && !taken(p)).map((p) => [Math.hypot(p.x - P.pos.x, p.z - P.pos.z), p]).sort((a, b) => a[0] - b[0]).slice(0, n);
  };
  // a plain Google Maps search link, so anyone can check a place; nothing is read back from Google
  T.gmaps = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([p.name, p.street, 'Kota Kediri'].filter(Boolean).join(', '));
  return T;
}
