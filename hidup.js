/* =========================================================
   What makes the streets feel lived-in, everywhere in the city, placed by rule around the player:
   - things: door steps, awnings, pots, AC units, water tanks, poles with cables, carts, laundry, plants, grass
   - movement: wind in the leaves, pigeons that take off, cats, chickens, falling leaves, dust, steam, day and night
   Every kind of thing is ONE instanced mesh that is refilled when the player has walked a bit, so the cost stays flat.
   ========================================================= */
export function createHidup(d) {
  const { THREE, scene, P, freeAt, lam, canvasTex, merge, G, propMat, crownGeo, MAP, KOTA, BLD, LOT, wallMat, hemi, dir, sky, fog, WIND, vehicles } = d;
  const H = { night: 0 }, R = 62, PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b, s = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); };
  const dark = '#8a5230', wood = '#b9713f', cream = '#fff3dc', red = '#e2583e', teal = '#3f8f83', gold = '#f2b53c';
  const windy = (k, base, o = {}) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o }); m.userData.wind = [k, base]; return m; };

  /* ---------- shapes ---------- */
  const blade = (h, w) => { const g = new THREE.ConeGeometry(w, h, 3, 1); g.translate(0, h / 2, 0); return g; };
  // a long leaf: strip that rises and then hangs over
  const frond = (len, w, up, droop, n = 6) => {
    const pos = [], idx = []; for (let i = 0; i <= n; i++) { const t = i / n, x = len * t * (1 - 0.18 * t * droop), y = up * Math.sin(t * 1.9) - droop * t * t, ww = w * Math.sin(PI * (0.12 + 0.88 * t)) * 0.5 + 0.01; pos.push(x, y - ww * 0.35, -ww, x, y, 0, x, y - ww * 0.35, ww); }
    for (let i = 0; i < n; i++) { const a = i * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 2, 6), ring = (r, t) => new THREE.TorusGeometry(r, t, 6, 14);
  const shape = {
    rumput: () => merge([[blade(0.3, 0.035), '#8fbb4c', 0, 0, 0, 0.1, 0, 0.12], [blade(0.24, 0.035), '#a5cd5e', 0.07, 0, 0.03, 0, 1, -0.38], [blade(0.22, 0.03), '#7fae42', -0.06, 0, 0.05, 0.35, 0, 0.3], [blade(0.26, 0.03), '#9bc656', 0.01, 0, -0.07, -0.35, 0, 0], [blade(0.18, 0.03), '#b4d86c', 0.1, 0, -0.06, -0.3, 0, -0.5]]),
    bunga: () => { const p = [[G.ball(0.13, 8), '#6fa63e', 0, 0.09, 0, 0, 0, 0, 1.3, 0.8, 1.3]]; for (const [x, y, z] of [[0, 0.27, 0], [0.12, 0.22, 0.07], [-0.11, 0.23, 0.05], [0.03, 0.21, -0.12], [-0.05, 0.2, 0.13]]) p.push([G.cyl(0.055, 0.04, 0.025, 8), '#ffffff', x, y, z], [G.ball(0.026, 6), '#f7c95c', x, y + 0.018, z]); return merge(p); },
    semak: () => merge([[G.ball(0.42, 12), '#6da544', 0, 0.3, 0, 0, 0, 0, 1, 0.85, 1], [G.ball(0.32, 10), '#84ba52', 0.33, 0.25, 0.1], [G.ball(0.3, 10), '#78b04b', -0.32, 0.23, 0.05], [G.ball(0.26, 10), '#9acb62', 0.05, 0.52, 0.06], [G.ball(0.24, 10), '#8dc258', -0.12, 0.28, 0.3]]),
    batu: () => merge([[new THREE.DodecahedronGeometry(0.2, 1), '#c9c0b0', 0, 0.08, 0, 0.3, 0.2, 0, 1.2, 0.7, 1], [new THREE.DodecahedronGeometry(0.12, 1), '#d9d1c2', 0.24, 0.05, 0.08, 0, 0.5, 0, 1, 0.7, 1]]),
    pot: () => { const p = [[G.cyl(0.21, 0.15, 0.32, 14), '#d8714a', 0, 0.16, 0], [G.cyl(0.235, 0.235, 0.06, 14), '#e58a62', 0, 0.32, 0], [G.cyl(0.19, 0.19, 0.02, 12), '#6b4a32', 0, 0.35, 0]]; for (let i = 0; i < 9; i++) p.push([frond(0.55, 0.16, 0.45, 0.25, 4), ['#5da23c', '#7cbc48', '#8acb55'][i % 3], 0, 0.34, 0, 0, i * 2.4, 0.25 + (i % 3) * 0.28]); return merge(p); },
    pot2: () => { const p = [[G.box(0.6, 0.34, 0.3, 0.06), cream, 0, 0.17, 0], [G.flat(0.64, 0.06, 0.34), wood, 0, 0.34, 0]]; for (let i = 0; i < 9; i++) p.push([G.ball(0.1, 8), ['#6da544', '#84ba52', '#e98a9c', '#6da544', '#f2b53c'][i % 5], -0.24 + (i % 5) * 0.12, 0.42 + (i % 2) * 0.07, (i % 3 - 1) * 0.07]); return merge(p); },
    tangga: () => merge([[G.box(1.95, 0.12, 0.8, 0.03), '#d9c3a0', 0, 0.06, 0.4], [G.flat(1.0, 0.03, 0.5), '#c9584a', 0, 0.135, 0.42], [G.flat(0.9, 0.035, 0.06), '#f2c14e', 0, 0.137, 0.62], [G.flat(0.06, 0.3, 0.05), '#5a4030', 1.12, 2.15, 0.05], [G.ball(0.1, 10), '#fff2c4', 1.12, 2.08, 0.14], [G.flat(0.12, 0.05, 0.3), '#4a6a8a', -0.3, 0.15, 0.62, 0, 0.3], [G.flat(0.12, 0.05, 0.3), '#4a6a8a', -0.14, 0.15, 0.62, 0, 0.1]]),
    kanopi: () => { const p = [], n = 9, w = 2.5 / n; for (let i = 0; i < n; i++) { const c = i % 2 ? '#fffaf0' : '#d0d0d0', x = -1.25 + w * (i + 0.5); p.push([G.flat(w, 0.05, 1.06), i % 2 ? '#fffaf0' : '#ffffff', x, 2.98, 0.5, 0.3], [new THREE.CylinderGeometry(w / 2, w / 2, 0.04, 10, 1, false, -PI / 2, PI), c === '#d0d0d0' ? '#ffffff' : c, x, 2.82, 1.0, PI / 2]); } return p; },
    ac: () => merge([[G.box(0.85, 0.58, 0.34, 0.05), '#f4f1ea', 0, 0, 0.24], [ring(0.2, 0.02), '#a9a59b', -0.14, 0, 0.415], [G.cyl(0.19, 0.19, 0.01, 18), '#5a5f66', -0.14, 0, 0.415, PI / 2], [G.flat(0.36, 0.02, 0.015), '#c9c5bb', -0.14, 0, 0.425], [G.flat(0.02, 0.36, 0.015), '#c9c5bb', -0.14, 0, 0.425], [G.flat(0.05, 0.05, 0.4), '#6a6f76', -0.3, -0.32, 0.2], [G.flat(0.05, 0.05, 0.4), '#6a6f76', 0.3, -0.32, 0.2], [caps(0.02, 0.9), '#e4dfd2', 0.5, 0.35, 0.06]]),
    toren: () => { const p = [[G.cyl(0.62, 0.62, 1.15, 20), '#ffffff', 0, 1.75, 0], [G.ball(0.62, 18), '#ffffff', 0, 2.3, 0, 0, 0, 0, 1, 0.4, 1], [G.cyl(0.17, 0.17, 0.14, 12), '#e9e4d8', 0, 2.57, 0], [G.flat(1.5, 0.08, 1.5), '#8f949c', 0, 1.14, 0], [caps(0.03, 1.7), '#c9ced4', 0.68, 0.9, 0.2]]; for (const y of [1.45, 1.75, 2.05]) p.push([new THREE.TorusGeometry(0.625, 0.025, 6, 24), '#e6e6e6', 0, y, 0, PI / 2]); for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) p.push([G.flat(0.08, 1.14, 0.08), '#7a8088', x, 0.57, z]); return merge(p); },
    parabola: () => merge([[G.cyl(0.04, 0.05, 1.3, 8), '#8f949c', 0, 0.5, 0], [new THREE.SphereGeometry(0.62, 18, 8, 0, PI * 2, 0, 0.95), '#e8e6df', 0, 0.78, 0.36, -2.2, 0, 0], [caps(0.015, 0.6), '#6a6f76', 0, 1.32, 0.12, 0.9], [G.ball(0.06, 8), red, 0, 1.52, 0.36]]),
    antena: () => { const p = [[G.cyl(0.025, 0.03, 2.4, 8), '#8f949c', 0, 1.2, 0], [caps(0.015, 1.1), '#a9aeb6', 0, 2.3, 0, 0, 0, PI / 2]]; for (let i = 0; i < 7; i++) p.push([caps(0.01, 0.62 - i * 0.05), '#b9bec6', -0.5 + i * 0.17, 2.3, 0, PI / 2]); return merge(p); },
    tiang: () => merge([[G.cyl(0.09, 0.14, 7.4, 12), '#b9b2a6', 0, 3.7, 0], [G.cyl(0.17, 0.2, 0.5, 12), '#e9e2d2', 0, 0.25, 0], [G.flat(1.7, 0.1, 0.1), '#8a7a68', 0, 6.9, 0], [G.flat(1.2, 0.09, 0.09), '#8a7a68', 0, 6.4, 0], ...[-0.75, -0.3, 0.3, 0.75].map((x) => [G.cyl(0.05, 0.06, 0.18, 8), '#e8f1ee', x, 7.03, 0]), [G.cyl(0.24, 0.24, 0.62, 14), '#8f9aa2', 0, 5.6, 0.28], [caps(0.035, 1.3), '#8f949c', 0, 5.0, -0.7, PI / 2 - 0.18], [G.flat(0.26, 0.09, 0.5), '#5a6068', 0, 5.13, -1.45], [G.flat(0.5, 0.34, 0.02), gold, 0, 1.9, -0.13], [G.flat(0.44, 0.06, 0.03), '#5a4030', 0, 1.95, -0.135], [G.flat(0.3, 0.05, 0.03), '#5a4030', 0, 1.84, -0.135]]),
    pisang: () => { const p = [[G.cyl(0.11, 0.17, 1.7, 12), '#a9b86a', 0, 0.85, 0], [G.cyl(0.1, 0.12, 0.5, 10), '#c2cc84', 0, 1.75, 0]]; for (let i = 0; i < 8; i++) p.push([frond(1.75, 0.62, 0.95, 0.75 + (i % 3) * 0.25, 7), ['#79b648', '#8dc556', '#69a63f'][i % 3], 0, 1.85, 0, 0, i * 0.82, 0]); for (let i = 0; i < 9; i++) p.push([caps(0.035, 0.12), '#f2cf4e', 0.25 + Math.cos(i * 0.7) * 0.1, 1.62 - (i % 3) * 0.12, Math.sin(i * 0.7) * 0.1, 0.2, 0, 0.3]); p.push([G.ball(0.07, 8), '#8a3a5a', 0.27, 1.18, 0, 0, 0, 0, 1, 1.6, 1]); return merge(p); },
    kelapa: () => { const p = []; for (let i = 0; i < 9; i++) p.push([G.cyl(0.115 - i * 0.004, 0.14 - i * 0.004, 0.62, 10), i % 2 ? '#a98a63' : '#b99a70', Math.sin(i * 0.17) * 0.55 - 0.05, 0.3 + i * 0.58, 0, 0, 0, -0.1]); const tx = 0.5, ty = 5.25; for (let i = 0; i < 11; i++) p.push([frond(2.2, 0.55, 0.9, 1.5 + (i % 3) * 0.35, 8), ['#6fae45', '#86c152', '#5f9d3c'][i % 3], tx, ty, 0, 0, i * 0.571, 0]); for (let i = 0; i < 5; i++) p.push([G.ball(0.15, 10), i % 2 ? '#c8a23c' : '#8fb648', tx + Math.cos(i * 1.26) * 0.2, ty - 0.16, Math.sin(i * 1.26) * 0.2]); return merge(p); },
    bangku: () => merge([[G.flat(1.6, 0.07, 0.4), wood, 0, 0.45, 0], [G.flat(1.6, 0.22, 0.05), wood, 0, 0.78, -0.2, -0.15], ...[-0.65, 0.65].flatMap((x) => [[G.flat(0.07, 0.44, 0.36), dark, x, 0.22, 0], [G.flat(0.06, 0.5, 0.06), dark, x, 0.62, -0.19, -0.15]])]),
    gas: () => { const p = []; for (const [x, z] of [[0, 0], [0.3, 0.05], [0.14, 0.28]]) p.push([G.ball(0.15, 12), '#7fc04e', x, 0.17, z, 0, 0, 0, 1, 1.1, 1], [new THREE.TorusGeometry(0.075, 0.016, 6, 14), '#6aab3c', x, 0.38, z, PI / 2], [G.cyl(0.03, 0.03, 0.08, 8), '#d8dade', x, 0.35, z]); for (const [x, z] of [[-0.42, 0], [-0.42, 0.32]]) p.push([G.cyl(0.14, 0.14, 0.32, 14), '#a5d5ec', x, 0.18, z], [G.cyl(0.05, 0.13, 0.12, 12), '#b9e0f2', x, 0.4, z], [G.cyl(0.05, 0.05, 0.05, 10), '#3f7fc0', x, 0.48, z]); return merge(p); },
    kardus: () => merge([[G.box(0.5, 0.4, 0.45, 0.02), '#d9a566', 0, 0.2, 0], [G.flat(0.5, 0.02, 0.09), '#efd9a8', 0, 0.405, 0], [G.box(0.4, 0.32, 0.38, 0.02), '#c98f52', 0.5, 0.16, 0.05, 0, 0.3], [G.box(0.38, 0.3, 0.34, 0.02), '#e3b478', 0.03, 0.56, 0, 0, 0.25]]),
    tong: () => merge([[G.cyl(0.22, 0.18, 0.55, 16), '#ffffff', 0, 0.3, 0], [G.cyl(0.24, 0.24, 0.06, 16), '#e6e6e6', 0, 0.59, 0], [G.ball(0.23, 14), '#f2f2f2', 0, 0.61, 0, 0, 0, 0, 1, 0.4, 1], [G.flat(0.22, 0.14, 0.02), '#fffaf0', 0, 0.35, 0.2]]),
    gerobak: () => { // food cart: wooden box, glass case, stove, wheels; front (customers) = +z
      const p = [[G.box(1.7, 0.62, 0.8, 0.05), '#d8894a', 0, 0.72, 0], [G.flat(1.8, 0.07, 0.92), cream, 0, 1.06, 0], [G.flat(1.5, 0.4, 0.03), '#fff6e4', 0, 0.72, 0.41]];
      for (const x of [-0.8, 0.05]) for (const z of [-0.36, 0.36]) p.push([G.flat(0.05, 0.62, 0.05), dark, x, 1.38, z]); p.push([G.flat(0.95, 0.05, 0.84), dark, -0.375, 1.7, 0], [G.flat(0.85, 0.02, 0.7), wood, -0.375, 1.4, 0]);
      for (let i = 0; i < 8; i++) p.push([G.ball(0.065, 8), ['#d9a566', '#f2e2b8', '#c9704a'][i % 3], -0.7 + (i % 4) * 0.21, 1.14 + (i > 3 ? 0.33 : 0), i % 2 ? 0.15 : -0.05], [G.cyl(0.05, 0.035, 0.16, 10), ['#e2583e', '#7fb352', '#f2b53c'][i % 3], -0.7 + (i % 4) * 0.2, i > 3 ? 1.18 : 1.49, 0.26]);
      p.push([G.cyl(0.24, 0.2, 0.32, 18), '#c9ced4', 0.48, 1.26, 0], [G.cyl(0.25, 0.25, 0.03, 18), '#e6eaee', 0.48, 1.43, 0], [G.ball(0.03, 8), '#3a3f4a', 0.48, 1.47, 0], [G.cyl(0.13, 0.08, 0.07, 14), '#fffaf0', 0.72, 1.13, 0.3], [G.cyl(0.13, 0.08, 0.07, 14), '#fffaf0', 0.72, 1.18, 0.3]);
      for (const z of [-0.44, 0.44]) { p.push([ring(0.3, 0.035), '#3a3f4a', -0.35, 0.34, z], [G.cyl(0.05, 0.05, 0.08, 10), gold, -0.35, 0.34, z, PI / 2]); for (let i = 0; i < 4; i++) p.push([G.flat(0.56, 0.02, 0.02), '#8f949c', -0.35, 0.34, z, 0, 0, i * PI / 4]); }
      for (const z of [-0.3, 0.3]) p.push([caps(0.025, 0.6), dark, 1.15, 0.92, z, 0, 0, PI / 2 + 0.1], [G.flat(0.06, 0.42, 0.06), dark, 0.78, 0.22, z]);
      p.push([G.cyl(0.025, 0.025, 2.1, 8), '#e9e4d8', 0.02, 1.75, -0.44]);
      for (const x of [-0.7, 0.75]) p.push([G.cyl(0.17, 0.15, 0.05, 14), red, x, 0.46, 1.15], ...[0, 1, 2, 3].map((k) => [caps(0.02, 0.4), '#c9442c', x + Math.cos(k * PI / 2 + 0.8) * 0.13, 0.22, 1.15 + Math.sin(k * PI / 2 + 0.8) * 0.13, Math.sin(k * PI / 2 + 0.8) * 0.15, 0, -Math.cos(k * PI / 2 + 0.8) * 0.15]));
      return merge(p);
    },
    tenda: () => { // street food tent: front (customers) = +z, the banner with the name is drawn by tempat.js
      const p = []; for (const [x, z, h] of [[-1.5, 1.3, 2.62], [1.5, 1.3, 2.62], [-1.5, -1.15, 2.3], [1.5, -1.15, 2.3]]) p.push([G.cyl(0.035, 0.04, h, 8), '#e9e4d8', x, h / 2, z]);
      for (let i = 0; i < 8; i++) p.push([G.flat(0.42, 0.03, 2.75), i % 2 ? '#fffaf0' : '#ffffff', -1.47 + i * 0.42, 2.5, 0.08, -0.13]);
      p.push([G.flat(3.1, 1.25, 0.02), '#ffffff', 0, 1.6, -1.16]);
      p.push([G.flat(2.3, 0.06, 0.5), '#b9713f', 0.35, 0.74, 0.55], ...[-0.7, 1.4].flatMap((x) => [0.36, 0.74].map((z) => [G.flat(0.05, 0.72, 0.05), '#8a5230', x, 0.37, z])));
      for (const x of [-0.5, 0.35, 1.2]) p.push([G.cyl(0.16, 0.14, 0.04, 12), '#3f8f83', x, 0.44, 1.02], [G.cyl(0.11, 0.15, 0.42, 10), '#2f6f66', x, 0.21, 1.02], [G.cyl(0.12, 0.07, 0.06, 12), '#fffaf0', x, 0.8, 0.55]);
      p.push([G.box(1.1, 0.8, 0.6, 0.04), '#8fb4c4', -0.7, 0.42, -0.6], [G.cyl(0.34, 0.2, 0.16, 18), '#3a3f4a', -0.85, 0.94, -0.6], [G.cyl(0.16, 0.16, 0.24, 14), '#c9ced4', -0.35, 0.95, -0.6], [G.ball(0.16, 12), '#7fc04e', 0.2, 0.18, -0.75, 0, 0, 0, 1, 1.15, 1]);
      return p;
    },
    payung: () => { const g = [], n = 12; for (let i = 0; i < n; i++) g.push([new THREE.ConeGeometry(1.5, 0.55, 2, 1, true, i * 2 * PI / n, 2 * PI / n), i % 2 ? '#fffaf0' : '#ffffff', 0, 2.95, -0.1]); return g; },
    jemur: () => merge([...[-1.4, 1.4].flatMap((x) => [[G.cyl(0.035, 0.04, 1.75, 8), '#c79a62', x, 0.87, 0], [G.cyl(0.03, 0.03, 0.5, 8), '#c79a62', x, 1.7, 0, PI / 2]]), [caps(0.008, 2.8), '#6a5a48', 0, 1.74, 0.18, 0, 0, PI / 2], [caps(0.008, 2.8), '#6a5a48', 0, 1.74, -0.18, 0, 0, PI / 2]]),
    baju: () => { const p = [], shirt = (x, z, c) => p.push([G.flat(0.4, 0.55, 0.02), c, x, 1.44, z], [G.flat(0.16, 0.2, 0.02), c, x - 0.26, 1.6, z, 0, 0, -0.5], [G.flat(0.16, 0.2, 0.02), c, x + 0.26, 1.6, z, 0, 0, 0.5]); shirt(-0.95, 0.18, '#e98a9c'); shirt(0.1, 0.18, '#5b8fd0'); shirt(0.95, -0.18, '#f2b53c'); p.push([G.flat(0.62, 0.95, 0.02), '#fffaf0', -0.42, 1.26, 0.18], [G.flat(0.62, 0.1, 0.025), red, -0.42, 0.92, 0.18], [G.flat(0.55, 0.9, 0.02), teal, 0.72, 1.28, 0.18], [G.flat(0.85, 0.8, 0.02), '#c9b3e0', -0.5, 1.33, -0.18], [G.flat(0.4, 0.7, 0.02), '#8aa0b8', 0.3, 1.38, -0.18]); return merge(p); },
    umbul: () => { const g = new THREE.PlaneGeometry(0.6, 2.6, 2, 14); g.translate(0.34, 0, 0); return merge([[G.cyl(0.03, 0.04, 4.4, 8), '#e9e2d2', 0, 2.2, 0], [g, '#ffffff', 0, 2.95, 0]]); },
    lampu: () => merge([[G.flat(0.2, 0.04, 0.4), '#ffffff', 0, 5.07, -1.45]]),
  };
  // awning and umbrella: white stripes stay white, the coloured ones take the colour of the instance
  const twoTone = (parts) => { const b = parts.filter((p) => p[1] === '#ffffff'), a = parts.filter((p) => p[1] !== '#ffffff'); return [merge(b), merge(a)]; };
  const M4 = new THREE.Matrix4(), Qn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), COL = new THREE.Color();
  const kinds = {}, tall = propMat(), plain = propMat(), leafy = windy(0.03, 0.25), lampMat = new THREE.MeshBasicMaterial({ color: '#fff6dc' });
  function kind(name, geo, mat, max, o = {}) { const m = new THREE.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false; if (o.tint) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); if (o.flat) m.userData.noShadow = true; scene.add(m); kinds[name] = { m, max, n: 0 }; }
  plain.userData.solid = leafy.userData.solid = true; // low things never hide the player, so they are not cut open
  kind('rumput', shape.rumput(), windy(0.18, 0), 1300, { flat: 1 }); kind('bunga', shape.bunga(), windy(0.12, 0), 220, { flat: 1, tint: 1 }); kind('semak', shape.semak(), leafy, 220, { tint: 1 }); kind('batu', shape.batu(), plain, 120);
  kind('pot', shape.pot(), leafy, 260); kind('pot2', shape.pot2(), plain, 160); kind('tangga', shape.tangga(), plain, 260);
  { const [a, b] = twoTone(shape.kanopi()); kind('kanopi', a, tall, 200, { tint: 1 }); kind('kanopiB', b, tall, 200); }
  kind('ac', shape.ac(), tall, 160); kind('toren', shape.toren(), tall, 60, { tint: 1 }); kind('parabola', shape.parabola(), plain, 60); kind('antena', shape.antena(), plain, 90);
  kind('tiang', shape.tiang(), plain, 60); kind('lampu', shape.lampu(), lampMat, 60); kind('pisang', shape.pisang(), windy(0.035, 0.9), 60); kind('kelapa', shape.kelapa(), windy(0.022, 1), 40);
  kind('bangku', shape.bangku(), plain, 40); kind('gas', shape.gas(), plain, 60); kind('kardus', shape.kardus(), plain, 60); kind('tong', shape.tong(), plain, 60, { tint: 1 });
  kind('gerobak', shape.gerobak(), plain, 16); { const [a, b] = twoTone(shape.payung()); const pm = propMat(); pm.side = THREE.DoubleSide; kind('payung', a, pm, 16, { tint: 1 }); kind('payungB', b, pm, 16); }
  { const [a, b] = twoTone(shape.tenda()); const m = propMat(); m.side = THREE.DoubleSide; kind('tenda', a, m, 24, { tint: 1 }); kind('tendaB', b, m, 24); }
  kind('jemur', shape.jemur(), plain, 40); kind('baju', shape.baju(), windy(0.14, 1.7), 40); kind('umbul', shape.umbul(), windy(0.045, 1.2), 40, { tint: 1 });
  const FOOD = [['BAKSO', '#c9442c'], ['ES DAWET', '#3f8f83'], ['TAHU TAKWA', '#d9942a'], ['SATE', '#8a5230'], ['NASI PECEL', '#4f9448']];
  FOOD.forEach(([t, c], i) => { const g = new THREE.PlaneGeometry(1.45, 0.36); g.translate(0, 0.72, 0.435); kind('papan' + i, g, lam({ map: canvasTex(512, 128, (k, w, h) => { k.fillStyle = '#fff6e4'; k.fillRect(0, 0, w, h); k.fillStyle = c; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '800 92px "Baloo 2", sans-serif'; k.fillText(t, w / 2, h / 2 + 9, w - 30); }) }), 8, { flat: 1 }); });
  const glowMat = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,206,120,.85)'); q.addColorStop(0.45, 'rgba(255,186,90,.32)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  { const g = new THREE.PlaneGeometry(11, 11); g.rotateX(-PI / 2); g.translate(0, 0.1, -1.5); kind('sinar', g, glowMat, 60, { flat: 1 }); }
  const cableGeo = new THREE.BufferGeometry(); cableGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 3 * 10 * 6), 3).setUsage(THREE.DynamicDrawUsage)); cableGeo.setDrawRange(0, 0);
  const cable = new THREE.LineSegments(cableGeo, new THREE.LineBasicMaterial({ color: '#5a5350', transparent: true, opacity: 0.75 })); cable.frustumCulled = false; scene.add(cable);

  /* ---------- where things stand ---------- */
  const PAL = [red, teal, gold, '#5b8fd0', '#7fb352', '#e98a9c'], segs = []; let solid = [], carts = [];
  const road = (x, z, m) => { for (const [ax, az, bx, bz, w] of segs) { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w + m) return true; } return false; };
  const special = (x, z, m = 0) => (d.clear || []).some((c) => x > c.x0 - 1 - Math.max(m, 0) && x < c.x1 + 1 + Math.max(m, 0) && z > c.z0 - 1 - Math.max(m, 0) && z < c.z1 + 1 + Math.max(m, 0)) || (x > LOT.x0 - 3 - m && x < LOT.x1 + 3 + m && z > LOT.z0 - 3 && z < LOT.z1 + 3 + m) || d.shops().some((s) => s.front && Math.hypot(s.x - x, s.z - z) < 7.5 + m) || MAP.lm.some((l) => l.id !== 'texture' && Math.hypot(l.x - x, l.z - z) < 22 + m);
  const put = (L, k, x, z, a = 0, s = 1, y = 0, c = null) => L.push([k, x, y, z, a, s, c]);
  // ---- common sense: what may stand here depends on the buildings around it ----
  // laundry, banana plants and chickens belong to homes, never to a school, office, mosque, hospital, shop ...
  const FORMAL = { sekolah: 45, kampus: 45, tk: 20, kantor: 35, masjid: 28, gereja: 28, klenteng: 28, pura: 28, rs: 40, mall: 40, pasar: 25, hotel: 30, bank: 25, spbu: 30, stasiun: 40, pabrik: 30, minimarket: 18 }; // metres around the walls
  const NOCART = { kantor: 9, rs: 9, bank: 9, spbu: 16, mall: 9, hotel: 9, pabrik: 6, minimarket: 6 }; // no food cart in front of these; schools, mosques and markets do have them
  const wallDist = (b, x, z) => { const p = b.p; let best = 1e9, inside = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[j], az = p[j + 1], dx = p[i] - ax, dz = p[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); if ((p[i + 1] > z) !== (az > z) && x < (ax - p[i]) * (z - p[i + 1]) / (az - p[i + 1]) + p[i]) inside = !inside; } return inside ? 0 : best; };
  const size = (b) => { if (b.luas == null) { let a = 0, r = 0; const p = b.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { a += p[j] * p[i + 1] - p[i] * p[j + 1]; r = Math.max(r, Math.hypot(p[i] - b.cx, p[i + 1] - b.cz)); } b.luas = Math.abs(a) / 2; b.rad = r; } return b; };
  const coreGrid = new Map(); for (const b of BLD) { if (b.cut) continue; const k = `${Math.floor(b.cx / 64)},${Math.floor(b.cz / 64)}`; if (!coreGrid.has(k)) coreGrid.set(k, []); coreGrid.get(k).push(b); }
  const about = (x, z) => { const out = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) out.push(...coreGrid.get(`${Math.floor(x / 64) + i},${Math.floor(z / 64) + j}`) || []); if (KOTA()?.ready) out.push(...KOTA().near(x, z, 60).bld); return out; };
  function zone(x, z, list = about(x, z)) { // { formal: near a public building, home: metres to a dwelling when that is the nearest building }
    let formal = false, cart = true, near = null, nd = 40;
    for (const b of list) { size(b); if (Math.hypot(b.cx - x, b.cz - z) - b.rad > 46) continue; const D = wallDist(b, x, z), k = b.gd || (b.lmk ? 'kantor' : b.nm ? 'hotel' : ''); if (D < (FORMAL[k] || 0)) formal = true; if (D < (NOCART[k] || 0)) cart = false; if (D < nd) { nd = D; near = b; } }
    return { formal, cart, home: near && !near.gd && !near.nm && !near.lmk && near.luas < 300 ? nd : Infinity };
  }
  const stall = (x, z, r) => { for (const p of d.places?.(x, z, r + 4) || []) if (p.lapak && Math.hypot(p.lapak[0] - x, p.lapak[1] - z) < r) return true; return false; };
  let around = [];
  // what belongs to one house: matched to the doors and windows painted by WALL_TEX (one door + one window every 8 m)
  function house(b) {
    const L = [], p = b.p, n = p.length / 2, r = rnd(b.cx, b.cz); if (b.cut || b.gd || b.nm || b.lmk || b.st || special(b.cx, b.cz, 2)) return L;
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], D = Math.hypot(p[j * 2] - ax, p[j * 2 + 1] - az); if (D < 0.05) continue; const tx = (p[j * 2] - ax) / D, tz = (p[j * 2 + 1] - az) / D, nx = tz, nz = -tx, a = Math.atan2(nx, nz);
      const at = (t, o) => [ax + tx * t + nx * o, az + tz * t + nz * o], ok = (t, o, q = 0.35) => { const [x, z] = at(t, o); return freeAt(x, z, q) && !road(x, z, 0.35); };
      for (let k = Math.floor(acc / 8); k * 8 < acc + D; k++) {
        const door = k * 8 + 1.94 - acc, win = k * 8 + 6 - acc, q = rnd(b.cx + k, b.cz + i, 1), q2 = rnd(b.cx + k, b.cz + i, 2);
        if (door > 1.2 && door < D - 1.2 && ok(door, 1.0)) {
          put(L, 'tangga', ...at(door, 0), a); if (b.h > 3.2 && q < 0.62) { const c = PAL[Math.floor(q * 61) % 6]; put(L, 'kanopi', ...at(door, 0.02), a, 1, 0, c); put(L, 'kanopiB', ...at(door, 0.02), a); }
          if (q2 < 0.55) for (const s of [-1.3, 1.3]) if (door + s > 0.2 && door + s < D - 0.2 && ok(door + s, 0.5, 0.2)) put(L, 'pot', ...at(door + s, 0.42), q2 * 9 + s, 0.85 + q * 0.4);
        }
        if (win > 1 && win < D - 1) {
          if (ok(win, 0.7)) { if (q2 < 0.3) put(L, 'semak', ...at(win - 0.5, 0.55), q * 6, 0.8 + q * 0.3, 0, q < 0.5 ? '#ffffff' : '#e6f5cc'); else if (q2 < 0.42) put(L, 'bangku', ...at(win, 0.5), a); else if (q2 < 0.52) put(L, 'gas', ...at(win - 1, 0.4), a); else if (q2 < 0.6) put(L, 'kardus', ...at(win + 0.8, 0.45), a); else if (q2 < 0.78) put(L, 'pot2', ...at(win, 0.35), a); else if (q2 < 0.84) put(L, 'tong', ...at(win + 1.2, 0.4), a, 1, 0, PAL[Math.floor(q * 47) % 6]); }
          if (b.h > 3.4 && q > 0.66) put(L, 'ac', ...at(win - 2, 0), a, 1, 3.05);
        }
      }
      acc += D;
    }
    const top = b.hh || b.h; let area = 0; for (let i = 0, j = n - 1; i < n; j = i++) area += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1]; area = Math.abs(area) / 2;
    if (b.k !== 0 && area > 40) { put(L, 'toren', b.cx + 1.2, b.cz - 0.8, r * 6, 1, top, ['#f08a3c', '#4f94cf', '#f08a3c', '#e8e4da'][Math.floor(r * 40) % 4]); if (r > 0.4) put(L, 'parabola', b.cx - 1.4, b.cz + 1, r * 9, 1, top); }
    else if (b.k === 0 && r < 0.4) put(L, 'antena', b.cx, b.cz, r * 12, 0.9, top - 0.15); else if (r > 0.86) put(L, 'parabola', b.cx, b.cz, r * 9, 0.9, top - 0.1);
    return L;
  }
  // along one stretch of road: poles, carts, banners
  function street(o, c, w) {
    const L = [], p = o.p, poles = []; let s0 = 0; if (c > 6) return { L, poles };
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], D = Math.hypot(dx, dz); if (D < 0.1) continue; const ux = dx / D, uz = dz / D, h = Math.atan2(ux, uz);
      for (let s = Math.ceil(s0 / 8) * 8 - s0; s < D; s += 8) {
        const n = Math.round((s0 + s) / 8), x = p[i] + ux * s, z = p[i + 1] + uz * s, q = rnd(x, z, 3), sd = w / 2 + (c <= 3 ? 1.45 : 0.55), side = (o2) => [x - uz * o2, z + ux * o2];
        if (n % 4 === 1) { const [a, b] = side(sd); if (!stall(a, b, 1.9) && freeAt(a, b, 0.25) && !road(a, b, 0.15) && !special(a, b)) { poles.push([a, b, h, s0 + s]); put(L, 'tiang', a, b, h + PI / 2); put(L, 'lampu', a, b, h + PI / 2); put(L, 'sinar', a, b, h + PI / 2); } else poles.push(null); }
        else if (n % 4 === 3 && q < 0.42 && c <= 5) { const sg = q < 0.21 ? 1 : -1, [a, b] = side(sg * (w / 2 + (c <= 3 ? 2.7 : 1.9))); if (freeAt(a, b, 1.3) && !road(a, b, 0.75) && !special(a, b) && zone(a, b).cart && !stall(a, b, 9)) { const f = Math.floor(q * 97) % 5, an = Math.atan2(x - a, z - b), C2 = PAL[Math.floor(q * 200) % 6]; put(L, 'gerobak', a, b, an); put(L, 'papan' + f, a, b, an); put(L, 'payung', a, b, an, 1, 0, C2); put(L, 'sinar', a + Math.sin(an) * 0.9, b + Math.cos(an) * 0.9, an, 0.6); put(L, 'payungB', a, b, an); L.at(-1).cart = [a, b, an]; } }
        else if (n % 4 === 2 && c <= 3 && q < 0.4) { const [a, b] = side(-sd); if (freeAt(a, b, 0.25) && !road(a, b, 0.1) && !special(a, b)) put(L, 'umbul', a, b, h, 1, 0, PAL[n % 6]); }
      }
      s0 += D;
    }
    return { L, poles };
  }
  const cells = new Map(), w0 = () => 1.75; // keeps the pavement clear
  function yard(i, j) { // open ground, 6 m cells
    const k = i * 100003 + j; let L = cells.get(k); if (L) return L; L = []; const x0 = i * 6, z0 = j * 6;
    for (let q = 0; q < 7; q++) { const a = rnd(i, j, q + 5), b = rnd(i, j, q + 25), c = rnd(i, j, q + 45), x = x0 + a * 6, z = z0 + b * 6; if (stall(x, z, 2) || !freeAt(x, z, 0.15) || road(x, z, w0(x, z)) || special(x, z, -1.9)) continue; if (c < 0.8) put(L, 'rumput', x, z, c * 20, 0.75 + c * 0.8); else if (c < 0.9) put(L, 'bunga', x, z, c * 30, 0.9 + a * 0.4, 0, ['#ffd6dd', '#fff3b8', '#ffffff', '#e6d0ff', '#ffc9a8'][Math.floor(a * 50) % 5]); else if (c < 0.95) put(L, 'batu', x, z, c * 40, 0.6 + a * 0.6); }
    const t = rnd(i, j, 70), x = x0 + 3, z = z0 + 3;
    if (t < 0.2 && !stall(x, z, 4.5) && freeAt(x, z, 1.5) && freeAt(x + 1, z + 1, 0.5) && !road(x, z, 2.2) && !special(x, z, 2)) { const Z = zone(x, z, around); if (Z.formal) { if (t < 0.13) put(L, 'semak', x, z, t * 50, 1.1, 0, '#ffffff'); else if (t < 0.17) put(L, 'bunga', x, z, t * 30, 1.5, 0, '#ffd6dd'); } else if (t < 0.075 && Z.home < 25) put(L, 'pisang', x, z, t * 80, 0.95 + t * 3); else if (t < 0.105) put(L, 'kelapa', x, z, t * 90, 0.95 + t); else if (t < 0.15 && t >= 0.105 && Z.home < 9 && !road(x, z, 5)) { put(L, 'jemur', x, z, t * 60); put(L, 'baju', x, z, t * 60); } else put(L, 'semak', x, z, t * 50, 1 + t * 2, 0, t < 0.17 ? '#ffffff' : '#ffe6c9'); }
    if (cells.size > 4000) cells.clear(); cells.set(k, L); return L;
  }
  let at = null, streamed = -1; const TRUNK = { pisang: 0.28, kelapa: 0.25, tiang: 0.22, gerobak: 1.0, tenda: 1.35, umbul: 0.1 };
  const ground = () => (KOTA()?.tiles ? [...KOTA().tiles.keys()].join() : ''); // which parts of the city are loaded
  function refill() {
    const x = P.pos.x, z = P.pos.z, low = d.low(); at = [x, z]; { const n = ground(); if (n !== streamed) cells.clear(); streamed = n; } // new ground: look again at what may stand there
    for (const k in kinds) kinds[k].n = 0; solid = []; carts = []; segs.length = 0;
    const near = KOTA()?.ready ? KOTA().near(x, z, R + 30) : { bld: [], runs: [] }, runs = near.runs.map((o) => [o, o.rd.c, o.rd.w]);
    for (const r of MAP.core || MAP.roads) runs.push([r, r.c, r.w]);
    for (const [o, , w] of runs) { const p = o.p; if (!o.bb) { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); e = Math.max(e, p[i + 1]); } o.bb = [a, b, c, e]; } o.nr = o.bb[0] < x + R + 30 && o.bb[1] > x - R - 30 && o.bb[2] < z + R + 30 && o.bb[3] > z - R - 30; if (!o.nr) continue; for (let i = 0; i + 3 < p.length; i += 2) if (Math.min(p[i], p[i + 2]) < x + R + 30 && Math.max(p[i], p[i + 2]) > x - R - 30 && Math.min(p[i + 1], p[i + 3]) < z + R + 30 && Math.max(p[i + 1], p[i + 3]) > z - R - 30) segs.push([p[i], p[i + 1], p[i + 2], p[i + 3], w / 2]); }
    around = near.bld.filter((b) => Math.hypot(b.cx - x, b.cz - z) < 150); for (const b of BLD) if (!b.cut && Math.abs(b.cx - x) < 150 && Math.abs(b.cz - z) < 150) around.push(b);
    const lay = (L, rad = R) => { for (const it of L) { const [k, a, y, b, h, s, c] = it, D = Math.hypot(a - x, b - z); if (D > rad) continue; const q = kinds[k]; if (q.n >= q.max) continue; q.m.setMatrixAt(q.n, M4.compose(V.set(a, y, b), Qn.setFromAxisAngle(UP, h), S.setScalar(s))); if (q.m.instanceColor) q.m.setColorAt(q.n, COL.set(c || '#ffffff')); q.n++; if (TRUNK[k] && D < 34) solid.push([a, b, TRUNK[k] * s]); if (it.cart) carts.push(it.cart); } };
    const wires = cableGeo.attributes.position; let w = 0;
    for (const [o, c, wd] of runs) {
      if (!o.nr) continue; o.isi ??= null; if (!o.isi || o.isiN !== streamed) { o.isi = street(o, c, wd); o.isiN = streamed; } lay(o.isi.L, R + 12);
      for (let i = 0; i + 1 < o.isi.poles.length; i++) { const a = o.isi.poles[i], b = o.isi.poles[i + 1]; if (!a || !b || Math.hypot(a[0] - x, a[1] - z) > R + 12) continue; for (const off of [-0.75, -0.3, 0.3]) { let px, py, pz; for (let q = 0; q <= 8; q++) { const t = q / 8, hx = -Math.cos(a[2]) * off, hz = Math.sin(a[2]) * off, X = lerp(a[0], b[0], t) + hx, Z = lerp(a[1], b[1], t) + hz, Y = 7.1 - 4 * t * (1 - t) * 0.8; if (q && w + 2 <= wires.count) { wires.setXYZ(w++, px, py, pz); wires.setXYZ(w++, X, Y, Z); } px = X; py = Y; pz = Z; } } }
    }
    cableGeo.setDrawRange(0, w); wires.needsUpdate = true;
    for (const b of BLD) if (Math.abs(b.cx - x) < R + 12 && Math.abs(b.cz - z) < R + 12) lay(b.isi ??= house(b), low ? 30 : 46);
    for (const b of near.bld) if (Math.abs(b.cx - x) < R + 12 && Math.abs(b.cz - z) < R + 12) lay(b.isi ??= house(b), low ? 30 : 46);
    for (const p of d.places?.(x, z, R + 12) || []) if (p.lapak) { const [a, b, nx, nz] = p.lapak, an = Math.atan2(nx, nz), c = PAL[Math.floor(rnd(a, b) * 6) % 6]; lay([['tenda', a, 0, b, an, 1, c], ['tendaB', a, 0, b, an, 1, null], ['sinar', a + nx, 0, b + nz, an, 0.6, null]], R + 12); }
    const Y = low ? 26 : 46, i0 = Math.floor((x - Y) / 6), j0 = Math.floor((z - Y) / 6), m = Math.ceil(Y / 3); for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) lay(yard(i0 + i, j0 + j), Y);
    for (const k in kinds) { const q = kinds[k]; q.m.count = q.n; q.m.instanceMatrix.needsUpdate = true; if (q.m.instanceColor) q.m.instanceColor.needsUpdate = true; }
    carts.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z));
    crew.forEach((c, i) => { const g = carts[i >> 1]; c.c.group.visible = !!g; if (!g) return; const s = Math.sin(g[2]), k = Math.cos(g[2]), [lx, lz, turn] = i & 1 ? [-0.25, 1.25, PI] : [0.35, -0.85, 0]; c.c.group.position.set(g[0] + k * lx + s * lz, 0, g[1] - s * lx + k * lz); c.h = g[2] + turn; c.c.group.rotation.y = c.h; });
  }
  H.block = (p, r) => { for (const [x, z, q] of solid) { const dx = p.x - x, dz = p.z - z, D = Math.hypot(dx, dz), m = q + r; if (D < m && D > 1e-4) { p.x = x + dx / D * m; p.z = z + dz / D * m; } } };

  // cart keepers and their customers
  const crew = []; for (let i = 0; i < 6; i++) { const c = d.makeChar({ ...d.randomPerson(Math.random), ...(i & 1 ? {} : { apron: PAL[i], hat: i === 2 ? 'caping' : 'cap', style: 'short', scarf: null }) }); c.group.visible = false; scene.add(c.group); crew.push({ c, h: 0 }); }

  /* ---------- small particles: dust, steam, leaves ---------- */
  const PN = 70, puff = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.34, depthWrite: false, emissive: '#6b5f50' }), PN), dots = [...Array(PN)].map(() => ({ t: 9, l: 1 })); puff.userData.noShadow = puff.userData.keep = true; puff.frustumCulled = false; puff.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PN * 3).fill(1), 3); scene.add(puff); let pi = 0;
  H.puff = (x, y, z, s = 0.2, c = '#f3e6cc', vy = 0.5, l = 0.7) => { const q = dots[pi = (pi + 1) % PN]; Object.assign(q, { x, y, z, s, vy, l, t: 0, vx: (Math.random() - 0.5) * 0.6, vz: (Math.random() - 0.5) * 0.6 }); puff.setColorAt(pi, COL.set(c)); puff.instanceColor.needsUpdate = true; };
  const LN = 46, lg = new THREE.PlaneGeometry(0.16, 0.1), daun = new THREE.InstancedMesh(lg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), LN), leaves = [...Array(LN)].map((_, i) => { daun.setColorAt(i, COL.set(['#9cc94f', '#d8b43c', '#c98a3a', '#7fb352'][i % 4])); return { x: 1e9, y: -1, z: 0, a: Math.random() * 9 }; }); daun.userData.noShadow = true; daun.frustumCulled = false; scene.add(daun);
  const E = new THREE.Euler();

  /* ---------- pigeons: peck on the street, take off when someone comes near ---------- */
  const BN = 16, bodyG = merge([[G.ball(0.09, 10), '#8f9db3', 0, 0.12, 0, 0, 0, 0, 0.9, 0.85, 1.5], [G.ball(0.052, 8), '#5f7f8f', 0, 0.225, 0.13], [new THREE.ConeGeometry(0.016, 0.05, 6), gold, 0, 0.22, 0.195, PI / 2], [G.box(0.08, 0.015, 0.14, 0.005), '#6f7d93', 0, 0.12, -0.17], [G.caps(0.008, 0.04), '#e07a5a', 0.03, 0.03, 0.01], [G.caps(0.008, 0.04), '#e07a5a', -0.03, 0.03, 0.01]]);
  const wingG = (() => { const g = merge([[G.box(0.22, 0.014, 0.13, 0.005), '#a9b6c9', 0.11, 0, 0], [G.box(0.1, 0.012, 0.09, 0.005), '#5f6d83', 0.25, 0, -0.01]]); return g; })();
  const bBody = new THREE.InstancedMesh(bodyG, plain, BN), wL = new THREE.InstancedMesh(wingG, plain, BN), wR = new THREE.InstancedMesh(wingG, plain, BN); for (const m of [bBody, wL, wR]) { m.frustumCulled = false; scene.add(m); }
  const birds = [...Array(BN)].map((_, i) => ({ f: i < 9 ? 0 : 1, x: 1e9, y: 0, z: 0, h: Math.random() * 6, t: Math.random() * 9, fly: 0 })), flock = { x: 1e9, z: 0, wait: 0 }, flight = { t: 1, a: 0 };
  function spot(r0, r1, open = 0.6, farm = false) { for (let n = 0; n < 24; n++) { const a = Math.random() * PI * 2, r = r0 + Math.random() * (r1 - r0), x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r; if (freeAt(x, z, open) && !special(x, z, -3) && (!farm || ((q) => !q.formal && q.home < 16)(zone(x, z)))) return [x, z]; } return null; }
  const PM = new THREE.Matrix4(), WM = new THREE.Matrix4();
  function birdUpdate(dt, t) {
    const D = Math.hypot(flock.x - P.pos.x, flock.z - P.pos.z); flock.wait -= dt;
    if (D > 42 && flock.wait < 0) { const s = spot(11, 20); if (s) { [flock.x, flock.z] = s; for (const b of birds) if (!b.f) { b.x = s[0] + (Math.random() - 0.5) * 2.6; b.z = s[1] + (Math.random() - 0.5) * 2.6; b.y = 0.03; b.fly = 0; } } }
    if (D < 3.6 && flock.wait < 0) { flock.wait = 6; d.sfx?.('whoosh', 0.25); for (const b of birds) if (!b.f) { b.fly = 1; b.h = Math.atan2(b.x - P.pos.x, b.z - P.pos.z) + (Math.random() - 0.5) * 0.9; b.v = 4 + Math.random() * 2; b.up = 2.4 + Math.random() * 1.6; } setTimeout(() => { flock.x = 1e9; }, 5200); }
    if ((flight.t -= dt * 0.055) < 0) { flight.t = 1; flight.a = Math.random() * 6.28; flight.x = P.pos.x; flight.z = P.pos.z; }
    birds.forEach((b, i) => {
      let flap = 0, pitch = 0; b.t += dt;
      if (b.f) { const k = i - 9, s = Math.sin(flight.a), c = Math.cos(flight.a), run = (0.5 - flight.t) * 110 - Math.abs(k - 3) * 1.1, sd = (k - 3) * 1.3; b.x = (flight.x || 0) + s * run + c * sd; b.z = (flight.z || 0) + c * run - s * sd; b.y = 8.6 + Math.sin(t + k) * 0.3; b.h = flight.a; flap = Math.sin(t * 9 + k * 0.6) * 0.7; }
      else if (b.fly) { b.x += Math.sin(b.h) * b.v * dt; b.z += Math.cos(b.h) * b.v * dt; b.y += b.up * dt; flap = Math.sin(b.t * 24) * 1.05; pitch = -0.4; }
      else { const w = (b.t * 0.7 + i) % 3; if (w < 0.7) { b.x += Math.sin(b.h) * 0.35 * dt; b.z += Math.cos(b.h) * 0.35 * dt; b.y = 0.03 + Math.abs(Math.sin(b.t * 12)) * 0.02; } else { pitch = Math.max(0, Math.sin(b.t * 7 + i)) * 0.75; if (Math.random() < dt * 0.5) b.h += (Math.random() - 0.5) * 2.2; } if (Math.hypot(b.x - flock.x, b.z - flock.z) > 1.8) b.h = Math.atan2(flock.x - b.x, flock.z - b.z); }
      const sc = b.f ? 1.9 : 1.25; PM.compose(V.set(b.x, b.y, b.z), Qn.setFromEuler(E.set(pitch, b.h, 0, 'YXZ')), S.setScalar(sc)); bBody.setMatrixAt(i, PM);
      const air = b.f || b.fly; for (const [m, sg] of [[wL, 1], [wR, -1]]) { WM.compose(V.set(sg * (air ? 0.05 : 0.07), 0.16, air ? 0.02 : -0.02), Qn.setFromEuler(E.set(0, air ? (sg < 0 ? PI : 0) : sg < 0 ? PI + 1.35 : -1.35 + PI, air ? flap : -0.5, 'YXZ')), S.set(1, 1, 1)); if (!air) WM.compose(V.set(sg * 0.075, 0.14, 0.09), Qn.setFromEuler(E.set(0, PI / 2, sg * 0.0, 'YXZ')), S.set(1, 1, 0.9)); m.setMatrixAt(i, WM.premultiply(PM)); }
    });
    for (const m of [bBody, wL, wR]) m.instanceMatrix.needsUpdate = true;
  }

  /* ---------- cats and chickens ---------- */
  const pets = []; const petMesh = (geo, g, x, y, z) => { const m = new THREE.Mesh(geo, plain); m.position.set(x, y, z); g.add(m); return m; };
  for (const [c, c2] of [['#e9a04c', '#fff3dc'], ['#4a4650', '#fffaf0'], ['#f4ead8', '#d9925a']]) {
    const g = new THREE.Group(), body = petMesh(merge([[G.caps(0.1, 0.26), c, 0, 0, 0, PI / 2, 0, 0, 1, 1, 1.1], [G.ball(0.085, 10), c2, 0, -0.03, 0.13], [G.box(0.17, 0.05, 0.06, 0.02), c2, 0, 0.075, -0.04]]), g, 0, 0.24, 0);
    const head = petMesh(merge([[G.ball(0.115, 14), c, 0, 0, 0, 0, 0, 0, 1.08, 0.94, 0.95], [G.ball(0.055, 10), c2, 0, -0.035, 0.08, 0, 0, 0, 1.2, 0.8, 0.8], [G.ball(0.014, 6), '#e98a9c', 0, -0.012, 0.125], ...[-1, 1].flatMap((s) => [[new THREE.ConeGeometry(0.045, 0.09, 4), c, s * 0.068, 0.115, -0.01, 0, 0.78, -s * 0.2], [G.ball(0.02, 8), '#26231f', s * 0.046, 0.02, 0.098, 0, 0, 0, 1, 1.25, 0.6]])]), body, 0, 0.12, 0.24);
    const tail = petMesh((() => { const q = merge([[G.caps(0.026, 0.3), c, 0, 0.17, 0], [G.ball(0.032, 8), c2, 0, 0.34, 0]]); return q; })(), body, 0, 0.04, -0.2); tail.rotation.x = -0.6;
    const lg2 = merge([[G.caps(0.028, 0.12), c, 0.055, -0.09, 0], [G.ball(0.034, 8), c2, 0.055, -0.17, 0.012]]), lg3 = merge([[G.caps(0.028, 0.12), c, -0.055, -0.09, 0], [G.ball(0.034, 8), c2, -0.055, -0.17, 0.012]]), legs = [petMesh(lg2, g, 0, 0.2, 0.13), petMesh(lg3, g, 0, 0.2, 0.13), petMesh(lg2, g, 0, 0.2, -0.13), petMesh(lg3, g, 0, 0.2, -0.13)];
    g.scale.setScalar(1.25); scene.add(g); pets.push({ cat: 1, g, body, head, tail, legs, t: 0, x: 1e9, z: 0, h: 0, go: 0 });
  }
  for (const c of ['#d9803c', '#fffaf0', '#8a4a2c', '#f2c14e', '#f2c14e']) {
    const kid = pets.length > 5, g = new THREE.Group(), body = petMesh(merge([[G.ball(0.13, 12), c, 0, 0, 0, 0, 0, 0, 0.9, 0.9, 1.2], ...(kid ? [] : [[G.ball(0.08, 8), '#3f5a4a', 0, 0.1, -0.15, 0.6, 0, 0, 0.5, 1.4, 1], [G.box(0.05, 0.1, 0.15, 0.02), c, 0.115, 0.01, -0.01], [G.box(0.05, 0.1, 0.15, 0.02), c, -0.115, 0.01, -0.01]])]), g, 0, 0.23, 0);
    const head = petMesh(merge([[G.caps(0.045, 0.1), c, 0, 0.04, 0], [G.ball(0.06, 10), c, 0, 0.13, 0.02], [new THREE.ConeGeometry(0.022, 0.06, 6), '#f0a030', 0, 0.12, 0.095, PI / 2], ...(kid ? [] : [[G.box(0.02, 0.06, 0.08, 0.01), red, 0, 0.2, 0.02], [G.ball(0.022, 6), red, 0, 0.08, 0.08]]), [G.ball(0.011, 6), '#26231f', 0.045, 0.145, 0.05], [G.ball(0.011, 6), '#26231f', -0.045, 0.145, 0.05]]), body, 0, 0.06, 0.12);
    const l1 = petMesh(merge([[G.caps(0.012, 0.12), '#e8973a', 0.05, -0.07, 0], [G.box(0.05, 0.012, 0.08, 0.004), '#e8973a', 0.05, -0.145, 0.02]]), g, 0, 0.16, 0), l2 = petMesh(merge([[G.caps(0.012, 0.12), '#e8973a', -0.05, -0.07, 0], [G.box(0.05, 0.012, 0.08, 0.004), '#e8973a', -0.05, -0.145, 0.02]]), g, 0, 0.16, 0);
    g.scale.setScalar(kid ? 0.62 : 1.2); scene.add(g); pets.push({ g, body, head, legs: [l1, l2], t: 0, x: 1e9, z: 0, h: 0, go: 0, kid });
  }
  const hen = pets.find((p) => !p.cat);
  function petUpdate(dt, t) {
    for (const p of pets) {
      const D = Math.hypot(p.x - P.pos.x, p.z - P.pos.z);
      if (D > 40) { p.wait = (p.wait || 0) - dt; if (p.wait > 0) continue; p.wait = 0.6; const s = p.kid ? [hen.x + Math.random() - 0.5, hen.z + Math.random() - 0.5] : spot(9, 26, 0.4, !p.cat); if (!s || Math.hypot(s[0] - P.pos.x, s[1] - P.pos.z) > 40) { p.g.visible = false; continue; } [p.x, p.z] = s; p.go = 0; p.t = Math.random() * 3; }
      p.g.visible = true; p.t -= dt; let v = 0;
      if (D < 1.9 && !p.love) { p.h = Math.atan2(p.x - P.pos.x, p.z - P.pos.z); p.go = p.cat ? 2.2 : 2.8; p.t = 1.1; }     // startled: runs off a little
      else if (p.love > 0) { p.love -= dt; p.go = 0; p.h = Math.atan2(P.pos.x - p.x, P.pos.z - p.z); }
      else if (p.t < 0) { p.go = Math.random() < 0.55 ? (p.cat ? 0.75 : 0.5) : 0; p.t = 1 + Math.random() * 3; p.h += (Math.random() - 0.5) * 2.4; if (p.kid) { p.h = Math.atan2(hen.x - p.x, hen.z - p.z) + (Math.random() - 0.5) * 0.8; p.go = Math.hypot(hen.x - p.x, hen.z - p.z) > 0.7 ? 0.9 : p.go; p.t = 0.7; } }
      if (vehicles) for (const vv of vehicles()) { if (vv.x == null) continue; const vd = Math.hypot(vv.x - p.x, vv.z - p.z); if (vd < 3 && vd > 0.1) { p.h = Math.atan2(p.x - vv.x, p.z - vv.z); p.go = p.cat ? 3 : 3.5; p.t = 0.8; break; } }
      if (p.go) { const nx = p.x + Math.sin(p.h) * p.go * dt, nz = p.z + Math.cos(p.h) * p.go * dt; if (freeAt(nx, nz, 0.25)) { p.x = nx; p.z = nz; v = p.go; } else p.h += 1.8; }
      p.ph = (p.ph || 0) + v * dt * (p.cat ? 11 : 16); p.g.position.set(p.x, 0.03, p.z); { let a = (p.h - p.g.rotation.y) % (PI * 2); if (a > PI) a -= PI * 2; if (a < -PI) a += PI * 2; p.g.rotation.y += a * Math.min(1, 7 * dt); }
      const s = Math.sin(p.ph) * Math.min(1, v) * 0.75; if (p.cat) { [s, -s, -s, s].forEach((q, i) => { p.legs[i].rotation.x = q; }); const sit = p.sit = lerp(p.sit || 0, v ? 0 : 1, Math.min(1, 3 * dt)); p.body.rotation.x = -0.75 * sit; p.body.position.y = 0.24 + 0.015 * sit; p.head.rotation.x = 0.75 * sit; p.head.rotation.y = v ? 0 : Math.sin(t * 0.6 + p.h) * 0.5; p.legs[2].rotation.x = lerp(-s, 1.2, sit); p.legs[3].rotation.x = lerp(s, 1.2, sit); p.tail.rotation.set(-0.6 - sit * 0.7, 0, Math.sin(t * 2.2 + p.h) * 0.45); }
      else { p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s; p.body.rotation.x = v ? 0 : Math.max(0, Math.sin(t * 1.3 + p.h * 3)) * 0.55; p.head.position.z = 0.12 + (v ? Math.sin(p.ph * 2) * 0.03 : 0); p.head.rotation.x = v ? 0 : Math.max(0, Math.sin(t * 1.3 + p.h * 3)) * (0.8 + Math.sin(t * 14) * 0.35); }
    }
  }
  H.sapa = () => { let ok = false; for (const p of pets) if (p.cat && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 5) { p.love = 4; ok = true; } if (ok) d.toast('Meong!', 1200); };

  /* ---------- day and night (one game minute = one second) ---------- */
  const KEY = [ // hour, sky light, its colour, sun, its colour, tint of sky, fog, night
    [0, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#33447a', '#4a5a8c', 1], [4.6, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#3a4a80', '#53639a', 1], [5.8, 1.35, '#ffd9c9', 1.3, '#ffb98a', '#f0b8a8', '#f0cdbb', 0.25], [7, 1.65, '#eef4ff', 2.4, '#ffdca6', '#ffffff', '#d6e8e8', 0],
    [15.5, 1.7, '#e6f3ff', 2.6, '#ffe2b0', '#ffffff', '#cfe6ea', 0], [17, 1.5, '#ffe3c4', 2.3, '#ffbd78', '#ffdcb8', '#f3d9bd', 0.05], [18, 1.25, '#e8b8c4', 1.1, '#ff9a6a', '#d98fa0', '#d9a3a6', 0.6], [19, 1.5, '#a0b0ea', 0.7, '#a9bdf5', '#3f5088', '#55659c', 1], [24, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#33447a', '#4a5a8c', 1]];
  const c1 = new THREE.Color(), mix = (out, a, b, k) => out.set(a).lerp(c1.set(b), k); let dayT = 0;
  const lamp = new THREE.PointLight('#ffc070', 0, 13, 1.4); scene.add(lamp);
  function day() {
    const h = d.minute() / 60; let i = 0; while (KEY[i + 1][0] <= h && i < KEY.length - 2) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    hemi.intensity = lerp(a[1], b[1], k); mix(hemi.color, a[2], b[2], k); dir.intensity = lerp(a[3], b[3], k); mix(dir.color, a[4], b[4], k); mix(sky.color, a[5], b[5], k); mix(fog.color, a[6], b[6], k); scene.background?.isColor && scene.background.copy(fog.color);
    const n = H.night = lerp(a[7], b[7], k); wallMat.emissiveIntensity = n * 0.95; if (d.gedMat) d.gedMat.emissiveIntensity = n * 0.9; glowMat.opacity = n * 0.8; lampMat.color.set(n > 0.3 ? '#ffe9a8' : '#fff6dc'); kinds.sinar.m.visible = n > 0.05;
    let s = null, bd = 60; for (const q of d.shops()) if (q.front) { const D = Math.hypot(q.x - P.pos.x, q.z - P.pos.z); if (D < bd) { bd = D; s = q; } } lamp.intensity = s ? n * 26 : 0; if (s) lamp.position.set(s.x + Math.sin(s.h) * 0.2, 2.5, s.z + Math.cos(s.h) * 0.2);
  }

  let step = 0, steam = 0, was = true;
  H.update = (dt, view) => {
    const t = WIND.value += dt, x = P.pos.x, z = P.pos.z;
    if (!at || Math.hypot(at[0] - x, at[1] - z) > 9 || streamed !== ground()) refill();
    if ((dayT -= dt) < 0) { dayT = 0.25; day(); }
    birdUpdate(dt, t); petUpdate(dt, t);
    for (const c of crew) if (c.c.group.visible) { d.animChar(c.c, 0, dt); if (!(crew.indexOf(c) & 1)) { c.c.parts.armR.rotation.x = -0.9 + Math.sin(t * 3) * 0.18; c.c.parts.elbowR.rotation.x = -0.8; c.c.parts.head.rotation.x = 0.15; } d.emotePose(c.c, dt); }
    if ((steam -= dt) < 0) { steam = 0.22; for (const [a, b, h] of carts.slice(0, 4)) if (Math.hypot(a - x, b - z) < 32) H.puff(a + Math.cos(h) * 0.48, 1.55, b - Math.sin(h) * 0.48, 0.1, '#ffffff', 0.7, 1.5); }
    const v = P.onBike ? Math.abs(d.bikeSpeed()) : P.speed; // dust behind fast feet and wheels
    if ((step -= dt * v) < 0 && v > 5 && P.grounded !== false) { step = P.onBike ? 2.6 : 1.6; H.puff(x - Math.sin(P.heading) * (P.onBike ? 1 : 0.25), 0.1, z - Math.cos(P.heading) * (P.onBike ? 1 : 0.25), 0.12, '#f3e6cc', 0.35, 0.5); }
    if (!was && P.grounded) for (let i = 0; i < 6; i++) H.puff(x + Math.sin(i) * 0.3, 0.08, z + Math.cos(i) * 0.3, 0.13); was = P.grounded;
    dots.forEach((q, i) => { q.t += dt; const k = q.t / q.l, s = k < 1 ? q.s * (0.5 + k * 1.3) * Math.sin(PI * Math.min(1, k * 0.9 + 0.1)) : 0; if (k < 1) { q.x += (q.vx + 0.25) * dt; q.z += q.vz * dt; q.y += q.vy * dt; } puff.setMatrixAt(i, M4.compose(V.set(q.x || 0, q.y || -5, q.z || 0), Qn.identity(), S.setScalar(s))); }); puff.instanceMatrix.needsUpdate = true;
    leaves.forEach((q, i) => { if (q.y < 0.02 || Math.hypot(q.x - x, q.z - z) > 26) { q.rest = (q.rest ?? Math.random() * 5) - dt; if (q.rest < 0) { q.rest = 2 + Math.random() * 4; q.x = x + (Math.random() - 0.5) * 40; q.z = z + (Math.random() - 0.5) * 40; q.y = 3 + Math.random() * 4; } } else { q.a += dt * 2.4; q.y -= (0.55 + Math.sin(q.a) * 0.25) * dt; q.x += (0.7 + Math.sin(q.a * 0.7)) * dt; q.z += Math.cos(q.a * 0.8) * 0.6 * dt; } const air = q.y > 0.03; daun.setMatrixAt(i, M4.compose(V.set(q.x, Math.max(q.y, 0.02), q.z), Qn.setFromEuler(E.set(air ? q.a : -PI / 2, q.a * 0.7, air ? Math.sin(q.a) : 0)), S.setScalar(1))); }); daun.instanceMatrix.needsUpdate = true;
  };
  H.refill = () => { at = null; for (const b of BLD) b.isi = null; }; H.kinds = kinds; H.zone = zone; H.about = about; H.wallDist = wallDist; H.pets = pets; H.crew = crew; H.flock = flock; H.carts = () => carts;
  return H;
}
