/* =========================================================
   Dolan Kediri - gunung di kejauhan: Wilis dan Klotok di barat, Kelud di timur.
   Tiap gunung adalah lereng yang melengkung mengelilingi pemain, dengan punggungan dan lembah, bukan kerucut.
   Tingginya sekitar dua kali sudut pandang aslinya dari kota, supaya tetap terbaca di atas atap rumah.
   Warnanya diambil dari ufuk, jadi kakinya hilang di kabut dan ikut gelap saat malam.
   ========================================================= */
import * as THREE from 'three';
import { CAHAYA } from './cahaya.js?v=1.13.0';
const { sin, cos, abs, exp, max, floor, PI } = Math;

const acak = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
function derau(x, y) { const i = floor(x), j = floor(y), h = (t) => t * t * (3 - 2 * t), u = h(x - i), v = h(y - j); return (acak(i, j) * (1 - u) + acak(i + 1, j) * u) * (1 - v) + (acak(i, j + 1) * (1 - u) + acak(i + 1, j + 1) * u) * v; }
const punggung = (x, y) => { let s = 0, a = 0.55; for (let k = 0; k < 4; k++) { s += a * (1 - abs(2 * derau(x, y) - 1)); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= 0.5; } return s; }; // 0..1, puncaknya tajam
const lereng = (a, p, tinggi, lebar, pangkat = 1) => tinggi * exp(-((abs(a - p) / lebar) ** pangkat)); // pangkat 1: cekung seperti gunung api

// garis puncak: sudut dalam derajat dari arah utamanya (kanan = positif), hasilnya tinggi dalam meter layar
const WILIS = (a) => max(lereng(a, -9, 50, 17, 1.5), lereng(a, 7, 57, 13, 1.4), lereng(a, 21, 43, 13, 1.4), lereng(a, -27, 36, 15, 1.5), lereng(a, 38, 24, 14, 1.4));
const KLOTOK = (a) => max(lereng(a, 0, 25, 9, 1.6), lereng(a, 12, 17, 8, 1.6), lereng(a, -14, 13, 9, 1.6));
const KELUD = (a) => max(lereng(a, 0, 48, 17) - 9 * exp(-((a / 3.2) ** 2)), lereng(a, -4.5, 36, 12), lereng(a, 5, 33, 13), lereng(a, 17, 15, 12, 1.4)); // puncaknya terpotong kawah

function bahan(warna, kabut) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uUfuk: CAHAYA.uUfuk, uMatahari: CAHAYA.uMatahari, uWarna: { value: new THREE.Color(warna) }, uKabut: { value: kabut } },
    vertexShader: 'attribute float tinggi; varying float vT; varying vec3 vN; void main() { vT = tinggi; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uUfuk, uMatahari, uWarna; uniform float uKabut; varying float vT; varying vec3 vN;
      void main() { float s = dot(normalize(vN), normalize(uMatahari + vec3(0.0, 0.35, 0.0)));
        vec3 c = uUfuk * uWarna * (0.62 + 0.75 * s); gl_FragColor = vec4(mix(uUfuk, c, uKabut * smoothstep(0.0, 0.55, vT)), 1.0);
        #include <colorspace_fragment>
      }` });
}

function deret([dx, dz], geser, garis, { r0, r1, lebar, benih, kasar, warna, kabut }) {
  const NA = 300, NT = 26, pos = [], tg = [], idx = [], pusat = Math.atan2(dz, dx) + geser * PI / 180, puncak = max(...Array.from({ length: 181 }, (_, i) => garis(i - 90)));
  for (let j = 0; j <= NT; j++) for (let i = 0; i <= NA; i++) {
    const a = (i / NA * 2 - 1) * lebar, t = j / NT, g = garis(a), b = pusat + a * PI / 180, r = r0 + (r1 - r0) * t;
    const alur = punggung(a * kasar * 1.5 + benih, t * 1.1 + benih) - 0.62, tepi = 1 - (abs(a) / lebar) ** 6;
    const y = g * tepi * (t ** 1.25 * (1 + 0.16 * (punggung(a * kasar * 1.7 + 40, benih) - 0.6)) + alur * 1.5 * t * (1.12 - t)); // alur lembah terdalam di tengah lereng
    pos.push(cos(b) * r, max(-6, y * 1.06 - 5), sin(b) * r); tg.push(max(0, y / puncak));
    if (i < NA && j < NT) { const k = j * (NA + 1) + i; idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
  }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('tinggi', new THREE.Float32BufferAttribute(tg, 1)); q.setIndex(idx); q.computeVertexNormals();
  const n = q.attributes.normal; if (n.getY(NA + 5) < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; // normal selalu ke atas
  return new THREE.Mesh(q, bahan(warna, kabut));
}

// `dekat` disembunyikan di lereng barat, karena di sana Klotok yang asli sudah tampak
export function pasangGunung(langit, dekat, barat) {
  langit.add(deret(barat, 0, WILIS, { r0: 300, r1: 385, lebar: 62, benih: 3, kasar: 0.16, warna: '#7ba3b4', kabut: 0.62 }));
  langit.add(deret([-barat[0], -barat[1]], 14, KELUD, { r0: 300, r1: 385, lebar: 60, benih: 11, kasar: 0.2, warna: '#7ba3b4', kabut: 0.62 }));
  dekat.add(deret(barat, 6, KLOTOK, { r0: 215, r1: 265, lebar: 34, benih: 23, kasar: 0.24, warna: '#5f9478', kabut: 0.8 }));
}
