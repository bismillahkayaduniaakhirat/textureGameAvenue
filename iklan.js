/* =========================================================
   Pasang Iklan: papan reklame di tepi jalan dan halaman tarif. Papan yang kosong mengajak pedagang memasang iklan; halamannya
   bisa dibuka dari papan itu, dari Dompet, dan dari HP. Permintaan masuk ke panel admin (dolan_aju, jenis "iklan" di
   supabase/mall.sql). Tidak ada pembayaran di dalam game: admin menghubungi pemohon lewat WhatsApp.
   ========================================================= */

// [nama, tarif UMKM, tarif merek besar, satuan, keterangan]. Sama dengan tabel di DOLAN_KEDIRI.md bagian 8
export const TARIF = [
  ['Terdaftar di peta', 0, 0, '', 'Nama dan letak toko di peta kota.'],
  ['Toko lengkap dan laporan', 25000, 50000, 'per bulan', 'Rak barang, pesan lewat WhatsApp, dan laporan pengunjung. 30 hari pertama gratis.'],
  ['Baliho di jalan', 50000, 100000, 'per bulan', 'Satu papan di tepi jalan, dua sisi.'],
  ['Misi sponsor', 100000, 250000, 'per 2 minggu', 'Misi yang mengajak pemain mampir ke tokomu dan melihat barangnya, ditandai Misi sponsor.'],
  ['Stan bazar malam', 10000, 25000, 'per malam', 'Satu stan di depan Mall Alun-Alun, Sabtu 18.00 sampai 22.00. Bazar pertama gratis.'],
];
// Titik di trotoar yang tidak menutup jalan, pintu, atau simpang: [x, z, arah jalan, nama tempat, gambar iklan].
// Untuk memasang iklan yang sudah disetujui, isi gambarnya dengan berkas 3:4, misalnya 'assets/iklan/nama.webp'.
export const BALIHO = [
  [275.6, -355.9, 1.589, 'Jl. Stasiun', null],
  [46.5, 45.4, -0.119, 'Jl. Dhoho', null],
  [19.7, 763.3, -3.106, 'Alun-Alun', null],
  [1875.2, -655.8, -0.184, 'Jl. Jenderal Ahmad Yani', null],
  [-1060.6, -763, -1.367, 'Jl. Veteran', null],
];

export function createIklan(d) {
  const { $, THREE, P, NET, AKUN, esc, fmt, toast, lam, canvasTex, box } = d, rp = (n) => (n ? `Rp${fmt(n)}` : 'Gratis');
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on), I = { dekat: null };

  /* ---------- papan di jalan ---------- */
  const W = 2.4, H = 3.2, Y = 2.9; // lebar, tinggi, dan jarak dari tanah: orang dan motor bisa lewat di bawahnya
  const besi = lam({ color: '#5a5e62' }), bingkai = lam({ color: '#2f3336' }), beton = lam({ color: '#a9aaa4' });
  const kosong = canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = '#f7efdc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c41e24'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32);
    const t = (s, y, px, warna) => { c.font = `bold ${px}px "Baloo 2", sans-serif`; c.fillStyle = warna; c.fillText(s, w / 2, y); }; c.textAlign = 'center';
    t('PASANG', 130, 72, '#c41e24'); t('IKLANMU', 200, 72, '#c41e24'); t('DI SINI', 270, 72, '#c41e24'); t('Mulai Rp50 ribu', 360, 40, '#3a2a18'); t('sebulan', 402, 40, '#3a2a18'); t('Dolan Kediri', 468, 28, '#7a6048');
  });
  const muka = new THREE.PlaneGeometry(W, H), matKosong = lam({ map: kosong });
  for (const [x, z, r, , gambar] of BALIHO) {
    const g = new THREE.Group(), m = gambar ? lam({ map: new THREE.TextureLoader().load(gambar, (t) => { t.colorSpace = THREE.SRGBColorSpace; }) }) : matKosong;
    box(0.5, 0.25, 0.5, beton, 0, 0.1, 0, g); box(0.16, Y + H, 0.16, besi, 0, (Y + H) / 2, 0, g); box(W + 0.14, H + 0.14, 0.2, bingkai, 0, Y + H / 2, 0, g);
    for (const s of [1, -1]) { const p = new THREE.Mesh(muka, m); p.position.set(0, Y + H / 2, s * 0.105); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    g.position.set(x, d.groundY(x, z), z); g.rotation.y = r; d.scene.add(g); d.addSolid(x - 0.2, x + 0.2, z - 0.2, z + 0.2);
  }
  I.update = (boleh) => { // dipanggil tiap gambar: tombol muncul di dekat papan
    const b = boleh && !P.onBike ? BALIHO.find((q) => !q[4] && Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z) < 2.6) || null : null;
    if (b !== I.dekat) { I.dekat = b; show('igDekat', !!b); }
  };
  I.aksi = () => { if (!I.dekat) return false; I.buka(I.dekat[3]); return true; };

  /* ---------- halaman tarif dan formulir ---------- */
  $('igTarif').innerHTML = '<thead><tr><th>Layanan</th><th>UMKM</th><th>Merek besar</th></tr></thead><tbody>'
    + TARIF.map(([n, a, b, s, k]) => `<tr><td><b>${esc(n)}</b><small>${esc(k)}</small></td>${[a, b].map((h) => `<td><b>${rp(h)}</b>${h ? `<small>${s}</small>` : ''}</td>`).join('')}</tr>`).join('') + '</tbody>';
  $('igPaket').innerHTML = TARIF.slice(1).map(([n]) => `<option>${esc(n)}</option>`).join('');
  I.buka = (tempat = '') => {
    d.releaseInput(); if (tempat) { $('igPaket').value = 'Baliho di jalan'; $('igNote').value = `Papan di ${tempat}`; } show('iklan'); $('iklan').querySelector('.card').scrollTop = 0;
  };
  let sibuk = false;
  async function kirim() {
    const nama = $('igNama').value.trim(), wa = $('igWa').value.trim(), paket = $('igPaket').value, ukuran = $('igUkuran').value;
    if (sibuk) return;
    if (nama.length < 2) { toast('Isi nama usahamu dulu.', 2500); $('igNama').focus(); return; }
    if (wa.replace(/\D/g, '').length < 9) { toast('Isi nomor WhatsApp yang aktif, supaya admin bisa menghubungimu.', 3500); $('igWa').focus(); return; }
    if (!NET) { toast('Butuh koneksi internet.', 3000); return; }
    if (!AKUN.me) { toast('Masuk atau daftar akun dulu, ya. Gratis.', 3000); AKUN.buka('daftar', kirim); return; }
    sibuk = true; $('igKirim').disabled = true;
    try {
      await NET.ajuKirim({ jenis: 'iklan', nama, wa, alamat: `Iklan: ${paket}, tarif ${ukuran}`, catatan: $('igNote').value.trim() });
      show('iklan', false); $('igNote').value = ''; toast('Permintaan terkirim. Admin menghubungimu lewat WhatsApp.', 5000); d.onKirim?.();
    } catch (e) { toast(NET.errText(e), 4000); }
    sibuk = false; $('igKirim').disabled = false;
  }
  $('igKirim').onclick = kirim; $('igDekat').onclick = () => I.aksi();
  $('dpIklan').onclick = () => { show('dompet', false); I.buka(); };
  return I;
}
