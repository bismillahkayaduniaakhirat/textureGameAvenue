/* =========================================================
   Dolan Kediri - jalan: lebar trotoar dan batas bangunan, satu sumber untuk pusat kota (main.js) dan kota yang dimuat bertahap (kota.js).
   Kelas jalan: 0-3 jalan besar, 4-5 jalan kampung, 6 ke atas gang dan jalan setapak (orang berjalan di gangnya sendiri).
   ========================================================= */
const { hypot, abs, min, max } = Math;
export const PAV = (c) => (c <= 3 ? 2.2 : c <= 5 ? 1.3 : 0);                       // lebar trotoar tiap sisi, meter
export const pavR = (r) => (r.b ? (r.c <= 3 ? 1.6 : 0) : PAV(r.c));                 // jembatan: mengikuti pagarnya
export const koridor = (c, w) => (c > 7 ? 0 : w / 2 + (c <= 5 ? PAV(c) + 0.15 : 0.3)); // dari as jalan: di dalam ini tidak boleh ada bangunan

/* Kansteen: batas hitam-putih antara aspal dan trotoar, untuk semua jalan yang punya trotoar. Satu pita bertekstur per ruas lurus, jadi murah.
   r = jalan, p = titik ruasnya, B = GeoBuf, buka(x, z) = true bila di titik itu tidak boleh ada kansteen (mulut simpang, rel, pintu masuk).
   Tekstur: u 0..1 = satu blok hitam dan satu blok putih (1,2 m). */
const TK = 0.15, LK = 0.22; // tinggi dan lebar kansteen
export function kansteen(B, r, p, buka) {
  if (r.b || !pavR(r)) return;
  const n = p.length / 2, T = [];
  for (let i = 0; i + 1 < n; i++) { const dx = p[i * 2 + 2] - p[i * 2], dz = p[i * 2 + 3] - p[i * 2 + 1], L = hypot(dx, dz); T.push(L < 0.01 ? null : [dx / L, dz / L, L]); }
  const siku = (i) => { const a = T[i - 1] || T[i], b = T[i] || T[i - 1]; if (!a || !b) return null; const x = -(a[1] + b[1]), z = a[0] + b[0], L = hypot(x, z) || 1, c = max(0.6, (x * -b[1] + z * b[0]) / L); return [x / L / c, z / L / c]; }; // sambungan siku di tikungan
  const N = []; for (let i = 0; i < n; i++) N.push(siku(i));
  for (const sg of [-1, 1]) {
    let u0 = 0; const d0 = (r.w / 2 + 0.03) * sg, d1 = (r.w / 2 + 0.03 + LK) * sg;
    for (let i = 0; i + 1 < n; i++) {
      if (!T[i]) continue; const L = T[i][2], m = max(1, Math.round(L / 0.6)), A = N[i], C = N[i + 1];
      const di = (t, d) => [p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * t + (A[0] + (C[0] - A[0]) * t) * d, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * t + (A[1] + (C[1] - A[1]) * t) * d];
      const muka = (a, b, ya, yb, u, v, bal) => { const q = [B.v(a[0], ya, a[1], u, 0), B.v(b[0], ya, b[1], v, 0), B.v(b[0], yb, b[1], v, 1), B.v(a[0], yb, a[1], u, 1)]; if (bal) B.idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); else B.idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
      const pita = (s, e) => {
        const a0 = di(s / m, d0), b0 = di(e / m, d0), a1 = di(s / m, d1), b1 = di(e / m, d1), k = L / 1.2, u = u0 + s / m * k, v = u0 + e / m * k, kn = sg > 0;
        muka(a0, b0, 0, TK, u, v, kn); muka(a1, b1, 0, TK, u, v, !kn);                                                     // sisi jalan, sisi trotoar
        const q = [B.v(a0[0], TK, a0[1], u, 0), B.v(b0[0], TK, b0[1], v, 0), B.v(b1[0], TK, b1[1], v, 1), B.v(a1[0], TK, a1[1], u, 1)]; B.upTri(q[0], q[1], q[2]); B.upTri(q[0], q[2], q[3]);
        if (s > 0 || i === 0) muka(a0, a1, 0, TK, u + 0.1, u + 0.2, !kn); if (e < m || i === n - 2) muka(b0, b1, 0, TK, v - 0.2, v - 0.1, kn); // ujung
      };
      let s = -1; for (let j = 0; j <= m; j++) { let ok = false; if (j < m) { const [x, z] = di((j + 0.5) / m, (d0 + d1) / 2); ok = !buka(x, z); } if (ok && s < 0) s = j; if (!ok && s >= 0) { pita(s, j); s = -1; } }
      u0 += L / 1.2;
    }
  }
}
export const gambarKansteen = (g, W, H) => { for (const [x, c, r] of [[0, '#29292b', '#3a3a3c'], [W / 2, '#efece3', '#d5d1c5']]) { g.fillStyle = c; g.fillRect(x, 0, W / 2, H); g.fillStyle = r; for (let i = 0; i < 9; i++) g.fillRect(x + 3 + (i * 37 % (W / 2 - 8)), i * 23 % H, 3 + i % 3, 1 + i % 2); g.fillStyle = '#8a867c'; g.fillRect(x, 0, 1, H); } };

const luas = (p) => { let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; return abs(a) / 2; };
// bagian poligon pada sisi (x - ax) * nx + (z - az) * nz >= d
function iris(p, ax, az, nx, nz, d) {
  const o = [], n = p.length, f = (i) => (p[i] - ax) * nx + (p[i + 1] - az) * nz - d;
  for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, a = f(i), b = f(j); if (a >= 0) o.push(p[i], p[i + 1]); if (a >= 0 !== b >= 0) { const t = a / (a - b); o.push(p[i] + (p[j] - p[i]) * t, p[i + 1] + (p[j + 1] - p[i + 1]) * t); } }
  return o;
}
/* Memotong denah bangunan p yang masuk ke jalan atau trotoar. ruas = daftar [x0, z0, x1, z1, H], H = jarak bebas dari as jalan.
   Tiap ruas punya empat garis potong (dua sisi dan dua ujungnya); dipakai yang paling banyak menyisakan bangunan.
   Hasil: p yang sama bila tidak tersentuh, denah baru, atau null bila hampir seluruhnya berada di jalan. */
export function pangkas(p, ruas) {
  const L0 = luas(p); let q = p;
  for (const [ax, az, bx, bz, H] of ruas) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < q.length; i += 2) { x0 = min(x0, q[i]); x1 = max(x1, q[i]); z0 = min(z0, q[i + 1]); z1 = max(z1, q[i + 1]); }
    if (min(ax, bx) - H > x1 || max(ax, bx) + H < x0 || min(az, bz) - H > z1 || max(az, bz) + H < z0) continue;
    const L = hypot(bx - ax, bz - az); if (L < 0.05) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, u = H * 0.35, G = [[-uz, ux, H], [uz, -ux, H], [ux, uz, L + u], [-ux, -uz, u]];
    let dlm = q; for (const [nx, nz, d] of G) { dlm = iris(dlm, ax, az, -nx, -nz, -d); if (dlm.length < 6) break; }
    if (dlm.length < 6 || luas(dlm) < 0.03) continue;
    let bt = null, ba = 0; for (const [nx, nz, d] of G) { const s = iris(q, ax, az, nx, nz, d + 0.01), a = s.length < 6 ? 0 : luas(s); if (a > ba) { ba = a; bt = s; } }
    if (!bt || ba < 6 || ba < L0 * 0.3) return null; q = bt;
  }
  if (q === p) return p;
  const o = []; for (let i = 0; i < q.length; i += 2) { const j = (i + 2) % q.length; if (hypot(q[i] - q[j], q[i + 1] - q[j + 1]) > 0.04) o.push(q[i], q[i + 1]); } return o.length < 6 ? null : o; // tanpa titik kembar
}
