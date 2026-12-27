/* =========================================================
   Dolan Kediri - Taman Hutan Joyoboyo, hutan kota 3,2 ha di Banjaran, seberang Stadion Brawijaya:
   tembok nama dengan bola daun logam, gerbang kerucut jingga di tepi parkiran, deretan panel Panji Galuh,
   jembatan tajuk mengelilingi pohon-pohon besar, amfiteater melingkar, arena bermain, lintasan joging.
   Batas lahan dari OpenStreetMap; foto hanya acuan bentuk, semua model dan gambar dibuat di sini.
   Bingkai utama F sejajar koordinat dunia (x, z dikurangi titik tengah), jadi letak benda ditulis dalam koordinat game.
   ========================================================= */
import * as THREE from 'three';
import { G, merge } from './bentuk.js?v=1.13.0';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor, ceil, round } = Math;

const NAMA = 'TAMAN HUTAN JOYOBOYO';
// tepi barat digeser 3 m ke dalam supaya trotoar Jalan Ahmad Yani dan Jalan Suprapto tetap bebas
const SELATAN = [1837, -440.5, 1917, -425, 1980.2, -530, 1851.7, -530], TENGAH = [1851.7, -530, 1980.2, -530, 2016.3, -590, 1865.4, -590], UTARA = [1865.4, -590, 2016.3, -590, 2050, -646, 1972, -694, 1957, -700, 1911, -709, 1905, -668, 1924, -665, 1914, -608, 1870, -614.4];
export const AREA_JOYOBOYO = [{ id: 'joyoboyo', nama: NAMA, p: SELATAN, jauh: 210 }, { id: 'joyoboyo3', nama: NAMA, p: TENGAH, jauh: 210 }, { id: 'joyoboyo2', nama: NAMA, p: UTARA, jauh: 190 }];

/* ---------- denah (koordinat game) ---------- */
const TITIK_LARI = [[1872, -470], [1890, -464], [1912, -462], [1930, -476], [1945, -500], [1958, -522], [1972, -545], [1985, -567], [1991, -590], [1982, -612], [1983, -632], [1973, -648], [1952, -654], [1935, -647], [1930, -631], [1931, -612], [1922, -594], [1900, -586], [1878, -583], [1870, -564], [1872, -545], [1875, -520], [1868, -495]];
const SETAPAK = [ // jalan batu alam: titik-titiknya, lebar
  [[[1882, -450], [1882.5, -462], [1885, -477], [1889, -498], [1894, -516], [1896, -533]], 2.6],
  [[[1896, -557], [1903, -571], [1926, -585], [1946, -604], [1968, -611], [1985, -612], [1996, -613]], 2.6],
  [[[1841.8, -474], [1856, -475], [1872, -470]], 2.6], [[[1857, -489], [1862, -492], [1868.5, -496]], 2.2],
  [[[1909, -545], [1921, -540], [1938, -536], [1952, -530], [1961, -527]], 2.2], [[[1878, -583], [1877, -594], [1876, -609]], 2.2], [[[1973, -648], [1978, -664], [1985, -683]], 2.6],
  [[[1883, -545], [1871, -546]], 2.2], [[[1899.6, -462.8], [1903.3, -471.4]], 2],
];
const PANGGUNG = [1896, -545], MAIN = [2005, -614], PAPAN_NAMA = [1852.5, -492], GERBANG = [1882, -453.5], MENARA = [1857.5, -527.5], KAMAR = [1876.5, -612], ANGGREK = [1899, -597.5];
const POHON_DEK = [[1922, -492], [1933, -521], [1923, -551], [1944, -572], [1962, -597], [1951, -626]], NAIK = [1903, -471], TURUN = [1965, -645];
const TJ = 3.6, RD = 3.5, LJ = 1.05; // tinggi lantai jembatan, jari-jari dek, setengah lebar jembatan

const kurva = (p, tutup, L) => { // garis lengkung halus lewat titik-titik, diambil tiap kira-kira L meter
  const n = p.length, out = [], at = (i) => p[tutup ? (i + n) % n : max(0, min(n - 1, i))];
  for (let i = 0; i < (tutup ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = max(1, round(hypot(c[0] - b[0], c[1] - b[1]) / L)); for (let j = 0; j < k; j++) { const t = j / k, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); } }
  if (!tutup) out.push(p[n - 1].slice()); return out;
};
const jarak = (L, x, z, tutup) => { let m = 1e9; for (let i = 0, n = L.length; i < (tutup ? n : n - 1); i++) { const a = L[i], b = L[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = min(m, hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
const dekat = (L, x, z, m, tutup) => { for (let i = 0, n = L.length; i < (tutup ? n : n - 1); i++) { const a = L[i], b = L[(i + 1) % n]; if (abs(a[0] - x) < m + 3.5 && abs(a[1] - z) < m + 3.5 && jarak([a, b], x, z) < m) return true; } return false; }; // titik garis paling jauh 3,5 m satu sama lain
const LARI = kurva(TITIK_LARI, true, 2.5), JALUR = SETAPAK.map(([p, w]) => [kurva(p, false, 2), w]);

/* ---------- jembatan tajuk: ruas-ruas [x, z, y] dari dek ke dek ---------- */
const RUAS = (() => {
  const S = [], P = POHON_DEK, bagi = (a, b, o, ya, yb, da, db) => { // busur dari a ke b, melengkung o meter, dipotong di tepi dek
    const dx = b[0] - a[0], dz = b[1] - a[1], D = hypot(dx, dz), c = [(a[0] + b[0]) / 2 - dz / D * o * 2, (a[1] + b[1]) / 2 + dx / D * o * 2], q = [], n = ceil(D / 1.6);
    for (let i = 0; i <= n * 8; i++) { const t = i / n / 8, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], z = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]; if ((da && hypot(x - a[0], z - a[1]) < RD - 0.12) || (db && hypot(x - b[0], z - b[1]) < RD - 0.12)) continue; q.push([x, z]); }
    const p = q.filter((_, i) => i % 8 === 0 || i === q.length - 1); let L = 0; const s = p.map((v, i) => (L += i ? hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]) : 0)); return p.map((v, i) => [v[0], v[1], ya + (yb - ya) * s[i] / L]);
  };
  S.push(bagi(NAIK, P[0], 2.5, 0.02, TJ, 0, 1)); for (let i = 0; i + 1 < P.length; i++) S.push(bagi(P[i], P[i + 1], i % 2 ? -3.5 : 3.5, TJ, TJ, 1, 1)); S.push(bagi(P.at(-1), TURUN, 2.5, TJ, 0.02, 1, 0)); return S;
})();
const POT = RUAS.flatMap((r) => r.slice(1).map((b, i) => [r[i], b]));
const KISI = new Map(), kunci = (x, z) => floor(x / 6) * 4096 + floor(-z / 6); // potongan jembatan per petak 6 m
for (const s of POT) for (let i = floor(min(s[0][0], s[1][0]) / 6 - 0.4); i <= floor(max(s[0][0], s[1][0]) / 6 + 0.4); i++) for (let j = floor(min(-s[0][1], -s[1][1]) / 6 - 0.4); j <= floor(max(-s[0][1], -s[1][1]) / 6 + 0.4); j++) { const k = i * 4096 + j; if (!KISI.has(k)) KISI.set(k, []); KISI.get(k).push(s); }
// tinggi lantai jembatan di (x, z), 0 di luarnya; HASIL = titik terdekat yang masih di atas lantai
const HASIL = { x: 0, z: 0, d: 0, y: 0 };
function lantaiJ(x, z, tepi = 0) {
  let y = 0; HASIL.d = 1e9; const R = RD - tepi, W = LJ - tepi;
  for (const p of POHON_DEK) { const dx = x - p[0], dz = z - p[1], d = hypot(dx, dz); if (d < R) { y = TJ; HASIL.d = 0; } else if (d - R < HASIL.d) { HASIL.d = d - R; HASIL.x = p[0] + dx / d * R; HASIL.z = p[1] + dz / d * R; HASIL.y = TJ; } }
  const Q = KISI.get(kunci(x, z)); if (Q) for (const [a, b] of Q) { const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz), t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L))), qx = a[0] + dx * t, qz = a[1] + dz * t, d = hypot(x - qx, z - qz), h = a[2] + (b[2] - a[2]) * t; if (d < W) { y = max(y, h); HASIL.d = 0; } else if (d - W < HASIL.d) { HASIL.d = d - W; HASIL.x = qx + (x - qx) / d * W; HASIL.z = qz + (z - qz) / d * W; HASIL.y = h; } }
  return y;
}

export function createJoyoboyo(H) {
  const { bingkai, padat, lingkar, lantai, kotak, isi, atap, papan, tulis, bahan, uv, canvasTex, lam, acak, pip, MALAM } = H, S = { buat: {} };
  const F = bingkai(1930, -560, 0, 1), X = (x) => x - F.x, Z = (z) => z - F.z, NAMAF = bingkai(...PAPAN_NAMA, -0.983, -0.185), KAMARF = bingkai(...KAMAR, 0.13, 0.99);
  S.lari = LARI.filter((_, i) => i % 2 === 0).map(([x, z]) => [round(x * 10) / 10, round(z * 10) / 10]);
  S.titik = [[1882, -446, 'Gerbang kerucut'], [1845.5, -490.5, 'Tembok nama Hutan Joyoboyo'], [1887, -488, 'Lorong Panji Galuh'], [1896, -545, 'Panggung amfiteater'], [1929, -538, 'Kolong jembatan tajuk'], [1902, -469, 'Kaki tanjakan jembatan tajuk'], [1899, -591.5, 'Kebun anggrek'], [1995, -612.5, 'Arena bermain'], [1984, -680, 'Pintu utara'], [1958, -522, 'Lintasan joging timur']];

  // bangunan peta di dalam taman yang diganti: menara air dan kamar mandi
  S.potong = (p) => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } x /= p.length / 2; z /= p.length / 2; return hypot(x - MENARA[0], z - MENARA[1]) < 6 || hypot(x - KAMAR[0], z - KAMAR[1]) < 5; };

  /* ---------- pohon dan semak: disebar sekali, jauh dari jalan setapak dan bangunan ---------- */
  const diTaman = (x, z) => pip(SELATAN, x, z) || pip(TENGAH, x, z) || pip(UTARA, x, z), di = (x, z) => z < -590 ? 2 : z < -530 ? 1 : 0; // bagian 0 selatan, 1 tengah, 2 utara
  const lega = (x, z, m) => { // m = jarak bebas dari jalan dan benda
    if (!diTaman(x, z)) return false; if (dekat(LARI, x, z, 1.4 + m, true)) return false; for (const [p, w] of JALUR) if (dekat(p, x, z, w / 2 + m)) return false;
    if (hypot(x - PANGGUNG[0], z - PANGGUNG[1]) < 13.6 + m || hypot(x - MAIN[0], z - MAIN[1]) < 12 + m || hypot(x - MENARA[0], z - MENARA[1]) < 7.5 + m || hypot(x - KAMAR[0], z - KAMAR[1]) < 5.5 + m || hypot(x - GERBANG[0], z - GERBANG[1]) < 4 + m) return false;
    if (z > -451.5 - m + (x - 1882) / 6) return false; const [a, b] = NAMAF.dari(x, z); if (abs(a) < 7 + m && b > -2.6 - m) return false; return !(abs(x - ANGGREK[0]) < 5 + m && abs(z - ANGGREK[1]) < 3.4 + m);
  };
  const tepiArea = (x, z) => { let d = 1e9; for (const p of [SELATAN.slice(0, 6), TENGAH.slice(2, 6), UTARA.slice(2)]) { const L = []; for (let i = 0; i < p.length; i += 2) L.push([p[i], p[i + 1]]); d = min(d, jarak(L, x, z)); } return min(d, jarak([[SELATAN[0], SELATAN[1]], [SELATAN[6], SELATAN[7]], [TENGAH[6], TENGAH[7]], UTARA.slice(-2)], x, z)); };
  const TREM = POHON_DEK.map(([x, z], i) => [x, z, 1.12, i]), MAHONI = []; // [x, z, skala, benih]
  for (const [x, z, s] of [[1862.5, -485.5, 1.1], [1861, -500.5, 1], [1868.5, -459, 0.95], [1897.5, -455, 1]]) TREM.push([x, z, s, x]);
  for (let i = 0, a = 0; i < 26; i++) for (let j = 0; j < 34; j++) { a++; const x = 1838 + i * 8.6 + (j % 2) * 4.3 + (acak(a) - 0.5) * 4, z = -432 - j * 8.6 + (acak(a + 900) - 0.5) * 4; if (!lega(x, z, 1.5) || tepiArea(x, z) < 1.6 || lantaiJ(x, z, -1.2)) continue; const T = TREM.some((t) => hypot(t[0] - x, t[1] - z) < 13.5); if (!T && acak(a + 77) < 0.75 && tepiArea(x, z) > 3) TREM.push([x, z, 0.82 + acak(a + 5) * 0.3, a]); else if (acak(a + 31) < 0.62 && ![...TREM, ...MAHONI].some((t) => hypot(t[0] - x, t[1] - z) < 6)) MAHONI.push([x, z, 0.8 + acak(a + 6) * 0.42, a]); }
  for (const [x, z] of TREM) padat(F, X(x), Z(z), 1.25, 1.25, 2.4); for (const [x, z] of MAHONI) padat(F, X(x), Z(z), 1.2, 1.2, 2.4);

  /* ---------- benda padat dan lantai ---------- */
  // tembok nama: tangga granit tiga anak bisa dinaiki
  padat(NAMAF, 0, 0, 8.8, 1.2, 2.6); padat(NAMAF, -0.4, -1.7, 1.6, 1.6, 5); lantai.push({ F: NAMAF, x0: -6.4, x1: 6.4, z0: -2.4, z1: 4.4, r: 9, y: (a, b) => 0.16 * min(3, floor(min((4.4 - b) / 0.5, (6.4 - abs(a)) / 0.4)) + 1) });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) padat(F, X(GERBANG[0] + a * 2.75), Z(GERBANG[1] + b * 2.75), 1.2, 1.2, 2.4);
  // amfiteater: undakan 28 cm mengelilingi lingkaran pasir, tiga lorong rata, lereng rumput di luar
  const LORONG = [PI / 2, -PI / 2, 0, PI], RL = [7.4, 8.5, 9.6, 10.7, 11.8, 14.2]; // arah lorong: atan2(dz, dx)
  const celah = (dx, dz) => LORONG.some((h) => dx * cos(h) + dz * sin(h) > 0 && abs(-dx * sin(h) + dz * cos(h)) < 1.35);
  lantai.push({ F: bingkai(...PANGGUNG, 0, 1), x0: -14.3, x1: 14.3, z0: -14.3, z1: 14.3, r: 15, y: (a, b) => { const r = hypot(a, b); if (r > RL[5]) return 0; if (r < RL[0] || celah(a, b)) return 0.075; return r < RL[4] ? 0.28 * (floor((r - RL[0]) / 1.1) + 1) : 1.12 * (RL[5] - r) / 2.4; } });
  padat(F, X(MENARA[0]), Z(MENARA[1]), 8.4, 8.4, 9, 0.17); padat(KAMARF, 0, 0, 7.6, 5, 3.4); padat(F, X(1902.6), Z(ANGGREK[1]), 1.2, 4, 1); padat(F, X(1895.4), Z(ANGGREK[1]), 1.2, 4, 1);
  // panel Panji Galuh berderet di kiri kanan jalan
  const PJ = [1885.6, -480, 1888.6, -496], ph = atan2(PJ[2] - PJ[0], PJ[3] - PJ[1]), PANJIF = bingkai((PJ[0] + PJ[2]) / 2, (PJ[1] + PJ[3]) / 2, -sin(ph), -cos(ph));
  for (const s of [-1, 1]) padat(PANJIF, s * 2.9, 0, 1.5, 13, 2.4);
  // arena bermain
  const MF = bingkai(...MAIN, -1, 0.05); padat(MF, -1.2, 1, 5.4, 1.2, 0.8, 0.5); padat(MF, 2.4, -1.8, 5, 1.2, 0.8, -0.7); for (const s of [-1, 1]) padat(MF, 6.6, s * 1.4 - 5.4, 1.2, 1.2, 2.4); padat(MF, -7, -5, 1.4, 4.2, 2.2); padat(MF, -3.4, -8.6, 4.4, 1.2, 1); padat(MF, 2, -9.4, 4.4, 1.2, 1);
  const PARKIR = bingkai(1874, -440, -0.19, 0.982); // +z ke selatan
  const MOTOR = Array.from({ length: 13 }, (_, i) => [-31 + i * 1.15, 5.2]), MOTOR2 = Array.from({ length: 9 }, (_, i) => [22 + i * 1.15, 5.2]); padat(PARKIR, -24.1, 5.2, 14.6, 1.8, 1); padat(PARKIR, 26.6, 5.2, 10, 1.8, 1);
  padat(F, X(1842), Z(-446.5), 1.2, 1.6, 2.2);
  const BANGKU = []; { let s = 0; for (let i = 0; i < LARI.length; i++) { const a = LARI[i], b = LARI[(i + 1) % LARI.length], D = hypot(b[0] - a[0], b[1] - a[1]); s += D; if (s < 27) continue; const u = (b[0] - a[0]) / D, v = (b[1] - a[1]) / D, k = i % 2 ? 1 : -1, x = a[0] - v * 2.35 * k, z = a[1] + u * 2.35 * k; if (lantaiJ(x, z, -1) || JALUR.some(([p, w]) => jarak(p, x, z) < w / 2 + 1.4) || TREM.concat(MAHONI).some((t) => hypot(t[0] - x, t[1] - z) < 1.8)) continue; s = 0; BANGKU.push([x, z, atan2(v * k, -u * k)]); } }
  for (const [x, z, h] of BANGKU) padat(F, X(x), Z(z), 1.8, 1.2, 0.5, h);

  lantai.push({ F, x0: -94, x1: 121, z0: -150, z1: 136, r: 151, y: (a, b) => (diTaman(a + F.x, b + F.z) ? 0.055 : 0) }); // muka tanah dan jalan taman
  // jembatan tajuk: lantainya hanya ada bagi pemain yang memang naik lewat tanjakan, jadi orang tetap bisa berjalan di kolongnya
  let naik = 0; const P0 = () => H.P || window.__dolan?.P;
  lantai.push({ F, x0: -45, x1: 45, z0: -104, z1: 95, r: 105, y: (a, b) => { const h = lantaiJ(a + F.x, b + F.z); return h > 0 && h <= naik + 0.6 ? h : 0; } });
  // pagar: di atas tidak bisa keluar lewat samping, di bawah tidak bisa menembus tanjakan yang masih rendah
  S.pagar = (p) => {
    if (naik > 0.7) { if (lantaiJ(p.x, p.z, 0.32) <= 0 && HASIL.d < 2.5) { p.x = HASIL.x; p.z = HASIL.z; } return; }
    const h = lantaiJ(p.x, p.z, -0.3); if (h <= naik + 0.6 || h > 2.1) return;
    for (const [a, b] of KISI.get(kunci(p.x, p.z)) || []) { const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz), t = ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / L, k = ((p.x - a[0]) * dz - (p.z - a[1]) * dx) / L, W = LJ + 0.32; if (t < 0 || t > L || abs(k) >= W) continue; const g = (k < 0 ? -W : W) - k; p.x += dz / L * g; p.z -= dx / L * g; return; }
  };

  /* ---------- bahan khusus ---------- */
  const uD = { value: new THREE.Vector4(0, 0, 0, 0) }, uW = { value: 0 }; // pemain dan jari-jari bukaan tajuk; waktu untuk goyangan
  const daunMat = (map, k, y0, rumbai) => { const m = lam({ vertexColors: true, map, alphaTest: 0.5, side: THREE.DoubleSide }); m.userData.solid = true; // tajuk di antara kamera dan pemain dibuka lebar supaya jalan setapak kelihatan
    m.onBeforeCompile = (s) => { s.uniforms.uD = uD; s.uniforms.uW = uW;
      s.vertexShader = 'varying vec3 vD;uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 wo = vec3(0.0);\n#ifdef USE_INSTANCING\nwo = instanceMatrix[3].xyz;\n#endif\ntransformed.x += ${k.toFixed(3)} * max(0.0, position.y - ${y0.toFixed(1)}) * sin(uW * 1.4 + (wo.x + position.x) * 0.3 + position.z * 0.4);`).replace('#include <project_vertex>', '#include <project_vertex>\nvec4 d4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nd4 = instanceMatrix * d4;\n#endif\nvD = (modelMatrix * d4).xyz;');
      s.fragmentShader = 'uniform vec4 uD;varying vec3 vD;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nif (uD.w > 0.0 && vD.y > uD.y + 0.6) { vec3 a = uD.xyz - cameraPosition; float L = length(a); a /= L; vec3 q = vD - cameraPosition; float t = dot(q, a); if (t < L + 3.0) { float k = smoothstep(uD.w * 0.7, uD.w, length(q - a * t)); if (k < 0.02 + 0.98 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; } }'); if (rumbai) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (abs(dot(normalize(vNormal), normalize(vViewPosition))) < 0.62 * smoothstep(0.25, 0.95, texture2D(map, vMapUv * 0.55 + 0.37).g)) discard;'); };
    m.customProgramCacheKey = () => 'joyo' + k + y0; return m; };
  const ulang = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  let B = null; const BH = () => B ??= {
    daun: daunMat(ulang(canvasTex(256, 256, (c) => { // gerombol daun kecil dengan sela-sela tembus cahaya
      c.clearRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = 150 + acak(i) * 105 | 0, x = acak(i + 2000) * 256, y = acak(i + 4000) * 256, h = acak(i + 6000) * 6.3, r = 5 + acak(i + 11) * 4; c.fillStyle = `rgb(${v},${v},${v * 0.9 | 0})`; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) if (x + ox > -12 && x + ox < 268 && y + oy > -12 && y + oy < 268) { c.beginPath(); c.ellipse(x + ox, y + oy, r, r * 0.42, h, 0, 7); c.fill(); } }
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const x = acak(i + 70) * 256, y = acak(i + 170) * 256; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + acak(i * 5 + k) * 16, y + acak(i * 7 + k) * 16, 3 + acak(i + k) * 6, 2 + acak(i + k + 9) * 3, k, 0, 7); c.fill(); } }
    })), 0.012, 6, true),
    // gambar tanaman: pakis, kalatea berdaun lebar, semak kuning, sulur rambat
    semak: daunMat(canvasTex(512, 128, (c) => { c.clearRect(0, 0, 512, 128); const helai = (x, y, L, w, h, v) => { c.save(); c.translate(x, y); c.rotate(h); c.fillStyle = `rgb(${v},${v},${v * 0.92 | 0})`; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w, -L * 0.45, 0, -L); c.quadraticCurveTo(-w, -L * 0.45, 0, 0); c.fill(); c.restore(); };
      for (let i = 0; i < 15; i++) { const h = (i / 14 - 0.5) * 2.5, v = 165 + acak(i) * 80 | 0; for (let k = 1; k < 13; k++) { const x = 64 + sin(h) * k * 6 + sin(h) * k * k * 0.14, y = 126 - cos(h) * k * 9 + k * k * 0.22 * abs(h); for (const s of [-1, 1]) helai(x, y, 13 - k * 0.6, 3, h + s * 1.1, v - k * 3); } }
      for (let i = 0; i < 13; i++) { const h = (i / 12 - 0.5) * 1.5, L = 58 + acak(i + 40) * 52, v = 150 + acak(i + 3) * 100 | 0; c.strokeStyle = `rgb(${v - 40},${v - 30},${v - 60})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(192, 128); c.lineTo(192 + sin(h) * L * 0.62, 128 - cos(h) * L * 0.62); c.stroke(); helai(192 + sin(h) * L * 0.55, 128 - cos(h) * L * 0.55, 46, 21, h * 1.25, v); helai(192 + sin(h) * L * 0.55, 128 - cos(h) * L * 0.55, 45, 2, h * 1.25, min(255, v + 45)); }
      for (let i = 0; i < 130; i++) { const a = acak(i + 500) * PI, r = Math.sqrt(acak(i + 600)) * 56; helai(320 + cos(a) * r, 126 - sin(a) * r * 1.6, 17, 7, acak(i) * 5 - 2.5, 150 + acak(i + 5) * 105 | 0); }
      for (let i = 0; i < 95; i++) helai(388 + acak(i + 800) * 120, 10 + acak(i + 700) * 122, 17, 9, 2.4 + acak(i) * 1.6, 140 + acak(i + 5) * 110 | 0);
    }), 0.03, 0.2),
    // lebar jalan = setengah lebar gambar: kiri paving abu, kanan batu alam; bibir beton di kedua sisi
    jalan: lam({ vertexColors: true, map: ulang(canvasTex(512, 512, (c) => { c.fillStyle = '#8f9190'; c.fillRect(0, 0, 256, 512); for (let y = 0; y < 32; y++) for (let x = -1; x < 9; x++) { const v = 150 + acak(x + y * 13) * 42 | 0; c.fillStyle = `rgb(${v},${v},${v + 2})`; c.fillRect(x * 30 + (y % 2) * 15 + 1, y * 16 + 1, 28.4, 14.4); }
      c.fillStyle = '#6d7059'; c.fillRect(256, 0, 256, 512); for (let y = 0; y < 13; y++) for (let x = 0; x < 5; x++) { const n = x + y * 5, X0 = 256 + 26 + x * 52 + (y % 2) * 22 - 10, Y0 = 20 + y * 39.4, v = 148 + acak(n) * 48 | 0; for (const oy of [0, -512, 512]) { c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, r = 0.86 + acak(n * 9 + k) * 0.2; c[k ? 'lineTo' : 'moveTo'](X0 + cos(a) * 26 * r, Y0 + oy + sin(a) * 19 * r); } c.closePath(); c.fillStyle = `rgb(${v},${v},${v - 6})`; c.fill(); } }
      for (const x of [0, 242, 256, 498]) { c.fillStyle = '#c9c5b8'; c.fillRect(x, 0, 14, 512); } })), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    tanah: lam({ map: ulang(canvasTex(512, 512, (c) => { // lantai hutan: rumput pendek, tanah, serasah, bercak cahaya
      c.fillStyle = '#6f8f43'; c.fillRect(0, 0, 512, 512); const noda = (n, w, r0, r1, b) => { for (let i = 0; i < n; i++) { const x = acak(i + b) * 512, y = acak(i + b * 3) * 512, r = r0 + acak(i + b * 7) * (r1 - r0); c.fillStyle = w[i % w.length]; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { if (x + ox < -r || x + ox > 512 + r || y + oy < -r || y + oy > 512 + r) continue; c.beginPath(); c.ellipse(x + ox, y + oy, r, r * (0.5 + acak(i) * 0.5), acak(i + 1) * 3, 0, 7); c.fill(); } } };
      noda(44, ['rgba(122,98,62,.30)', 'rgba(74,104,44,.35)', 'rgba(96,84,54,.24)'], 24, 74, 11); noda(1500, ['rgba(140,170,82,.55)', 'rgba(74,100,40,.5)', 'rgba(116,146,66,.5)'], 2, 5, 31); noda(300, ['#a8864c', '#8a6638', '#b99a58', '#7c5a30'], 1.6, 3.4, 57); noda(46, ['rgba(226,236,142,.20)', 'rgba(236,240,168,.15)'], 8, 26, 83);
    })), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    rumput: lam({ map: ulang(canvasTex(128, 128, (c) => { c.fillStyle = '#a9a48f'; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = ['#8aa24d', '#9aad5a', '#7d9445'][floor(acak(x + y * 8) * 3)]; c.beginPath(); c.ellipse(x * 16 + 8, y * 16 + 8 , 5.6, 5, 0, 0, 7); c.fill(); } })), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    jeruji: lam({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.4, map: ulang(canvasTex(128, 32, (c) => { c.clearRect(0, 0, 128, 32); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) c.fillRect(i * 16 + 5, 0, 5, 32); })) }),
    lubang: lam({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5, map: ulang(canvasTex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(150,120,120,.45)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 1.5, 256); c.fillRect(0, i * 64, 256, 1.5); } c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (let i = 0; i < 16; i++) { const x = (i % 4) * 64 + 14 + acak(i) * 18, y = floor(i / 4) * 64 + 14 + acak(i + 20) * 18, r = 9 + acak(i + 5) * 4, h = acak(i + 9) * 6; c.beginPath(); for (let k = 0; k < 3; k++) c[k ? 'lineTo' : 'moveTo'](x + 9 + cos(h + k * 2.094) * r, y + 9 + sin(h + k * 2.094) * r); c.fill(); } })) }),
    sinar: (() => { const m = lam({ color: '#000000', emissive: '#ffb765', emissiveIntensity: 0, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, emissiveMap: canvasTex(64, 64, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 64, 64); const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#777'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }) }); MALAM.push(m); return m; })(), // cahaya lampu di tanah, tidak terlihat siang hari
    lampu: (() => { const m = lam({ color: '#f6ecd0', emissive: '#ffc977', emissiveIntensity: 0 }); MALAM.push(m); return m; })(),
  };
  /* ---------- pembantu bentuk ---------- */
  class Lembar { // lembaran bergambar: titik, uv dan warna sendiri
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
    v(x, y, z, u, v, w, nx = 0, ny = 1, nz = 0) { this.p.push(X(x), y, Z(z)); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(w.r, w.g, w.b); return this.p.length / 3 - 1; }
    q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    mesh(m, bayang = false) { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); const me = new THREE.Mesh(g, m); me.position.set(F.x, 0, F.z); me.userData.noShadow = !bayang; return me; }
  }
  const W = (c) => new THREE.Color(c), PUTIH = W('#ffffff');
  const pita = (L, p, w, y, u0, tutup, c = PUTIH) => { const n = p.length; let s = 0, a0 = -1, b0 = -1; for (let i = 0; i <= (tutup ? n : n - 1); i++) { const q = p[i % n], a = tutup ? p[(i + n - 1) % n] : p[max(0, i - 1)], b = tutup ? p[(i + 1) % n] : p[min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], D = hypot(dx, dz), o = w / 2; if (i) s += hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); const l = L.v(q[0] + dz / D * o, y, q[1] - dx / D * o, u0 + 0.004, s / 5, c), r = L.v(q[0] - dz / D * o, y, q[1] + dx / D * o, u0 + 0.496, s / 5, c); if (i) L.q(a0, b0, r, l); a0 = l; b0 = r; } };
  // balok menyusuri garis [x, z, y]: o = geser ke samping, w x h = penampang, dy = beda tinggi dasarnya
  const susur = (Q, m, c, p, o, w, h, dy, tutup = false) => { const pos = [], idx = [], n = p.length, put = []; for (let i = 0; i < n; i++) { const a = p[tutup ? (i + n - 1) % n : max(0, i - 1)], b = p[tutup ? (i + 1) % n : min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], D = hypot(dx, dz), nx = dz / D, nz = -dx / D, y = p[i][2] + dy; put.push([[o - w / 2, y + h], [o + w / 2, y + h], [o + w / 2, y], [o - w / 2, y]].map(([k, Y]) => [X(p[i][0] + nx * k), Y, Z(p[i][1] + nz * k)])); }
    for (let i = 0; i < (tutup ? n : n - 1); i++) for (let k = 0; k < 4; k++) { const A = put[i], C = put[(i + 1) % n], s = pos.length / 3; for (const v of [A[k], A[(k + 1) % 4], C[(k + 1) % 4], C[k]]) pos.push(...v); idx.push(s, s + 2, s + 1, s, s + 3, s + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); isi(Q, m, g, c, 0, 0, 0); };
  const dahan = (P, A, C, ra, rb, c, s = 6) => { const d = new THREE.Vector3(C[0] - A[0], C[1] - A[1], C[2] - A[2]), L = d.length(), g = new THREE.CylinderGeometry(rb, ra, L, s, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); P.push([g, c, (A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2]); };
  const pipa = (Q, c, pts, r, s = 5, tutup = false) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), tutup), pts.length * 2, r, s, tutup); isi(Q, 'polos', g, c, 0, 0, 0); };
  const selesai = (root, Q, f = F) => { const g = new THREE.Group(); g.position.set(f.x, 0, f.z); g.rotation.y = f.h; for (const m in Q) { const [mat, u] = bahan()[m], ge = merge(Q[m]); g.add(new THREE.Mesh(u === 1 ? ge : uv(ge, u), mat)); } root.add(g); return g; };
  const hampar = (root, p, y, m, u) => { const s = new THREE.Shape(); for (let i = 0; i < p.length; i += 2) s[i ? 'lineTo' : 'moveTo'](p[i], -p[i + 1]); const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); const P = g.attributes.position, a = []; for (let i = 0; i < P.count; i++) a.push(P.getX(i) / u, P.getZ(i) / u); g.setAttribute('uv', new THREE.Float32BufferAttribute(a, 2)); const me = new THREE.Mesh(g, m); me.position.y = y; me.userData.noShadow = true; root.add(me); };
  const lingkaran = (x, z, r, n = 40, y = 0) => Array.from({ length: n }, (_, i) => [x + cos(i / n * 2 * PI) * r, z + sin(i / n * 2 * PI) * r, y]);

  /* ---------- pohon: trembesi berdahan garpu dengan tajuk payung, dan mahoni lurus tinggi ---------- */
  let GP = null;
  const geoPohon = () => { if (GP) return GP; const gumpal = (P, x, y, z, rx, ry, c, n) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), d = p.getZ(i), k = 0.86 + 0.28 * abs(sin(a * 5.1 + n) * cos(b * 4.3 + n * 2) + sin(d * 4.7 + n)) * 0.6; p.setXYZ(i, a * k, b * k, d * k); g.attributes.normal.setXYZ(i, a, b, d); } P.push([g, c, x, y, z, 0, n, 0, rx, ry, rx]); };
    const kulit = '#7a5f48', T = [], D = [], M = [], E = []; dahan(T, [0, -0.1, 0], [0.12, 0.7, 0.05], 0.82, 0.52, kulit, 8); dahan(T, [0.12, 0.7, 0.05], [0.3, 3.4, 0.1], 0.52, 0.44, kulit, 8);
    for (const [h, y, r, k] of [[0.3, 8.3, 3.1, 0.32], [2.5, 8.8, 2.5, 0.34], [4.4, 7.9, 3.3, 0.28]]) { const a = [0.3 + sin(h) * r * 0.42, 5.4, 0.1 + cos(h) * r * 0.42], b = [0.3 + sin(h) * r, y, 0.1 + cos(h) * r]; dahan(T, [0.3, 3.2, 0.1], a, k, k * 0.72, kulit); dahan(T, a, b, k * 0.72, k * 0.4, '#6d5440', 5); dahan(T, a, [b[0] + sin(h + 1.3) * 2.4, y + 0.5, b[2] + cos(h + 1.3) * 2.4], k * 0.45, k * 0.2, '#6d5440', 4); }
    for (const [i, [x, y, z, r, q, c]] of [[0.3, 10.6, 0.2, 3.9, 1.7, '#a3c865'], [3.6, 9.4, 1.6, 3.1, 1.35, '#90b958'], [-2.6, 9.7, 2.9, 3.2, 1.4, '#99c15d'], [-2.4, 9.3, -2.8, 3.1, 1.3, '#8ab254'], [2.6, 9.8, -3, 3, 1.4, '#9dc661']].entries()) gumpal(D, x, y, z, r, q, c, i);
    dahan(M, [0, -0.1, 0], [0.05, 0.6, 0], 0.46, 0.32, '#8a6a4e', 7); dahan(M, [0.05, 0.6, 0], [0.1, 9.6, 0.05], 0.32, 0.17, '#84664c', 7); for (const [h, y] of [[0.5, 7], [2.7, 7.8], [4.6, 7.4]]) dahan(M, [0.08, y, 0.03], [sin(h) * 1.7, y + 1.7, cos(h) * 1.7], 0.12, 0.05, '#75593f', 4);
    for (const [i, [x, y, z, r, q, c]] of [[0, 9, 0, 2.3, 1.7, '#80aa50'], [0.6, 11.3, -0.3, 1.9, 1.6, '#98c25c'], [-1, 9.9, 1, 1.7, 1.3, '#8bb555']].entries()) gumpal(E, x, y, z, r, q, c, i + 9);
    GP = [merge(T), uv(merge(D), 4.2), merge(M), uv(merge(E), 3.6)]; return GP; };
  function tanam(root, L, a) { if (!L.length) return; const g = geoPohon(), bt = new THREE.InstancedMesh(g[a], bahan().polos[0], L.length), dn = new THREE.InstancedMesh(g[a + 1], BH().daun, L.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    L.forEach(([x, z, s, n], i) => { M4.compose(new THREE.Vector3(x, 0, z), q.setFromEuler(e.set(0, acak(n + 3) * 6.28, 0)), new THREE.Vector3(s, s * (0.94 + acak(n + 8) * 0.16), s)); bt.setMatrixAt(i, M4); dn.setMatrixAt(i, M4); const k = 0.86 + acak(n + 12) * 0.28; dn.setColorAt(i, c.setRGB(k * (0.94 + acak(n + 1) * 0.2), k, k * 0.92)); }); bt.computeBoundingSphere(); dn.computeBoundingSphere(); root.add(bt, dn); }
  const HIJAU = [['#5f8f3c', '#6fa044', '#547f38'], ['#4f8f3a', '#5da243', '#478033'], ['#c3c43c', '#d3cb4a', '#a9b83c'], ['#4f7f35', '#5b8f3d']];
  const kartu = (L, x, y, z, w, h, ry, j, c, n = 3) => { for (let k = 0; k < n; k++) { const a = ry + k * PI / n, u = cos(a) * w / 2, v = -sin(a) * w / 2, t = j / 4 + 0.004, r = j / 4 + 0.246, g = c.clone().multiplyScalar(0.62); L.q(L.v(x - u, y, z - v, t, 0, g), L.v(x + u, y, z + v, r, 0, g), L.v(x + u, y + h, z + v, r, 1, c), L.v(x - u, y + h, z - v, t, 1, c)); } };
  function tumbuhan(root, bagian) { // semak di tepi jalan setapak, pakis di kaki pohon, sulur di batang
    const L = new Lembar(), ok = (x, z, m) => di(x, z) === bagian && lega(x, z, m) && !(lantaiJ(x, z, -0.3) > 0 && lantaiJ(x, z, -0.3) < 1.9), taruh = (x, z, j, n, k = 1) => { const h = [0.75, 1.15, 0.7][j] * k * (0.8 + acak(n) * 0.5); kartu(L, x, 0.02, z, h * [1.7, 1.05, 1.5][j], h, acak(n + 4) * 3, j, W(HIJAU[j][floor(acak(n + 2) * 3)])); };
    const tepi = (p, w, tutup, b) => { for (let i = 0; i < p.length - (tutup ? 0 : 1); i++) { const a = p[i], q = p[(i + 1) % p.length], D = hypot(q[0] - a[0], q[1] - a[1]) || 1, nx = (q[1] - a[1]) / D, nz = -(q[0] - a[0]) / D, blok = floor(i / 5) + b; for (const s of [-1, 1]) { if (acak(blok * 3 + s) < 0.34) continue; const j = floor(acak(blok * 7 + s * 5 + 40) * 3), o = w / 2 + 0.75 + acak(i + s * 9 + b) * 0.5, x = a[0] + nx * o * s, z = a[1] + nz * o * s; if (ok(x, z, 0.35) && !BANGKU.some((t) => hypot(t[0] - x, t[1] - z) < 1.7)) taruh(x, z, j, i + b * 31 + s); } } };
    tepi(LARI, 2.8, true, 1); JALUR.forEach(([p, w], i) => tepi(p, w, false, 60 + i * 9));
    for (const [x, z, s, n] of [...TREM, ...MAHONI]) { if (di(x, z) !== bagian) continue; for (let k = 0; k < 2; k++) { const h = acak(n + k * 3) * 6.28, r = 1.5 + acak(n + k) * 1.3, a = x + sin(h) * r, b = z + cos(h) * r; if (ok(a, b, 0.5)) taruh(a, b, k ? 0 : floor(acak(n + 9) * 2), n + k * 7, 1.1); } if (acak(n + 21) < 0.4) { const t = 2.6 + acak(n + 2) * 1.6; kartu(L, x + 0.12, 0.3, z + 0.03, 1.35 * s, t, n, 3, W(HIJAU[3][floor(n) % 2 ? 1 : 0]), 2); } }
    for (let i = 0; i < 1200; i++) { const x = 1838 + acak(i + 3000) * 212, z = -426 - acak(i + 5000) * 282, k = floor(acak(floor(x / 11) * 7 + floor(z / 11) * 13 + 2) * 3); if (di(x, z) === bagian && acak(floor(x / 17) + floor(z / 17) * 31) < 0.8 && ok(x, z, 0.7)) taruh(x, z, k, i + 9, 0.85 + acak(i) * 0.4); } // rumpun di lantai hutan
    root.add(L.mesh(BH().semak));
  }

  /* ---------- tembok nama ---------- */
  const EMAS = ['#c58d4a', '#b87d3e', '#d39e5a', '#a86f36'];
  const daunLogam = (() => { let g = null; return () => { if (!g) { const s = new THREE.Shape([[-0.03, -0.55], [0.04, -0.55], [0.06, -0.2], [0.3, -0.3], [0.27, -0.12], [0.52, 0], [0.32, 0.08], [0.4, 0.34], [0.2, 0.24], [0.12, 0.3], [0.03, 0.58], [-0.1, 0.32], [-0.2, 0.22], [-0.44, 0.32], [-0.31, 0.06], [-0.5, -0.06], [-0.25, -0.13], [-0.27, -0.32], [-0.05, -0.2]].map((q) => new THREE.Vector2(...q))); g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); } return g.clone(); }; })();
  function tembokNama(root) {
    const Q = {}, K = (m, c, ...b) => kotak(Q, m, c, ...b), batu = '#50565e';
    for (let i = 0; i < 3; i++) K('ubin', ['#4a4d51', '#54575b', '#5e6165'][i], 0, i * 0.16, 1 - i * 0.25, 12.8 - i * 0.8, 0.16, 6.8 - i * 0.5);
    K('polos', batu, 0, 0.48, 0, 8.7, 1.95, 0.7); K('polos', '#aeb1b2', 0, 2.43, 0, 8.95, 0.15, 0.95); K('polos', '#33373c', 0, 0.48, 0.36, 8.72, 0.1, 0.05); for (const x of [-2.9, 0, 2.9]) K('polos', '#454a51', x, 0.58, 0.352, 0.02, 1.85, 0.01);
    // daun logam sepanjang bawah, merambat naik di kedua ujung
    const D = [[-4, 0.95, 1.25], [-4.05, 1.85, 0.8], [-3.55, 1.6, 0.95], [-3.25, 0.85, 0.85], [-2.6, 0.8, 0.75], [-1.95, 0.85, 0.85], [-1.2, 0.8, 0.8], [-0.55, 1.02, 1.05], [0.15, 0.86, 0.8], [0.9, 0.82, 0.75], [1.65, 0.85, 0.8], [2.45, 0.85, 0.9], [3.1, 1.62, 0.7], [3.35, 0.95, 1.25], [3.6, 1.98, 1.05], [4.05, 1.4, 0.8]];
    D.forEach(([x, y, s], i) => isi(Q, 'polos', daunLogam(), EMAS[i % 4], x, y, 0.36, 0, 0, i * 1.3, s, s, 1)); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) isi(Q, 'polos', daunLogam(), EMAS[i + 1], s * 4.36, 1 + i * 0.8, -0.05, 0, s * PI / 2, i * 2, 0.7, 0.7, 1);
    // bola daun: lembaran logam yang saling menindih di atas bonggol berurat
    const bx = -0.4, by = 4.15, bz = -1.7, R = 1.4; isi(Q, 'polos', new THREE.IcosahedronGeometry(R * 0.97, 2), '#6b4a2a', bx, by, bz);
    const n = 330; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, g = new THREE.CircleGeometry(0.21, 5); g.scale(0.72, 1.15, 1); g.rotateZ(acak(i) * 6); g.rotateX(-0.2 - acak(i + 4) * 0.22); const o = new THREE.Object3D(); o.position.set(cos(a) * r, y, sin(a) * r).multiplyScalar(R * (1 + acak(i + 9) * 0.035)); o.lookAt(o.position.clone().multiplyScalar(2)); o.updateMatrix(); g.applyMatrix4(o.matrix); isi(Q, 'polos', g, ['#b98748', '#a5743a', '#cb9a5a', '#8f6230', '#d9ae70'][floor(acak(i + 77) * 5)], bx, by, bz); }
    isi(Q, 'polos', G.cyl(0.62, 0.5, 2.2, 10), '#7d5128', bx, 1.55, bz); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, P = [], q = 0.9 + acak(i) * 0.45; dahan(P, [bx + cos(a) * 0.5, 1.9 + acak(i + 3) * 0.4, bz + sin(a) * 0.5], [bx + cos(a) * q, 2.75 + acak(i + 6) * 0.5, bz + sin(a) * q], 0.12, 0.05, ['#a56a34', '#8a5527', '#bb8145'][i % 3], 4); isi(Q, 'polos', ...P[0]); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; isi(Q, 'polos', daunLogam(), EMAS[i % 4], bx + cos(a) * 1.18, 2.95 + acak(i) * 0.25, bz + sin(a) * 1.18, -0.7, PI / 2 - a, i, 0.75, 0.75, 1); }
    const g = selesai(root, Q, NAMAF);
    papan(g, 5.7, 1.15, -0.12, 1.76, 0.40, (c, w, h) => { c.clearRect(0, 0, w, h); for (const [o, k] of [[4, '#14171b'], [2, '#7d8288'], [0, '#e6e9ea']]) { c.fillStyle = k; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = `700 ${h * 0.47}px Georgia, serif`; c.fillText('Hutan', o + 4, h * 0.5 + o, w * 0.32); c.font = `700 ${h * 0.55}px Georgia, serif`; c.fillText('JOYOBOYO', w * 0.345 + o, h * 0.5 + o, w * 0.64); c.textAlign = 'right'; c.font = `700 ${h * 0.24}px Georgia, serif`; c.fillText('Kota KEDIRI', w * 0.985 + o * 0.6, h * 0.82 + o * 0.6); } }, { tembus: true, px: 120 });
  }

  /* ---------- gerbang kerucut: empat kaki mekar, panel berlubang segitiga, kisi tegak di atas ---------- */
  function gerbang(root, Q) {
    const [gx, gz] = GERBANG, L = new Lembar(), T = 8.6, lebar = (y) => 3.3 + (0.72 - 3.3) * y / T, warna = (y) => { const k = [[0, '#b98ba6'], [2, '#d08f98'], [3.1, '#e2745c'], [5.4, '#ea6a38'], [6.8, '#f08f30'], [8.6, '#f4bf3e']]; for (let i = 1; i < k.length; i++) if (y <= k[i][0]) return W(k[i - 1][1]).lerp(W(k[i][1]), (y - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return W('#f4bf3e'); };
    const sudut = (y, i) => { const w = lebar(y), t = w * 0.3, h = PI / 2 * floor(i / 2), [p, q] = i % 2 ? [w, w - t] : [w - t, w]; return [gx + p * cos(h) - q * sin(h), gz + p * sin(h) + q * cos(h)]; }; // delapan sudut: sisi panjang diselingi sisi pendek di pojok
    const Y = [0, 1.45, 2.9, 4.3, 5.7], muka = (i, y0, y1, x0 = 0, x1 = 1, x2 = x0, x3 = x1) => { const a = sudut(y0, i), b = sudut(y0, (i + 1) % 8), c = sudut(y1, (i + 1) % 8), d = sudut(y1, i), t = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], P = [t(a, b, x0), t(a, b, x1), t(d, c, x3), t(d, c, x2)], nx = (a[0] + b[0]) / 2 - gx, nz = (a[1] + b[1]) / 2 - gz, D = hypot(nx, nz), W0 = hypot(b[0] - a[0], b[1] - a[1]), W1 = hypot(c[0] - d[0], c[1] - d[1]), k = P.map(([x, z], j) => L.v(x, j < 2 ? y0 : y1, z, (j < 2 ? [x0, x1][j] * W0 - W0 / 2 : [x3, x2][j - 2] * W1 - W1 / 2) / 2.6 + i * 0.3, (j < 2 ? y0 : y1) / 2.6, warna(j < 2 ? y0 : y1), nx / D, 0.3, nz / D)); L.q(...k); };
    // sudut(…): i genap -> sisi pendek (kaki), i ganjil -> sisi panjang (bukaan)
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { if (i % 2 === 0 || k >= 2) { muka(i, Y[k], Y[k + 1]); continue; } if (k === 0) { muka(i, 0, Y[1], 0, 0.06, 0, 0.13); muka(i, 0, Y[1], 0.94, 1, 0.87, 1); } else { muka(i, Y[1], Y[2], 0, 0.13, 0, 0.34); muka(i, Y[1], Y[2], 0.87, 1, 0.66, 1); } }
    root.add(L.mesh(BH().lubang, true));
    // kisi tegak
    for (let i = 0; i < 8; i++) { const n = i % 2 ? 9 : 4; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; for (const [y0, y1] of [[5.7, 7.15], [7.15, 8.6]]) { const p = (y) => { const a = sudut(y, i), b = sudut(y, (i + 1) % 8); return [X(a[0] + (b[0] - a[0]) * t), y, Z(a[1] + (b[1] - a[1]) * t)]; }, P = []; dahan(P, p(y0), p(y1), 0.055, 0.05, warna((y0 + y1) / 2), 4); isi(Q, 'polos', ...P[0]); } } }
    for (const y of [2.9, 5.7, 7.15, 8.55]) { const p = Array.from({ length: 8 }, (_, i) => [...sudut(y, i), y]); susur(Q, 'polos', warna(y).multiplyScalar(0.92), p, 0, 0.12, 0.14, -0.07, true); }
    for (let i = 0; i < 8; i += 2) { const a = sudut(0, i), b = sudut(0, i + 1); kotak(Q, 'polos', '#a9a69c', X((a[0] + b[0]) / 2), 0, Z((a[1] + b[1]) / 2), 1.7, 0.14, 0.8, -atan2(b[1] - a[1], b[0] - a[0])); }
    // tong air cuci tangan biru dan bak tanaman beton di tepi parkiran
    for (const x of [-4.6, 4.6]) { const u = X(gx + x), v = Z(gz + 3.2); for (const s of [-1, 1]) for (const t of [-1, 1]) kotak(Q, 'polos', '#8f9498', u + s * 0.28, 0, v + t * 0.28, 0.06, 0.85, 0.06); isi(Q, 'polos', G.cyl(0.36, 0.36, 0.95, 14), '#2557a0', u, 1.32, v); for (const y of [1.05, 1.32, 1.6]) isi(Q, 'polos', G.cyl(0.375, 0.375, 0.05, 14), '#1d4684', u, y, v); kotak(Q, 'polos', '#e9ecee', u, 1.15, v + 0.355, 0.4, 0.34, 0.03); }
    for (const x of [-9, -6.6, 7, 9.6, 12.2]) { kotak(Q, 'polos', '#8c8d88', X(gx + x), 0, Z(gz + 4 + x / 6), 1.3, 0.55, 0.8, -0.165); for (let i = 0; i < 3; i++) isi(Q, 'polos', G.ball(0.36, 7), ['#6f9a3a', '#c9402f', '#86ad3e'][i], X(gx + x - 0.4 + i * 0.4), 0.78, Z(gz + 4 + x / 6)); }
  }
  for (const x of [-9, -6.6, 7, 9.6, 12.2]) padat(F, X(GERBANG[0] + x), Z(GERBANG[1] + 4 + x / 6), 1.3, 1.2, 0.6); for (const x of [-4.6, 4.6]) padat(F, X(GERBANG[0] + x), Z(GERBANG[1] + 3.2), 1.2, 1.2, 1.8);

  /* ---------- panel Panji Galuh: pelat baja abu berukir, berlapis menjauh ---------- */
  function panji(root) {
    const map = canvasTex(512, 512, (c) => { c.clearRect(0, 0, 512, 512);
      const isiUkir = (jalur, b) => { c.save(); c.beginPath(); jalur(); c.closePath(); c.fillStyle = '#2f2430'; c.fill(); c.clip(); c.strokeStyle = '#6d5a68'; c.lineWidth = 2; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(acak(i + b) * 512, acak(i + b + 90) * 512, 4 + acak(i) * 8, i, i + 4.4); c.stroke(); } c.restore(); }, poli = (p) => () => p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
      const baja = (p) => { c.beginPath(); poli(p)(); c.closePath(); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#d5d9da'); g.addColorStop(1, '#a9afb1'); c.fillStyle = g; c.fill(); c.strokeStyle = '#858b8e'; c.lineWidth = 4; c.stroke(); };
      // kiri: wajah topeng dari samping, hidung panjang dan ikal di dahinya
      baja([[58, 42], [196, 8], [184, 66], [240, 78], [226, 128], [176, 132], [208, 196], [150, 214], [186, 300], [168, 360], [196, 430], [170, 508], [14, 508], [52, 440], [30, 372], [62, 318], [74, 220], [60, 150]]);
      isiUkir(poli([[78, 66], [166, 44], [150, 92], [92, 118]]), 3); isiUkir(poli([[84, 168], [160, 150], [172, 190], [126, 212], [150, 292], [96, 306]]), 30); c.lineWidth = 15; c.strokeStyle = '#c4c9cb'; c.beginPath(); c.arc(40, 160, 25, 0, 7); c.stroke(); c.beginPath(); c.arc(118, 142, 23, 0.4, 5.4); c.stroke();
      c.strokeStyle = '#6e7478'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(48, 338 + i * 27); c.quadraticCurveTo(110, 366 + i * 27, 172, 334 + i * 27); c.stroke(); }
      // kanan: tubuh bermahkota tinggi dengan sayap bergaris
      baja([[330, 6], [430, 42], [470, 128], [424, 160], [500, 180], [508, 290], [470, 330], [496, 508], [300, 508], [326, 420], [286, 330], [318, 236], [292, 150], [336, 96]]);
      isiUkir(poli([[348, 48], [414, 70], [436, 126], [392, 150], [350, 122]]), 50); isiUkir(poli([[384, 186], [474, 200], [476, 268], [404, 292], [360, 240]]), 71); isiUkir(poli([[312, 172], [346, 166], [352, 230], [330, 244]]), 99); c.strokeStyle = '#7a8084'; c.lineWidth = 9; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(322, 366 + i * 24); c.quadraticCurveTo(388, 366 + i * 24, 470, 318 + i * 27); c.stroke(); }
    }), m = lam({ map, alphaTest: 0.5, side: THREE.DoubleSide }), P = [];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(2, 4.2), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, (u.getX(k) + (s > 0 ? 1 : 0)) / 2); g.translate(s * 2.7, 2.1 - i * 0.1, 6 - i * 2.4); P.push(g); }
    const pos = [], nor = [], tu = [], idx = []; P.forEach((g, k) => { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); tu.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + k * 4); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); g.setIndex(idx); const me = new THREE.Mesh(g, m); me.position.set(PANJIF.x, 0, PANJIF.z); me.rotation.y = PANJIF.h; root.add(me);
  }

  /* ---------- jembatan tajuk ---------- */
  const KUNING = '#c0954a', KUNING2 = '#a67d3a', PAPANK = '#a87d4c';
  function jembatan(root, Q) {
    const L = new Lembar(), cK = W(KUNING), jeruji = (p, o, tutup) => { let s = 0, a0, b0; const n = p.length; for (let i = 0; i < (tutup ? n + 1 : n); i++) { const q = p[i % n], a = p[tutup ? (i + n - 1) % n : max(0, i - 1)], b = p[tutup ? (i + 1) % n : min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], D = hypot(dx, dz), x = q[0] + dz / D * o, z = q[1] - dx / D * o; if (i) s += hypot(q[0] - p[(i - 1) % n][0], q[1] - p[(i - 1) % n][1]); const l = L.v(x, q[2] + 0.08, z, s / 1.1, 0, cK), r = L.v(x, q[2] + 1.05, z, s / 1.1, 1, cK); if (i) L.q(a0, l, r, b0); a0 = l; b0 = r; } };
    const tiang = (x, z, y0, y1, r, c = KUNING) => isi(Q, 'polos', new THREE.CylinderGeometry(r, r, y1 - y0, 6, 1, true), c, X(x), (y0 + y1) / 2, Z(z));
    const bebas = (x, z) => jarak(LARI, x, z, true) > 1.75 && JALUR.every(([p, w]) => jarak(p, x, z) > w / 2 + 0.35);
    for (const r of RUAS) { susur(Q, 'polos', PAPANK, r, 0, LJ * 2, 0.12, -0.12); for (const s of [-1, 1]) { susur(Q, 'polos', KUNING2, r, s * LJ, 0.14, 0.3, -0.27); susur(Q, 'polos', KUNING, r, s * LJ, 0.09, 0.09, 1.05); jeruji(r, s * LJ); }
      r.forEach((q, i) => { const a = r[max(0, i - 1)], b = r[min(r.length - 1, i + 1)], D = hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / D, nz = -(b[0] - a[0]) / D; for (const s of [-1, 1]) { const x = q[0] + nx * s * LJ, z = q[1] + nz * s * LJ; if (i % 2 === 0) tiang(x, z, q[2], q[2] + 1.1, 0.05); if (i % 3 === 1 && q[2] > 0.7) { const x2 = q[0] + nx * s * 0.8, z2 = q[1] + nz * s * 0.8; if (bebas(x2, z2)) tiang(x2, z2, 0, q[2] - 0.12, 0.13); } } if (i % 3 === 1 && q[2] > 0.7) kotak(Q, 'polos', KUNING2, X(q[0]), q[2] - 0.34, Z(q[1]), 2, 0.2, 0.14, -atan2(nz, nx)); }); }
    // dek bundar mengelilingi batang, pagarnya terbuka di mulut jembatan
    for (const [x, z] of POHON_DEK) { const g = new THREE.RingGeometry(0.85, RD, 32, 1); g.rotateX(-PI / 2); isi(Q, 'polos', g, PAPANK, X(x), TJ, Z(z)); const g2 = new THREE.RingGeometry(0.85, RD, 32, 1); g2.rotateX(PI / 2); isi(Q, 'polos', g2, '#7e5f38', X(x), TJ - 0.14, Z(z)); susur(Q, 'polos', KUNING2, lingkaran(x, z, RD, 32, TJ), 0, 0.14, 0.3, -0.27, true);
      let seg = []; const tutup = () => { if (seg.length > 1) { susur(Q, 'polos', KUNING, seg, 0, 0.09, 0.09, 1.05); jeruji(seg, 0); } seg = []; }; const mulut = (h) => RUAS.some((r) => [r[0], r.at(-1)].some((q) => hypot(q[0] - x, q[1] - z) < RD + 0.2 && hypot(q[0] - x - cos(h) * RD, q[1] - z - sin(h) * RD) < 1.12)); let h0 = 0; while (!mulut(h0) && h0 < 7) h0 += 0.05; for (let i = 0; i <= 64; i++) { const h = h0 + i / 64 * 2 * PI; if (mulut(h)) tutup(); else { seg.push([x + cos(h) * RD, z + sin(h) * RD, TJ]); if (i % 5 === 0) tiang(x + cos(h) * RD, z + sin(h) * RD, TJ, TJ + 1.1, 0.05); } } tutup();
      for (let i = 0; i < 8; i++) { const h = i / 8 * 2 * PI + 0.2, a = x + cos(h) * 2.7, b = z + sin(h) * 2.7; if (bebas(a, b)) { tiang(a, b, 0, TJ - 0.12, 0.17, i % 3 ? KUNING : '#cda45c'); if (i % 2) tiang(x + cos(h + 0.17) * 2.75, z + sin(h + 0.17) * 2.75, 0, TJ - 0.12, 0.12, KUNING2); } } for (let i = 0; i < 4; i++) { const h = i / 4 * PI; for (const s of [-1, 1]) kotak(Q, 'polos', KUNING2, X(x + cos(h) * 2.1 * s), TJ - 0.32, Z(z + sin(h) * 2.1 * s), 2.6, 0.18, 0.12, -h); } }
    root.add(L.mesh(BH().jeruji));
    // lengkung kawat berbentuk lonceng dengan lampu gantung di atas jembatan
    const lm = []; for (const [k, r] of [[1, 0.35], [2, 0.5], [3, 0.65], [4, 0.4], [5, 0.55]]) { const i = floor(RUAS[k].length * r), q = RUAS[k][i], b = RUAS[k][i + 1], D = hypot(b[0] - q[0], b[1] - q[1]), nx = (b[1] - q[1]) / D, nz = -(b[0] - q[0]) / D; for (const o of [0, 1.1]) { const cx = q[0] + (b[0] - q[0]) / D * o, cz = q[1] + (b[1] - q[1]) / D * o; pipa(Q, '#b8b09a', [[-1.05, 1.1], [-1.02, 1.9], [-0.72, 2.4], [-0.6, 2.9], [-0.3, 3.3], [0, 3.42], [0.3, 3.3], [0.6, 2.9], [0.72, 2.4], [1.02, 1.9], [1.05, 1.1]].map(([a, y]) => [X(cx + nx * a), TJ + y, Z(cz + nz * a)]), 0.025, 4); isi(Q, 'polos', new THREE.CylinderGeometry(0.05, 0.2, 0.24, 10, 1), '#8a8d8c', X(cx), TJ + 2.98, Z(cz)); lm.push([G.ball(0.09, 6), '#fff', X(cx), TJ + 2.83, Z(cz)]); } }
    return lm;
  }

  /* ---------- amfiteater ---------- */
  const RAPAT = new Map(), rapat = (m) => { let q = RAPAT.get(m); if (!q) { q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.polygonOffset = true; q.polygonOffsetFactor = q.polygonOffsetUnits = -4; RAPAT.set(m, q); } return q; };
  function amfiteater(root, Q) {
    const [cx, cz] = PANGGUNG, W2 = 1.38; const busur = (r0, r1, y, c, m = 'ubin') => { for (let k = 0; k < 4; k++) { const h0 = k * PI / 2, a0 = Math.asin(W2 / r0), a1 = Math.asin(W2 / r1), n = 12, p = [], idx = [], v = (r, h, Y) => { p.push(X(cx + cos(h) * r), Y, Z(cz + sin(h) * r)); }; const f = (A, B0) => { const s = p.length / 3; for (let i = 0; i <= n; i++) { const t = i / n; A(t); B0(t); } for (let i = 0; i < n; i++) idx.push(s + i * 2, s + i * 2 + 1, s + i * 2 + 2, s + i * 2 + 1, s + i * 2 + 3, s + i * 2 + 2); };
        const H0 = (t) => h0 + a0 + (PI / 2 - 2 * a0) * t, H1 = (t) => h0 + a1 + (PI / 2 - 2 * a1) * t; f((t) => v(r0, H0(t), y), (t) => v(r1, H1(t), y)); // muka atas
        for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; const e = idx.length; f((t) => v(r0, H0(t), 0), (t) => v(r0, H0(t), y)); for (let i = e; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
        for (const [t, b] of [[0, 1], [1, 0]]) { const s = p.length / 3; v(r0, H0(t), 0); v(r0, H0(t), y); v(r1, H1(t), y); v(r1, H1(t), 0); b ? idx.push(s, s + 1, s + 2, s, s + 2, s + 3) : idx.push(s, s + 2, s + 1, s, s + 3, s + 2); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); const g2 = g.toNonIndexed(); g2.computeVertexNormals(); isi(Q, m, g2, c, 0, 0, 0); } };
    ['#b4b1a8', '#aba89f', '#b4b1a8', '#a19e96'].forEach((c, i) => busur(RL[i], RL[i + 1], 0.28 * (i + 1), c));
    // lereng rumput di luar undakan
    for (let k = 0; k < 4; k++) { const h0 = k * PI / 2, a = Math.asin(W2 / RL[4]), b = Math.asin(W2 / RL[5]), n = 14, p = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, u = h0 + a + (PI / 2 - 2 * a) * t, w = h0 + b + (PI / 2 - 2 * b) * t; p.push(X(cx + cos(u) * RL[4]), 1.12, Z(cz + sin(u) * RL[4]), X(cx + cos(w) * RL[5]), 0.02, Z(cz + sin(w) * RL[5])); if (i) { const s = i * 2; ix.push(s - 2, s, s - 1, s - 1, s, s + 1); } }
      for (const [i, bl] of [[0, 1], [n, 0]]) { const s = p.length / 3, j = i * 6; p.push(p[j], 1.12, p[j + 2], p[j + 3], 0.02, p[j + 5], p[j], 0, p[j + 2]); bl ? ix.push(s, s + 1, s + 2) : ix.push(s, s + 2, s + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const g2 = g.toNonIndexed(); g2.computeVertexNormals(); isi(Q, 'polos', g2, '#74964a', 0, 0, 0); }
    // lingkaran pasir berbibir batu, tegel lorong
    const g = new THREE.CircleGeometry(6.6, 40); g.rotateX(-PI / 2); const D = {}; isi(D, 'polos', g, '#cdb78f', X(cx), 0.075, Z(cz)); const g3 = new THREE.RingGeometry(6.6, 7.42, 48); g3.rotateX(-PI / 2); isi(D, 'ubin', g3, '#a9a599', X(cx), 0.08, Z(cz)); for (let i = 0; i < 44; i++) { const h = i / 44 * 2 * PI; isi(Q, 'polos', new THREE.IcosahedronGeometry(0.2, 0), ['#8d8b84', '#a19e95', '#7d7b75'][i % 3], X(cx + cos(h) * 6.6), 0.1, Z(cz + sin(h) * 6.6), i, i, 0, 1.2, 0.55, 1); }
    for (const h of LORONG) kotak(D, 'ubin', '#a9a599', X(cx + cos(h) * 10.8), 0.01, Z(cz + sin(h) * 10.8), 6.9, 0.065, 2.7, -h);
    for (const m of selesai(root, D).children) m.material = rapat(m.material); // tanpa ini lantai tertutup tanah saat dilihat dari jauh
  }

  /* ---------- menara air, kamar mandi, kebun anggrek ---------- */
  function menara(Q) {
    const u = X(MENARA[0]), v = Z(MENARA[1]), beton = '#d6d3c8'; for (let i = 0; i < 8; i++) { const h = i / 8 * 2 * PI + 0.2; const P = []; dahan(P, [u + cos(h) * 3.9, 0, v + sin(h) * 3.9], [u + cos(h) * 3.2, 6.2, v + sin(h) * 3.2], 0.24, 0.2, beton, 6); isi(Q, 'polos', ...P[0]); } isi(Q, 'polos', G.cyl(0.9, 0.9, 6.2, 12), '#c4c1b6', u, 3.1, v); for (const y of [2, 4.1]) isi(Q, 'polos', new THREE.TorusGeometry(3.72 - y * 0.11, 0.12, 5, 20), beton, u, y, v, PI / 2);
    isi(Q, 'polos', G.cyl(4, 3.3, 0.7, 20), '#bfbcb1', u, 6.4, v); isi(Q, 'polos', G.cyl(4, 4, 3, 20), beton, u, 8.2, v); isi(Q, 'polos', G.cyl(4.04, 4.04, 0.5, 20), '#3f7fb0', u, 8.3, v); isi(Q, 'polos', G.cyl(0.4, 4.3, 1, 20), '#8d8f8d', u, 10.2, v); for (const s of [-1, 1]) kotak(Q, 'polos', '#6e7274', u + 4.12, 0, v + s * 0.22, 0.05, 9.8, 0.05); for (let y = 0.4; y < 9.7; y += 0.45) kotak(Q, 'polos', '#6e7274', u + 4.12, y, v, 0.04, 0.04, 0.44);
  }
  function kamarAnggrek(Q, QK) {
    const K = (m, c, ...b) => kotak(QK, m, c, ...b); K('polos', '#e6e0d0', 0, 0, 0, 7.6, 3, 5); K('batu', '#a39e92', 0, 0, 0, 7.7, 0.8, 5.1); isi(QK, 'genteng', atap(9, 6.4, 1.6, 4), '#9a5638', 0, 3, 0); for (const [x, c] of [[-2.4, '#3f7fb0'], [2.4, '#c4577e']]) { K('polos', '#5a4030', x, 0.05, 2.56, 1, 2.1, 0.08); K('polos', c, x, 2.35, 2.58, 1.1, 0.35, 0.06); } for (const x of [-0.8, 0.8]) K('polos', '#7d9aa0', x, 1.9, 2.54, 0.8, 0.5, 0.06); isi(QK, 'polos', G.cyl(0.55, 0.55, 1.2, 12), '#d9822e', 3.2, 4.9, -1.2); K('polos', '#7a7c7a', 3.2, 3.2, -1.2, 1, 1.12, 1);
    // rumah paranet anggrek: rangka tipis, rak bertingkat, pot gantung berbunga
    const [ax, az] = [X(ANGGREK[0]), Z(ANGGREK[1])]; for (const x of [-4.4, 0, 4.4]) for (const z of [-2.6, 2.6]) kotak(Q, 'polos', '#8a9296', ax + x, 0, az + z, 0.09, 2.7, 0.09); kotak(Q, 'polos', '#3f5a45', ax, 2.7, az, 9.2, 0.05, 5.6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kotak(Q, 'polos', '#8c6a42', ax + s * (3.3 + i * 0.33), 0, az, 0.34, 0.45 + i * 0.35, 3.8);
    for (let i = 0; i < 42; i++) { const s = i % 2 ? 1 : -1, k = i % 3, x = ax + s * (3.3 + k * 0.33), z = az - 1.75 + floor(i / 6) * 0.58, y = 0.45 + k * 0.35; isi(Q, 'polos', G.cyl(0.1, 0.07, 0.15, 6), '#a5552f', x, y + 0.08, z); isi(Q, 'polos', new THREE.IcosahedronGeometry(0.15, 0), '#5f9440', x, y + 0.26, z); isi(Q, 'polos', new THREE.IcosahedronGeometry(0.1, 0), ['#d873b4', '#f3e6ef', '#f0b63c', '#a45ac0', '#e2583e'][i % 5], x + 0.04, y + 0.44, z); }
  }

  /* ---------- arena bermain: kolam pasir dan balok titian kayu merah, lorong besi hijau, tembok lengkung ---------- */
  function bermain(root) {
    const Q = {}, K = (c, ...b) => kotak(Q, 'polos', c, ...b), kayu = '#8a3f28', hijau = '#3fae46'; const g = new THREE.CircleGeometry(9.2, 36); g.rotateX(-PI / 2); isi(Q, 'polos', g, '#dcc598', 0, 0.07, 0); isi(Q, 'polos', new THREE.TorusGeometry(9.3, 0.16, 5, 48), '#c4c0b4', 0, 0.06, 0, PI / 2);
    const balok = (a, b, r = 0.2, c = kayu) => { const P = []; dahan(P, a, b, r, r, c, 8); isi(Q, 'polos', ...P[0]); for (const q of [a, b]) isi(Q, 'polos', G.ball(r, 8), '#b06a44', ...q, 0, 0, 0, 0.98, 0.98, 0.98); };
    { const c = cos(0.5), s = sin(0.5), f = (x, y, z) => [-1.2 + x * c + z * s, y, 1 - x * s + z * c]; for (const x of [-2.3, 0, 2.3]) balok(f(x, 0, 0), f(x, 0.75, 0), 0.22, '#7a3522'); balok(f(-2.6, 0.62, 0), f(0.3, 0.9, 0), 0.19); balok(f(-0.3, 0.95, 0.1), f(2.7, 0.6, 0.1), 0.19); }
    { const c = cos(-0.7), s = sin(-0.7), f = (x, y, z) => [2.4 + x * c + z * s, y, -1.8 - x * s + z * c]; for (const x of [-2, 2]) balok(f(x, 0, 0), f(x, 0.9, 0), 0.24, '#7a3522'); balok(f(-2.4, 0.8, 0), f(2.4, 0.55, 0), 0.2); balok(f(-1.6, 0.35, 0.2), f(1.8, 0.3, 0.2), 0.18, '#9a4a30'); }
    // lorong rangka hijau yang bisa dilewati
    for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.95, z = 6.6; for (const s of [-1, 1]) K(hijau, x, 0, z + s * 1.15, 0.09, 2.5 + (i % 2) * 0.45, 0.09); K(hijau, x, 2.45 + (i % 2) * 0.45, z, 0.09, 0.09, 2.4); } for (const s of [-1, 1]) for (const y of [2.42]) K('#2f8f38', 0.2, y, 6.6 + s * 1.15, 7.8, 0.08, 0.08);
    // ayunan
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const P = []; dahan(P, [6.6 + t * 0.9, 0, -5.4 + s * 1.7], [6.6, 2.4, -5.4 + s * 1.4], 0.06, 0.06, '#d8432f', 6); isi(Q, 'polos', ...P[0]); } K('#d8432f', 6.6, 2.36, -5.4, 0.1, 0.1, 3.1); for (const z of [-0.65, 0.65]) { for (const s of [-1, 1]) K('#5a5d60', 6.6, 0.5, -5.4 + z + s * 0.24, 0.025, 1.9, 0.025); K('#f2b53c', 6.6, 0.46, -5.4 + z, 0.28, 0.05, 0.54); }
    // perosotan
    K('#2f8fbf', -7, 1.55, -6.3, 1.2, 0.1, 1.3); for (const x of [-0.5, 0.5]) for (const z of [-0.55, 0.55]) K('#f2b53c', -7 + x, 0, -6.3 + z, 0.09, 2.5, 0.09); isi(Q, 'genteng', atap(1.6, 1.7, 0.6, 0.02), '#d8432f', -7, 2.5, -6.3); K('#f2b53c', -7, 0.72, -4.35, 0.75, 0.07, 3.05, 0, 0.53); for (const s of [-1, 1]) K('#e29a2a', -7 + s * 0.4, 0.75, -4.35, 0.06, 0.24, 3.05, 0, 0.53); for (let i = 0; i < 5; i++) K('#8a9296', -7, 0.25 + i * 0.28, -7.3 + i * 0.07, 0.8, 0.06, 0.12);
    // tembok lengkung toska dan merah muda
    for (const [x, z, c] of [[-3.4, -8.6, '#58b5a4'], [2, -9.4, '#cf7f78']]) { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(-2.1, 0.55); s.quadraticCurveTo(-0.6, 1.5, 0.7, 0.75); s.quadraticCurveTo(1.6, 0.4, 2.1, 0.8); s.lineTo(2.1, 0); for (const a of [-1.2, 0.2, 1.4]) { const h = new THREE.Path(); h.absarc(a, 0.42, 0.18, 0, 2 * PI, true); s.holes.push(h); } isi(Q, 'polos', new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 8 }), c, x, 0, z - 0.15); }
    selesai(root, Q, MF);
  }

  /* ---------- perabot sepanjang jalan: lampu taman hitam, bangku bermotif daun, tempat sampah ---------- */
  function perabot(Q, bagian) {
    const lm = [], lampu = (x, z) => { if (di(x, z) !== bagian) return; const u = X(x), v = Z(z); kotak(Q, 'polos', '#232527', u, 0, v, 0.13, 0.72, 0.13); lm.push([G.flat(0.16, 0.2, 0.16), '#fff', u, 0.82, v]); kotak(Q, 'polos', '#232527', u, 0.92, v, 0.27, 0.06, 0.27); };
    const deret = (p, w, tutup, L) => { let s = L / 2, k = 0; for (let i = 0; i + (tutup ? 0 : 1) < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], D = hypot(b[0] - a[0], b[1] - a[1]); s += D; if (s < L) continue; s = 0; const o = (k++ % 2 ? 1 : -1) * (w / 2 + 0.3), x = a[0] + (b[1] - a[1]) / D * o, z = a[1] - (b[0] - a[0]) / D * o; if (jarak(LARI, x, z, true) > 1.55 && JALUR.every(([q, r]) => jarak(q, x, z) > r / 2 + 0.15) && !lantaiJ(x, z, -0.3) && hypot(x - PANGGUNG[0], z - PANGGUNG[1]) > 14.4) lampu(x, z); } }; deret(LARI, 2.8, true, 11); for (const [p, w] of JALUR) deret(p, w, false, 9);
    BANGKU.forEach(([x, z, h], i) => { if (di(x, z) !== bagian) return; const u = X(x), v = Z(z), c = cos(h), s = sin(h), at = (a, b) => [u + a * c + b * s, v - a * s + b * c]; const T = (col, a, y, b, w, t, d, rx = 0) => { const [p, q] = at(a, b); kotak(Q, 'polos', col, p, y, q, w, t, d, h, rx); }; for (const a of [-0.65, 0.65]) T('#3c4043', a, 0, 0, 0.09, 0.44, 0.42); T('#7fa04a', 0, 0.44, 0, 1.7, 0.06, 0.48); T('#6d8f3e', 0, 0.55, -0.25, 1.7, 0.42, 0.05, -0.18); for (let k = 0; k < 5; k++) T('#a9c468', -0.64 + k * 0.32, 0.6, -0.21, 0.09, 0.3, 0.03, -0.18);
      if (i % 2 === 0) for (const [k, col] of [[0, '#3f9b52'], [1, '#e0b13a'], [2, '#c8402c']]) { const [p, q] = at(1.35 + k * 0.42, 0); isi(Q, 'polos', G.cyl(0.18, 0.15, 0.62, 8), col, p, 0.36, q); isi(Q, 'polos', G.cyl(0.2, 0.2, 0.05, 8), '#33373a', p, 0.7, q); } });
    return lm;
  }
  const nyalakan = (root, l) => { if (!l.length) return; const me = new THREE.Mesh(merge(l), BH().lampu); me.position.set(F.x, 0, F.z); me.userData.noShadow = true; root.add(me);
    const L = new Lembar(); for (const [, , x, y, z] of l) { if (y > 2) continue; const a = x + F.x, b = z + F.z, R = 2.6; L.q(L.v(a - R, 0.13, b + R, 0, 0, PUTIH), L.v(a + R, 0.13, b + R, 1, 0, PUTIH), L.v(a + R, 0.13, b - R, 1, 1, PUTIH), L.v(a - R, 0.13, b - R, 0, 1, PUTIH)); } root.add(L.mesh(BH().sinar)); };

  // satu bagian taman: tanah, pohon, semak dan perabotnya
  const dasar = (p, b) => { const root = new THREE.Group(), Q = {}, ini = (t) => di(t[0], t[1]) === b; hampar(root, p, 0.03, BH().tanah, 13); tanam(root, TREM.filter(ini), 0); tanam(root, MAHONI.filter(ini), 2); tumbuhan(root, b); return [root, Q, perabot(Q, b)]; };
  const motor = (Q, x, z, c, i) => { const [a0, b0] = PARKIR.ke(x, z), h = PARKIR.h, co = cos(h), si = sin(h), K = (w, a, y, b, p, t, d, rx = 0) => kotak(Q, 'polos', w, X(a0) + a * co + b * si, y, Z(b0) - a * si + b * co, p, t, d, h, rx); // motor parkir sederhana, moncongnya ke +z
    for (const b of [-0.6, 0.62]) isi(Q, 'polos', G.cyl(0.27, 0.27, 0.09, 9), '#1d1e20', X(a0) + b * si, 0.315, Z(b0) + b * co, 0, h, PI / 2); K(c, 0, 0.42, -0.42, 0.26, 0.3, 0.72, 0.12); K('#1f2022', 0, 0.72, -0.3, 0.25, 0.1, 0.72); K(c, 0, 0.3, 0.02, 0.22, 0.12, 0.5); K(c, 0, 0.42, 0.42, i % 2 ? 0.36 : 0.26, 0.5, 0.1, -0.3); K(c, 0, 0.55, 0.62, 0.12, 0.08, 0.5); K('#55585b', 0, 0.92, 0.36, 0.62, 0.05, 0.05); K(c, 0, 0.84, 0.42, 0.24, 0.16, 0.16); K('#f3efdc', 0, 0.87, 0.5, 0.14, 0.09, 0.03); K('#c8202c', 0, 0.62, -0.8, 0.16, 0.08, 0.04); };
  function selatan() {
    const [root, Q, lm] = dasar(SELATAN, 0);
    hampar(root, [1837, -440.4, 1916, -425.2, 1905, -444.8, 1874.5, -449.8, 1860, -453, 1841, -456], 0.045, BH().rumput, 3); // parkiran grass block
    { const p = [[-6.8, 4.2], [6.8, 4.2], [6.8, 7.4], [-6.8, 7.4]].map(([a, b]) => NAMAF.ke(a, b)), s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(X(x), -Z(z)))), g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); isi(Q, 'ubin', g, '#8f9294', 0, 0.065, 0); } // pelataran depan tembok nama
    tembokNama(root); gerbang(root, Q); panji(root); [...MOTOR, ...MOTOR2].forEach(([x, z], i) => motor(Q, x, z, ['#2b2d35', '#c8202c', '#2f6f9f', '#e9e4d6', '#3a3f4a'][i % 5], i)); menara(Q);
    const px = X(1842), pz = Z(-446.5); for (const s of [-1, 1]) kotak(Q, 'polos', '#4a4f55', px + 0.06, 0, pz + s * 0.6, 0.07, 2.2, 0.07); kotak(Q, 'polos', '#1d4a84', px, 1.27, pz, 0.05, 0.96, 1.56); // papan parkir menghadap jalan
    const gr = selesai(root, Q); nyalakan(root, lm); papan(gr, 1.5, 0.9, px - 0.055, 1.75, pz, (c, w, h) => { c.fillStyle = '#23579a'; c.fillRect(0, 0, w, h); tulis(c, 'PARKIR', w / 2, h * 0.36, h * 0.42, '#fff'); tulis(c, 'Taman Hutan Joyoboyo', w / 2, h * 0.74, h * 0.17, '#fff', '700', undefined, w * 0.9); }, { ry: -PI / 2 });
    return root;
  }
  function tengah() {
    const [root, Q, lm] = dasar(TENGAH, 1), L = new Lembar(); pita(L, LARI, 2.8, 0.07, 0, true); for (const [p, w] of JALUR) pita(L, p, w, 0.055, 0.5, false); root.add(L.mesh(BH().jalan)); // semua jalan taman sekaligus
    lm.push(...jembatan(root, Q)); amfiteater(root, Q); selesai(root, Q); nyalakan(root, lm); return root;
  }
  function bagianUtara() { const [root, Q, lm] = dasar(UTARA, 2), QK = {}; bermain(root); kamarAnggrek(Q, QK); selesai(root, QK, KAMARF); selesai(root, Q); nyalakan(root, lm); return root; }
  S.buat = { joyoboyo: selatan, joyoboyo3: tengah, joyoboyo2: bagianUtara };

  let T = 0;
  S.update = (dt, px, pz) => {
    T += dt; uW.value = T; const P = P0();
    if (px < 1820 || px > 2070 || pz > -405 || pz < -730) { naik = 0; uD.value.w = 0; return; }
    if (P && !P.onBike) { S.pagar(P.pos); px = P.pos.x; pz = P.pos.z; const h = lantaiJ(px, pz); naik = h > 0 && h <= naik + 0.6 && P.pos.y > h - 0.7 ? h : 0; } else naik = 0;
    const dalam = diTaman(px, pz) ? 1 : 0; uD.value.set(px, naik + 1, pz, uD.value.w + ((dalam ? 7.5 : 0) - uD.value.w) * min(1, dt * 4)); if (!dalam && uD.value.w < 0.3) uD.value.w = 0;
  };
  return S;
}
