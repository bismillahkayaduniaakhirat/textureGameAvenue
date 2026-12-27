/* =========================================================
   Dolan Kediri - pejalan: walkers that keep to the pavement.
   A walker follows one side of a street from point to point and turns the corner along the same block, so it never has to
   cross. When it does cross, it is at the mouth of a junction: it stops at the kerb, looks both ways, waits for a gap,
   then walks straight over, and the traffic lets it finish (P.nyebrang).
   Road classes: 0-3 main roads, 4-5 residential streets, 6+ alleys and paths.
   ========================================================= */
export function createPejalan(d) {
  const { PAV, ADJ, EDGES, vx, vz, freeAt, onRoad, edgesNear, bridgeHalfWidth, brwOuter, lalin, player, angLerp, terlihat, bebas } = d;
  const CELL = 24, HASH = new Map(), W = { nyebrang: new Set() }; let done = 0;
  const { abs, hypot, floor, random, min, max, sin, cos, atan2, ceil, sign } = Math;

  // street segments by cell; the graph grows once when the streamed city loads
  function sync() {
    for (; done < EDGES.length; done++) {
      const e = EDGES[done], ax = vx(e.a), az = vz(e.a), bx = vx(e.b), bz = vz(e.b), n = ceil(e.L / 8), seen = new Set(), R = e.w / 2 + 1;
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
        for (const ox of [-R, R]) for (const oz of [-R, R]) { const k = `${floor((x + ox) / CELL)},${floor((z + oz) / CELL)}`; if (seen.has(k)) continue; seen.add(k); let a = HASH.get(k); if (!a) HASH.set(k, a = []); a.push(e); }
      }
    }
  }
  const at = (x, z) => HASH.get(`${floor(x / CELL)},${floor(z / CELL)}`) || [];
  function onStreet(x, z, maxC, kecuali = null, tepi = 0.25) { // on the asphalt of a street of class <= maxC
    for (const e of at(x, z)) {
      if (e.c > maxC || e === kecuali) continue; const ax = vx(e.a), az = vz(e.a), dx = vx(e.b) - ax, dz = vz(e.b) - az, t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (e.L * e.L)));
      if (hypot(x - ax - dx * t, z - az - dz * t) < e.w / 2 + tepi) return true;
    }
    return false;
  }
  function crossing(x0, z0, x1, z1) { // streets whose centre line the straight walk cuts: { n, w, main }
    const L = hypot(x1 - x0, z1 - z0), n = max(1, ceil(L / 8)), S = new Set(), o = { n: 0, w: 0, main: 0, serong: 0 };
    for (let i = 0; i <= n; i++) for (const e of at(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) if (e.c <= 5) S.add(e);
    const side = (ax, az, bx, bz, px, pz) => (bx - ax) * (pz - az) - (bz - az) * (px - ax);
    for (const e of S) {
      const ax = vx(e.a), az = vz(e.a), bx = vx(e.b), bz = vz(e.b);
      if (side(ax, az, bx, bz, x0, z0) * side(ax, az, bx, bz, x1, z1) < 0 && side(x0, z0, x1, z1, ax, az) * side(x0, z0, x1, z1, bx, bz) <= 0) { o.n++; o.w += e.w; o.serong = max(o.serong, abs((bx - ax) * (x1 - x0) + (bz - az) * (z1 - z0)) / (e.L * (L || 1)) * (e.c <= 3 ? 1.35 : 1)); if (e.c <= 3) o.main++; }
    }
    return o;
  }

  const lajur = (e) => (e.c <= 3 ? [e.w / 2 + 0.95, e.w / 2 + PAV(e.c) - 0.35] : [e.w / 2 + 0.6, e.w / 2 + PAV(e.c) - 0.3]); // the walking lane: between the poles at the kerb and the walls
  // places for the feet beside street e, s metres from node `from`: [distance from the centre line, x, z, cost]; side 1 = left of the walking direction
  function spots(e, from, side, s, own) {
    const to = e.a === from ? e.b : e.a, ax = vx(from), az = vz(from), dx = (vx(to) - ax) / e.L, dz = (vz(to) - az) / e.L;
    const pos = (q) => [ax + dx * s + dz * side * q, az + dz * s - dx * side * q], [cx, cz] = pos(0), hw = bridgeHalfWidth(cx, cz), out = [];
    if (hw) { const q = max(1, hw - 1), a = pos(q), p = brwOuter(a[0], a[1]) || a; return [[q, p[0], p[1], 0]]; }                       // bridge: along the railing
    if (e.c >= 6) { for (const q of [e.w / 2 - 0.5, 0.6, 0]) { const p = pos(q); if (freeAt(p[0], p[1], 0.3) && !onStreet(p[0], p[1], 5)) out.push([q, p[0], p[1], abs(q - 0.6)]); } return out; }
    const [a, b] = lajur(e); for (let i = 0, n = e.c <= 3 ? 4 : 2; i <= n; i++) { const q = a + (b - a) * i / n, p = pos(q); if (freeAt(p[0], p[1], 0.22) && !onStreet(p[0], p[1], 5)) out.push([q, p[0], p[1], abs(q - a - (b - a) * (own + 0.2) / 0.9) * 0.5]); }
    return out;
  }
  // the whole stretch is planned at once: of all free places, the line with the fewest sideways steps
  function path(e, from, side, own, q0 = null) {
    // an obstacle ends the path: nobody walks through it (the mouth of a side street at either end does not count)
    const rows = []; let s = min(1, e.L / 2); for (; s <= e.L; s += 1.5) { const r = spots(e, from, side, s, own); if (r.length) rows.push(r.map((o) => ({ o, c: 0, b: null }))); else if (rows.length) break; else if (s > 11) return []; }
    rows.forEach((r, i) => { for (const k of r) { if (!i) k.c = k.o[3] + (q0 == null ? 0 : (k.o[0] - q0) ** 2 * 3); else { k.c = Infinity; for (const l of rows[i - 1]) { const c = l.c + (k.o[0] - l.o[0]) ** 2 * 6 + abs(k.o[0] - l.o[0]) * 2; if (c < k.c) { k.c = c; k.b = l; } } k.c += k.o[3]; } } });
    if (!rows.length) return []; let k = rows.at(-1).reduce((a, b) => (b.c < a.c ? b : a)); const out = []; for (; k; k = k.b) out.unshift([k.o[1], k.o[2], k.o[0]]);
    out.buntu = s < e.L - 11; return out;
  }

  // the next street at the end of this one, in the order a walker on this side meets them
  function choices(n) {
    const node = n.e.a === n.from ? n.e.b : n.e.a, ix = vx(node) - vx(n.from), iz = vz(node) - vz(n.from), list = [];
    for (const e of ADJ[node]) { if (e === n.e || e.c > 7) continue; const to = e.a === node ? e.b : e.a, ox = vx(to) - vx(node), oz = vz(to) - vz(node); list.push([atan2(ox * iz - oz * ix, ox * ix + oz * iz) * n.side, e]); }
    return { node, list: list.sort((a, b) => b[0] - a[0]).map((q) => q[1]) };
  }
  const reach = (n, p) => { const D = hypot(p[0] - n.x, p[1] - n.z); if (D > 24) return false; const c = crossing(n.x, n.z, p[0], p[1]); return boleh(c); };
  const boleh = (c) => c.main <= 1 && c.w <= 13 && c.n <= 2 && c.serong < 0.55; // one street at a time, and straight across
  function follow(n) {
    let { node, list } = choices(n), i = 0;
    // mostly around the corner on the same block; now and then over the side street and on
    while (i < list.length - 1 && random() > (list[i].c >= 6 ? 0.2 : list[i].c >= 4 ? 0.5 : 0.75)) i++;
    for (const e of [...list.slice(i), ...list.slice(0, i).reverse()]) {
      let f = node, q = e;
      for (let k = 0; k < 4; k++) { // very short links inside a junction hold no pavement: look past them
        const pts = path(q, f, n.side, n.own, n.q);
        while (pts.length > 1 && hypot(pts[1][0] - n.x, pts[1][1] - n.z) < hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) + 0.3) pts.shift(); // inside of a bend: skip what is already behind
        if (pts.length) { if (!reach(n, pts[0])) break; n.lama = { e: n.e, from: n.from, side: n.side, pts: n.pts }; n.e = q; n.from = f; n.pts = pts; n.i = 0; return true; }
        if (q.L > 12) break; const h = { e: q, from: f, side: n.side }, c = choices(h); if (!c.list.length) break; f = c.node; q = c.list[0];
      }
    }
    return false;
  }
  function back(n) { // same pavement, other way
    const L = n.lama; n.wait = 0;
    if (!n.i && L) { // still before (or on) the crossing to a new street: back along the pavement they came from
      n.e = L.e; n.from = L.e.a === L.from ? L.e.b : L.e.a; n.side = -L.side; n.pts = L.pts.slice().reverse(); n.lama = null; n.turns = (n.turns || 0) + 1; n.rest = 0;
      if (n.over) n.over = n.pts[0]; return; // turned round on the asphalt: the traffic keeps the way back free
    }
    n.from = n.e.a === n.from ? n.e.b : n.e.a; n.side = -n.side; n.pts = n.pts.slice(0, n.i).reverse(); n.i = min(1, max(0, n.pts.length - 1)); n.turns = (n.turns || 0) + 1; n.rest = 1.2 + random() * 1.5; // stops, looks around, turns back
    if (n.over) { n.rest = 0; n.over = n.pts[n.i] || null; if (!n.over) W.nyebrang.delete(n); }
    if (n.turns > 2) { n.rest = 6 + random() * 6; n.turns = 0; if (!terlihat(n.x, n.z)) n.x = null; }
  }

  W.spawn = (n, r0, r1, bebas = false) => {
    sync(); const pool = edgesNear(6, r0, r1); if (!pool.length) return false;
    for (let t = 0; t < 12; t++) {
      const e = pool[floor(random() * pool.length)]; if (e.c >= 6 && random() < 0.7) continue;
      const from = random() < 0.5 ? e.a : e.b, side = random() < 0.5 ? 1 : -1, own = random() * 0.9 - 0.2, pts = path(e, from, side, own); if (pts.length < 2) continue;
      const i = floor(random() * (pts.length - 1)); if (!bebas && terlihat(pts[i][0], pts[i][1])) continue; // never appears before the player's eyes
      Object.assign(n, { e, from, side, own, pts, i: i + 1, x: pts[i][0], z: pts[i][1], h: atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), v: n.spd, wait: 0, over: null, ok: -1, rest: 0, turns: 0, q: pts[i][2] }); W.nyebrang.delete(n); return true;
    }
    return false;
  };
  const clear = (n, p) => { // no vehicle reaches the walk within the time it takes
    const L = hypot(p[0] - n.x, p[1] - n.z), T = L / (n.spd * 1.3) + 0.8, ux = (p[0] - n.x) / (L || 1), uz = (p[1] - n.z) / (L || 1);
    for (const o of lalin()) {
      if (o.x == null || hypot(o.x - n.x, o.z - n.z) > 60) continue; const v = max(o.v ?? o.spd, o.spd * 0.5);
      for (let t = 0; t <= T; t += 0.4) { const x = o.x + sin(o.h ?? 0) * v * t - n.x, z = o.z + cos(o.h ?? 0) * v * t - n.z, a = max(0, min(L, x * ux + z * uz)); if (hypot(x - ux * a, z - uz * a) < 2.4) return false; }
    }
    return true;
  };

  const potong = (n, p) => { const k = ceil(hypot(p[0] - n.x, p[1] - n.z)); for (let i = 1; i < k; i++) if (onStreet(n.x + (p[0] - n.x) * i / k, n.z + (p[1] - n.z) * i / k, 5, null, -0.8)) return true; return false; }; // cuts a corner over the asphalt: that is a crossing too
  const terhalang = (n, tepi = 0.3) => { // a vehicle right in front of the feet: wait for it to pass
    const x = n.x + sin(n.h) * 0.8, z = n.z + cos(n.h) * 0.8;
    for (const o of lalin()) { if (o.x == null || abs(o.x - x) > 4 || abs(o.z - z) > 4) continue; const dx = x - o.x, dz = z - o.z, s = sin(o.h), c = cos(o.h); if (abs(dx * s + dz * c) < o.hl + tepi && abs(dx * c - dz * s) < max(o.hw, o.bw || 0) + tepi) return true; }
    return false;
  };

  // someone standing so close to a vehicle's line that it has to stop: one or two steps back, away from it. True while stepping
  function minggir(n, dt) {
    let bx = 0, bz = 0, bd = 9;
    for (const o of lalin()) {
      if (!o.P || o.x == null || abs(o.x - n.x) > 25 || abs(o.z - n.z) > 25) continue; const W = max(o.hw, o.bw || 0), R = W + 0.45;
      for (let i = max(0, o.i0), S = o.s + o.hl + 8; i < o.P.length && o.P[i].d < S; i++) { const dx = n.x - o.P[i].x, dz = n.z - o.P[i].z; if (abs(dx) > R || abs(dz) > R) continue; const D = hypot(dx, dz); if (D < R && D - W < bd) { bd = D - W; bx = dx / (D || 1); bz = dz / (D || 1); } }
    }
    if (bd > 8) { n.dempet = 0; return false; }
    n.dempet = (n.dempet || 0) + dt; const q = 0.9 * dt, diAspal = onStreet(n.x, n.z, 5, null, 0);
    for (const t of [0, 0.7, -0.7, 1.3, -1.3]) { // straight back, else slantwise
      const x = n.x + (bx * cos(t) + bz * sin(t)) * q, z = n.z + (bz * cos(t) - bx * sin(t)) * q;
      if (!freeAt(x, z, 0.2) || !diAspal && onStreet(x, z, 5, null, 0)) continue; if (n.dempet < 4 && !longgar(n, x, z)) continue; // boxed in for a while: squeezes past the others
      n.x = x; n.z = z; return true;
    }
    return false;
  }

  /* ---------- people are solid ----------
     W.orang = everyone on foot this frame: { x, z, r, v, h, diam, n } (diam = never moves: vendors, mission characters; n = the walker itself). */
  W.orang = []; const DUA = 0.66; // two people stand at least this far apart, centre to centre
  const pijak = (n, x, z) => freeAt(x, z, 0.3) && (n.over || !onStreet(x, z, 3, null, 0) && (n.e.c > 5 || !onStreet(x, z, 5, null, 0) && ditepi(n, x, z)));
  const ditepi = (n, x, z) => { const e = n.e, ax = vx(e.a), az = vz(e.a), dx = vx(e.b) - ax, dz = vz(e.b) - az, q = (u, v) => { const t = max(0, min(1, ((u - ax) * dx + (v - az) * dz) / (e.L * e.L))); return hypot(u - ax - dx * t, v - az - dz * t); }, D = q(x, z); return D < e.w / 2 + PAV(e.c) - 0.1 || D < q(n.x, n.z); }; // stays on the pavement
  const tembok = (n, x, z) => !freeAt(x, z, 0.12) && freeAt(n.x, n.z, 0.12); // that step would enter a wall
  // may this walker step to x,z without coming closer to someone it already touches?
  const longgar = (n, x, z) => { for (const o of W.orang) { if (o.n === n) continue; const ox = o.n ? o.n.x : o.x, oz = o.n ? o.n.z : o.z; if (ox == null) continue; const m = o.r + 0.27, dx = ox - x, dz = oz - z; if (abs(dx) > m || abs(dz) > m) continue; const D = hypot(dx, dz); if (D < m && D < hypot(ox - n.x, oz - n.z)) return false; } return true; };
  // looks ahead: sideways step (left = +1, right = -1) and how much of the speed is left
  function hindar(n) {
    const s = sin(n.h), c = cos(n.h); let geser = 0, laju = 1, dekat = 9;
    for (const o of W.orang) {
      if (o.n === n) continue; const dx = o.x - n.x, dz = o.z - n.z; if (abs(dx) > 3.4 || abs(dz) > 3.4) continue;
      const f = dx * s + dz * c, k = dx * c - dz * s, lebar = DUA + (o.r - 0.33) + 0.12; if (f < 0.05 || f > 3.2 || abs(k) > lebar) continue; // k > 0: the other is on the left
      const searah = o.v * cos(o.h - n.h); if (searah > n.v - 0.05 && f > 0.8) continue; // same way and at least as fast
      if (f < dekat) { dekat = f; const arah = abs(k) < 0.12 ? -1 : -sign(k); geser = arah * min(1, (lebar - abs(k)) * 2.2 + 0.25) * (n.balik > 0 ? -1 : 1); laju = min(laju, max(f - lebar * 0.9 > 0.15 || abs(k) > lebar * 0.8 ? 0.4 : 0.12, min(1, (f - 0.5) / 1.6))); }
    }
    return [geser, laju, dekat];
  }
  // whoever still overlaps is pushed apart; those who never move stay, the others give way
  W.pisah = (dt) => {
    const L = W.orang; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (!a.n && !b.n) continue; let dx = b.x - a.x, dz = b.z - a.z; const m = a.r + b.r; if (abs(dx) > m || abs(dz) > m) continue; let D = hypot(dx, dz); if (D >= m) continue; if (D < 0.01) { dx = 0.01; dz = 0.006; D = 0.0117; }
      const dorong = (o, k, w) => { if (!o.n) return false; const q = min((m - D) * w, max(3, o.dorong || 0) * dt), x = o.x + dx / D * k * q, z = o.z + dz / D * k * q; if (!freeAt(x, z, 0.28) && freeAt(o.x, o.z, 0.28)) return false; if (!o.n.over && onStreet(x, z, 5, null, 0) && !onStreet(o.x, o.z, 5, null, 0)) return false; /* nobody is shoved off the kerb */ o.x = o.n.x = x; o.z = o.n.z = z; return true; };
      const w = a.n && b.n ? 0.5 : 1; const pa = dorong(a, -1, w), pb = dorong(b, 1, w); if (w < 1 && pa !== pb) { D = hypot(b.x - a.x, b.z - a.z); dx = b.x - a.x; dz = b.z - a.z; pa ? dorong(a, -1, 1) : dorong(b, 1, 1); }
    }
  };

  // one frame; returns the walking speed (0 = standing), n.look = head turn while waiting
  W.step = (n, dt) => {
    n.look = 0;
    if (n.rest > 0 && d.rambu?.()?.zona(n.x, n.z, 0.4, true)) n.rest = 0; // never lingers on the rails
    if (!n.over && (n.v || 0) < 0.1 && minggir(n, dt)) { n.v = 0; n.look = 0.4; if (n.wait) n.wait += dt; return 0.6; }
    if (n.rest > 0) { n.rest -= dt; n.v = 0; n.look = sin(n.rest * 1.1) * 0.5; return 0; }
    const palang = d.rambu?.()?.pejalan(n.x, n.z, n.h) || 0; if (palang === 1) { n.v = 0; n.tahan = n.macet = 0; n.look = sin((n.lihat = (n.lihat || 0) + dt) * 0.9) * 0.8; return 0; } // the barrier is down: wait for the train
    let p = n.pts[n.i];
    if (!p || hypot(p[0] - n.x, p[1] - n.z) < (n.sesak > 0 ? 1.3 : n.over ? 0.45 : 0.9)) {
      if (n.over) { W.nyebrang.delete(n); n.over = null; }
      if (p) { n.q = p[2] ?? n.q; n.i++; if (n.i > 4) n.turns = 0; if (random() < 0.006) { n.rest = 2 + random() * 3; return 0; } }
      if (n.i >= n.pts.length && (n.pts.buntu || !follow(n))) back(n);
      if (n.x == null) return 0;
      p = n.pts[n.i]; if (!p) { n.x = null; return 0; }
      const c = crossing(n.x, n.z, p[0], p[1]);
      if (n.i && (!boleh(c) || hypot(p[0] - n.x, p[1] - n.z) > 24)) { back(n); p = n.pts[n.i]; if (!p) { n.x = null; return 0; } }
      else if (c.n || potong(n, p)) {
        let r = 0; for (const o of W.orang) if (o.n && o.n !== n && o.n.wait > 0 && hypot(o.x - n.x, o.z - n.z) < 3.5) r++;
        if (r > 2) { back(n); return 0; } // already full at this kerb: another way round
        n.wait = 0.001; n.sabar = 16 + random() * 10;
      }
    }
    const want = atan2(p[0] - n.x, p[1] - n.z); n.h = angLerp(n.h, want, min(1, 7 * dt));
    if (n.wait > 0) { // at the kerb
      n.wait += dt; n.v = 0; n.look = sin(n.wait * 2.6) * 0.95;
      if (n.wait > 1.3 && bebas(n.x, n.z, p[0], p[1]) && (n.wait > 9 || clear(n, p))) { n.wait = 0; n.over = p; W.nyebrang.add(n); }
      else if (n.wait > n.sabar) back(n); // nobody lets them pass: gives up and walks back
      return 0;
    }
    if (n.over && terhalang(n, 0.05)) { n.v = 0; n.tahan = (n.tahan || 0) + dt; if (n.tahan > 4) { n.tahan = 0; back(n); } return 0; } // never into the side of a vehicle
    if (!n.over && terhalang(n)) { n.v = 0; n.tahan = (n.tahan || 0) + dt; if (n.tahan > 2) { n.tahan = 0; back(n); n.rest = 0; } return 0; } // still blocked: turn round, so neither waits for the other
    n.tahan = 0;
    const [geser, laju] = hindar(n); n.sesak = geser ? 0.6 : max(0, (n.sesak || 0) - dt); n.balik = max(0, (n.balik || 0) - dt); n.ge = (n.ge || 0) + (geser - (n.ge || 0)) * min(1, 6 * dt);
    n.v += (n.spd * (n.over || palang === 2 ? 1.3 : 1) * laju - n.v) * min(1, 5 * dt);
    if (abs(n.ge) > 0.02) { // side step, body still facing the way it goes
      const q = n.ge * 0.75 * dt, x = n.x + cos(n.h) * q, z = n.z - sin(n.h) * q; if (pijak(n, x, z) && longgar(n, x, z)) { n.x = x; n.z = z; } else if (!n.balik) { n.balik = 1.6; n.ge = 0; }
    }
    if (n.mentok || laju < 0.3 && n.v < 0.35 && !n.over) { n.macet = (n.macet || 0) + dt; if (n.macet > 3) { n.macet = 0; back(n); n.rest = 0; } } else n.macet = max(0, (n.macet || 0) - dt);
    const L = hypot(p[0] - n.x, p[1] - n.z), m = min(L, n.v * dt); const lurus = n.over || abs(atan2(sin(want - n.h), cos(want - n.h))) > 1; // walks where it faces: corners become curves
    const dx = (lurus ? (p[0] - n.x) / L : sin(n.h)) * m, dz = (lurus ? (p[1] - n.z) / L : cos(n.h)) * m; n.mentok = false;
    if (tembok(n, n.x + dx, n.z + dz)) { n.mentok = true; n.v = 0; return 0; }
    if (longgar(n, n.x + dx, n.z + dz)) { n.x += dx; n.z += dz; return n.v; }
    for (const k of n.balik > 0 ? [-1, 1] : [1, -1]) { const x = n.x + dz * k * 0.8, z = n.z - dx * k * 0.8; if (pijak(n, x, z) && longgar(n, x, z)) { n.x = x; n.z = z; return n.v * 0.8; } } // slips past
    n.mentok = true; n.v = 0; return 0;
  };
  W.crossing = crossing; W.onStreet = (x, z, c) => { sync(); return onStreet(x, z, c); };
  return W;
}
