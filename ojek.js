/* =========================================================
   Ojek Dolan: pemain dibonceng beberapa detik menyusuri jalan terdekat, layar memudar, lalu turun di tepi jalan tujuan.
   Ongkosnya sudah dipotong server sebelum adegan ini dimulai (hp.js).
   ========================================================= */
import { JENIS } from './wahana.js?v=1.13.0';
import { animChar, MIRING } from './gerak.js?v=1.13.0';
import { jalankan } from './mobil.js?v=1.13.0';

export function createOjek(d) {
  const { $, P, player, camera, scene } = d, J = JENIS.motor, O = { on: false };
  let motor = null, abang = null, ag = null, v = 0, h = 0, t = 0, sisa = 0, selesai = null;
  const beda = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
  function siapkan() {
    if (motor) return;
    motor = J.buat('#1f8f86'); scene.add(motor); abang = d.makeChar(); abang.kerja = ['ojek', 0]; d.applyLook(abang, { topi: 'helm_batok' }); scene.add(abang.group);
  }
  // tepi kiri jalan yang paling dekat dari sebuah titik, menghadap ke arah tujuan kalau jalannya dua arah
  function ambilJalan(x, z, tx, tz) {
    let best = null;
    for (const e of d.edgesNear(6, 0, 260, x, z)) {
      if (e.L < 8) continue; const from = e.one < 0 ? e.b : e.a, a = { e, from, s: 0 }, [ax, az, ah] = d.agentPos(a), s = Math.min(e.L - 2, Math.max(2, (x - ax) * Math.sin(ah) + (z - az) * Math.cos(ah)));
      const D = Math.hypot(ax + Math.sin(ah) * s - x, az + Math.cos(ah) * s - z); if (!best || D < best.D) best = { D, a: { e, from, s }, h: ah };
    }
    if (!best) return null; const a = best.a;
    if (!a.e.one && Math.sin(best.h) * (tx - x) + Math.cos(best.h) * (tz - z) < 0) { a.from = a.e.b; a.s = a.e.L - a.s; }
    return a;
  }
  const lurus = (opsi, simpul) => opsi.reduce((b, e) => { const s = Math.abs(beda(d.agentPos({ e, from: simpul, s: 0 })[2], h)); return s < b[1] ? [e, s] : b; }, [opsi[0], 9])[0];
  function jalan(dt, laju) {
    let [x, z, ah] = d.agentPos(ag, ag.e.w / 2 - 1.1); const depan = d.terhalang(x, z, h) ? 0 : laju;
    v += Math.max(-9 * dt, Math.min(4 * dt, depan - v)); d.advance(ag, v * dt, 6, lurus); [x, z, ah] = d.agentPos(ag, ag.e.w / 2 - 1.1);
    const k = Math.min(1, 6 * dt); h += beda(ah, h) * k; const g = motor.position; g.x += (x - g.x) * Math.min(1, 10 * dt); g.z += (z - g.z) * Math.min(1, 10 * dt); g.y = d.groundY(g.x, g.z);
    pasang(dt);
  }
  function pasang(dt) {
    const g = motor.position; motor.rotation.set(0, h, 0); motor.userData.gerak?.(dt, v, true); jalankan(motor, dt, v, h); const kk = d.tumpu(motor, 'motor', v, dt); motor.rotateZ(-MIRING * kk);
    d.dudukkan(abang.group, g.x, g.y, g.z, h, J.duduk); abang.group.rotateZ(-MIRING * kk); animChar(abang, 0, dt, 'ride', J.naik.supir, 0, motor.userData.jalan, kk);
    if (O.on) { d.dudukkan(player.group, g.x, g.y, g.z, h, J.bonceng); player.group.rotateZ(-MIRING * kk); animChar(player, 0, dt, 'ride', J.naik.bonceng); P.pos.set(g.x, g.y, g.z); P.heading = h; }
  }
  let helmDulu = null; const helm = (on) => { if (on) helmDulu = player.pinjam || null; player.pinjam = on ? 'helm_pinjam' : helmDulu; d.pakaian(); }; // penumpang dipinjami helm; helm dari Pak Polisi tetap dipakai sesudahnya
  const taruh = () => { const [x, z, ah] = d.agentPos(ag, ag.e.w / 2 - 1.1); h = ah; v = 0; motor.position.set(x, d.groundY(x, z), z); };
  O.bisa = () => (O.on ? 'Ojeknya masih jalan.' : d.sibuk() ? 'Selesaikan atau batalkan misimu dulu, baru naik ojek.' : d.dikejar() ? 'Lagi dikejar begini, abang ojeknya tidak mau berhenti.' : P.onBike ? 'Turun dulu dari kendaraanmu.' : d.diAir() ? 'Ojeknya tidak bisa menjemput di air. Naik ke darat dulu.' : '');
  O.antar = async (tx, tz, nama) => {
    if (O.on) return; O.on = true; sisa = 0; siapkan(); d.penanda(false); P.speed = 0; $('cineCard').innerHTML = ''; $('cineCard').classList.add('off'); $('cineCap').textContent = ''; $('cineCap').classList.remove('on');
    $('cine').classList.remove('hidden'); $('hud').classList.add('cineHide'); $('cineFade').classList.add('on'); await tunggu(480);
    try {
      ag = ambilJalan(P.pos.x, P.pos.z, tx, tz); motor.visible = abang.group.visible = !!ag;
      if (ag) {
        helm(true); taruh(); v = 3; t = 0; pasang(1); $('cineCap').innerHTML = `Ojek Dolan<small>Ke ${d.esc(nama)}</small>`; $('cineCap').classList.add('on'); $('cineFade').classList.remove('on');
        await new Promise((r) => { selesai = r; setTimeout(r, 4200); }); selesai = null; $('cineFade').classList.add('on'); await tunggu(480);
      }
      ag = null; helm(false); await d.turun(tx, tz); // turun di tepi jalan terdekat dari tujuan
      ag = ambilJalan(P.pos.x, P.pos.z, tx, tz); motor.visible = abang.group.visible = !!ag;
      if (ag) { taruh(); P.heading = d.cam.yaw = Math.atan2(motor.position.x - P.pos.x, motor.position.z - P.pos.z); sisa = 9; }
    } finally {
      O.on = false; $('cineCap').classList.remove('on'); $('cineFade').classList.remove('on'); $('cine').classList.add('hidden'); $('hud').classList.remove('cineHide'); d.penanda(true);
      if (ag) { if (Math.hypot(motor.position.x - P.pos.x, motor.position.z - P.pos.z) < 40) d.showEmote(abang, 0); }
    }
    d.toast(`Abang ojek: "Sampai di ${nama}. Monggo, hati-hati."`, 3500);
  };
  O.lewati = () => selesai?.();
  O.update = (dt) => {
    if (O.on && ag) { // menggantikan kamera biasa selama adegan
      t += dt; jalan(dt, 9); const g = motor.position, a = h + 2.5 - t * 0.12, D = 6.2;
      camera.position.set(g.x + Math.sin(a) * D, g.y + 2.5, g.z + Math.cos(a) * D); camera.lookAt(g.x + Math.sin(h) * 0.8, g.y + 1.2, g.z + Math.cos(h) * 0.8);
    } else if (sisa > 0) { // abangnya pamit, lalu jalan lagi
      sisa -= dt; jalan(dt, sisa > 6 ? 0 : 8); d.emotePose(abang, dt); if (sisa <= 0) motor.visible = abang.group.visible = false;
    }
  };
  return O;
}
