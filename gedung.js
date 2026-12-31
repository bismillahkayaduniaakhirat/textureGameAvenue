/* =========================================================
   What the buildings of Kota Kediri look like: school, city office, mosque, church, hospital, mall, market, hotel,
   bank, minimarket, petrol station, factory, station, shop (ruko) and warung. Which building is what comes from
   assets/kota/gedung.json (tools/build_tempat.py). The footprint and position are the real ones; the look is a
   general one per kind, not a copy of the real front. Used by the hand-made centre (main.js) and kota.js.
   ========================================================= */
import { jendela } from './bahan.js?v=1.13.0';
export function createGedung(d) {
  const { THREE, lam, canvasTex, addRoof, TILEC, FLATC } = d, C = (h) => new THREE.Color(h), D = { kinds: [], b: {}, ready: false };
  const memo = new Map(), col = (h) => { let c = memo.get(h); if (!c) memo.set(h, c = C(h)); return c; };
  // ---- wall panels: 8 looks x (ground floor, entrance, upper floor, second ground floor), one panel = one bay of about 4 x 3.5 m ----
  const S = 256, draw = (lit) => (g) => {
    g.fillStyle = lit ? '#000' : '#fffaf0'; g.fillRect(0, 0, S * 8, S * 4);
    const cell = (cx, cy, f) => {
      g.save(); g.beginPath(); g.rect(cx * S, cy * S, S, S); g.clip(); g.translate(cx * S, cy * S);
      const R = (x, y, w, h, c, r = 0) => { if (lit) return; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      const glass = (x, y, w, h, c = '#7fbfcd', warm = '#ffcf7a', r = 4) => {
        if (lit) { g.fillStyle = warm; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); return; }
        const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#c3e8ee'); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
        g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.33)'; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .5, y); g.lineTo(x + w * .72, y); g.lineTo(x + w * .32, y + h); g.fill(); g.restore();
      };
      const arch = (x, y, w, h, c, l) => { if (lit && !l) return; g.fillStyle = lit ? l : c; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * .55); g.quadraticCurveTo(x + w * .06, y + w * .12, x + w / 2, y); g.quadraticCurveTo(x + w * .94, y + w * .12, x + w, y + w * .55); g.lineTo(x + w, y + h); g.fill(); };
      if (!lit) { const q = g.createLinearGradient(0, 0, 0, S); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(150,90,40,.10)'); g.fillStyle = q; g.fillRect(0, 0, S, S); }
      f(R, glass, arch); g.restore();
    };
    const plinth = (R, c = 'rgba(120,70,40,.28)') => R(0, 232, S, 24, c);
    // 0 school: tall classroom windows with louvres, a double door, a railing upstairs
    const kelas = (R, glass) => { for (const x of [26, 98, 170]) { R(x - 5, 57, 68, 128, '#fff'); glass(x, 62, 58, 80); R(x, 148, 58, 32, '#d9c7a4'); for (let q = 0; q < 4; q++) R(x + 3, 151 + q * 8, 52, 4, '#b89b6c'); } };
    cell(0, 0, (R, gl) => { kelas(R, gl); plinth(R); }); cell(0, 2, (R, gl) => { kelas(R, gl); R(0, 206, S, 7, '#fff'); for (let x = 6; x < S; x += 20) R(x, 206, 6, 50, '#fff'); R(0, 0, S, 14, 'rgba(120,70,40,.22)'); });
    cell(0, 1, (R, gl) => { R(56, 44, 144, 192, '#fff'); for (const x of [66, 130]) { R(x, 54, 60, 182, '#9c5a34', 3); gl(x + 10, 66, 40, 62); R(x + 10, 142, 40, 76, '#7f4526', 3); } gl(14, 62, 30, 90); gl(212, 62, 30, 90); plinth(R); });
    // 1 office: high windows between pilasters
    const kantor = (R, gl, y = 40, h = 158) => { R(0, 0, 22, S, '#fff'); R(234, 0, 22, S, '#fff'); for (const x of [48, 136]) { R(x - 7, y - 7, 86, h + 14, '#fff'); gl(x, y, 72, h, '#5f97ad'); R(x + 34, y, 4, h, '#fff'); R(x, y + h * .32, 72, 4, '#fff'); } };
    cell(1, 0, (R, gl) => { kantor(R, gl); plinth(R, '#b9ada0'); }); cell(1, 2, (R, gl) => { kantor(R, gl, 52, 140); R(0, 0, S, 18, '#fff'); });
    cell(1, 1, (R, gl) => { R(0, 0, 22, S, '#fff'); R(234, 0, 22, S, '#fff'); R(48, 36, 160, 200, '#6e4a30'); for (const x of [56, 132]) { gl(x, 44, 68, 188, '#6fa9bb'); R(x + (x < 100 ? 56 : 6), 124, 6, 44, '#f2c14e', 3); } plinth(R, '#b9ada0'); });
    // 2 hospital / bank: long ribbons of glass
    const pita = (R, gl, y, h) => { R(0, y - 8, S, h + 16, '#fff'); gl(0, y, S, h, '#5fa9c0', '#fff0c8', 0); for (const x of [0, 62, 126, 190]) R(x, y, 5, h, '#fff'); };
    cell(2, 0, (R, gl) => { pita(R, gl, 60, 130); plinth(R, '#9fb4b6'); }); cell(2, 2, (R, gl) => { pita(R, gl, 74, 96); R(0, 0, S, 10, 'rgba(60,110,120,.25)'); });
    cell(2, 1, (R, gl) => { R(20, 34, 216, 200, '#fff'); for (const x of [28, 80, 132, 184]) gl(x, 42, 46, 190, '#8ccad6', '#fff4d6', 2); R(124, 120, 4, 50, '#50707a'); R(134, 120, 4, 50, '#50707a'); plinth(R, '#9fb4b6'); });
    // 3 mall: curtain wall, lit shop windows below
    cell(3, 2, (R, gl) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) gl(x * 64 + 3, y * 85 + 3, 58, 79, ['#4f93b2', '#5fa3bd', '#73b4c8'][(x + y) % 3], (x * 3 + y * 5) % 4 ? '#e8b96a' : '#3a3020', 1); });
    cell(3, 0, (R, gl) => { R(0, 0, S, S, '#efe7da'); R(10, 40, 236, 200, '#574a44'); gl(16, 46, 224, 188, '#f3d9a4', '#ffd98a', 2); for (const [x, c] of [[44, '#e2583e'], [104, '#2f7f79'], [164, '#f2b53c']]) { R(x, 120, 34, 78, c, 10); R(x + 8, 92, 18, 22, '#e9b98e', 9); } R(24, 198, 208, 10, '#b98a5a'); plinth(R, '#8d7f78'); });
    cell(3, 1, (R, gl) => { R(0, 0, S, S, '#efe7da'); R(8, 24, 240, 216, '#3f4a52'); for (const x of [14, 74, 134, 194]) gl(x, 30, 54, 206, '#ffe3a8', '#ffe9b0', 1); R(122, 120, 5, 50, '#3f4a52'); R(134, 120, 5, 50, '#3f4a52'); });
    // 4 factory: corrugated sheet, high windows, a big sliding door
    const seng = (R) => { for (let x = 0; x < S; x += 16) R(x, 0, 6, S, 'rgba(60,70,80,.13)'); };
    cell(4, 0, (R) => { seng(R); R(0, 176, S, 80, '#cfc5b4'); R(0, 172, S, 6, 'rgba(60,40,30,.25)'); }); cell(4, 2, (R, gl) => { seng(R); for (const x of [18, 136]) gl(x, 70, 102, 56, '#8fb6c0'); });
    cell(4, 1, (R) => { seng(R); R(28, 40, 200, 216, '#4f7f8c'); for (let y = 52; y < 250; y += 20) R(32, y, 192, 5, 'rgba(255,255,255,.22)'); R(28, 34, 200, 10, '#e8b32a'); });
    // 5 ruko: open shop front (row 1), half-closed rolling door (row 0), upstairs with a balcony; row 3 = warung counter
    const barang = (R, y, n, s) => { for (let q = 0; q < n; q++) R(26 + q * (204 / n), y - 14 - (q * s) % 9, 204 / n - 4, 14 + (q * s) % 9, ['#e2583e', '#f2b53c', '#2f7f79', '#fff3dc', '#5a8fd0', '#7cbc48', '#e98a9c'][(q * s) % 7], 2); };
    const isi = (R, y0) => { R(16, y0, 224, 236 - y0, '#8a5a38'); if (lit) { g.fillStyle = '#ffce80'; g.fillRect(20, y0 + 4, 216, 228 - y0); return; } R(22, y0 + 6, 212, 224 - y0, '#ffdf9e'); for (const [y, n, s] of [[104, 11, 3], [146, 9, 5], [188, 10, 4]]) if (y > y0 + 26) { barang(R, y, n, s); R(22, y, 212, 5, '#a86a3e'); } };
    cell(5, 1, (R) => { isi(R, 48); R(16, 34, 224, 18, '#b9b2a6'); for (let y = 36; y < 50; y += 5) R(16, y, 224, 1.5, '#8f887c'); R(22, 200, 140, 36, '#c8794a', 4); R(22, 196, 140, 8, '#fff3dc', 3); });
    cell(5, 0, (R) => { isi(R, 48); R(16, 34, 224, 122, '#c9c3b8'); for (let y = 40; y < 154; y += 9) R(16, y, 224, 2, '#9b958a'); R(110, 146, 36, 7, '#6f6a62', 3); });
    cell(5, 2, (R, gl) => { for (const x of [30, 142]) { R(x - 7, 53, 98, 112, '#fff'); gl(x, 60, 38, 98); gl(x + 46, 60, 38, 98, '#7fbfcd', '#3a3020'); } R(8, 196, 240, 8, '#7a5a44'); for (let x = 12; x < 246; x += 14) R(x, 196, 4, 48, '#7a5a44'); R(0, 0, S, 10, 'rgba(120,60,20,.18)'); });
    cell(5, 3, (R) => { R(8, 50, 240, 186, '#7a4a2c'); if (lit) { g.fillStyle = '#ffb85a'; g.fillRect(14, 56, 228, 100); return; } R(14, 56, 228, 104, '#ffd58c'); for (let q = 0; q < 9; q++) R(22 + q * 24, 62, 15, 26 + (q * 7) % 14, ['#e2583e', '#f2c14e', '#5da23c', '#fff'][q % 4], 5); for (const x of [34, 84, 134, 184]) { R(x, 128, 34, 26, '#fffdf6', 6); R(x + 5, 120, 24, 12, ['#c8693c', '#7cbc48', '#f2b53c', '#a55a30'][(x / 50) | 0], 6); } R(6, 156, 244, 14, '#c98a52', 4); R(12, 170, 232, 66, '#a8693c'); for (let x = 30; x < 240; x += 28) R(x, 172, 3, 62, '#8a5230'); });
    // 6 worship: pointed windows
    const lengkung = (R, gl, arch, c) => { for (const x of [34, 142]) { arch(x - 7, 41, 94, 160, '#fff'); arch(x, 50, 80, 144, c, '#ffd98a'); if (!lit) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 40, 56); g.lineTo(x + 40, 194); g.moveTo(x, 122); g.lineTo(x + 80, 122); g.stroke(); } } };
    cell(6, 0, (R, gl, a) => { lengkung(R, gl, a, '#5fb0a0'); plinth(R, '#c9b99c'); }); cell(6, 2, (R, gl, a) => { lengkung(R, gl, a, '#5fb0a0'); R(0, 0, S, 12, '#fff'); });
    cell(6, 1, (R, gl, a) => { a(38, 18, 180, 222, '#fff'); a(52, 32, 152, 206, '#8a5230', '#ffdf9e'); if (!lit) for (const x of [66, 132]) { R(x, 116, 58, 120, '#a8693c', 3); R(x + 10, 128, 38, 40, '#c98a52', 3); R(x + 10, 178, 38, 48, '#c98a52', 3); } plinth(R, '#c9b99c'); });
    // 7 hotel: a door and window with a balcony per room
    const kamar = (R, gl) => { R(20, 36, 216, 168, '#fff'); gl(28, 44, 92, 156, '#6a9fb0'); gl(128, 44, 100, 156, '#7fb3c2', '#3a3020'); R(28, 44, 18, 156, '#e8cfa0'); R(210, 44, 18, 156, '#e8cfa0'); R(6, 188, 244, 8, '#5a4a42'); for (let x = 10; x < 248; x += 12) R(x, 190, 3, 54, '#5a4a42'); R(0, 244, S, 12, '#d8c9b0'); };
    cell(7, 2, kamar); cell(7, 0, (R, gl) => { R(14, 40, 228, 184, '#fff'); gl(22, 48, 212, 168, '#7fb3c2', '#ffd98a'); R(126, 48, 5, 168, '#fff'); plinth(R, '#8d7060'); });
    cell(7, 1, (R, gl) => { R(20, 26, 216, 210, '#8a5a38'); for (const x of [28, 80, 132, 184]) gl(x, 36, 46, 198, '#ffe3a8', '#ffe9b0', 2); plinth(R, '#8d7060'); });
  };
  const TEX = canvasTex(S * 8, S * 4, draw(false)); TEX.wrapS = TEX.wrapT = THREE.ClampToEdgeWrapping; TEX.anisotropy = 8;
  const LIT = canvasTex(S * 8, S * 4, draw(true)); LIT.wrapS = LIT.wrapT = THREE.ClampToEdgeWrapping;
  D.wallMat = jendela(lam({ map: TEX, vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: LIT }), 'floor(vMapUv.x * 8.0) == 5.0 && abs(vMapUv.y - 0.375) > 0.125'); // toko dan warung (kolom 5, selain lantai atas) terbuka, tanpa kaca
  D.partMat = lam({ vertexColors: true, side: THREE.DoubleSide });
  // look = panel column, wall colours, roof ('' = flat), roof colours, ground panel for the street side
  const TILES = null, LOOK = {
    sekolah: [0, ['#fff1c9', '#ffe6b0', '#e8f0d8', '#fbe3cf'], 'limas', TILES], kampus: [2, ['#f7efe0', '#e9eef0'], 'limas', ['#8a5a4a', '#a5523a']], tk: [0, ['#ffd66b', '#9fdcd0', '#ffb3a0', '#b9d8f2'], 'limas', ['#e2583e', '#3f8f83']], kantor: [1, ['#fff8ea', '#f3ead6', '#eef0e6'], 'limas', ['#a5442e', '#8a4a38', '#b5522f']],
    masjid: [6, ['#fffaf0', '#eef6ec', '#fff3d6'], '', ['#e6e0d0']], gereja: [6, ['#fffaf2', '#f3e6d2'], 'pelana', ['#8a4a38', '#a5442e']], klenteng: [6, ['#e2583e', '#d94a34'], 'limas', ['#e8a22a']], pura: [6, ['#f0b98a'], 'limas', ['#6a4a3a']],
    rs: [2, ['#ffffff', '#eaf6f2', '#eef4fa'], '', ['#d9dfdc']], mall: [3, ['#f7f2ea'], '', ['#cfc8bd']], pasar: [5, ['#ffe2a8', '#d6ecd0', '#ffd0b0'], 'pelana', ['#4f8fb0', '#3f8f6a', '#c8603c']], hotel: [7, ['#fff0d6', '#f2dcc0', '#e6e9ea'], '', ['#c9b699']], bank: [2, ['#eaf2fb', '#fff6e2', '#eef4ea'], '', ['#c4c8c8']],
    minimarket: [3, ['#ffffff'], '', ['#d8d2c8']], resto: [3, ['#fff4e2'], '', ['#d8d2c8']], spbu: [2, ['#ffffff'], '', ['#dfe3e3']], pabrik: [4, ['#e6ebe8', '#dfe6ee', '#efe6d4'], 'pelana', ['#8fa3a8', '#7f97a5', '#a8b0a8']], ruko: [5, ['#fff0cf', '#ffdca0', '#f7c0a0', '#bfe2d2', '#f7efe2', '#c4dfe8', '#f5cfc2'], '', null], warung: [5, ['#ffe6b8', '#f7c9a0', '#d8ecc8', '#ffd9a0'], 'limas', TILES], stasiun: [1, ['#fffaf0'], 'limas', ['#8a4a38']] };
  D.load = async () => { const r = await fetch('assets/kota/gedung.json?v=1.13.0'); if (!r.ok) throw new Error('gedung ' + r.status); const j = await r.json(); D.kinds = j.kinds; D.b = j.b; D.ready = true; };
  // hand the kinds of one pack to its buildings; key = 'i,j' or 'c' for the centre
  // fast food restaurants the generated kinds take for a stall: a point inside or next to the building
  const RESTO = [[-50, -607.5]], restoDi = (b) => RESTO.some(([x, z]) => { const p = b.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ex = p[i] - p[j], ez = p[i + 1] - p[j + 1], t = Math.max(0, Math.min(1, ((x - p[j]) * ex + (z - p[j + 1]) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(p[j] + ex * t - x, p[j + 1] + ez * t - z) < 0.8) return true; } return false; });
  D.tag = (key, list) => { for (const [i, k, h, fx, fz, nx, nz, L] of D.b[key] || []) { const b = list[i]; if (!b || b.nm || b.lmk || b.cut) continue; b.gd = D.kinds[k]; b.h = b.hh = h; if (Math.abs(b.p[0] + 50) < 60 && Math.abs(b.p[1] + 607) < 60 && restoDi(b)) { b.gd = 'resto'; b.h = b.hh = 4.6; } b.fr = L ? [fx, fz, nx, nz, L] : null; } };

  // ---- small solids written straight into a buffer; u = along the wall, w = out of the wall ----
  const solid = (B, o, t, n) => {
    const P = (u, y, w) => [o[0] + t[0] * u + n[0] * w, y, o[1] + t[1] * u + n[1] * w];
    const quad = (a, b, c, e, k) => { const q = [a, b, c, e].map((p) => B.v(p[0], p[1], p[2], .5, .5, k)); B.idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
    const s = {
      P, quad,
      box(u, y, w, lu, ly, lw, c) { const k = col(c), a = u - lu / 2, b = u + lu / 2, e = w - lw / 2, f = w + lw / 2, z = y + ly; quad(P(a, y, f), P(b, y, f), P(b, z, f), P(a, z, f), k); quad(P(b, y, e), P(a, y, e), P(a, z, e), P(b, z, e), k); quad(P(b, y, f), P(b, y, e), P(b, z, e), P(b, z, f), k); quad(P(a, y, e), P(a, y, f), P(a, z, f), P(a, z, e), k); quad(P(a, z, f), P(b, z, f), P(b, z, e), P(a, z, e), k); if (y > .5) quad(P(a, y, e), P(b, y, e), P(b, y, f), P(a, y, f), k); },
      lathe(u, w, prof, c, N = 12) { const k = col(c), r = prof.map(([R, y]) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, p = P(u + Math.cos(a) * R, y, w + Math.sin(a) * R); return B.v(p[0], p[1], p[2], .5, .5, k); })); for (let j = 0; j + 1 < r.length; j++) for (let i = 0; i < N; i++) { const q = (i + 1) % N; B.idx.push(r[j][i], r[j + 1][i], r[j + 1][q], r[j][i], r[j + 1][q], r[j][q]); } },
      dome(u, y, w, R, c, tall = 1.15) { s.lathe(u, w, Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [Math.max(.02, R * Math.cos(a) * (1 + .1 * Math.sin(a * 2))), y + R * tall * Math.sin(a)]; }), c, 16); },
      awning(u, y, len, out, drop, c1, c2 = '#fff3dc') { const m = Math.max(3, Math.round(len / .55)) | 1; for (let i = 0; i < m; i++) { const a = u - len / 2 + i * len / m, b = a + len / m, k = col(i % 2 ? c2 : c1); quad(P(a, y - drop, out), P(b, y - drop, out), P(b, y, .05), P(a, y, .05), k); quad(P(a, y - drop - .24, out), P(b, y - drop - .24, out), P(b, y - drop, out), P(a, y - drop, out), k); } },
      gable(u, y, w, lu, lw, rise, c, wall) { const k = col(c), a = u - lu / 2, b = u + lu / 2, e = w - lw / 2, f = w + lw / 2; quad(P(a, y, f), P(u, y + rise, f), P(u, y + rise, e), P(a, y, e), k); quad(P(u, y + rise, f), P(b, y, f), P(b, y, e), P(u, y + rise, e), k); if (wall) { const g = col(wall); quad(P(a, y, f - .1), P(b, y, f - .1), P(u, y + rise, f - .1), P(u, y + rise, f - .1), g); } },
      flag(u, w, h) { s.box(u, 0, w, .09, h, .09, '#f3efe6'); s.box(u, 0, w, .7, .28, .7, '#e6dcc8'); s.box(u + .62, h - .42, w, 1.15, .36, .03, '#e0392e'); s.box(u + .62, h - .78, w, 1.15, .36, .03, '#ffffff'); }
    };
    return s;
  };
  // oriented box around a footprint, along its longest wall
  function obb(b) {
    const p = b.p, n = p.length; let L = 0, t = [1, 0]; for (let i = 0; i < n; i += 2) { const x = p[(i + 2) % n] - p[i], z = p[(i + 3) % n] - p[i + 1], l = Math.hypot(x, z); if (l > L) { L = l; t = [x / l, z / l]; } }
    const m = [-t[1], t[0]]; let a = 1e9, c = -1e9, e = 1e9, f = -1e9, A = 0; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const u = p[i] * t[0] + p[i + 1] * t[1], w = p[i] * m[0] + p[i + 1] * m[1]; a = Math.min(a, u); c = Math.max(c, u); e = Math.min(e, w); f = Math.max(f, w); A += p[j] * p[i + 1] - p[i] * p[j + 1]; }
    if (f - e > c - a) { const q = [t, a, c]; t = m; a = e; c = f; const m2 = [-t[1], t[0]]; e = -q[2]; f = -q[1]; return { t, m: m2, u: (a + c) / 2, w: (e + f) / 2, lu: c - a, lw: f - e, area: Math.abs(A) / 2 }; }
    return { t, m, u: (a + c) / 2, w: (e + f) / 2, lu: c - a, lw: f - e, area: Math.abs(A) / 2 };
  }
  // tiled roof with a ridge: hipped ends ('limas') or open gable ends ('pelana'). Returns the height of the ridge
  function ridge(R, b, o, hip, rc, wall, wc) {
    const E = .7, lu = o.lu / 2 + E, lw = o.lw / 2 + E, rise = Math.min(4.6, .9 + o.lw * .24), y0 = b.h - .18, y1 = b.h + rise, ru = hip ? Math.max(.05, lu - lw) : lu, V = (u, y, w, a, c, k = rc) => R.v(o.t[0] * (o.u + u) + o.m[0] * (o.w + w), y, o.t[1] * (o.u + u) + o.m[1] * (o.w + w), a / 3, c / 3, k), sl = Math.hypot(lw, rise);
    for (const s of [-1, 1]) { const q = [V(-lu, y0, s * lw, 0, 0), V(lu, y0, s * lw, lu * 2, 0), V(ru, y1, 0, lu + ru, sl), V(-ru, y1, 0, lu - ru, sl)]; R.upTri(q[0], q[1], q[2]); R.upTri(q[0], q[2], q[3]); if (hip) { const h = [V(s * lu, y0, -lw, 0, 0), V(s * lu, y0, lw, lw * 2, 0), V(s * ru, y1, 0, lw, sl)]; R.upTri(h[0], h[1], h[2]); } else { const e = s * (lu - E), a = [[-lw + E, y0], [lw - E, y0], [0, y1 - .12]].map(([w, y]) => { const u = o.u + e; return wall.v(o.t[0] * u + o.m[0] * (o.w + w), y, o.t[1] * u + o.m[1] * (o.w + w), .5, .5, wc); }); wall.idx.push(a[0], a[1], a[2]); } }
    return y1;
  }
  /* Draws one building. bf = { gwall, gpart, wall, roof, flat } buffers; free(x, z) = no road there; plain = a shop of the game stands here (it brings its own front) */
  D.draw = (bf, b, free, plain) => {
    const k = b.gd, [c0, cols, rk, rcs] = LOOK[k], p = b.p, n = p.length / 2, r = Math.abs(Math.sin(b.cx * 12.9898 + b.cz * 78.233) * 43758.5453) % 1, wc = col(cols[Math.floor(r * cols.length)]), h = b.h, W = bf.gwall, X = bf.gpart, shop = k === 'ruko' || k === 'warung' || k === 'minimarket' || k === 'pasar';
    const fl = Math.max(1, Math.round(h / 3.6)), fh = h / fl, fr = b.fr; let ar = 0; for (let i = 0, j = n - 1; i < n; j = i++) ar += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1]; const sg = ar > 0 ? 1 : -1;
    let main = null, md = 1e9; // the wall that carries the entrance: the one nearest to the recorded front (the centre's walls move a little at load)
    const E = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue; const e = { ax, az, bx, bz, L, nx: sg * (bz - az) / L, nz: -sg * (bx - ax) / L }; E.push(e); if (fr) { const dd = Math.hypot((ax + bx) / 2 - fr[0], (az + bz) / 2 - fr[1]) + (1 - e.nx * fr[2] - e.nz * fr[3]) * 12; if (dd < md) { md = dd; main = e; } } }
    let acc = 0;
    for (const e of E) {
      const front = main && e.nx * main.nx + e.nz * main.nz > .75, m = Math.max(1, Math.round(e.L / 4));
      if (shop && !front) { const B = bf.wall, u0 = acc / 8, u1 = (acc += e.L) / 8, q = [B.v(e.ax, 0, e.az, u0, 0, wc), B.v(e.bx, 0, e.bz, u1, 0, wc), B.v(e.ax, h, e.az, u0, h / 7, wc), B.v(e.bx, h, e.bz, u1, h / 7, wc)]; B.idx.push(q[0], q[3], q[1], q[0], q[2], q[3]); continue; }
      for (let f = 0; f < fl; f++) for (let i = 0; i < m; i++) {
        const a = i / m, c = (i + 1) / m, row = f ? 2 : k === 'resto' ? 1 : e === main && i === (m >> 1) ? 1 : k === 'warung' || k === 'pasar' ? (front ? 3 : 0) : k === 'ruko' ? ((r * 77 + i) % 3 < 1 ? 0 : 1) : 0, rw = !f && k === 'warung' && front ? 3 : row, pad = .004;
        const u0 = c0 / 8 + pad, u1 = (c0 + 1) / 8 - pad, v1 = 1 - rw / 4 - pad, v0 = 1 - (rw + 1) / 4 + pad, x0 = e.ax + (e.bx - e.ax) * a, z0 = e.az + (e.bz - e.az) * a, x1 = e.ax + (e.bx - e.ax) * c, z1 = e.az + (e.bz - e.az) * c, y0 = f * fh, y1 = y0 + fh;
        const q = [W.v(x0, y0, z0, sg > 0 ? u1 : u0, v0, wc), W.v(x1, y0, z1, sg > 0 ? u0 : u1, v0, wc), W.v(x0, y1, z0, sg > 0 ? u1 : u0, v1, wc), W.v(x1, y1, z1, sg > 0 ? u0 : u1, v1, wc)]; W.idx.push(q[0], q[3], q[1], q[0], q[2], q[3]);
      }
    }
    const o = obb(b), boxy = o.area / (o.lu * o.lw || 1), rc = rcs ? col(rcs[Math.floor(r * 31) % rcs.length]) : rk ? TILEC[Math.floor(r * 97) % TILEC.length] : FLATC[Math.floor(r * 53) % FLATC.length]; let top;
    if (rk && boxy > .8 && o.lw < 42) top = ridge(bf.roof, b, o, rk === 'limas', rc, X, wc);
    else { const t = b.hh; b.hh = h; top = addRoof(bf.roof, bf.flat, b, false, rk && rcs ? rc : FLATC[Math.floor(r * 53) % FLATC.length]); b.hh = t; }
    if (!main || plain) return top;
    // ---- what makes it recognisable from the street ----
    // t runs so that, seen from the street, u grows to the right
    const t = [main.nz, -main.nx], nn = [main.nx, main.nz], mid = [(main.ax + main.bx) / 2, (main.az + main.bz) / 2], L = main.L, s = solid(X, mid, t, nn), ok = (u, w) => { const q = s.P(u, 0, w); return free(q[0], q[2]); };
    const sc = solid(X, [b.cx, b.cz], t, nn), big = Math.min(o.lu, o.lw), room = ok(0, 3) && ok(-1.5, 3) && ok(1.5, 3);
    const parapet = (c, H = .9) => { const q = Math.min(L, 60); s.box(0, h, .06, q, H, .3, c); };
    const cross = (S2, u, y, w, H, c, th = .22) => { S2.box(u, y, w, th, H, th, c); S2.box(u, y + H * .58, w, H * .62, th, th, c); };
    const porch = (w, dep, y, c, pil = '#fffaf0', rise = .85) => { if (!room) dep = Math.min(dep, 1); for (const u of w > 5 ? [-w / 2 + .3, -w / 6, w / 6, w / 2 - .3] : [-w / 2 + .25, w / 2 - .25]) s.lathe(u, dep - .3, [[.26, 0], [.26, .25], [.17, .3], [.15, y - .3], [.25, y - .2], [.25, y]], pil, 10); s.box(0, y, dep / 2, w + .3, .3, dep, '#fff6e2'); s.gable(0, y + .3, dep / 2, w + .8, dep + .5, rise, c, '#fff6e2'); };
    if (k === 'sekolah' || k === 'tk') {
      const w = Math.min(L, 40); const cy = k === 'tk' ? 2.7 : 3; s.box(0, cy, .75, w, .14, 1.5, k === 'tk' ? '#e2583e' : '#a5442e'); for (let u = -w / 2 + .3; u <= w / 2; u += Math.max(3.4, w / 12)) s.box(u, 0, 1.35, .18, cy, .18, k === 'tk' ? ['#f2b53c', '#3f8f83', '#e2583e'][Math.abs(Math.round(u)) % 3] : '#fffaf0');
      if (k === 'sekolah' && L > 7 && ok(L * .28, 3.4)) s.flag(L * .28, 3.4, 7);
      if (k === 'tk' && room && L > 6) { s.box(-1.6, 0, 3.4, .5, 1.3, .5, '#3f8f83'); s.quad(s.P(-1.35, 1.3, 3.15), s.P(-1.35, 1.3, 3.65), s.P(.7, .1, 3.65), s.P(.7, .1, 3.15), col('#f2b53c')); }
    } else if (k === 'kantor' || k === 'kampus' || k === 'stasiun') {
      if (L > 5) porch(Math.min(L * .6, k === 'stasiun' ? 14 : 8), 2.6, 3.1, k === 'stasiun' ? '#8a4a38' : '#a5442e'); if (k !== 'stasiun' && L > 9 && ok(L * .36, 3.6)) s.flag(L * .36, 3.6, 8);
    } else if (k === 'masjid') {
      const R = Math.max(1.1, Math.min(5, big * .28)), hj = r < .5 ? '#3f9a6a' : r < .8 ? '#e8b63c' : '#4aa3b5'; sc.lathe(0, 0, [[R * 1.04, top], [R * 1.04, top + R * .4]], '#fffaf0', 16); sc.dome(0, top + R * .4, 0, R, hj); const y = top + R * .4 + R * 1.15; sc.box(0, y - .1, 0, .08, .9, .08, '#f2c14e'); sc.dome(0, y + .5, 0, .2, '#f2c14e');
      if (o.area > 90) { const mu = L / 2 - .7, mh = h + Math.min(9, 4 + big * .35); s.lathe(mu, -.8, [[.85, 0], [.8, mh * .62], [1.15, mh * .64], [1.15, mh * .68], [.62, mh * .69], [.58, mh]], '#fffaf0', 12); s.dome(mu, mh, -.8, .82, hj, 1.5); s.box(mu, mh + 1.1, -.8, .06, .8, .06, '#f2c14e'); }
      if (room && L > 5) porch(Math.min(5, L * .5), 2, 2.9, hj, '#fffaf0', .8);
    } else if (k === 'gereja') {
      const tw = Math.min(3.2, L * .4), th = top + 2.6, u0 = L > 10 ? L / 2 - tw / 2 : 0, w0 = L > 10 ? -.1 : -tw * .4 - .1, hw = tw / 2 + .2, hd = tw * .4 + .2; // a corner tower on wide fronts, else behind the wall so the name stays readable
      s.box(u0, 0, w0, tw, th, tw * .8, cols[0]); const q = [[-hw, hd], [hw, hd], [hw, -hd], [-hw, -hd]], A = s.P(u0, th + 2.6, w0); for (let i = 0; i < 4; i++) { const a = q[i], c = q[(i + 1) % 4]; s.quad(s.P(u0 + a[0], th, w0 + a[1]), s.P(u0 + c[0], th, w0 + c[1]), A, A, col('#8a4a38')); }
      cross(s, u0, th + 2.5, w0, 1.9, '#fffaf0', .18); if (L > 10) s.box(u0, 3, w0 + tw * .4 + .04, .9, 2, .1, '#5fb0a0');
    } else if (k === 'klenteng') {
      porch(Math.min(L * .8, 9), 2.4, 3, '#e8a22a', '#c8322c', 1.3); for (const u of [-1, 1]) { const x = u * Math.min(L * .4, 4.4); s.box(x, 3.5, 2.4, .16, .8, .16, '#f2c14e'); s.dome(x * .5, 2.35, 2.4, .32, '#e2392e', 1.2); }
    } else if (k === 'pura') { // candi bentar: the split gate
      const w0 = ok(0, 4) ? 4 : 1.2; for (const u of [-1, 1]) for (const [x, y, ww] of [[1.7, 0, 1.6], [1.55, 1.5, 1.25], [1.4, 2.8, .95], [1.27, 3.9, .65], [1.12, 4.7, .35]]) s.box(u * x, y, w0, ww, 1.5, 1.1 - y * .1, y % 3 ? '#c8693c' : '#b9582f');
    } else if (k === 'rs') {
      parapet('#ffffff', 1); s.box(0, h + .1, .3, 2.5, 2.5, .3, '#ffffff'); s.box(0, h + 1.12, .48, 1.8, .5, .12, '#2f9d6a'); s.box(0, h + .47, .48, .5, 1.8, .12, '#2f9d6a'); const w = Math.min(L * .5, 7), ky = h < 5.5 ? 2.35 : 3.1; /* low building: the name board hangs at 2.7, keep the canopy under it */ s.box(0, ky, room ? 1.6 : .6, w, .3, room ? 3.2 : 1.2, '#2f9d6a'); if (room) for (const u of [-1, 1]) s.box(u * (w / 2 - .3), 0, 2.9, .24, ky, .24, '#ffffff');
    } else if (k === 'mall') {
      parapet('#e2583e', 1.6);  s.box(0, 3.9, room ? 2 : .7, Math.min(L * .5, 14), .4, room ? 4 : 1.4, '#f2c14e'); for (const [u, w] of [[-.22, -.1], [.2, .12], [.02, -.24]]) sc.box(u * o.lu * .7, h + .25, w * o.lw, 3, 1.6, 2.4, '#b9c2c4');
      if (room) for (const u of [-1, 1]) s.box(u * (Math.min(L * .5, 14) / 2 - .5), 0, 3.6, .5, 3.9, .5, '#fffaf0');
    } else if (k === 'pasar') {
      for (let u = -L / 2 + 1.8, i = 0; u < L / 2 - 1 && i < 14; u += 3.4, i++) { const c = ['#e2583e', '#2f7f79', '#f2b53c', '#5a8fd0'][i % 4]; s.awning(u, 2.7, 3.1, 1.5, .5, c); if (ok(u, 1.5)) { s.box(u, 0, 1, 2.4, .75, .9, '#b9713f'); for (let q = 0; q < 5; q++) s.dome(u - .95 + q * .47, .75, 1, .22, ['#e2583e', '#7cbc48', '#f2b53c', '#a55a90', '#f08a3c'][(q + i) % 5], .8); } }
    } else if (k === 'hotel') {
      parapet('#c8693c', .8); const u = -L / 2 + .7; s.box(u, Math.max(3, h * .35), .65, .35, Math.min(h * .7, 7), 1.1, '#b3392c'); s.box(u, Math.max(3, h * .35) - .12, .65, .5, .14, 1.25, '#f2c14e'); if (L > 5) { const w = Math.min(L * .5, 7); const cy = Math.max(2.5, Math.min(3.05, h - 1.5)); s.box(0, cy, room ? 1.5 : .6, w, .26, room ? 3 : 1.2, '#b3392c'); if (room) for (const q of [-1, 1]) s.box(q * (w / 2 - .25), 0, 2.7, .2, cy, .2, '#f2c14e'); }
    } else if (k === 'bank') { const c = ['#1f5fa8', '#e07b2a', '#1f6a8a', '#2f7d5a'][Math.floor(r * 19) % 4]; parapet(c, 1); s.box(0, 3, .5, Math.min(L * .9, 12), .35, 1, c); if (L > 6) s.box(L / 2 - 1, 0, .55, 1.1, 2.4, 1, c);
    } else if (k === 'minimarket') { const [a, c] = r < .5 ? ['#1f5fa8', '#f2b53c'] : ['#d9382c', '#ffd34a']; const w = Math.min(L, 16); s.box(0, h - .1, .12, w, .5, .4, a); s.box(0, h + .4, .12, w, .28, .4, c); s.box(0, h + .68, .12, w, .28, .4, '#ffffff'); s.box(0, 2.55, .6, w * .96, .16, 1.2, a);
    } else if (k === 'resto') { // glass front, red fascia with a yellow line, a canopy over the door
      const w = L; s.box(0, h - .55, .1, w, 1.5, .3, '#c8202a'); s.box(0, h - .68, .12, w, .13, .36, '#ffc52e'); s.box(0, h + .95, .1, w, .1, .4, '#8f141c'); s.box(0, 2.5, .55, 4.6, .14, 1.1, '#ffc52e'); s.box(L * .36, h + .9, -.4, .5, 2.4, .5, '#c8202a'); s.box(L * .36, h + 3.1, -.4, 2.4, 1.2, .4, '#ffc52e'); s.box(L * .36, h + 3.2, -.4, 2.2, 1, .46, '#c8202a');
    } else if (k === 'spbu') { // the canopy over the pumps, only where no road runs
      const far = ok(0, 5) && ok(-5, 6) && ok(5, 6) && ok(0, 8), w = far ? 5.2 : 1.2, dp = far ? 6.4 : 2.2; s.box(0, 4.6, w, 13, .7, dp, '#ffffff'); s.box(0, 4.75, w + dp / 2, 13.1, .35, .08, '#d9382c'); if (far) for (const u of [-4, 4]) { s.box(u, 0, w, .5, 4.6, .5, '#e6eaea'); s.box(u - 1, 0, w, 1.6, .16, 1, '#d8d2c8'); s.box(u - 1, .16, w, .75, 1.5, .55, '#d9382c'); s.box(u - 1, 1.05, w + .29, .5, .4, .03, '#dff3f6'); }
    } else if (k === 'pabrik') {
      if (o.area > 900) { sc.lathe(o.lu * .2, 0, [[1.05, h - .5], [.75, h + 9], [.9, h + 9], [.9, h + 9.5]], '#d8a184', 12); sc.lathe(o.lu * .2, 0, [[.8, h + 7.6], [.79, h + 8.3]], '#ffffff', 12); }
    } else if (k === 'ruko' || k === 'warung') {
      const c = k === 'warung' ? ['#e2583e', '#5da23c', '#f08a3c'][Math.floor(r * 23) % 3] : ['#e2583e', '#2f7f79', '#f2a53c', '#5a8fd0', '#c85a8a'][Math.floor(r * 23) % 5], w = Math.min(L * .96, 18); if (L > 2) s.awning(0, 2.62, w, 1.25, .42, c); if (k === 'ruko' && fl > 1) s.box(0, h, .06, Math.min(L, 24), .55, .22, c);
      if (k === 'warung' && L > 4 && ok(-L * .2, 2.4) && room) { s.box(-L * .2, .42, 1.95, 2, .09, .34, '#b9713f'); for (const q of [-.8, .8]) s.box(-L * .2 + q, 0, 1.95, .08, .42, .28, '#8a5230'); }
      if (k === 'ruko' && r > .45 && L > 4.5) { const u = L * .3; s.box(u, h * .55, .3, .9, .6, .5, '#eef0ee'); s.box(u - .1, h * .55 + .1, .56, .5, .4, .02, '#9aa5a5'); }
    }
    // --- fences for institutional buildings ---
    if ((k === 'sekolah' || k === 'kampus' || k === 'kantor' || k === 'rs' || k === 'tk') && o.area > 50) {
      const spd = 1.5, fh = k === 'rs' ? 1.6 : 1.2, ft = 0.22, gw = k === 'tk' ? 2 : 3;
      const fpd = k === 'sekolah' || k === 'tk' ? 4 : k === 'kampus' || k === 'kantor' ? 3.5 : 2.5;
      const fc = k === 'rs' ? '#c8bfb4' : '#d4cbbf', pc = k === 'rs' ? '#e8ddd0' : '#c0b4a4';
      let bU0 = -L / 2, bU1 = L / 2, bW0 = 0;
      for (let i = 0; i < n; i++) { const dx = p[i * 2] - mid[0], dz = p[i * 2 + 1] - mid[1]; bU0 = Math.min(bU0, dx * t[0] + dz * t[1]); bU1 = Math.max(bU1, dx * t[0] + dz * t[1]); bW0 = Math.min(bW0, dx * nn[0] + dz * nn[1]); }
      bW0 = Math.max(bW0, -Math.max(L * .5, 8));
      const fu0 = bU0 - spd, fu1 = bU1 + spd, fw0 = bW0 - spd;
      // front line: the deepest one that is mostly clear of the road. A gang right at the door leaves only a strip along the wall, and that still gets a fence.
      const okF = (u, w) => { const q = s.P(u, 0, w); return free(q[0], q[2], .2); };
      const share = (w) => { let a = 0, c = 0; for (let u = fu0; u <= fu1; u += 1.5) { c++; if (okF(u, w)) a++; } return a / (c || 1); };
      let fw1 = .45, bs = 0; for (const w of [fpd, spd + .5, 1, .45]) { const q = share(w); if (q > bs) { bs = q; fw1 = w; } if (q >= .75) break; }
      if (ok(0, fw0)) s.box((fu0 + fu1) / 2, 0, fw0, fu1 - fu0, fh, ft, fc);
      if (ok(fu0, (fw0 + fw1) / 2)) s.box(fu0, 0, (fw0 + fw1) / 2, ft, fh, fw1 - fw0, fc);
      if (ok(fu1, (fw0 + fw1) / 2)) s.box(fu1, 0, (fw0 + fw1) / 2, ft, fh, fw1 - fw0, fc);
      if (bs > .1) {
        let gc = 0; if (!okF(0, fw1)) { let bd = 1e9; for (let u = fu0 + gw; u <= fu1 - gw; u += .75) if (Math.abs(u) < bd && okF(u, fw1)) { bd = Math.abs(u); gc = u; } } // the gate opens in front of the door, or as near to it as the road allows
        const gl = gc - gw / 2, gr = gc + gw / 2;
        const rail = (u0, u1) => { // wall pieces between road mouths, with a post every few metres
          const c = Math.max(1, Math.round((u1 - u0) / 1.2)), du = (u1 - u0) / c; let from = null; if (u1 - u0 < .5) return;
          for (let q = 0; q <= c; q++) { const u = u0 + q * du, on = okF(u, fw1); if (on && from === null) from = u; if (from !== null && (!on || q === c)) { const to = on ? u : u - du; if (to - from > .4) { s.box((from + to) / 2, 0, fw1, to - from, fh, ft, fc); for (let v = from; v <= to + .01; v += Math.max(2.4, (to - from) / 12)) s.box(v, 0, fw1, .3, fh + .22, .3, pc); } from = null; } }
        };
        rail(fu0, gl); rail(gr, fu1);
        for (const u of [gl, gr]) { s.box(u, 0, fw1, .42, fh + .7, .42, pc); s.box(u, fh + .7, fw1, .56, .14, .56, '#fffaf0'); }
        for (let q = 0; q < 6; q++) s.box(gl - .3 - q * .3, .12, fw1 + .24, .06, fh, .06, '#5a6470'); s.box(gl - 1.05, fh, fw1 + .24, 1.7, .07, .07, '#5a6470'); s.box(gl - 1.05, .12, fw1 + .24, 1.7, .07, .07, '#5a6470'); // sliding gate, open
      }
    }
    return top;
  };
  D.buffers = (GeoBuf) => ({ gwall: new GeoBuf(), gpart: new GeoBuf() });
  return D;
}
