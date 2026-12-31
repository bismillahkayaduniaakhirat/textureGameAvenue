/* =========================================================
   Dolan Kediri - bazar malam: tiap Sabtu 18.00 sampai 22.00 WIB (jam sungguhan, bukan jam di dalam game) berderet stan di
   depan Mall Alun-Alun. Pesertanya toko yang didaftarkan admin (dolan_bazar di supabase/mall.sql); mendekat ke stan
   lalu menekan E membuka toko aslinya: barang, harga, dan pesan WhatsApp-nya sama. Tanpa peserta, tidak ada apa-apa.
   ========================================================= */
const TITIK = Array.from({ length: 12 }, (_, i) => [56 + i * 4.3, 729.6]), W = 3, L = 2.2, T = 2.35; // di rumput sisi utara jalan setapak, menghadap mall; lebar, kedalaman, tinggi atap
export const PUSAT = { x: 80, z: 734, name: 'Bazar malam' };

export function createBazar(d) {
  const { THREE, $, P, NET, TOKO, scene, merge, G, propMat, canvasTex, solids, addSolid, groundY, makePerson, randomPerson, animChar, toast } = d;
  const B = { data: null, dekat: null, stan: [] }, grup = new THREE.Group(); grup.visible = false; scene.add(grup); let kunci = '', ambil = 0, kabar = false;
  const lampu = new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), papanMat = [];

  async function muat() { ambil = performance.now(); try { B.data = await NET.bazar(); } catch { /* server lama atau putus: dicoba lagi nanti */ } }
  B.buka = () => { const q = B.data, n = Date.now(); return !!q?.stan?.length && n >= Date.parse(q.mulai) && n < Date.parse(q.sampai); };
  B.kartu = () => { // untuk daftar misi: bazar yang sedang atau akan buka
    const q = B.data; if (!q?.stan?.length || Date.now() >= Date.parse(q.sampai)) return null;
    const jam = (t, o) => new Date(t).toLocaleString('id-ID', { ...o, hour: '2-digit', minute: '2-digit' });
    return { judul: B.buka() ? 'Bazar malam sedang buka' : 'Bazar malam', info: `${q.stan.length} stan di depan Mall Alun-Alun: ${q.stan.slice(0, 4).map((s) => s.name).join(', ')}${q.stan.length > 4 ? ', dan lainnya' : ''}.`, waktu: B.buka() ? `Sampai ${jam(q.sampai)}` : `Mulai ${jam(q.mulai, { weekday: 'long', day: 'numeric', month: 'long' })}` };
  };

  function bongkar() {
    for (const s of B.stan) { grup.remove(s.g); s.g.traverse((o) => o.geometry?.dispose()); const i = solids.indexOf(s.keras); if (i >= 0) solids.splice(i, 1); }
    for (const m of papanMat) { m.map.dispose(); m.dispose(); } papanMat.length = B.stan.length = 0; B.dekat = null; $('bzDekat').classList.add('hidden');
  }
  function bangun(t, i) {
    const [x, z] = TITIK[i], warna = /^#[0-9a-f]{6}$/i.test(t.color || '') ? t.color : '#c8453a', y = groundY(x, z), g = new THREE.Group(), p = [], krem = '#fff6e2', kayu = '#a9784b';
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.push([G.cyl(0.035, 0.035, T + 0.1, 8), '#d9d4c8', a * (W / 2 - 0.08), T / 2, b * (L / 2 - 0.08)]);
    const N = 8; for (let k = 0; k < N; k++) { const w = W / N, c = k % 2 ? krem : warna, px = -W / 2 + w * (k + 0.5); for (const s of [-1, 1]) p.push([G.flat(w, 0.035, 1.3), c, px, T + 0.34, s * 0.58, s * 0.5]); p.push([G.flat(w, 0.24, 0.03), c, px, T - 0.04, L / 2 + 0.05]); }
    p.push([G.box(W - 0.4, 0.06, 0.8, 0.02), kayu, 0, 0.84, 0.55], [G.flat(W - 0.4, 0.8, 0.03), warna, 0, 0.42, 0.94], [G.flat(0.03, 0.8, 0.74), warna, -(W - 0.4) / 2, 0.42, 0.56], [G.flat(0.03, 0.8, 0.74), warna, (W - 0.4) / 2, 0.42, 0.56]);
    const isi = ['#e0a84e', '#7ba05b', '#c8563a', '#5b8fd0', '#e9dcc0']; for (let k = 0; k < 5; k++) p.push(k % 2 ? [G.cyl(0.12, 0.1, 0.2, 14), isi[(k + i) % 5], -0.96 + k * 0.48, 0.97, 0.5] : [G.box(0.34, 0.2, 0.3, 0.03), isi[(k + i) % 5], -0.96 + k * 0.48, 0.97, 0.52]);
    p.push([G.box(0.5, 0.45, 0.4, 0.03), '#b98c58', -0.9, 0.23, -0.6], [G.box(0.42, 0.36, 0.36, 0.03), '#c69a64', -0.88, 0.63, -0.6]);
    const badan = new THREE.Mesh(merge(p), propMat()); badan.castShadow = badan.receiveShadow = true; g.add(badan);
    g.add(new THREE.Mesh(merge(Array.from({ length: 7 }, (_, k) => [G.ball(0.045, 8), '#ffffff', -W / 2 + 0.2 + k * (W - 0.4) / 6, T - 0.2 - Math.sin(k / 6 * Math.PI) * 0.08, L / 2 + 0.1])), lampu));
    const map = canvasTex(512, 128, (c, w, h) => { c.fillStyle = krem; c.fillRect(0, 0, w, h); c.strokeStyle = warna; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#3a2a1e'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 58; do c.font = `800 ${s--}px "Baloo 2", sans-serif`; while (c.measureText(t.name).width > w - 50 && s > 18); c.fillText(t.name, w / 2, h / 2 + 4, w - 40); });
    const m = d.lam({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.25 }), papan = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.575), m); papanMat.push(m); papan.position.set(0, T + 0.42, L / 2 + 0.12); g.add(papan, new THREE.Mesh(merge([[G.box(2.38, 0.64, 0.05, 0.01), kayu, 0, T + 0.42, L / 2 + 0.085]]), badan.material));
    const orang = makePerson(randomPerson()); orang.group.position.set(0.25, 0, -0.15); g.add(orang.group);
    g.position.set(x, y, z); grup.add(g); addSolid(x - W / 2, x + W / 2, z - L / 2, z + L / 2 - 0.1); B.stan.push({ t, g, orang, x, z, keras: solids[solids.length - 1] });
  }
  B.update = (dt, boleh) => {
    if (NET && performance.now() - ambil > (ambil ? 300000 : 4000)) muat(); // daftar stan bisa berubah saat bazar berjalan
    const buka = B.buka(), k = buka ? B.data.stan.map((s) => `${s.id}${s.name}${s.color}`).join('|') : '';
    if (k !== kunci && !TOKO.inside) { kunci = k; bongkar(); if (buka) B.data.stan.slice(0, TITIK.length).forEach(bangun); }
    if (buka && !kabar && boleh) { kabar = true; toast('Bazar malam sedang buka di depan Mall Alun-Alun. Buka Misi untuk petunjuk jalannya.', 5000); }
    const jauh = Math.hypot(P.pos.x - PUSAT.x, P.pos.z - PUSAT.z); grup.visible = B.stan.length > 0 && jauh < 220; let q = null;
    if (jauh < 60) for (const s of B.stan) { animChar(s.orang, 0, dt); if (boleh && !P.onBike && Math.abs(P.pos.x - s.x) < W / 2 + 0.3 && P.pos.z > s.z && P.pos.z < s.z + 3.2) q = s; }
    if (q !== B.dekat) { B.dekat = q; $('bzDekat').classList.toggle('hidden', !q); if (q) $('bzDekat').firstElementChild.textContent = `Lihat ${q.t.name}`; }
  };
  B.aksi = () => { // toko yang sama dengan di kota atau di mall, hanya pintunya di stan
    const s = B.dekat; if (!s || TOKO.busy()) return false;
    const asli = TOKO.shops.find((t) => String(t.id) === String(s.t.id)) || d.mall().toko(s.t.id) || s.t;
    TOKO.enter({ ...asli, lantai: undefined, crew: undefined, x: P.pos.x, z: P.pos.z, h: Math.PI }); return true;
  };
  $('bzDekat').onclick = () => B.aksi();
  return B;
}
