/* =========================================================
   Dolan Kediri - langit: warna ufuk ke atas, matahari, bulan, bintang, awan, sinar pagi dan sore.
   Semua dihitung di satu shader pada bola langit, digambar sesudah kota supaya bagian yang tertutup rumah tidak ikut dihitung.
   Modul ini juga satu-satunya yang menulis warna kabut, cahaya, arah bayangan, dan warna di CAHAYA.
   ========================================================= */
import * as THREE from 'three';
import { CAHAYA } from './cahaya.js?v=1.13.0';

const JAM = [ // jam, terang langit, warnanya, terang matahari, warnanya, langit atas, ufuk (= kabut), awan terang, awan gelap, malam
  [0, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#081a58', '#4a5a8c', '#5a6a9e', '#2c3b70', 1], [4.6, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#152866', '#53639a', '#6c78ac', '#36447c', 1],
  [5.8, 1.35, '#ffd9c9', 1.3, '#ffb98a', '#6f8fd2', '#f0cdbb', '#ffe0c8', '#b79ab4', 0.25], [7, 1.65, '#eef4ff', 2.4, '#ffdca6', '#3d9edb', '#d6e8e8', '#ffffff', '#c3d6e4', 0],
  [15.5, 1.7, '#e6f3ff', 2.6, '#ffe2b0', '#3d9edb', '#cfe6ea', '#ffffff', '#bdd2e0', 0], [17, 1.5, '#ffe3c4', 2.3, '#ffbd78', '#5b9bd6', '#f3d9bd', '#fff0d8', '#d0b4b4', 0.05],
  [18, 1.25, '#e8b8c4', 1.1, '#ff9a6a', '#5450a4', '#d9a3a6', '#ffb89a', '#86689a', 0.6], [19, 1.5, '#a0b0ea', 0.7, '#a9bdf5', '#122566', '#55659c', '#66739f', '#333f74', 1], [24, 1.5, '#9fb0ea', 0.7, '#a9bdf5', '#081a58', '#4a5a8c', '#5a6a9e', '#2c3b70', 1]];
const JUMLAH_SINAR = 6;

export function createLangit({ skyGroup, hemi, dir, fog, SUN, NORTH, WEST, minute }) {
  const { clamp, lerp, smoothstep } = THREE.MathUtils, col = (c) => ({ value: new THREE.Color(c) });
  const U = { uAtas: CAHAYA.uAtas, uUfuk: CAHAYA.uUfuk, uMatahari: CAHAYA.uMatahari, uWarnaMatahari: CAHAYA.uWarnaMatahari, uMalam: CAHAYA.uMalam, uHujan: CAHAYA.uHujan, uWaktu: CAHAYA.uWaktu,
    uPijar: { value: 0 }, uRinci: { value: 1 }, uGeser: { value: new THREE.Vector2(Math.random(), Math.random()) }, uAwanT: col('#ffffff'), uAwanG: col('#bdd2e0'), tAwan: { value: gumpal() } };
  const bola = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false,
    // z = w: langit selalu di titik terjauh, jadi tidak pernah menutupi tanah atau bukit yang lebih jauh dari bolanya
    vertexShader: 'varying vec3 vArah; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vArah = p.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * p; gl_Position.z = gl_Position.w; }',
    fragmentShader: `
      uniform vec3 uAtas, uUfuk, uMatahari, uWarnaMatahari, uAwanT, uAwanG; uniform float uMalam, uHujan, uWaktu, uPijar, uRinci; uniform vec2 uGeser; uniform sampler2D tAwan; varying vec3 vArah;
      void main() {
        vec3 d = normalize(vArah); float y = max(d.y, 0.0), naik = smoothstep(0.0, 0.12, y);
        // tebal udara: di ufuk tepat warna kabut, makin ke atas makin biru; landai di ufuk supaya rumah jauh tidak bergaris
        vec3 c = mix(uUfuk, uAtas, 1.0 - exp(-2.8 * y * y / (y + 0.06)));
        vec3 s = d - uMatahari; float q = dot(s, s), cerah = 1.0 - uHujan;
        float pijar = uPijar / ((1.0 + 4.0 * q) * (1.0 + 4.0 * q)) + 0.22 * cerah / (1.0 + 90.0 * q);
        c = mix(c, uWarnaMatahari, min(pijar, 0.85) * naik * (1.0 - 0.75 * uMalam));
        float tutup = 0.0; vec3 awan = uAwanT;
        if (uRinci > 0.5) {
          vec2 p = d.xz / (y + 0.3) * 0.3; float a = texture2D(tAwan, p + uGeser).r, b = texture2D(tAwan, p * 3.0 + uGeser * 2.0).g;
          float batas = mix(0.53, 0.2, uHujan), n = a * 0.78 + b * 0.22;
          tutup = smoothstep(batas, batas + 0.13, n) * smoothstep(0.03, 0.2, y) * mix(0.94, 0.8, uHujan);
          // cuplikan ketiga sedikit ke atas dan ke arah matahari: kalau di sana lebih tebal, titik ini kena bayang awannya sendiri
          float atas = texture2D(tAwan, p * 0.93 + uMatahari.xz * 0.012 + uGeser).r;
          awan = mix(uAwanG, uAwanT, clamp(0.62 + (a - atas) * 3.2 - (n - batas) * 0.5 + b * 0.2, 0.0, 1.0));
          awan = mix(awan, uWarnaMatahari, 0.35 * cerah * (1.0 - uMalam) / (1.0 + 14.0 * q));
          if (uMalam > 0.3) { // bintang: satu calon per petak arah
            vec3 k = d * 46.0, i = floor(k), f = fract(k) - 0.5, h = fract(sin(vec3(dot(i, vec3(12.9, 78.2, 37.7)), dot(i, vec3(39.3, 11.1, 83.1)), dot(i, vec3(73.1, 52.2, 9.1)))) * 43758.5);
            f -= (h - 0.5) * 0.6; c += vec3(1.0, 0.96, 0.86) * step(0.45, h.x) * smoothstep(0.075 + 0.05 * h.y, 0.02, length(f)) * (uMalam - 0.3) * 1.2 * smoothstep(0.05, 0.3, y) * cerah * (0.75 + 0.25 * sin(uWaktu * 2.0 + h.z * 40.0));
          }
        }
        // piringan: matahari putih hangat, bulan pucat dengan bercak
        float r = mix(0.00155, 0.0011, uMalam), piring = smoothstep(r * 1.12, r * 0.92, q) * smoothstep(0.0, 0.03, d.y) * cerah;
        vec3 bulan = vec3(0.93, 0.9, 0.78) * (0.8 + 0.2 * smoothstep(0.3, 0.6, texture2D(tAwan, vec2(s.x * uMatahari.z - s.z * uMatahari.x, s.y) * 5.0 + 0.3).r));
        c = mix(c, mix(mix(vec3(1.0, 0.97, 0.85), uWarnaMatahari, 0.3), bulan, step(0.5, uMalam)), piring * smoothstep(0.0, 0.25, max(uWarnaMatahari.r, uWarnaMatahari.b)));
        gl_FragColor = vec4(mix(c, awan, tutup * (1.0 - 0.6 * piring * uMalam)), 1.0); // bulan tembus awan tipis
        #include <colorspace_fragment>
      }` }));
  bola.renderOrder = 1; bola.frustumCulled = false; skyGroup.add(bola);

  // sinar: kipas tipis dari arah matahari, 120 m di depan kamera, jadi selalu di belakang pemain dan tertutup rumah yang dekat
  const sinar = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { uWarna: col('#000000') }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute float terang; varying float vT; void main() { vT = terang; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uWarna; varying float vT; void main() { gl_FragColor = vec4(uWarna * vT * vT, 1.0); }' }));
  { const p = [], w = []; for (let i = 0; i < JUMLAH_SINAR; i++) { const a = -Math.PI / 2 + (i - (JUMLAH_SINAR - 1) / 2) * 0.36 + Math.sin(i * 7) * 0.1, l = 0.11 + 0.05 * Math.sin(i * 5 + 1), k = 0.8 + 0.2 * Math.sin(i * 3), t = (b, r) => [Math.cos(b) * r, Math.sin(b) * r, 0];
    // tiap sinar: terang di tengah, habis di kedua sisi dan kedua ujungnya
    for (const s of [-1, 1]) for (const [r0, r1, k0, k1] of [[10, 34, 0, k], [34, 100, k, 0]]) { const A = t(a, r0), B = t(a, r1), C = t(a + s * l, r0), D = t(a + s * l, r1); p.push(...A, ...C, ...B, ...C, ...D, ...B); w.push(k0, 0, k1, 0, 0, k1); } }
    sinar.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sinar.geometry.setAttribute('terang', new THREE.Float32BufferAttribute(w, 1)); }
  sinar.visible = false; sinar.frustumCulled = false; skyGroup.add(sinar);

  const c1 = new THREE.Color(), abu = new THREE.Color(), PUTIH = new THREE.Color('#ffffff'), v = CAHAYA.uMatahari.value; let tunggu = 0;
  // lintasan condong ke utara: a = 0 di timur, PI di barat; miring = tinggi puncaknya
  const lintasan = (out, a, miring) => { const x = -Math.cos(a), t = Math.sin(a), n = t * Math.cos(miring); return out.set(WEST[0] * x + NORTH[0] * n, t * Math.sin(miring), WEST[1] * x + NORTH[1] * n); };
  function hitung() {
    const menit = minute(), h = menit / 60, m = CAHAYA.uHujan.value; let i = 0; while (JAM[i + 1][0] <= h && i < JAM.length - 2) i++;
    const A = JAM[i], B = JAM[i + 1], k = clamp((h - A[0]) / (B[0] - A[0]), 0, 1), angka = (n) => lerp(A[n], B[n], k), warna = (out, n) => out.set(A[n]).lerp(c1.set(B[n]), k);
    CAHAYA.uMalam.value = angka(9); warna(CAHAYA.uAtas.value, 5); warna(CAHAYA.uUfuk.value, 6); warna(U.uAwanT.value, 7); warna(U.uAwanG.value, 8); warna(hemi.color, 2); warna(dir.color, 4);
    // matahari 5.45 sampai 17.45, bulan mengisi malamnya; di pergantian keduanya padam, jadi bayangan boleh pindah arah tanpa terlihat
    const siang = h > 5.33 && h < 18.1, sudut = (jam) => siang ? (jam - 5.75) / 12 * Math.PI : ((jam < 12 ? jam + 24 : jam) - 17.9) / 11.7 * Math.PI, miring = siang ? 0.98 : 0.75;
    lintasan(v, sudut(h), miring); const terang = siang ? smoothstep(v.y, -0.1, 0.05) : smoothstep(v.y, 0.03, 0.16);
    // mendung: semua ditarik ke abu-abu yang mengikuti terang jamnya, sinar matahari hampir padam
    const u = CAHAYA.uUfuk.value; abu.set('#a9b6bc').multiplyScalar(0.25 + 0.6 * (u.r * 0.3 + u.g * 0.6 + u.b * 0.1) / 0.74);
    if (m) { u.lerp(abu, m * 0.85); CAHAYA.uAtas.value.lerp(abu, m * 0.8).multiplyScalar(1 - 0.2 * m); U.uAwanT.value.lerp(abu, m * 0.75); U.uAwanG.value.lerp(abu, m * 0.75).multiplyScalar(1 - 0.35 * m); hemi.color.lerp(PUTIH, m * 0.4); }
    fog.color.copy(u); hemi.intensity = angka(1) * (1 - 0.12 * m); dir.intensity = angka(3) * terang * (1 - 0.75 * m); CAHAYA.uWarnaMatahari.value.copy(dir.color).multiplyScalar(terang * (1 - 0.9 * m) * (siang ? 1 : 0.6));
    U.uPijar.value = siang ? (0.04 + 0.62 * (1 - smoothstep(v.y, 0.05, 0.36))) * (1 - m) : 0.1;
    // arah bayangan ikut lintasan yang sama, dibulatkan per menit permainan (0,25 derajat) dan tidak pernah lebih rendah dari 35 derajat
    lintasan(SUN, sudut(Math.floor(menit) / 60), miring); const datar = Math.hypot(SUN.x, SUN.z), y = Math.max(SUN.y, 0.5736), s = Math.sqrt(1 - y * y) / datar; SUN.set(SUN.x * s, y, SUN.z * s);
    const kuat = siang && !CAHAYA.hemat ? smoothstep(v.y, 0.1, 0.2) * (1 - smoothstep(v.y, 0.34, 0.46)) * (1 - m) : 0;
    if (sinar.visible = kuat > 0.01) { sinar.position.copy(v).multiplyScalar(120); sinar.rotation.y = Math.atan2(v.x, v.z); sinar.material.uniforms.uWarna.value.copy(CAHAYA.uWarnaMatahari.value).multiplyScalar(kuat * 0.2); }
  }
  return { update(dt) {
    U.uRinci.value = CAHAYA.hemat ? 0 : 1; const g = U.uGeser.value; g.x = (g.x + dt * 0.0007) % 1; g.y = (g.y + dt * 0.0003) % 1;
    if ((tunggu -= dt) < 0) { tunggu = 0.25; hitung(); }
  } };
}

// awan bergumpal yang bisa disambung ke segala arah: merah = gumpalan besar, hijau = gumpalan kecil untuk tepi
function gumpal(N = 128) {
  const sel = (n) => { const t = Array.from({ length: n * n }, () => [Math.random(), Math.random()]); return (x, y) => { // jarak ke titik terdekat, dibalik jadi bulatan
    const a = x * n, b = y * n, i = Math.floor(a), j = Math.floor(b); let m = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = t[(j + v + n) % n * n + (i + u + n) % n], X = i + u + q[0] - a, Y = j + v + q[1] - b; m = Math.min(m, X * X + Y * Y); } return Math.max(0, 1 - Math.sqrt(m)); }; };
  const a = sel(4), b = sel(8), c = sel(16), e = sel(6), f = sel(14), D = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { const X = x / N, Y = y / N; D[i] = 255 * (a(X, Y) * 0.55 + b(X, Y) * 0.3 + c(X, Y) * 0.15); D[i + 1] = 255 * (e(X, Y) * 0.6 + f(X, Y) * 0.4); D[i + 3] = 255; }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
