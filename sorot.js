/* =========================================================
   Dolan Kediri - sorot: cahaya lampu depan di aspal saat gelap.
   Semua kendaraan yang menyala digambar sekali jalan (InstancedMesh), jadi jalan yang ramai tetap ringan.
   ========================================================= */
export function createSorot({ THREE, scene, canvasTex, tanah }) {
  const N = 48, tex = canvasTex(64, 128, (g, w, h) => { // atas gambar = jauh di depan
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const d = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = 1 - (y + 0.5) / h, u = ((x + 0.5) / w - 0.5) * 2, lebar = 0.34 + 0.6 * t, s = Math.max(0, 1 - (u / lebar) ** 2), a = s * s * Math.min(1, t / 0.1) * (1 - t) ** 1.3, i = (y * w + x) * 4;
      d.data[i] = 255 * a; d.data[i + 1] = 236 * a; d.data[i + 2] = 190 * a;
    }
    g.putImageData(d, 0, 0);
  });
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI); // memanjang ke +z dari titik nol
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mat.userData.solid = true;
  const m = new THREE.InstancedMesh(geo, mat, N); m.count = 0; m.frustumCulled = false; m.renderOrder = 2; m.userData.noShadow = true; m.visible = false; scene.add(m);
  const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), M = new THREE.Matrix4(); let n = 0;
  return {
    mesh: m,
    mulai() { n = 0; },
    // x, z, h = letak dan hadap; depan = jarak titik tengah ke moncong; mobil = dua lampu, sorotnya lebih lebar
    tambah(x, z, h, depan, mobil) {
      if (n >= N) return; const a = Math.sin(h), b = Math.cos(h); p.set(x + a * depan, 0, z + b * depan); p.y = Math.max(tanah(p.x, p.z), tanah(x, z)) + 0.03;
      m.setMatrixAt(n++, M.compose(p, q.setFromAxisAngle(Y, h), s.set(mobil ? 5.2 : 3, 1, mobil ? 12 : 8)));
    },
    selesai(malam) { m.count = n; m.visible = n > 0 && malam > 0.02; if (m.visible) { mat.opacity = malam * 0.6; m.instanceMatrix.needsUpdate = true; } },
  };
}
