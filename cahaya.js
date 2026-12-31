/* =========================================================
   Dolan Kediri - keadaan cahaya dan cuaca, dibaca bersama oleh shader langit, air, kaca dan partikel.
   Yang menulis hanya langit.js (warna, matahari, malam) dan main.js (hujan, waktu, hemat). Yang lain cukup membaca.
   ========================================================= */
import * as THREE from 'three';
export const CAHAYA = {
  uAtas: { value: new THREE.Color('#4aa3d8') },          // warna langit di atas kepala
  uUfuk: { value: new THREE.Color('#cfe6ea') },          // warna langit di ufuk, sama dengan warna kabut
  uMatahari: { value: new THREE.Vector3(0, 1, 0) },      // arah ke matahari (malam: ke bulan), panjang 1
  uWarnaMatahari: { value: new THREE.Color('#ffe2b0') }, // sudah dikali terang: hitam kalau di bawah ufuk
  uMalam: { value: 0 },                                  // 0 siang, 1 malam
  uHujan: { value: 0 },                                  // 0 kering, 1 hujan deras
  uWaktu: { value: 0 },                                  // detik sejak mulai
  hemat: false,                                          // true di perangkat yang tidak kuat: efek tambahan dimatikan
};
