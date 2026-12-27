/* =========================================================
   Dolan Kediri - jalan: lebar trotoar dan batas bangunan, satu sumber untuk pusat kota (main.js) dan kota yang dimuat bertahap (kota.js).
   Kelas jalan: 0-3 jalan besar, 4-5 jalan kampung, 6 ke atas gang dan jalan setapak (orang berjalan di gangnya sendiri).
   ========================================================= */
const { hypot, abs, min, max } = Math;
export const PAV = (c) => (c <= 3 ? 2.2 : c <= 5 ? 1.3 : 0);                       // lebar trotoar tiap sisi, meter
export const pavR = (r) => (r.b ? (r.c <= 3 ? 1.6 : 0) : PAV(r.c));                 // jembatan: mengikuti pagarnya
export const koridor = (c, w) => (c > 7 ? 0 : w / 2 + (c <= 5 ? PAV(c) + 0.15 : 0.3)); // dari as jalan: di dalam ini tidak boleh ada bangunan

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
