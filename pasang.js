/* =========================================================
   "Pasang toko": for owners whose shop is missing, misplaced or closed on the map. The owner stands in front of the real
   building (or lets the phone's GPS jump there), fills in a name, sees the board on that building at once, and sends the
   request to the game's admin through WhatsApp. Nothing is stored on a server: the preview lives in this browser only.
   The message ends with a line for tools/tempat_koreksi.json, so the admin can add the shop for everyone.
   ========================================================= */
export const ADMIN_WA = ''; // WhatsApp number of the game's admin, e.g. '6281234567890'. Empty = WhatsApp asks which contact

export function createPasang(d) {
  const { $, P, save, persist, toast, CAT, tempat } = d, KIND = { baru: 'Toko belum ada di peta', klaim: 'Ini toko saya, mau bisa dimasuki', pindah: 'Letaknya salah', tutup: 'Sudah tutup / tidak ada' };
  let spot = null, about = null; save.usul ??= [];
  const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
  $('psKat').innerHTML = Object.entries(CAT).map(([k, v]) => `<option value="${k}">${v[3]} ${v[0]}</option>`).join('');
  $('psJenis').innerHTML = Object.entries(KIND).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  // the wall in front of the player: nearest one that faces them
  function wall(x, z, R = 16) {
    let best = null;
    for (const b of d.buildings(x, z, R + 40)) {
      const p = b.p, n = p.length; let ar = 0; for (let i = 0, j = n - 2; i < n; j = i, i += 2) ar += p[j] * p[i + 1] - p[i] * p[j + 1]; const sg = ar > 0 ? 1 : -1;
      for (let i = 0; i < n; i += 2) {
        const ax = p[i], az = p[i + 1], bx = p[(i + 2) % n], bz = p[(i + 3) % n], L = Math.hypot(bx - ax, bz - az); if (L < 2) continue;
        const tx = (bx - ax) / L, tz = (bz - az) / L, nx = sg * tz, nz = -sg * tx; if ((x - ax) * nx + (z - az) * nz < 0) continue;
        const w = Math.min(L * .92, 4.4), s = Math.max(w / 2, Math.min(L - w / 2, (x - ax) * tx + (z - az) * tz)), q = [ax + tx * s, az + tz * s], D = Math.hypot(q[0] - x, q[1] - z);
        if (D < R && (!best || D < best.D)) best = { D, b, sign: [q[0] + nx * .2, q[1] + nz * .2, nx, nz, w, Math.max(1.9, Math.min(3.7, (b.h || 4) - 1.2))] };
      }
    }
    return best;
  }
  const ll = (x, z) => d.gameToLatLon(x, z).map((v) => +v.toFixed(6));
  const place = () => { const x = spot ? spot.sign[0] : P.pos.x, z = spot ? spot.sign[1] : P.pos.z; return { x, z, ll: ll(x, z), street: d.roadNameAt(x, z) }; };
  function text() {
    const L = place(), k = $('psJenis').value, n = $('psNama').value.trim(), kat = $('psKat').value, wa = $('psWa').value.trim(), nt = $('psNote').value.trim();
    const data = k === 'tutup' ? { nama: n, hapus: true } : { nama: n, lat: L.ll[0], lon: L.ll[1], kategori: kat };
    return ['Halo admin Dolan Kediri, saya mau daftar toko di peta.', '', `Keperluan: ${KIND[k]}`, `Nama toko: ${n}`, `Jenis: ${CAT[kat][0]}`, `Lokasi: ${L.street}`, `Cek titiknya: https://www.google.com/maps/search/?api=1&query=${L.ll.join(',')}`, ...(wa ? [`WA toko: ${wa}`] : []), ...(nt ? [`Catatan: ${nt}`] : []), '', `Data: ${JSON.stringify(data)}`].join('\n');
  }
  function refresh() {
    const L = place(), n = $('psNama').value.trim(), ok = n.length > 2 && (spot || $('psJenis').value === 'tutup');
    $('psLok').textContent = spot ? `Bangunan di depanmu, ${L.street} (${Math.round(spot.D)} m)` : 'Belum ada bangunan di dekatmu. Jalan dulu ke depan tokonya, lalu buka lagi.';
    $('psGo').classList.toggle('off', !ok); $('psGo').setAttribute('aria-disabled', String(!ok)); $('psGo').href = ok ? `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(text())}` : '#';
    $('psLihat').disabled = !(n.length > 2 && spot); show('psNoWa', !ADMIN_WA);
  }
  const add = (u) => tempat.add({ name: u.n, cat: u.k, detail: 'usulan', x: u.s[0], z: u.s[1], street: u.st, src: 'Usulanmu', sign: u.s, sure: 0, mine: true });
  function preview() {
    const L = place(), n = $('psNama').value.trim().slice(0, 40), sg = [...spot.sign];
    for (let i = 0; i < 4; i++) if ([...tempat.around(sg[0], sg[1], 8)].some((q) => q.sign && !q.mine && Math.hypot(q.sign[0] - sg[0], q.sign[1] - sg[1]) < (q.sign[4] + sg[4]) / 2 && Math.abs(q.sign[5] - sg[5]) < 1)) sg[5] += 1.1; // above the boards that hang there
    const u = { n, k: $('psKat').value, s: sg.map((v) => +v.toFixed(2)), st: L.street };
    save.usul = save.usul.filter((q) => Math.hypot(q.s[0] - u.s[0], q.s[1] - u.s[1]) > 5); save.usul.push(u); save.usul = save.usul.slice(-12); persist(); tempat.dropMine(u.s); add(u);
  }
  const api = {
    open(p = null, jenis = p ? 'klaim' : 'baru') {
      d.releaseInput(); about = p; spot = wall(P.pos.x, P.pos.z); $('psJenis').value = jenis; if (p) { $('psNama').value = p.name; $('psKat').value = p.cat; } else if (!$('psNama').value) $('psKat').value = 'belanja';
      if (p?.sign) { const w = wall(p.x, p.z); if (w) spot = w; } refresh(); show('pasang');
    },
    restore() { for (const u of save.usul) add(u); }, wall, text, get spot() { return spot; }
  };
  for (const id of ['psJenis', 'psNama', 'psKat', 'psWa', 'psNote']) $(id).addEventListener('input', refresh);
  $('psJenis').addEventListener('change', () => { if ($('psJenis').value === 'pindah') { spot = wall(P.pos.x, P.pos.z); refresh(); } });
  $('psLihat').onclick = () => { preview(); show('pasang', false); toast('Papannya sudah terpasang di bangunan ini. Baru kelihatan di HP/laptop kamu sampai admin menyetujui.', 5200); };
  $('psGo').addEventListener('click', (e) => { if ($('psGo').classList.contains('off')) { e.preventDefault(); toast('Isi nama tokonya dulu.', 2500); return; } if (spot && $('psJenis').value !== 'tutup' && !(about && $('psJenis').value === 'klaim')) preview(); });
  $('psGps').onclick = () => {
    if (!navigator.geolocation) { toast('HP ini tidak bisa memberi lokasi.', 3000); return; }
    $('psGps').disabled = true; $('psGps').textContent = 'Mencari lokasi…'; const done = () => { $('psGps').disabled = false; $('psGps').textContent = 'Pakai lokasi HP saya (GPS)'; };
    navigator.geolocation.getCurrentPosition(async (g) => {
      const [x, z] = d.latLonToGame(g.coords.latitude, g.coords.longitude);
      if (!d.inCity(x, z)) { done(); toast('Lokasimu sekarang di luar Kota Kediri.', 3500); return; }
      await d.teleport(x, z); spot = wall(P.pos.x, P.pos.z, 30); refresh(); done(); toast(`Ketemu, ketelitian GPS sekitar ${Math.round(g.coords.accuracy)} m. Cek lagi bangunannya.`, 4000);
    }, () => { done(); toast('Izin lokasi belum diberikan. Kamu tetap bisa jalan sendiri ke depan tokomu.', 4000); }, { enableHighAccuracy: true, timeout: 12000 });
  };
  return api;
}
