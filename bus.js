/* =========================================================
   Dolan Kediri - kendaraan besar: bus kota, bus pariwisata, mobil pemadam (depan = +z, meter).
   Badannya satu kulit: cincin mendatar bertumpuk dari ambang sampai atap, jadi kaca depan membungkus sudut
   dan pintu, jendela, garis cat dan ruang roda adalah bagian dari pelatnya sendiri.
   Rancangan sendiri tanpa merek. Pintu penumpang di kiri (+x), pengemudi di kanan (-x).
   ========================================================= */
import * as THREE from 'three';
import { pipa } from './lengkung.js?v=1.11.0';
import { G, kulit, gabung, roda, plat, bulat, KACA, HITAM, PLASTIK, KROM, LAMPU, REM, SEIN, KUSAM, PLAS, CAT, KILAT } from './mobil.js?v=1.11.0';
const { PI, sin, cos, abs, min, max, sqrt } = Math, mix = (a, b, t) => a + (b - a) * t;

/* o = { baris: [y..], profil(y): [lebar/2, z depan, z belakang], sudut, sudutB, cembung, kolom: [z..], kolomX: [0..1], roda: [[z, r, jari ruang roda]], atap: [[naik, masuk, sempit]..],
   warna(bagian, u, y, sisi): [warna, kilap] } dengan bagian 'sisi' (u = z), 'muka' / 'buritan' (u = x), 'sudut' / 'sudutB' (u = 0..1 dari samping), 'atap' (u = z) */
export function cangkang(o) {
  const rf = o.sudut ?? 0.2, rb = o.sudutB ?? 0.12, cb = o.cembung ?? 0.08, Y = o.baris, pr = Y.map(o.profil), n = 5, zb = max(...pr.map((q) => q[2])) + rb, zf = min(...pr.map((q) => q[1])) - cb - rf, kx = o.kolomX || [0, 0.25, 0.5, 0.75, 1];
  const Z = new Set(o.kolom); for (const [zr, , Ra] of o.roda || []) for (let i = 0; i <= 14; i++) Z.add(zr - Ra * cos(i / 14 * PI));
  const inti = [zb, ...[...Z].filter((z) => z > zb + 0.004 && z < zf - 0.004), zf].sort((a, b) => a - b), kol = [...kx.map((f) => ['buritan', f])]; for (let i = 1; i < n; i++) kol.push(['sudutB', i / n]);
  inti.forEach((z, i) => { if (!i || z - inti[i - 1] > 0.003) kol.push(['sisi', z]); }); for (let i = 1; i < n; i++) kol.push(['sudut', i / n]); for (const f of [...kx].reverse()) kol.push(['muka', f]);
  const lubang = (z) => { let y = -9; for (const [zr, r, Ra] of o.roda || []) { const d = abs(z - zr); if (d <= Ra + 1e-6) y = max(y, r + sqrt(max(0, Ra * Ra - d * d))); } return y; };
  const titik = ([b, u], [w, F, R], y, sp = 1) => {
    if (b === 'buritan') return [u * (w - rb) * sp, y, R - 0.02 * (1 - u * u)]; if (b === 'muka') return [u * (w - rf) * sp, y, F - cb * u * u]; if (b === 'sisi') return [w * sp, max(y, lubang(u)), u];
    if (b === 'sudutB') { const a = u * PI / 2; return [(w - rb + rb * sin(a)) * sp, y, zb - (zb - R) * cos(a)]; } const a = u * PI / 2; return [(w - rf + rf * cos(a)) * sp, y, zf + (F - cb - zf) * sin(a)];
  };
  const cin = Y.map((y, i) => kol.map((k) => titik(k, pr[i], y))), nd = Y.length, [w1, F1, R1] = pr.at(-1), ya = Y.at(-1);
  for (const [dy, ins, sp = 1] of o.atap || [[0.05, 0.02], [0.09, 0.08], [0.12, 0.22], [0.14, 0.3, 0.5], [0.145, 0.3, 0]]) cin.push(kol.map((k) => titik(k, [w1 - ins, F1 - ins, R1 + ins], ya + dy, sp)));
  const muka = []; for (let j = 0; j + 1 < cin.length; j++) for (let i = 0; i + 1 < kol.length; i++) {
    const A = kol[i], B = kol[i + 1], b = j >= nd - 1 ? 'atap' : A[0] === B[0] ? A[0] : A[0] === 'buritan' || B[0] === 'sudutB' || A[0] === 'sudutB' ? 'sudutB' : 'sudut', t = [cin[j][i], cin[j][i + 1], cin[j + 1][i + 1], cin[j + 1][i]];
    const y = (cin[j][0][1] + cin[j + 1][0][1]) / 2, zm = (t[0][2] + t[1][2]) / 2, u = b === 'sisi' || b === 'atap' ? zm : b === 'muka' || b === 'buritan' ? (t[0][0] + t[1][0]) / 2 : zm;
    muka.push([t, (s) => o.warna(b, u, y, s), [0, b === 'atap' ? y - 2 : y, b === 'muka' ? zm - 2 : b === 'buritan' ? zm + 2 : b === 'sudut' ? zf : b === 'sudutB' ? zb : zm]]);
  }
  for (let i = 0; i + 1 < kol.length; i++) { const [a, b] = [cin[0][i], cin[0][i + 1]], d = (q) => [max(0, q[0] - 0.24), q[1], q[2]]; if (a[0] > 0.3) muka.push([[a, b, d(b), d(a)], ['#0e0f11', KUSAM], [0, a[1] + 1, a[2]]]); }
  return kulit(muka);
}
// kolom di tepi setiap jendela beserta karetnya
const tepi = (...daftar) => daftar.flat(1).flatMap(([a, b]) => [a, a + 0.022, b - 0.022, b]);
// jendela berbingkai karet: null bila di luar
const jendela = (daftar, z, y, y0, y1, belah = 0) => { for (const [a, b] of daftar) if (z > a && z < b && y > y0 && y < y1) return z < a + 0.022 || z > b - 0.022 || y < y0 + 0.022 || y > y1 - 0.022 || (belah && abs(y - belah) < 0.012) ? [HITAM, PLAS] : [KACA, KILAT]; return null; };
// pita cat di dinding samping di antara dua garis lengkung [z, y]
const pita = (x, A, B, n = 26) => { const kur = (P) => new THREE.CatmullRomCurve3(P.map(([z, y]) => new THREE.Vector3(x, y, z)), false, 'centripetal').getPoints(n), a = kur(A), b = kur(B), pos = [], nor = [], idx = [], s = Math.sign(x);
  for (let i = 0; i <= n; i++) { for (const q of [a[i], b[i]]) { pos.push(q.x, q.y, q.z); nor.push(s, 0, 0); } if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; };
// papan tujuan: huruf titik 3x5
const HURUF = { K: '101101110101101', E: '111100110100111', D: '110101101101110', I: '111010010010111', R: '110101110101101', A: '010101111101101', L: '100100100100111', U: '101101101101111', N: '110101101101101', '-': '000000111000000', 'W': '101101101111101', S: '111100111001111', T: '111010010010010', P: '111101111100100', M: '101111111101101', B: '110101110101110', O: '111101101101111', G: '111100101101111' };
const tulis = (p, teks, y, z, uk, warna, sg = 1, x0 = 0, kilap = KILAT) => { const L = teks.length * 4 - 1; [...teks].forEach((h, k) => { const m = HURUF[h]; if (m) for (let i = 0; i < 15; i++) if (m[i] === '1') p.push([kilap, G.flat(uk * 0.86, uk * 0.86, 0.008), warna, x0 + sg * (k * 4 + i % 3 - L / 2 + 0.5) * uk, y + (4 - (i / 3 | 0)) * uk, typeof z === 'function' ? z(y + (4 - (i / 3 | 0)) * uk, x0 + sg * (k * 4 + i % 3 - L / 2 + 0.5) * uk) : z]); }); };
const kolongBesar = (p, z0, z1, w, y) => p.push([KUSAM, G.flat(w * 2, 0.95, z1 - z0), '#0e0f11', 0, y + 0.52, (z0 + z1) / 2]);
const sumbu = (p, z, r, w, ganda, warna, x = 1) => { for (const s of [-1, 1]) { roda(p, s * (x - w / 2), z, r, w, 'tebal', warna); if (ganda) roda(p, s * (x - w * 1.6), z, r, w, 'tebal', warna); } p.push([KUSAM, G.cyl(0.08, 0.08, x * 1.6, 10), '#141517', 0, r, z, 0, 0, PI / 2], [KUSAM, G.ball(0.2, 12), '#141517', 0, r, z]); };
const sapu = (p, y0, y1, z0, z1, x) => { for (const [a, b] of [[x, x * 0.12], [-x * 0.1, -x * 0.95]]) p.push([PLAS, pipa([[a * 0.96, y0, z0], [mix(a, b, 0.35), mix(y0, y1, 0.3), mix(z0, z1, 0.3) + 0.012], [b, y1, z1 + 0.004]], 0.011, 8, 5), HITAM], [PLAS, G.cyl(0.026, 0.026, 0.04, 10), HITAM, a * 0.96, y0, z0, PI / 2]); };

/* ---------- bus kota: kotak, jendela geser lebar, dua pintu lipat di kiri ---------- */
export function busKotaGeo(cat) {
  const strip = '#1f7a4d', W = 1.15, F = (y) => (y < 1.15 ? 4.2 : 4.2 - 0.2 * ((y - 1.15) / 1.55) ** 1.3), pintu = [[2.84, 3.64], [-0.55, 0.35]], kiri = [[-3.88, -3.02], [-2.93, -1.7], [-1.61, -0.64], [0.44, 1.6], [1.69, 2.75]], kanan = [[-3.88, -3.02], [-2.93, -1.7], [-1.61, -0.38], [-0.29, 0.6], [0.69, 1.6], [1.69, 2.7], [2.82, 3.64]], daun = pintu.map(([a, b]) => (a + b) / 2);
  const p = cangkang({ baris: [0.32, 0.4, 0.44, 0.5, 0.56, 0.8, 0.86, 1.02, 1.1, 1.16, 1.182, 1.988, 2.012, 2.318, 2.34, 2.4, 2.62, 2.7, 2.78], profil: (y) => [W - (y > 1.2 ? 0.07 * ((y - 1.2) / 1.58) ** 1.6 : 0), F(y), -4.2 + (y > 1.2 ? 0.08 * (y - 1.2) / 1.5 : 0)], sudut: 0.22, sudutB: 0.14, cembung: 0.09, kolomX: [0, 0.012, 0.3, 0.55, 0.62, 0.92, 1],
    roda: [[2.18, 0.44, 0.53], [-2.36, 0.44, 0.53]], kolom: [...tepi(kiri, kanan, pintu), ...daun.flatMap((z) => [z - 0.03, z - 0.01, z + 0.01, z + 0.03])], atap: [[0.05, 0.03], [0.09, 0.09], [0.12, 0.2], [0.14, 0.24, 0.5], [0.15, 0.24, 0]],
    warna(b, u, y, s) {
      const dasar = y < 0.4 ? [PLASTIK, PLAS] : y > 0.56 && y < 0.8 ? [strip, CAT] : y > 0.86 && y < 1.02 ? ['#f3efe2', CAT] : [cat, CAT]; if (b === 'atap') return ['#ecebe4', CAT];
      if (b === 'sisi') {
        if (s > 0) for (let k = 0; k < 2; k++) { const [a, c] = pintu[k]; if (u > a && u < c && y > 0.4 && y < 2.34) { const t = abs(u - daun[k]); return t < 0.011 ? ['#08090a', KUSAM] : t < 0.032 || u < a + 0.022 || u > c - 0.022 || y < 0.5 || y > 2.318 || (y > 1.02 && y < 1.16) ? ['#3a3e44', PLAS] : [KACA, KILAT]; } }
        return jendela(s > 0 ? kiri : kanan, u, y, 1.16, 2.34, s < 0 && u > 2.8 ? 0 : 2) || dasar;
      }
      if (b === 'muka' || b === 'sudut') { if (y > 2.4 && y < 2.62) return b === 'muka' ? ['#101214', KUSAM] : [cat, CAT]; if (y > 1.16 && y < 2.34) return y < 1.182 || y > 2.318 || (b === 'muka' && abs(u) < 0.008) ? [HITAM, PLAS] : [KACA, KILAT]; if (y < 0.5) return [PLASTIK, PLAS]; return dasar; }
      if (y > 1.16 && y < 2.34 && b === 'buritan') return abs(u) > 0.9 ? dasar : y < 1.182 || y > 2.318 ? [HITAM, PLAS] : [KACA, KILAT]; if (b === 'buritan' && y > 2.4 && y < 2.62 && abs(u) < 0.6) return ['#101214', KUSAM]; return dasar;
    } });
  kolongBesar(p, -4, 3.95, 0.78, 0.18); sumbu(p, 2.18, 0.44, 0.24, false, '#c9ccd0', 1.12); sumbu(p, -2.36, 0.44, 0.23, true, '#c9ccd0', 1.12);
  tulis(p, 'KEDIRI', 2.44, (y, x) => F(y) + 0.008 - 0.09 * (x / 0.93) ** 2, 0.034, '#ffb02e', 1, 0, KUSAM); tulis(p, 'KEDIRI', 2.45, (y) => -4.205 + 0.08 * (y - 1.2) / 1.5, 0.03, '#ffb02e', -1, 0, KUSAM);
  for (const s of [-1, 1]) {
    p.push([PLAS, G.box(0.5, 0.2, 0.05, 0.05), HITAM, s * 0.72, 0.68, 4.15, 0, s * 0.14]); for (const x of [0.6, 0.84]) p.push([KILAT, G.cyl(0.082, 0.082, 0.04, 20), KROM, s * x, 0.68, 4.185 - (x - 0.6) * 0.14, PI / 2], [KILAT, G.ball(0.072, 14), LAMPU, s * x, 0.68, 4.2 - (x - 0.6) * 0.14, 0, 0, 0, 1, 1, 0.35]);
    p.push([KILAT, G.box(0.1, 0.09, 0.05, 0.015), SEIN, s * 1.055, 0.68, 4.06, 0, s * 0.75], [PLAS, pipa([[s * 1.02, 2.3, 4.0], [s * 1.2, 2.36, 4.2], [s * 1.27, 2.2, 4.26]], 0.017, 10, 6), HITAM], [PLAS, G.box(0.19, 0.4, 0.09, 0.035), HITAM, s * 1.27, 1.99, 4.26, 0, s * -0.2], [KILAT, G.box(0.155, 0.34, 0.01, 0.004), '#8ea1ad', s * 1.262, 1.99, 4.212, 0, s * -0.2]);
    for (const [y, c] of [[0.9, REM], [0.76, SEIN], [0.64, '#e9e9e6']]) p.push([KILAT, G.box(0.15, 0.115, 0.03, 0.012), c, s * 0.88, y, -4.215]); p.push([KILAT, G.box(0.09, 0.05, 0.02, 0.008), SEIN, s * 0.86, 2.72, 3.97], [KILAT, G.box(0.09, 0.05, 0.02, 0.008), REM, s * 0.86, 2.7, -4.14]);
    for (const z of [-3.4, -1.2, 1.1]) p.push([KILAT, G.box(0.014, 0.04, 0.09, 0.004), SEIN, s * 1.152, 0.48, z]);
  }
  for (let i = 0; i < 5; i++) p.push([PLAS, G.box(0.64, 0.022, 0.03, 0.008), HITAM, 0, 0.6 + i * 0.045, 4.205]); p.push([PLAS, G.box(2.1, 0.2, 0.16, 0.06), PLASTIK, 0, 0.41, 4.16], [PLAS, G.box(2.14, 0.2, 0.12, 0.05), PLASTIK, 0, 0.42, -4.2]);
  for (const z of daun) p.push([PLAS, G.flat(0.16, 0.03, 0.74), '#5b5f64', 1.08, 0.43, z]); for (const [z, l] of [[-1.7, 1.5], [1.5, 0.75]]) p.push([PLAS, G.box(1.1, 0.13, l, 0.05), '#dcdbd4', 0, 2.95, z]); for (let i = 0; i < 6; i++) p.push([KUSAM, G.flat(0.9, 0.01, 0.05), '#4b4e53', 0, 3.018, -2.25 + i * 0.22]);
  for (let i = 0; i < 7; i++) p.push([KUSAM, G.flat(0.8, 0.018, 0.012), '#1b1c1f', 0, 0.62 + i * 0.05, -4.222]);
  sapu(p, 1.12, 1.95, 4.235, 4.12, 0.86); plat(p, 0.42, 4.246, 1); plat(p, 0.44, -4.268, -1); return gabung(p);
}

/* ---------- bus pariwisata: kaca depan besar melengkung, spion belalai, bagasi samping ---------- */
export function busWisataGeo(cat) {
  const W = 1.2, F = (y) => (y < 0.9 ? 4.8 - 0.07 * (0.9 - y) : 4.8 - 0.62 * ((y - 0.9) / 2.3) ** 1.9), jd = [-4.25, -3.12, -1.98, -0.84, 0.3, 1.44, 2.3].map((a, i, l) => [a, (l[i + 1] ?? 2.9) - 0.03]), pintu = [2.95, 3.6], bagasi = [-1.85, -0.75, 0.35, 1.6];
  const p = cangkang({ baris: [0.3, 0.38, 0.5, 0.62, 0.7, 0.88, 1.0, 1.2, 1.212, 1.34, 1.6, 1.68, 2.62, 2.7, 2.84, 2.98, 3.12], profil: (y) => [W - (y > 1.6 ? 0.12 * ((y - 1.6) / 1.52) ** 1.7 : 0), F(y), -4.8 + (y > 1.4 ? 0.22 * ((y - 1.4) / 1.7) ** 1.6 : 0)], sudut: 0.34, sudutB: 0.24, cembung: 0.16, kolomX: [0, 0.2, 0.4, 0.62, 0.82, 1],
    roda: [[2.3, 0.48, 0.565], [-2.66, 0.48, 0.565]], kolom: [...jd.flat(), ...pintu.flatMap((z) => [z - 0.008, z + 0.008]), ...bagasi.flatMap((z) => [z - 0.006, z + 0.006])], atap: [[0.06, 0.04], [0.11, 0.12], [0.15, 0.26], [0.18, 0.32, 0.5], [0.19, 0.32, 0]],
    warna(b, u, y, s) {
      const dasar = y < 0.38 ? [PLASTIK, PLAS] : [cat, CAT]; if (b === 'atap') return ['#1c1e22', CAT];
      if (b === 'sisi') {
        if (s > 0 && u > pintu[0] - 0.01 && y > 0.38 && y < 2.7) { const g = abs(u - pintu[0]) < 0.01 || abs(u - pintu[1]) < 0.01; if (g) return ['#050506', KUSAM]; if (u < pintu[1]) return y > 1.212 ? [KACA, KILAT] : dasar; }
        if (y > 1.68 && y < 2.7) return u > jd[0][0] && u < jd.at(-1)[1] ? (jd.some(([a, c]) => u > a && u < c) ? [KACA, KILAT] : ['#050607', PLAS]) : u > 2.9 ? [KACA, KILAT] : ['#0b0c0e', PLAS];
        if (u > bagasi[0] - 0.01 && u < bagasi.at(-1) + 0.01 && y > 0.5) { if ((y > 1.2 && y < 1.212) || (y < 1.2 && bagasi.some((q) => abs(q - u) < 0.007))) return ['#050506', KUSAM]; } return dasar;
      }
      if (b === 'muka' || b === 'sudut') { if (y > 1.34 && y < 2.84) return [KACA, KILAT]; if (y > 2.84) return ['#0b0c0e', KILAT]; if (y > 0.7 && y < 0.88 && (b === 'sudut' ? u > 4.3 : abs(u) > 0.52)) return [LAMPU, KILAT]; if (y > 0.62 && y < 1.0 && b === 'muka' && abs(u) < 0.52) return ['#0a0b0c', PLAS]; if (y > 0.62 && y < 0.7 && (b === 'sudut' ? u > 4.3 : abs(u) > 0.52)) return ['#0a0b0c', PLAS]; return dasar; }
      if (b === 'buritan' && y > 1.68 && y < 2.7) return [KACA, KILAT]; if (b === 'buritan' && y > 0.62 && y < 1.2 && abs(u) < 0.66) return ['#0c0d0f', PLAS]; if ((b === 'sudutB' || abs(u) > 0.74) && y > 0.88 && y < 1.34) return [REM, KILAT]; return dasar;
    } });
  kolongBesar(p, -4.5, 4.4, 0.82, 0.14); sumbu(p, 2.3, 0.48, 0.26, false, '#d8dbde', 1.17); sumbu(p, -2.66, 0.48, 0.25, true, '#d8dbde', 1.17);
  for (const s of [-1, 1]) { const x = s * (W + 0.005);
    p.push([CAT, pita(x, [[3.62, 0.72], [2.9, 1.17], [1.4, 1.36], [-0.6, 1.3], [-2.6, 1.5], [-4.5, 1.64]], [[3.62, 0.7], [2.9, 1.11], [1.4, 1.24], [-0.6, 0.98], [-2.6, 1.16], [-4.5, 1.02]]), '#2fa84f']);
    p.push([CAT, pita(x * 1.0008, [[2.9, 1.24], [1.4, 1.46], [-0.8, 1.44], [-2.7, 1.6], [-4.5, 1.66]], [[2.9, 1.23], [1.4, 1.4], [-0.8, 1.34], [-2.7, 1.5], [-4.5, 1.6]]), '#e9edf0']);
    p.push([CAT, pita(x, [[1.62, 0.74], [0.8, 0.98], [-0.4, 0.86], [-1.6, 0.98]], [[1.62, 0.73], [0.8, 0.8], [-0.4, 0.62], [-1.6, 0.56]]), '#1f63b8']);
    p.push([PLAS, pipa([[s * 0.92, 3.0, 4.18], [s * 1.12, 3.03, 4.5], [s * 1.26, 2.86, 4.84], [s * 1.27, 2.6, 4.92]], 0.032, 16, 8), '#17181b'], [CAT, G.ball(0.15, 16), cat, s * 1.27, 2.34, 4.92, 0, s * -0.15, 0, 0.72, 1.75, 0.5], [KILAT, G.box(0.16, 0.38, 0.012, 0.005), '#8ea1ad', s * 1.262, 2.32, 4.85, 0, s * -0.15]);
    p.push([KILAT, G.box(0.1, 0.05, 0.02, 0.008), SEIN, s * 0.8, 3.16, 4.06]); for (const z of [-3.7, -1.3, 0.9, 1.5]) p.push([KILAT, G.box(0.014, 0.035, 0.1, 0.004), SEIN, s * 1.202, 0.44, z]); for (const z of [-1.3, -0.2, 0.95]) p.push([PLAS, G.box(0.014, 0.03, 0.12, 0.004), '#5d6268', s * 1.203, 0.56, z]);
    p.push([KILAT, G.ball(0.06, 14), LAMPU, s * 0.72, 0.5, 4.71, 0, 0, 0, 1, 1, 0.4]); }
  p.push([PLAS, G.box(0.02, 0.2, 0.03, 0.006), KROM, W + 0.012, 1.05, 3.08], [KILAT, G.box(0.8, 0.022, 0.03, 0.008), KROM, 0, 1.04, 4.8]); for (let i = 0; i < 4; i++) p.push([KILAT, G.box(0.84, 0.014, 0.02, 0.005), '#6b7076', 0, 0.68 + i * 0.07, 4.79]);
  for (let i = 0; i < 9; i++) p.push([KUSAM, G.flat(1.2, 0.02, 0.014), '#24262a', 0, 0.68 + i * 0.055, -4.826]);
  p.push([PLAS, G.box(1.7, 0.2, 2.5, 0.08), '#e4e6e8', 0, 3.34, -0.6]); for (const z of [-1.3, -0.6, 0.1]) p.push([KUSAM, G.cyl(0.26, 0.26, 0.02, 20), '#2a2c30', 0, 3.445, z]);
  tulis(p, 'WISATA', 2.86, (y, x) => F(y) + 0.008 - 0.16 * (x / 0.86) ** 2, 0.03, '#ffd98a', 1, 0, KUSAM); for (const s of [-1, 1]) for (const x of [0.64, 0.79]) p.push([KILAT, G.ball(0.058, 14), LAMPU, s * x, 0.79, 4.79 - 0.16 * (x / 0.86) ** 2, 0, 0, 0, 1, 1, 0.45]); sapu(p, 1.3, 2.15, 4.79, 4.56, 0.9); plat(p, 0.42, 4.78, 1); plat(p, 0.46, -4.83, -1); return gabung(p);
}

/* ---------- mobil pemadam: kabin depan, panel pompa, rolling door, tangga dan selang ---------- */
export function pemadamGeo(cat) {
  const W = 1.14, KN = '#f4c21d', Fk = (y) => (y < 1.42 ? 3.6 : 3.6 - 0.2 * ((y - 1.42) / 1.2) ** 1.3), kc = [[1.72, 2.36], [2.5, 3.24]], pt = [2.43, 3.29, 1.64];
  const p = cangkang({ baris: [0.46, 0.54, 0.78, 0.98, 1.1, 1.36, 1.42, 1.442, 2.288, 2.31, 2.42, 2.56], profil: (y) => [W - (y > 1.42 ? 0.07 * ((y - 1.42) / 1.14) ** 1.5 : 0), Fk(y), 1.56], sudut: 0.2, sudutB: 0.03, cembung: 0.07, roda: [[2.3, 0.46, 0.55]], kolom: [...tepi(kc), ...pt.flatMap((z) => [z - 0.006, z + 0.006])], kolomX: [0, 0.3, 0.62, 0.8, 1], atap: [[0.05, 0.03], [0.09, 0.1], [0.11, 0.2], [0.12, 0.2, 0.5], [0.125, 0.2, 0]],
    warna(b, u, y) { if (b === 'atap') return ['#f0efe9', CAT]; const d = y < 0.54 ? [PLASTIK, PLAS] : y > 0.98 && y < 1.1 ? [KN, CAT] : [cat, CAT];
      if (b === 'sisi') return pt.some((q) => abs(q - u) < 0.007) && y > 0.54 && y < 2.42 ? ['#0b0c0e', KUSAM] : jendela(kc, u, y, 1.42, 2.31) || d; if (b === 'muka' || b === 'sudut') return y > 1.42 && y < 2.31 ? (y < 1.442 || y > 2.288 ? [HITAM, PLAS] : [KACA, KILAT]) : d; return d; } });
  const rd = [[-3.44, -2.62], [-2.5, -0.62], [-0.5, 0.36]], pn = [0.5, 1.36], b0 = (z) => (z > -2.6 && z < -0.6 ? 1.18 : 0.72);
  p.push(...cangkang({ baris: [0.5, 0.58, 0.72, 1.02, 1.12, 1.18, 2.12, 2.2, 2.34], profil: () => [W, 1.5, -3.6], sudut: 0.04, sudutB: 0.05, cembung: 0, roda: [[-1.62, 0.46, 0.56]], kolom: [...rd.flat(), ...pn], atap: [[0.02, 0.02], [0.02, 0.1], [0.02, 0.1, 0.5], [0.02, 0.1, 0]],
    warna(b, u, y) { if (b === 'atap') return ['#8e9399', PLAS]; if (b === 'sisi') { if (y < 2.12 && rd.some(([a, c]) => u > a && u < c && y > b0(u))) return ['#c3c8cd', CAT]; if (u > pn[0] && u < pn[1] && y > 0.72 && y < 2.12) return ['#3a3e43', PLAS]; } if (b === 'buritan' && y > 0.72 && y < 2.12 && abs(u) < 0.72) return ['#c3c8cd', CAT]; return y < 0.58 ? [PLASTIK, PLAS] : y > 1.02 && y < 1.12 ? [KN, CAT] : [cat, CAT]; } }));
  kolongBesar(p, -3.4, 3.4, 0.76, 0.3); sumbu(p, 2.3, 0.46, 0.26, false, '#d9dcdf', 1.11); sumbu(p, -1.62, 0.46, 0.24, true, '#d9dcdf', 1.11);
  for (const s of [-1, 1]) {
    for (const [a, c] of rd) { const y0 = b0((a + c) / 2), zc = (a + c) / 2, l = c - a; for (let y = y0 + 0.075; y < 2.08; y += 0.075) p.push([KUSAM, G.flat(0.008, 0.009, l - 0.03), '#6f757b', s * (W + 0.001), y, zc]); for (const e of [a, c]) p.push([PLAS, G.flat(0.022, 2.12 - y0, 0.03), '#eceef0', s * (W + 0.002), (2.12 + y0) / 2, e]); p.push([PLAS, G.flat(0.024, 0.045, l), '#eceef0', s * (W + 0.002), 2.12, zc], [KILAT, G.box(0.03, 0.03, l * 0.5, 0.01), KROM, s * (W + 0.02), y0 + 0.035, zc]); }
    /* panel pompa: jarum ukur, keran, sambungan selang */
    for (let i = 0; i < 6; i++) { const z = 0.68 + (i % 3) * 0.25, y = 1.9 - (i / 3 | 0) * 0.24; p.push([KILAT, G.cyl(0.085, 0.085, 0.03, 20), KROM, s * (W + 0.008), y, z, 0, 0, PI / 2], [PLAS, G.cyl(0.07, 0.07, 0.034, 20), '#f7f7f2', s * (W + 0.01), y, z, 0, 0, PI / 2], [KUSAM, G.flat(0.006, 0.055, 0.01), '#c22', s * (W + 0.029), y + 0.018, z, (i * 1.7) % 2 - 1]); }
    for (let i = 0; i < 4; i++) p.push([PLAS, G.box(0.05, 0.04, 0.09, 0.012), i % 2 ? '#d23b2f' : '#2f6fd2', s * (W + 0.025), 1.42, 0.62 + i * 0.205]);
    for (const z of [0.72, 1.14]) p.push([KILAT, G.cyl(0.11, 0.12, 0.07, 18), KROM, s * (W + 0.03), 0.96, z, 0, 0, PI / 2], [PLAS, G.cyl(0.085, 0.085, 0.09, 16), '#b3261d', s * (W + 0.035), 0.96, z, 0, 0, PI / 2], [KILAT, G.flat(0.02, 0.2, 0.03), KROM, s * (W + 0.085), 0.96, z, 0.6]);
    p.push([PLAS, G.flat(0.26, 0.04, 0.94), '#7a7f85', s * 1.05, 0.5, 0.93], [KILAT, pipa([[s * 1.09, 1.5, 3.38], [s * 1.18, 1.62, 3.4], [s * 1.18, 2.2, 3.36], [s * 1.06, 2.3, 3.32]], 0.014, 12, 6), KROM], [PLAS, G.box(0.2, 0.36, 0.09, 0.035), HITAM, s * 1.27, 1.92, 3.4, 0, s * -0.18], [KILAT, G.box(0.165, 0.3, 0.01, 0.004), '#8ea1ad', s * 1.262, 1.92, 3.352, 0, s * -0.18]);
    for (const z of [1.7, 2.5]) p.push([KILAT, G.caps(0.014, 0.55), KROM, s * 1.175, 1.12, z, 0, 0, 0], [PLAS, G.box(0.02, 0.04, 0.15, 0.006), HITAM, s * 1.146, 1.25, z + 0.13]);
    p.push([PLAS, G.box(0.46, 0.2, 0.05, 0.03), '#1a1b1e', s * 0.76, 0.82, 3.565, 0, s * 0.1]); for (const x of [0.65, 0.87]) p.push([KILAT, G.cyl(0.085, 0.085, 0.04, 20), KROM, s * x, 0.82, 3.6 - (x - 0.65) * 0.12, PI / 2], [KILAT, G.ball(0.072, 14), LAMPU, s * x, 0.82, 3.615 - (x - 0.65) * 0.12, 0, 0, 0, 1, 1, 0.35]);
    p.push([KILAT, G.box(0.1, 0.1, 0.05, 0.015), SEIN, s * 1.06, 0.82, 3.5, 0, s * 0.7]); for (const [y, c] of [[0.94, REM], [0.8, SEIN]]) p.push([KILAT, G.box(0.16, 0.12, 0.03, 0.012), c, s * 0.95, y, -3.615]);
    p.push([KILAT, G.cyl(0.075, 0.09, 0.13, 16), '#1c56e0', s * 0.95, 2.44, -3.42], [KILAT, pipa([[s * 0.9, 0.7, -3.66], [s * 0.9, 0.75, -3.7], [s * 0.9, 2.2, -3.7], [s * 0.9, 2.3, -3.6]], 0.016, 14, 6), KROM]);
  }
  /* bumper berpanah kuning-merah, depan dan belakang */
  p.push([PLAS, G.box(2.26, 0.34, 0.34, 0.05), '#f2f1ec', 0, 0.6, 3.64], [PLAS, G.box(2.2, 0.2, 0.1, 0.03), '#f2f1ec', 0, 0.55, -3.62]);
  for (const [z, y, h] of [[3.814, 0.6, 0.26], [-3.674, 0.55, 0.16]]) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.push([CAT, pitaMiring(s, 0.1 + i * 0.2, 0.1, h), i % 2 ? KN : cat, 0, y - h / 2, z]);
  p.push([PLAS, G.box(1.0, 0.36, 0.04, 0.03), '#1a1b1e', 0, 0.86, 3.6]); for (let i = 0; i < 4; i++) p.push([KILAT, G.box(0.9, 0.02, 0.03, 0.008), KROM, 0, 0.75 + i * 0.075, 3.625]); p.push([KILAT, G.cyl(0.1, 0.13, 0.16, 18), KROM, -0.5, 0.86, 3.72, PI / 2]);
  /* lampu biru di atap kabin */
  p.push([PLAS, G.box(1.7, 0.05, 0.3, 0.02), '#25272b', 0, 2.71, 2.75]); for (const x of [-0.62, 0.62]) p.push([KILAT, G.box(0.46, 0.15, 0.27, 0.06), '#1c56e0', x, 2.8, 2.75]); p.push([PLAS, G.box(0.72, 0.13, 0.25, 0.03), '#e9eaec', 0, 2.79, 2.75]); tulis(p, 'KEDIRI', 2.39, (y, x) => Fk(y) + 0.008 - 0.07 * (x / 0.9) ** 2, 0.026, '#fbfbf6', 1, 0, KUSAM);
  /* tangga dua ruas, selang tergulung, penyemprot */
  for (const [x0, y, l, z] of [[0.42, 2.58, 4.7, -1.1], [0.42, 2.68, 4.3, -0.95]]) { for (const s of [-1, 1]) p.push([CAT, G.box(0.05, 0.075, l, 0.012), '#dfe2e5', x0 + s * 0.24, y, z]); for (let i = 0; i < 13; i++) p.push([CAT, G.cyl(0.017, 0.017, 0.46, 8), '#cfd3d7', x0, y, z - l / 2 + 0.2 + i * (l - 0.4) / 12, 0, 0, PI / 2]); } for (const z of [-3.0, 0.9]) p.push([PLAS, G.box(0.7, 0.2, 0.06, 0.02), '#5f646a', 0.42, 2.44, z]);
  for (const z of [-2.9, -2.1, -1.3]) { p.push([KUSAM, bulat([[0.1, -0.07], [0.29, -0.07], [0.31, -0.035], [0.31, 0.035], [0.29, 0.07], [0.1, 0.07]], 22), '#e3dbc6', -0.55, 2.68, z, 0, 0, PI / 2], [KUSAM, G.cyl(0.11, 0.11, 0.15, 14), '#b3261d', -0.55, 2.68, z, 0, 0, PI / 2]); for (const r of [0.16, 0.22]) p.push([KUSAM, new THREE.TorusGeometry(r, 0.012, 5, 22), '#a89e86', -0.47, 2.68, z, 0, PI / 2]); }
  p.push([PLAS, G.cyl(0.13, 0.16, 0.2, 16), '#b3261d', -0.5, 2.46, 0.6], [PLAS, G.cyl(0.05, 0.09, 0.8, 14), '#b3261d', -0.5, 2.72, 0.86, PI / 2 - 0.25], [KILAT, G.cyl(0.075, 0.055, 0.12, 14), KROM, -0.5, 2.83, 1.27, PI / 2 - 0.25]);
  for (let y = 0.8; y < 2.08; y += 0.09) p.push([KUSAM, G.flat(1.42, 0.009, 0.008), '#6f757b', 0, y, -3.622]);
  sapu(p, 1.38, 2.05, 3.615, 3.53, 0.84); plat(p, 0.68, 3.826, 1); plat(p, 0.5, -3.69, -1); return gabung(p);
}
// jajar genjang miring untuk panah di bumper
function pitaMiring(s, x, w, h) { const m = h * 0.7, q = [[x, 0], [x + w, 0], [x + w + m - h * 0.3, h], [x + m - h * 0.3, h]].map(([a, b]) => [a * s, b, 0]), g = new THREE.BufferGeometry(), n = [0, 0, 1]; g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([n, n, n, n].flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); return g; }
