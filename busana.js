/* =========================================================
   Dolan Kediri - busana: isi Dolan Mart dan cara memakainya di badan karakter.
   id dan harga harus sama dengan dolan_barang di supabase/dolan.sql.
   ========================================================= */
import { merge, G, propMat } from './bentuk.js?v=1.13.0';
import { pipa as selang } from './lengkung.js?v=1.13.0';

export const SLOT = [['kaos', 'Kaos'], ['kostum', 'Kostum'], ['topi', 'Topi'], ['kacamata', 'Kacamata'], ['punggung', 'Punggung'], ['tangan', 'Bawaan'], ['efek', 'Efek']];
export const BARANG = [
  { id: 'kaos_dolan', slot: 'kaos', nama: 'Kaos Dolan Kediri', harga: 60, ket: 'Buat pamer: aku wis dolan.' },
  { id: 'kaos_tahu', khas: 'kediri', slot: 'kaos', nama: 'Kaos Tahu Takwa', harga: 140, ket: 'Kuning, lembut, gampang dicintai.' },
  { id: 'kaos_slg', khas: 'kediri', slot: 'kaos', nama: 'Kaos Simpang Lima Gumul', harga: 160, ket: 'Paris punya, Kediri juga punya.' },
  { id: 'kaos_jaranan', khas: 'kediri', slot: 'kaos', nama: 'Kaos Jaranan', harga: 180, ket: 'Jangan dipakai dekat gamelan.' },
  { id: 'jersey_ungu', khas: 'kediri', slot: 'kaos', nama: 'Jersey Ungu Kediri', harga: 360, ket: 'Nomor 10, padahal kiper.' },
  { id: 'batik', khas: 'kediri', slot: 'kaos', nama: 'Batik Kediri', harga: 450, ket: 'Siap kondangan kapan saja.' },
  { id: 'tenun_ikat', khas: 'kediri', slot: 'kaos', nama: 'Kemeja Tenun Ikat Bandar', harga: 500, ket: 'Ditenun di Bandar Kidul, dibawa ke mana-mana.' },
  // baju gaya: memakai slot kaos juga, jadi hanya satu atasan yang dipakai. Potongan dan bawahannya di GAYA
  { id: 'flanel', slot: 'kaos', gaya: true, nama: 'Kemeja Flanel', harga: 360, ket: 'Kekinian. Lengkap dengan aura anak kos.' },
  { id: 'hoodie', slot: 'kaos', gaya: true, nama: 'Hoodie Longgar', harga: 450, ket: 'Kekinian. Kediri panas, tapi gaya dulu.' },
  { id: 'jaket_ojek', slot: 'kaos', gaya: true, nama: 'Jaket Ojek Dolan', harga: 450, ket: 'Hijau toska. Sesuai aplikasi, eh, peta.' },
  { id: 'varsity', slot: 'kaos', gaya: true, nama: 'Jaket Varsity Dolan', harga: 600, ket: 'Kekinian. Kampusnya: jalan-jalan.' },
  { id: 'kaos_band', slot: 'kaos', gaya: true, nama: 'Kaos Pentol Berduri', harga: 600, ket: 'Rock. Band paling keras se-gerobak.' },
  { id: 'setelan_krem', slot: 'kaos', gaya: true, nama: 'Setelan Krem', harga: 660, ket: 'Kekinian. Jangan dekat-dekat kuah soto.' },
  { id: 'beskap', slot: 'kaos', gaya: true, nama: 'Beskap dan Jarik', harga: 840, ket: 'Adat. Cocok dengan blangkon.' },
  { id: 'kebaya', slot: 'kaos', gaya: true, nama: 'Kebaya dan Jarik', harga: 840, ket: 'Adat. Jalannya jadi otomatis anggun.' },
  { id: 'rompi_jins', slot: 'kaos', gaya: true, nama: 'Rompi Jins', harga: 840, ket: 'Rock. Emblemnya lebih banyak dari lagunya.' },
  { id: 'rompi_pendekar', slot: 'kaos', gaya: true, nama: 'Rompi Pendekar', harga: 900, ket: 'Ala anime. Jurusnya: lari dari hujan.' },
  { id: 'jaket_kulit', slot: 'kaos', gaya: true, nama: 'Jaket Kulit', harga: 1050, ket: 'Rock. Panasnya ditahan demi keren.' },
  { id: 'setelan_panji', khas: 'kediri', slot: 'kaos', gaya: true, nama: 'Setelan Panji', harga: 1050, ket: 'Adat. Dari cerita Panji, asli tanah Kediri.' },
  { id: 'seragam_jurus', slot: 'kaos', gaya: true, nama: 'Seragam Jurus', harga: 1200, ket: 'Ala anime. Sabuknya hitam, nyalinya abu-abu.' },
  { id: 'jubah_senja', slot: 'kaos', gaya: true, nama: 'Jubah Senja', harga: 2400, ket: 'Ala anime. Ombak Brantas dan bulan sabit.' },
  { id: 'caping', slot: 'topi', nama: 'Caping Pak Tani', harga: 40, ket: 'Adem. Bisa buat kipas juga.' },
  { id: 'bando_tahu', slot: 'topi', nama: 'Bando Tahu Kembar', harga: 130, ket: 'Dua tahu, satu kepala.' },
  { id: 'blangkon', slot: 'topi', nama: 'Blangkon', harga: 150, ket: 'Langsung kelihatan sopan.' },
  { id: 'helm_batok', slot: 'topi', nama: 'Helm Batok', harga: 40, ket: 'Pakai helm, jadi berani. Motor 5% lebih cepat.' },
  { id: 'helm_ojek', slot: 'topi', nama: 'Helm Ojek Dolan', harga: 180, ket: 'Penumpang jadi percaya. Motor 5% lebih cepat.' },
  { id: 'helm_bogo', slot: 'topi', nama: 'Helm Bogo', harga: 360, ket: 'Retro, padahal baru beli. Motor 5% lebih cepat.' },
  { id: 'helm_full', slot: 'topi', nama: 'Helm Full Face', harga: 600, ket: 'Kalau disapa, tidak dengar. Motor 5% lebih cepat.' },
  { id: 'barongan', khas: 'kediri', slot: 'topi', nama: 'Topeng Barongan', harga: 540, ket: 'Kucing kampung minggir semua.' },
  { id: 'mahkota', khas: 'kediri', slot: 'topi', nama: 'Mahkota Raja Kediri', harga: 2000, ket: 'Titisan Jayabaya, katanya.' },
  { id: 'kc_hitam', slot: 'kacamata', nama: 'Kacamata Hitam', harga: 45, ket: 'Nutupi mata habis begadang.' },
  { id: 'kc_hati', slot: 'kacamata', nama: 'Kacamata Hati', harga: 55, ket: 'Semua jadi kelihatan manis.' },
  { id: 'kc_renang', slot: 'kacamata', nama: 'Kacamata Renang', harga: 60, ket: 'Siap nyebur Brantas. Jangan.' },
  { id: 'ransel', slot: 'punggung', nama: 'Ransel Dolan', harga: 170, ket: 'Isinya cuma oleh-oleh.' },
  { id: 'besek', khas: 'kediri', slot: 'punggung', nama: 'Besek Tahu Raksasa', harga: 390, ket: 'Muat tahu sekampung.' },
  { id: 'sayap', slot: 'punggung', nama: 'Sayap Garuda', harga: 1050, ket: 'Tidak bisa terbang, tapi gagah.' },
  { id: 'es_teh', slot: 'tangan', nama: 'Es Teh Jumbo', harga: 30, ket: 'Tiga ribuan, segede ember.' },
  { id: 'balon', slot: 'tangan', nama: 'Balon Merah', harga: 50, ket: 'Pegang yang erat.' },
  { id: 'payung', slot: 'tangan', nama: 'Payung Warna-warni', harga: 140, ket: 'Sedia payung sebelum panas.' },
  { id: 'kuda_lumping', khas: 'kediri', slot: 'tangan', nama: 'Kuda Lumping', harga: 660, ket: 'Tidak perlu bensin.' },
  { id: 'fx_kembang', slot: 'efek', nama: 'Jejak Kembang', harga: 480, ket: 'Harum ke mana-mana.' },
  { id: 'fx_hati', slot: 'efek', nama: 'Jejak Hati', harga: 480, ket: 'Orang lewat jadi senyum.' },
  { id: 'fx_koin', slot: 'efek', nama: 'Hujan Koin', harga: 900, ket: 'Pamer, tapi sopan.' },
  { id: 'kos_ayam', slot: 'kostum', nama: 'Kostum Ayam Jago', harga: 3200, ket: 'Berkokok jam berapa pun boleh.' },
  { id: 'kos_kambing', slot: 'kostum', nama: 'Kostum Kambing', harga: 3200, ket: 'Jangan lewat depan tukang sate.' },
  { id: 'kos_kucing', slot: 'kostum', nama: 'Kostum Kucing Oren', harga: 3600, ket: 'Merasa memiliki seluruh kota.' },
  { id: 'kos_galon', slot: 'kostum', nama: 'Kostum Galon', harga: 3600, ket: 'Isi ulang cukup dengan es teh.' },
  { id: 'kos_pocong', slot: 'kostum', nama: 'Kostum Pocong', harga: 4800, ket: 'Kakinya lolos, biar bisa jalan.' },
];
// potongan = bentuk atasan di orang.js; bawah = bawahan yang ikut setelan, menggantikan pilihan di layar penampilan; tambah = benda di leher
export const GAYA = {
  tenun_ikat: { potongan: 'kemeja' }, flanel: { potongan: 'kemeja' }, hoodie: { potongan: 'panjang', tambah: ['tudung', '#7d8c78'] },
  jaket_ojek: { potongan: 'jaket', dalam: '#2b2d33' }, varsity: { potongan: 'jaket', dalam: '#f4f0e6' }, kaos_band: {},
  setelan_krem: { potongan: 'kemeja', bawah: { pants: '#dccba8', shoes: '#6b4a30', sepatu: 'kulit' } },
  beskap: { potongan: 'kemeja', tambah: ['kerah', '#1d1b22'], bawah: { bottom: 'sarong', pants: '#c79a62', motifBawah: 'parang', shoes: 'sandal' } },
  kebaya: { potongan: 'kemeja', bawah: { bottom: 'skirt', pants: '#c98f58', motifBawah: 'kawung', shoes: 'sandal' } },
  rompi_jins: { potongan: 'jaket', dalam: '#1c1b20', bawah: { pants: '#2a2c33' } },
  rompi_pendekar: { potongan: 'panjang', bawah: { pants: '#26282c' } },
  jaket_kulit: { potongan: 'jaket', dalam: '#e9e6df', bawah: { pants: '#24262b', shoes: '#1d1a1a', sepatu: 'kulit' } },
  setelan_panji: { potongan: 'panjang', bawah: { bottom: 'sarong', pants: '#b98a4e', motifBawah: 'kawung', shoes: 'sandal' } },
  seragam_jurus: { potongan: 'panjang', bawah: { pants: '#e9e6dc' } },
  jubah_senja: { potongan: 'kemeja', tambah: ['kerah', '#231d3a'], bawah: { bottom: 'skirt', pants: '#3a3160', motifBawah: 'ombak', shoes: '#1d1a22', sepatu: 'kulit' } },
};
// kostum badan penuh: atasannya memakai jalur baju gaya, kepala dan ekornya di BENDA (akhiran _k, _t, _p)
Object.assign(GAYA, {
  kos_ayam: { potongan: 'panjang', bawah: { pants: '#e0982a', shoes: '#d9822a' } }, kos_kambing: { potongan: 'panjang', bawah: { pants: '#efe7d6', shoes: '#4a3a30' } },
  kos_kucing: { potongan: 'panjang', bawah: { pants: '#e58f3c', shoes: '#fff3de' } }, kos_galon: { potongan: 'panjang', bawah: { pants: '#2f6fae', shoes: '#f4efe4' } },
  kos_pocong: { potongan: 'panjang', bawah: { bottom: 'skirt', pants: '#f4f0e4', shoes: '#f4f0e4' } },
});
// yang benar-benar terlihat: kostum menutup baju, topi, kacamata dan tas. Kepala kostum dilepas kalau pemain memakai helm
export function sandang(e) {
  if (!e.kostum) return e; const o = { ...e, kaos: e.kostum }; delete o.kacamata; delete o.punggung; if (!HELM.has(o.topi) && o.topi !== 'helm_pinjam') delete o.topi; return o;
}
export const HELM = new Set(['helm_batok', 'helm_ojek', 'helm_bogo', 'helm_full']); // semua sama: naik motor terbuka 5% lebih cepat (main.js)
export const barang = (id) => BARANG.find((b) => b.id === id);
// buang isi "pakai" yang tidak dikenal (data dari pemain lain tidak dipercaya)
export function bersih(p) {
  const o = {};
  for (const [s] of SLOT) { const b = barang(p?.[s]); if (b && b.slot === s) o[s] = b.id; }
  return o;
}

export const TEKAN_KOSTUM = { kos_galon: 'helm_batok' }; // kostum lain menutup kepala penuh, sama dengan helm_full
const PI = Math.PI;
export function createBusana(d) {
  const { THREE, canvasTex } = d, mat = propMat(), geo = new Map(), berputar = new Set(); mat.userData.solid = true; // barang yang dipakai tidak ikut dibuat tembus pandang

  /* ---------- kaos: gambar 256x160, baris 0-128 badan (tengah depan u=128), 128-160 lengan ---------- */
  const tex = new Map();
  const sablon = (dasar, seni) => { const t = canvasTex(1024, 640, (g) => { g.scale(4, 4); g.fillStyle = dasar; g.fillRect(0, 0, 256, 160); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; seni(g); }); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; };
  const tulis = (g, s, x, y, px, w, st) => { g.font = `800 ${px}px "Baloo 2", sans-serif`; if (st) { g.lineWidth = px * 0.28; g.strokeStyle = st; g.strokeText(s, x, y); } g.fillStyle = w; g.fillText(s, x, y); };
  const pinggir = (g, w) => { g.fillStyle = w; g.fillRect(0, 153, 256, 7); }; // ujung lengan
  const punggungNo = (g, s, px, w, st) => { tulis(g, s, 0, 52, px, w, st); tulis(g, s, 256, 52, px, w, st); };
  const tahu = (g, x, y, s) => { // potongan tahu dengan muka
    g.fillStyle = '#e0962a'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.7); g.fillStyle = '#ffd25e'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.25);
    g.fillStyle = '#4a2a14'; g.beginPath(); g.arc(x - s * 0.42, y - s * 0.25, s * 0.13, 0, 7); g.arc(x + s * 0.42, y - s * 0.25, s * 0.13, 0, 7); g.fill();
    g.strokeStyle = '#4a2a14'; g.lineWidth = s * 0.11; g.beginPath(); g.arc(x, y - s * 0.16, s * 0.24, 0.2, PI - 0.2); g.stroke();
    g.fillStyle = '#ff9d7a'; g.beginPath(); g.arc(x - s * 0.68, y, s * 0.13, 0, 7); g.arc(x + s * 0.68, y, s * 0.13, 0, 7); g.fill();
  };
  const KAOS = {
    kaos_dolan: () => sablon('#e2583e', (g) => { pinggir(g, '#fff1d2'); tulis(g, 'DOLAN', 128, 38, 21, '#fff6e4', '#7c2415'); tulis(g, 'KEDIRI', 128, 58, 18, '#ffd15c', '#7c2415'); punggungNo(g, 'AYO!', 24, '#fff6e4'); }),
    kaos_tahu: () => sablon('#ffd86b', (g) => { pinggir(g, '#e0962a'); tahu(g, 128, 44, 16); tulis(g, 'TAHU TAKWA', 128, 72, 11, '#8a4a12'); punggungNo(g, 'TAHU?', 20, '#8a4a12'); }),
    kaos_slg: () => sablon('#24406b', (g) => { pinggir(g, '#f3c65a'); // monumen Simpang Lima Gumul
      g.fillStyle = '#f7ead0'; g.fillRect(104, 26, 48, 40); g.fillStyle = '#e2c892'; g.fillRect(102, 24, 52, 5); g.fillRect(104, 38, 48, 3); g.fillStyle = '#24406b';
      g.fillRect(119, 50, 18, 16); g.beginPath(); g.arc(128, 50, 9, PI, 0); g.fill(); tulis(g, 'GUMUL', 128, 78, 15, '#f3c65a'); punggungNo(g, 'KDR', 24, '#f3c65a'); }),
    kaos_jaranan: () => sablon('#2a2027', (g) => { pinggir(g, '#d63b2c'); // muka barongan
      g.fillStyle = '#d63b2c'; g.beginPath(); g.arc(128, 46, 20, 0, 7); g.fill(); g.fillStyle = '#f3b93c'; g.beginPath(); g.moveTo(106, 34); g.lineTo(112, 18); g.lineTo(120, 27); g.lineTo(128, 13); g.lineTo(136, 27); g.lineTo(144, 18); g.lineTo(150, 34); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(120, 42, 5.5, 0, 7); g.arc(136, 42, 5.5, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(120, 42, 2.4, 0, 7); g.arc(136, 42, 2.4, 0, 7); g.fill();
      g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(116 + i * 4.2, 53, 3.2, 6); tulis(g, 'JARANAN', 128, 78, 12, '#f3b93c'); }),
    jersey_ungu: () => sablon('#5a2f92', (g) => { g.fillStyle = '#7548b4'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 128); pinggir(g, '#ffffff'); tulis(g, 'KEDIRI', 128, 40, 17, '#fff'); tulis(g, '10', 128, 66, 24, '#fff', '#37185f'); punggungNo(g, '10', 44, '#fff', '#37185f'); }),
    batik: () => sablon('#6b3a1e', (g) => { // kawung: empat kelopak berulang
      for (let y = 8; y < 160; y += 18) for (let x = 8; x < 256; x += 18) for (let k = 0; k < 4; k++) {
        g.save(); g.translate(x, y); g.rotate(k * PI / 2 + PI / 4); g.fillStyle = '#e8c078'; g.beginPath(); g.ellipse(5.4, 0, 4.6, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#3c1d0e'; g.fillRect(4, -0.6, 3, 1.2); g.restore(); }
      g.fillStyle = '#3c1d0e'; g.fillRect(125, 0, 6, 128); g.fillStyle = '#e8c078'; for (let y = 16; y < 120; y += 20) { g.beginPath(); g.arc(128, y, 2, 0, 7); g.fill(); } pinggir(g, '#3c1d0e'); }),
    tenun_ikat: () => sablon('#7a1f2e', (g) => { // belah ketupat bertingkat dengan tepi bergerigi, seperti benang yang diikat sebelum dicelup
      for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) { const x = q * 32 + (r % 2) * 16, y = r * 28 + 6; for (const [s, w] of [[13, '#f0d9a8'], [9, '#1f3a5a'], [5, '#e0a13a']]) { g.fillStyle = w; for (let k = -s; k <= s; k += 2) { const l = s - Math.abs(k) + ((k / 2) & 1 ? 1.5 : 0); g.fillRect(x - l, y + k, l * 2, 2); } } }
      for (let y = 20; y < 160; y += 28) { g.fillStyle = 'rgba(240,217,168,.55)'; for (let x = 0; x < 256; x += 6) g.fillRect(x, y + (x / 6 & 1), 3, 1.5); }
      g.fillStyle = '#4e1420'; g.fillRect(125, 0, 6, 128); g.fillStyle = '#f0d9a8'; for (let y = 16; y < 120; y += 20) { g.beginPath(); g.arc(128, y, 2, 0, 7); g.fill(); } pinggir(g, '#4e1420'); }),
  };
  /* ---------- kain kostum ---------- */
  const bulu = (g, w, n = 420) => { g.strokeStyle = w; g.lineWidth = 0.9; for (let i = 0; i < n; i++) { const x = (i * 73.7) % 256, y = (i * 47.3) % 160; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 3) - 1, y + 3.4); g.stroke(); } };
  const perut = (g, w) => { g.fillStyle = w; g.beginPath(); g.ellipse(128, 62, 25, 38, 0, 0, 7); g.fill(); };
  Object.assign(KAOS, {
    kos_ayam: () => sablon('#b8451f', (g) => { for (let y = 6; y < 160; y += 9) for (let x = (y % 2) * 6; x < 262; x += 12) { g.fillStyle = y < 26 ? '#f0b23a' : ['#c9562a', '#a83a1a', '#d46a30'][(x + y) % 3]; g.beginPath(); g.ellipse(x, y, 6.4, 7.6, 0, 0, PI); g.fill(); g.strokeStyle = 'rgba(70,20,8,.35)'; g.lineWidth = 0.7; g.stroke(); } }),
    kos_kambing: () => sablon('#fffaf0', (g) => { bulu(g, 'rgba(150,128,96,.34)'); g.fillStyle = '#c23a2c'; g.fillRect(0, 13, 256, 4); g.fillStyle = '#4a3a30'; g.fillRect(0, 153, 256, 7); }),
    kos_kucing: () => sablon('#e58f3c', (g) => { g.fillStyle = '#b9601f'; for (const x of [0, 58, 78, 178, 198, 256]) for (let y = 24; y < 100; y += 17) { g.beginPath(); g.ellipse(x, y, 13, 3, 0, 0, 7); g.fill(); } for (const y of [134, 144]) g.fillRect(0, y, 256, 2.6); perut(g, '#fff3de'); bulu(g, 'rgba(120,60,20,.2)'); g.fillStyle = '#fff3de'; g.fillRect(0, 154, 256, 6); }),
    kos_galon: () => sablon('#3f86c4', () => {}),
    kos_pocong: () => sablon('#ffffff', (g) => { g.strokeStyle = 'rgba(150,138,108,.42)'; g.lineWidth = 1; for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(i * 22, 0); g.quadraticCurveTo(i * 22 + 40, 60, i * 22 + 30, 128); g.stroke(); } for (const y of [40, 84]) { g.fillStyle = '#cdbf98'; g.fillRect(0, y, 256, 5); g.fillStyle = 'rgba(90,76,46,.45)'; for (let x = 0; x < 256; x += 5) g.fillRect(x, y, 1.3, 5); } }),
  });
  /* ---------- baju gaya. Lengan hanya 32 baris untuk panjang lengan penuh, jadi gambarnya digepengkan di situ ---------- */
  const rata = (g, f) => { for (const [y0, k, n] of [[0, 1, 128], [128, 0.29, 32]]) { g.save(); g.beginPath(); g.rect(0, y0, 256, n); g.clip(); g.translate(0, y0); g.scale(1, k); f(y0 > 0); g.restore(); } };
  const lengan = (g, w) => { g.fillStyle = w; g.fillRect(0, 128, 256, 32); };
  const kancing = (g, w, y0 = 26, n = 5) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(131.4, 14, 0.8, 100); g.fillStyle = w; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(128.6, y0 + i * 12, 1.25, 0, 7); g.fill(); } };
  const bintang = (g, x, y, r, w, n = 5, dl = 0.45) => { g.fillStyle = w; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, q = i % 2 ? r * dl : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  const jahit = (g, w, L) => { g.strokeStyle = w; g.lineWidth = 0.7; g.setLineDash([2.2, 1.4]); for (const q of L) { g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } g.setLineDash([]); };
  const dua = (f) => { f(0); f(256); }; // punggung ada di kedua tepi gambar
  const sabit = (g, x, y, r, w, latar) => { g.fillStyle = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = latar; g.beginPath(); g.arc(x + r * 0.42, y - r * 0.22, r * 0.82, 0, 7); g.fill(); };
  const ulir = (g, x, y, s, w) => { g.strokeStyle = w; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * 0.36, r = 4.4 - i * 0.15; g.lineTo(x + s * Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); };
  Object.assign(KAOS, {
    flanel: () => sablon('#a8322c', (g) => { rata(g, () => { for (let i = 0; i < 9; i++) { const p = i * 32; g.fillStyle = 'rgba(22,18,26,.5)'; g.fillRect(p, 0, 13, 128); g.fillRect(0, p - 8, 256, 13); g.fillStyle = 'rgba(246,226,186,.75)'; g.fillRect(p + 21, 0, 1.6, 128); g.fillRect(0, p + 13, 256, 1.6); } }); kancing(g, '#f2e6cf'); g.fillStyle = 'rgba(22,18,26,.35)'; g.fillRect(146, 34, 18, 17); jahit(g, '#e9c9a0', [[[146, 38], [164, 38]]]); }),
    hoodie: () => sablon('#7d8c78', (g) => { tulis(g, 'DOLAN', 128, 42, 17, '#f6f1e2'); tulis(g, 'kota kediri', 128, 54, 7, '#f6f1e2'); g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(111, 64); g.lineTo(145, 64); g.lineTo(152, 80); g.lineTo(104, 80); g.fill(); jahit(g, 'rgba(0,0,0,.35)', [[[111, 64], [104, 80]], [[145, 64], [152, 80]], [[111, 64], [145, 64]]]); g.fillStyle = '#f6f1e2'; g.fillRect(121.5, 15, 1.4, 17); g.fillRect(133, 15, 1.4, 17); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 83, 256, 45); g.fillRect(0, 156, 256, 4); }),
    jaket_ojek: () => sablon('#17938a', (g) => { g.fillStyle = '#0f655f'; g.fillRect(0, 0, 256, 26); g.fillStyle = '#e9eef0'; g.fillRect(0, 58, 256, 4); g.fillStyle = '#ffd15c'; g.fillRect(0, 62, 256, 1.6); dua((x) => { tulis(g, 'OJEK', x, 38, 17, '#fff'); tulis(g, 'DOLAN', x, 51, 11, '#ffd15c'); }); tulis(g, 'OJEK DOLAN', 154, 34, 5.2, '#fff'); g.fillStyle = '#e9eef0'; g.fillRect(0, 141, 256, 1.6); g.fillStyle = '#0f655f'; g.fillRect(0, 156, 256, 4); }),
    varsity: () => sablon('#7c2233', (g) => { lengan(g, '#efe6d2'); tulis(g, 'D', 154, 38, 19, '#efe6d2', '#d9a13a'); dua((x) => { tulis(g, 'DOLAN', x, 38, 16, '#efe6d2', '#4a1220'); tulis(g, '1.0', x, 54, 13, '#ffd15c', '#4a1220'); }); for (const [y, h, k] of [[84, 44, 1], [154, 15, 0.4]]) { g.fillStyle = '#4a1220'; g.fillRect(0, y, 256, h * k); g.fillStyle = '#efe6d2'; g.fillRect(0, y + 2.4 * k, 256, 1.5 * k); g.fillRect(0, y + 5.4 * k, 256, 1.5 * k); } }),
    kaos_band: () => sablon('#17161a', (g) => { tulis(g, 'PENTOL', 128, 28, 14, '#e8e2d4', '#8f1f1a'); for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.fillStyle = '#c9c4b8'; g.beginPath(); g.moveTo(128 + Math.cos(a - 0.17) * 12, 52 + Math.sin(a - 0.17) * 12); g.lineTo(128 + Math.cos(a) * 20, 52 + Math.sin(a) * 20); g.lineTo(128 + Math.cos(a + 0.17) * 12, 52 + Math.sin(a + 0.17) * 12); g.fill(); }
      g.fillStyle = '#b98a62'; g.beginPath(); g.arc(128, 52, 13, 0, 7); g.fill(); g.fillStyle = '#17161a'; g.beginPath(); g.moveTo(118, 46); g.lineTo(126, 50); g.lineTo(119, 53); g.fill(); g.beginPath(); g.moveTo(138, 46); g.lineTo(130, 50); g.lineTo(137, 53); g.fill(); g.fillRect(120, 57, 16, 3.4); g.fillStyle = '#e8e2d4'; for (let i = 0; i < 4; i++) g.fillRect(121 + i * 4, 57, 2.4, 1.8);
      tulis(g, 'BERDURI', 128, 78, 11, '#e8e2d4', '#8f1f1a'); dua((x) => { tulis(g, 'TUR GEROBAK', x, 28, 8, '#d9473a'); ['DHOHO', 'GUMUL', 'SEMAMPIR', 'KLOTOK', 'BANDAR'].forEach((s, i) => tulis(g, s, x, 39 + i * 8, 6, '#e8e2d4')); }); }),
    setelan_krem: () => sablon('#e6d8b8', (g) => { rata(g, () => { g.fillStyle = 'rgba(150,120,80,.16)'; for (let x = 0; x < 256; x += 5) g.fillRect(x, 0, 1.2, 128); }); kancing(g, '#8a6a44'); jahit(g, 'rgba(110,80,50,.6)', [[[144, 36], [164, 36], [164, 53], [154, 57], [144, 53], [144, 36]]]); }),
    beskap: () => sablon('#1d1b22', (g) => { g.strokeStyle = '#d9ad4e'; g.lineWidth = 1.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 5, 12); g.lineTo(128 + s * 5, 100); g.stroke(); for (let i = 0; i < 5; i++) ulir(g, 128 + s * 12, 24 + i * 13, s, '#d9ad4e'); } kancing(g, '#f0cf7a', 22, 6); g.fillStyle = '#d9ad4e'; g.fillRect(0, 154, 256, 1.2); g.fillRect(0, 157, 256, 1.2); }),
    kebaya: () => sablon('#c25a72', (g) => { rata(g, () => { for (let y = 6, b = 0; y < 128; y += 15, b++) for (let x = b % 2 ? 8 : 0; x < 256; x += 16) { bintang(g, x, y, 4, 'rgba(255,226,214,.8)', 6, 0.55); g.fillStyle = '#e9b04a'; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } }); g.fillStyle = '#e9b04a'; g.fillRect(119, 12, 1.6, 100); g.fillRect(135.5, 12, 1.6, 100); for (let i = 0; i < 3; i++) bintang(g, 128.5, 32 + i * 14, 4.4, '#ffe08a', 8, 0.6); g.fillRect(0, 157, 256, 2); }),
    rompi_jins: () => sablon('#46658f', (g) => { lengan(g, '#1c1b20'); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 700; i++) g.fillRect((i * 73.7) % 256, (i * 41.3) % 128, 0.6, 3); jahit(g, '#dca75a', [[[88, 26], [168, 26]], [[116, 14], [116, 110]], [[140, 14], [140, 110]], [[0, 24], [70, 24]], [[186, 24], [256, 24]], [[0, 82], [256, 82]]]); tulis(g, 'ROCK', 156, 36, 7, '#fff', '#b3261e'); bintang(g, 100, 38, 6.5, '#ffd15c'); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(103, 56, 5, 0, 7); g.fill(); tulis(g, 'KDR', 103, 56.4, 4, '#fff');
      dua((x) => { g.fillStyle = '#17161a'; g.fillRect(x - 25, 30, 50, 44); tulis(g, 'PENTOL', x, 40, 10, '#e8e2d4'); g.fillStyle = '#b98a62'; g.beginPath(); g.arc(x, 53, 7, 0, 7); g.fill(); bintang(g, x, 53, 4.5, '#17161a', 5); tulis(g, 'BERDURI', x, 67, 8.5, '#d9473a'); }); }),
    rompi_pendekar: () => sablon('#2f5a45', (g) => { lengan(g, '#1f2126'); g.fillStyle = '#1f2126'; g.beginPath(); g.moveTo(116, 0); g.lineTo(140, 0); g.lineTo(128, 34); g.fill(); g.strokeStyle = '#e9dcb8'; g.lineWidth = 3; g.beginPath(); g.moveTo(114, 4); g.lineTo(128, 36); g.lineTo(142, 4); g.moveTo(128, 36); g.lineTo(128, 72); g.stroke(); g.fillStyle = '#b3452e'; g.fillRect(0, 70, 256, 9); g.fillStyle = '#8c3322'; g.fillRect(0, 74, 256, 1); g.fillStyle = '#d95f43'; g.fillRect(140, 68, 9, 13); dua((x) => { g.strokeStyle = '#e9dcb8'; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x - 12 + i * 12, 50, 8, PI, 2 * PI); g.stroke(); } sabit(g, x, 30, 7, '#e9dcb8', '#2f5a45'); }); g.fillStyle = '#e9dcb8'; for (let i = 0; i < 3; i++) g.fillRect(0, 150 + i * 3, 256, 1.2); }),
    jaket_kulit: () => sablon('#26242a', (g) => { rata(g, () => { g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % 256, (i * 31) % 128, 22, 1); }); g.strokeStyle = '#c4c7cc'; g.lineWidth = 1.5; for (const q of [[[112, 14], [118, 96]], [[144, 14], [138, 96]], [[92, 40], [106, 34]], [[150, 34], [164, 40]], [[94, 66], [106, 60]], [[150, 60], [162, 66]]]) { g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); } g.fillStyle = '#100f12'; g.fillRect(0, 78, 256, 6); g.fillStyle = '#c4c7cc'; for (const x of [70, 82, 174, 186]) { g.beginPath(); g.arc(x, 24, 1.6, 0, 7); g.fill(); } g.fillRect(0, 153, 256, 0.9); jahit(g, 'rgba(255,255,255,.22)', [[[0, 22], [70, 22]], [[186, 22], [256, 22]]]); }),
    setelan_panji: () => sablon('#1f6b4c', (g) => { rata(g, (l) => { if (l) return; for (let y = 44; y < 72; y += 9) for (let x = 0; x < 256; x += 13) bintang(g, x + (y % 2) * 6, y, 2.4, '#d9ad4e', 4, 0.35); }); g.fillStyle = '#8f1f2c'; g.beginPath(); g.ellipse(128, 8, 34, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#e6bd5c'; for (const r of [1, 0.8, 0.6]) { g.lineWidth = 2; g.beginPath(); g.ellipse(128, 8, 34 * r, 26 * r, 0, 0, 7); g.stroke(); } for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.318; bintang(g, 128 + Math.cos(a) * 30, 8 + Math.sin(a) * 23, 2.6, '#ffe08a', 6); } g.fillStyle = '#e6bd5c'; g.fillRect(0, 72, 256, 11); g.fillStyle = '#8f1f2c'; for (let x = 4; x < 256; x += 12) { g.beginPath(); g.arc(x, 77.5, 3, 0, 7); g.fill(); } bintang(g, 128, 77, 6.5, '#fff0b0', 8, 0.6); g.fillStyle = '#e6bd5c'; g.fillRect(0, 137, 256, 1.6); g.fillRect(0, 154, 256, 4); g.fillStyle = '#8f1f2c'; g.fillRect(0, 155.4, 256, 1); }),
    seragam_jurus: () => sablon('#ece9e0', (g) => { g.lineWidth = 6; g.strokeStyle = '#2b3f73'; g.beginPath(); g.moveTo(143, 2); g.lineTo(113, 72); g.stroke(); g.beginPath(); g.moveTo(113, 2); g.lineTo(124, 32); g.stroke(); g.fillStyle = '#1b1a1f'; g.fillRect(0, 70, 256, 7); g.fillRect(124, 69, 9, 9); g.fillRect(122, 77, 4, 17); g.fillRect(131, 77, 4, 14); dua((x) => { g.strokeStyle = '#2b3f73'; g.lineWidth = 3; g.beginPath(); g.arc(x, 42, 14, 0.4, 5.9); g.stroke(); tulis(g, 'KDR', x, 42.6, 11, '#2b3f73'); }); g.fillStyle = '#2b3f73'; g.fillRect(0, 156, 256, 4); }),
    jubah_senja: () => sablon('#231d3a', (g) => { rata(g, () => { g.fillStyle = 'rgba(233,196,120,.8)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 61) % 256, 14 + (i * 29) % 46, 0.7, 0, 7); g.fill(); } }); g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.strokeStyle = ['#e07a4a', '#c9587a', '#6f7fd0'][k]; for (const [y, h] of [[70 + k * 6, 5], [150 + k * 3.4, 1.5]]) { g.beginPath(); for (let x = 0; x <= 256; x += 2) g.lineTo(x, y - h * Math.abs(Math.sin((x + k * 8) * PI / 32))); g.stroke(); } } g.strokeStyle = '#e9c478'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(128, 10); g.lineTo(128, 128); g.stroke(); dua((x) => sabit(g, x, 38, 15, '#f2d48a', '#231d3a')); }),
  });
  // seragam kerja: bukan barang jualan, dipakai otomatis selama bekerja sesudah 5 kali selesai. Pangkat menambah garis lengan, pangkat 4 bergaris emas
  const SERAGAM = { ojek: ['#1f8f86', '#ffd15c', 'OJEK', 'DOLAN', 'OJEK'], pentol: ['#c4361f', '#fff1d2', 'PENTOL', 'CAK MBUL', 'PENTOL'], barista: ['#3a2a22', '#e6c99a', 'BARISTA', 'KEDIRI', 'NGOPI?'] };
  const seragam = (kerja, pangkat) => { const k = `sg_${kerja}_${pangkat}`, [w, t, a, b, p] = SERAGAM[kerja]; if (!tex.has(k)) tex.set(k, sablon(w, (g) => {
    g.fillStyle = t; g.fillRect(0, 88, 256, 5); if (pangkat > 3) { g.fillStyle = '#ffd15c'; g.fillRect(0, 95, 256, 3); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(127.2, 0, 1.6, 128); // pita dan risleting
    tulis(g, a, 128, 42, 15, t); tulis(g, b, 128, 58, 11, '#fff6e4'); punggungNo(g, p, 17, t); g.fillStyle = pangkat > 3 ? '#ffd15c' : t; for (let i = 0; i < min(3, pangkat); i++) g.fillRect(0, 154.5 - i * 7, 256, 3.2);
  })); return tex.get(k); };
  // plain shirts: the cream one keeps its red edge, the others get an edge in their own colour
  const polos = (w = '#fff6e4') => { const k = 'polos' + w; if (!tex.has(k)) tex.set(k, sablon(w, (g) => { pinggir(g, w === '#fff6e4' ? '#e2583e' : w); if (w !== '#fff6e4') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 152, 256, 1.4); } })); return tex.get(k); };
  const kaos = (id, warna) => { if (!KAOS[id]) return polos(warna); if (!tex.has(id)) tex.set(id, KAOS[id]()); return tex.get(id); };

  /* ---------- barang 3D: satu mesh per barang ---------- */
  // tempat pasang: k = kepala, t = badan, p = pinggul, L/R = tangan, g = seluruh badan
  /* kuda lumping: anyaman bambu pipih yang dijepit di antara paha. Digambar menyamping (maju, naik), lapis demi lapis; tiap lapis sedikit lebih tebal supaya tampak di kedua sisi */
  const lengkung = (T, tutup) => new THREE.CatmullRomCurve3(T.map(([a, b]) => new THREE.Vector3(a, b, 0)), !!tutup, 'centripetal');
  const papan = (T, tebal, lebih = 0) => { // lebih = bingkai sekian meter di luar garis
    const K = T.map((q) => q.slice()), n = 90, C = lengkung(K, true).getPoints(n).slice(0, n), luas = C.reduce((a, q, i) => { const r = C[(i + 1) % n]; return a + q.x * r.y - r.x * q.y; }, 0), t = luas > 0 ? 1 : -1;
    const P = C.map((q, i) => { const a = C[(i + n - 1) % n], b = C[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return new THREE.Vector2(q.x + t * dy / l * lebih, q.y - t * dx / l * lebih); });
    return new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: tebal, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -tebal / 2).rotateY(-PI / 2);
  };
  const kuas = (T, lebar, tebal, n = 16) => { // sapuan kuas: tebal di tengah, runcing di ujung
    const C = lengkung(T), P = C.getPoints(n), A = [], B = [];
    P.forEach((q, i) => { const d = C.getTangent(i / n), w = lebar * Math.sin(PI * (0.06 + 0.88 * i / n)) ** 0.7; A.push(new THREE.Vector2(q.x - d.y * w, q.y + d.x * w)); B.unshift(new THREE.Vector2(q.x + d.y * w, q.y - d.x * w)); });
    return new THREE.ExtrudeGeometry(new THREE.Shape([...A, ...B]), { depth: tebal, bevelEnabled: false }).translate(0, 0, -tebal / 2).rotateY(-PI / 2);
  };
  const kuda = () => {
    const badan = '#f3ead6', bingkai = '#a81f1a', merah = '#d0291f', emas = '#e9ab2e', ijuk = '#1d1715', o = [];
    const T = [[-0.5, -0.2], [-0.32, -0.36], [0, -0.41], [0.27, -0.38], [0.45, -0.24], [0.53, -0.04], [0.55, 0.13], [0.6, 0.11], [0.69, 0.0], [0.76, -0.04], [0.815, 0.0], [0.8, 0.1], [0.73, 0.24], [0.655, 0.36], [0.56, 0.42], [0.44, 0.39], [0.33, 0.26], [0.24, 0.05], [0.13, -0.1], [-0.1, -0.14], [-0.3, -0.1], [-0.45, -0.02], [-0.55, 0.12], [-0.62, 0.2], [-0.655, 0.1], [-0.6, -0.07]];
    o.push([papan(T, 0.014, 0.016), bingkai], [papan(T, 0.02), badan]);
    // lidah api di dada, leher, perut dan pinggul
    for (const [q, w] of [[[[0.44, -0.2], [0.45, -0.02], [0.4, 0.12], [0.47, 0.27]], 0.032], [[[0.34, -0.3], [0.37, -0.12], [0.3, 0.02], [0.36, 0.17]], 0.03], [[[0.22, -0.33], [0.25, -0.22], [0.16, -0.16]], 0.022], [[[-0.4, -0.22], [-0.33, -0.12], [-0.42, -0.04], [-0.53, 0.06]], 0.028], [[[-0.26, -0.31], [-0.2, -0.21], [-0.29, -0.16]], 0.022]]) o.push([kuas(q, w, 0.025), merah], [kuas(q, w * 0.36, 0.029), emas]);
    // pelana: kain merah bertepi emas, rumbai di bawahnya
    o.push([papan([[-0.17, -0.135], [0.12, -0.12], [0.16, -0.2], [0.1, -0.31], [-0.03, -0.34], [-0.16, -0.31], [-0.21, -0.21]], 0.026, 0.012), emas], [papan([[-0.17, -0.135], [0.12, -0.12], [0.16, -0.2], [0.1, -0.31], [-0.03, -0.34], [-0.16, -0.31], [-0.21, -0.21]], 0.031), merah]);
    for (const [a, b, r] of [[-0.02, -0.225, 0.045], [-0.02, -0.225, 0.02]]) o.push([G.cyl(r, r, r > 0.03 ? 0.035 : 0.039, 16), r > 0.03 ? emas : bingkai, 0, b, a, 0, 0, PI / 2]);
    for (let i = 0; i < 9; i++) o.push([G.cyl(0.004, 0.012, 0.07, 5), i % 2 ? emas : merah, 0, -0.375 + Math.abs(i - 4) * 0.006, -0.17 + i * 0.036]);
    // kendali di moncong dan pipi, mata, lubang hidung, mulut
    for (const q of [[[0.625, 0.105], [0.7, 0.15], [0.765, 0.17]], [[0.565, 0.15], [0.63, 0.25], [0.69, 0.31]], [[0.625, 0.105], [0.6, 0.2], [0.55, 0.36]]]) o.push([kuas(q, 0.013, 0.028), emas]);
    o.push([kuas([[0.7, 0.012], [0.745, 0.02], [0.78, 0.05]], 0.007, 0.024), ijuk], [G.cyl(0.011, 0.011, 0.024, 8), ijuk, 0, 0.055, 0.782, 0, 0, PI / 2], [G.cyl(0.031, 0.031, 0.026, 14), '#ffffff', 0, 0.255, 0.645, 0, 0, PI / 2], [G.cyl(0.018, 0.018, 0.031, 12), '#141014', 0, 0.25, 0.652, 0, 0, PI / 2], [kuas([[0.6, 0.275], [0.645, 0.305], [0.69, 0.275]], 0.009, 0.028), ijuk]);
    for (const x of [-1, 1]) o.push([new THREE.ConeGeometry(0.028, 0.11, 6), bingkai, x * 0.016, 0.465, 0.59, 0.12, 0, -x * 0.18, 0.55, 1, 1]);
    // surai dan ekor ijuk: helai dari garis tengkuk, melengkung ke belakang lalu jatuh
    const helai = (z, y, dz, dy, L, x) => { const g = new THREE.CylinderGeometry(0.0015, 0.011, 1, 4, 3).translate(0, 0.5, 0), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const k = A.getY(i); A.setXYZ(i, A.getX(i) + x * k, y + dy * L * k - 0.55 * L * k * k, z + dz * L * k + A.getZ(i)); } g.computeVertexNormals(); o.push([g, ijuk]); };
    const tengkuk = lengkung([[0.6, 0.425], [0.55, 0.42], [0.44, 0.39], [0.33, 0.26], [0.24, 0.05], [0.15, -0.07]]);
    for (let i = 0; i < 54; i++) { const u = (i + 0.5) / 54, q = tengkuk.getPointAt(u), d = tengkuk.getTangentAt(u), a = Math.sin(i * 12.9898) * 0.5; helai(q.x, q.y - 0.01, d.y - 0.1 + a * 0.3, -d.x + 0.25, (0.15 + 0.05 * Math.sin(i * 7.1)) * (u > 0.85 ? 0.7 : 1), ((i % 5) - 2) * 0.022); }
    for (let i = 0; i < 18; i++) helai(-0.615, 0.17 - (i % 6) * 0.02, -0.75 - 0.25 * Math.sin(i * 5.3), 0.5 + 0.3 * Math.sin(i * 3.1), 0.27 + 0.06 * Math.sin(i * 7.7), ((i % 5) - 2) * 0.02);
    return o;
  };
  const sayap = (s) => { // lengan sayap melengkung naik lalu turun; bulu panjang di ujung, makin pendek ke punggung, tiga lapis bertumpuk
    const lengan = lengkung([[0.03, 0.05], [0.2, 0.3], [0.4, 0.44], [0.58, 0.38]]), o = [], warna = ['#b8681c', '#e39a2a', '#f7cf62'];
    const bulu = (u, L, w, a, z, c) => { const q = lengan.getPointAt(u), x = Math.sin(a), y = -Math.cos(a), g = kuas([[q.x, q.y], [q.x + x * L * 0.55 + y * L * 0.03, q.y + y * L * 0.55], [q.x + x * L, q.y + y * L * 0.97]], w, 0.008, 9).rotateY(PI / 2); if (s < 0) { g.scale(-1, 1, 1); const I = g.index, A = I || g.attributes.position; if (I) I.array.reverse(); else for (const n of ['position', 'normal']) { const B = g.attributes[n].array; for (let k = 0; k < A.count * 3; k += 9) for (let m = 0; m < 3; m++) { const t = B[k + m]; B[k + m] = B[k + 6 + m]; B[k + 6 + m] = t; } } } o.push([g, c, 0, 0, z]); };
    [[13, 0.3, 0.42, 0.038, 0], [10, 0.2, 0.2, 0.036, 1], [8, 0.13, 0.1, 0.034, 2]].forEach(([n, L0, L1, w, l]) => { for (let i = 0; i < n; i++) { const u = 0.06 + 0.94 * i / (n - 1); bulu(u, L0 + L1 * u, w, 0.08 + 1.05 * u ** 1.8, -0.012 * l + (i % 2) * 0.004, i % 2 ? warna[l] : new THREE.Color(warna[l]).lerp(new THREE.Color('#7a3f10'), 0.18).getStyle()); } });
    const P = lengan.getPoints(6).map((q) => [q.x * s, q.y, -0.022]); o.push([selang(P, 0.026, 12, 7), '#f9dc86'], [G.ball(0.026, 8), '#f9dc86', ...P[6]]);
    return o; };
  const hati = (r, w) => [[G.ball(r, 12), w, -r * 0.55, r * 0.35, 0], [G.ball(r, 12), w, r * 0.55, r * 0.35, 0], [G.cyl(r * 1.28, 0.002, r * 1.7, 14), w, 0, -r * 0.72, 0, 0, 0, 0, 1, 1, 0.72]];
  const payung = () => { // delapan juring kain melengkung, ditarik jari-jari; tepinya cekung di antara dua jari-jari
    const w = ['#e2583e', '#f6c453', '#2f9d8f', '#fff1d2', '#5a7fd0', '#f08a4b', '#8a5bc4', '#7bb661'], o = [], kayu = '#6b4a30', besi = '#b9bec5';
    const kain = (a, v, s) => { const r = 0.6 * Math.sin(v * 1.32) / Math.sin(1.32) * (1 - 0.075 * v * v * s); return [Math.sin(a) * r, 0.86 + 0.32 * Math.cos(v * 1.32) + 0.035 * v * v * s, Math.cos(a) * r]; };
    for (let i = 0; i < 8; i++) {
      const f = (t) => (u, v) => { const q = kain((i + u) * PI / 4, v, Math.sin(PI * u)); q[1] += t; return q; };
      o.push(kisi(6, 8, f(0), w[i]), kisi(6, 8, f(-0.004), w[i], true));
      const a = i * PI / 4, R = [0.15, 0.4, 0.7, 1].map((v) => { const q = kain(a, v, 0); return [q[0], q[1] - 0.012, q[2]]; }), t = kain(a, 0.5, 0);
      o.push([selang(R, 0.004, 6, 4), besi], [selang([[Math.sin(a) * 0.015, 0.86, Math.cos(a) * 0.015], [t[0], t[1] - 0.014, t[2]]], 0.0035, 1, 4), besi]);
    }
    o.push([G.cyl(0.008, 0.008, 1.12, 8), besi, 0, 0.64, 0], [G.cyl(0.018, 0.018, 0.05, 10), kayu, 0, 0.86, 0], [G.cyl(0.004, 0.009, 0.05, 8), besi, 0, 1.2, 0], [selang([[0, 0.24, 0], [0, 0.05, 0], [0, -0.01, 0.012], [0, -0.035, 0.045], [0, -0.01, 0.08], [0, 0.02, 0.085]], 0.014, 16, 8), kayu]);
    return o; };
  /* ---------- topi, topeng, kacamata: dibuat dalam meter di kepala acuan ----------
     Titik 0 topi = tengah kepala sedikit di atas mata (KC di orang.js); setengah lebar tengkorak 0.078, depan 0.108, belakang -0.112, puncak 0.096, dagu -0.14, telinga -0.01 sampai -0.07.
     Titik 0 kacamata = tengah kedua mata. Penyesuaian ke kepala tiap orang (dan tebal hijab) ada di wadah kop dan mata di orang.js. */
  const { sin, cos, abs, min, max, asin, exp } = Math, putih = '#ffffff', lunak = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // kulit dari kisi titik: f(u, v) -> [x, y, z]; w = satu warna, atau w(i, j) = warna tiap petak; balik = menghadap ke sisi lain
  function kisi(nu, nv, f, w, balik) {
    const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), e = 1e-3, petak = typeof w === 'function';
    const titik = (i, j) => { const u = i / nu, v = j / nv, p = f(u, v), g = (du, dv) => { const a = f(min(1, u + du), min(1, v + dv)), b = f(max(0, u - du), max(0, v - dv)); return a.map((x, k) => x - b[k]); };
      let vv = g(0, e), uu = g(e, 0); if (Math.hypot(...uu) < 1e-7) { const q = v < 0.5 ? 0.01 : -0.01, a = f(min(1, u + e), v + q), b = f(max(0, u - e), v + q); uu = a.map((x, k) => x - b[k]); }
      const n = [uu[1] * vv[2] - uu[2] * vv[1], uu[2] * vv[0] - uu[0] * vv[2], uu[0] * vv[1] - uu[1] * vv[0]], l = (Math.hypot(...n) || 1) * (balik ? -1 : 1); return [p, n.map((x) => x / l)]; };
    const taruhTitik = ([p, n], h) => { c.set(h); pos.push(...p); nor.push(...n); col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
    const segi = (a, b, d, g) => (balik ? idx.push(a, d, b, b, d, g) : idx.push(a, b, d, b, g, d)); // a b di baris ini, d g di baris berikut
    const T = []; for (let j = 0; j <= nv; j++) { T.push([]); for (let i = 0; i <= nu; i++) T[j].push(titik(i, j)); }
    if (petak) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const h = w(i, j); segi(taruhTitik(T[j][i], h), taruhTitik(T[j][i + 1], h), taruhTitik(T[j + 1][i], h), taruhTitik(T[j + 1][i + 1], h)); } }
    else { for (const r of T) for (const t of r) taruhTitik(t, w); const m = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) segi(j * m + i, j * m + i + 1, (j + 1) * m + i, (j + 1) * m + i + 1); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); o.setIndex(idx); return [o, putih];
  }
  const pipa = (titik, r, n, warna, sisi = 5, tutup = false) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)), tutup), n, r, sisi, tutup), warna];
  const lingkar = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2 - PI)); // titik keliling kepala; sudut 0 = depan, naik ke arah kiri orang (+x)
  const cermin = (f) => [-1, 1].flatMap(f), sudut = (u) => u * PI * 2 - PI;

  // caping: anyaman bambu, duduk di gelang dalam, tali di bawah dagu
  const caping = () => {
    const R = 0.212, bibir = (r) => 0.022 + 0.118 * Math.pow(1 - r / R, 1.12) + 0.004 * exp(-r * 60), kerucut = (u, v) => [sin(sudut(u)) * R * v, bibir(R * v), cos(sudut(u)) * R * v], W = ['#e3c07c', '#d3a95f', '#dab66e', '#c99c52'];
    return [kisi(54, 9, (u, v) => kerucut(u, v), (i, j) => (j === 8 ? '#b98a45' : W[(i + j) % 2 + ((i >> 1) + j) % 2 * 2]), true), kisi(30, 3, (u, v) => { const p = kerucut(u, v); p[1] -= 0.004; return p; }, (i) => (i % 2 ? '#a57c40' : '#94703a')),
      pipa(lingkar(28, (a) => [sin(a) * R, 0.021, cos(a) * R]), 0.0042, 42, '#a8793a', 5, true), pipa(lingkar(20, (a) => [sin(a) * 0.112, bibir(0.112) + 0.002, cos(a) * 0.112]), 0.002, 36, '#a8793a', 4, true),
      kisi(24, 1, (u, v) => [sin(sudut(u)) * 0.09, 0.028 + v * 0.034, cos(sudut(u)) * 0.118], '#8a6432'),
      pipa([[-0.071, 0.075, 0.03], [-0.0725, 0.0, 0.034], [-0.076, -0.06, 0.044], [-0.058, -0.115, 0.05], [-0.024, -0.146, 0.052], [0.024, -0.146, 0.052], [0.058, -0.115, 0.05], [0.076, -0.06, 0.044], [0.0725, 0.0, 0.034], [0.071, 0.075, 0.03]], 0.0021, 30, '#6b4a2c', 4)];
  };
  // bando: pita pipih dari belakang telinga lewat ubun-ubun, dua tahu goreng berdiri di atasnya
  const bando = () => {
    const jalur = (t) => { const x = sin(t) * 0.0805 * (1 + 0.045 * abs(sin(2 * t))), y = t > PI / 2 || t < -PI / 2 ? -(abs(t) - PI / 2) * 0.1 : cos(t) * 0.1005; return [x * (y < 0 ? 1 + y * 0.9 : 1), y, 0.013 + (y - 0.103) * 0.29]; }, T = PI / 2 + 0.45, tb = 0.0048;
    const pita = (k, lx) => (u, v) => { const t = (u * 2 - 1) * T, p = jalur(t), n = abs(t) > PI / 2 ? [Math.sign(t), 0] : [sin(t), cos(t)]; return [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + (v - 0.5) * lx]; };
    const s = 0.05, tahu = cermin((d) => { const p = jalur(d * 0.62), a = -d * 0.42, n = [-sin(a), cos(a)], at = (h, x, z) => [p[0] + n[0] * h + cos(a) * x, p[1] + n[1] * h + sin(a) * x, p[2] + z], B = (g, c, h, x, z, rx = 0) => [g, c, ...at(h, x, z), rx, 0, a];
      return [B(G.box(s, s, s * 0.9, 0.009), '#f2b84a', 0.034, 0, 0), B(G.flat(s * 0.8, s * 0.8, 0.002), '#fbd98a', 0.034, 0, s * 0.45 + 0.0005), B(G.flat(s * 0.8, s * 0.8, 0.002), '#fbd98a', 0.034, 0, -s * 0.45 - 0.0005), B(G.cyl(0.009, 0.011, 0.01, 8), '#c23a28', 0.006, 0, 0),
        ...cermin((e) => [B(G.ball(0.0042, 8), '#2c1810', 0.039, e * 0.0105, s * 0.45 + 0.001), B(G.ball(0.0035, 6), '#f08a6a', 0.032, e * 0.0165, s * 0.45)]), [new THREE.TorusGeometry(0.0055, 0.0012, 4, 8, PI), '#2c1810', ...at(0.034, 0, s * 0.45 + 0.0015), 0, 0, a + PI]]; });
    return [kisi(36, 1, pita(tb, 0.015), '#d8432f'), kisi(36, 1, pita(0, 0.015), '#a32e20', true), kisi(36, 1, (u, v) => pita(v * tb, 0.015)(u, 1), '#c23a28', true), kisi(36, 1, (u, v) => pita(v * tb, 0.015)(u, 0), '#c23a28'), ...tahu];
  };
  // blangkon: lipatan wiron melilit dahi dan bertemu di tengah depan, tudung batik parang, mondolan di belakang
  const blangkon = () => {
    const motif = (i, j) => [j % 2 ? '#b98a4a' : '#9c6e36', '#3d2010', j % 2 ? '#7d5027' : '#4c2914', '#3d2010'][i % 4]; // parang: garis miring dengan belah ketupat di antaranya
    const tepi = (a) => 0.0 + 0.029 * cos(a), L = 5, H = 0.107, lebar = (a) => 0.0035 + 0.0075 * lunak(0, 0.9, abs(a)) - 0.001 * cos(a);
    const badan = (a, y, k) => { const s = y > 0 ? Math.pow(max(0, 1 - (y / H) ** 2.3), 0.5) : 1 - y * y * 14; return [sin(a) * (0.0855 * s + k), y, -0.002 + cos(a) * (0.1155 * s + k)]; };
    const lipat = (u, v) => { const a = sudut(u), j = v * L * 2, n = min(L - 1, Math.floor(j / 2 + 1e-6)), q = j / 2 - n, h = n + min(1, q * 2) * 0.96 + max(0, q * 2 - 1) * 0.04; return badan(a, tepi(a) + h * lebar(a), 0.0055 - 0.0045 * min(1, q * 2) + 0.0045 * max(0, q * 2 - 1)); };
    const tudung = (u, v) => { const a = sudut(u) + v * 1.1, y0 = tepi(a) + L * lebar(a), f = asin(min(1, y0 / H)); return badan(a, H * sin(f + (PI / 2 - f) * v), 0.0015 * (1 - v)); };
    return [kisi(64, L * 2, lipat, (i, j) => (j % 2 ? '#d9b271' : (i + (j >> 1)) % 4 === 0 ? '#9a6a34' : (j >> 1) % 2 ? '#5a3419' : '#472713'), false), kisi(56, 8, tudung, (i, j) => motif(i, j)),
      pipa(lingkar(28, (a) => badan(a, tepi(a), 0.002)), 0.0036, 44, '#2e180c', 5, true), kisi(20, 7, (u, v) => { const a = sudut(u) + v * 0.9, q = v * PI; return [sin(q) * sin(a) * 0.032, -0.012 + sin(q) * cos(a) * 0.028, -0.124 - cos(q) * 0.027]; }, motif, true),
      ...cermin((s) => [[G.ball(0.017, 8), '#472713', s * 0.034, -0.024, -0.118, 0, s * 0.5, s * -0.5, 1.35, 0.55, 0.45]])];
  };
  // helm ojek terbuka: batok menutup belakang kepala dan telinga, pet pendek di dahi, tali dagu
  const helm = (cat = '#2c8a4f', petAtas = '#1f6b3c', petBawah = '#174d2c') => {
    const H = 0.128, tepi = (a) => { const d = abs(a), k = lunak(1.02, 1.36, d); return 0.05 - 0.004 * d * d + (-0.09 - 0.05 + 0.004 * d * d) * k + 0.012 * lunak(2.0, 3.0, d); }, ujung = (a) => { const y = tepi(a); return y >= 0 ? Math.acos(y / H) : PI / 2 - y / 0.1; };
    const rapat = (u) => { const t = (u * 2 - 1), d = abs(t); return Math.sign(t) * (d < 0.36 ? d / 0.36 * 1.0 : d < 0.62 ? 1.0 + (d - 0.36) / 0.26 * 0.4 : 1.4 + (d - 0.62) / 0.38 * (PI - 1.4)); }; // petak dirapatkan di tepi bukaan muka
    const batok = (a, q, k = 1) => { const y = q <= PI / 2 ? H * cos(q) : -(q - PI / 2) * 0.1, s = q <= PI / 2 ? Math.pow(sin(q), 0.94) : 1 - 0.1 * (q - PI / 2) ** 2; return [sin(a) * 0.113 * s * k, y * k, -0.004 + cos(a) * 0.137 * s * k]; }, kulit = (k) => (u, v) => { const a = rapat(u); return batok(a, ujung(a) * v, k); };
    const pet = (h, naik) => (u, v) => { const a = (u * 2 - 1) * 1.0, p = batok(a, Math.acos((0.062 - 0.006 * a * a) / H)), m = 1 - (abs(u * 2 - 1)) ** 2.6; return [p[0] * (1 + 0.1 * v * m), p[1] + h - v * m * 0.016 + (naik ? 0.003 * (1 - v) : 0), p[2] + v * m * 0.062 - 0.003]; };
    return [kisi(52, 9, kulit(1), cat, true), kisi(36, 5, kulit(0.93), '#26282c'), pipa(lingkar(64, (t) => { const a = rapat(t / (2 * PI) + 0.5); return batok(a, ujung(a), 0.975); }), 0.0052, 64, '#1d1f22', 5, true),
      kisi(18, 3, pet(0.004, 1), petAtas), kisi(18, 3, pet(0, 0), petBawah, true), kisi(18, 1, (u, v) => { const q = pet(0, 0)(u, 1), w = pet(0.004, 1)(u, 1); return q.map((x, i) => x + (w[i] - x) * v); }, petBawah, true),
      ...cermin((s) => [[G.cyl(0.0125, 0.0125, 0.007, 14), '#1d1f22', s * 0.106, 0.036, 0.048, 0, s * 0.35, PI / 2], [G.cyl(0.006, 0.006, 0.01, 8), '#b9bcc0', s * 0.107, 0.036, 0.049, 0, s * 0.35, PI / 2]]),
      ...[-0.005, 0.005].map((g) => pipa([[-0.1, -0.05, 0.02 + g], [-0.08, -0.09, 0.034 + g], [-0.056, -0.122, 0.044 + g], [-0.022, -0.142, 0.05 + g], [0.022, -0.142, 0.05 + g], [0.056, -0.122, 0.044 + g], [0.08, -0.09, 0.034 + g], [0.1, -0.05, 0.02 + g]], 0.0042, 20, '#1d1f22', 4)), [G.flat(0.01, 0.022, 0.02), '#c9372b', 0.0695, -0.106, 0.04, 0, 0, -0.65]];
  };
  const taliDagu = (x, y) => [-0.005, 0.005].map((g) => pipa([[-x, y, 0.02 + g], [-0.082, -0.09, 0.034 + g], [-0.056, -0.122, 0.044 + g], [-0.022, -0.142, 0.05 + g], [0.022, -0.142, 0.05 + g], [0.056, -0.122, 0.044 + g], [0.082, -0.09, 0.034 + g], [x, y, 0.02 + g]], 0.0042, 20, '#1d1f22', 4));
  // helm batok: setengah kepala saja, dengan garis tengah dan pet kecil
  const helmBatok = () => {
    const H = 0.122, tepi = (a) => 0.026 - 0.024 * lunak(0.9, 2.2, abs(a)), titik = (a, y, k = 1) => { const s = Math.pow(Math.sqrt(max(0, 1 - (y / H) ** 2)), 0.92); return [sin(a) * 0.108 * s * k, y * k, -0.004 + cos(a) * 0.132 * s * k]; };
    const kulit = (k) => (u, v) => { const a = sudut(u), q = v * Math.acos(tepi(a) / H); return titik(a, H * cos(q), k); };
    const pet = (h) => (u, v) => { const a = (u * 2 - 1) * 0.95, p = titik(a, 0.034), m = 1 - abs(u * 2 - 1) ** 2.4; return [p[0] * (1 + 0.08 * v * m), p[1] + h - v * m * 0.014, p[2] + v * m * 0.042 - 0.003]; };
    return [kisi(48, 9, kulit(1), (i) => (i > 21 && i < 26 || i < 2 || i > 45 ? '#f6c453' : '#24406b'), true), kisi(36, 5, kulit(0.94), '#26282c'), pipa(lingkar(44, (a) => titik(a, tepi(a), 0.985)), 0.0046, 56, '#1d1f22', 5, true),
      kisi(16, 2, pet(0.004), '#1d1f22'), kisi(16, 2, pet(0), '#111315', true), ...taliDagu(0.1, 0.004), ...cermin((s) => [[G.cyl(0.007, 0.007, 0.006, 10), '#b9bcc0', s * 0.107, 0.014, 0.018, 0, s * 0.15, PI / 2]])];
  };
  // helm bogo: bentuk helm terbuka, warna krem, kaca cembung dinaikkan di atas dahi
  const helmBogo = () => {
    const kaca = (k) => (u, v) => { const a = (u * 2 - 1) * 1.12, t = 0.62 + v * 0.62, s = sin(t) ** 0.9; return [sin(a) * 0.124 * s * k, 0.142 * cos(t) * k, -0.004 + cos(a) * 0.152 * s * k]; };
    return [...helm('#efe0bf', '#8a5230', '#5f3720'), kisi(24, 6, kaca(1), (i, j) => (j < 1 ? '#6d8792' : i === 7 || i === 8 ? '#d3e4e8' : '#8fabb5')), kisi(24, 6, kaca(0.985), '#5c747e', true), pipa(lingkar(25, (a) => kaca(0.993)(a / (2 * PI) + 0.5, 1)).slice(0, 25), 0.003, 26, '#8a5230', 5), pipa(lingkar(25, (a) => kaca(0.993)(a / (2 * PI) + 0.5, 0)).slice(0, 25), 0.0025, 26, '#8a5230', 5),
      ...cermin((s) => [[G.cyl(0.014, 0.014, 0.012, 14), '#8a5230', s * 0.112, 0.052, 0.048, 0, s * 0.35, PI / 2]])];
  };
  // helm full face: menutup dagu, kaca gelap di depan mata
  const helmFull = () => {
    const badan = (a, q, k = 1) => { const f = max(0, cos(a)), y = q < PI / 2 ? 0.13 * cos(q) : -(q - PI / 2) * 0.158, s = q < PI / 2 ? Math.pow(sin(q), 0.94) : 1 - 0.13 * (q - PI / 2) ** 2, dagu = q > PI / 2 ? 0.016 * f * f * sin(min(PI / 2, (q - PI / 2) * 1.7)) : 0; return [sin(a) * 0.117 * s * k, y * k, -0.002 + (cos(a) * (0.14 * s + dagu)) * k]; };
    const kulit = (k) => (u, v) => badan(sudut(u), v * 2.46, k), jendela = (k) => (u, v) => { const t = u * 2 - 1, a = t * 1.28, h = 1 - abs(t) ** 5 * 0.5, y0 = 1.62 - 0.3 * h, y1 = 1.62 + 0.36 * h; return badan(a, y0 + (y1 - y0) * v, k); };
    return [kisi(56, 16, kulit(1), (i, j) => { const m = abs(i - 27.5); return j > 13 ? '#1b1d21' : m < 2 || (m > 3 && m < 4) ? '#f4f1ea' : '#c4261c'; }, true), kisi(40, 10, kulit(0.955), '#1d1f22'), pipa(lingkar(44, (a) => badan(a, 2.46, 0.98)), 0.0055, 56, '#15171a', 5, true),
      kisi(30, 5, jendela(1.022), (i, j) => (j === 1 && i > 5 && i < 12 ? '#8fa6c0' : j < 1 ? '#39455a' : '#1a2130'), true), pipa([...Array(17)].map((_, i) => jendela(1.018)(i / 16, 0)), 0.0034, 32, '#101215', 5), pipa([...Array(17)].map((_, i) => jendela(1.018)(i / 16, 1)), 0.0034, 32, '#101215', 5),
      ...cermin((s) => [[G.cyl(0.017, 0.017, 0.012, 16), '#15171a', s * 0.1155, -0.004, 0.034, 0, s * 0.3, PI / 2], [G.box(0.016, 0.006, 0.005, 0.002), '#15171a', s * 0.02, -0.108, 0.1475, 0.1, s * 0.12]]), [G.box(0.05, 0.009, 0.006, 0.003), '#15171a', 0, 0.096, 0.094, -0.75]];
  };
  // deret daun emas berujung lancip (jamang), dipakai mahkota dan topeng
  const jamang = (n, sisi, rx, rz, y0, pita, daun, W, z0 = 0, luas = PI) => {
    const m = n * sisi, bentuk = (d) => (u, v) => { const a = (u * 2 - 1) * luas, t = abs(((u * n) % 1) * 2 - 1), h = v < 0.5 ? v * 2 * pita : pita + (v * 2 - 1) * daun(a) * Math.pow(max(0, 1 - t), 0.62), k = 1 + 0.9 * max(0, h - pita) + d; return [sin(a) * rx * k, y0(a) + h, z0 + cos(a) * rz * k]; };
    return [kisi(m, 4, bentuk(0), (i, j) => W[j]), kisi(m, 2, bentuk(-0.02), W[4], true)];
  };
  const mahkota = () => {
    const y0 = (a) => 0.008 + 0.02 * cos(a), E = ['#c98d20', '#e0a32c', '#e9b23a', '#ffd768', '#a8741a'], rx = 0.09, rz = 0.1195, N = 13, susun = [[1.0, 0.03], [0.985, 0.052], [0.9, 0.078], [0.72, 0.101], [0.5, 0.119], [0.42, 0.124], [0.42, 0.131], [0.3, 0.138], [0.26, 0.142], [0.26, 0.149], [0.15, 0.157], [0.02, 0.182]];
    return [...jamang(N, 6, rx, rz, y0, 0.026, (a) => 0.034 + 0.034 * exp(-((a / 0.4) ** 2)) + 0.012 * exp(-(((abs(a) - PI) / 0.4) ** 2)), E, -0.002),
      kisi(40, susun.length - 1, (u, v) => { const i = min(susun.length - 2, Math.floor(v * (susun.length - 1) + 1e-6)), q = v * (susun.length - 1) - i, r = susun[i][0] + (susun[i + 1][0] - susun[i][0]) * q; return [sin(sudut(u)) * 0.0885 * r, susun[i][1] + (susun[i + 1][1] - susun[i][1]) * q + (i ? 0 : (1 - q) * (y0(sudut(u)) - 0.02)), -0.002 + cos(sudut(u)) * (0.1175 - 0.029 * v) * r]; }, (i, j) => (j > 3 ? (j === 6 ? '#7c1f2b' : j % 2 ? '#e0a32c' : '#f3c04a') : i % 5 === 0 ? '#d79a24' : '#741b28')),
      ...[0.001, 0.026].map((h) => pipa(lingkar(28, (a) => [sin(a) * rx * 1.012, y0(a) + h, -0.002 + cos(a) * rz * 1.012]), 0.0026, 34, '#ffd768', 4, true)), [G.ball(0.007, 8), '#ffd768', 0, 0.183, -0.002],
      [G.ball(0.0085, 10), '#c8202f', 0, y0(0) + 0.044, rz + 0.0045, 0, 0, 0, 0.85, 1.35, 0.5], ...[1, 2, 3, 4, 5, 6].flatMap((i) => cermin((s) => { const a = s * i * PI * 2 / N; return [[G.ball(0.0055, 6), i % 2 ? '#1f8f78' : '#c8202f', sin(a) * (rx + 0.0025), y0(a) + 0.0135, -0.002 + cos(a) * (rz + 0.0025)]]; }))];
  };
  // topeng barongan: menutup seluruh kepala; moncong dan rahang bergigi di depan, jamang emas di atas, rambut gimbal di belakang
  const barongan = () => {
    const M = '#c4261c', T = '#8f1711', E = '#f0b83a', Y = ['#c98a1e', '#e6aa32', '#e0a32c', '#ffd768', '#8a5a14'], P = '#f7efdc';
    const batok = (k) => (u, v) => { const a = sudut(u), q = v * 2.35, s = q < PI / 2 ? sin(q) : 1 - 0.16 * (q - PI / 2) ** 2; return [sin(a) * 0.121 * s * k, (q < PI / 2 ? 0.138 * cos(q) : -(q - PI / 2) * 0.19) * k, cos(a) * (cos(a) > 0 ? 0.136 : 0.128) * s * k]; };
    const kotak = (w, h, d, x, y, z, warna, pipih = 0.55, bawah = 1) => [kisi(12, 5, (u, v) => { const a = sudut(u), b = v * PI, p = (c, e) => Math.sign(c) * Math.pow(abs(c), e), s = p(sin(b), 0.5); return [p(sin(a), pipih) * s * w * (bawah + (1 - bawah) * (0.5 + 0.5 * cos(b))) + x, p(cos(b), 0.55) * h + y, p(cos(a), pipih) * s * d + z]; }, warna, true)[0], putih];
    const helai = (balik) => kisi(balik ? 12 : 40, balik ? 3 : 6, (u, v) => { // dari ubun-ubun mengikuti batok, lalu jatuh ke bahu
      const a = PI + (u * 2 - 1) * 1.95, q = min(1, v / 0.43), t = max(0, (v - 0.43) / 0.57), w = balik ? -0.012 : sin(u * 40 * PI / 2) * 0.0055 * v, s = sin(0.12 + q * (PI / 2 - 0.12)) * (1 + 0.06 * t - 0.05 * abs(u * 2 - 1) ** 8); return [sin(a) * (0.132 * s + w), 0.15 * cos(0.12 + q * (PI / 2 - 0.12)) - 0.24 * t + t * (sin(u * 71) * 0.012 + abs(u * 2 - 1) * 0.05), cos(a) * (0.139 * s + w)]; }, balik ? '#100b09' : (i, j) => (j === 5 && i % 3 === 0 ? '#7a2a14' : i % 2 ? '#2e1c13' : '#170e0a'), !balik);
    return [kisi(24, 7, batok(1), M, true), kisi(14, 3, batok(0.94), '#2a0b08'), helai(false), helai(true),
      ...jamang(9, 4, 0.119, 0.137, (a) => 0.066 + 0.012 * cos(a), 0.02, (a) => 0.034 + 0.036 * exp(-((a / 0.34) ** 2)), Y, 0.002, 1.75), [G.ball(0.013, 10), '#1f8f78', 0, 0.112, 0.146, 0, 0, 0, 0.9, 1.3, 0.5],
      kotak(0.076, 0.034, 0.058, 0, -0.04, 0.152, M, 0.6, 1.08), kotak(0.082, 0.0085, 0.062, 0, -0.07, 0.152, E, 0.6), kotak(0.07, 0.03, 0.052, 0, -0.09, 0.142, '#3a0d0a', 0.6), kotak(0.036, 0.007, 0.042, 0, -0.104, 0.162, '#e4574a', 0.8), kotak(0.077, 0.017, 0.06, 0, -0.125, 0.144, T, 0.6), kotak(0.08, 0.007, 0.0625, 0, -0.112, 0.145, E, 0.6),
      [G.ball(0.027, 10), T, 0, -0.018, 0.2, 0, 0, 0, 1.25, 0.8, 0.8], ...cermin((s) => [[G.ball(0.009, 6), '#1a0605', s * 0.014, -0.016, 0.219, 0, 0, 0, 1, 0.8, 0.6],
        [G.ball(0.037, 9), E, s * 0.054, 0.036, 0.116, 0, s * 0.3, 0, 1.08, 1.02, 0.7], [G.ball(0.033, 11), P, s * 0.055, 0.036, 0.126, 0, 0, 0, 1, 1, 0.8], [G.cyl(0.013, 0.0165, 0.006, 12), '#c8202f', s * 0.0565, 0.034, 0.1505, PI / 2, 0, s * -0.12], [G.cyl(0.0095, 0.0105, 0.004, 10), '#0c0908', s * 0.057, 0.034, 0.155, PI / 2, 0, s * -0.12],
        [pipa([[s * 0.012, 0.058, 0.15], [s * 0.045, 0.081, 0.148], [s * 0.085, 0.082, 0.118], [s * 0.112, 0.1, 0.085]], 0.0085, 8, '#15100e', 5)[0], '#15100e'], pipa([[s * 0.085, -0.02, 0.118], [s * 0.108, 0.0, 0.085], [s * 0.124, -0.025, 0.05], [s * 0.112, -0.05, 0.066], [s * 0.1, -0.03, 0.086]], 0.0055, 11, E, 4),
        [G.ball(0.034, 7), M, s * 0.136, 0.028, 0.012, 0, s * -0.5, s * -0.5, 0.35, 1.35, 0.8], [G.ball(0.024, 7), E, s * 0.141, 0.028, 0.019, 0, s * -0.5, s * -0.5, 0.35, 1.3, 0.75],
        [G.cyl(0.009, 0.0005, 0.044, 7), P, s * 0.056, -0.096, 0.196, 0, 0, s * 0.08], [G.cyl(0.0005, 0.009, 0.04, 7), P, s * 0.07, -0.098, 0.176, 0, 0, s * -0.1]]),
      ...[-2, -1, 0, 1, 2].flatMap((i) => [[G.flat(0.015, 0.016, 0.009), P, i * 0.0175, -0.083, 0.2075 - abs(i) * 0.002], [G.flat(0.014, 0.012, 0.009), P, i * 0.0165, -0.103, 0.2 - abs(i) * 0.002]])];
  };
  // kacamata: garis tepi lensa f(sudut) -> [x, y]; bidangnya sedikit melengkung mengikuti muka
  const lensa = (s, f, r, warna, bingkai, kilap, n = 24) => { const P = (x, y, k = 0) => [s * (0.0345 + x), y - 0.001, 0.03 - 0.005 * ((x + 0.0345) / 0.034) ** 2.2 + k], tepi = lingkar(n, (a) => P(...f(a)));
    return [pipa(tepi, r, n + 4, bingkai, 5, true), kisi(n, 3, (u, v) => { const q = f(sudut(u)); return P(q[0] * v, q[1] * v, 0.0022 * (1 - v * v)); }, warna, s < 0), kisi(n, 1, (u, v) => { const q = f(sudut(u)); return P(q[0] * v, q[1] * v, -0.0015); }, warna, s > 0), ...(kilap ? [kisi(1, 1, (u, v) => P(-0.012 + u * 0.005 + v * 0.007, -0.003 + v * 0.011, 0.0038), kilap, s < 0)] : [])]; };
  const gagang = (s, x, y, warna, r = 0.0024) => { const [g] = pipa([[s * x, y, 0.0225], [s * (x + 0.007), y, 0.009], [s * 0.0775, y, -0.03], [s * 0.0835, y + 0.001, -0.068], [s * 0.0835, y - 0.002, -0.092], [s * 0.081, y - 0.022, -0.106]], r, 16, warna, 5); return [g, warna]; };
  const jembatan = (y, warna, r = 0.0024) => pipa([[-0.0125, y, 0.0275], [-0.006, y + 0.0035, 0.031], [0.006, y + 0.0035, 0.031], [0.0125, y, 0.0275]], r, 8, warna, 5);
  const bulat = (w, h, e) => (a) => { const p = (c) => Math.sign(c) * Math.pow(abs(c), e); return [p(sin(a)) * w, p(cos(a)) * h * (1 - 0.06 * sin(a))]; };
  const kcHitam = () => [...cermin((s) => [...lensa(s, bulat(0.025, 0.021, 0.72), 0.0026, '#1b1d24', '#0f1013', '#59606e'), gagang(s, 0.0595, 0.009, '#0f1013', 0.0027)]), jembatan(0.004, '#0f1013', 0.0027)];
  const kcHati = () => [...cermin((s) => [...lensa(s, (a) => { const t = sin(a); return [t ** 3 * 0.026, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * 0.00152 + 0.002]; }, 0.0024, '#ee4a78', '#ffd3de', '#ffb3c8', 30), gagang(s, 0.0575, 0.01, '#ffd3de')]), jembatan(0.006, '#ffd3de')];
  const kcRenang = () => {
    const tali = lingkar(26, (a) => { const z = -0.081 + cos(a) * 0.118 - 0.002; return [sin(a) * 0.0865, 0.034 + (z + 0.081) * 0.05 - 0.038 * lunak(-0.046, 0.009, z), z]; }).filter((p) => p[2] < -0.012);
    return [...cermin((s) => { const f = bulat(0.0245, 0.0205, 0.85), P = (x, y, z) => [s * (0.0335 + x), y, z - 0.0045 * ((x + 0.0335) / 0.034) ** 2.2]; return [kisi(24, 3, (u, v) => { const q = f(sudut(u)), k = 1.1 - 0.12 * v; return P(q[0] * k, q[1] * k, 0.004 + 0.029 * v); }, '#f0803c', s > 0), pipa(lingkar(24, (a) => { const q = f(a); return P(q[0] * 0.98, q[1] * 0.98, 0.033); }), 0.0026, 28, '#d8632a', 5, true), kisi(24, 2, (u, v) => { const q = f(sudut(u)); return P(q[0] * 0.96 * v, q[1] * 0.96 * v, 0.0332 + 0.002 * (1 - v)); }, (i, j) => (j === 1 && i > 13 && i < 18 ? '#d6f6fb' : '#5fc4dc'), s < 0), [G.flat(0.007, 0.012, 0.006), '#d8632a', s * 0.0625, 0, 0.012, 0, s * 0.7, 0]]; }),
      pipa([[-0.0115, 0.002, 0.0285], [0, 0.004, 0.032], [0.0115, 0.002, 0.0285]], 0.003, 6, '#d8632a', 5), ...[-0.003, 0, 0.003].map((d) => { const q = [...tali.filter((p) => p[0] >= 0), ...tali.filter((p) => p[0] < 0)]; return pipa([[0.064, d, 0.013], ...q.map((p) => [p[0], p[1] + d, p[2]]), [-0.064, d, 0.013]], 0.0026, 34, '#23242a', 4); })];
  };
  /* ---------- kepala dan badan kostum. Kepala boneka cukup besar untuk menutup rambut, hijab dan kacamata ---------- */
  const matBoneka = (x, y, z, r = 0.036, iris = '#2a1a12') => cermin((s) => [[G.ball(r, 14), '#ffffff', s * x, y, z, 0, 0, 0, 1, 1.15, 0.55], [G.ball(r * 0.62, 12), iris, s * (x - 0.004), y - 0.003, z + r * 0.36, 0, 0, 0, 1, 1.15, 0.5], [G.ball(r * 0.2, 8), '#ffffff', s * x + 0.008, y + 0.014, z + r * 0.68]]);
  const kepalaBoneka = (w, y = -0.02, sy = 1) => [G.ball(0.2, 26), w, 0, y, 0, 0, 0, 0, 0.98, sy, 1.0];
  const kosKucing = () => { const w = '#e58f3c', c = '#fff3de', t = '#b9601f'; return [kepalaBoneka(w, -0.02, 0.94), ...cermin((s) => [[G.cyl(0.006, 0.066, 0.13, 14), w, s * 0.115, 0.165, 0, 0, 0, s * -0.35, 1, 1, 0.6], [G.cyl(0.003, 0.042, 0.095, 12), '#f4a9a0', s * 0.113, 0.16, 0.018, 0.08, 0, s * -0.35, 1, 1, 0.5],
    [G.ball(0.052, 14), c, s * 0.038, -0.085, 0.172, 0, 0, 0, 1, 0.82, 0.75], ...[-0.012, 0.006, 0.024].map((d, i) => [G.cyl(0.0014, 0.0014, 0.13, 4), '#fffaf0', s * 0.135, -0.08 + d, 0.18, 0, s * -0.35, PI / 2 + s * (i - 1) * 0.16]), [G.ball(0.03, 10), t, s * 0.165, 0.0, 0.07, 0, 0, s * 0.2, 0.4, 0.3, 1.2], [G.ball(0.03, 10), t, s * 0.168, -0.045, 0.05, 0, 0, s * -0.1, 0.4, 0.3, 1.2]]),
    [G.ball(0.017, 10), '#e0707a', 0, -0.052, 0.213, 0, 0, 0, 1.25, 0.8, 0.7], [G.ball(0.026, 10), '#d5525c', 0, -0.125, 0.17, 0, 0, 0, 1, 0.7, 0.6], ...[-1, 0, 1].map((i) => [G.ball(0.03, 10), t, i * 0.036, 0.135 - abs(i) * 0.008, 0.112, -0.75, 0, 0, 0.32, 0.28, 1.25]), ...matBoneka(0.07, 0.015, 0.166, 0.038, '#3c7a3a')]; };
  const kosKambing = () => { const w = '#efe7d6', k = '#5a4638'; return [kepalaBoneka(w, -0.01, 0.98), [G.caps(0.085, 0.07), w, 0, -0.09, 0.165, 1.25, 0, 0, 1.05, 1, 0.85], [G.ball(0.05, 12), '#e9b7a4', 0, -0.085, 0.262, 0, 0, 0, 1.25, 0.8, 0.5], ...cermin((s) => [[G.ball(0.009, 8), k, s * 0.02, -0.08, 0.286],
    pipa([[s * 0.065, 0.15, 0.03], [s * 0.09, 0.225, 0.0], [s * 0.125, 0.265, -0.06], [s * 0.15, 0.255, -0.12], [s * 0.155, 0.21, -0.16]], 0.02, 18, k, 8), [G.ball(0.022, 8), k, s * 0.155, 0.207, -0.163], [G.ball(0.075, 12), w, s * 0.225, 0.02, -0.01, 0, 0, s * -0.55, 1.2, 0.45, 0.6], [G.ball(0.05, 10), '#e9b7a4', s * 0.228, 0.018, 0.02, 0, 0, s * -0.55, 1.15, 0.36, 0.5]]),
    [G.cyl(0.036, 0.004, 0.12, 10), '#d8cdb4', 0, -0.2, 0.195, 0.12], ...[0, 1, 2, 3, 4].map((i) => [G.ball(0.05, 10), '#fbf6ea', (i - 2) * 0.04, 0.165 - abs(i - 2) * 0.012, 0.075, 0, 0, 0, 1, 0.8, 0.9]), ...matBoneka(0.085, 0.045, 0.163, 0.034)]; };
  const kosAyam = () => { const w = '#e8a634', m = '#d3281e'; return [kepalaBoneka(w, -0.01, 0.98), ...[[0.21, 0.09, 0.05], [0.24, 0.02, 0.06], [0.215, -0.055, 0.055], [0.165, -0.12, 0.045]].map(([y, z, r]) => [G.ball(r, 12), m, 0, y, z, 0, 0, 0, 0.42, 1.15, 1]), [G.cyl(0.004, 0.05, 0.13, 12), '#f0832a', 0, -0.03, 0.245, PI / 2 + 0.16, 0, 0, 1.05, 1, 0.62], [G.cyl(0.004, 0.038, 0.08, 12), '#d9681c', 0, -0.068, 0.215, PI / 2 + 0.3, 0, 0, 1, 1, 0.5],
    ...cermin((s) => [[G.ball(0.036, 12), m, s * 0.03, -0.135, 0.187, 0, 0, 0, 0.72, 1.45, 0.5], [G.ball(0.045, 12), '#f7e3bd', s * 0.125, -0.05, 0.135, 0, s * 0.7, 0, 0.8, 0.9, 0.35]]), ...matBoneka(0.082, 0.035, 0.166, 0.036)]; };
  const kosPocong = () => { const w = '#f8f5ea', t = '#cdbf98'; return [kepalaBoneka(w, -0.02, 1.0), [G.cyl(0.05, 0.13, 0.12, 18), w, 0, 0.185, 0], [G.cyl(0.05, 0.05, 0.03, 14), t, 0, 0.25, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [G.ball(0.05, 10), w, sin(i * 1.047) * 0.045, 0.3, cos(i * 1.047) * 0.045, 0, 0, 0, 0.9, 1, 0.9]),
    [G.ball(0.15, 22), '#e8d2b2', 0, -0.02, 0.075, 0, 0, 0, 0.94, 1.0, 0.95], ...cermin((s) => [[G.ball(0.034, 14), '#4a3a34', s * 0.052, 0.005, 0.2, 0, 0, 0, 1, 1.1, 0.4], [G.ball(0.017, 10), '#ffffff', s * 0.05, 0.008, 0.212, 0, 0, 0, 1, 1.1, 0.5], [G.ball(0.008, 8), '#1a1412', s * 0.047, 0.005, 0.22], [G.ball(0.022, 10), '#e98a9c', s * 0.085, -0.045, 0.186, 0, s * 0.5, 0, 1, 0.75, 0.35]]), [G.ball(0.02, 10), '#8a2f2a', 0, -0.07, 0.214, 0, 0, 0, 1.4, 0.65, 0.4]]; };
  const kerah = (w, r = 0.13, y = 0.52, t = 0.045) => [new THREE.TorusGeometry(r, t, 10, 26), w, 0, y, -0.01, PI / 2, 0, 0, 1.05, 0.92, 0.9];
  const kosGalon = () => { const b = '#7fc4e6', t = '#b5e2f5', q = '#5aa7d2', R = 0.25, badan = (r) => (u, v) => { const a = sudut(u), y = -0.05 + v * 0.55, d = v < 0.08 ? 0.86 + v * 1.75 : v > 0.72 ? 1 - 0.5 * ((v - 0.72) / 0.28) ** 2 : 1; return [sin(a) * r * d, y, cos(a) * r * 1.02 * d]; };
    return [kisi(34, 22, badan(R), b), [G.cyl(R * 0.85, R * 0.84, 0.012, 30), q, 0, -0.045, 0, 0, 0, 0, 1, 1, 1.02], ...[0.03, 0.13, 0.23, 0.33].map((y) => [new THREE.TorusGeometry(R, 0.013, 8, 34), t, 0, y, 0, PI / 2, 0, 0, 1, 1.02, 1]),
      kisi(14, 1, (u, v) => { const a = (u - 0.5) * 1.5; return [sin(a) * (R + 0.015), 0.155 + v * 0.15, cos(a) * (R * 1.02 + 0.015)]; }, '#ffffff'), ...cermin((s) => [[G.ball(0.02, 10), '#1a2a3a', s * 0.06, 0.25, 0.264, 0, 0, 0, 1, 1.2, 0.4], [G.ball(0.018, 10), '#f29aa9', s * 0.1, 0.21, 0.25, 0, s * 0.4, 0, 1.2, 0.8, 0.3]]), pipa([[-0.035, 0.205, 0.273], [0, 0.19, 0.275], [0.035, 0.205, 0.273]], 0.006, 10, '#1a2a3a', 6)]; };
  const kosTutup = () => [[G.cyl(0.098, 0.106, 0.085, 28), '#2f6fae', 0, 0.115, -0.005, 0, 0, 0, 1, 1, 1.2], [G.cyl(0.108, 0.112, 0.022, 28), '#255a91', 0, 0.075, -0.005, 0, 0, 0, 1, 1, 1.2], [G.cyl(0.05, 0.05, 0.012, 20), '#9fd0f0', 0, 0.162, -0.005, 0, 0, 0, 1, 1, 1.2], ...Array.from({ length: 18 }, (_, i) => [G.flat(0.008, 0.07, 0.008), '#5b97cf', sin(i * PI / 9) * 0.104, 0.12, cos(i * PI / 9) * 0.125 - 0.005, 0, i * PI / 9])];
  const BENDA = {
    kos_kucing_k: ['k', 0, 0, 0, kosKucing], kos_kucing_t: ['t', 0, 0, 0, () => [kerah('#fff3de'), [G.ball(0.03, 12), '#f3c33c', 0, 0.475, 0.145], [G.ball(0.007, 6), '#7a5410', 0, 0.462, 0.173]]], kos_kucing_p: ['p', 0, 0, 0, () => [pipa([[0, 0.02, -0.11], [0, -0.02, -0.24], [0.02, 0.08, -0.36], [0.04, 0.24, -0.38], [0.03, 0.36, -0.33]], 0.034, 26, '#e58f3c', 10), [G.ball(0.036, 12), '#fff3de', 0.03, 0.365, -0.325, 0, 0, 0, 1, 1.4, 1], ...[[0.021, 0.09, -0.363], [0.037, 0.19, -0.383]].map(([x, y, z]) => [new THREE.TorusGeometry(0.03, 0.009, 8, 16), '#b9601f', x, y, z, PI / 2])]],
    kos_kambing_k: ['k', 0, 0, 0, kosKambing], kos_kambing_t: ['t', 0, 0, 0, () => [kerah('#fbf6ea', 0.13, 0.52, 0.05), [G.cyl(0.018, 0.036, 0.055, 14), '#d9a93a', 0, 0.45, 0.165], [G.ball(0.011, 8), '#7a5410', 0, 0.42, 0.165]]], kos_kambing_p: ['p', 0, 0.05, -0.15, () => [[G.caps(0.04, 0.06), '#fbf6ea', 0, 0.02, -0.02, -0.7], [G.ball(0.045, 10), '#fbf6ea', 0, 0.06, -0.06]]],
    kos_ayam_k: ['k', 0, 0, 0, kosAyam], kos_ayam_t: ['t', 0, 0, 0, () => [kerah('#e8a634', 0.125, 0.52, 0.045), ...Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8; return [G.ball(0.045, 9), i % 2 ? '#f0b23a' : '#d98a26', sin(a) * 0.165, 0.475, cos(a) * 0.145 - 0.01, cos(a) * -0.35, 0, sin(a) * 0.35, 0.75, 1.5, 0.45]; })]], kos_ayam_p: ['p', 0, 0.04, -0.12, () => [-2, -1, 0, 1, 2].map((i) => pipa([[i * 0.02, 0, 0], [i * 0.05, 0.16, -0.1], [i * 0.075, 0.27 - abs(i) * 0.03, -0.23], [i * 0.09, 0.2 - abs(i) * 0.03, -0.35]], 0.024, 16, ['#1f5f4a', '#24406b', '#2a2027', '#1f5f4a', '#24406b'][i + 2], 7))],
    kos_pocong_k: ['k', 0, 0, 0, kosPocong], kos_pocong_t: ['t', 0, 0, 0, () => [kerah('#f8f5ea', 0.12, 0.515, 0.045), [new THREE.TorusGeometry(0.135, 0.013, 8, 28), '#cdbf98', 0, 0.54, -0.01, PI / 2]]],
    kos_galon_k: ['k', 0, -0.02, 0, kosTutup], kos_galon_t: ['t', 0, 0, 0, kosGalon],
    caping: ['k', 0, 0, 0, caping], bando_tahu: ['k', 0, 0, 0, bando], blangkon: ['k', 0, 0, 0, blangkon], helm_ojek: ['k', 0, 0, 0, () => helm()], helm_pinjam: ['k', 0, 0, 0, () => helm('#f7d51d', '#e58a12', '#c06f0a')], helm_batok: ['k', 0, 0, 0, helmBatok], helm_bogo: ['k', 0, 0, 0, helmBogo], helm_full: ['k', 0, 0, 0, helmFull], barongan: ['k', 0, 0, 0, barongan], mahkota: ['k', 0, 0, 0, mahkota],
    kc_hitam: ['m', 0, 0, 0, kcHitam], kc_hati: ['m', 0, 0, 0, kcHati], kc_renang: ['m', 0, 0, 0, kcRenang],
    ransel: ['t', 0, 0.3, -0.24, () => [[G.box(0.34, 0.42, 0.18, 0.07), '#2f7f75', 0, 0, 0], [G.box(0.26, 0.17, 0.07, 0.03), '#f08a4b', 0, -0.08, -0.11], [G.box(0.35, 0.1, 0.19, 0.04), '#255f58', 0, 0.17, 0], [G.ring(0.04, 0.01), '#fff1d2', 0, 0.24, 0], [G.cyl(0.075, 0.075, 0.42, 14), '#e6c99a', 0, 0.29, -0.01, 0, 0, PI / 2], [G.ball(0.028, 8), '#f6c453', 0.1, -0.08, -0.15]]],
    besek: ['t', 0, 0.36, -0.275, () => [[G.box(0.5, 0.36, 0.32, 0.03), '#dcb46a', 0, -0.02, 0], [G.box(0.53, 0.1, 0.35, 0.03), '#c49546', 0, 0.17, 0], [G.box(0.06, 0.38, 0.34, 0.01), '#e2583e', 0, 0, 0], ...[-0.14, 0, 0.14].map((x, i) => [G.box(0.12, 0.11, 0.12, 0.02), i % 2 ? '#ffd86b' : '#f3b93c', x, 0.27, 0, 0, 0.3 * i, 0]), ...[-1, 1].map((s) => [G.box(0.05, 0.46, 0.03, 0.01), '#8a5a2a', s * 0.15, 0, 0.17])]],
    sayap: ['t', 0, 0.3, -0.2, () => [...sayap(1), ...sayap(-1), [G.ball(0.07, 10), '#d63b2c', 0, 0.14, 0]]],
    es_teh: ['L', 0, -0.36, 0.06, () => [[G.cyl(0.085, 0.06, 0.24, 16), '#c9782e', 0, 0, 0], [G.cyl(0.09, 0.09, 0.02, 16), '#fff1d2', 0, 0.125, 0], [G.cyl(0.008, 0.008, 0.2, 6), '#e2583e', 0.03, 0.2, 0, 0, 0, -0.2], [G.box(0.05, 0.05, 0.05, 0.01), '#ffe9bf', 0.02, 0.09, 0.045, 0.4, 0.3, 0], [G.box(0.12, 0.08, 0.004, 0.002), '#fff1d2', 0, 0, 0.074]]],
    balon: ['g', 0.42, 1.0, 0.05, () => [[G.ball(0.24, 18), '#e2392e', 0.05, 1.28, 0, 0, 0, 0, 1, 1.15, 1], [G.cyl(0.0, 0.035, 0.05, 8), '#b8281f', 0.05, 0.99, 0], [G.cyl(0.004, 0.004, 1.0, 5), '#fff1d2', 0.025, 0.5, 0, 0, 0, -0.05], [G.ball(0.035, 8), '#ffc4bd', -0.05, 1.4, 0.17]]],
    payung: ['g', 0.34, 0.95, 0.12, payung],
    kuda_lumping: ['p', 0, 0.0, 0.05, kuda],
    fx_kembang: ['fx', 0, 0, 0, () => [...[0, 1, 2, 3, 4].map((i) => [G.ball(0.045, 8), i % 2 ? '#ff9ebc' : '#ffb9cf', Math.cos(i * 1.2566) * 0.055, Math.sin(i * 1.2566) * 0.055, 0, 0, 0, 0, 1, 1, 0.5]), [G.ball(0.032, 8), '#f6c453', 0, 0, 0.02]]],
    fx_hati: ['fx', 0, 0, 0, () => hati(0.06, '#ef4f7b')],
    fx_koin: ['fx', 0, 0, 0, () => [[G.cyl(0.08, 0.08, 0.022, 16), '#f6c453', 0, 0, 0, PI / 2], [G.cyl(0.055, 0.055, 0.028, 16), '#e0982a', 0, 0, 0, PI / 2]]],
  };
  const bentuk = (id) => { if (!geo.has(id)) geo.set(id, merge(BENDA[id][4]())); return geo.get(id); };
  const mesh = (id) => new THREE.Mesh(bentuk(id), mat);
  /* balon di tangan: gas mendorong ke atas, angin dan laju jalan menariknya ke belakang, benang menahannya. Dihitung di ruang kota, digambar di dalam wadah tangan */
  const PANJANG = 0.92, RUAS = 12, balon2 = new Set(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), ATAS = new THREE.Vector3(0, 1, 0);
  function balon() {
    if (!geo.has('balon_b')) geo.set('balon_b', merge([[G.ball(0.24, 18), '#e2392e', 0, 0.29, 0, 0, 0, 0, 1, 1.15, 1], [G.cyl(0.012, 0.035, 0.05, 8), '#b8281f', 0, 0.005, 0], [G.ball(0.035, 8), '#ffc4bd', -0.1, 0.41, 0.17]]));
    const o = new THREE.Group(), b = new THREE.Mesh(geo.get('balon_b'), mat), n = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 4, RUAS, true), benang); b.castShadow = true; n.frustumCulled = false; o.add(n, b);
    b.position.set(0, 0.06 + PANJANG, 0); o.userData = { b, n, p: null, v: new THREE.Vector3(), f: Math.random() * 9, x0: n.geometry.attributes.position.array.slice() }; balon2.add(o); return o;
  }
  const benang = new THREE.MeshLambertMaterial({ color: '#fff1d2' });
  function gerakBalon(o, dt, t) {
    const u = o.userData; o.updateWorldMatrix(true, false); vA.set(0, 0.06, 0).applyMatrix4(o.matrixWorld); if (!u.p || u.p.distanceTo(vA) > 4) { u.p = vA.clone().addScaledVector(ATAS, PANJANG); u.v.set(0, 0, 0); }
    vB.set(0.55 + 0.45 * sin(t * 0.7 + u.f) + 0.2 * sin(t * 2.3 + u.f * 2), 0.1 * sin(t * 1.7 + u.f), 0.35 * sin(t * 0.9 + u.f * 3)); // angin
    const k = Math.exp(-2.2 * dt); u.v.sub(vB).multiplyScalar(k).add(vB); u.v.y += 6 * dt; vC.copy(u.p); u.p.addScaledVector(u.v, dt);
    vB.subVectors(u.p, vA); const L = vB.length(); if (L > PANJANG) { u.p.copy(vA).addScaledVector(vB, PANJANG / L); if (dt > 0) u.v.subVectors(u.p, vC).divideScalar(dt).clampLength(0, 12); } // benang tegang
    const q = o.worldToLocal(vC.copy(u.p)), y0 = 0.06, l = Math.hypot(q.x, q.y - y0, q.z) || 1; u.b.position.copy(q); u.b.quaternion.setFromUnitVectors(ATAS, vB.set(q.x / l, (q.y - y0) / l + 0.6, q.z / l).normalize());
    const A = u.n.geometry.attributes.position, sag = 0.1 * l; for (let i = 0; i < A.count; i++) { const w = u.x0[i * 3 + 1] + 0.5, s = 4 * w * (1 - w) * sag * Math.hypot(q.x, q.z) / l; A.setXYZ(i, u.x0[i * 3] + q.x * w, y0 + (q.y - y0) * w - s, u.x0[i * 3 + 2] + q.z * w); } A.needsUpdate = true;
  }
  const benda = (id) => (id === 'balon' ? balon() : mesh(id)), buang = (o) => { berputar.delete(o); for (const q of [o, ...o.children]) if (balon2.delete(q)) q.userData.n.geometry.dispose(); };

  /* ---------- pasang ke badan ---------- */
  // badan cadangan dari bentuk.js kepalanya bulat dan lebih besar: wadahnya dibuat di sini
  const wadah = (p, n) => { if (!p[n]) { p[n] = new THREE.Group(); p[n].position.set(0, n === 'kop' ? 0.155 : 0.122, n === 'kop' ? -0.01 : 0.105); p[n].scale.setScalar(1.6); p.head.add(p[n]); } return p[n]; };
  const indukDari = ({ parts: p, group }, di) => (di === 'k' ? wadah(p, 'kop') : di === 'm' ? wadah(p, 'mata') : { t: p.dada || p.torso, p: p.pelvis, L: p.elbowL, R: p.elbowR }[di] || group);
  const kembangan = (id) => { const o = new THREE.Group(); for (let i = 0; i < 7; i++) { const m = mesh(id), a = i / 7 * PI * 2; m.position.set(Math.cos(a) * 0.6, 0.35 + (i % 4) * 0.42, Math.sin(a) * 0.6); m.rotation.y = -a + PI / 2; o.add(m); } return o; };
  // barang di tangan: [tinggi gagang yang digenggam, miring, tekukan jari, ukuran, geser menjauhi telapak, geser ke ujung jari]; posenya diatur gerak.js
  const PEGANG = { payung: [0.12, 0.13, 1.25, 1, 0, -0.02], balon: [0.06, 0, 1.5, 1, -0.01, -0.022], es_teh: [0, 0, 0.7, 0.55, 0.027, -0.03] };
  // tudung hoodie di tengkuk atau kerah tegak, mengitari leher. Tinggi bahu di wadah badan = 0.47
  const benLeher = new Map(), matLeher = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); matLeher.userData.solid = true;
  function leher(jenis, w) {
    const k = jenis + w; if (!benLeher.has(k)) {
      const g = jenis === 'kerah'
        ? kisi(28, 5, (u, v) => { const a = PI + (u - 0.5) * 5.1, b = abs(u - 0.5) * 2, r = 0.09 + v * 0.014, y = 0.575 - 0.05 * b * b + v * (0.062 - 0.02 * b); return [sin(a) * r, y, cos(a) * (r + 0.004) - 0.012 + b * 0.012]; }, w)
        : kisi(28, 12, (u, v) => { const a = PI + (u - 0.5) * 4.7, b = 1 - (abs(u - 0.5) * 2) ** 2, t = v * 2 * PI, q = 0.018 + 0.036 * b, r = 0.104 + 0.014 * b + cos(t) * q; return [sin(a) * r, 0.585 - 0.045 * (1 - b) + sin(t) * q * (0.75 + 0.5 * b), cos(a) * r - 0.014]; }, w);
      benLeher.set(k, merge([g])); }
    const m = new THREE.Mesh(benLeher.get(k), matLeher); m.castShadow = true; return m;
  }
  // tali bahu untuk barang punggung: sinar dari dalam badan mencari permukaan bajunya, jadi tali menempel di semua bentuk badan
  const TALI = { ransel: ['#255f58', 0.016], besek: ['#8a5a2a', 0.012], sayap: ['#7a3f10', 0.011] }, benTali = new Map(), sinar = new THREE.Raycaster();
  function tali(c, id) {
    const k = id + c.badan; if (benTali.has(k)) return new THREE.Mesh(benTali.get(k), mat);
    const J = c.D.J, sd = c.parts.dada.scale.y, y0 = J.hip_R[1] + 0.14 * sd, b = new THREE.Mesh(c.parts.shirt.geometry, benTaliMat), [w, r] = TALI[id], o = [];
    const kena = (x, y, dx, dy, dz) => { sinar.set(vA.set(x * sd, y * sd + y0, 0), vB.set(dx, dy, dz).normalize()); const h = sinar.intersectObject(b, false)[0]; return h ? h.point.addScaledVector(vB, r * 0.5).toArray().map((v, i) => (v - (i === 1 ? y0 : 0)) / sd) : null; };
    for (const s of [-1, 1]) {
      const x = s * 0.1, P = [[x, 0.42, -0.17]];
      for (const q of [2.35, 1.95, 1.57, 1.2, 0.85, 0.5, 0.2, -0.1]) P.push(kena(x, 0.36, 0, sin(q), Math.cos(q))); // naik dari punggung, lewat bahu, turun ke dada
      for (const [y, f] of [[0.25, 0.75], [0.19, 1.1], [0.15, 1.5], [0.13, 1.95], [0.13, 2.35]]) P.push(kena(0, y, s * sin(f), 0, Math.cos(f))); // lewat bawah ketiak ke belakang
      P.push([s * 0.12, 0.14, -0.17]); o.push([selang(P.filter(Boolean), r, 40, 6), w]);
    }
    const g = merge(o); benTali.set(k, g); return new THREE.Mesh(g, mat);
  }
  const benTaliMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  function taruh(c, id, o) {
    const [di, x, y, z] = BENDA[id], h = PEGANG[id], g = c.D?.genggam?.R;
    if (!h || !g || !c.parts.handR) { o.position.set(x, y, z); indukDari(c, di).add(o); if (TALI[id] && c.parts.shirt && c.D) { const m = tali(c, id); m.position.set(-x, -y, -z); m.castShadow = true; o.add(m); } return; }
    const J = c.D.J.tangan_R, t = new THREE.Group(); o.scale.setScalar(h[3]); o.position.set(0, -h[0] * h[3], 0); t.add(o);
    t.position.set(...g.p.map((v, i) => v - J[i] + g.n[i] * h[4] + g.d[i] * h[5])); c.parts.handR.add(t); c.barang = { o: t, miring: h[1], jari: h[2] }; return t;
  }
  function pakaikan(c, pakai, kerja) { // kerja = [nama kerja, pangkat]: kaos diganti seragam
    const p = c.parts, sm = p.shirt?.material; if (!sm) return;
    let e = bersih(pakai); if (c.pinjam) e.topi = c.pinjam; if (kerja) delete e.kostum; e = sandang(e); // helm kuning Pak Pol (polisi.js)
    sm.map = kerja && SERAGAM[kerja[0]] ? seragam(...kerja) : kaos(e.kaos, c.polos); sm.needsUpdate = true;
    for (const a of p.acc || []) { a.parent?.remove(a); buang(a); }
    p.acc = []; c.tekan?.([e.topi || TEKAN_KOSTUM[e.kostum] || (e.kostum && 'helm_full'), e.kacamata].filter(Boolean)); c.longgar = e.kostum === 'kos_galon' ? 0.27 : 0; // rambut atau hijab ditekan di bawah topi dan tali
    if (c.barang) { c.barang = null; c.kepal = 9; }
    const hias = !kerja && !c.hijab && GAYA[e.kaos]?.tambah; if (hias && !(c.panjang && hias[0] === 'tudung')) { const m = leher(...hias); indukDari(c, 't').add(m); p.acc.push(m); }
    if (e.kostum) for (const s of ['_k', '_t', '_p']) if (BENDA[e.kostum + s] && !(s === '_k' && e.topi)) { const m = mesh(e.kostum + s); m.castShadow = true; taruh(c, e.kostum + s, m); p.acc.push(m); }
    for (const s of ['topi', 'kacamata', 'punggung', 'tangan', 'efek']) {
      const id = e[s]; if (!id) continue;
      let o;
      if (BENDA[id][0] === 'fx') { o = kembangan(id); berputar.add(o); }
      else o = benda(id);
      p.acc.push(taruh(c, id, o) || o);
    }
  }
  // satu barang ditempel ke warga (tanpa mengganti kaosnya)
  function tempel(c, id) {
    if (barang(id).slot === 'topi' || barang(id).slot === 'kacamata') c.tekan?.(c.ditekan = [...(c.ditekan || []), id]);
    let o;
    if (BENDA[id][0] === 'fx') { o = kembangan(id); berputar.add(o); } else o = benda(id);
    (c.parts.acc ||= []).push(taruh(c, id, o) || o);
  }
  function update(dt, t) { for (const o of balon2) gerakBalon(o, Math.min(dt, 0.05), t); for (const o of berputar) { o.rotation.y += dt * 1.5; o.children.forEach((m, i) => { m.position.y = 0.35 + (i % 4) * 0.42 + Math.sin(t * 2 + i) * 0.08; }); } }
  function lepas(c) { for (const a of c.parts.acc || []) buang(a); }
  return { pakaikan, tempel, update, mesh, lepas, KAOS };
}
