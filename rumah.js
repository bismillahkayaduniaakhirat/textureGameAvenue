/* =========================================================
   Griya Panji Asri: perumahan karangan game di lahan kosong timur kota.
   Bagian luar: gerbang, jalan, pos satpam, taman, 24 kavling per blok (data dari server).
   Bagian dalam: ruangan terpisah seperti toko.js. Kotak 0,5 m, x 0..w dan z 0..d, pintu depan di z = 0, +z ke dalam.
   Harga, kepemilikan, dan sah tidaknya tata letak ditentukan server (dolan_rumah* di supabase/dolan.sql).
   ========================================================= */
const { PI, sin, cos, abs, min, max, hypot, atan2, floor, round } = Math;
const K = 0.5, H = 2.9, clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

// ukuran sama dengan dolan__tipe() di server
export const TIPE = {
  kos: { nama: 'Kamar kos', w: 6, d: 6, maks: 8, ket: '3 x 3 m. Kamar mandi luar. Sangat luar.' },
  t36: { nama: 'Tipe 36', w: 12, d: 12, sz: 7, celah: [[8, 10]], maks: 25, ket: '6 x 6 m, dua ruang. Sudah boleh terima tamu.' },
  t45: { nama: 'Tipe 45', w: 15, d: 12, sz: 7, sx: 7, celah: [[2, 4], [11, 13]], maks: 60, ket: '7,5 x 6 m, tiga ruang dan teras. Terasnya buat ngopi.' },
};
// lapis: 0 lantai, 1 tikar, 2 dinding. Ukuran sama dengan dolan__perabot() di server
export const PERABOT = {
  tikar: { nama: 'Tikar pandan', w: 4, d: 3, lapis: 1, harga: 40, kata: 'Adem. Bekas sudutnya nempel di betis.' },
  kursi: { nama: 'Kursi plastik hijau', w: 1, d: 1, lapis: 0, harga: 60, kata: 'Kursi hajatan. Entah punya siapa.' },
  jam: { nama: 'Jam dinding, telat 10 menit', w: 1, d: 1, lapis: 2, harga: 150, kata: 'Telat 10 menit. Sudah dari sananya.' },
  foto: { nama: 'Foto keluarga, isinya orang lain', w: 2, d: 1, lapis: 2, harga: 200, kata: 'Senyumnya ramah. Kamu tidak kenal satu pun.' },
  tanaman: { nama: 'Janda bolong di kaleng cat', w: 1, d: 1, lapis: 0, harga: 300, kata: 'Bolongnya asli, bukan dimakan ulat.' },
  kipas: { nama: 'Kipas angin geleng kepala', w: 1, d: 1, lapis: 0, harga: 400, kata: 'Ditanya apa saja jawabnya geleng.', nyala: 1 },
  lampu: { nama: 'Lampu lantai', w: 1, d: 1, lapis: 0, harga: 500, kata: 'Klik. Suasana langsung kafe.', nyala: 1 },
  galon: { nama: 'Dispenser galon', w: 1, d: 1, lapis: 0, harga: 600, kata: 'Blub. Airnya selalu habis pas haus.' },
  kasur: { nama: 'Kasur busa, tipis di tengah', w: 2, d: 4, lapis: 0, harga: 700, kata: 'Tengahnya sudah hafal bentuk badan.' },
  meja: { nama: 'Meja tamu kaca', w: 2, d: 2, lapis: 0, harga: 800, kata: 'Toplesnya berisi rengginang. Atau peniti.' },
  rak: { nama: 'Rak buku, isinya toples', w: 2, d: 1, lapis: 0, harga: 900, kata: 'Satu buku. Sisanya toples.' },
  akuarium: { nama: 'Akuarium, ikannya satu', w: 2, d: 1, lapis: 0, harga: 1000, kata: 'Ikannya menatap balik.' },
  lemari: { nama: 'Lemari yang pintunya tidak bisa ditutup', w: 3, d: 1, lapis: 0, harga: 1200, kata: 'Sudah ditutup. Kebuka lagi.' },
  kompor: { nama: 'Meja kompor dan tabung gas', w: 2, d: 1, lapis: 0, harga: 1400, kata: 'Mi instan, dua telur. Hidup enak.' },
  tv: { nama: 'TV tabung', w: 2, d: 1, lapis: 0, harga: 1600, kata: 'Kalau semutan, tepuk sampingnya.', nyala: 1 },
  meja_makan: { nama: 'Meja makan dan dua kursi', w: 3, d: 2, lapis: 0, harga: 1900, kata: 'Tudung sajinya kosong. Coba buka lagi nanti.' },
  dipan: { nama: 'Dipan kayu dan kasur', w: 3, d: 4, lapis: 0, harga: 2200, kata: 'Krieet. Tidurnya pelan-pelan.' },
  sofa: { nama: 'Sofa ruang tamu', w: 4, d: 2, lapis: 0, harga: 2600, kata: 'Yang di tengah agak melorot.' },
  kulkas: { nama: 'Kulkas penuh magnet', w: 1, d: 1, lapis: 0, harga: 3000, kata: 'Kaleng biskuitnya berisi cabai.' },
  karaoke: { nama: 'Mesin karaoke, satu RT ikut dengar', w: 2, d: 1, lapis: 0, harga: 4500, kata: 'Nilai 98! Tetangga langsung tutup jendela.', nyala: 1 },
};
export const CAT_RUMAH = ['#f3dfb4', '#cfe3d2', '#f0c7b2', '#c9dcec', '#f6efe0', '#dccbe6', '#f5d583', '#b9d3b0'];
const ukur = ([id, , , r]) => { const p = PERABOT[id]; return r % 2 ? [p.d, p.w] : [p.w, p.d]; };
// aturan yang sama dengan dolan__rumah_cek(): barang ke-n boleh di situ?
export function sah(tipe, isi, n) {
  const t = TIPE[tipe], o = isi[n], [, x, z, r] = o, [w, d] = ukur(o), l = PERABOT[o[0]].lapis;
  if (x < 0 || z < 0 || x + w > t.w || z + d > t.d) return false;
  if (l === 2 && !((r === 0 && z + d === t.d) || (r === 1 && x + w === t.w) || (r === 3 && x === 0))) return false;
  if (l < 2 && t.sz && z < t.sz && z + d > t.sz) return false;
  if (l < 2 && t.sx && z >= t.sz && x < t.sx && x + w > t.sx) return false;
  const pintu = floor(t.w / 2);
  if (l === 0 && z < 2 && x < pintu + 1 + t.w % 2 && x + w > pintu - 1) return false;
  if (l === 0 && t.sz && z < t.sz + 1 && z + d > t.sz - 1 && t.celah.some(([a, b]) => x < b && x + w > a)) return false;
  return !isi.some((q, i) => { if (i === n || PERABOT[q[0]].lapis !== l) return false; const [a, b] = ukur(q); return q[1] < x + w && x < q[1] + a && q[2] < z + d && z < q[2] + b; });
}

/* ---------- model perabot: pusat di (0, 0), muka ke -z ---------- */
function bagian(id, G) {
  const Q = [], B = (c, x, y, z, w, h, d, r = 0.02) => Q.push([G.box(w, h, d, r), c, x, y + h / 2, z]), C = (c, x, y, z, a, b, h, ...rot) => Q.push([G.cyl(a, b, h, 16), c, x, y + h / 2, z, ...rot]);
  const kayu = '#b9713f', tua = '#8a5230', putih = '#f7f3ea', abu = '#9aa3a8', hitam = '#2f3338';
  const kursi = (x, z, a, c) => { const s = sin(a), k = cos(a), p = (u, v) => [x + u * k + v * s, z - u * s + v * k]; for (const [u, v] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) { const [i, j] = p(u, v); C(c, i, 0, j, 0.02, 0.026, 0.44); } const [i, j] = p(0, 0.18); Q.push([G.box(0.42, 0.05, 0.42, 0.02), c, x, 0.45, z, 0, a], [G.box(0.42, 0.42, 0.04, 0.02), c, i, 0.68, j, 0, a]); };
  const M = {
    tikar() { B('#d9b978', 0, 0.004, 0, 1.94, 0.012, 1.44, 0.004); for (let i = -4; i <= 4; i++) B(i % 2 ? '#a8553a' : '#5f8a5a', i * 0.2, 0.014, 0, 0.05, 0.006, 1.4, 0.002); },
    kursi() { kursi(0, 0, 0, '#3f9b52'); },
    jam() { Q.push([G.cyl(0.17, 0.17, 0.05, 24), '#c43d2f', 0, 1.95, 0.2, PI / 2], [G.cyl(0.145, 0.145, 0.055, 24), putih, 0, 1.95, 0.196, PI / 2]); B(hitam, 0, 1.95, 0.162, 0.014, 0.1, 0.008, 0.002); Q.push([G.box(0.075, 0.014, 0.008, 0.002), hitam, -0.035, 1.95, 0.162]); },
    foto() { B('#8a5a2b', 0, 1.45, 0.215, 0.92, 0.66, 0.04); B('#cfe0dc', 0, 1.5, 0.19, 0.8, 0.54, 0.02, 0.005); [[-0.24, 0.3, '#c43d2f', '#2a1c16'], [0, 0.34, '#3f6fa5', '#2a1c16'], [0.22, 0.2, '#f2b53c', '#5a3a22']].forEach(([x, h, c, r]) => { B(c, x, 1.52, 0.176, 0.17, h * 0.6, 0.012, 0.005); Q.push([G.ball(0.06, 10), '#d9a070', x, 1.52 + h * 0.6 + 0.05, 0.178, 0, 0, 0, 1, 1, 0.2], [G.ball(0.063, 10), r, x, 1.52 + h * 0.6 + 0.075, 0.181, 0, 0, 0, 1, 0.8, 0.2]); }); },
    tanaman() { C('#7f9fb4', 0, 0, 0, 0.17, 0.15, 0.3); C('#5a3f2c', 0, 0.28, 0, 0.155, 0.155, 0.03); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.1 + (i % 3) * 0.06, y = 0.5 + (i % 4) * 0.13; Q.push([G.ball(0.13, 10), ['#3f7f3a', '#56993f', '#2f6b34'][i % 3], cos(a) * q, y, sin(a) * q, 0.5 * sin(a), a, 0.5, 1, 0.12, 0.8], [G.cyl(0.008, 0.01, y - 0.28, 6), '#4a7a3a', cos(a) * q * 0.5, (y + 0.28) / 2, sin(a) * q * 0.5]); } },
    kipas() { C(putih, 0, 0, 0, 0.2, 0.22, 0.05); C(abu, 0, 0.05, 0, 0.022, 0.022, 0.95); B('#5b8fd0', 0, 0.55, -0.02, 0.1, 0.12, 0.08); },
    lampu() { C(hitam, 0, 0, 0, 0.15, 0.16, 0.03); C(hitam, 0, 0.03, 0, 0.014, 0.014, 1.35); },
    galon() { B(putih, 0, 0, 0, 0.34, 0.95, 0.34, 0.03); B(hitam, 0, 0.62, -0.165, 0.24, 0.2, 0.03); C('#c43d2f', -0.06, 0.74, -0.19, 0.018, 0.018, 0.05); C('#3f6fa5', 0.06, 0.74, -0.19, 0.018, 0.018, 0.05); C('#8ec4e6', 0, 0.99, 0, 0.14, 0.14, 0.32); C('#8ec4e6', 0, 0.94, 0, 0.05, 0.05, 0.06); C('#a9d4ee', 0, 1.31, 0, 0.1, 0.14, 0.05); },
    kasur() { B('#7fa7c9', 0, 0, 0, 0.92, 0.14, 1.9, 0.06); for (let i = -4; i <= 4; i++) B('#f2ead8', 0, 0.138, i * 0.2, 0.9, 0.006, 0.05, 0.002); B(putih, 0, 0.14, 0.72, 0.56, 0.1, 0.34, 0.05); B('#c9586a', 0.02, 0.14, -0.55, 0.8, 0.05, 0.62, 0.02); },
    meja() { B('#bfe3ea', 0, 0.4, 0, 0.9, 0.025, 0.7, 0.01); B(kayu, 0, 0.12, 0, 0.8, 0.03, 0.6); for (const a of [-1, 1]) for (const b of [-1, 1]) C(tua, a * 0.38, 0, b * 0.28, 0.025, 0.025, 0.4); C('#f2b53c', 0.12, 0.43, 0.05, 0.06, 0.06, 0.13); C('#c43d2f', 0.12, 0.56, 0.05, 0.063, 0.063, 0.025); C(putih, -0.18, 0.43, -0.08, 0.035, 0.03, 0.07); },
    rak() { for (const s of [-1, 1]) B(kayu, s * 0.45, 0, 0.08, 0.03, 1.5, 0.3); for (const y of [0.05, 0.42, 0.8, 1.18, 1.48]) B(kayu, 0, y, 0.08, 0.92, 0.03, 0.3); B(tua, 0, 0.05, 0.225, 0.9, 1.44, 0.015, 0.005); B('#3f6fa5', -0.36, 0.83, 0.06, 0.04, 0.24, 0.18, 0.005); for (const [y, n] of [[0.45, 4], [0.83, 3], [1.21, 4]]) for (let i = 0; i < n; i++) { const x = 0.36 - i * 0.2, c = ['#f2b53c', '#c98f6b', '#e98a9c', '#e9dcc0'][(i + n) % 4]; C(c, x, y, 0.06, 0.07, 0.07, 0.15); C('#c43d2f', x, y + 0.15, 0.06, 0.073, 0.073, 0.03); } },
    akuarium() { B(tua, 0, 0, 0, 0.9, 0.6, 0.36); B('#9fd8e6', 0, 0.62, 0, 0.8, 0.4, 0.32, 0.01); B('#d9c08c', 0, 0.61, 0, 0.82, 0.05, 0.34, 0.01); B(hitam, 0, 1.02, 0, 0.84, 0.04, 0.36, 0.01); Q.push([G.ball(0.055, 10), '#f07a2c', -0.12, 0.84, -0.165, 0, 0, 0, 1.4, 0.9, 0.35], [G.cyl(0.001, 0.045, 0.07, 6), '#f07a2c', 0.0, 0.84, -0.165, 0, 0, PI / 2, 1, 1, 0.3]); Q.push([G.ball(0.05, 8), '#4a9a4a', 0.26, 0.75, -0.165, 0, 0, 0, 0.4, 2, 0.2]); },
    lemari() { B('#a5673a', 0, 0, 0.21, 1.4, 1.9, 0.04); for (const x of [-0.7, 0.7]) B(kayu, x, 0, 0.05, 0.04, 1.9, 0.36); B(kayu, 0, 1.86, 0.05, 1.44, 0.05, 0.38); B(kayu, 0, 0, 0.05, 1.4, 0.08, 0.36); B(kayu, -0.35, 0.08, -0.13, 0.68, 1.78, 0.03); Q.push([G.box(0.66, 1.78, 0.03, 0.01), kayu, 0.76, 0.97, -0.22, 0, 1.15]); C(abu, 0.02, 1.7, 0.05, 0.012, 0.012, 0.01); ['#e2583e', '#3f8f83', '#f2b53c', '#5b8fd0', '#e98a9c'].forEach((c, i) => B(c, 0.1 + i * 0.11, 0.85, 0.06, 0.07, 0.8, 0.24)); B('#8d6cc0', 0.34, 0.08, 0.04, 0.5, 0.22, 0.24, 0.06); },
    kompor() { B(putih, 0, 0.72, 0, 0.96, 0.05, 0.46); for (const x of [-0.44, 0.44]) for (const z of [-0.18, 0.18]) B(abu, x, 0, z, 0.04, 0.72, 0.04); B(hitam, 0.14, 0.77, 0, 0.56, 0.09, 0.34); for (const x of [0, 0.28]) C('#6b7278', x, 0.86, 0, 0.08, 0.08, 0.02); C('#c9ced1', 0.28, 0.88, 0, 0.11, 0.1, 0.1); C('#6fae4c', -0.28, 0, 0, 0.14, 0.14, 0.32); C('#6fae4c', -0.28, 0.32, 0, 0.05, 0.12, 0.06); C('#5a8f3c', -0.28, 0.38, 0, 0.075, 0.075, 0.05); B('#c43d2f', -0.34, 0.77, 0.02, 0.1, 0.18, 0.1); },
    tv() { B(tua, 0, 0, 0, 0.92, 0.45, 0.42); B(kayu, -0.22, 0.06, -0.215, 0.4, 0.32, 0.01, 0.004); B(kayu, 0.22, 0.06, -0.215, 0.4, 0.32, 0.01, 0.004); B('#4a4640', 0, 0.46, -0.02, 0.7, 0.52, 0.34, 0.05); B('#3b3833', 0, 0.52, 0.17, 0.46, 0.38, 0.12, 0.05); B('#22262b', -0.07, 0.53, -0.19, 0.5, 0.38, 0.02, 0.03); C(abu, 0.27, 0.8, -0.2, 0.025, 0.025, 0.02, PI / 2); C(abu, 0.27, 0.7, -0.2, 0.025, 0.025, 0.02, PI / 2); for (const s of [-1, 1]) Q.push([G.cyl(0.005, 0.005, 0.42, 6), abu, s * 0.12, 1.14, 0, 0, 0, -s * 0.6]); },
    meja_makan() { B(kayu, 0, 0.72, 0, 0.8, 0.045, 0.76, 0.02); for (const a of [-1, 1]) for (const b of [-1, 1]) B(tua, a * 0.34, 0, b * 0.32, 0.05, 0.72, 0.05); kursi(-0.53, 0, -PI / 2, '#8a5230'); kursi(0.53, 0, PI / 2, '#8a5230'); Q.push([G.ball(0.24, 16), '#e98a9c', 0, 0.76, 0, 0, 0, 0, 1, 0.65, 1]); C('#c43d2f', 0, 0.91, 0, 0.02, 0.02, 0.04); },
    dipan() { B(tua, 0, 0.12, 0, 1.36, 0.16, 1.9); for (const a of [-1, 1]) for (const b of [-1, 1]) B(tua, a * 0.62, 0, b * 0.88, 0.09, 0.14, 0.09); B(tua, 0, 0, 0.95, 1.4, 0.95, 0.06, 0.03); B('#f7f3ea', 0, 0.28, -0.02, 1.28, 0.2, 1.84, 0.07); B('#3f8f83', 0, 0.36, -0.36, 1.32, 0.14, 1.2, 0.05); for (const s of [-1, 1]) B('#fffaf0', s * 0.32, 0.46, 0.68, 0.5, 0.12, 0.34, 0.05); },
    sofa() { B('#b5543f', 0, 0.08, -0.03, 1.8, 0.34, 0.78, 0.08); B('#a34634', 0, 0.2, 0.34, 1.8, 0.62, 0.22, 0.09); for (const s of [-1, 1]) { B('#a34634', s * 0.87, 0.08, -0.02, 0.2, 0.52, 0.82, 0.08); B('#c4614a', s * 0.39, 0.4, -0.08, 0.74, 0.1, 0.62, 0.045); } B('#f2b53c', -0.58, 0.48, 0.16, 0.34, 0.32, 0.12, 0.05); for (const a of [-1, 1]) for (const b of [-1, 1]) B(tua, a * 0.8, 0, b * 0.32, 0.06, 0.08, 0.06); },
    kulkas() { B('#dfe6e8', 0, 0.03, 0.02, 0.47, 1.45, 0.42, 0.03); B('#b9c3c7', 0, 1.02, -0.193, 0.46, 0.012, 0.01, 0.003); for (const y of [0.75, 1.1]) B(abu, 0.18, y, -0.205, 0.025, 0.2, 0.03); [['#e2583e', -0.12, 1.2], ['#f2b53c', -0.02, 1.3], ['#3f8f83', 0.06, 1.16], ['#5b8fd0', -0.14, 0.85], ['#8d6cc0', -0.03, 0.72], ['#e98a9c', -0.15, 0.6]].forEach(([c, x, y]) => B(c, x, y, -0.198, 0.07, 0.07, 0.012, 0.005)); C('#7fb352', -0.05, 1.48, 0.05, 0.08, 0.08, 0.16); },
    karaoke() { B(hitam, 0, 0, 0.03, 0.44, 0.5, 0.36); B('#5b8fd0', 0, 0.5, 0.05, 0.6, 0.36, 0.08); for (const s of [-1, 1]) { B('#33383d', s * 0.36, 0, 0.02, 0.24, 0.9, 0.3); Q.push([G.cyl(0.085, 0.085, 0.02, 18), '#7a828a', s * 0.36, 0.28, -0.135, PI / 2], [G.cyl(0.05, 0.05, 0.02, 14), '#7a828a', s * 0.36, 0.62, -0.135, PI / 2]); } Q.push([G.cyl(0.015, 0.018, 0.16, 8), hitam, 0.1, 0.54, -0.1, 0, 0, 1.2], [G.ball(0.032, 10), '#c9ced1', 0.18, 0.57, -0.1]); for (let i = 0; i < 4; i++) B(['#e2583e', '#f2b53c', '#7fb352', '#5b8fd0'][i], -0.12 + i * 0.08, 0.3, -0.155, 0.04, 0.04, 0.012, 0.004); },
  };
  M[id](); return Q;
}

/* ---------- letak perumahan ---------- */
const CX = 1997, JALAN = [1436, 1476], MASUK = 1346, GERBANG = 1400, UJUNG = 1497, POS = [CX - 8.5, 1406];
// muka: +1 menghadap selatan (+z), -1 menghadap utara
const KAVLING = Array.from({ length: 24 }, (_, i) => { const s = floor(i / 12), sisi = floor(i / 6) % 2 ? 1 : -1, n = i % 6; return { x: CX + [-37, -24.5, -12, 12, 24.5, 37][n], jalan: JALAN[s], sisi, muka: -sisi }; });
const TAPAK = { kos: [4.2, 3.8, 7.2], t36: [6.4, 6.6, 7], t45: [8, 6.6, 8] }; // lebar, dalam, jarak muka dari tengah jalan

export function createRumah(d) {
  const { THREE, $, P, cam, keys, stick, lam, canvasTex, renderer, toast, esc, fmt, NET, AKUN, ask, sfx, merge, G, propMat, scene, solids } = d, FONT = '"Baloo 2", sans-serif';
  const M = { inside: null, data: null, dekat: null, pusat: [CX, GERBANG - 6], daerah: null };
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on), open = (id) => !$(id).classList.contains('hidden');
  const mat = propMat(), UI = ['griya', 'pbToko'];
  const rumahku = () => AKUN.masuk() && M.data?.rumah || null;
  M.busy = () => !!M.inside || UI.some(open);

  /* ---------- data ---------- */
  let muatNo = 0;
  M.muat = async (blok = null) => {
    const no = ++muatNo;
    try { const r = await NET.rumah(blok); if (no !== muatNo) return M.data; M.data = r; } catch (e) { console.warn('rumah: server belum siap', e?.message || e); if (no === muatNo) M.data = null; }
    if (luar) isiKavling(); return M.data;
  };
  const gabung = (r) => { if (r.akun) AKUN.perbarui(r.akun); if (M.data) { M.data.rumah = r.rumah; M.data.perabot = r.perabot; } };
  const punya = (id) => M.data?.perabot?.[id] || 0;

  /* ---------- bagian luar ---------- */
  let luar = null, isiG = null, jauh = true, satpam = null, tercatat = [];
  const papan = (t, bg, w, h, kecil = '', warna = '#fff') => canvasTex(512, round(512 * h / w), (g, a, b) => {
    g.fillStyle = bg; g.fillRect(0, 0, a, b); g.fillStyle = warna; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = b * (kecil ? 0.46 : 0.6); do g.font = `800 ${f}px ${FONT}`; while (g.measureText(t).width > a - 40 && --f > 9); g.fillText(t, a / 2, b * (kecil ? 0.38 : 0.54));
    if (kecil) { f = b * 0.24; do g.font = `600 ${f}px ${FONT}`; while (g.measureText(kecil).width > a - 40 && --f > 8); g.fillText(kecil, a / 2, b * 0.78); }
  });
  const plat = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: tex }));
  const atap = (w, dp, h, t = 0.12) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, t); s.lineTo(0, h); s.lineTo(-w / 2, t); const g = new THREE.ExtrudeGeometry(s, { depth: dp, bevelEnabled: false }); g.translate(0, 0, -dp / 2); return g; };
  const padat = (x, z, w, dp) => { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - dp / 2, z1: z + dp / 2, griya: true }; solids.push(b); return b; };
  function pohon(Q, x, z, s = 1) { Q.push([G.cyl(0.11 * s, 0.17 * s, 2 * s, 10), '#8a5a38', x, s, z]); for (const [a, b, c, r, w] of [[0, 2.6, 0, 1.1, '#7fb352'], [0.7, 2.2, 0.3, 0.75, '#8fbf62'], [-0.6, 2.3, -0.3, 0.8, '#6fa347'], [0.1, 3.2, 0.1, 0.75, '#a3d071']]) Q.push([G.ball(r * s, 12), w, x + a * s, b * s, z + c * s]); padat(x, z, 0.5, 0.5); }
  function bangunLuar() {
    luar = new THREE.Group(); const Q = [], B = (c, x, y, z, w, h, dp, r = 0) => Q.push([r ? G.box(w, h, dp, r) : G.flat(w, h, dp), c, x, y + h / 2, z]);
    const aspal = '#6d6a66', beton = '#d8cdb8';
    // jalan utama dari gang di utara sampai taman, lalu dua jalan blok. Tebalnya tipis supaya kaki dan roda tidak tenggelam
    B(aspal, CX, -0.05, (MASUK + UJUNG) / 2, 6, 0.08, UJUNG - MASUK); for (const z of JALAN) B(aspal, CX, -0.05, z, 92, 0.076, 5);
    for (const s of [-1, 1]) { B(beton, CX + s * 3.6, -0.02, (MASUK + 4 + JALAN[0] - 2.5) / 2, 1.2, 0.08, JALAN[0] - 2.5 - MASUK - 4); B(beton, CX + s * 3.6, -0.02, (JALAN[0] + JALAN[1]) / 2, 1.2, 0.08, JALAN[1] - JALAN[0] - 5); B(beton, CX + s * 3.6, -0.02, (JALAN[1] + 2.5 + UJUNG) / 2, 1.2, 0.08, UJUNG - JALAN[1] - 2.5);
      for (const z of JALAN) for (const q of [-1, 1]) B(beton, CX + s * 25, -0.02, z + q * 3, 42, 0.08, 1); }
    for (let z = MASUK + 4; z < UJUNG - 3; z += 6) if (!JALAN.some((j) => abs(z + 1 - j) < 5)) B('#f4efe4', CX, -0.03, z + 1, 0.12, 0.075, 2);
    // gerbang
    for (const s of [-1, 1]) { B('#f3e3c0', CX + s * 5.2, 0, GERBANG, 1.3, 4.4, 1.3, 0.06); B('#b5543f', CX + s * 5.2, 0, GERBANG, 1.5, 0.6, 1.5, 0.05); B('#b5543f', CX + s * 5.2, 4.4, GERBANG, 1.7, 0.18, 1.7, 0.05); Q.push([new THREE.ConeGeometry(1.1, 1, 4), '#a34634', CX + s * 5.2, 5.05, GERBANG, 0, PI / 4]); padat(CX + s * 5.2, GERBANG, 1.4, 1.4);
      B('#f3e3c0', CX + s * 27, 0, GERBANG, 42, 1.5, 0.22); B('#b5543f', CX + s * 27, 1.5, GERBANG, 42.2, 0.12, 0.34); padat(CX + s * 27, GERBANG, 42, 0.5); }
    B('#f3e3c0', CX, 4.55, GERBANG, 9.4, 1.25, 0.35, 0.05); { const t = papan('GRIYA PANJI ASRI', '#2f6f62', 8.6, 1, 'Hunian nyaman, tetangga aman, ayam berkeliaran', '#ffe9b0'); for (const s of [1, -1]) { const m = plat(t, 8.6, 1); m.position.set(CX, 5.18, GERBANG + s * 0.19); m.rotation.y = s > 0 ? 0 : PI; luar.add(m); } }
    // pos satpam
    const [px, pz] = POS; B('#e9dcc0', px, 0, pz, 2.6, 2.5, 2.6, 0.04); B('#3d6b8a', px, 0, pz, 2.66, 0.5, 2.66, 0.04); B('#9fd3ec', px + 1.31, 1.1, pz, 0.04, 0.9, 1.7); B('#9fd3ec', px, 1.1, pz - 1.31, 1.7, 0.9, 0.04); Q.push([new THREE.ConeGeometry(2.4, 1.1, 4), '#a34634', px, 3.05, pz, 0, PI / 4]); padat(px, pz, 2.6, 2.6);
    { const m = plat(papan('POS SATPAM', '#2f3338', 1.9, 0.4), 1.9, 0.4); m.position.set(px + 1.35, 2.25, pz); m.rotation.y = PI / 2; luar.add(m); }
    { const m = plat(papan('Kantor pemasaran & daftar warga', '#fffaf0', 2.4, 0.9, 'Perumahan ini karangan game', '#3b2a20'), 2.4, 0.9); m.position.set(px + 1.4, 1.5, pz + 4.1); m.rotation.y = PI / 2; luar.add(m); B('#5b4a3e', px + 1.33, 0, pz + 3.05, 0.08, 2, 0.08); B('#5b4a3e', px + 1.33, 0, pz + 5.15, 0.08, 2, 0.08); B('#5b4a3e', px + 1.33, 1.02, pz + 4.1, 0.06, 0.96, 2.46); }
    satpam = d.makeChar({ shirt: '#f4f1ea', sleeve: 'short', pants: '#25303c', shoes: '#1c1f24', hat: 'cap', hatCol: '#25303c', hair: '#2a1c16', skin: '#b97a4c', build: { h: 0.97, w: 1.12 } }); satpam.group.position.set(px + 1.9, 0, pz); satpam.group.rotation.y = PI / 2; luar.add(satpam.group);
    // taman di ujung jalan
    B('#d8cdb8', CX, -0.02, UJUNG + 3, 26, 0.07, 6); for (const [x, z, s] of [[-17, 3, 1.3], [17, 4, 1.2], [-11, 14, 1.4], [0, 17, 1.6], [12, 14, 1.3], [-22, 11, 1.1], [23, 12, 1.2]]) pohon(Q, CX + x, UJUNG + z, s);
    for (const s of [-1, 1]) { B('#b9713f', CX + s * 7, 0.42, UJUNG + 5, 1.8, 0.07, 0.5, 0.02); B('#b9713f', CX + s * 7, 0.62, UJUNG + 5.24, 1.8, 0.36, 0.06, 0.02); for (const q of [-0.7, 0.7]) B('#4a4640', CX + s * 7 + q, 0, UJUNG + 5, 0.08, 0.42, 0.44); padat(CX + s * 7, UJUNG + 5, 1.8, 0.6); }
    { const x = CX + 3, z = UJUNG + 10; for (const s of [-1, 1]) for (const q of [-1, 1]) Q.push([G.cyl(0.05, 0.05, 2.5, 8), '#c43d2f', x + s * 1.7, 1.18, z + q * 0.45, -q * 0.36]); Q.push([G.cyl(0.05, 0.05, 3.5, 8), '#c43d2f', x, 2.33, z, 0, 0, PI / 2]); for (const s of [-1, 1]) { B('#f2b53c', x + s * 0.75, 0.5, z, 0.5, 0.05, 0.24, 0.01); for (const q of [-0.2, 0.2]) Q.push([G.cyl(0.01, 0.01, 1.8, 5), '#4a4640', x + s * 0.75 + q, 1.42, z]); padat(x + s * 1.7, z, 0.4, 1.2); } }
    for (const z of [1364, 1382, 1418, 1456]) for (const s of [-1, 1]) { const x = CX + s * 4.8; Q.push([G.cyl(0.05, 0.07, 4, 8), '#4a5a55', x, 2, z], [G.box(0.9, 0.08, 0.2, 0.03), '#4a5a55', x - s * 0.4, 4, z], [G.ball(0.13, 10), '#fff3c4', x - s * 0.75, 3.92, z]); padat(x, z, 0.3, 0.3); }
    for (const x of [-46, -30, 30, 46]) pohon(Q, CX + x, 1456, 1.1);
    const m = new THREE.Mesh(merge(Q), mat); m.castShadow = m.receiveShadow = true; luar.add(m); scene.add(luar); isiKavling();
  }
  // rumah warga blok ini. Dibangun ulang kalau datanya berubah
  function isiKavling() {
    if (isiG) { luar.remove(isiG); isiG.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== mat) { o.material.map?.dispose(); o.material.dispose(); } } }); }
    for (const b of tercatat) { const i = solids.indexOf(b); if (i >= 0) solids.splice(i, 1); } tercatat = [];
    isiG = new THREE.Group(); const Q = [], warga = new Map((M.data?.isi || []).map((r) => [r.kavling, r]));
    KAVLING.forEach((k, i) => {
      const r = warga.get(i), f = k.muka, q = f > 0 ? 0 : PI; // kerangka rumah: +z = arah jalan
      const T = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { if (q) g.rotateZ(rz).rotateY(ry).rotateX(rx).rotateY(PI); else g.rotateZ(rz).rotateY(ry).rotateX(rx); Q.push([g, c, k.x + x * f, y, pz + z * f]); };
      const B = (c, x, y, z, w, h, dp, rr = 0) => T(rr ? G.box(w, h, dp, rr) : G.flat(w, h, dp), c, x, y + h / 2, z);
      const tulis = (t, w, h, x, y, z) => { const m = plat(t, w, h); m.position.set(k.x + x * f, y, pz + z * f); m.rotation.y = q; isiG.add(m); };
      k.pintu = null; let pz = k.jalan + k.sisi * 4.2;
      if (!r) { for (const s of [-1, 1]) { B('#f4efe4', s * 5, 0, 0, 0.12, 0.5, 0.12); B('#f4efe4', s * 5, 0, -9, 0.12, 0.5, 0.12); } B('#5b4a3e', 0, 0, -0.06, 0.08, 1.1, 0.08); B('#5b4a3e', 0, 0.8, -0.05, 1.5, 0.66, 0.05); tulis(papan(`Kavling ${i + 1}`, '#fffaf0', 1.4, 0.56, 'masih kosong', '#3b2a20'), 1.4, 0.56, 0, 1.13, -0.02); return; }
      const [w, dp, maju] = TAPAK[r.tipe], cat = CAT_RUMAH[r.warna] || CAT_RUMAH[0], hh = r.tipe === 'kos' ? 2.6 : 2.9, kos = r.tipe === 'kos'; pz = k.jalan + k.sisi * maju;
      const pintu = r.tipe === 't36' ? -1.4 : r.tipe === 't45' ? -1.6 : 0.9;
      B(cat, 0, 0, -dp / 2, w, hh, dp); B('#8a8378', 0, 0, -dp / 2, w + 0.08, 0.32, dp + 0.08); B('#7a4a2c', pintu, 0.1, 0.02, 0.9, 2.05, 0.08); B('#f7f3ea', pintu, 0.1, 0.01, 1.06, 2.14, 0.06); B('#d9b04a', pintu + 0.34, 1.05, 0.08, 0.05, 0.05, 0.05);
      for (const x of kos ? [-0.8] : r.tipe === 't36' ? [1.4] : [0.4, 2.6]) { const lw = kos ? 0.9 : 1.4; B('#f7f3ea', x, 0.95, 0.01, lw + 0.16, 1.16, 0.06); B('#8fc3d8', x, 1.03, 0.02, lw, 1, 0.08); B('#f7f3ea', x, 1.03, 0.03, 0.06, 1, 0.09); }
      if (kos) { B('#8f979c', 0, hh, -dp / 2 + 0.3, w + 0.5, 0.1, dp + 1.3); B('#8a8378', 0, 0, 0.6, w, 0.12, 1.2); for (const s of [-1, 1]) B('#4a5a55', s * (w / 2 + 0.1), 0, 1, 0.07, hh, 0.07); for (let j = 0; j < 4; j++) B(['#e2583e', '#5b8fd0', '#f2b53c', '#fff3dc'][j], -1.5 + j * 0.42, 1.55, 1.02, 0.34, 0.5, 0.03, 0.01); T(G.cyl(0.012, 0.012, w, 5), '#4a4640', 0, 2.06, 1.02, 0, 0, PI / 2); }
      else { T(atap(w + 1.1, dp + 1.1, r.tipe === 't45' ? 2 : 1.75), '#a34634', 0, hh, -dp / 2); B('#8a3a2b', 0, hh + (r.tipe === 't45' ? 1.93 : 1.68), -dp / 2, 0.22, 0.12, dp + 1.14); }
      if (r.tipe === 't45') { B('#c9b48c', -0.6, 0, 1.05, w - 1.2, 0.14, 2.1); B('#a34634', -0.6, 2.55, 1.1, w - 1, 0.12, 2.5); for (const x of [-w / 2 + 0.3, w / 2 - 1.5]) { B('#f7f3ea', x, 0.14, 1.95, 0.2, 2.42, 0.2); } B('#3f8f83', 1.3, 0.14, 0.8, 0.5, 0.42, 0.5, 0.05); B('#3f8f83', 1.3, 0.5, 0.56, 0.5, 0.45, 0.08, 0.03); }
      if (!kos) { const y0 = r.tipe === 't45' ? 3.4 : 2.4; for (const s of [-1, 1]) { const a = s < 0 ? -5 : pintu + 1, b = s < 0 ? pintu - 1 : 5; B('#f7f3ea', (a + b) / 2, 0, y0, b - a, 0.7, 0.12); B('#b5543f', (a + b) / 2, 0.7, y0, b - a + 0.06, 0.07, 0.2); } T(G.ball(0.45, 10), '#6fa347', 4.1, 0.4, 1.4); T(G.ball(0.35, 10), '#8fbf62', 3.4, 0.3, 1.5); }
      B('#8a8378', pintu, -0.01, 1.4, 1, 0.05, r.tipe === 't45' ? 4.6 : 2.8); tercatat.push(padat(k.x, pz - dp / 2 * f, w, dp));
      const tw = 1.7, tx = kos ? -0.8 : pintu + 2.2; tulis(papan(r.nama, r.aku ? '#f2b53c' : '#2f6f62', tw, 0.36, '', r.aku ? '#3b2a20' : '#fff'), tw, 0.36, kos ? 0 : tx, kos ? 2.36 : 2.32, 0.07);
      k.pintu = [k.x + pintu * f, pz + 0.9 * f]; k.r = r;
    });
    if (Q.length) { const m = new THREE.Mesh(merge(Q), mat); m.castShadow = m.receiveShadow = true; isiG.add(m); } luar.add(isiG);
  }

  /* ---------- tiap frame di kota ---------- */
  M.update = (dt) => {
    const D = hypot(P.pos.x - CX, P.pos.z - 1440), lama = jauh; jauh = D > 330;
    if (!jauh && !luar) bangunLuar(); if (luar) luar.visible = D < 360; const nama = AKUN.masuk() ? AKUN.nama() : ''; if (!jauh && (lama || nama !== M.siapa)) { M.siapa = nama; M.muat(); }
    let n = null;
    if (luar && D < 130 && !P.onBike) {
      if (hypot(P.pos.x - POS[0] - 2.2, P.pos.z - POS[1]) < 2.4) n = 'pos';
      else for (const [i, k] of KAVLING.entries()) if (k.pintu && hypot(P.pos.x - k.pintu[0], P.pos.z - k.pintu[1]) < 1.3) n = { i, r: k.r };
      if (D < 80 && satpam) d.animChar(satpam, 0, dt);
    }
    dekat(n);
  };
  const label = (n) => (n === 'pos' ? 'Pos satpam: rumah dan warga ' : n.i != null ? (n.r.aku ? 'Masuk rumahmu ' : `Bertamu ke ${n.r.nama} `) : `${PERABOT[n.id].nama} `);
  function dekat(n) { const k = !n ? '' : n === 'pos' ? 'pos' : n.i != null ? 'k' + n.i + n.r.nama : 'b' + n.n; if (k !== M.dekatK) { M.dekatK = k; if (n) $('rmDekat').firstChild.textContent = label(n); } M.dekat = n; show('rmDekat', !!n && !UI.some(open) && !R?.tata); }
  M.aksi = () => {
    const n = M.dekat; if (!n || UI.some(open)) return false;
    if (n === 'pos') bukaPos(); else if (n.i != null) masuk(n.i, n.r.aku); else pakai(n); return true;
  };

  /* ---------- foto perabot, dipotret sekali ---------- */
  let foto = null;
  function potret() {
    if (foto) return foto; foto = {}; const w0 = d.TEMBUS.value.w; d.TEMBUS.value.w = 0; const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.05, 60); r.setSize(144, 144, false);
    sc.add(new THREE.HemisphereLight('#fff6e6', '#c9a47a', 2.2)); const k = new THREE.DirectionalLight('#fff0d2', 1.8); k.position.set(-2, 4, -4); sc.add(k);
    for (const id in PERABOT) { const g = model(id); sc.add(g); const b = new THREE.Box3().setFromObject(g), s = b.getBoundingSphere(new THREE.Sphere()), q = s.radius / sin(0.21) * 0.93; c.position.set(s.center.x - q * 0.42, s.center.y + q * 0.36, s.center.z - q * 0.83); c.lookAt(s.center); r.render(sc, c); foto[id] = r.domElement.toDataURL(); sc.remove(g); buang(g); }
    r.dispose(); r.forceContextLoss(); d.TEMBUS.value.w = w0; return foto;
  }
  const buang = (g) => g.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.dispose(); if (o.material !== mat) { o.material.map?.dispose(); o.material.dispose(); } } });
  function model(id) { // badan + bagian yang bergerak atau menyala
    const g = new THREE.Group(), m = new THREE.Mesh(merge(bagian(id, G)), mat); m.castShadow = m.receiveShadow = id !== 'tikar'; if (id === 'tikar') m.receiveShadow = true; g.add(m);
    if (id === 'kipas') { const k = g.userData.kepala = new THREE.Group(); k.position.y = 1.08; const b = g.userData.baling = new THREE.Mesh(merge([0, 1, 2].map((i) => [G.box(0.09, 0.19, 0.012, 0.005), '#5b8fd0', -sin(i * 2.094) * 0.1, cos(i * 2.094) * 0.1, 0, 0, 0.35, i * 2.094])), mat); b.position.z = -0.12; const p = [[G.cyl(0.07, 0.07, 0.16, 14), '#f7f3ea', 0, 0, 0.02, PI / 2], [G.ring(0.21, 0.01), '#9aa3a8', 0, 0, -0.12]]; for (let i = 0; i < 6; i++) p.push([G.cyl(0.004, 0.004, 0.42, 5), '#9aa3a8', 0, 0, -0.155, 0, 0, i * PI / 6]); k.add(new THREE.Mesh(merge(p), mat), b); g.add(k); }
    if (id === 'lampu') { const k = g.userData.kap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.26, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#d8c79a', side: THREE.DoubleSide })); k.position.y = 1.42; g.add(k); }
    if (id === 'tv' || id === 'karaoke') { const tv = id === 'tv', k = g.userData.layar = new THREE.Mesh(new THREE.PlaneGeometry(tv ? 0.46 : 0.54, tv ? 0.34 : 0.3), new THREE.MeshBasicMaterial({ color: '#2a2f36' })); k.rotation.y = PI; k.position.set(tv ? -0.07 : 0, tv ? 0.72 : 0.68, tv ? -0.203 : 0.006); g.add(k); }
    return g;
  }

  /* ---------- di dalam ---------- */
  let R = null;
  const gx = (r, x) => x * K - r.W / 2;
  function letak(r, b) { const [w, dp] = ukur(b.o); b.g.position.set(gx(r, b.o[1] + w / 2), 0, (b.o[2] + dp / 2) * K); b.g.rotation.y = b.o[3] * PI / 2; }
  function halangan(r) { r.solids = [...r.sekat]; for (const b of r.b) if (PERABOT[b.o[0]].lapis === 0) { const [w, dp] = ukur(b.o), x = gx(r, b.o[1]), z = b.o[2] * K; r.solids.push([x + 0.04, x + w * K - 0.04, z + 0.04, z + dp * K - 0.04]); } }
  const taruh = (r, o) => { const b = { o, g: model(o[0]), nyala: o[0] !== 'karaoke' }; r.sc.add(b.g); r.b.push(b); letak(r, b); return b; };
  function ruang(h) {
    const t = TIPE[h.tipe], W = t.w * K, D = t.d * K, sc = new THREE.Scene(), Q = [], sekat = []; sc.background = new THREE.Color('#cfe6ea'); sc.add(new THREE.HemisphereLight('#fff8ec', '#d8b48a', 2.0));
    const sun = new THREE.DirectionalLight('#ffe6bd', 1.8); sun.position.set(-4, 9, -3); sun.target.position.set(0, 0, D / 2); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); const q = max(W, D) / 2 + 1.5; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 24 }); sun.shadow.normalBias = 0.03; sc.add(sun, sun.target);
    const ubin = canvasTex(256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#efe3cd' : '#e6d5b8'; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(120,90,60,.3)'; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } }); ubin.repeat.set(W, D);
    const add = (g, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; sc.add(o); return o; };
    add(new THREE.PlaneGeometry(W, D), lam({ map: ubin }), 0, 0, D / 2).rotation.set(-PI / 2, 0, 0); Q.push([G.box(W + 0.3, 0.3, D + 0.3, 0.05), '#8a5230', 0, -0.16, D / 2]);
    const dinding = lam({ color: CAT_RUMAH[h.warna] || CAT_RUMAH[0] }); for (const [w, x, z, a] of [[D, -W / 2, D / 2, PI / 2], [D, W / 2, D / 2, -PI / 2], [W, 0, D, PI]]) { add(new THREE.PlaneGeometry(w, H), dinding, x, H / 2, z, a); Q.push([G.flat(w, 0.1, 0.03), '#8a5230', x + (a === PI / 2 ? 0.015 : a === PI ? 0 : -0.015), 0.05, z - (a === PI ? 0.015 : 0), 0, a]); }
    { const jw = min(1.2, W * 0.3), jx = h.tipe === 'kos' ? 0.6 : W * 0.22; Q.push([G.flat(jw + 0.14, 1.14, 0.03), '#f7f3ea', jx, 1.7, D - 0.012], [G.flat(jw, 1, 0.04), '#a9d8ea', jx, 1.7, D - 0.014], [G.flat(0.05, 1, 0.05), '#f7f3ea', jx, 1.7, D - 0.014]); }
    // sekat dipotong setinggi pinggang supaya kamar belakang tetap kelihatan
    const sk = (x0, x1, z0, z1) => { const w = max(x1 - x0, 0.1), dp = max(z1 - z0, 0.1), x = (x0 + x1) / 2, z = (z0 + z1) / 2; Q.push([G.flat(w, 1, dp), CAT_RUMAH[h.warna] || CAT_RUMAH[0], x, 0.5, z], [G.flat(w + 0.04, 0.05, dp + 0.04), '#8a5230', x, 1.02, z]); sekat.push([x - w / 2, x + w / 2, z - dp / 2, z + dp / 2]); };
    if (t.sz) { let x = 0; for (const [a, b] of [...t.celah, [t.w, t.w]]) { if (a > x) sk(x * K - W / 2, a * K - W / 2, t.sz * K, t.sz * K); x = b; } if (t.sx) sk(t.sx * K - W / 2, t.sx * K - W / 2, t.sz * K, D); }
    add(new THREE.PlaneGeometry(1, 0.44), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 226, (g, a, b) => { g.fillStyle = '#e2583e'; g.beginPath(); g.roundRect(0, 0, a, b, 30); g.fill(); g.fillStyle = '#fff'; g.font = `800 104px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KELUAR', a / 2, b / 2 + 8); }) }), 0, 0.012, 0.28).rotation.set(-PI / 2, 0, PI);
    const m = new THREE.Mesh(merge(Q), mat); m.receiveShadow = true; sc.add(m);
    const kotak = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#3fae5a', transparent: true, opacity: 0.45, depthWrite: false })); kotak.rotation.x = -PI / 2; kotak.position.y = 0.03; kotak.visible = false; sc.add(kotak);
    const ch = d.makeChar(d.WARGA); d.applyLook(ch, d.look()); sc.add(ch.group); ch.group.rotation.order = 'YXZ';
    const r = { sc, c: new THREE.PerspectiveCamera(36, 1, 0.1, 60), h, t, W, D, sekat, dinding, kotak, ch, b: [], x: 0, z: 0.9, h0: 0, arah: 0, spd: 0, T: 0, keluar: false, tata: false, pilih: null };
    for (const o of h.isi) if (PERABOT[o[0]]) taruh(r, [...o]); halangan(r); return r;
  }
  let memuat = false;
  async function masuk(kavling, aku) {
    if (memuat || M.inside) return; memuat = true;
    try {
      if (aku) { await M.muat(M.data?.blok ?? null); if (!rumahku()) throw new Error('rumah'); }
      const h = aku ? { ...rumahku(), nama: AKUN.nama(), aku: true } : await NET.rumahLihat(M.data.blok, kavling); bukaRuang(h, kavling);
    } catch (e) { toast(NET.errText(e), 3200); }
    memuat = false;
  }
  function bukaRuang(h, kavling) {
    for (const id of UI) show(id, false); R = M.inside = ruang(h); R.kavling = kavling; R.lama = [cam.pitch, cam.dist, cam.yaw]; cam.yaw = 0; cam.pitch = 0.75; cam.dist = R.W < 4 ? 8 : R.W < 7 ? 11 : 12.5;
    d.releaseInput(); document.body.classList.add('inShop', 'diRumah'); show('rumahHud'); $('rmJudul').textContent = h.aku ? `Rumahmu · ${R.t.nama}` : `Rumah ${h.nama} · ${R.t.nama}`; show('rmTata', !!h.aku); show('rmCat', !!h.aku); show('rmPanel', false); show('rmLayar', false); M.dekatK = ''; dekat(null); sfx('whoosh', 0.5);
    if (h.aku && !h.isi.length) toast(Object.values(M.data.perabot).some((n) => n) ? 'Rumahnya masih kosong. Tekan "Tata rumah" untuk mengeluarkan perabot dari gudang.' : 'Rumahnya masih kosong. Perabot dijual di Dolan Perabot, Mall Alun-Alun lantai 4.', 5000);
  }
  function keluar() {
    const r = R; if (!r) return; if (r.tata) { selesai(true); return; } [cam.pitch, cam.dist] = r.lama; buang(r.sc); R = M.inside = null; document.body.classList.remove('inShop', 'diRumah'); show('rumahHud', false); show('rmPanel', false); show('rmLayar', false); M.dekatK = ''; dekat(null); d.releaseInput();
    const k = KAVLING[r.kavling]; if (k?.pintu) { P.pos.x = k.pintu[0]; P.pos.z = k.pintu[1] + k.muka * 0.9; P.heading = k.muka > 0 ? 0 : PI; cam.yaw = P.heading + 2.6; }
  }
  M.keluar = keluar;
  function pakai(n) {
    const b = R?.b[n.n]; if (!b) return; if (PERABOT[n.id].nyala) b.nyala = !b.nyala; toast(PERABOT[n.id].kata, 2600); if (n.id === 'karaoke' && b.nyala) { d.showEmote(R.ch, 3); sfx('coin', 0.5); }
  }
  M.render = (dt) => {
    const r = R, tahan = r.tata || UI.some(open); r.T += dt; d.TEMBUS.value.w = 0; // lubang tembus pandang hanya untuk kota
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y; ix = clamp(ix, -1, 1); iy = clamp(iy, -1, 1); if (tahan) ix = iy = 0;
    const mag = min(1, hypot(ix, iy)), v = mag > 0.08 ? (keys.ShiftLeft || keys.ShiftRight || d.running() ? 3.6 : 2.3) * max(mag, 0.5) : 0;
    if (v) { const sy = sin(cam.yaw), cy = cos(cam.yaw), mau = atan2(sy * iy - cy * ix, cy * iy + sy * ix); let dh = (mau - r.arah) % (PI * 2); if (dh > PI) dh -= PI * 2; if (dh < -PI) dh += PI * 2; r.arah += dh * min(1, 12 * dt); r.x += sin(mau) * v * dt; r.z += cos(mau) * v * dt; }
    r.spd = lerp(r.spd, v, min(1, 10 * dt)); const s = 0.24;
    for (const [x0, x1, z0, z1] of r.solids) if (r.x > x0 - s && r.x < x1 + s && r.z > z0 - s && r.z < z1 + s) { const a = r.x - x0 + s, b = x1 + s - r.x, c = r.z - z0 + s, e = z1 + s - r.z, m = min(a, b, c, e); if (m === a) r.x -= a; else if (m === b) r.x += b; else if (m === c) r.z -= c; else r.z += e; }
    r.x = clamp(r.x, -r.W / 2 + 0.26, r.W / 2 - 0.26); r.z = clamp(r.z, 0.1, r.D - 0.26);
    r.ch.group.position.set(r.x, 0, r.z); r.ch.group.rotation.y = r.arah; d.animChar(r.ch, r.spd, dt); d.emotePose(r.ch, dt);
    for (const b of r.b) { const u = b.g.userData, on = b.nyala;
      if (u.kepala) { b.v = lerp(b.v ?? 0, on ? 22 : 0, min(1, 1.5 * dt)); u.baling.rotation.z += b.v * dt; if (on) u.kepala.rotation.y = sin(r.T * 0.9) * 0.75; }
      if (u.kap) u.kap.material.color.set(on ? '#ffe9a8' : '#8f8468');
      if (u.layar) u.layar.material.color.setHSL(on ? (b.o[0] === 'tv' ? 0.55 + sin(r.T * 1.7) * 0.06 : (r.T * 0.12) % 1) : 0.6, on ? 0.55 : 0.1, on ? 0.6 + sin(r.T * 9) * 0.05 : 0.18); }
    let n = null, bd = 0.95; if (!tahan) r.b.forEach((b, i) => { const [w, dp] = ukur(b.o), x = gx(r, b.o[1]), z = b.o[2] * K, D = hypot(r.x - clamp(r.x, x, x + w * K), r.z - clamp(r.z, z, z + dp * K)) + (PERABOT[b.o[0]].lapis === 1 ? 0.6 : 0); if (D < bd) { bd = D; n = { n: i, id: b.o[0] }; } }); dekat(n);
    cam.yaw = clamp(cam.yaw, -0.7, 0.7); cam.pitch = clamp(cam.pitch, r.tata ? 0.8 : 0.5, 1.3); cam.dist = clamp(cam.dist, 5, 19);
    const tegak = d.camera.aspect < 1, pendek = r.tata && !tegak && innerHeight < 500, ds = cam.dist * (tegak ? 1.3 : pendek ? 1.05 : 1), // layar HP: panel tata memakan sepertiga layar, jadi ruangan digeser ke atas
      cp = cos(cam.pitch), tx = r.tata ? 0 : clamp(r.x, -r.W / 2 + 1.6, r.W / 2 - 1.6) * 0.6, tz = r.tata ? r.D / 2 - (pendek ? 2.3 : 1.3) : lerp(r.D / 2, r.z, 0.5), k = min(1, 7 * dt); r.tx = lerp(r.tx ?? tx, tx, k); r.tz = lerp(r.tz ?? tz, tz, k);
    r.c.position.set(r.tx - sin(cam.yaw) * ds * cp, 0.6 + sin(cam.pitch) * ds, r.tz - cos(cam.yaw) * ds * cp); r.c.lookAt(r.tx, 0.6, r.tz); r.c.fov = tegak ? 46 : 36; r.c.aspect = d.camera.aspect; r.c.updateProjectionMatrix(); renderer.render(r.sc, r.c);
    if (r.z > 1.3) r.keluar = true; if (r.keluar && r.z < 0.3 && abs(r.x) < 0.7 && !tahan) keluar();
  };

  /* ---------- menata ---------- */
  const gudang = (id) => punya(id) - (R?.b.filter((b) => b.o[0] === id).length || 0);
  const susunan = () => R.b.map((b) => b.o);
  const boleh = (b) => sah(R.h.tipe, susunan(), R.b.indexOf(b));
  function pilih(b) { const r = R; r.pilih = b; r.kotak.visible = !!b; if (b) { const [w, dp] = ukur(b.o), l = PERABOT[b.o[0]].lapis; r.kotak.scale.set(w * K, dp * K, 1); r.kotak.position.set(gx(r, b.o[1] + w / 2), 0.03, (b.o[2] + dp / 2) * K); r.kotak.material.color.set(boleh(b) ? '#3fae5a' : '#d8402c'); r.kotak.renderOrder = 3; void l; } panel(); }
  function panel() {
    const r = R, f = potret(), ada = Object.keys(PERABOT).filter((id) => punya(id)); show('rmPilih', !!r.pilih); if (r.pilih) $('rmNama').textContent = PERABOT[r.pilih.o[0]].nama;
    $('rmIsi').textContent = `${r.b.length} dari ${r.t.maks} perabot`;
    $('rmGudang').innerHTML = ada.map((id) => `<button data-id="${id}" ${gudang(id) ? '' : 'disabled'} title="${esc(PERABOT[id].nama)}" aria-label="${esc(PERABOT[id].nama)}, ${gudang(id)} di gudang"><img alt="" src="${f[id]}"><span>${gudang(id)}</span></button>`).join('') || '<p class="muted">Gudangmu kosong. Perabot dijual di Dolan Perabot, Mall Alun-Alun lantai 4.</p>';
    for (const b of $('rmGudang').querySelectorAll('button')) b.onclick = () => keluarkan(b.dataset.id);
  }
  // punggung barang menempel dinding atau sekat
  const mepet = (r, [, x, z, q], w, dp) => (q === 0 ? z + dp === r.t.d || z + dp === r.t.sz : q === 1 ? x + w === r.t.w : q === 3 ? x === 0 : false);
  function keluarkan(id) { // tempat kosong terdekat dari tengah; barang besar didahulukan yang punggungnya menempel dinding
    const r = R; if (gudang(id) < 1) return; if (r.b.length >= r.t.maks) { toast(`${r.t.nama} muat ${r.t.maks} perabot.`, 2600); return; }
    let ok = null, bd = 1e9; const isi = susunan(); for (let q = 0; q < 4; q++) for (let x = 0; x < r.t.w; x++) for (let z = 0; z < r.t.d; z++) { const o = [id, x, z, q], [w, dp] = ukur(o), D = hypot(x + w / 2 - r.t.w / 2, z + dp / 2 - (r.t.sz || r.t.d) * 0.55) + q - (PERABOT[id].lapis === 0 && !['kursi', 'meja', 'meja_makan'].includes(id) && mepet(r, o, w, dp) ? 9 : 0); if (D < bd && sah(r.h.tipe, [...isi, o], isi.length)) { bd = D; ok = o; } }
    if (!ok) { toast('Tidak ada tempat yang cukup. Geser atau simpan perabot lain dulu.', 3000); return; }
    r.ubah = true; pilih(taruh(r, ok));
  }
  function geser(x, z, putar = r0()) { const b = R.pilih; if (!b) return; const lama = [...b.o]; b.o[1] = x; b.o[2] = z; b.o[3] = putar; const [w, dp] = ukur(b.o); b.o[1] = clamp(b.o[1], 0, R.t.w - w); b.o[2] = clamp(b.o[2], 0, R.t.d - dp); if (String(lama) !== String(b.o)) R.ubah = true; letak(R, b); pilih(b); }
  const r0 = () => R.pilih.o[3];
  // benda dinding ikut menghadap ke dalam: pilih dinding terdekat dari titik yang ditunjuk
  function keDinding(px, pz) { const t = R.t, b = R.pilih, c = [[t.d - pz, 0], [t.w - px, 1], [px, 3]].sort((a, q) => a[0] - q[0])[0][1]; b.o[3] = c; const [w, dp] = ukur(b.o); geser(c === 1 ? t.w - w : c === 3 ? 0 : round(px - w / 2), c === 0 ? t.d - dp : round(pz - dp / 2), c); }
  const ray = new THREE.Raycaster(), lantai = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), titik = new THREE.Vector3(); let tarik = null;
  const arahkan = (e) => { const q = $('rmLayar').getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), R.c); };
  const diLantai = () => { if (!ray.ray.intersectPlane(lantai, titik)) return null; return [(titik.x + R.W / 2) / K, titik.z / K]; };
  $('rmLayar').addEventListener('pointerdown', (e) => {
    if (!R?.tata) return; arahkan(e); const kena = ray.intersectObjects(R.b.map((b) => b.g), true), cari = (o) => R.b.find((b) => { for (let p = o; p; p = p.parent) if (p === b.g) return true; return false; });
    const b = kena.map((k) => cari(k.object)).find((b) => b && PERABOT[b.o[0]].lapis !== 1) || (kena[0] && cari(kena[0].object)) || null; lepas(); pilih(b); if (!b) return;
    const p = diLantai(), [w, dp] = ukur(b.o); tarik = { b, asal: [...b.o], dx: p ? p[0] - b.o[1] - w / 2 : 0, dz: p ? p[1] - b.o[2] - dp / 2 : 0 }; try { $('rmLayar').setPointerCapture(e.pointerId); } catch { /* penunjuk sudah lepas */ }
  });
  $('rmLayar').addEventListener('pointermove', (e) => {
    if (!tarik || !R?.tata) return; arahkan(e); const p = diLantai(); if (!p) return; const b = tarik.b, [w, dp] = ukur(b.o);
    if (PERABOT[b.o[0]].lapis === 2) { if (!tarik.jalan && hypot(e.movementX, e.movementY) < 1) return; tarik.jalan = true; keDinding(clamp(p[0], 0, R.t.w), clamp(p[1], 0, R.t.d)); } else geser(round(p[0] - tarik.dx - w / 2), round(p[1] - tarik.dz - dp / 2));
  });
  // dilepas di tempat yang tidak boleh: kembali ke tempat semula
  function lepas() { if (!tarik) return; const { b, asal } = tarik; tarik = null; if (R?.b.includes(b) && !boleh(b)) { b.o = asal; letak(R, b); pilih(b); toast('Tidak muat di situ.', 1600); } }
  for (const n of ['pointerup', 'pointercancel']) $('rmLayar').addEventListener(n, lepas);
  function putar() { const b = R?.pilih; if (!b) return; const lama = [...b.o]; for (let i = 1; i < 4; i++) { const q = (lama[3] + i) % 4; if (PERABOT[b.o[0]].lapis === 2) { if (q === 2) continue; const t = R.t; b.o[3] = q; const [w, dp] = ukur(b.o); b.o[1] = q === 1 ? t.w - w : q === 3 ? 0 : clamp(lama[1], 0, t.w - w); b.o[2] = q === 0 ? t.d - dp : clamp(lama[2], 0, t.d - dp); } else { b.o = [...lama]; b.o[3] = q; const [w, dp] = ukur(b.o); b.o[1] = clamp(lama[1], 0, R.t.w - w); b.o[2] = clamp(lama[2], 0, R.t.d - dp); } if (boleh(b)) { R.ubah = true; letak(R, b); pilih(b); return; } } b.o = lama; toast('Tidak cukup tempat untuk diputar.', 1800); }
  function simpanGudang() { const b = R?.pilih; if (!b) return; R.sc.remove(b.g); buang(b.g); R.b.splice(R.b.indexOf(b), 1); R.ubah = true; pilih(null); }
  function mulaiTata() { const r = R; if (!r?.h.aku || r.tata) return; r.tata = true; r.asal = JSON.stringify(susunan()); r.ubah = false; r.warna0 = r.h.warna; r.lama2 = [cam.pitch, cam.dist]; cam.pitch = 1.12; cam.yaw = 0; cam.dist = r.W < 4 ? 10 : 16; r.ch.group.visible = false; d.releaseInput(); show('rmPanel'); show('rmLayar'); show('rmBar', false); show('rmKeluar', false); pilih(null); }
  let menyimpan = false;
  async function selesai(simpan) {
    const r = R; if (!r?.tata || menyimpan) return; lepas(); menyimpan = true;
    if (simpan && r.ubah) try { gabung(await NET.rumahSimpan(susunan(), r.h.warna)); r.h.isi = susunan(); toast('Tata letak tersimpan.', 2000); sfx('buy', 0.6); } catch (e) { toast(NET.errText(e), 3500); menyimpan = false; return; }
    if (!simpan && r.ubah) { for (const b of r.b) { r.sc.remove(b.g); buang(b.g); } r.b = []; for (const o of JSON.parse(r.asal)) taruh(r, o); }
    menyimpan = false; r.tata = false; r.pilih = null; r.kotak.visible = false; r.ch.group.visible = true; r.x = 0; r.z = 0.9; r.arah = 0; r.keluar = false; halangan(r); [cam.pitch, cam.dist] = r.lama2; show('rmPanel', false); show('rmLayar', false); show('rmBar'); show('rmKeluar'); d.releaseInput();
  }
  async function gantiCat() { const r = R; if (!r?.h.aku || menyimpan) return; menyimpan = true; const w = (r.h.warna + 1) % CAT_RUMAH.length; try { gabung(await NET.rumahSimpan(susunan(), w)); const { x, z, arah } = r; r.h.warna = w; r.h.isi = susunan(); const b = ruang(r.h); Object.assign(b, { kavling: r.kavling, lama: r.lama, x, z, arah, keluar: r.keluar }); buang(r.sc); R = M.inside = b; const q = M.data.isi.find((i) => i.aku); if (q) q.warna = w; isiKavling(); } catch (e) { toast(NET.errText(e), 3200); } menyimpan = false; }
  $('rmDekat').onclick = () => (M.inside ? M.aksi() : d.aksi()); $('rmKeluar').onclick = keluar; $('rmTata').onclick = mulaiTata; $('rmCat').onclick = gantiCat; $('rmPutar').onclick = putar; $('rmSimpanGudang').onclick = simpanGudang; $('rmSelesai').onclick = () => selesai(true); $('rmBatal').onclick = () => selesai(false);
  M.key = (e) => { // true = sudah diurus di sini
    if (e.code === 'Escape' && UI.some(open)) { for (const id of UI) if (open(id)) { show(id, false); break; } return true; }
    if (UI.some(open)) return true; if (!M.inside) return false;
    if (R.tata) { const b = R.pilih, G4 = { ArrowLeft: [1, 0], KeyA: [1, 0], ArrowRight: [-1, 0], KeyD: [-1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] }[e.code];
      if (e.code === 'Escape') { if (b) pilih(null); else selesai(true); } else if (b && e.code === 'KeyR') putar(); else if (b && (e.code === 'Delete' || e.code === 'Backspace')) simpanGudang();
      else if (b && G4) { const lama = [...b.o]; geser(b.o[1] + G4[0], b.o[2] + G4[1]); if (!boleh(b)) { b.o = lama; letak(R, b); pilih(b); } } return true; }
    if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat && e.target?.tagName !== 'BUTTON') M.aksi(); return true;
  };

  /* ---------- pos satpam: beli rumah, daftar warga ---------- */
  async function bukaPos(blok = null) {
    d.releaseInput(); show('griya'); $('gyIsi').innerHTML = '<p class="muted">Pak Satpam membuka buku tamu…</p>'; const m = await M.muat(blok); if (!open('griya')) return;
    if (!m) { $('gyIsi').innerHTML = '<p>Kantor pemasarannya belum buka. Coba lagi nanti, ya.</p>'; return; }
    const r = rumahku(), urut = Object.keys(TIPE), kini = r ? urut.indexOf(r.tipe) : -1, harga = Object.fromEntries(m.tipe.map((t) => [t.id, t.harga])), dasar = r ? harga[r.tipe] : 0;
    const kartu = urut.map((id, i) => { const t = TIPE[id], bayar = harga[id] - dasar; return `<div class="cRow"><span class="ic">${['🚪', '🏠', '🏡'][i]}</span><div><b>${t.nama}</b><br><span class="muted">${t.ket} Muat ${t.maks} perabot.</span></div>${i === kini ? '<span class="pr">Rumahmu</span>' : i < kini ? '' : `<button data-beli="${id}">${fmt(bayar)} koin${r ? ' (selisih)' : ''}</button>`}</div>`; }).join('');
    const warga = m.isi.map((w) => `<div class="cRow"><span class="ic">${{ kos: '🚪', t36: '🏠', t45: '🏡' }[w.tipe]}</span><div><b>${esc(w.nama)}</b><br><span class="muted">Kavling ${w.kavling + 1} · ${TIPE[w.tipe].nama}</span></div><button data-k="${w.kavling}" class="ghost">${w.aku ? 'Masuk' : 'Bertamu'}</button></div>`).join('') || '<p class="muted">Belum ada warga di blok ini. Kavling pertama masih bebas.</p>';
    $('gyIsi').innerHTML = `${r ? '' : '<h3>Pilih rumah</h3>'}${r && kini === urut.length - 1 ? '' : `${r ? '<h3>Pindah ke yang lebih besar</h3>' : ''}${kartu}<p class="muted">Bayar dengan koin game, sekali saja. Tidak ada sewa atau cicilan, dan tidak dijual dengan uang sungguhan.</p>`}<h3>Warga blok ${m.blok + 1}</h3>${warga}${m.terakhir ? `<div class="gyBlok"><button data-b="${m.blok - 1}" class="ghost"${m.blok ? '' : ' disabled'}>Blok sebelumnya</button><button data-b="${m.blok + 1}" class="ghost"${m.blok < m.terakhir ? '' : ' disabled'}>Blok berikutnya</button></div>` : ''}`;
    for (const b of $('gyIsi').querySelectorAll('button')) b.onclick = () => { if (b.dataset.beli) beli(b.dataset.beli, harga[b.dataset.beli] - dasar, !!r); else if (b.dataset.b) bukaPos(+b.dataset.b); else masuk(+b.dataset.k, !!m.isi.find((w) => w.kavling === +b.dataset.k)?.aku); };
  }
  async function beli(id, bayar, pindah) {
    if (!AKUN.masuk()) { if (await ask('Masuk dulu, ya', 'Rumah perlu akun Dolan Kediri, biar kuncinya tidak hilang.', 'Bikin akun / masuk', 'Nanti saja')) AKUN.buka('daftar', () => { if (open('griya')) bukaPos(); }); return; }
    if (AKUN.koin() < bayar) { toast(`Koinmu kurang ${fmt(bayar - AKUN.koin())}. Ambil misi lagi, yuk.`, 3000); return; }
    if (!(await ask(`${pindah ? 'Pindah ke' : 'Beli'} ${TIPE[id].nama}?`, `Harganya ${fmt(bayar)} koin. Sisa koinmu nanti ${fmt(AKUN.koin() - bayar)}.${pindah ? ' Semua perabotmu masuk gudang dulu, lalu kamu tata lagi.' : ''}`, pindah ? 'Pindah' : 'Beli', 'Tidak jadi'))) return;
    try { gabung(await NET.rumahBeli(id)); sfx('buy', 0.9); await M.muat(); d.big(pindah ? 'Selamat pindahan!' : 'Kunci rumah di tangan!', `${TIPE[id].nama}, blok ${M.data.rumah.blok + 1} kavling ${M.data.rumah.kavling + 1}.`, false, 3200); await bukaPos(); } catch (e) { toast(NET.errText(e), 3500); }
  }
  $('gyTutup').onclick = () => show('griya', false);

  /* ---------- kios Dolan Perabot di mall lantai 4 ---------- */
  M.bukaKios = async () => {
    d.releaseInput(); show('pbToko'); $('pbRows').innerHTML = '<p class="muted">Menurunkan barang dari truk…</p>'; const m = await M.muat(); if (!open('pbToko')) return;
    if (!m) { $('pbKoin').textContent = ''; $('pbRows').innerHTML = '<p>Kiosnya belum buka. Coba lagi nanti, ya.</p>'; return; } isiKios();
  };
  function isiKios() {
    const f = potret(), koin = AKUN.koin(), harga = Object.fromEntries(M.data.barang.map((b) => [b.id, b.harga])); $('pbKoin').textContent = `Koinmu ${fmt(koin)}. ${rumahku() ? 'Barang yang dibeli masuk gudang rumahmu.' : 'Kamu belum punya rumah. Barang yang dibeli menunggu di gudang sampai kamu punya.'}`;
    $('pbRows').innerHTML = M.data.barang.filter((b) => PERABOT[b.id]).map(({ id }) => `<div class="tkCard"><img alt="" src="${f[id]}"><b>${esc(PERABOT[id].nama)}</b><span class="pr">${fmt(harga[id])} koin</span><small>barang game${punya(id) ? ` · punyamu ${punya(id)}` : ''}</small><button data-id="${id}">${AKUN.masuk() && koin < harga[id] ? `Kurang ${fmt(harga[id] - koin)}` : 'Beli'}</button></div>`).join('');
    for (const b of $('pbRows').querySelectorAll('button')) b.onclick = () => beliPerabot(b.dataset.id, harga[b.dataset.id]);
  }
  let membeli = false;
  async function beliPerabot(id, h) {
    if (membeli) return; if (!AKUN.masuk()) { if (await ask('Masuk dulu, ya', 'Perabot perlu akun Dolan Kediri, biar tidak hilang.', 'Bikin akun / masuk', 'Nanti saja')) AKUN.buka('daftar', () => { if (open('pbToko')) M.bukaKios(); }); return; }
    if (AKUN.koin() < h) { toast(`Koinmu kurang ${fmt(h - AKUN.koin())}. Ambil misi lagi, yuk.`, 3000); return; }
    if (h >= 200 && !(await ask(`Beli ${PERABOT[id].nama}?`, `Harganya ${fmt(h)} koin. Sisa koinmu nanti ${fmt(AKUN.koin() - h)}.`, 'Beli', 'Tidak jadi'))) return;
    membeli = true; try { gabung(await NET.perabotBeli(id)); sfx('buy', 0.8); toast(`${PERABOT[id].nama} masuk gudang.`, 2200); isiKios(); } catch (e) { toast(NET.errText(e), 3200); } membeli = false;
  }
  $('pbTutup').onclick = () => show('pbToko', false);
  M.tujuan = async () => { const m = await M.muat(), r = m && rumahku(); if (!r) return [POS[0] + 2.2, POS[1], false]; const k = KAVLING[r.kavling]; return [k.x, k.jalan, true]; };
  M.ruang = () => R; M.model = model; M.KAVLING = KAVLING; M.pos = POS;
  return M;
}
