/* =========================================================
   Dolan Kediri - motor dan sepeda rakitan: daftar bagian yang bisa dipasang di Garasi.
   Hanya mengubah tampilan, tidak mengubah kecepatan. Pilihan pertama tiap slot adalah bawaan (gratis).
   Harga dan daftarnya harus sama dengan dolan__rakit di supabase/dolan.sql. n = nilai yang dipakai bentuknya di motor2.js.
   ========================================================= */
const w = (pilih, nama, n, harga = 0) => ({ pilih, nama, n, harga });
export const HARGA_RANGKA = { rakitan: 2500, sepedaku: 800 };
export const BAGIAN = {
  rakitan: {
    warna: ['Warna bodi', w('merah', 'Merah', '#c8322b'), w('biru', 'Biru', '#2f62b0', 150), w('hijau', 'Hijau', '#2f7d4f', 150), w('kuning', 'Kuning', '#e3a92a', 150), w('hitam', 'Hitam', '#2b2d35', 150), w('ungu', 'Ungu Kediri', '#6a3f9c', 250)],
    garis: ['Garis bodi', w('putih', 'Putih', '#f1f0ec'), w('hitam', 'Hitam', '#1f2126', 100), w('toska', 'Toska', '#2fb0a0', 100), w('emas', 'Emas', '#d9a531', 200)],
    jok: ['Jok', w('hitam', 'Hitam', '#26282e'), w('cokelat', 'Cokelat', '#7c4a2d', 200), w('merah', 'Merah', '#8f2a2a', 200)],
    pelek: ['Pelek', w('racing', 'Racing', undefined), w('jari', 'Jari-jari krom', 'jari', 400), w('emas', 'Racing emas', '#d9a531', 500)],
    knalpot: ['Knalpot', w('standar', 'Hitam', '#26282e'), w('krom', 'Krom, tetap senyap', '#c9cdd3', 500)],
    boks: ['Boks belakang', w('tanpa', 'Tanpa boks', false), w('ada', 'Boks barang', true, 450)],
  },
  sepedaku: {
    warna: ['Warna rangka', w('hijau', 'Hijau', '#2f7d4f'), w('merah', 'Merah', '#b5312b', 80), w('biru', 'Biru', '#2f62b0', 80), w('kuning', 'Kuning', '#e3a92a', 80), w('hitam', 'Hitam', '#24262c', 80), w('ungu', 'Ungu Kediri', '#6a3f9c', 120)],
    sadel: ['Sadel', w('cokelat', 'Kulit cokelat', '#7c4a2d'), w('hitam', 'Hitam', '#26282e', 60)],
    ban: ['Ban', w('hitam', 'Hitam', undefined), w('putih', 'Sisi putih', '#eeeae0', 150)],
    keranjang: ['Keranjang', w('tanpa', 'Tanpa keranjang', undefined), w('rotan', 'Rotan', '#b98a4e', 250)],
  },
};
// isi bisa datang dari pemain lain, jadi pilihan yang tidak dikenal selalu kembali ke bawaan
export const terpasang = (jenis, slot, isi) => { const L = BAGIAN[jenis][slot].slice(1), p = isi && typeof isi === 'object' ? isi[slot] : null; return L.find((q) => q.pilih === p) || L[0]; };
export function rakitBentuk(jenis, isi) {
  const b = {}; for (const slot in BAGIAN[jenis]) b[slot] = terpasang(jenis, slot, isi).n; b.cat = b.warna; return b;
}

/* ---------- Bengkel di layar Garasi: lihat dulu, baru bayar ---------- */
export function createBengkel(d) {
  const { THREE, NET, AKUN, JENIS, TEMBUS, ask, toast, fmt, esc, sfx } = d; let r = null, sc = null, cam = null;
  const KET = { rakitan: 'Bebek polos yang kamu dandani sendiri.', sepedaku: 'Onthel yang kamu dandani sendiri.' };
  function foto(jenis, isi) {
    if (!r) {
      r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(420, 280, false); sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1.5, 0.05, 60);
      sc.add(new THREE.HemisphereLight('#fff6e6', '#c9a47a', 2.2)); const k = new THREE.DirectionalLight('#fff0d2', 1.8); k.position.set(4, 4, 1); sc.add(k); cam.position.set(4.6, 1.75, -2.1); cam.lookAt(0, 0.6, -0.08);
    }
    const w = TEMBUS.value.w, g = JENIS[jenis].buat('', isi); TEMBUS.value.w = 0; sc.add(g); r.render(sc, cam); sc.remove(g); TEMBUS.value.w = w; g.traverse((o) => o.geometry?.dispose()); return r.domElement.toDataURL();
  }
  return async function lukis(box, tutup, masih) {
    if (AKUN.me && !('rakit' in AKUN.me)) return; // server lama belum punya bengkel
    let punya = []; if (AKUN.me) { try { punya = (await NET.rakit()).punya; } catch (e) { return toast(NET.errText(e), 3000); } }
    if (!masih()) return; // garasi sudah digambar ulang selama menunggu server; tanpa ini kartunya dobel
    for (const jenis in BAGIAN) {
      const milik = AKUN.garasi().includes(jenis), pasang = AKUN.me?.rakit?.[jenis] || {}, isi = { ...pasang }, el = document.createElement('div'); el.className = 'mlRow mlRakit';
      const harga = (slot, q) => (!q.harga || punya.includes(`${jenis}.${slot}.${q.pilih}`) ? 0 : q.harga);
      el.innerHTML = `<b>${esc(JENIS[jenis].nama)}</b><span class="sp">${KET[jenis]} Hanya mengubah tampilan, bukan kecepatan.</span><img alt="${esc(JENIS[jenis].nama)}">${Object.entries(BAGIAN[jenis]).map(([slot, [judul, ...L]]) => `<label><span>${esc(judul)}</span><select data-s="${slot}">${L.map((q) => `<option value="${q.pilih}"${terpasang(jenis, slot, isi) === q ? ' selected' : ''}>${esc(q.nama)}${harga(slot, q) ? ` · ${fmt(q.harga)} koin` : ''}</option>`).join('')}</select></label>`).join('')}<button class="beli"></button>${milik ? '<button class="ghost panggil">Panggil</button>' : ''}`;
      const b = el.querySelector('.beli'), beda = () => Object.keys(BAGIAN[jenis]).filter((s) => terpasang(jenis, s, isi) !== terpasang(jenis, s, pasang));
      const total = () => (milik ? 0 : HARGA_RANGKA[jenis]) + beda().reduce((n, s) => n + harga(s, terpasang(jenis, s, isi)), 0);
      const segar = () => { el.querySelector('img').src = foto(jenis, isi); const n = total(); b.textContent = `${milik ? 'Pasang' : 'Rakit'}${n ? ` ◉ ${fmt(n)}` : ''}`; b.classList.toggle('hidden', milik && !beda().length); };
      for (const s of el.querySelectorAll('select')) s.onchange = () => { isi[s.dataset.s] = s.value; segar(); };
      if (milik) el.querySelector('.panggil').onclick = () => { tutup(); d.panggil(jenis); };
      b.onclick = async () => {
        if (!AKUN.me) { tutup(); AKUN.wajib('Masuk dulu, ya', 'Kendaraan rakitan disimpan di akunmu.'); return; }
        const n = total(), L = beda(); if (AKUN.koin() < n) return toast(`Butuh ${fmt(n)} koin. Koinmu ${fmt(AKUN.koin())}.`, 3000);
        if (n && !await ask(`${milik ? 'Pasang bagian baru' : `Rakit ${JENIS[jenis].nama}`}?`, `Biayanya ${fmt(n)} koin. Bagian yang sudah dibeli bisa dipasang lagi kapan saja.`, 'Bayar', 'Nanti dulu')) return;
        b.disabled = true;
        try {
          if (!milik) AKUN.perbarui((await NET.rakitPasang(jenis, 'rangka', 'ada', HARGA_RANGKA[jenis])).akun);
          for (const s of L) { const q = terpasang(jenis, s, isi), bawaan = q === terpasang(jenis, s, null); AKUN.perbarui((await NET.rakitPasang(jenis, s, bawaan ? null : q.pilih, harga(s, q))).akun); }
          sfx('buy', 0.9); d.rakitUlang(jenis); toast(milik ? 'Terpasang.' : `${JENIS[jenis].nama} jadi milikmu. Tekan Panggil untuk menaikinya.`, 3000);
        } catch (e) { toast(NET.errText(e), 3500); }
        d.ulang();
      };
      box.appendChild(el); segar();
    }
  };
}
