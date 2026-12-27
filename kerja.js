/* =========================================================
   Data kerjaan (ojek, tukang pentol, barista) dan Buku Dolan.
   Pangkat dihitung dari jumlah selesai: membuka seragam, obrolan dan penumpang baru, tidak menaikkan upah.
   ========================================================= */
export const BATAS = [5, 20, 50, 100];
export const pangkat = (n) => BATAS.filter((b) => n >= b).length;
export const KERJA = {
  ojek: { ikon: '🛵', judul: 'Ojek Dolan', info: 'Antar orang, barang, dan pesanan kafe. Tiga tarikan sama dengan satu shift.', pangkat: ['Ojek baru', 'Ojek tetap', 'Ojek andalan', 'Ojek senior', 'Legenda jalanan'] },
  pentol: { ikon: '🍡', judul: 'Tukang pentol', info: 'Bawa gerobak motor Cak Mbul, pilih tempat mangkal, layani enam pembeli.', pangkat: ['Bantu-bantu', 'Penjual tetap', 'Tangan kanan Cak Mbul', 'Juragan gerobak', 'Raja pentol Kediri'] },
  barista: { ikon: '☕', judul: 'Shift barista', info: 'Empat pesanan beruntun di kafe sungguhan. Jarumnya makin cepat.', pangkat: ['Anak magang', 'Barista', 'Barista andalan', 'Kepala bar', 'Empu kopi'] },
};
// yang tampil di kartu kerja: nama pangkat sekarang dan jarak ke pangkat berikutnya
export const labelPangkat = (id, n) => { const p = pangkat(n), K = KERJA[id].pangkat; return p < BATAS.length ? `${K[p]} · ${n} dari ${BATAS[p]} kali menuju ${K[p + 1]}` : `${K[p]} · ${n} kali`; };
export const bintang = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

// Buku Dolan: lima bab menurut wilayah. Tidak ada yang terkunci; gelar tidak dijual
export const BUKU = [
  { bab: 'Pusat Kota', gelar: 'Warga Pusat Kota', misi: ['tahu', 'pecel', 'jaranan', 'balon', 'sandal', 'bakso', 'lupa'] },
  { bab: 'Stasiun dan Dhoho', gelar: 'Anak Dhoho', misi: ['selfie', 'manten', 'kucing', 'jetski', 'koper', 'mbahbecak', 'lidah'] },
  { bab: 'Barat Brantas', gelar: 'Arek Barat Kali', misi: ['ayam', 'pocong', 'kencan', 'kelompok', 'rantang', 'trayek'] },
  { bab: 'Timur Kota', gelar: 'Andalan Timur Kota', misi: ['kebut', 'tuyul', 'suporter', 'kernet', 'tk', 'damkar'] },
  { bab: 'Pinggir Kota', gelar: 'Penjelajah Pinggir Kota', misi: ['heli', 'kereta', 'gema'] },
];
export const GELAR_TAMAT = 'Wong Kediri';

// penumpang ojek yang baru muncul sesudah naik pangkat (bentuknya sama dengan tabel dolan_ojek)
export const LANGGANAN = [
  { pangkat: 1, nama: 'Mbak Langganan', gaya: 'biasa', ucap: 'Kamu lagi! Aku sengaja menunggu ojek yang remnya halus.', oceh: ['Kemarin aku naik ojek lain. Tidak kuceritakan, ya.', 'Kursi ini sudah hafal aku.'], tamat: 'Besok jam yang sama. Aku telat, kamu jangan.', rupa: { shirt: '#5b8fd0', style: 'bun', bottom: 'skirt', pants: '#3f4a63', bag: '#f2b53c' } },
  { pangkat: 1, nama: 'Pakdhe Burung', gaya: 'pelan', ucap: 'Pelan, ya. Habis lomba burung, telingaku masih berkicau.', oceh: ['Burungku juara harapan. Harapannya tinggi, juaranya belum.', 'Cuit. Maaf, kebiasaan.'], tamat: 'Aman. Cuma jambulku yang goyang.', rupa: { shirt: '#7fb352', bottom: 'sarong', pants: '#4a5f3a', moustache: true, hair: '#8a8a8a', shoes: 'sandal' }, barang: ['blangkon'] },
  { pangkat: 2, nama: 'Pengantin Pria', gaya: 'telat', ucap: 'Tolong! Akadnya sebentar lagi, mobil pengantinnya mogok!', oceh: ['Aku hafal namanya. Nama lengkapnya yang belum.', 'Kalau pingsan, tetap antar, ya.'], tamat: 'Sah! Eh, belum. Sebentar lagi!', rupa: { shirt: '#f4e3c3', sleeve: 'long', bottom: 'sarong', pants: '#6b3a1e', hat: 'peci' } },
  { pangkat: 3, nama: 'Penulis Ulasan', gaya: 'pelan', ucap: 'Saya menulis ulasan ojek sekota. Anggap saja saya tidak ada.', oceh: ['Belokan tadi, delapan dari sepuluh.', 'Angin sepoi-sepoi. Catat.'], tamat: 'Ulasan saya satu kata: lagi.', rupa: { shirt: '#2a2027', sleeve: 'long', glasses: true, bag: '#8a5230' } },
  { pangkat: 4, nama: 'Penggemar Berat', gaya: 'biasa', ucap: 'Kamu legenda jalanan itu, kan? Helmku boleh ditandatangani?', oceh: ['Aku naik ojek legenda! Bu, lihat, Bu!', 'Tujuannya ke mana saja sebenarnya boleh.'], tamat: 'Helm ini tidak akan kucuci.', rupa: { shirt: '#e2583e', bottom: 'short', style: 'side' }, barang: ['bando_tahu'] },
];
