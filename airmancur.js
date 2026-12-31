/* =========================================================
   Dolan Kediri - air mancur. Tiap pancuran = lintasan lempar (kecepatan awal + gravitasi), dihitung di vertex shader dari CAHAYA.uWaktu.
   Tetes digambar memanjang searah geraknya: rapat di pangkal, pecah saat jatuh, lalu meninggalkan riak di tempat jatuhnya.
   ========================================================= */
import * as THREE from 'three';
import { CAHAYA } from './cahaya.js?v=1.13.0';
const { sin, cos, sqrt, random } = Math, BERAT = 9.8;

// pancuran dari (x, y, z) ke arah sudut a: naik sekian meter, jatuh di jarak sekian, sampai permukaan air setinggi bawah
export const pancuran = (x, y, z, a, naik, jarak, bawah, tebal = 0.03) => { const vy = sqrt(2 * BERAT * naik), T = (vy + sqrt(vy * vy + 2 * BERAT * (y - bawah))) / BERAT; return { p: [x, y, z], v: [sin(a) * jarak / T, vy, cos(a) * jarak / T, T], tebal }; };

export function airMancur(daftar) { // hasilnya satu mesh, dipasang di grup tempatnya
  const P = [], V = [], B = [];
  for (const { p, v, tebal } of daftar) {
    const n = Math.round(v[3] * 46); for (let i = 0; i < n; i++) { P.push(...p, tebal * (0.75 + random() * 0.5)); V.push(...v); B.push((i + random() * 0.6) / n, random() - 0.5, random() - 0.5, 0); }
    for (let i = 0; i < 3; i++) { P.push(...p, tebal * 9); V.push(...v); B.push(i / 3 + random() * 0.1, random() - 0.5, random() - 0.5, 1); }
  }
  const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = P.length / 4;
  for (const [nama, A] of [['aAsal', P], ['aLaju', V], ['aBenih', B]]) g.setAttribute(nama, new THREE.InstancedBufferAttribute(new Float32Array(A), 4));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uWaktu: CAHAYA.uWaktu, uMalam: CAHAYA.uMalam }, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `#include <common>
    #include <fog_pars_vertex>
    attribute vec4 aAsal, aLaju, aBenih; uniform float uWaktu; varying vec3 vT; varying float vA;
    void main() {
      float T = aLaju.w, riak = aBenih.w, k = fract(uWaktu / (riak > 0.5 ? 0.9 : T) + aBenih.x), t = riak > 0.5 ? T : k * T; vT = vec3(position.xy, riak);
      vec3 v = aLaju.xyz + vec3(aBenih.y, 0.0, aBenih.z) * 0.35, p = aAsal.xyz + v * t; p.y -= ${(BERAT / 2).toFixed(2)} * t * t; v.y -= ${BERAT.toFixed(2)} * t;
      vec4 mvPosition;
      if (riak > 0.5) { p.xz += position.xy * aAsal.w * (0.25 + k); p.y += 0.02; mvPosition = modelViewMatrix * vec4(p, 1.0); vA = 0.5 * (1.0 - k); }
      else {
        mvPosition = modelViewMatrix * vec4(p, 1.0); vec3 w = (modelViewMatrix * vec4(v, 0.0)).xyz; vec2 d = normalize(w.xy + vec2(0.0, 1e-4));
        float s = aAsal.w * (1.0 + 0.5 * k); mvPosition.xy += d * position.y * (s + length(w.xy) * 0.022) + vec2(d.y, -d.x) * position.x * s; vA = 0.8 - 0.35 * k;
      }
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform float uMalam; varying vec3 vT; varying float vA;
    void main() {
      float r = length(vT.xy), a = vT.z > 0.5 ? smoothstep(0.55, 0.8, r) * smoothstep(1.0, 0.85, r) : smoothstep(1.0, 0.35, r);
      gl_FragColor = vec4(mix(vec3(0.86, 0.95, 0.98), vec3(0.3, 0.38, 0.52), uMalam), a * vA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }` }));
  m.frustumCulled = false; m.userData.noShadow = m.userData.keep = true; m.renderOrder = 2; return m;
}
