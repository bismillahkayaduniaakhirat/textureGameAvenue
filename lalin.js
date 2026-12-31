/* =========================================================
   Dolan Kediri - lalin: traffic that cannot drive through itself.
   Every vehicle follows a line laid out ahead of it: the lane, then a curve through the junction, then the next lane.
   It may only drive on the piece of that line it has claimed. A claim always covers the stopping distance, never touches
   another vehicle's claim, and never ends inside a junction: a vehicle enters only when it can also leave.
   ========================================================= */
export function createLalin(d) {
  const { ADJ, vx, vz, edgesNear, owOK, owStart, terlihat, player, penghalang, penyeberang, warga, rambu } = d;
  const { abs, hypot, floor, random, min, max, sin, cos, atan2, sqrt } = Math;
  let garisHenti = [], pemilik = null; // stop lines at signals and level crossings (rambu.js); whoever holds the point just asked for
  let halang = []; // everything standing or driven outside this traffic, as circles { x, z, r, v }
  const SP = 0.7, REM = 4, GAS = 2.2, semua = [], L = { semua }; // SP: metres between points, REM: comfortable braking
  const lanjut = (n) => ADJ[n].filter((e) => e.c <= 5);
  const radius = (n) => { let r = 0; for (const e of lanjut(n)) r = max(r, e.w / 2); return r + 2; };

  /* ---------- the line ahead ---------- */
  function titik(a, x, z, j) {
    j = j || !!rambu()?.zona(x, z); // the rails: a claim never ends there
    const q = a.P.at(-1); if (q) { const D = hypot(x - q.x, z - q.z); if (D < 0.05) return; a.P.push({ x, z, j, d: q.d + D, vm: null }); } else a.P.push({ x, z, j, d: 0, vm: null });
  }
  function garis(a, x0, z0, x1, z1, j) { const n = max(1, Math.round(hypot(x1 - x0, z1 - z0) / SP)); for (let i = 0; i <= n; i++) titik(a, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, j || a.J.some((q) => hypot(x0 + (x1 - x0) * i / n - q[0], z0 + (z1 - z0) * i / n - q[1]) < q[2])); }
  function jalur(e, from) { // the lane of edge e: start, end, direction. Indonesia keeps left
    const to = e.a === from ? e.b : e.a, dx = (vx(to) - vx(from)) / e.L, dz = (vz(to) - vz(from)) / e.L, off = e.w / 4;
    const potong = (n) => (lanjut(n).length > 2 ? min(e.L * 0.45, radius(n)) : min(e.L * 0.45, 4)), s0 = potong(from), s1 = e.L - potong(to);
    const at = (s) => [vx(from) + dx * s + dz * off, vz(from) + dz * s - dx * off]; return { to, dx, dz, a: at(s0), b: at(s1), len: s1 - s0 };
  }
  function pilih(a, node, g) {
    const semuaE = ADJ[node].filter((e) => e !== a.e && e.c <= a.maxC); let o = semuaE.filter((e) => owOK(a, e, node)); if (!o.length) o = semuaE; if (!o.length) return a.e;
    const w = o.map((e) => { const t = e.a === node ? e.b : e.a, c = ((vx(t) - vx(node)) * g.dx + (vz(t) - vz(node)) * g.dz) / e.L; return c > 0.7 ? 3 : c > -0.5 ? 1 : 0.02; }); // mostly straight on, hardly ever a hairpin
    let r = random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o.at(-1);
  }
  function sambung(a) { // curve through the node, then the lane of the next edge
    const g = a.arah, node = g.to, e = pilih(a, node, g), h = jalur(e, node), simpang = lanjut(node).length > 2 || e === a.e;
    if (simpang) { const q = [vx(node), vz(node), radius(node)]; a.J.push(q); if (a.J.length > 4) a.J.shift(); for (let i = a.P.length - 1; i >= 0 && i > a.P.length - 40; i--) if (hypot(a.P[i].x - q[0], a.P[i].z - q[1]) < q[2]) a.P[i].j = true; }
    const A = a.P.at(-1), B = h.a, D = hypot(B[0] - A.x, B[1] - A.z), k = D * (e === a.e ? 0.9 : 0.39), n = max(2, Math.ceil(D * 1.15 / SP)), c1 = [A.x + g.dx * k, A.z + g.dz * k], c2 = [B[0] - h.dx * k, B[1] - h.dz * k];
    for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; titik(a, p * A.x + q * c1[0] + r * c2[0] + s * B[0], p * A.z + q * c1[1] + r * c2[1] + s * B[1], simpang); }
    a.e = e; a.from = node; a.arah = h; garis(a, h.a[0], h.a[1], h.b[0], h.b[1], simpang && h.len < 7);
    for (let i = max(3, a.P.length - 90); i < a.P.length - 3; i++) { // speed a turn allows
      const p = a.P[i]; if (p.vm != null) continue; const o = a.P[i - 3], q = a.P[i + 3], a0 = atan2(p.x - o.x, p.z - o.z), a1 = atan2(q.x - p.x, q.z - p.z), t = abs(atan2(sin(a1 - a0), cos(a1 - a0)));
      p.vm = max(2.2, sqrt(2.6 * ((q.d - o.d) / 2) / max(t, 0.005)));
    }
  }
  const cari = (a, s) => { let i = 0, j = a.P.length - 1; while (i < j) { const m = (i + j) >> 1; if (a.P[m].d < s) i = m + 1; else j = m; } return i; }; // first point at or beyond s
  function di(a, s) { const i = max(1, cari(a, s)), p = a.P[i - 1], q = a.P[i], t = max(0, min(1, (s - p.d) / (q.d - p.d || 1))); return [p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t]; }
  function pose(a, dt = 0) { const f = di(a, a.s + a.as), r = di(a, a.s - a.as); a.x = (f[0] + r[0]) / 2 + a.gx; a.z = (f[1] + r[1]) / 2 + a.gz; const h = atan2(f[0] - r[0], f[1] - r[1]); a.h = a.h == null || !dt ? h : a.h + atan2(sin(h - a.h), cos(h - a.h)) * min(1, dt * 14); }

  L.dorong = (a, x, z) => { // a heavier vehicle pushes this one out of its line (gx, gz) and stops it; false when there is a wall behind it, or it has been pushed far enough
    if (hypot(a.gx + x, a.gz + z) > 8 || !d.freeAt(a.x + x, a.z + z, a.hw)) return false;
    a.gx += x; a.gz += z; a.x += x; a.z += z; a.v = 0; return true;
  };

  /* ---------- claims ---------- */
  const dekat = (a, R) => semua.filter((o) => o !== a && o.P && hypot(o.x - a.x, o.z - a.z) < R);
  let sekitar = []; // the obstacles near the vehicle being moved now
  const kenaHalang = (a, p) => { for (const o of sekitar) { const x = o.x - p.x, z = o.z - p.z, R = a.hw + o.r + 0.35; if (x * x + z * z < R * R) return true; } return false; };
  function dipakai(a, p, near) { // point p belongs to someone else
    pemilik = null;
    for (const o of near) { const R = a.hw + o.hw + (p.j ? 0.6 : 0.35), R2 = R * R, ux = o.x - p.x, uz = o.z - p.z, U = o.P[o.i1].d - o.s + o.hl + R + 4; if (ux * ux + uz * uz > U * U) continue; /* its claimed piece cannot reach this far */ for (let i = o.i0; i <= o.i1; i++) { const q = o.P[i], x = q.x - p.x, z = q.z - p.z; if (x * x + z * z < R2) { pemilik = o; return true; } } }
    if (kenaHalang(a, p)) return true;
    for (const n of penyeberang()) if (n.over && ruas(p.x, p.z, n.x, n.z, n.over[0], n.over[1]) < a.hw + 0.8) return true;
    return false;
  }
  // traffic on a main road claims the junction so early that a side street would never get in: whoever has waited long asks for a turn, for a limited time
  function minta(a, i) { if (a.macet % 20 < 8 || a.macet < 12) return; a.minta = []; for (let j = false; i < a.P.length && a.P[i].d < a.s + a.hl + 45 && (a.P[i].j || !j); i++) if (a.P[i].j) { j = true; a.minta.push(a.P[i]); } }
  function dimintai(a, i, near) { // the way through this junction, from point i on, crosses one that is asked for
    if (a.P[a.i1].j) return false; // already in it: drives on and clears it
    for (const o of near) { if (!o.minta || o.macet <= a.macet) continue; const R = a.hw + o.hw + 0.6; for (let k = i; k < a.P.length && a.P[k].j; k++) for (const q of o.minta) if (abs(q.x - a.P[k].x) < R && hypot(q.x - a.P[k].x, q.z - a.P[k].z) < R) return true; }
    return false;
  }
  function tertahan(p, q) { // the step p -> q passes a closed stop line
    for (const s of garisHenti) { if (s.buka) continue; const u = (p.x - s.x) * s.dx + (p.z - s.z) * s.dz; if (u >= 0 || u < -3) continue; if ((q.x - s.x) * s.dx + (q.z - s.z) * s.dz >= 0 && abs((q.x - s.x) * s.dz - (q.z - s.z) * s.dx) < s.hw) return true; }
    return false;
  }
  function ruas(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hypot(x - ax - dx * t, z - az - dz * t); }
  L.bebas = (x0, z0, x1, z1) => { // may someone walk here now? not over a piece a vehicle is already committed to
    for (const o of semua) { if (!o.P || hypot(o.x - x0, o.z - z0) > 60) continue; for (let i = o.i0; i <= o.i1; i++) if (ruas(o.P[i].x, o.P[i].z, x0, z0, x1, z1) < o.hw + 0.9) return false; }
    return true;
  };

  L.tambah = (a, { hl, hw, bw = hw, maxC, r0, r1, far }) => { Object.assign(a, { hl, hw, bw, maxC, r0, r1, far, as: max(hl * 0.6, min(1, hl * 0.9)), v: 0, ac: 0, rg: null, macet: 0, x: null, P: null, coba: 0, gx: 0, gz: 0 }); semua.push(a); };
  function mulai(a, bebas) {
    const pool = edgesNear(a.maxC, bebas ? 8 : a.r0, a.r1); if (!pool.length) return false;
    for (let t = 0; t < 10; t++) {
      const e = pool[floor(random() * pool.length)], from = e.one ? owStart(e) : random() < 0.5 ? e.a : e.b, b = { ...a, P: [], J: [], e, from, arah: jalur(e, from) }; if (b.arah.len < 2 * a.hl + 4) continue;
      for (const n of [e.a, e.b]) if (lanjut(n).length > 2) b.J.push([vx(n), vz(n), radius(n)]);
      garis(b, b.arah.a[0], b.arah.a[1], b.arah.b[0], b.arah.b[1], false); b.s = a.hl + 1 + random() * (b.arah.len - 2 * a.hl - 2);
      const p = di(b, b.s); if (!bebas && terlihat(p[0], p[1])) continue; if (hypot(p[0] - player.x, p[1] - player.z) < 8) continue;
      b.x = p[0]; b.z = p[1]; b.i0 = cari(b, b.s - a.hl); b.i1 = cari(b, b.s + a.hl + 0.5); const near = semua.filter((o) => o !== a && o.P && hypot(o.x - b.x, o.z - b.z) < 60); let ok = true;
      for (let i = b.i0; i <= b.i1 && ok; i++) if (b.P[i].j || dipakai(b, b.P[i], near)) ok = false; if (!ok) continue;
      Object.assign(a, { P: b.P, J: b.J, e, from, arah: b.arah, s: b.s, i0: b.i0, i1: b.i1, v: a.spd * 0.5, ac: 0, rg: null, h: null, macet: 0, gx: 0, gz: 0 }); while (a.P.at(-1).d < a.s + 80) sambung(a); a.v = min(a.v, sqrt(2 * REM * 0.5)); pose(a); return true;
    }
    return false;
  }

  // something stands still in the lane: bend the line around it, but only when the whole detour is free, and claim it at once
  function salip(a, near) {
    const dp = a.s + a.hl, i0 = cari(a, dp); let k0 = -1, k1 = -1;
    const kena = (p) => kenaHalang(a, p);
    for (let i = i0; i < a.P.length && a.P[i].d < dp + 40; i++) { if (kena(a.P[i])) { if (k0 < 0) k0 = i; k1 = i; } else if (k0 >= 0 && a.P[i].d > a.P[k1].d + 6) break; }
    if (k0 < 0 || a.P[k0].d > dp + 22 || a.P[k0].d < dp + 3.5) return false;
    const lama = sekitar.filter((o) => { for (let i = k0; i <= k1; i++) if (hypot(o.x - a.P[i].x, o.z - a.P[i].z) < a.hw + o.r + 0.35) return true; return false; }); if (lama.some((o) => o.v > 0.3)) return false;
    const m = min(9, a.P[k0].d - dp), da = a.P[k0].d - m, d1 = a.P[k1].d + a.hl, db = d1 + 7; let e = cari(a, db);
    for (let i = i0, x = null; i <= e || x != null; i++) { if (i >= a.P.length - 4) return false; if (a.P[i].j) x = a.P[i].d; else if (x != null && a.P[i].d - x >= 2 * a.hl + 0.8) { e = max(e, i); x = null; } } // a detour that reaches a junction must also clear it
    if (e >= a.P.length - 4) return false;
    const arah = (i) => { const p = a.P[max(0, i - 2)], q = a.P[min(a.P.length - 1, i + 2)], D = hypot(q.x - p.x, q.z - p.z) || 1; return [-(q.z - p.z) / D, (q.x - p.x) / D]; }; // to the right of travel
    let ka = 0, ki = 0; for (let i = k0; i <= k1; i++) { const n = arah(i), p = a.P[i]; for (const o of lama) { const x = o.x - p.x, z = o.z - p.z, R = a.hw + o.r + 0.5; if (hypot(x, z) > R + 1) continue; const s = x * n[0] + z * n[1]; ka = max(ka, s + R); ki = max(ki, R - s); } }
    const w = a.e.w, kanan = w * 0.75 - a.hw - 0.2, kiri = w * 0.25 - a.hw - 0.1, geser = ki <= kiri ? -ki : ka <= kanan ? ka : 0; if (!geser || abs(geser) > m * 0.65) return false; // too sharp a swerve
    const st = (t) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, baru = [];
    for (let i = i0; i <= e; i++) { const p = a.P[i], n = arah(i), g = geser * st((p.d - da) / m) * (1 - st((p.d - d1) / 7)), q = { ...p, x: p.x + n[0] * g, z: p.z + n[1] * g, vm: abs(g) > 0.05 ? min(3, p.vm ?? 3) : p.vm }; baru.push(q); }
    for (let k = 0; k < 6; k++) for (let i = 1; i < baru.length - 1; i++) { const p = baru[i - 1], q = baru[i], n = baru[i + 1]; q.x += ((p.x + n.x) / 2 - q.x) * 0.5; q.z += ((p.z + n.z) / 2 - q.z) * 0.5; } // no kinks where the shifted line folds in a bend
    if (baru.some((q, i) => dipakai(a, q, near) || i && tertahan(baru[i - 1], q))) return false;
    a.P.splice(i0, baru.length, ...baru); for (let i = i0, geserD = 0; i < a.P.length; i++) { const p = a.P[i - 1], q = a.P[i]; if (i0 && i <= e) { const lama = q.d; q.d = p.d + max(0.02, hypot(q.x - p.x, q.z - p.z)); geserD = q.d - lama; } else q.d += geserD; } // distances along the new line
    a.i1 = max(a.i1, e); return true;
  }

  function jalan(a, dt) {
    while (a.P.at(-1).d < a.s + 80) sambung(a);
    if (a.P[0].d < a.s - a.hl - 12) { const k = cari(a, a.s - a.hl - 4); a.P.splice(0, k); a.i1 -= k; }
    a.i0 = cari(a, a.s - a.hl); sekitar = halang.filter((o) => abs(o.x - a.x) < 80 && abs(o.z - a.z) < 80);
    const near = dekat(a, 75), ingin = a.s + a.hl + a.v * a.v / (2 * REM) + a.v * 0.6 + 3; let i = a.i1 + 1, akhir = a.i1, dalam = false, keluar = null; const beri = a.sabar > 2; a.henti = false; a.minta = null; // henti: waiting for a signal or a train, or behind someone who is
    if (beri) i = a.P.length, akhir = min(a.i1, cari(a, a.s + a.hl + 0.4)); // held up by people on foot: gives the way ahead back, so they can cross in front of it
    while (i < a.P.length && (a.P[i].d < ingin || dalam)) {
      const p = a.P[i]; if (tertahan(a.P[i - 1], p)) { a.henti = true; break; } if (dipakai(a, p, near)) { a.henti = !!pemilik?.henti; if (p.j || dalam) minta(a, akhir + 1); break; } if (p.j && !dalam && dimintai(a, i, near)) break;
      if (p.j) { dalam = true; keluar = null; } else if (dalam) { keluar ??= p.d; if (p.d - keluar >= 2 * a.hl + 0.8) { dalam = false; akhir = i; } } else akhir = i;
      i++;
    }
    a.i1 = akhir;
    if (sekitar.length && a.i1 < a.P.length - 5) salip(a, near);
    const depan = a.s + a.hl; let ruang = a.P[a.i1].d - depan - 0.3, orang = false;
    for (let k = cari(a, depan); k < a.P.length && a.P[k].d < depan + 26; k++) { // the player, and anyone on foot who is in the way
      const p = a.P[k]; let kena = false, jarak = 1; for (const o of sekitar) if (hypot(o.x - p.x, o.z - p.z) < a.hw + o.r + 0.35) { kena = true; if (o.v < 0.3) jarak = 4.5; } // room to pull out
      if (!kena) for (const n of warga) if (n.x != null && abs(n.x - p.x) < 2 && hypot(n.x - p.x, n.z - p.z) < max(a.hw, a.bw) + (n.v > 0.05 || n.over ? 0.35 : 0.15)) kena = true; // someone standing still at the edge can be passed closely
      if (kena) { ruang = min(ruang, a.P[k].d - depan - jarak); orang = a.P[k].d - depan < jarak + 2; break; } // only someone right in front counts as the reason for standing still
    }
    // the pedal: every reason to slow down gives a braking need in m/s2; between `lo` and `hi` the foot moves over gradually, so gas and brake never alternate
    const pedal = (b, lo, hi) => (b <= lo ? GAS : b >= hi ? -b : GAS + (-hi - GAS) * (b - lo) / (hi - lo));
    a.rg = a.rg == null || abs(ruang - a.rg) > 4 ? ruang : a.rg - a.v * dt + (ruang - a.rg + a.v * dt) * min(1, dt * 6); // claims grow point by point; the driver sees an even distance
    let mau = min(GAS, max(-3, (a.spd - a.v) * 1.5), pedal((a.v + max(0, a.ac) * 0.2) ** 2 / (2 * max(0.12, min(a.rg, ruang + 0.35) - a.v * 0.2)), 2.6, 3.6)); // looks 0.2 s ahead: a foot needs time to move
    for (let k = cari(a, a.s); k < a.P.length && a.P[k].d < a.s + 24; k++) { const p = a.P[k]; if (p.vm != null && a.v > p.vm) mau = min(mau, pedal((a.v * a.v - p.vm * p.vm) / (2 * max(1.5, p.d - a.s)), 0.8, 1.8)); }
    if (a.v < 0.3 && ruang < 1.2) mau = min(mau, -1.5); // do not creep forward for a few centimetres
    const darurat = a.v * a.v / (2 * max(0.1, ruang)); a.ac = darurat > 4.4 ? -min(9, darurat) : a.ac + max(-14 * dt, min(8 * dt, mau - a.ac));
    const v0 = a.v; a.v = max(0, a.v + a.ac * dt); if (!a.v) a.ac = max(0, min(a.ac, mau)); const sisa = max(0, a.P[a.i1].d - depan); if (a.v * dt > sisa) a.v = min(a.v, max(0, v0 - 9 * dt)); a.s += min(a.v * dt, sisa);
    if (a.v < 0.05 && ruang < 0.3) a.v = 0;
    a.sabar = orang && a.v < 0.05 ? (a.sabar || 0) + dt : 0; a.macet = a.v > 0.3 ? 0 : a.henti || orang && a.sabar < 2 ? max(0, a.macet - dt * 2) : a.macet + dt;
    if ((a.gx || a.gz) && a.v > 0.3) { const D = hypot(a.gx, a.gz), k = max(0, 1 - min(1.2, a.v * 0.4) * dt / D); a.gx *= k; a.gz *= k; } // pushed aside: steers back to its line once it drives again
    pose(a, dt);
  }

  L.update = (dt, pindah) => {
    halang = sekitar = penghalang(); garisHenti = rambu()?.garis || [];
    for (const a of semua) {
      const D = a.x == null ? 1e9 : hypot(a.x - player.x, a.z - player.z);
      if (D > a.far || (a.macet > 14 && !terlihat(a.x, a.z)) || pindah) { a.P = null; a.x = null; }
    }
    for (const a of semua) if (!a.P) { a.coba -= dt; if (pindah || a.coba <= 0) { a.coba = 0.5 + random(); mulai(a, pindah || !a.pernah); a.pernah = true; } }
    for (const a of [...semua].sort((p, q) => q.macet - p.macet)) if (a.P) jalan(a, dt); // whoever has waited longest chooses first
  };
  L.tandai = () => { for (const a of semua) if (a.P) for (const p of a.P) if (!p.j && rambu()?.zona(p.x, p.z)) p.j = true; }; // crossings were rebuilt
  return L;
}
