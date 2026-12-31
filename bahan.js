/* =========================================================
   Dolan Kediri - pantulan langit untuk air, kaca, cat mobil dan aspal basah. Langitnya dihitung dari warna di cahaya.js,
   bukan dari gambar: tidak ada peta lingkungan, tidak ada gambar kedua, tidak ada penerangan ulang.
   Bahan yang lewat tembus() di main.js memakai userData.olah, jadi lubang pandang kamera tetap ada; posisi titiknya vTb.
   ========================================================= */
import { CAHAYA } from './cahaya.js?v=1.13.0';
const uHemat = { get value() { return CAHAYA.hemat ? 1 : 0; } }; // three membaca .value tiap gambar, jadi ganti mode tanpa merakit ulang shader
const GLSL = `uniform vec3 uAtas, uUfuk, uMatahari, uWarnaMatahari; uniform float uHemat;
  vec3 langitKe(vec3 r) { return mix(uUfuk, uAtas, smoothstep(0.02, 0.7, r.y)); }
  float fresnel(float c, float f0) { float k = 1.0 - clamp(c, 0.0, 1.0); return f0 + (1.0 - f0) * k * k * k * k; }
  vec3 kilauKe(vec3 r, float tajam) { return uWarnaMatahari * pow(max(dot(r, uMatahari), 0.0), tajam); }
`;
/* Memasang langit bersama ke satu shader. `akhir` = GLSL yang mengubah outgoingLight sesudah penerangan, sebelum kabut. */
export function pantul(s, akhir, awal = '') {
  const { uAtas, uUfuk, uMatahari, uWarnaMatahari, uHujan, uWaktu } = CAHAYA; Object.assign(s.uniforms, { uAtas, uUfuk, uMatahari, uWarnaMatahari, uHujan, uWaktu, uHemat });
  s.fragmentShader = awal + GLSL + s.fragmentShader.replace('#include <opaque_fragment>', `{ ${akhir} }\n#include <opaque_fragment>`);
}
const pakai = (kunci, akhir, awal) => (m) => { m.userData.olah = (s) => pantul(s, akhir, awal); m.userData.kunci = kunci; return m; };

/* Sungai dan kolam: tiga gelombang; yang kecil hilang lebih dulu di kejauhan supaya tidak berkedip. Dilihat dari atas gelap dan dalam, dilihat mendatar memantulkan langit. */
export const air = pakai('air', `
  vec3 p = vTb - cameraPosition; float jauh = length(p); p /= jauh; vec3 n = vec3(0.0, 1.0, 0.0);
  if (uHemat < 0.5) {
    float besar = 1.0 - smoothstep(35.0, 130.0, jauh), kecil = 1.0 - smoothstep(18.0, 55.0, jauh); vec2 q = vTb.xz, a = q + 1.7 * sin(q.yx * 0.31 + uWaktu * 0.4) + 0.6 * sin(q.yx * vec2(0.9, -1.1) + uWaktu * 0.7); // dibengkokkan supaya tidak jadi garis lurus
    vec2 g = besar * 0.055 * (0.6 + 0.4 * sin(q.x * 0.21 - q.y * 0.17)) * (vec2(0.8, 0.6) * cos(dot(a, vec2(0.8, 0.6)) * 1.1 + uWaktu * 1.3) + vec2(-0.6, 0.8) * cos(dot(a, vec2(-0.6, 0.8)) * 1.6 - uWaktu * 1.5))
      + kecil * 0.06 * vec2(0.96, -0.28) * cos(dot(a, vec2(0.96, -0.28)) * 3.7 + uWaktu * 2.4 + 2.0 * sin(q.y * 1.3));
    n = normalize(vec3(g.x, 1.0, g.y));
  }
  float f = fresnel(-dot(p, n), 0.08); vec3 r = reflect(p, n); r.y = abs(r.y);
  outgoingLight = mix(outgoingLight * vec3(0.62, 0.8, 0.82), langitKe(r), min(f, 0.55));
  if (uHemat < 0.5) outgoingLight += kilauKe(r, 700.0) * 1.4;`, 'uniform float uWaktu;\n');

/* Kaca jendela: peta lampu malam sudah dibaca shader (emissiveColor), dan hanya jendela yang tidak hitam di situ. Kuat lampunya (emissive) naik saat gelap, jadi pantulannya padam sendiri.
   `terbuka` = syarat GLSL untuk bagian yang menyala tetapi tidak berkaca. */
export const jendela = (m, terbuka = 'false') => pakai('jendela' + terbuka, `
  float siang = 1.0 - min(emissive.r * 1.1, 1.0); if (uHemat < 0.5 && siang > 0.0 && !(${terbuka})) {
    float kaca = smoothstep(0.004, 0.03, emissiveColor.r); vec3 n = inverseTransformDirection(normal, viewMatrix), p = normalize(vTb - cameraPosition), r = reflect(p, n); r.y = abs(r.y);
    outgoingLight = mix(outgoingLight, langitKe(r) + kilauKe(r, 60.0), siang * kaca * min(fresnel(-dot(p, n), 0.16), 0.45));
  }`)(m);

/* Aspal basah: menggelap, dan genangan tipis memantulkan langit. Saat kering seluruhnya dilewati. */
export const aspal = pakai('aspal', `
  if (uHujan > 0.0) {
    outgoingLight *= 1.0 - 0.42 * uHujan;
    if (uHemat < 0.5) {
      vec3 p = normalize(vTb - cameraPosition); vec2 a = vTb.xz * 0.45; float genang = smoothstep(-0.5, 1.3, sin(a.x + 1.7 * sin(a.y * 0.7)) + sin(a.y * 1.3 + 1.4 * sin(a.x * 0.6)));
      vec3 r = vec3(p.x, abs(p.y), p.z); outgoingLight = mix(outgoingLight, langitKe(r), uHujan * fresnel(-p.y, 0.1) * (0.25 + 0.5 * genang)) + kilauKe(r, 90.0) * 0.3 * uHujan * genang;
    }
  }`, 'uniform float uHujan;\n');
