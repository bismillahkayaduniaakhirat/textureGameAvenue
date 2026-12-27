/* =========================================================
   Shops: marker + storefront in the street, a walkable shop inside, product list, cart, WhatsApp checkout,
   per-shop promos/missions, and the search across every shop. Data: supabase/toko.sql.
   If the server has no shop tables yet, or misses a shop, assets/toko_demo.json fills in (Indo Perdana is marked CONTOH on screen).
   ========================================================= */
import { bukit } from './bukit.js?v=1.13.0';
export function createToko(d) {
  const { THREE, $, scene, renderer, P, cam, keys, stick, player, save, persist, esc, fmt, toast, sfx, lam, canvasTex, merge, G } = d;
  const FONT = '"Baloo 2", sans-serif', shopMat = d.propMat();
  const T = { shops: [], inside: null, target: null, demo: false };
  save.cart ??= {}; save.promo ??= {};                 // cart: { shopId: { productId: qty } }, promo: { "shop:promo": 1 }
  const rp = (n) => (n == null ? 'Tanya harga' : 'Rp' + fmt(n));
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
  const open = (id) => !$(id).classList.contains('hidden');
  const UI = ['tkItem', 'tkList', 'tkCart', 'tkPromo', 'tkAsk', 'tkKopi', 'mlDaftar', 'mlLift', 'aju', 'lapak', 'admin', 'cari', 'pasang'];
  T.busy = () => !!T.inside || UI.some(open);
  const cart = (s) => (save.cart[s.id] ??= {});
  const lines = (s) => Object.entries(cart(s)).map(([id, q]) => ({ p: s.products.find((x) => String(x.id) === id), q })).filter((l) => l.p && l.q > 0);
  const total = (s) => lines(s).reduce((a, l) => a + (l.p.price || 0) * l.q, 0);
  const count = (s) => lines(s).reduce((a, l) => a + l.q, 0);
  const img = (p) => (p.image_url ? `<img alt="" loading="lazy" src="${esc(p.image_url)}">` : `<span class="ic">${esc(p.icon || '📦')}</span>`);

  /* ---------- data + street ---------- */
  T.load = async () => {
    let rows = null;
    try { rows = await d.NET?.shops(); } catch (e) { console.warn('toko: server belum punya tabel toko, pakai data contoh', e?.message || e); }
    T.demo = !rows; rows = rows || [];
    // bundled shops fill in for every shop the server does not have (matched by slug); Indo Perdana stays first: it is the starting point
    try { const ada = new Set(rows.map((r) => r.slug)); rows = [...rows, ...(await (await fetch('assets/toko_demo.json?v=1.13.0')).json()).filter((r) => !ada.has(r.slug)).map((r) => ({ ...r, lokal: true }))]; } catch (e) { console.warn('toko bawaan', e); }
    rows.sort((a, b) => (b.slug === 'indo-perdana') - (a.slug === 'indo-perdana'));
    for (const r of rows) {
      const [gx, gz] = d.latLonToGame(r.lat, r.lon), [x, z] = d.kerbFront(gx, gz);
      const m = d.makeMarker('T', '#ffcf3a'); m.grp.position.set(x, bukit(x, z), z); m.icon.visible = false; scene.add(m.grp);
      T.shops.push({ ...r, gx, gz, x, z, m, front: null });
    }
  };
  async function detail(s) {
    if (s.products) return s;
    const r = await d.NET.shopDetail(s.id); if (!r) throw new Error('Toko ini sedang tidak tersedia.');
    return Object.assign(s, r);
  }
  /* ---------- the stall look: goods, shelves, counters (merged into one mesh per shop) ---------- */
  const HUE = ['#e2583e', '#f2b53c', '#3f8f83', '#5b8fd0', '#fff3dc', '#7fb352', '#e98a9c', '#8d6cc0'];
  const gadget = (s) => /hp|ponsel|gadget|elektronik|komputer|aksesori/i.test(`${s.category} ${s.name}`);
  // a row of goods on a shelf: x from a to b, bottom y, depth z; every third pack changes colour
  function goods(P1, a, b, y, z, k, tech, dir = 1) {
    for (let x = a + 0.12, i = 0; x < b - 0.08; i++) {
      const c = HUE[(Math.floor(i / 3) + k * 3) % 8], v = (i * 7 + k * 5) % 6;
      if (tech) { // boxed chargers, cables, earphones
        const w = v > 3 ? 0.2 : 0.15, h = [0.24, 0.2, 0.26, 0.2, 0.17, 0.3][v];
        P1.push([G.box(w, h, 0.09, 0.02), c, x + w / 2 - 0.08, y + h / 2, z, -0.06 * dir], [G.box(w * 0.7, h * 0.5, 0.012, 0.004), c === '#fff3dc' ? '#3d4658' : '#ffffff', x + w / 2 - 0.08, y + h * 0.56, z + 0.047 * dir, -0.06 * dir]); x += w + 0.035;
      } else { const h = 0.2 + (v % 4) * 0.045; if (Math.floor(i / 6) % 2) P1.push([G.cyl(0.075, 0.08, h, 12), c, x, y + h / 2, z], [G.cyl(0.05, 0.06, 0.05, 10), '#fff3dc', x, y + h + 0.02, z]); else P1.push([G.box(0.17, h, 0.15, 0.03), c, x, y + h / 2, z]); x += 0.205; }
    }
  }
  const stripes = (P1, W, y, z0, depth, col, drop = 0.32) => { // awning with a scalloped edge, sloping toward +z
    const n = Math.max(4, Math.round(W / 0.5)), w = W / n, L = Math.hypot(depth, drop);
    for (let i = 0; i < n; i++) { const c = i % 2 ? '#fff6e4' : col, x = -W / 2 + w * (i + 0.5); P1.push([G.flat(w, 0.05, L), c, x, y - drop / 2, z0 + depth / 2, Math.atan2(drop, depth)], [new THREE.CylinderGeometry(w / 2, w / 2, 0.045, 14, 1, false, -Math.PI / 2, Math.PI), c, x, y - drop - 0.01, z0 + depth + 0.01, Math.PI / 2]); }
  };
  const plant = (P1, x, z, k = 1) => { P1.push([G.cyl(0.24 * k, 0.17 * k, 0.4 * k, 16), '#d8714a', x, 0.2 * k, z], [G.cyl(0.26 * k, 0.26 * k, 0.07 * k, 16), '#e58a62', x, 0.4 * k, z]); for (const [a, b, c, q, h] of [[0, 0.72, 0, 0.3, '#5da23c'], [0.17, 0.6, 0.1, 0.2, '#7cbc48'], [-0.17, 0.62, -0.06, 0.21, '#6bb043'], [0.02, 0.95, 0.02, 0.19, '#8acb55']]) P1.push([G.ball(q * k, 12), h, x + a * k, b * k, z + c * k]); };
  const board = (name, bg, w, h, sub = '') => canvasTex(1024, Math.round(1024 * h / w), (c, a, b) => {
    c.fillStyle = '#fff6e4'; c.fillRect(0, 0, a, b); c.fillStyle = bg; c.beginPath(); c.roundRect(12, 12, a - 24, b - 24, 18); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = b * (sub ? 0.5 : 0.62); do c.font = `800 ${f}px ${FONT}`; while (c.measureText(name).width > a - 70 && --f > 10); c.fillText(name, a / 2, b * (sub ? 0.42 : 0.54));
    if (sub) { let q = b * 0.2; do c.font = `600 ${q}px ${FONT}`; while (c.measureText(sub).width > a - 80 && --q > 8); c.fillText(sub, a / 2, b * 0.77); }
  });
  // open stall in front of the wall that faces the street: sign, awning, shelves, counter, keeper, yard
  function storefront(s) {
    const b = d.findBld(s.gx, s.gz); if (!b) return false;
    const p = b.p, n = p.length / 2; let best = null;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1], L = Math.hypot(bx - ax, bz - az); if (L < 2.2) continue;
      const nx = (bz - az) / L, nz = -(bx - ax) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2, D = Math.hypot(s.x - mx, s.z - mz);
      if ((s.x - mx) * nx + (s.z - mz) * nz > 0 && (!best || D < best.D)) best = { D, nx, nz, mx, mz, L };
    }
    if (!best) return false;
    const { nx, nz, mx, mz } = best, W = Math.min(best.L * 0.96, 9), g = new THREE.Group(); g.position.set(mx, bukit(mx, mz), mz); g.rotation.y = Math.atan2(nx, nz);
    const at = (x, z) => [mx + nz * x + nx * z, mz - nx * x + nz * z], room = (s.x - mx) * nx + (s.z - mz) * nz; // local -> game; distance to the kerb
    const Lf = [], depth = Math.max(1.3, Math.min(4.8, room - 0.6)), aw = Math.min(1.9, depth), tech = gadget(s), Q = [], wood = '#b9713f', dark = '#8a5230';
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
    const h = Math.min(1.05, W * 0.17); Q.push([G.box(W + 0.14, h + 0.14, 0.16, 0.05), dark, 0, 2.95 + h / 2, 0.1]); add(new THREE.PlaneGeometry(W, h), new THREE.MeshBasicMaterial({ map: board(s.name, s.color, W, h, s.category || '') }), 0, 2.95 + h / 2, 0.19);
    Q.push([G.flat(W, 2.8, 0.05), '#f0c98e', 0, 1.4, 0.03]); stripes(Q, W + 0.2, 2.86, 0.04, aw, '#e2583e');
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) Q.push([G.cyl(0.055, 0.055, 2.5, 12), dark, x, 1.25, aw - 0.12]);
    // left: shelves behind the counter; right: open doorway with a warm interior
    const cw = W * 0.6, cx = -W / 2 + cw / 2 + 0.05, dx = W / 2 - W * 0.19, dw = Math.min(1.5, W * 0.3);
    for (const [k, y] of [0.45, 0.95, 1.45, 1.95].entries()) { Q.push([G.box(cw, 0.05, 0.32, 0.015), wood, cx, y, 0.2]); goods(Q, cx - cw / 2 + 0.05, cx + cw / 2 - 0.05, y + 0.03, 0.22, k, tech); }
    for (const x of [cx - cw / 2, cx + cw / 2]) Q.push([G.box(0.07, 2.3, 0.34, 0.02), dark, x, 1.15, 0.2]);
    Q.push([G.box(dw + 0.24, 2.42, 0.1, 0.04), dark, dx, 1.21, 0.05], [G.box(dw, 2.24, 0.06, 0.02), '#ffdf9e', dx, 1.12, 0.09], [G.box(dw * 0.9, 0.05, 0.6, 0.02), '#d9583e', dx, 0.06, 0.55]);
    for (let i = 0; i < 6; i++) Q.push([G.box(0.05, 0.75, 0.02, 0.01), i % 2 ? '#fff6e4' : '#e2583e', dx - dw / 2 + dw * (i + 0.5) / 6, 1.95, 0.14]); // short door curtain
    if (depth > 1.7) { // glass counter
      const z = 1.12, w = cw * 0.92; Q.push([G.box(w, 0.32, 0.5, 0.05), wood, cx, 0.2, z], [G.box(w + 0.08, 0.06, 0.6, 0.025), dark, cx, 0.98, z]); for (const x of [-1, 1]) Q.push([G.box(0.06, 0.66, 0.5, 0.02), wood, cx + x * (w / 2 - 0.03), 0.66, z]);
      goods(Q, cx - w / 2 + 0.06, cx + w / 2 - 0.06, 0.38, z + 0.05, 4, tech); add(G.flat(w - 0.12, 0.58, 0.02), new THREE.MeshLambertMaterial({ color: '#d5f2f5', transparent: true, opacity: 0.28 }), cx, 0.67, z + 0.24);
      Q.push([G.box(0.34, 0.2, 0.26, 0.05), '#3d4658', cx - w * 0.32, 1.11, z], [G.box(0.26, 0.05, 0.02, 0.01), '#a9dbe2', cx - w * 0.32, 1.16, z + 0.135], [G.cyl(0.09, 0.08, 0.22, 14), '#f2b53c', cx + w * 0.32, 1.12, z], [G.ball(0.05, 10), '#e98a9c', cx + w * 0.32, 1.27, z]);
      for (let q = -w / 2; q <= w / 2; q += 0.4) { const [x, zz] = at(cx + q, z); d.addSolid(x - 0.28, x + 0.28, zz - 0.28, zz + 0.28); }
    }
    if (depth > 2.4) { // tiled yard with plants, a bench, a parked scooter
      const w = W + 1.6, nx2 = Math.round(w / 0.9), nz2 = Math.round(depth / 0.9); Q.push([G.box(w + 0.16, 0.07, depth + 0.1, 0.02), '#c99a72', 0, 0.02, depth / 2]);
      for (let i = 0; i < nx2; i++) for (let j = 0; j < nz2; j++) Q.push([G.flat(w / nx2 - 0.05, 0.02, depth / nz2 - 0.05), (i + j) % 2 ? '#f0d4aa' : '#e6c193', -w / 2 + w / nx2 * (i + 0.5), 0.062, depth / nz2 * (j + 0.5)]);
      const free = (x, z) => { const [a, c] = at(x, z); return d.freeAt(a, c, 0.4); };
      for (const [x, z, k] of [[-W / 2 - 0.45, 0.5, 1.1], [W / 2 + 0.45, 0.5, 1.25], [-W / 2 - 0.45, depth - 0.5, 0.85]]) if (free(x, z)) { plant(Q, x, z, k); const [a, c] = at(x, z); d.addSolid(a - 0.25, a + 0.25, c - 0.25, c + 0.25); }
      if (free(-W / 2 - 0.45, 1.7)) { const x = -W / 2 - 0.45; Q.push([G.box(0.38, 0.07, 1.4, 0.03), wood, x, 0.46, 1.75]); for (const z of [1.2, 2.3]) Q.push([G.box(0.32, 0.44, 0.07, 0.02), dark, x, 0.22, z]); }
      for (const [x, z, k] of [[-W / 2 - 2.6, 1.1, 1], [W / 2 + 2.6, 1.4, 1.15]]) if (free(x, z)) { const m = [[0, 3.0, 0, 1.1, '#5da23c'], [0.75, 2.7, 0.2, 0.78, '#7cbc48'], [-0.7, 2.75, 0.3, 0.82, '#6bb043'], [0.1, 3.75, 0.1, 0.78, '#8acb55'], [0, 2.7, -0.7, 0.75, '#6bb043']]; Q.push([G.cyl(0.13 * k, 0.21 * k, 2.6 * k, 12), '#8a5a38', x, 1.3 * k, z]); for (const [a, y, c, q, h2] of m) Lf.push([G.ball(q * k, 14), h2, x + a * k, y * k, z + c * k]); const [a, c] = at(x, z); d.addSolid(a - 0.25, a + 0.25, c - 0.25, c + 0.25); }
      const [a, c] = at(W / 2 + 1.35, 2.4); if (d.freeAt(a, c, 0.8)) d.addBike(a, c, g.rotation.y + 0.35, '#3f8f83');
    }
    g.add(new THREE.Mesh(merge(Q), shopMat.clone())); if (Lf.length) { const lm = d.propMat(); lm.userData.wind = [0.03, 1.4]; g.add(new THREE.Mesh(merge(Lf), lm)); }
    // people: the keeper behind the counter, customers in front of it
    s.crew = []; const man = (o, x, z, a) => { const c = d.makeChar(o); c.group.position.set(x, 0.07, z); c.group.rotation.y = a; g.add(c.group); s.crew.push(c); return c; };
    s.keeper = man({ shirt: s.color, apron: '#f2b53c', hair: '#2a1c16', skin: '#c98b5c', build: { h: 0.96, w: 1.02 }, hat: 'cap', hatCol: s.color }, cx + cw * 0.05, 0.68, 0);
    if (depth > 2.4) { man({ style: 'hijab', scarf: '#f0c9a8', shirt: '#c9586a', sleeve: 'long', bottom: 'skirt', pants: '#7a4f5a', shoes: 'sandal', skin: '#d9a070', build: { h: 0.9, w: 0.98 } }, cx - cw * 0.22, 1.95, Math.PI + 0.2); if (W > 4.6) man({ shirt: '#3f9b52', sleeve: 'long', pants: '#3d4658', hat: 'helmet', hatCol: '#3f9b52', shoes: '#3a3f4a', build: { h: 0.95, w: 1.04 } }, cx + cw * 0.3, 2.02, Math.PI - 0.25); }
    scene.add(g); s.front = g; s.h = Math.atan2(nx, nz);
    for (const [x, z] of [[dx, Math.min(depth - 0.4, 2.75)], [dx, 1.7], [0, 2.4], [0, 1.6]]) { const [a, c] = at(x, z); if (d.freeAt(a, c, 0.45)) { s.x = a; s.z = c; s.m.grp.position.set(a, bukit(a, c) + 0.06, c); break; } } // marker in front of the door
    return true;
  }
  T.front = (s) => { if (!s.front && !s.noFront) s.noFront = !storefront(s); };
  T.wave = (s) => { if (s?.keeper) d.showEmote(s.keeper, 0); };
  T.idle = (dt) => { for (const s of T.shops) if (s.crew && !T.inside) { const D = Math.hypot(s.x - P.pos.x, s.z - P.pos.z), on = D < 90; for (const c of s.crew) { c.group.visible = on; if (on && D < 40) { d.animChar(c, 0, dt); c.parts.torso.rotation.x = 0.03 + Math.sin(performance.now() / 700 + c.phase) * 0.02; d.emotePose(c, dt); } } if (D < 9 && !s.hello) { s.hello = true; T.wave(s); } if (D > 30) s.hello = false; } };
  let sup = null, busy = false;
  T.diPintu = () => T.shops.some((s) => s !== sup && Math.hypot(s.x - P.pos.x, s.z - P.pos.z) < 2.6);
  T.update = (dt) => {
    let at = null;
    for (const s of T.shops) {
      const D = Math.hypot(s.x - P.pos.x, s.z - P.pos.z);
      if (!s.front && !s.noFront && D < 150 && d.freeAt(s.x, s.z)) s.noFront = !storefront(s);
      s.m.icon.position.y = 1.9 + Math.sin(performance.now() / 333) * 0.1; s.m.icon.visible = Math.hypot(s.x - P.pos.x, s.z - P.pos.z) > 2.2;
      if (D < 1.15) at = s;
    }
    if (at && at !== sup && !busy) enter(at);
    if (!at) sup = null;
    const t = T.target;
    if (t && !t.m && Math.hypot(t.x - P.pos.x, t.z - P.pos.z) < 6) { toast(`Sampai: ${t.name}.`); guide(null); return; } // a listed place: arrived
    d.arrow.visible = !!t;
    if (t) {
      const D = Math.hypot(t.x - P.pos.x, t.z - P.pos.z);
      d.arrow.position.set(P.pos.x, P.pos.y + (P.onBike ? 2.9 : 2.6), P.pos.z); d.arrow.rotation.y = Math.atan2(t.x - P.pos.x, t.z - P.pos.z);
      $('navTxt').textContent = `${t.name} · ${D < 1000 ? Math.round(D) + ' m' : (D / 1000).toFixed(1) + ' km'}`;
    }
  };
  function guide(s) { T.target = s; show('navBar', !!s); if (!s) d.arrow.visible = false; }
  $('navStop').onclick = () => guide(null);

  /* ---------- inside ---------- */
  let R = null; // the room: scene, camera, solids, stands
  function tag(p) { // card on a table: picture, name, price
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const paint = (im) => {
      g.fillStyle = '#b9713f'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(16, 16, 480, 480, 34); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (im) { const k = Math.min(440 / im.width, 280 / im.height); g.drawImage(im, 256 - im.width * k / 2, 166 - im.height * k / 2, im.width * k, im.height * k); }
      else { g.fillStyle = '#ffe9bf'; g.beginPath(); g.arc(256, 168, 128, 0, 7); g.fill(); g.font = '170px sans-serif'; g.fillStyle = '#111'; g.fillText(p.icon || '📦', 256, 178); }
      g.fillStyle = '#3b2a20'; g.font = `600 42px ${FONT}`;
      const w = p.name.split(' '), ls = ['']; for (const q of w) { if (g.measureText(ls.at(-1) + ' ' + q).width > 440 && ls.length < 2) ls.push(q); else ls[ls.length - 1] = (ls.at(-1) + ' ' + q).trim(); }
      ls.forEach((l, i) => g.fillText(l, 256, (ls.length > 1 ? 334 : 356) + i * 42, 452));
      const out = p.ready === false; g.fillStyle = out ? '#a8988a' : '#e2583e'; g.beginPath(); g.roundRect(96, 408, 320, 70, 35); g.fill(); g.fillStyle = '#fff'; g.font = `800 44px ${FONT}`; g.fillText(out ? 'Habis' : rp(p.price), 256, 447, 300); tex.needsUpdate = true;
    };
    paint();
    if (p.image_url) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => paint(im); im.src = p.image_url; }
    return tex;
  }
  // furniture for a business that has not joined; returns nothing, only fills the merged parts and the solids
  function perabot(cat, Q, block, D) {
    const wood = '#b9713f', dark = '#8a5230', cream = '#fff3dc', grey = '#9aa3a8';
    const meja = (x, z) => { Q.push([G.cyl(0.6, 0.6, 0.07, 20), wood, x, 0.78, z], [G.cyl(0.07, 0.07, 0.76, 10), dark, x, 0.38, z], [G.cyl(0.32, 0.32, 0.04, 16), dark, x, 0.03, z]); for (const a of [-1, 1]) Q.push([G.cyl(0.23, 0.23, 0.07, 14), '#e2583e', x + a * 0.95, 0.46, z], [G.cyl(0.05, 0.05, 0.44, 8), dark, x + a * 0.95, 0.22, z]); block(x, z, 2.2, 1.1); };
    const rak = (x, z) => { for (const y of [0.15, 0.65, 1.15]) Q.push([G.box(2.1, 0.06, 0.8, 0.02), cream, x, y, z]); for (const a of [-1, 1]) Q.push([G.box(0.06, 1.35, 0.8, 0.02), grey, x + a * 1.05, 0.68, z]); block(x, z, 2.2, 0.85); };
    const kaca = (x, z) => { Q.push([G.box(2, 0.5, 0.75, 0.04), wood, x, 0.26, z], [G.box(1.94, 0.4, 0.68, 0.03), '#bfe3ea', x, 0.71, z], [G.box(2.04, 0.05, 0.8, 0.02), dark, x, 0.94, z]); block(x, z, 2.05, 0.8); };
    const gantung = (x, z) => { Q.push([G.cyl(0.03, 0.03, 2, 8), grey, x, 1.5, z, 0, 0, Math.PI / 2]); for (const a of [-1, 1]) Q.push([G.cyl(0.03, 0.03, 1.5, 8), grey, x + a, 0.75, z], [G.box(0.1, 0.05, 0.6, 0.02), grey, x + a, 0.03, z]); for (let i = 0; i < 8; i++) Q.push([G.box(0.06, 0.75, 0.42, 0.03), HUE[i], x - 0.8 + i * 0.23, 1.08, z]); block(x, z, 2.1, 0.6); };
    const kursi = (x, z) => { Q.push([G.box(0.65, 0.16, 0.6, 0.06), '#3d4658', x, 0.55, z], [G.box(0.65, 0.75, 0.14, 0.06), '#3d4658', x, 0.98, z - 0.28], [G.cyl(0.07, 0.07, 0.5, 10), grey, x, 0.26, z], [G.cyl(0.32, 0.34, 0.05, 16), grey, x, 0.03, z], [G.box(1, 1.3, 0.06, 0.03), '#bfe3ea', x, 1.35, z + 0.75], [G.box(1.1, 0.7, 0.3, 0.03), wood, x, 0.36, z + 0.85]); block(x, z + 0.35, 1.1, 1.5); };
    const ban = (x, z) => { for (let i = 0; i < 4; i++) Q.push([G.ring(0.32, 0.12), '#26282c', x - 0.5, 0.13 + i * 0.23, z, Math.PI / 2]); Q.push([G.box(0.9, 0.95, 0.5, 0.05), '#c8322c', x + 0.55, 0.5, z]); for (let i = 0; i < 4; i++) Q.push([G.box(0.8, 0.03, 0.02, 0.005), grey, x + 0.55, 0.22 + i * 0.2, z - 0.26]); block(x, z, 2.1, 0.95); };
    const sofa = (x, z) => { Q.push([G.box(2, 0.42, 0.85, 0.1), '#3f8f83', x, 0.26, z], [G.box(2, 0.65, 0.22, 0.09), '#3f8f83', x, 0.68, z + 0.35]); for (const a of [-1, 1]) Q.push([G.box(0.22, 0.6, 0.85, 0.08), '#33776d', x + a * 0.95, 0.38, z]); block(x, z, 2.2, 0.9); };
    const isi = { makan: meja, kopi: meja, belanja: rak, swalayan: rak, elektronik: kaca, kesehatan: kaca, busana: gantung, kecantikan: kursi, otomotif: ban }[cat] || sofa;
    for (let z = 3.4; z < D - 4; z += 2.6) for (const x of cat === 'makan' || cat === 'kopi' || cat === 'swalayan' || cat === 'belanja' || cat === 'busana' ? [-4.4, -1.8, 1.8, 4.4] : [-3.9, 3.9]) isi(x, z);
  }
  // like a doll's house: seen from above the door, walls between the camera and the shop are not drawn
  function room(s) {
    const items = s.products.slice(0, 36), W = 12.4, X = [-4.55, -2.1, 2.1, 4.55], n = Math.ceil(items.length / 4), D = Math.max(11, n * 3 + 5.6, s.belum ? 13 : 0), H = 3.4, tech = gadget(s);
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#cfe6ea'); sc.add(new THREE.HemisphereLight('#fff8ec', '#d8b48a', 2.0));
    const sun = new THREE.DirectionalLight('#ffe6bd', 1.9); sun.position.set(-5, 13, D / 2 - 7); sun.target.position.set(0, 0, D / 2); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); const q = Math.max(W, D) / 2 + 2; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 40 }); sun.shadow.normalBias = 0.04; sun.shadow.bias = -0.0006; sc.add(sun, sun.target);
    const solids = [], stands = [], Q = [], wood = '#b9713f', dark = '#8a5230', cream = '#fff3dc';
    const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; sc.add(m); return m; };
    const block = (x, z, w, dp) => solids.push([x - w / 2, x + w / 2, z - dp / 2, z + dp / 2]);
    const tile = canvasTex(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f3dcb8' : '#e9c99b'; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(140,90,50,.28)'; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } }); tile.repeat.set(W / 1.6, D / 1.6);
    add(new THREE.PlaneGeometry(W, D), lam({ map: tile }), 0, 0, D / 2).rotation.set(-Math.PI / 2, 0, 0);
    Q.push([G.box(W + 0.5, 0.5, D + 0.5, 0.1), dark, 0, -0.27, D / 2]);
    const wl = lam({ map: canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#fff0cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f8f83'; g.fillRect(0, h * 0.68, w, h * 0.32); g.fillStyle = '#fffaf0'; g.fillRect(0, h * 0.66, w, h * 0.03); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, h * 0.7, 2, h * 0.3); }) }), side = new THREE.PlaneGeometry(D, H);
    for (const [geo, x, z, a, len] of [[side, -W / 2, D / 2, Math.PI / 2, D], [side, W / 2, D / 2, -Math.PI / 2, D], [new THREE.PlaneGeometry(W, H), 0, D, Math.PI, W], [new THREE.PlaneGeometry(W, H), 0, 0, 0, W]]) { const uv = geo.attributes.uv; if (!geo.userData.t) { geo.userData.t = 1; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len * 2); } add(geo, wl, x, H / 2, z, a); }
    // way out: mat, arrow
    add(new THREE.PlaneGeometry(2.2, 1), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 232, (g, a, b) => { g.fillStyle = '#e2583e'; g.beginPath(); g.roundRect(0, 0, a, b, 30); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 10; g.beginPath(); g.roundRect(16, 16, a - 32, b - 32, 20); g.stroke(); g.fillStyle = '#fff'; g.font = `800 104px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KELUAR', a / 2, b / 2 + 8); }) }), 0, 0.012, 0.62).rotation.set(-Math.PI / 2, 0, Math.PI);
    // back wall: shelves full of goods, the sign, the counter and the keeper
    add(new THREE.PlaneGeometry(6, 1), new THREE.MeshBasicMaterial({ map: board(s.name, s.color, 6, 1, s.category || ''), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, 2.85, D - 0.17, Math.PI); Q.push([G.box(6.16, 1.14, 0.12, 0.05), dark, 0, 2.85, D - 0.04]); // sign plate sits clear in front of the dark frame (no z-fighting flicker)
    for (const [k, y] of [0.5, 1.05, 1.6].entries()) { Q.push([G.box(W - 0.6, 0.06, 0.42, 0.02), wood, 0, y, D - 0.26]); if (!s.belum) goods(Q, -W / 2 + 0.4, W / 2 - 0.4, y + 0.03, D - 0.3, k, tech, -1); }
    for (let x = -W / 2 + 0.3; x <= W / 2; x += (W - 0.6) / 4) Q.push([G.box(0.08, 2.1, 0.44, 0.02), dark, x, 1.05, D - 0.25]); block(0, D - 0.25, W, 0.6);
    const kz = D - 2.3; Q.push([G.box(4.4, 0.95, 0.75, 0.08), wood, 0, 0.5, kz], [G.box(4.6, 0.09, 0.95, 0.04), dark, 0, 1.02, kz], [G.box(0.5, 0.3, 0.34, 0.05), '#3d4658', 1.1, 1.22, kz], [G.box(0.4, 0.2, 0.02, 0.01), '#a9dbe2', 1.1, 1.25, kz + 0.18], [G.cyl(0.13, 0.11, 0.28, 16), '#f2b53c', -1.5, 1.2, kz], [G.box(0.5, 0.06, 0.36, 0.02), '#fff3dc', -0.6, 1.1, kz]);
    for (let i = 0; i < 9; i++) Q.push([G.box(0.4, 0.7, 0.03, 0.01), i % 2 ? '#fff3dc' : '#e2583e', -1.92 + i * 0.48, 0.5, kz - 0.39]); block(0, kz, 4.6, 0.95);
    add(new THREE.PlaneGeometry(1.3, 0.42), new THREE.MeshBasicMaterial({ map: board('Kasir', '#3f8f83', 1.3, 0.42) }), 0, 0.56, kz - 0.42, Math.PI);
    const clerk = d.makeChar({ shirt: s.color, apron: '#f2b53c', hat: 'cap', hatCol: s.color, skin: '#c98b5c', build: { h: 0.96, w: 1.02 } }); clerk.group.position.set(0, 0, D - 1.35); clerk.group.rotation.y = Math.PI; sc.add(clerk.group); d.showEmote(clerk, 0);
    for (const x of [-W / 2 + 0.55, W / 2 - 0.55]) { plant(Q, x, 0.7, 1.35); block(x, 0.7, 0.7, 0.7); }
    if (s.belum) perabot(s.cat, Q, block, D);
    items.forEach((p, i) => { // tables in rows, facing the door
      const x = X[i % 4], z = 3.4 + Math.floor(i / 4) * 3, c = HUE[(i * 3) % 8];
      Q.push([G.box(1.7, 0.08, 0.85, 0.035), wood, x, 0.8, z], [G.box(1.6, 0.26, 0.78, 0.04), cream, x, 0.63, z]); for (const a of [-1, 1]) for (const b of [-1, 1]) Q.push([G.cyl(0.04, 0.035, 0.6, 8), dark, x + a * 0.74, 0.3, z + b * 0.32]);
      for (let k = 0; k < 8; k++) Q.push([new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12, 1, false, -Math.PI / 2, Math.PI), k % 2 ? '#fff6e4' : c, x - 0.7 + k * 0.2, 0.52, z - 0.4, Math.PI / 2]);
      goods(Q, x - 0.8, x + 0.8, 0.84, z - 0.2, i, tech, -1); block(x, z, 1.7, 0.85);
      const m = add(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: tag(p) }), x, 1.62, z + 0.18, Math.PI); m.rotation.order = 'YXZ'; m.rotation.x = -0.3; Q.push([G.box(0.07, 1.0, 0.06, 0.02), dark, x, 1.2, z + 0.32, 0.3]);
      const ring = add(new THREE.RingGeometry(0.4, 0.56, 36), new THREE.MeshBasicMaterial({ color: '#f2b53c', transparent: true, opacity: 0.95 }), x, 0.02, z - 1.05); ring.rotation.set(-Math.PI / 2, 0, 0); ring.visible = false;
      stands.push({ p, x, z: z - 1.05, ring });
    });
    const fit = new THREE.Mesh(merge(Q), shopMat); fit.castShadow = fit.receiveShadow = true; sc.add(fit);
    const guests = []; for (let i = 0; i < Math.min(3, Math.floor(stands.length / 3)); i++) { const c = d.makeChar(d.randomPerson(Math.random)); sc.add(c.group); const st = stands[(i * 5 + 3) % stands.length]; guests.push({ c, x: st.x, z: st.z, h: 0, st, wait: 2 + i * 1.7, spd: 0, leg: [] }); }
    const ch = d.makeChar(d.WARGA); d.applyLook(ch, d.look()); sc.add(ch.group); ch.group.rotation.order = 'YXZ';
    const c = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    return { sc, c, solids, stands, ch, clerk, guests, aisle: [-W / 2 + 6.2, 0], W, D, H, x: 0, z: 1.5, h: 0, spd: 0, near: null, desk: false, left: false };
  }
  async function enter(s) {
    if (busy || T.inside) return; busy = true;
    try { await detail(s); } catch (e) { toast(d.NET?.errText(e) || 'Toko tidak bisa dibuka.', 3000); sup = s; busy = false; T.kabar?.('gagal', s); return; }
    if (P.onBike) { P.pos.set(s.x, bukit(s.x, s.z), s.z); } // park at the door
    R = room(s); T.inside = s; sup = s; busy = false; if (T.target === s) guide(null);
    d.releaseInput(); R.old = [cam.pitch, cam.dist]; cam.yaw = 0; cam.pitch = 0.6; cam.dist = 13.5; document.body.classList.add('inShop'); show('tokoHud');
    $('tkName').textContent = s.name; show('tkDemo', !!(s.demo || s.catatan)); $('tkDemo').textContent = s.catatan || 'CONTOH: barang & harga bukan data asli'; show('btnPromo', !!s.promos?.length); for (const id of ['btnList', 'btnCart', 'btnAsk']) show(id, !s.belum); show('tkDaftar', !!s.belum); show('btnKopi', d.kopi().bisa(s)); $('btnList').textContent = /kopi|coffee|makan/i.test(s.category || '') ? 'Daftar menu' : 'Daftar barang'; if (s.belum) { $('tkDemo').textContent = 'Toko ini belum masuk game, jadi barang dan harganya belum ada'; } refresh(); sfx('whoosh', 0.5);
    if (!s.lokal && !s.belum) d.NET?.shopHit(s.id, 'masuk');
    promo(s, 'datang', 1); T.kabar?.('masuk', s);
  }
  function leave() {
    const s = T.inside; if (!s) return; [cam.pitch, cam.dist] = R.old;
    for (const id of UI) show(id, false);
    R.sc.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) if (m.map && !m.isSpriteMaterial) { m.map.dispose(); m.dispose(); } } });
    T.kabar?.('keluar', s);
    T.inside = null; R = null; document.body.classList.remove('inShop'); show('tokoHud', false); show('tkNear', false); d.releaseInput();
    if (s.lantai && d.mall().kembali()) return; // a mall tenant: back to the corridor
    P.heading = s.h ?? P.heading; cam.yaw = P.heading + 2.5; sup = s; // the shop front stays in view
  }
  T.leave = leave;
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  T.render = (dt) => {
    const r = R, held = UI.some(open);
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y;
    ix = clamp(ix, -1, 1); iy = clamp(iy, -1, 1); if (held) ix = iy = 0;
    const mag = Math.min(1, Math.hypot(ix, iy)), v = mag > 0.08 ? (keys.ShiftLeft || keys.ShiftRight || d.running() ? 5.4 : 3.2) * Math.max(mag, 0.5) : 0;
    if (v) {
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), want = Math.atan2(sy * iy - cy * ix, cy * iy + sy * ix); let dh = (want - r.h) % (Math.PI * 2); if (dh > Math.PI) dh -= Math.PI * 2; if (dh < -Math.PI) dh += Math.PI * 2;
      r.h += dh * Math.min(1, 12 * dt); r.x += Math.sin(want) * v * dt; r.z += Math.cos(want) * v * dt;
    }
    r.spd = lerp(r.spd, v, Math.min(1, 10 * dt));
    r.x = clamp(r.x, -r.W / 2 + 0.4, r.W / 2 - 0.4); r.z = clamp(r.z, 0.4, r.D - 0.4);
    for (const [x0, x1, z0, z1] of r.solids) { const q = 0.35; if (r.x > x0 - q && r.x < x1 + q && r.z > z0 - q && r.z < z1 + q) { const a = r.x - x0 + q, b = x1 + q - r.x, c = r.z - z0 + q, e = z1 + q - r.z, m = Math.min(a, b, c, e); if (m === a) r.x -= a; else if (m === b) r.x += b; else if (m === c) r.z -= c; else r.z += e; } }
    r.ch.group.position.set(r.x, 0, r.z); r.ch.group.rotation.y = r.h; d.animChar(r.ch, r.spd, dt); d.animChar(r.clerk, 0, dt);
    // visitors: look at a table, then go to another one along the middle aisle
    for (const g of r.guests) {
      let v = 0; if (g.wait > 0) { g.wait -= dt; let a = (0 - g.h) % (Math.PI * 2); g.h += a * Math.min(1, 6 * dt); if (g.wait <= 0) { const free = r.stands.filter((s) => s !== g.st && !r.guests.some((q) => q !== g && q.st === s)); const s = free[Math.floor(Math.random() * free.length)]; if (s) { g.leg = Math.abs(s.z - g.z) > 0.5 ? [[0, g.z], [0, s.z], [s.x, s.z]] : [[s.x, s.z]]; g.st = s; } else g.wait = 2; } }
      else if (g.leg.length) { const [tx, tz] = g.leg[0], dx = tx - g.x, dz = tz - g.z, D = Math.hypot(dx, dz); if (D < 0.08) g.leg.shift(); else if (Math.hypot(r.x - g.x - dx / D * 0.7, r.z - g.z - dz / D * 0.7) > 0.6) { v = 1.5; g.x += dx / D * Math.min(D, v * dt); g.z += dz / D * Math.min(D, v * dt); let a = (Math.atan2(dx, dz) - g.h) % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; g.h += a * Math.min(1, 9 * dt); } if (!g.leg.length) { g.wait = 4 + Math.random() * 6; if (Math.random() < 0.35) d.showEmote(g.c, 2); } }
      g.spd = lerp(g.spd, v, Math.min(1, 8 * dt)); g.c.group.position.set(g.x, 0, g.z); g.c.group.rotation.y = g.h; d.animChar(g.c, g.spd, dt); if (!v) { g.c.parts.head.rotation.x = 0.18; g.c.parts.armR.rotation.x = -0.5 - Math.max(0, Math.sin(g.wait * 1.3)) * 0.7; g.c.parts.elbowR.rotation.x = -0.6; } d.emotePose(g.c, dt);
    }
    { const a = Math.atan2(r.x - r.clerk.group.position.x, r.z - r.clerk.group.position.z); r.clerk.group.rotation.y = Math.PI + clamp(((a - Math.PI) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI, -0.7, 0.7); }
    let near = null, bd = 1.35; for (const s of r.stands) { const D = Math.hypot(s.x - r.x, s.z - r.z); if (D < bd) { bd = D; near = s; } }
    const desk = !near && Math.hypot(r.x, r.z - (r.D - 3.3)) < 1.7;
    if (near !== r.near || desk !== r.desk) { if (r.near) r.near.ring.visible = false; r.near = near; r.desk = desk; if (near) near.ring.visible = true; }
    show('tkNear', !held && !!(near || desk)); if (near || desk) $('tkNear').firstChild.textContent = near ? `Lihat ${near.p.name} ` : T.inside.belum ? 'Tanya kasir ' : 'Ke kasir ';
    // camera above the door side; it may turn a little, and stays outside the walls
    cam.yaw = clamp(cam.yaw, -0.7, 0.7); cam.pitch = clamp(cam.pitch, 0.45, 1.2); cam.dist = clamp(cam.dist, 7, 20);
    const tall = d.camera.aspect < 1, ds = cam.dist * (tall ? 1.25 : 1), cp = Math.cos(cam.pitch), tx = clamp(r.x, -r.W / 2 + 3, r.W / 2 - 3) * (tall ? 1 : 0.75), tz = r.z + (tall ? 1.4 : 2.2); r.tx = lerp(r.tx ?? tx, tx, Math.min(1, 7 * dt)); r.tz = lerp(r.tz ?? tz, tz, Math.min(1, 7 * dt));
    r.c.position.set(r.tx - Math.sin(cam.yaw) * ds * cp, 0.9 + Math.sin(cam.pitch) * ds, r.tz - Math.cos(cam.yaw) * ds * cp); r.c.lookAt(r.tx, 0.9, r.tz); r.c.fov = tall ? 48 : 36; d.emotePose(r.clerk, dt);
    r.c.aspect = d.camera.aspect; r.c.updateProjectionMatrix(); renderer.render(r.sc, r.c);
    if (r.z > 2.2) r.left = true; if (r.left && r.z < 0.75 && Math.abs(r.x) < 1.2) leave(); // walk out through the door
  };
  const act = () => { if (!R || UI.some(open)) return; if (R.near) openItem(R.near.p); else if (R.desk) { if (T.inside.belum) { d.showEmote(R.clerk, 0); toast(`${T.inside.name} belum masuk game. Pemiliknya bisa tekan "Daftarkan toko ini".`, 4000); } else openCart(); } };
  T.key = (e) => { // true = handled here
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) { if (e.code === 'Escape') closeTop(); for (const k in keys) keys[k] = false; return true; }
    if (e.code === 'Escape' && UI.some(open)) { closeTop(); return true; }
    if (!T.inside) return UI.some(open);
    if (e.code === 'KeyE' || e.code === 'Enter') { if (e.target?.tagName !== 'BUTTON') act(); }
    return true;
  };
  const closeTop = () => { for (const id of UI) if (open(id)) { show(id, false); break; } };
  for (const b of document.querySelectorAll('[data-tkclose]')) b.onclick = () => show(b.dataset.tkclose, false);
  $('tkNear').onclick = act; $('tkExit').onclick = leave; $('btnList').onclick = () => openList(); $('btnCart').onclick = () => openCart(); $('btnPromo').onclick = () => openPromo(); $('btnAsk').onclick = () => openAsk();

  /* ---------- products + cart ---------- */
  function refresh() { const s = T.inside; if (!s) return; const n = count(s); $('btnCart').textContent = n ? `Keranjang (${n})` : 'Keranjang'; }
  function setQty(s, p, q) { q = clamp(Math.round(q) || 0, 0, 99); if (q) cart(s)[p.id] = q; else delete cart(s)[p.id]; persist(); refresh(); promo(s, 'belanja', total(s)); }
  let item = null, qty = 1; const seen = new Map();
  function openItem(p) {
    const s = T.inside; item = p; qty = 1; if (!seen.has(s.id)) seen.set(s.id, new Set()); seen.get(s.id).add(p.id);
    $('tiPic').innerHTML = img(p); $('tiName').textContent = p.name; $('tiPrice').textContent = rp(p.price) + (p.price != null && p.unit ? ` / ${p.unit}` : ''); $('tiDesc').textContent = p.description || '';
    $('tiQty').textContent = qty; $('tiAdd').disabled = p.ready === false; $('tiAdd').textContent = p.ready === false ? 'Stok habis' : 'Masuk keranjang'; show('tiQtyRow', p.ready !== false);
    show('tkItem'); promo(s, 'lihat', seen.get(s.id).size); T.kabar?.('lihat', s, p);
  }
  $('tiMin').onclick = () => { $('tiQty').textContent = qty = Math.max(1, qty - 1); }; $('tiPlus').onclick = () => { $('tiQty').textContent = qty = Math.min(99, qty + 1); };
  $('tiAdd').onclick = () => { const s = T.inside; setQty(s, item, (cart(s)[item.id] || 0) + qty); show('tkItem', false); sfx('buy', 0.7); toast(`${qty} × ${item.name} masuk keranjang.`); if (open('tkList')) openList(); };
  $('tiAsk').onclick = () => { show('tkItem', false); openAsk(item); };
  function openList() {
    const s = T.inside, q = $('tlQ').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const ls = s.products.filter((p) => { const t = [p.name, p.category, p.keywords].join(' ').toLowerCase(); return q.every((w) => t.includes(w)); });
    $('tlRows').innerHTML = ls.map((p) => `<button class="tkCard" data-id="${esc(p.id)}">${img(p)}<b>${esc(p.name)}</b><span class="${p.ready === false ? 'out' : 'pr'}">${p.ready === false ? 'Stok habis' : rp(p.price)}</span>${cart(s)[p.id] ? `<i>${cart(s)[p.id]} di keranjang</i>` : ''}</button>`).join('') || '<p class="muted">Tidak ada barang yang cocok. Coba tanya admin.</p>';
    for (const b of $('tlRows').querySelectorAll('button')) b.onclick = () => openItem(s.products.find((p) => String(p.id) === b.dataset.id));
    show('tkList');
  }
  $('tlQ').oninput = openList;
  function openCart() {
    const s = T.inside, ls = lines(s);
    $('tcRows').innerHTML = ls.map((l) => `<div class="tcRow" data-id="${esc(l.p.id)}"><div><b>${esc(l.p.name)}</b><br><span class="muted">${rp(l.p.price)}</span></div><div class="qty"><button data-q="-1" aria-label="Kurangi">−</button><span>${l.q}</span><button data-q="1" aria-label="Tambah">+</button></div></div>`).join('') || '<p class="muted">Keranjang masih kosong. Dekati barang di rak, atau buka Daftar Barang.</p>';
    for (const b of $('tcRows').querySelectorAll('button')) b.onclick = () => { const p = s.products.find((x) => String(x.id) === b.closest('.tcRow').dataset.id); setQty(s, p, (cart(s)[p.id] || 0) + +b.dataset.q); openCart(); };
    const un = ls.some((l) => l.p.price == null); $('tcTotal').textContent = ls.length ? `Total: Rp${fmt(total(s))}${un ? ' + barang yang harganya ditanyakan' : ''}` : '';
    const codes = won(s); $('tcCodes').textContent = codes.length ? 'Kode promo ikut dikirim: ' + codes.map((c) => c.code).join(', ') : '';
    if (!$('tcNama').value) $('tcNama').value = save.buyer || d.playerName(); show('tcForm', !!ls.length); link('tcGo', s, orderText(s)); show('tcNoWa', !s.wa && !!ls.length); infoKoin(s); show('tkCart');
  }
  // plain wa.me links: they open the WhatsApp app on phones and WhatsApp Web on a computer
  function link(id, s, text) { $(id).href = `https://wa.me/${s.wa || ''}?text=${encodeURIComponent(text)}`; }
  /* koin belanja: hanya toko yang diurus pemilik berakun. Kodenya dibuat server saat tombol ditekan (supabase/mall.sql) */
  const KENAPA = { akun_baru: 'Akunmu belum berumur 3 hari, jadi pesanan ini belum dapat koin.', misi_kurang: 'Selesaikan 5 misi dulu supaya belanja dapat koin.', kecil: 'Koin mulai dari belanja Rp1.000.', mingguan: 'Koin dari toko ini sudah 2 kali minggu ini.', toko_penuh: 'Jatah koin toko ini bulan ini sudah habis.', beku: 'Toko ini sedang tidak memberi koin.' };
  const berkode = (s) => !!s.koin && !!s.wa && !!d.NET?.punyaSesi?.();
  function infoKoin(s) {
    const n = Math.min(100, Math.floor(total(s) / 1000)), ada = !!s.koin && n > 0; show('tcKode', false); show('tcKoin', ada);
    if (ada) $('tcKoin').textContent = berkode(s) ? `Sampai ${n} koin game untukmu, masuk 24 jam setelah toko menandai pesanan ini sudah dibayar.` : `Masuk akun dulu kalau mau dapat sampai ${n} koin game dari pesanan ini.`;
  }
  // tab WhatsApp dibuka saat itu juga (kalau tidak, browser memblokirnya), lalu diarahkan setelah kodenya jadi. Tanpa kode pun pesanan tetap terkirim
  async function pesan(s) {
    const w = window.open('about:blank', '_blank'), teks = orderText(s); let kode = '';
    if (w) try { w.document.title = 'WhatsApp'; w.document.body.textContent = 'Membuka WhatsApp...'; } catch {}
    try {
      const r = await Promise.race([d.NET.pesan(s.id, lines(s).map((l) => ({ id: +l.p.id, n: l.q }))), new Promise((_, no) => setTimeout(() => no(new Error('lama')), 5000))]);
      kode = r.nomor; $('tcKode').textContent = `Kode pesanan ${kode}. ${r.koin ? `Tunggu toko menandainya sudah dibayar, lalu ${r.koin} koin game masuk 24 jam kemudian.` : KENAPA[r.kenapa] || ''}`;
    } catch (e) { $('tcKode').textContent = e.kode ? d.NET.errText(e) + ' Pesanan ini tetap terkirim lewat WhatsApp, tapi tanpa koin.' : 'Kode pesanan gagal dibuat, jadi pesanan ini tanpa koin. Pesannya tetap terkirim lewat WhatsApp.'; }
    const url = `https://wa.me/${s.wa}?text=${encodeURIComponent(kode ? `${teks}\n\nKode Dolan Kediri: ${kode}` : teks)}`;
    if (w && !w.closed) { try { w.opener = null; } catch {} w.location.replace(url); } else { $('tcGo').href = url; $('tcGo').dataset.siap = '1'; $('tcKode').textContent += ' Tekan tombol WhatsApp sekali lagi untuk membukanya.'; }
    if (T.inside === s) show('tcKode');
  }
  function orderText(s) {
    const ls = lines(s), nm = $('tcNama').value.trim(), nt = $('tcNote').value.trim(), codes = won(s);
    return [`Halo ${s.name}, saya mau pesan:`, '', ...ls.map((l, i) => `${i + 1}. ${l.p.name} × ${l.q}${l.p.price == null ? ' (harga?)' : ` = Rp${fmt(l.p.price * l.q)}`}`), '', `Total: Rp${fmt(total(s))}${ls.some((l) => l.p.price == null) ? ' (belum termasuk barang tanpa harga)' : ''}`,
      `Ambil/kirim: ${$('tcKirim').value}`, ...(nm ? [`Nama: ${nm}`] : []), ...(nt ? [`Catatan: ${nt}`] : []), ...(codes.length ? [`Kode promo: ${codes.map((c) => c.code).join(', ')}`] : []), '', 'Apakah barangnya tersedia?'].join('\n');
  }
  for (const id of ['tcNama', 'tcNote', 'tcKirim']) $(id).addEventListener('input', () => { save.buyer = $('tcNama').value.trim(); persist(); delete $('tcGo').dataset.siap; link('tcGo', T.inside, orderText(T.inside)); });
  let memesan = false;
  $('tcGo').addEventListener('click', (e) => { const s = T.inside;
    if (memesan) { e.preventDefault(); return; }
    if (berkode(s) && !$('tcGo').dataset.siap) { e.preventDefault(); memesan = true; pesan(s).finally(() => { memesan = false; }); } delete $('tcGo').dataset.siap;
    if (!s.lokal && !s.belum) d.NET?.shopHit(s.id, 'wa_pesan'); setTimeout(() => { show('tcSent'); }, 400); });
  $('tcClear').onclick = () => { const s = T.inside; save.cart[s.id] = {}; persist(); refresh(); show('tcSent', false); openCart(); };
  let askItem = null;
  function openAsk(p = null) { const s = T.inside; askItem = p; $('taAbout').textContent = p ? `Tentang: ${p.name}` : `Ke admin ${s.name}`; $('taText').value = p ? 'Apakah barang ini masih ada?' : ''; askLink(); show('tkAsk'); setTimeout(() => $('taText').focus(), 50); }
  function askLink() { const s = T.inside, q = $('taText').value.trim(); link('taGo', s, `Halo ${s.name}, saya mau tanya${askItem ? ` soal ${askItem.name}` : ''}.${q ? '\n' + q : ''}`); }
  $('taText').oninput = askLink;
  $('taGo').addEventListener('click', () => { const s = T.inside; if (!s.lokal && !s.belum) d.NET?.shopHit(s.id, 'wa_tanya'); show('tkAsk', false); });

  /* ---------- promos and missions, set up by each shop ---------- */
  const pkey = (s, q) => `${s.id}:${q.id}`, prog = new Map();
  const won = (s) => (s.promos || []).filter((q) => q.code && save.promo[pkey(s, q)] && (q.task !== 'belanja' || total(s) >= q.target));
  function promo(s, task, val) {
    for (const q of s.promos || []) {
      if (q.task !== task) continue; prog.set(pkey(s, q), val);
      if (val >= q.target && !save.promo[pkey(s, q)]) { save.promo[pkey(s, q)] = 1; persist(); sfx('buy', 0.8); toast(`Misi toko selesai: ${q.title}!${q.reward ? ` Hadiah: ${q.reward}.` : ''}`, 4200); }
    }
  }
  function openPromo() {
    const s = T.inside, unit = { lihat: (v) => `${v} barang`, belanja: (v) => `Rp${fmt(v)}`, datang: () => '' };
    $('tpRows').innerHTML = s.promos.map((q) => {
      const ok = save.promo[pkey(s, q)] && (q.task !== 'belanja' || total(s) >= q.target), v = Math.min(q.target, prog.get(pkey(s, q)) || (q.task === 'belanja' ? total(s) : 0));
      return `<div class="tpRow${ok ? ' ok' : ''}"><b>${esc(q.title)}</b>${q.body ? `<p>${esc(q.body)}</p>` : ''}${q.reward ? `<p>Hadiah: <b>${esc(q.reward)}</b></p>` : ''}${q.task === 'info' ? (q.code ? `<p>Kode: <b>${esc(q.code)}</b></p>` : '') : ok ? `<p class="done">Selesai.${q.code ? ` Kode <b>${esc(q.code)}</b> ikut terkirim saat kamu pesan.` : ''}</p>` : `<div class="bar"><i style="width:${v / q.target * 100}%"></i></div><p class="muted">${unit[q.task](v)} dari ${unit[q.task](q.target)}</p>`}</div>`;
    }).join(''); show('tkPromo');
  }

  /* ---------- search across all shops ---------- */
  let sT = 0, sN = 0;
  async function find(q) {
    const lokal = () => {
      const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return [];
      return T.shops.filter((s) => s.lokal).flatMap((s) => (s.products || []).filter((p) => { const t = [p.name, p.category, p.keywords, s.name].join(' ').toLowerCase(); return w.every((x) => t.includes(x)); }).map((p) => ({ ...p, shop_id: s.id, shop: s.name, address: s.address })));
    };
    return T.demo ? lokal() : [...await d.NET.shopSearch(q), ...lokal()];
  }
  const km = (D) => (D < 1000 ? Math.round(D) + ' m' : (D / 1000).toFixed(1) + ' km');
  const quick = [['kopi', '☕ Kopi'], ['makan', '🍜 Makan'], ['bakso', 'Bakso'], ['swalayan', '🛒 Swalayan'], ['konter', '📱 HP'], ['apotek', 'Apotek'], ['bengkel', '🔧 Bengkel'], ['hotel', '🛏️ Hotel']];
  let found = [];
  async function runSearch() {
    const q = $('cariQ').value.trim(), my = ++sN, box = $('cariRows');
    if (q.length < 2) {
      found = []; box.innerHTML = `<div class="chips">${quick.map(([w, l]) => `<button data-w="${w}">${l}</button>`).join('')}</div>` + (T.shops.length ? '<h3>Toko yang bisa dimasuki</h3>' + T.shops.map((s) => row(s, `<b>${esc(s.name)}</b><br><span class="muted">${esc([s.category, s.address].filter(Boolean).join(' · '))}</span>`)).join('') : '') + (d.mall().tenant.length ? '<h3>Toko di Mall Alun-Alun</h3>' + d.mall().tenant.map((s) => row(s, `<b>${esc(s.name)}</b><br><span class="muted">${esc([s.category, `Mall lantai ${s.lantai}`].filter(Boolean).join(' · '))}</span>`)).join('') : '');
      bind(); return;
    }
    found = d.tempat.search(q); let r = [], err = '';
    try { r = await find(q); } catch (e) { err = d.NET?.errText(e) || 'Gagal mencari barang.'; }
    if (my !== sN) return;
    const goods = r.map((p) => { const s = p.lantai ? d.mall().toko(p.shop_id) : T.shops.find((x) => String(x.id) === String(p.shop_id)); return s ? row(s, `<b>${esc(p.name)}</b> · <span class="${p.ready === false ? 'out' : 'pr'}">${p.ready === false ? 'Stok habis' : rp(p.price)}</span><br><span class="muted">${esc(p.shop)} · ${esc(p.address || '')}</span>`, img(p), p.id) : ''; }).join('');
    const places = found.map(([D, p], i) => `<div class="cRow" data-t="${i}"><span class="ic">${d.CAT[p.cat][3]}</span><div><b>${esc(p.name)}</b><br><span class="muted">${esc([d.CAT[p.cat][0], p.street, km(D)].filter(Boolean).join(' · '))}</span><br><a class="gm" href="${esc(d.tempat.gmaps(p))}" target="_blank" rel="noopener">Cek di Google Maps</a></div><div class="cBtns"><button data-a="to">Ke sana</button><button data-a="go" class="ghost">Tunjuk jalan</button></div></div>`).join('');
    box.innerHTML = (err ? `<p class="muted">${esc(err)}</p>` : '') + (goods ? '<h3>Barang di toko</h3>' + goods : '') + (places ? '<h3>Tempat di Kediri, dari yang terdekat</h3>' + places : '') || `<p class="muted">Tidak ketemu "${esc(q)}". Coba kata lain, misalnya jenis barang atau nama jalannya.</p>`;
    bind();
  }
  const row = (s, html, pic = '<span class="ic">🏪</span>', pid = '') => `<div class="cRow" data-s="${esc(s.id)}" data-p="${esc(pid)}">${pic}<div>${html}</div><div class="cBtns"><button data-a="in">Masuk toko</button><button data-a="go" class="ghost">Tunjuk jalan</button></div></div>`;
  function bind() {
    for (const b of $('cariRows').querySelectorAll('button')) b.onclick = async () => {
      if (b.dataset.w) { $('cariQ').value = b.dataset.w; runSearch(); return; }
      const el = b.closest('.cRow');
      if (el.dataset.t) {
        const p = found[+el.dataset.t][1];
        if (b.dataset.a === 'to') {
          b.disabled = true; b.textContent = 'Sebentar…'; const [nx, nz] = p.sign ? p.sign.slice(2) : [0, 0];
          await d.teleport(p.x + nx * 1.5, p.z + nz * 1.5, p.sign ? Math.atan2(-nx, -nz) : 0); if (T.target === p) guide(null);
        } else { guide(p); toast('Ikuti panahnya.', 3000); }
        show('cari', false); return;
      }
      const mt = d.mall().toko(el.dataset.s);
      if (mt) { show('cari', false); if (b.dataset.a === 'go') { guide(d.mall().tujuan); toast(`${mt.name} ada di Mall Alun-Alun lantai ${mt.lantai}. Ikuti panahnya.`, 3500); return; } await d.mall().antar(mt); const p = T.inside === mt && mt.products?.find((x) => String(x.id) === el.dataset.p); if (p) openItem(p); return; }
      const s = T.shops.find((x) => String(x.id) === el.dataset.s);
      if (b.dataset.a === 'go') { show('cari', false); guide(s); toast('Ikuti panahnya. Titik kuning di peta adalah tokonya.', 3500); return; }
      b.disabled = true; b.textContent = 'Sebentar…';
      sup = s; await d.teleport(s.x, s.z); if (!s.front && !s.noFront) { s.noFront = !storefront(s); } P.pos.x = s.x; P.pos.z = s.z;
      show('cari', false); await enter(s); const p = T.inside && s.products.find((x) => String(x.id) === el.dataset.p); if (p) openItem(p);
    };
  }
  $('btnCari').onclick = () => { if (T.busy()) return; d.releaseInput(); show('cari'); runSearch(); if (!d.isTouch) setTimeout(() => $('cariQ').focus(), 50); };
  $('cariQ').oninput = () => { clearTimeout(sT); sT = setTimeout(runSearch, T.demo ? 0 : 250); };
  /* ---------- businesses that have not joined: a plain room by category, no goods or prices ---------- */
  const USAHA = new Set(['makan', 'kopi', 'belanja', 'swalayan', 'elektronik', 'busana', 'kesehatan', 'kecantikan', 'otomotif', 'inap', 'jasa']);
  const BUKAN = /hospital|rumah sakit|puskesmas|police|polisi|polsek|polres|government|corporate|business office|political|social|community|religious|storage|courthouse|association|kantor|\boffice\b|dinas|mountain|military|town hall|geographic|signal box|terminal|stasiun/i;
  const HIBUR = /gym|theat|cinema|bioskop|swimming|arcade|badminton|futsal|billiard|karaoke/i;
  T.bisa = (p) => !!p && !p.mine && (USAHA.has(p.cat) || (p.cat === 'wisata' && HIBUR.test(`${p.detail} ${p.name}`))) && !BUKAN.test(`${p.detail} ${p.name}`);
  T.masuk = (p) => { if (T.bisa(p) && !T.busy()) return enter({ id: 'belum', belum: p, name: p.name, category: 'Belum terdaftar di game', color: '#6b5a48', x: P.pos.x, z: P.pos.z, h: P.heading, cat: p.cat, demo: true, products: [], promos: [] }); };
  $('tkDaftar').onclick = () => { const p = T.inside?.belum; if (!p) return; leave(); d.daftar(p); };
  $('btnKopi').onclick = () => { if (!UI.some(open)) d.kopi().buka(T.inside); };
  T.enter = enter; T.guide = guide; T.room = () => R; T.orderText = orderText;
  return T;
}
