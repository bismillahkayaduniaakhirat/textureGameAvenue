/* =========================================================
   Dolan Kediri - orang: badan manusia satu kulit (bentuk dasar MakeHuman, aset CC0) dengan wajah, rambut, dan baju.
   Data di assets/orang dibuat oleh tools/orang (bangun.mjs = bentuk, tekstur.html = tekstur).
   Satu orang = satu mesh ber-tulang + satu bahan bersama; tiga tingkat detail dipilih menurut jarak kamera.
   ========================================================= */
import * as THREE from 'three';

const BN = ['pelvis', 'spine', 'head', 'shoulder_L', 'elbow_L', 'shoulder_R', 'elbow_R', 'hip_L', 'knee_L', 'hip_R', 'knee_R', 'ankle_L', 'ankle_R', 'tangan_L', 'jari1_L', 'jari2_L', 'jempol_L', 'tangan_R', 'jari1_R', 'jari2_R', 'jempol_R'];
const INDUK = { spine: 'pelvis', head: 'spine', shoulder_L: 'spine', shoulder_R: 'spine', elbow_L: 'shoulder_L', elbow_R: 'shoulder_R', hip_L: 'pelvis', hip_R: 'pelvis', knee_L: 'hip_L', knee_R: 'hip_R', ankle_L: 'knee_L', ankle_R: 'knee_R', tangan_L: 'elbow_L', jari1_L: 'tangan_L', jari2_L: 'jari1_L', jempol_L: 'tangan_L', tangan_R: 'elbow_R', jari1_R: 'tangan_R', jari2_R: 'jari1_R', jempol_R: 'tangan_R' };
const NAMA = ['kulit0', 'kulit1', 'kulit2', 'kulit3', 'kulit4', 'kulit5', 'kaos', 'panjang', 'kemeja', 'jaket', 'kaosW', 'blusW', 'rambut', 'kecil'];
const MOTIF = ['kawung', 'parang', 'lurik', 'polkadot', 'kotak', 'garis', 'kain', 'ombak'], LAPIS = NAMA.length + MOTIF.length, POLA0 = NAMA.length;
const RATA = [[211, 157, 128], [213, 157, 126], [190, 114, 79], [220, 169, 134], [217, 167, 136], [202, 140, 105]]; // mean face colour of each skin texture
const V = '?v=1.11.0', bentuk = new Map(), dasar = new URL('./assets/orang/', import.meta.url).href;
const hp = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;

/* ---------- patterns drawn here: batik kawung and parang, lurik, polka dots, sarong checks, stripes. White = shirt colour ---------- */
function gambarMotif(g, n, S) {
  const k = S / 256; g.save(); g.scale(k, k); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  if (n === 'kawung') { g.fillStyle = '#6a4a38'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let q = 0; q < 4; q++) { g.save(); g.translate(32 + x * 64, 32 + y * 64); g.rotate(q * Math.PI / 2 + Math.PI / 4); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(21, 0, 19, 10.5, 0, 0, 7); g.fill(); g.strokeStyle = '#6a4a38'; g.lineWidth = 2; g.beginPath(); g.ellipse(21, 0, 14, 6.5, 0, 0, 7); g.stroke(); g.fillStyle = '#6a4a38'; g.beginPath(); g.arc(16, 0, 2, 0, 7); g.arc(26, 0, 2, 0, 7); g.fill(); g.restore(); } }
  if (n === 'parang') { g.fillStyle = '#5c3b2a'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; for (let i = -8; i < 16; i++) { const c = i * 32; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(c, 0); g.lineTo(c + 256, 256); g.stroke(); for (let j = -1; j < 17; j++) { const x = c + 16 + j * 16, y = j * 16; g.fillStyle = '#fff'; g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 11, 4.6, 0, 0, 7); g.fill(); g.fillStyle = '#5c3b2a'; g.beginPath(); g.arc(3, 0, 1.6, 0, 7); g.fill(); g.restore(); } } }
  if (n === 'lurik') for (let x = 0; x < 256; x += 32) { for (const [a, w, c] of [[2, 7, '#3a2c26'], [12, 2, '#5a463c'], [17, 4, '#c9a26a'], [24, 2, '#3a2c26'], [28, 1.5, '#7a5a48']]) { g.fillStyle = c; g.fillRect(x + a, 0, w, 256); } }
  if (n === 'polkadot') { g.fillStyle = '#4668b8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(16 + x * 32 + (y & 1 ? 16 : 0) - (y & 1 && x === 7 ? 256 : 0), 16 + y * 32, 6.5, 0, 7); g.fill(); } }
  if (n === 'kotak') { for (let i = 0; i < 4; i++) { const p = i * 64; g.fillStyle = 'rgba(20,16,30,.42)'; g.fillRect(p, 0, 26, 256); g.fillRect(0, p, 256, 26); g.fillStyle = 'rgba(255,240,210,.9)'; g.fillRect(p + 40, 0, 3, 256); g.fillRect(0, p + 40, 256, 3); g.fillStyle = 'rgba(20,16,30,.3)'; g.fillRect(p + 50, 0, 5, 256); g.fillRect(0, p + 50, 256, 5); } }
  if (n === 'garis') for (let x = 0; x < 256; x += 16) { g.fillStyle = 'rgba(30,26,40,.55)'; g.fillRect(x, 0, 3, 256); }
  if (n === 'ombak') { g.lineWidth = 7; for (let y = 0; y < 9; y++) for (let k = 0; k < 2; k++) { g.strokeStyle = k ? '#ffd9a0' : '#a08cff'; g.lineWidth = k ? 3 : 7; g.beginPath(); for (let x = -4; x <= 260; x += 4) g.lineTo(x, y * 32 + k * 12 - 9 * Math.abs(Math.sin((x + (y % 2) * 32) * Math.PI / 64))); g.stroke(); } }
  if (n === 'kain') { g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 256, 256); } // plain knit for undersleeves (manset)
  g.restore();
}

/* ---------- one material for every person: a texture array, the tint and layer come with the vertices ---------- */
const U = { peta: { value: null } };
function bahan(cetak) { // cetak = true: the player's shirt, whose print is material.map
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaToCoverage: true }); m.userData.solid = true;
  m.onBeforeCompile = (s) => {
    s.uniforms.peta = U.peta;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aUv; attribute vec2 aPola; attribute vec4 aWarna; attribute vec2 aLapis; varying vec2 vU; varying vec2 vP; varying vec4 vW; varying vec2 vL;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vU = vec2(aUv.x, 1.0 - aUv.y); vP = aPola * 2.0; vW = aWarna; vL = aLapis;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform highp sampler2DArray peta; varying vec2 vU; varying vec2 vP; varying vec4 vW; varying vec2 vL;`)
      .replace('#include <map_fragment>', `
float kc = step(12.5, vL.x); // eyes, brows, lashes: keep them sharp and visible from a few metres away
vec4 tk = texture(peta, vec3(vU, floor(vL.x + 0.5)), -1.6 * kc); float al = tk.a;
if (al < 0.1) discard;
al = clamp((al - mix(0.42, 0.2, kc)) / max(fwidth(al), 0.06) + 0.5, 0.0, 1.0); if (al < 0.05) discard;
vec3 wr = pow(vW.rgb * 1.6, vec3(2.2));
#ifdef USE_MAP
  vec2 cu = vP; if (vL.y < 127.5) wr *= texture2D(map, cu).rgb; // 128 = the shirt inside a jacket keeps its own colour
#endif
if (vL.y > 0.5 && vL.y < 127.5) { float pl = vL.y; vec2 q = pl > 63.5 ? vP * vec2(0.96, 0.95) : vP.y > 0.815 ? vec2(vP.x * 0.35, (vP.y - 0.82) * 2.6) : vec2(vP.x * 0.96, vP.y * 0.95); wr *= texture(peta, vec3(q * 3.6, floor(mod(pl, 64.0) + 0.5))).rgb; }
diffuseColor = vec4(tk.rgb * wr, al);`)
      .replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);');
  };
  m.customProgramCacheKey = () => 'orang' + (cetak ? 1 : 0); return m;
}
const bahanOrang = bahan(false);

/* ---------- loading ---------- */
async function muatTekstur() {
  const S = hp ? 512 : 1024, buf = new Uint8Array(S * S * 4 * LAPIS), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  const im = await Promise.all(NAMA.map(async (n) => { const q = await fetch(dasar + n + '.webp' + V); if (!q.ok) throw new Error(n + ' ' + q.status); return createImageBitmap(await q.blob()); })); // Image.decode() waits for a painted page, this does not
  im.forEach((i, k) => { g.clearRect(0, 0, S, S); g.drawImage(i, 0, 0, S, S); buf.set(g.getImageData(0, 0, S, S).data, k * S * S * 4); });
  MOTIF.forEach((n, k) => { g.clearRect(0, 0, S, S); gambarMotif(g, n, S); buf.set(g.getImageData(0, 0, S, S).data, (POLA0 + k) * S * S * 4); });
  const t = new THREE.DataArrayTexture(buf, S, S, LAPIS); t.format = THREE.RGBAFormat; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  U.peta.value = t;
}
async function muatBentuk(n) {
  const q = await fetch(dasar + n + '.bin' + V); if (!q.ok) throw new Error(n + ' ' + q.status); // the files are gzip themselves, whatever the server does
  const b = await new Response(q.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), L = new DataView(b).getUint32(0, true); bentuk.set(n, { ...JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), b, o: 4 + L });
}
export let siap = false;
export const muatOrang = () => Promise.all([muatTekstur(), ...['pm', 'pg', 'pt', 'wm', 'wg', 'wt'].map(muatBentuk)]).then(() => { siap = true; });

/* ---------- dressing: which pieces a person wears, and the colour of each kind of vertex ---------- */
const KULIT = 0, BAJU = 1; // kinds come from bangun.mjs (WARNA)
const hex = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b].map((x) => 255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); };
const campur = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), kali = (a, k) => a.map((x) => x * k);
const acak = (o) => { let h = 7; for (const c of `${o.shirt}${o.pants}${o.skin}${o.hatCol}${o.scarf}${o.hat}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 997) / 997; };
export const perempuan = (o) => o.woman ?? (['hijab', 'bun', 'long'].includes(o.style) || o.bottom === 'skirt');

// a hijab always goes with long sleeves and a long bottom, whatever the options say
function resep(o) {
  const w = perempuan(o), h = acak(o), badan = o.badan || (w ? (h < 0.62 ? 'wm' : h < 0.86 ? 'wg' : 'wt') : o.moustache ? 'pg' : o.hat === 'caping' ? 'pt' : h < 0.66 ? 'pm' : h < 0.87 ? 'pg' : 'pt');
  const D = bentuk.get(badan), long = o.sleeve === 'long' || o.style === 'hijab', manset = o.wear && long && !o.potongan, gown = o.bottom === 'skirt' || o.bottom === 'sarong', hij = o.style === 'hijab', K = ['pm', 'pg', 'pt', 'wm', 'wg', 'wt'].indexOf(badan);
  const atas = o.wear ? o.potongan || 'pendek' : (hij && o.atas === 'pendek' ? '' : o.atas) || (long ? (h < 0.5 || w ? 'kemeja' : 'panjang') : 'pendek'), sandal = o.shoes === 'sandal', isi = ['kepala', 'tangan', 'mata', 'alis', 'bulu'];
  if (atas === 'pendek') isi.push('lengan');
  if (gown) isi.push('rok', 'betis'); else if (o.bottom === 'short' && !hij) isi.push('celana_pendek', 'betis'); else isi.push('celana_panjang');
  if (sandal) isi.push('sandal', 'kaki'); else isi.push(o.sepatu === 'kulit' ? 'sepatu_kulit' : 'sepatu_kets');
  if (hij) isi.push('hijab'); else isi.push('rambut_' + (w ? { long: 'panjang', bun: 'kuncir' }[o.style] || 'bob' : o.style === 'cepak' ? 'cepak' : o.style === 'side' ? 'samping' : 'pendek'));
  if (o.hat === 'helmet' && !w) isi.splice(isi.findIndex((n) => n.startsWith('rambut')), 1); const topi = { peci: 'peci', cap: 'cap', bucket: 'bucket', caping: 'caping', helmet: 'helm' }[o.hat]; if (topi) isi.push('topi_' + topi);
  if (o.glasses) isi.push('kacamata'); if (o.apron) isi.push(gown ? 'celemek_rok' : 'celemek'); if (o.bag) isi.push('tas');
  const rata = RATA[K], kulit = hex(o.skin || '#c98b5c').map((x, i) => x / rata[i] * 255 * 0.985), rambut = badan[1] === 't' ? '#8d8984' : o.hair || '#2a1c16', baju = hex(o.shirt || '#fff3dc'), celana = hex(o.pants || '#4b6a94'), th = hex(o.hat === 'caping' ? '#e0bb72' : o.hatCol || '#2f6b66'), tas = hex(o.bag || '#d9583e');
  const putih = [255, 255, 255], W = [kulit, kali(baju, 1.12), kali(celana, 1.12), kali(hex(rambut), 1.5), kali(sandal ? hex('#5a3a2a') : hex(o.shoes || '#f4efe4'), 1.15), putih, hex(o.scarf || '#3f8f83'), th, hex(o.apron || '#f2b53c'), tas, hex(topi === 'peci' ? '#1f1f26' : '#15151a'), campur(th, [16, 16, 24], 0.25), hex('#4a3226'), campur(tas, putih, 0.35), kali(hex(o.dalam || '#e9e4da'), 1.1), campur(hex(o.apron || '#f2b53c'), [30, 24, 26], 0.42)];
  if (o.wear) W[BAJU] = kali(putih, 1.05);
  const pola = (n) => (n && MOTIF.includes(n) ? POLA0 + MOTIF.indexOf(n) : 0);
  return { D, badan, isi, W, potongan: o.potongan, atas: 'atas_' + atas, topi, tekan: [].concat(o.tekan || []), manset: manset ? kali(baju, 0.94) : null, polaBaju: pola(o.motif), polaBawah: gown ? pola(o.motifBawah || (o.bottom === 'sarong' ? 'kotak' : '')) : 0, kumis: o.moustache, warnaRambut: hex(rambut) };
}

/* ---------- hair and hijab under Dolan Mart items (busana.js) ----------
   The skull of a body as a radius per direction, seen from KC (the middle of the head, just above the eyes). Cloth and hair under a hat
   are laid on this skull with a thin layer left, so no skin comes through and nothing sticks out of the hat. */
const NT = 36, NF = 24, tengkorak = new Map();
function jariKepala(D) {
  let T = tengkorak.get(D); if (T) return T; T = new Float32Array(NT * (NF + 1)); const [c, , p] = D.isi.kepala[0], po = new Int16Array(D.b, D.o + p, c * 3), [, ky, kz] = D.ukur.KC;
  for (let i = 0; i < c; i++) { const x = po[i * 3] / 14000, y = po[i * 3 + 1] / 14000 - ky, z = po[i * 3 + 2] / 14000 - kz, r = Math.hypot(x, y, z); if (r < 0.05) continue; const a = Math.round((Math.atan2(x, z) / (2 * Math.PI) + 1) * NT) % NT, f = Math.round(Math.acos(y / r) / Math.PI * NF); T[f * NT + a] = Math.max(T[f * NT + a], r); }
  for (let k = 0; k < 6; k++) { const S = T.slice(); for (let f = 0; f <= NF; f++) for (let a = 0; a < NT; a++) if (!S[f * NT + a]) { let n = 0, q = 0; for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const g = f + i; if (g < 0 || g > NF) continue; const w = S[g * NT + (a + j + NT) % NT]; if (w) { n++; q += w; } } if (n) T[f * NT + a] = q / n; } }
  tengkorak.set(D, T); return T;
}
const halus = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// item -> [thickness left, how strongly a point (height and depth from KC) is pressed: 0..1, how much further down a hijab is pressed, extra thickness of a hijab]
const garis = (depan, belakang, lunak) => (y, z) => { const b = belakang + (depan - belakang) * (z + 0.11) / 0.22; return halus(b - lunak, b + 0.004, y); };
const TEKANAN = {
  caping: [0.01, garis(0.05, 0.03, 0.04), -0.035], blangkon: [0.004, garis(0.028, -0.022, 0.03), 0, 0.006], mahkota: [0.006, garis(0.016, -0.028, 0.03)], helm_ojek: [0.008, garis(0.01, -0.105, 0.05), 0.02], helm_bogo: [0.008, garis(0.01, -0.105, 0.05), 0.02], helm_batok: [0.006, garis(0.02, -0.01, 0.04), 0, 0.004], helm_full: [0.008, garis(-0.12, -0.2, 0.08)], barongan: [0.01, garis(-0.12, -0.2, 0.08)],
  get helm_pinjam() { return this.helm_ojek; },
  bando_tahu: [0.002, (y, z) => (1 - halus(0.02, 0.055, Math.abs(z - 0.012 - (y - 0.105) * 0.29))) * halus(-0.05, -0.01, y)],
  kc_renang: [0.002, (y, z) => Math.exp(-(((y - 0.014 - z * 0.05 + 0.038 * halus(0.035, 0.09, z)) / 0.021) ** 2)) * halus(0.11, 0.095, z)],
};

// all pieces of one person in one geometry; positions are unpacked here, everything else stays small
function rakit(R, isi, lod) {
  const { D } = R, U2 = D.ukur, b = D.b, o0 = D.o, L = isi.map((n) => [n, D.isi[n][lod]]).filter(([, a]) => a[0]); let nv = 0, nt = 0; for (const [, a] of L) { nv += a[0]; nt += a[1]; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), A = new Uint16Array(nv * 2), Q = new Uint16Array(nv * 2), I = new Uint8Array(nv * 4), Wt = new Uint8Array(nv * 4), C = new Uint8Array(nv * 4), Y = new Uint8Array(nv * 2), X = new (nv > 65535 ? Uint32Array : Uint16Array)(nt * 3);
  const pin = D.J.pelvis[1], bahu = D.J.shoulder_L[1], hij = R.isi.includes('hijab');
  let v = 0, t = 0; const hatY = U2.KC[1] + ({ peci: 0.03, cap: 0.0, bucket: 0.02, caping: 0.0, helm: -0.5 }[R.topi] ?? 9), TK = U2.puncak - U2.KC[1], rk = 0.97, tekan = R.topi ? [] : R.tekan.map((k) => TEKANAN[k]).filter(Boolean), JK = tekan.length ? jariKepala(D) : null;
  for (const [n, [c, m, p, nn, u, u2, si, sw, kd, ix]] of L) {
    const po = new Int16Array(b, o0 + p, c * 3), ki = new Uint8Array(b, o0 + kd, c), manset = n === 'lengan' && R.manset, lay = manset ? POLA0 + MOTIF.indexOf('kain') : D.lay[n], rambut = n.startsWith('rambut'), rok = n === 'rok', kerudung = n === 'hijab', atasan = n.startsWith('atas_'), sepatu = n.startsWith('sepatu') && R.isi.includes('celana_panjang');
    for (let i = 0; i < c; i++) {
      const q = (v + i) * 3; let x = po[i * 3] / 14000, y = po[i * 3 + 1] / 14000, z = po[i * 3 + 2] / 14000;
      if (n === 'alis') { z += 0.0022; if (R.badan[0] === 'p') y += 0.14 * (0.03 - Math.abs(x)); } // raised inner ends: a calm look instead of a frown
      if (rambut && y > hatY - (z > U2.KC[2] + 0.03 ? 0.035 : 0)) { const e = [x / (U2.KX * rk), (y - U2.KC[1]) / (y > U2.KC[1] ? TK - 0.004 : 0.2), (z - U2.KC[2]) / (U2.KZ * rk)], r = Math.hypot(...e); if (r > 1) { x /= r; y = U2.KC[1] + (y - U2.KC[1]) / r; z = U2.KC[2] + (z - U2.KC[2]) / r; } }
      if (JK && (rambut || kerudung)) for (const [tb, kuat, turun = 0, kain = 0.002] of tekan) { // keep the order of the layers: r = skull + a squeezed distance
        const ay = y - U2.KC[1], az = z - U2.KC[2], w = kuat(kerudung ? ay + turun : ay, az), r = Math.hypot(x, ay, az); if (w < 0.01 || r < 0.02) continue;
        const a = (Math.atan2(x, az) / (2 * Math.PI) + 1) * NT, f = Math.acos(ay / r) / Math.PI * NF, a0 = Math.floor(a), f0 = Math.min(NF - 1, Math.floor(f)), h = (i, j) => JK[(f0 + i) * NT + (a0 + j) % NT], s0 = (h(0, 0) * (a0 + 1 - a) + h(0, 1) * (a - a0)) * (f0 + 1 - f) + (h(1, 0) * (a0 + 1 - a) + h(1, 1) * (a - a0)) * (f - f0);
        const tt = kerudung ? tb + kain : tb, lebih = r - s0; if (lebih <= 0) continue; const k = 1 + ((s0 + tt * (1 - Math.exp(-lebih / tt))) / r - 1) * w; x *= k; y = U2.KC[1] + ay * k; z = U2.KC[2] + az * k;
      }
      if (n === 'rambut_panjang' && R.atas === 'atas_jaket' && z < 0.02 && y < bahu + 0.08) z -= 0.05 * Math.min(1, (bahu + 0.08 - y) / 0.1) * Math.min(1, (0.02 - z) / 0.05); // long hair hangs over a thick jacket
      // layers that touch: tuck the inner one in, so it never shows through the outer one
      if (rok && y > pin - 0.05) { x *= 0.91; z *= 0.91; }
      if (kerudung && y < U2.dagu) { const g = 1 + (R.atas === 'atas_jaket' ? 0.15 : 0.07) * Math.min(1, (U2.dagu - y) / 0.08); x *= g; z *= g; }
      if ((atasan || n.startsWith('celemek')) && hij && y > bahu - 0.2 && Math.abs(x) < 0.16) z *= 0.93;
      if (sepatu && y > 0.075) { const s = Math.sign(x), ax = Math.abs(D.J.ankle_L[0]), g = 1 - 0.3 * Math.min(1, (y - 0.075) / 0.03); x = s * ax + (x - s * ax) * g; z = D.J.ankle_L[2] + (z - D.J.ankle_L[2]) * g; }
      if (n === 'kepala' && y < bahu + 0.03) { x *= 0.97; z *= 0.95; y -= 0.004; }
      if (n === 'betis' && R.isi.includes('rok') && y > 0.16) { const s = Math.sign(x), ax = Math.abs(D.J.ankle_L[0]), g = 1 - 0.35 * Math.min(1, (y - 0.16) / 0.06); x = s * ax + (x - s * ax) * g; z = D.J.ankle_L[2] + (z - D.J.ankle_L[2]) * g; }
      if (n === 'tas' && hij && y > bahu - 0.36) { const g = Math.min(1, (y - bahu + 0.36) / 0.05); z *= 1 - 0.2 * g; if (y > bahu - 0.06) y -= 0.035; } // the strap runs under the hijab
      if (n === 'betis' && R.isi.includes('celana_pendek') && y > D.J.knee_L[1] - 0.06) { const s = Math.sign(x), ax = Math.abs(D.J.knee_L[0]), g = 1 - 0.3 * Math.min(1, (y - D.J.knee_L[1] + 0.06) / 0.04); x = s * ax + (x - s * ax) * g; z = D.J.knee_L[2] + (z - D.J.knee_L[2]) * g; }
      if (n === 'celana_pendek') y = Math.max(y, D.J.knee_L[1] - 0.03);
      P[q] = x; P[q + 1] = y; P[q + 2] = z;
      const k = ki[i]; let w = manset || R.W[k]; // the player's undersleeves: the arm itself in the colour of the shirt
      if (k === KULIT && R.kumis && n === 'kepala') { const dx = Math.abs(x) / 0.03, dy = (y - U2.mulut[1] - 0.0135 + dx * dx * 0.007) / 0.0075, g = Math.exp(-(dx ** 4) - dy * dy * 1.6) * (z > U2.depan - 0.05 ? 0.85 : 0); if (g > 0.02) w = campur(w, R.warnaRambut, g); }
      const j = (v + i) * 4; for (let e = 0; e < 3; e++) C[j + e] = Math.min(255, w[e] / 1.6); C[j + 3] = 255;
      Y[(v + i) * 2] = lay; Y[(v + i) * 2 + 1] = R.potongan && k === 14 ? 128 : k === BAJU ? R.polaBaju : k === 2 && R.polaBawah ? R.polaBawah + 64 : 0;
    }
    N.set(new Int8Array(b, o0 + nn, c * 3), v * 3); A.set(new Uint16Array(b, o0 + u, c * 2), v * 2); Q.set(new Uint16Array(b, o0 + u2, c * 2), v * 2); I.set(new Uint8Array(b, o0 + si, c * 4), v * 4); Wt.set(new Uint8Array(b, o0 + sw, c * 4), v * 4);
    const xi = new Uint16Array(b, o0 + ix, m * 3); for (let i = 0; i < m * 3; i++) X[t + i] = xi[i] + v; v += c; t += m * 3;
  }
  const g = new THREE.BufferGeometry(), f = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm));
  f('position', P, 3); f('normal', N, 3, true); f('aUv', A, 2, true); f('aPola', Q, 2, true); f('skinIndex', I, 4); f('skinWeight', Wt, 4, true); f('aWarna', C, 4, true); f('aLapis', Y, 2); g.setIndex(new THREE.BufferAttribute(X, 1)); return g;
}

/* ---------- the person: same result as makePerson in bentuk.js, so walking, riding and waving keep working ---------- */
const BATAS = hp ? [7, 22] : [13, 40], tmp = new THREE.Vector3(), dekat = [];
export function buatOrang(o = {}) {
  const R = resep(o), J = R.D.J, u = R.D.ukur, bones = {}, list = BN.map((n) => { const b = bones[n] = new THREE.Bone(); b.name = n; return b; });
  for (const n of BN) { const p = INDUK[n], a = J[n], b = p ? J[p] : [0, 0, 0]; bones[n].position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (p) bones[p].add(bones[n]); }
  const grp = new THREE.Group(), model = new THREE.Group(); grp.add(model); model.add(bones.pelvis); model.updateMatrixWorld(true);
  const semua = [], skel = new THREE.Skeleton(list), bola = () => new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.35), meshes = [];
  const mesh = (isi, mat) => {
    const G = [null, null, null]; semua.push(G); const ambil = (l) => { if (!G[l]) { G[l] = rakit(R, isi, l); if (!l && !o.wear) { dekat.push(G); if (dekat.length > 26) { const q = dekat.shift(); if (q[0]) { q.buang = q[0]; q[0] = null; } } } } return G[l]; };
    const m = new THREE.SkinnedMesh(ambil(o.wear ? 0 : 1), mat); m.boundingSphere = bola(); m.castShadow = m.receiveShadow = true; let kini = o.wear ? 0 : 1;
    // detail follows the distance to the camera; the change shows on the next frame
    m.onBeforeRender = (r, s, cam) => {
      const d = tmp.setFromMatrixPosition(m.matrixWorld).distanceTo(cam.position) * (cam.fov ? cam.fov / 55 : 1), k = kini === 0 ? 1.12 : 1, k2 = kini < 2 ? 1.1 : 1, l = d < BATAS[0] * k ? 0 : d < BATAS[1] * k2 ? 1 : 2;
      if (l !== kini || (l === 0 && !G[0])) { kini = l; m.geometry = ambil(l); m.castShadow = l < 2; }
      if (G.buang && m.geometry !== G.buang) { G.buang.dispose(); G.buang = null; }
    };
    m.userData.ulang = () => { for (const g of [...G, G.buang]) g?.dispose(); G.fill(null); G.buang = null; m.geometry = ambil(kini); };
    model.add(m); m.bind(skel, new THREE.Matrix4()); meshes.push(m); return m;
  };
  const buang = () => { for (const G of semua) { for (const g of [...G, G.buang]) g?.dispose(); G.fill(null); } top?.material.dispose(); skel.dispose(); };
  mesh(o.wear ? R.isi : [...R.isi, R.atas], bahanOrang); const top = o.wear ? mesh([R.atas], bahan(true)) : null;
  // accessories were made for the older, larger figure: these holders translate their places to this body
  const topi = new THREE.Group(), dada = new THREE.Group(), sy = (u.puncak - u.dagu) / 0.31 * 1.05, sd = (J.shoulder_R[1] - J.hip_R[1]) / 0.61;
  topi.scale.set(u.KX * 1.12 / 0.116, sy, u.KZ * 1.1 / 0.14); topi.position.set(0, (u.puncak + u.dagu) / 2 - J.head[1] - 0.11 * sy, u.KC[2] - J.head[2]); bones.head.add(topi);
  dada.scale.setScalar(sd); dada.position.set(0, J.hip_R[1] + 0.14 * sd - J.spine[1], -J.spine[2]); bones.spine.add(dada);
  // hats and glasses of Dolan Mart are made in metres around one reference head (busana.js); these two holders fit them to this one
  const kop = new THREE.Group(), mata = new THREE.Group(), tebal = R.isi.includes('hijab') ? 1.055 : 1, sx = (u.KX + 0.0035) / 0.078, sz = (u.KZ + 0.005) / 0.108;
  kop.position.set(0, u.KC[1] - J.head[1], u.KC[2] - J.head[2]); kop.scale.set(sx * tebal, (u.puncak - u.KC[1]) / 0.096 * tebal, sz * tebal); bones.head.add(kop);
  const sm = (u.mata[2] - u.KC[2] + 0.012) / 0.093; mata.position.set(0, u.mata[1] - J.head[1], u.mata[2] - J.head[2] + 0.03 * (1 - sm)); mata.scale.set(sx, sx, sm); bones.head.add(mata);
  // press the hair or hijab under these items; the shape is built again only when the list changes
  const tekan = (daftar) => { const q = daftar.filter((k) => TEKANAN[k]); if (R.topi || q.join() === R.tekan.join()) return; R.tekan = q; meshes[0].userData.ulang(); };
  const glasses = new THREE.Group(); glasses.visible = !!o.glasses; topi.add(glasses);
  if (o.build) model.scale.set(o.build.w, o.build.h, o.build.w);
  const parts = { legL: bones.hip_L, legR: bones.hip_R, kneeL: bones.knee_L, kneeR: bones.knee_R, footL: bones.ankle_L, footR: bones.ankle_R, armL: bones.shoulder_L, armR: bones.shoulder_R, elbowL: bones.elbow_L, elbowR: bones.elbow_R, handL: bones.tangan_L, handR: bones.tangan_R, torso: bones.spine, pelvis: bones.pelvis, head: bones.head, shirt: top, glasses, topi, kop, mata, dada, pelvisY: J.pelvis[1] };
  return { group: grp, bones, D: R.D, lebar: o.build ? [o.build.w, o.build.h] : [1, 1], parts, phase: Math.random() * 6, gown: o.bottom === 'skirt' || o.bottom === 'sarong', hijab: R.isi.includes('hijab'), panjang: R.isi.includes('rambut_panjang'), badan: R.badan, meshes, model, buang, tekan };
}

// give an existing player another body or outfit in place: the group stays, with its marker, name label and emote
export function rombak(c, o) {
  const n = buatOrang(o); c.group.remove(c.model); c.buang(); c.group.add(n.model);
  for (const k of ['bones', 'D', 'lebar', 'gown', 'hijab', 'panjang', 'badan', 'meshes', 'model', 'buang', 'tekan']) c[k] = n[k];
  c.parts = Object.assign(n.parts, { acc: c.parts.acc });
  for (const k of ['kakiX', 'duduk', 'kepal', 'arah', 'py', 'laju', 'lompat']) c[k] = null; // the walk starts fresh on the new legs
}
