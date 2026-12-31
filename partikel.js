/* =========================================================
   Dolan Kediri - partikel: debu, uap, cipratan air, daun gugur, hujan, dan garis laju.
   Semua gerak dihitung di vertex shader dari waktu lahir dan benih. CPU hanya menulis satu butir waktu butir itu lahir.
   Paling banyak empat panggilan gambar: butir, daun, hujan, garis. Yang tidak terpakai tidak digambar.
   ========================================================= */
import * as THREE from 'three';
import { bukit } from './bukit.js?v=1.13.0';
import { CAHAYA } from './cahaya.js?v=1.13.0';
const { PI, sin, cos, min, max, floor, sqrt, random } = Math, clamp = (v, a, b) => max(a, min(b, v));

/* ---------- cuaca: ikut jam sungguhan, jadi semua pemain melihat hujan yang sama ----------
   Tiap 10 menit ada 30% kemungkinan hujan selama 3-6 menit: sekitar 13% waktu. Pengacaknya bilangan bulat supaya sama di semua browser. */
const acak = (n) => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
export function cuaca(ms) { // 0 kering sampai 1 deras, naik dan turun selama 20 detik
  const s = ms / 1000, i = floor(s / 600), d = s - i * 600; if (acak(i * 4 + 1) > 0.3) return 0;
  const lama = 180 + 180 * acak(i * 4 + 2), mulai = acak(i * 4 + 3) * (600 - lama);
  return clamp(min(d - mulai, mulai + lama - d) / 20, 0, 1) * (0.35 + 0.65 * acak(i * 4 + 4));
}

const BUTIR = 300, DAUN = 46, HUJAN = 1400, GARIS = 26, LEBAR = 13; // LEBAR = jumlah angka per butir
const KOTAK = new THREE.Vector3(26, 16, 26), ANGIN = new THREE.Vector3(2.4, -15, 1.1); // kotak hujan di depan kamera, kecepatan jatuh m/detik

export function createPartikel({ scene, camera, P, tanah }) { // tanah(x, z) = tinggi tempat air jatuh, null kalau di atap
  const H = {}, { uWaktu, uHujan, uMalam } = CAHAYA, COL = new THREE.Color(), arah = new THREE.Vector3();
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bidang = (n) => { const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = n; return g; };
  const benih = (n) => { const g = bidang(n); g.setAttribute('aBenih', new THREE.InstancedBufferAttribute(new Float32Array(n * 3).map(random), 3)); return g; };
  function pasang(g, uniforms, vs, fs, urut, o = {}) {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...uniforms }, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o,
      vertexShader: `#include <common>\n#include <fog_pars_vertex>\nvarying vec2 vT; varying vec4 vWarna; ${vs}`, fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nvarying vec2 vT; varying vec4 vWarna; ${fs}` }));
    m.frustumCulled = false; m.userData.noShadow = m.userData.keep = true; m.renderOrder = urut; scene.add(m); return m;
  }
  const WARNA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n', LENYAP = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0);';

  /* ---------- butir: 0 debu dan uap, 1 tetes air yang jatuh lagi, 2 riak mendatar ---------- */
  const isi = new Float32Array(BUTIR * LEBAR), gb = bidang(BUTIR), buf = new THREE.InstancedInterleavedBuffer(isi, LEBAR); let nomor = 0, akhir = 0;
  for (let i = 0; i < BUTIR; i++) { isi[i * LEBAR + 3] = -99; isi[i * LEBAR + 7] = 1; }
  [['aLahir', 4, 0], ['aGerak', 4, 4], ['aWarna', 4, 8], ['aJenis', 1, 12]].forEach(([n, k, a]) => gb.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, k, a)));
  const butir = pasang(gb, { uWaktu, uMalam }, `attribute vec4 aLahir, aGerak, aWarna; attribute float aJenis; uniform float uWaktu, uMalam; varying float vJenis;
    void main() {
      float t = uWaktu - aLahir.w, k = t / aGerak.w, s = aWarna.w, a; vT = position.xy; vJenis = aJenis; if (t < 0.0 || k >= 1.0) { ${LENYAP} return; }
      vec3 p = aLahir.xyz + aGerak.xyz * t;
      if (aJenis < 0.5) { s *= 1.35 * (0.5 + k * 1.3) * sin(PI * min(1.0, k * 0.9 + 0.1)); a = 0.5; }
      else if (aJenis < 1.5) { p.y -= 4.9 * t * t; s *= 1.0 - 0.4 * k; a = 0.85 * (1.0 - k * k); }
      else { s *= 0.2 + 0.8 * k; a = 0.55 * (1.0 - k); p.xz += position.xy * s; }
      vec4 mvPosition = viewMatrix * vec4(p, 1.0); if (aJenis < 1.5) mvPosition.xy += position.xy * s; if (aJenis < 0.5) mvPosition.yz += s * vec2(0.55, 0.8); // debu duduk di atas tanah, tidak terpotong
      gl_Position = projectionMatrix * mvPosition; vWarna = vec4(aWarna.rgb * mix(vec3(1.0), vec3(0.3, 0.34, 0.5), uMalam), a);
      #include <fog_vertex>
    }`, `varying float vJenis;
    void main() {
      float r = length(vT), a = vJenis < 0.5 ? smoothstep(1.0, 0.25, r) : vJenis < 1.5 ? smoothstep(1.0, 0.6, r) : smoothstep(0.55, 0.8, r) * smoothstep(1.0, 0.85, r);
      gl_FragColor = vec4(vWarna.rgb, vWarna.a * a); ${WARNA}
    }`, 2);
  function lahir(jenis, x, y, z, vx, vy, vz, umur, s) { // warnanya diambil dari COL
    const a = nomor * LEBAR, r = buf.updateRanges.at(-1); nomor = (nomor + 1) % BUTIR; akhir = max(akhir, uWaktu.value + umur);
    isi.set([x, y, z, uWaktu.value, vx, vy, vz, umur, COL.r, COL.g, COL.b, s, jenis], a);
    if (r && r.start + r.count === a) r.count += LEBAR; else buf.addUpdateRange(a, LEBAR); buf.needsUpdate = true;
  }
  // y debu dihitung dari tanah, y cipratan dan riak adalah tinggi sebenarnya
  H.puff = (x, y, z, s = 0.2, c = '#f3e6cc', vy = 0.5, l = 0.7) => { COL.set(c); lahir(0, x, y + bukit(x, z), z, (random() - 0.5) * 0.6 + 0.25, vy, (random() - 0.5) * 0.6, l, s); };
  H.cipratan = (x, y, z, kuat = 1) => {
    COL.set('#eefafd'); for (let i = 0, n = (CAHAYA.hemat ? 2 : 4) + kuat * (CAHAYA.hemat ? 4 : 9); i < n; i++) { const a = random() * 2 * PI, v = (0.5 + random()) * (0.6 + kuat), vy = (1.4 + random() * 1.8) * sqrt(0.35 + kuat); lahir(1, x + sin(a) * 0.15, y, z + cos(a) * 0.15, sin(a) * v, vy, cos(a) * v, vy / 4.9, 0.03 + random() * 0.04); }
  };

  /* ---------- daun gugur: tiap daun jatuh, rebah sebentar, lalu mulai lagi di tempat lain; letaknya digulung di sekitar pemain ---------- */
  const uKaki = { value: new THREE.Vector3() }, uLereng = { value: new THREE.Vector2() };
  const daun = pasang(benih(DAUN), { uWaktu, uMalam, uKaki, uLereng }, `attribute vec3 aBenih; uniform float uWaktu, uMalam; uniform vec3 uKaki; uniform vec2 uLereng;
    void main() {
      float h = 3.0 + 4.0 * aBenih.x, jatuh = h / 0.55, T = jatuh + 2.0 + 4.0 * aBenih.y, u = uWaktu / T + aBenih.z, n = floor(u), t = (u - n) * T, s = min(t, jatuh), a = s * 2.4 + aBenih.y * 9.0; vT = position.xy;
      vec2 q = fract(sin(vec2(n + aBenih.x * 91.0, n * 1.7 + aBenih.y * 57.0) * 12.9898) * 43758.5453) * 40.0 + vec2(0.7 * s - 0.6 * cos(a * 0.7), 0.3 * sin(a * 0.8)); q = mod(q - uKaki.xz + 20.0, 40.0) - 20.0;
      vec3 g = vec3(position.x * 0.09, position.y * 0.055, 0.0), nr = vec3(0.0, 0.0, 1.0); float x = -PI / 2.0, y = a * 0.7; if (t < jatuh) x = a;
      mat3 R = mat3(cos(y), 0.0, -sin(y), 0.0, 1.0, 0.0, sin(y), 0.0, cos(y)) * mat3(1.0, 0.0, 0.0, 0.0, cos(x), sin(x), 0.0, -sin(x), cos(x)); g = R * g; nr = R * nr;
      g *= smoothstep(0.0, 0.5, t) * smoothstep(T, T - 0.7, t) * smoothstep(20.0, 18.5, max(abs(q.x), abs(q.y)));
      vec3 p = vec3(uKaki.x + q.x, uKaki.y + dot(q, uLereng) + 0.04 + max(0.0, h - 0.55 * s + 0.1 * sin(a) * step(t, jatuh)), uKaki.z + q.y) + g;
      float w = floor(aBenih.z * 4.0); vec3 c = w < 1.0 ? vec3(0.333, 0.584, 0.078) : w < 2.0 ? vec3(0.687, 0.456, 0.045) : w < 3.0 ? vec3(0.584, 0.254, 0.042) : vec3(0.212, 0.451, 0.084);
      vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; vWarna = vec4(c * (0.75 + 0.4 * abs(nr.y)) * mix(vec3(1.0), vec3(0.22, 0.26, 0.45), uMalam), 1.0);
      #include <fog_vertex>
    }`, `void main() { if (abs(vT.y) > 1.0 - vT.x * vT.x) discard; gl_FragColor = vWarna; ${WARNA} }`, 1);

  /* ---------- hujan: garis-garis yang digulung di dalam kotak di depan kamera ---------- */
  const uPusat = { value: new THREE.Vector3() }, uGeser = { value: new THREE.Vector3() }; let riak = 0;
  const hujan = pasang(benih(HUJAN), { uHujan, uPusat, uGeser, uKotak: { value: KOTAK }, uJatuh: { value: ANGIN.clone().normalize() } }, `attribute vec3 aBenih; uniform vec3 uPusat, uGeser, uKotak, uJatuh; uniform float uHujan;
    void main() {
      vT = position.xy; vec3 p = mod(aBenih * uKotak + uGeser - uPusat, uKotak) - 0.5 * uKotak + uPusat, k = cameraPosition - p; float j = length(k);
      p += uJatuh * position.y * (0.35 + 0.35 * aBenih.y) + normalize(cross(uJatuh, k)) * position.x * j / projectionMatrix[1][1] * 0.003; // tebalnya tetap sekitar 2 piksel di jarak berapa pun
      vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; vWarna = vec4(0.0, 0.0, 0.0, smoothstep(1.0, 4.0, j) * (0.35 + 0.3 * uHujan));
      #include <fog_vertex>
    }`, 'void main() { gl_FragColor = vec4(mix(fogColor, vec3(1.0), 0.5), vWarna.a * (1.0 - abs(vT.x)) * smoothstep(1.0, 0.0, abs(vT.y))); }', 3);

  /* ---------- garis laju di tepi layar ---------- */
  const uCepat = { value: 0 };
  const garis = pasang(benih(GARIS), { uWaktu, uCepat }, `attribute vec3 aBenih; uniform float uWaktu, uCepat;
    void main() {
      float f = uWaktu * (1.6 + aBenih.y) + aBenih.z, n = floor(f), a = 6.2832 * fract(aBenih.x + n * 0.618), asp = projectionMatrix[1][1] / projectionMatrix[0][0]; f -= n; vT = position.xy;
      vec2 q = vec2(cos(a) * asp, sin(a)) * (0.88 + 0.45 * f), d = normalize(q); q += d * position.y * (0.08 + 0.1 * aBenih.y) + vec2(-d.y, d.x) * position.x * 0.0035;
      gl_Position = vec4(q.x / asp, q.y, 0.0, 1.0); vWarna = vec4(1.0, 1.0, 1.0, 0.3 * uCepat * sin(PI * f));
    }`, 'void main() { gl_FragColor = vec4(vWarna.rgb, vWarna.a * (1.0 - abs(vT.x)) * (1.0 - abs(vT.y))); }', 9, { fog: false, depthTest: false });

  let paksa = null; H.hujan = (v = null) => { paksa = v; }; // uji: hujan(1) deras, hujan(0) kering, hujan() kembali ke jadwal
  H.cuaca = () => paksa ?? cuaca(Date.now());
  H.fov = () => uCepat.value * 4; // derajat tambahan
  // v = laju kendaraan pemain (m/detik), puncak = laju tertingginya. Dipanggil sesudah kamera ditempatkan, hanya kalau kota digambar
  H.update = (dt, v, puncak) => {
    const x = P.pos.x, z = P.pos.z, y = bukit(x, z), hemat = CAHAYA.hemat, deras = uHujan.value;
    uKaki.value.set(x, min(y, P.pos.y), z); if (y) uLereng.value.set((bukit(x + 6, z) - bukit(x - 6, z)) / 12, (bukit(x, z + 6) - bukit(x, z - 6)) / 12); else uLereng.value.set(0, 0);
    daun.geometry.instanceCount = hemat ? DAUN / 2 - 3 : DAUN;
    hujan.visible = deras > 0.01;
    if (hujan.visible) {
      hujan.geometry.instanceCount = HUJAN * (hemat ? 0.5 : 1) * sqrt(deras) | 0; uPusat.value.copy(camera.position).addScaledVector(camera.getWorldDirection(arah), 10);
      for (const k of ['x', 'y', 'z']) uGeser.value[k] = (uGeser.value[k] + ANGIN[k] * dt) % KOTAK[k];
      if (!hemat) for (riak += 200 * deras * dt; riak > 1; riak--) { const r = 12 * sqrt(random()), a = random() * 2 * PI, rx = x + sin(a) * r, rz = z + cos(a) * r, ry = tanah(rx, rz); if (ry != null) { COL.set('#ffffff'); lahir(2, rx, ry + 0.03, rz, 0, 0, 0, 0.45, 0.12 + random() * 0.14); } }
    }
    const k = tenang ? 0 : clamp((v / puncak - 0.7) / 0.25, 0, 1) * clamp((v - 10) / 12, 0, 1); // kendaraan pelan tidak pernah bergaris
    uCepat.value += (k - uCepat.value) * min(1, 2.5 * dt); if (!k && uCepat.value < 0.005) uCepat.value = 0;
    garis.visible = !hemat && uCepat.value > 0.02; butir.visible = akhir > uWaktu.value;
  };
  return H;
}
