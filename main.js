import * as THREE from 'three';
import { makePerson, randomPerson, vehicle, crownGeo, merge, G, propMat } from './bentuk.js?v=1.13.0';
import { buatOrang, muatOrang, rombak } from './orang.js?v=1.13.0';
import { createRupa, opsi, kunci, kode, dariKode } from './rupa.js?v=1.13.0';
import { createPejalan } from './pejalan.js?v=1.13.0';
import { createLalin } from './lalin.js?v=1.13.0';
import { createRel, lokomotif, gerbong, sambung } from './kereta.js?v=1.13.0';
import { rangkaianKRL } from './krl.js?v=1.13.0';
import { animChar, lambai, lompat, MIRING } from './gerak.js?v=1.13.0';
import { createRenang, renang } from './renang.js?v=1.13.0';
import { PAV, pavR, koridor, pangkas, kansteen, gambarKansteen } from './jalan.js?v=1.13.0';
import { createSungai, MUKA } from './sungai.js?v=1.13.0';
import { createKota } from './kota.js?v=1.13.0';
import { bukit, miring, sandar, createBukit } from './bukit.js?v=1.13.0';
import { createLandmark, PINTU_MALL } from './landmark.js?v=1.13.0';
import { AREA_STASIUN, MUKA_STASIUN } from './stasiun.js?v=1.13.0';
import { createGedung } from './gedung.js?v=1.13.0';
import { createPasang } from './pasang.js?v=1.13.0';
import { createIklan, BALIHO } from './iklan.js?v=1.13.0';
import { createToko } from './toko.js?v=1.13.0';
import { createKopi } from './kopi.js?v=1.13.0';
import { createHidup } from './hidup.js?v=1.13.0';
import { CAHAYA } from './cahaya.js?v=1.13.0';
import { createLangit } from './langit.js?v=1.13.0';
import { createTempat, CAT } from './tempat.js?v=1.13.0';
import { createAkun } from './akun.js?v=1.13.0';
import { createPolisi } from './polisi.js?v=1.13.0';
import { createBusana, HELM, bersih, sandang } from './busana.js?v=1.13.0';
import { createMart } from './mart.js?v=1.13.0';
import { JENIS, KODE, BANDARA, landasan, buatLalin, createWahana, lantaiDermaga, pijakDermaga, pontonDekat, diPonton } from './wahana.js?v=1.13.0';
import { BAGIAN } from './rakit.js?v=1.13.0';
import { createBazar, PUSAT } from './bazar.js?v=1.13.0';
import { jalankan, MALAM } from './mobil.js?v=1.13.0';
import { air, jendela, aspal } from './bahan.js?v=1.13.0';
import { pasangGunung } from './gunung.js?v=1.13.0';
import { createSorot } from './sorot.js?v=1.13.0';
import { createRambu } from './rambu.js?v=1.13.0';
import { createMall } from './mall.js?v=1.13.0';
import { createRumah } from './rumah.js?v=1.13.0';
import { createAcara } from './acara.js?v=1.13.0';
import { createPartikel } from './partikel.js?v=1.13.0';
import { createLapak } from './lapak.js?v=1.13.0';
import { createMisi } from './misi.js?v=1.13.0';
import { createHP } from './hp.js?v=1.13.0';
import { createOjek } from './ojek.js?v=1.13.0';
const orangSiap = muatOrang().then(() => true, (e) => { console.warn('orang', e); return false; }); // starts now, the city is built meanwhile

/* =========================================================
   Dolan Kediri - jalan-jalan keliling Kota Kediri (gaya 3D kartun yang hangat, kamera dari atas)
   Misi: misi.js. Akun dan koin: akun.js. Belanja: mart.js dan busana.js. Kendaraan dan bandara: wahana.js.
   ========================================================= */
export const GAME_VERSION = '1.13.0'; // keep in step with VERSION and CHANGELOG.md
window.__dolanVersion = GAME_VERSION;
const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- save ---------------- */
const SAVE_KEY = 'dolan_kediri_v1';
let save = { muted: false };
try { // data lama milik toko dan usulan tempat dibawa; koin dan akun Texture tidak
  const s = localStorage.getItem(SAVE_KEY);
  if (s) Object.assign(save, JSON.parse(s));
  else { const old = JSON.parse(localStorage.getItem('oot_street_v1') || '{}'); for (const k of ['muted', 'cart', 'promo', 'buyer', 'guestName', 'usul']) if (old[k] !== undefined) save[k] = old[k]; }
} catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
/* ---------------- online (Supabase) ---------------- */
// If the online layer cannot load (offline, blocked CDN), the game keeps the
// progress in this browser so it still plays.
let NET = null;
try { NET = await import('./net.js?v=1.13.0'); } catch (e) { console.warn('online layer unavailable', e); }
/* ---------------- dom ---------------- */
const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');
let HP = null, OJEK = null; // HP dalam game dan adegan Ojek Dolan, dibuat setelah misi
let LAPAK = null; // pengajuan toko dan panel admin, dibuat setelah toko dan mall
const AKUN = createAkun({ onDompet: () => LAPAK?.cek(true), $, NET, save, persist, esc, fmt, toast, ask, releaseInput, isTouch, onMasuk: () => HP?.segar(), sibuk: () => paused(true) || DLG.on, gantiRupa: (cb) => RUPA.buka({ cb }), pilihRupa: () => new Promise((cb) => RUPA.buka({ awal: true, cb })), onChange: () => { updateHUD(); applyLook(player, AKUN.pakai()); LAPAK?.cek(); if (!AKUN.me && HP?.data) HP.segar(); } });

/* ---------------- audio ---------------- */
const bgm = new Audio(); bgm.preload = 'none'; bgm.loop = true; bgm.volume = 0.5; // src is set on first play, so the title screen does not download it
function playBgm() { if (!bgm.src) bgm.src = 'assets/bgm.mp3?v=4'; bgm.play().catch(() => {}); }
const sfxSrc = { buy: 'assets/buy.mp3', whoosh: 'assets/whoosh.mp3' };
function sfx(name, vol = 0.6) {
  if (save.muted) return;
  const a = new Audio(sfxSrc[name]); a.volume = vol; a.play().catch(() => {});
}
function applyMute() { $('btnMute').textContent = save.muted ? '✕' : '♪'; if (save.muted) bgm.pause(); else if (started) playBgm(); }

/* ---------------- map data (real Kota Kediri, © OpenStreetMap contributors) ---------------- */
await Promise.race([Promise.all(['600', '800'].map((w) => document.fonts?.load(`${w} 24px "Baloo 2"`))), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {}); // sign lettering
const MAP = await (await fetch('assets/kediri.json')).json();
const ONEWAY = await fetch('assets/oneway.json?v=1.13.0').then((r) => (r.ok ? r.json() : null)).catch(() => null);
const XF = MAP.xf; const [CX0, CX1, CZ0, CZ1] = MAP.crop;
const GW = Math.round(CX1 - CX0), GH = Math.round(CZ1 - CZ0); // 1 px = 1 m, OSM frame (north up)
const toOsm = (gx, gz) => [(gx - 20) * XF.nz + gz * XF.nx + XF.fx, -(gx - 20) * XF.nx + gz * XF.nz + XF.fz];
const toGame = (ox, oz) => { const X = ox - XF.fx, Z = oz - XF.fz; return [X * XF.nz - Z * XF.nx + 20, X * XF.nx + Z * XF.nz]; };
const toImg = (gx, gz) => { const [ox, oz] = toOsm(gx, gz); return [ox - CX0, oz - CZ0]; };
const IMG_FROM_GAME = new DOMMatrix([XF.nz, -XF.nx, XF.nx, XF.nz, -20 * XF.nz + XF.fx - CX0, 20 * XF.nx + XF.fz - CZ0]);
const GAME_FROM_IMG = IMG_FROM_GAME.inverse();
const NORTH = [XF.nx, -XF.nz], WEST = [-XF.nz, -XF.nx]; // unit vectors in the game frame

/* ---------------- renderer ---------------- */
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// picture quality steps down by itself on slow phones: [resolution, shadows]
const GFX = { steps: [[1.5, 1], [1.15, 1], [1, 0], [0.75, 0]], i: matchMedia('(pointer:coarse)').matches ? 1 : 0, t: 0, n: 0, last: 0 };
const scene = new THREE.Scene();
const FOG = new THREE.Color('#cfe6ea');
scene.fog = new THREE.Fog(FOG, 70, 160);
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500); let fovDasar = 34; // tanpa tambahan waktu ngebut
function resize() {
  const w = innerWidth, h = innerHeight;
  const s = Math.min(devicePixelRatio || 1, GFX.steps[GFX.i][0]);
  renderer.setSize(Math.max(1, Math.floor(w * s)), Math.max(1, Math.floor(h * s)), false);
  camera.aspect = w / h; camera.fov = fovDasar = THREE.MathUtils.clamp(34 / Math.min(1, camera.aspect * 0.95), 34, 54); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------------- helpers ---------------- */
let seed = 1337;
const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + rand() * (b - a);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function angLerp(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; }

function canvasTex(w, h, draw, nearest = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function noise(g, w, h, amt = 18, step = 2) { amt *= 0.22; // just a hint of grain: surfaces are clean and painted
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
    const v = (Math.random() - 0.5) * amt;
    g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
    g.fillRect(x, y, step, step);
  }
}
// loading screen: LOAD.done() hides it once the city data is in (or has failed)
const LOAD = { city: 0.1,
  show() { const k = Math.round(this.city * 100); $('ldFill').style.width = k + '%'; $('ldPct').textContent = k + '%'; },
  done() { this.city = 1; this.show(); setTimeout(() => $('loading').classList.add('off'), 250); setTimeout(() => { $('loading').classList.add('hidden'); clearInterval(window.__ldTips); }, 900); } };
LOAD.show();

// scale BoxGeometry UVs so textures tile per world unit
function boxUV(geo, w, h, d, unit = 4, unitY = 3.5) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i; const [a, b] = dims[f];
    const uy = (f === 2 || f === 3) ? unit : unitY;
    uv.setXY(k, uv.getX(k) * a / unit, uv.getY(k) * b / uy);
  }
  uv.needsUpdate = true; return geo;
}
const lam = (opts) => new THREE.MeshLambertMaterial({ ...opts });

/* ---------------- sky & light ---------------- */
const skyGroup = new THREE.Group(); scene.add(skyGroup);
const hemi = new THREE.HemisphereLight('#e6f3ff', '#c8a878', 1.7); scene.add(hemi);
const dir = new THREE.DirectionalLight('#ffe2b0', 2.6); dir.position.set(WEST[0] * 80 + NORTH[0] * 20, 45, WEST[1] * 80 + NORTH[1] * 20); scene.add(dir);

// Seen from above, houses often stand between the camera and the player. Every static material gets a soft hole there.
const WIND = { value: 0 };
const TEMBUS = { value: new THREE.Vector4(0, 0, 0, 0) }; // player's chest, radius (0 = off)
function tembus(m) {
  if (m.userData.tb || m.userData.solid || !(m.isMeshLambertMaterial || m.isMeshBasicMaterial)) return; m.userData.tb = true;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTb = TEMBUS;
    s.vertexShader = 'varying vec3 vTb;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 tb4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ntb4 = instanceMatrix * tb4;\n#endif\nvTb = (modelMatrix * tb4).xyz;');
    if (m.userData.wind) { // leaves, grass, laundry: sways more the further it is from its fixed height
      const [k, b] = m.userData.wind.map((v) => v.toFixed(3)); s.uniforms.uWind = WIND;
      s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 w0 = modelMatrix[3].xyz;\n#ifdef USE_INSTANCING\nw0 += instanceMatrix[3].xyz;\n#endif\nfloat wk = ${k} * (position.y - (${b})), wt = uWind * 1.7 + w0.x * 0.35 + w0.z * 0.27; transformed.x += wk * (sin(wt + position.y * 0.6) + 0.35 * sin(wt * 2.7 + position.z * 2.0)); transformed.z += wk * 0.6 * cos(wt * 0.8 + position.x);`);
    }
    s.fragmentShader = 'uniform vec4 uTb;\nvarying vec3 vTb;\n' + s.fragmentShader.replace('void main() {', `void main() {
      if (uTb.w > 0.0 && vTb.y > uTb.y - 0.75) {
        vec3 tD = uTb.xyz - cameraPosition; float tL = length(tD); tD /= tL; vec3 tQ = vTb - cameraPosition; float tT = dot(tQ, tD);
        if (tT < tL - 1.0) { float tK = smoothstep(uTb.w * 0.72, uTb.w, length(tQ - tD * tT)); if (tK < 0.02 + 0.98 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; }
      }`);
    m.userData.olah?.(s); // pantulan langit: bahan.js
  };
  m.customProgramCacheKey = () => 'tembus' + (m.userData.wind || '') + (m.userData.kunci || '');
}
{ const add = scene.add.bind(scene);
  const prep = (n) => { if (!n.isMesh || n.isSkinnedMesh) return; const ms = [n.material].flat(); n.castShadow = !n.userData.noShadow && ms.every((m) => !m.isMeshBasicMaterial && !m.transparent); n.receiveShadow = !ms[0].isMeshBasicMaterial; if (!n.userData.keep) ms.forEach(tembus); };
  scene.add = (...a) => { for (const o of a) o.traverse?.(prep); return add(...a); }; }
const SUN = new THREE.Vector3(0.62, 0.72, -0.42).normalize();
dir.castShadow = true; dir.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(dir.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 150 }); dir.shadow.bias = -0.0006; dir.shadow.normalBias = 0.05; dir.shadow.radius = 4; scene.add(dir.target);
function sunAt(x, z) { const q = 64 / dir.shadow.mapSize.x * 4; x = Math.round(x / q) * q; z = Math.round(z / q) * q; const y = bukit(x, z); dir.target.position.set(x, y, z); dir.position.set(x, y, z).addScaledVector(SUN, 80); }
const LANGIT = createLangit({ skyGroup, hemi, dir, fog: scene.fog, SUN, NORTH, WEST, minute: () => gameMin }); // langit.js: langit, kabut, warna cahaya, arah bayangan

/* ---------------- textures ---------------- */
const T = {};
T.asphalt = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#74747c'; g.fillRect(0, 0, w, h); noise(g, w, h, 30, 2); });
T.road = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#74747c'; g.fillRect(0, 0, w, h); noise(g, w, h, 30, 2); g.fillStyle = '#e8d9a8'; g.fillRect(30, 0, 4, 34); });
T.roadV = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#74747c'; g.fillRect(0, 0, w, h); noise(g, w, h, 30, 2); g.fillStyle = '#e8d9a8'; g.fillRect(0, 30, 34, 4); });
T.side = canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#e2cfae'; g.fillRect(0, 0, w, h); noise(g, w, h, 26, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); });
T.grass = canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#86b34a'; g.fillRect(0, 0, w, h); noise(g, w, h, 40, 2); });
T.curb = canvasTex(16, 4, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#222' : '#ddd'; g.fillRect(i * 4, 0, 4, 4); } });
const WALLS = ['#fff0cf', '#ffdca0', '#f2a27c', '#a9d8c4', '#f7efe2', '#ffd07a', '#9ccbd9', '#f5bfa8'];
T.walls = WALLS.map((col) => canvasTex(32, 28, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h); noise(g, w, h, 34, 2);
  g.fillStyle = 'rgba(60,30,10,.18)'; g.fillRect(0, h - 3, w, 3);
  const lit = Math.random() < 0.35;
  g.fillStyle = '#3a2a20'; g.fillRect(8, 6, 16, 14);
  g.fillStyle = lit ? '#f5b64e' : '#2a3540'; g.fillRect(10, 8, 12, 10);
  g.fillStyle = '#3a2a20'; g.fillRect(15, 8, 2, 10);
}));
T.roof = canvasTex(16, 16, (g, w, h) => { g.fillStyle = '#5a4a40'; g.fillRect(0, 0, w, h); noise(g, w, h, 30, 2); });
T.shoe = canvasTex(8, 8, (g) => { for (let y = 0; y < 8; y += 2) for (let x = 0; x < 8; x += 2) { g.fillStyle = ['#111', '#eee', '#888', '#eee'][(Math.random() * 4) | 0]; g.fillRect(x, y, 2, 2); } });
T.shirt = canvasTex(16, 16, (g, w, h) => { g.fillStyle = '#e9e7e2'; g.fillRect(0, 0, w, h); noise(g, w, h, 22, 2); });
T.shorts = canvasTex(16, 16, (g, w, h) => { g.fillStyle = '#d4d6d8'; g.fillRect(0, 0, w, h); noise(g, w, h, 30, 2); g.fillStyle = '#9aa0a8'; g.fillRect(7, 0, 1, 16); });

/* ---------------- world: real Kota Kediri from OpenStreetMap ----------------
   assets/kediri.json is generated by tools/build_kediri.py (map data © OpenStreetMap contributors, ODbL).
   Game frame = OSM metres rotated so the start area's frontage road (Jl. Dr. Wahidin) runs along z = 0. */
const solids = [];      // AABB colliders {x0,x1,z0,z1} for props (game frame)
function addSolid(x0, x1, z0, z1) { solids.push({ x0, x1, z0, z1 }); }
const CAFE = { x: 20, z: 20 };
const CAFE_LOT = { x0: 4, x1: 36, z0: 5, z1: 30 };
let LANDMARK = null; // landmark.js
let tinggiJalan = () => 0; // muka aspal, trotoar dan landasan; diisi setelah jaringan jalan siap
function groundY(x, z) { const papan = lantaiDermaga(x, z); if (papan !== null) return papan; return x > CAFE_LOT.x0 && x < CAFE_LOT.x1 && z > CAFE_LOT.z0 && z < CAFE_LOT.z1 ? 0.25 : bukit(x, z) + Math.max(LANDMARK ? LANDMARK.tinggi(x, z) : 0, tinggiJalan(x, z)); }
const diAtasTanah = (p) => p.y - bukit(p.x, p.z); // tinggi di atas tanah setempat, bukan di atas dataran kota
const CLS_W = [12, 11, 9, 7.5, 6, 5, 3.6, 3.5, 4];

// ---- occupancy / height grid (1 m cells, OSM frame, drawn with a 2D canvas) ----
const gridC = document.createElement('canvas'); gridC.width = GW; gridC.height = GH;
const gctx = gridC.getContext('2d', { willReadFrequently: true });
gctx.fillStyle = '#000'; gctx.fillRect(0, 0, GW, GH); gctx.setTransform(IMG_FROM_GAME);
const polyPath = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const linePath = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
// water is solid…
gctx.fillStyle = 'rgb(255,0,0)';
for (const w of MAP.water) { gctx.beginPath(); polyPath(gctx, w.o); for (const h of w.h) polyPath(gctx, h); gctx.fill('evenodd'); }
// …except where a road crosses it (bridges)
gctx.globalCompositeOperation = 'destination-out'; gctx.lineCap = 'round'; gctx.lineJoin = 'round';
for (const r of MAP.roads) { if (r.c > 6) continue; gctx.lineWidth = r.w + 0.6; gctx.beginPath(); linePath(gctx, r.p); gctx.stroke(); }
gctx.globalCompositeOperation = 'source-over';
let OCC, HGT; // filled by finishGrid()
function gridBox(x, z, w, d, h, yaw = 0) { // solid prop drawn into the grid (game frame, rotated box)
  gctx.save(); gctx.translate(x, z); gctx.rotate(-yaw); gctx.fillStyle = `rgb(255,${Math.min(255, Math.round(h * 4))},0)`; gctx.fillRect(-w / 2, -d / 2, w, d); gctx.restore();
}
function finishGrid() {
  const d = gctx.getImageData(0, 0, GW, GH).data; const n = GW * GH;
  OCC = new Uint8Array(n); HGT = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const r = d[i * 4]; if (r >= 128) { OCC[i] = 1; HGT[i] = Math.min(255, Math.round(d[i * 4 + 1] * 255 / r)); } }
}
const cellOf = (x, z) => { const [u, v] = toImg(x, z); const i = Math.floor(u), j = Math.floor(v); return (i < 0 || j < 0 || i >= GW || j >= GH) ? -1 : j * GW + i; };
let HIDUP = null; // hidup.js
let KOTA = null; // the rest of the city (kota.js), set once the game runs
// 1 m cells in the OSM frame: the core grid, else the streamed city tiles. 0 = free, 1 = blocked, -1 = not loaded
const occUV = (i, j) => (i >= 0 && j >= 0 && i < GW && j < GH ? OCC[j * GW + i] : KOTA?.ready ? KOTA.occ(i, j) : -1);
function heightAt(x, z) { const k = cellOf(x, z); if (k >= 0) return HGT[k] / 4; if (!KOTA?.ready) return 0; const [u, v] = toImg(x, z); return KOTA.hgt(Math.floor(u), Math.floor(v)); }
function freeAt(x, z, r = 0) {
  for (const [dx, dz] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) { const [u, v] = toImg(x + dx, z + dz); if (occUV(Math.floor(u), Math.floor(v)) !== 0) return false; }
  return true;
}

// ---- shared geometry builder ----
class GeoBuf {
  constructor() { this.pos = []; this.uv = []; this.col = []; this.idx = []; this.n = 0; }
  v(x, y, z, u = 0, w = 0, c) { this.pos.push(x, y, z); this.uv.push(u, w); if (c) this.col.push(c.r, c.g, c.b); return this.n++; }
  upTri(a, b, c) { const P = this.pos, ax = P[a * 3], az = P[a * 3 + 2]; const bx = P[b * 3] - ax, bz = P[b * 3 + 2] - az, cx = P[c * 3] - ax, cz = P[c * 3 + 2] - az; if (bz * cx - bx * cz >= 0) this.idx.push(a, b, c); else this.idx.push(a, c, b); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); if (this.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setIndex(this.idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
  mesh(mat) { const m = new THREE.Mesh(this.geo(), mat); scene.add(m); return m; }
}
function addStrip(buf, p, w, y, uvS = 0.25, joints = true) {
  const h = w / 2;
  for (let i = 0; i < p.length - 2; i += 2) {
    const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3]; const L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue;
    const nx = -(bz - az) / L * h, nz = (bx - ax) / L * h;
    const q = [[ax + nx, az + nz], [ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz]].map(([x, z]) => buf.v(x, y, z, x * uvS, z * uvS));
    buf.upTri(q[0], q[1], q[2]); buf.upTri(q[0], q[2], q[3]);
  }
  if (joints) for (let i = 0; i < p.length; i += 2) {
    const c = buf.v(p[i], y, p[i + 1], p[i] * uvS, p[i + 1] * uvS); const ring = [];
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const x = p[i] + Math.cos(a) * h, z = p[i + 1] + Math.sin(a) * h; ring.push(buf.v(x, y, z, x * uvS, z * uvS)); }
    for (let k = 0; k < 8; k++) buf.upTri(c, ring[k], ring[(k + 1) % 8]);
  }
}
function offsetLine(p, off) { // parallel polyline (per-vertex averaged normals)
  const out = []; const n = p.length / 2;
  for (let i = 0; i < n; i++) {
    let nx = 0, nz = 0;
    for (const j of [i - 1, i]) { if (j < 0 || j >= n - 1) continue; const dx = p[j * 2 + 2] - p[j * 2], dz = p[j * 2 + 3] - p[j * 2 + 1], L = Math.hypot(dx, dz) || 1; nx += -dz / L; nz += dx / L; }
    const L = Math.hypot(nx, nz) || 1; out.push(p[i * 2] + nx / L * off, p[i * 2 + 1] + nz / L * off);
  }
  return out;
}
function shapeGeo(outer, holes = [], uvS = 0.1) { // flat polygon in the xz plane, facing up
  const toV = (p) => { const a = []; for (let i = 0; i < p.length; i += 2) a.push(new THREE.Vector2(p[i], -p[i + 1])); return a; };
  const s = new THREE.Shape(toV(outer)); for (const h of holes) s.holes.push(new THREE.Path(toV(h)));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvS, uv.getY(i) * uvS);
  return g;
}

// ---- ground ----
T.ground = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#a5c265'; g.fillRect(0, 0, w, h); noise(g, w, h, 34, 2); for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < 0.5 ? '#b3cc72' : '#97b858'; g.fillRect(Math.random() * w, Math.random() * h, 4, 3); } });
let groundMesh; // follows the player in 5 m steps (one texture repeat)
{
  const [mx, mz] = toGame((CX0 + CX1) / 2, (CZ0 + CZ1) / 2);
  const g = new THREE.PlaneGeometry(6000, 6000); g.rotateX(-Math.PI / 2); g.translate(mx, 0, mz);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1200, uv.getY(i) * 1200);
  groundMesh = new THREE.Mesh(g, lam({ map: T.ground })); groundMesh.userData = { noShadow: true, x: Math.round(mx / 5) * 5, z: Math.round(mz / 5) * 5 }; scene.add(groundMesh);
}
// shared geometries/materials
const sideMat = lam({ map: T.side });
const grassMat = lam({ map: T.grass });
const roofMat = lam({ map: T.roof });
const trunkMat = lam({ color: '#8a5a38' });
const leafMats = ['#b6d892', '#d8f0b0', '#a4cc86'].map((c) => lam({ color: c, vertexColors: true }));
for (const m of leafMats) m.userData.wind = [0.03, -1.6];
const leafGeo = crownGeo();
const trunkGeo = new THREE.CylinderGeometry(0.17, 0.27, 3, 10);
function tree(x, z, s = 1) { // single (prop) tree with an AABB collider
  const g = new THREE.Group();
  const t = new THREE.Mesh(trunkGeo, trunkMat); t.position.y = 1.5; g.add(t);
  const l1 = new THREE.Mesh(leafGeo, pick(leafMats)); l1.position.y = 3.9; g.add(l1);
  g.position.set(x, groundY(x, z), z); g.scale.setScalar(s); g.rotation.y = rand() * 6; scene.add(g);
  addSolid(x - 0.35, x + 0.35, z - 0.35, z + 0.35);
}

// ---- parks / alun-alun ----
{
  const pitchMat = lam({ map: canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, w, h); noise(g, w, h, 26, 2); }) });
  for (const pk of MAP.parks) { const m = new THREE.Mesh(shapeGeo(pk.p, [], 0.2), pk.k ? pitchMat : grassMat); m.position.y = 0.012; scene.add(m); }
}
// ---- Sungai Brantas ----
const riverTex = canvasTex(32, 64, (g, W, H) => { g.fillStyle = '#6db7c6'; g.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { g.fillStyle = Math.random() < 0.5 ? '#8fd0da' : '#5aa5b6'; g.fillRect(Math.random() * W, Math.random() * H, 1, 2 + Math.random() * 7); } for (let i = 0; i < 10; i++) { g.fillStyle = '#c8dce0'; g.fillRect(Math.random() * W, Math.random() * H, 1, 2); } });
const SUNGAI = createSungai({ scene, lam, canvasTex, offsetLine, shapeGeo, airMat: air(lam({ map: riverTex })) });
SUNGAI.lubang(groundMesh.material); SUNGAI.lubang(grassMat); // river and ponds lie below the ground (sungai.js)
const bangunSungai = (air) => SUNGAI.bangun(air, [...MAP.roads.map((r) => [r.p, r.w + (pavR(r) ? pavR(r) * 2 + 0.2 : 0.8), r.b && r.c <= 6]), ...MAP.rails.map((p) => [p, 4, true]), [[-698, -606, -500, -615], 16.6, false]]); // the last one: Jembatan Brawijaya with its median
// ---- one-way streets (OSM): directed centrelines matched to graph edges and used to drop the centre dash ----
const OW_CELL = 24, OW_HASH = new Map(); // segments in the game frame, bucketed by cell
if (ONEWAY && ONEWAY.dir) for (const line of ONEWAY.dir) {
  for (let i = 0; i < line.length - 2; i += 2) {
    const x0 = line[i], z0 = line[i + 1], dx = line[i + 2] - x0, dz = line[i + 3] - z0, L = Math.hypot(dx, dz); if (L < 0.5) continue;
    const seg = { x0, z0, ux: dx / L, uz: dz / L, L };
    for (let cx = Math.floor(Math.min(x0, x0 + dx) / OW_CELL); cx <= Math.floor(Math.max(x0, x0 + dx) / OW_CELL); cx++)
      for (let cz = Math.floor(Math.min(z0, z0 + dz) / OW_CELL); cz <= Math.floor(Math.max(z0, z0 + dz) / OW_CELL); cz++) {
        const k = cx + ',' + cz; let a = OW_HASH.get(k); if (!a) { a = []; OW_HASH.set(k, a); } a.push(seg);
      }
  }
}
// Does an edge at (mx,mz) heading (dirx,dirz) lie on a one-way street? +1 = travel agrees with (dirx,dirz), -1 = opposite, 0 = not one-way.
function onewayHit(mx, mz, dirx, dirz) {
  if (!OW_HASH.size) return 0;
  const dl = Math.hypot(dirx, dirz); if (dl < 1e-4) return 0; const ex = dirx / dl, ez = dirz / dl;
  let best = 5.0, dot = 0; const cx = Math.floor(mx / OW_CELL), cz = Math.floor(mz / OW_CELL);
  for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) {
    const arr = OW_HASH.get(a + ',' + b); if (!arr) continue;
    for (const s of arr) {
      const d = Math.abs(ex * s.ux + ez * s.uz); if (d < 0.8) continue; // not aligned (cross street)
      let t = (mx - s.x0) * s.ux + (mz - s.z0) * s.uz; if (t < 0) t = 0; else if (t > s.L) t = s.L;
      const px = s.x0 + s.ux * t, pz = s.z0 + s.uz * t, pd = Math.hypot(px - mx, pz - mz);
      if (pd < best) { best = pd; dot = ex * s.ux + ez * s.uz; }
    }
  }
  return dot > 0 ? 1 : dot < 0 ? -1 : 0;
}

// ---- bridges: walkers can't step onto a pavement over water, so they hug the deck edge instead of the middle ----
let BR_BUILT = -1; const BR_CELL = 24, BR_HASH = new Map();
function buildBridges() { // (re)hash bridge road segments with their half-width; MAP.roads grows once when the streamed city loads
  BR_HASH.clear();
  for (const r of MAP.roads) {
    if (!r.b || r.c > 6) continue; const p = r.p, hw = r.w / 2;
    for (let i = 0; i < p.length - 2; i += 2) {
      const x0 = p[i], z0 = p[i + 1], dx = p[i + 2] - x0, dz = p[i + 3] - z0, L = Math.hypot(dx, dz); if (L < 0.5) continue;
      const seg = { x0, z0, ux: dx / L, uz: dz / L, L, hw };
      for (let cx = Math.floor(Math.min(x0, x0 + dx) / BR_CELL); cx <= Math.floor(Math.max(x0, x0 + dx) / BR_CELL); cx++)
        for (let cz = Math.floor(Math.min(z0, z0 + dz) / BR_CELL); cz <= Math.floor(Math.max(z0, z0 + dz) / BR_CELL); cz++) {
          const k = cx + ',' + cz; let a = BR_HASH.get(k); if (!a) { a = []; BR_HASH.set(k, a); } a.push(seg);
        }
    }
  }
  BR_BUILT = MAP.roads.length;
}
function bridgeHalfWidth(x, z) { // deck half-width if (x,z) sits on a bridge, else 0
  if (BR_BUILT !== MAP.roads.length) buildBridges();
  if (!BR_HASH.size) return 0;
  const cx = Math.floor(x / BR_CELL), cz = Math.floor(z / BR_CELL);
  for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) {
    const arr = BR_HASH.get(a + ',' + b); if (!arr) continue;
    for (const s of arr) { let t = (x - s.x0) * s.ux + (z - s.z0) * s.uz; if (t < 0) t = 0; else if (t > s.L) t = s.L; if (Math.hypot(s.x0 + s.ux * t - x, s.z0 + s.uz * t - z) <= s.hw + 1.0) return s.hw; }
  }
  return 0;
}

// ---- roads ----
{
  const bufs = { side: new GeoBuf(), serv: new GeoBuf(), minor: new GeoBuf(), major: new GeoBuf(), dash: new GeoBuf(), bridge: new GeoBuf() };
  for (const r of MAP.roads) {
    if (pavR(r)) addStrip(bufs.side, r.p, r.w + 2 * pavR(r), r.c <= 3 ? 0.032 : 0.026);
    if (r.c <= 3) { addStrip(bufs.major, r.p, r.w, 0.06 + (3 - r.c) * 0.004); }
    else if (r.c <= 6) addStrip(bufs.minor, r.p, r.w, 0.05);
    else addStrip(bufs.serv, r.p, r.w, 0.04);
    if (r.c <= 2) { // centre dashes
      let carry = 0; const p = r.p;
      for (let i = 0; i < p.length - 2; i += 2) {
        const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L = Math.hypot(dx, dz); if (L < 0.01) continue;
        if (!onewayHit(ax + dx / 2, az + dz / 2, dx, dz)) for (let s = carry; s < L; s += 6) { const e = Math.min(L, s + 3); addStrip(bufs.dash, [ax + dx * s / L, az + dz * s / L, ax + dx * e / L, az + dz * e / L], 0.22, 0.075, 1, false); } // no centre line on a one-way street
        carry = ((carry - L) % 6 + 6) % 6;
      }
    }
    if (r.b && r.c <= 6) for (const sg of [-1, 1]) { // bridge railings (vertical strips)
      const q = offsetLine(r.p, sg * (r.w / 2 + 0.15)); const B = bufs.bridge;
      for (let i = 0; i < q.length - 2; i += 2) { const a0 = B.v(q[i], 0, q[i + 1]), b0 = B.v(q[i + 2], 0, q[i + 3]), a1 = B.v(q[i], 1.1, q[i + 1]), b1 = B.v(q[i + 2], 1.1, q[i + 3]); B.idx.push(a0, b1, b0, a0, a1, b1); }
    }
  }
  bufs.side.mesh(sideMat);
  bufs.serv.mesh(lam({ map: T.side, color: '#f0e4cc' }));
  bufs.minor.mesh(aspal(lam({ map: T.asphalt, color: '#fff2e0' })));
  bufs.major.mesh(aspal(lam({ map: T.asphalt })));
  bufs.dash.mesh(lam({ color: '#fff6dc' }));
  bufs.bridge.mesh(lam({ color: '#d8d2c4', side: THREE.DoubleSide }));
}

// ---- railway (kereta.js): the centre's tracks now, the rest of the city when it has loaded ----
// the two map files leave a gap where the centre's crop ends; these pieces close it
MAP.rails.push([366.0, 96.0, 366.7, 112.3], [327.8, -695.5, 327.5, -700.0, 326.2, -727.0]);
const REL = createRel({ scene, lam, canvasTex, offsetLine }); REL.tambah(MAP.rails); REL.gambar();

// ---- buildings (extruded OSM footprints, merged per 200 m chunk) ----
// 8 m x 7 m of wall: upper row windows with shutters, lower row a door and a window with a flower box
const WALL_TEX = canvasTex(1024, 896, (g, w, h) => {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h);
  for (const [cx, cy, kind] of [[0, 0, 0], [512, 0, 1], [0, 448, 2], [512, 448, 3]]) {
    const gr = g.createLinearGradient(0, cy, 0, cy + 448); gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(160,90,40,.14)'); g.fillStyle = gr; g.fillRect(cx, cy, 512, 448);
    const R = (x, y, ww, hh, c, q = 14) => { g.fillStyle = c; g.beginPath(); g.roundRect(cx + x, cy + y, ww, hh, q); g.fill(); };
    const glass = (x, y, ww, hh) => { const q = g.createLinearGradient(0, cy + y, 0, cy + y + hh); q.addColorStop(0, '#a9dbe2'); q.addColorStop(1, '#5fa3b5'); R(x, y, ww, hh, q, 8); g.save(); g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx + x + ww * 0.15, cy + y + hh); g.lineTo(cx + x + ww * 0.6, cy + y); g.lineTo(cx + x + ww * 0.85, cy + y); g.lineTo(cx + x + ww * 0.4, cy + y + hh); g.fill(); g.restore(); };
    R(0, 0, 512, 18, 'rgba(120,60,20,.12)', 0); R(0, 412, 512, 36, 'rgba(140,75,30,.2)', 0);
    if (kind === 2) { // wooden double door
      R(150, 96, 212, 316, 'rgba(90,40,10,.18)', 10); R(142, 84, 212, 328, '#fff3dc', 10);
      for (const x of [156, 252]) { R(x, 98, 88, 314, '#b9693a', 6); R(x + 12, 112, 64, 96, '#8fc7d0', 6); R(x + 12, 226, 64, 170, '#a55a30', 6); } R(236, 250, 10, 40, '#f2c14e', 5); R(262, 250, 10, 40, '#f2c14e', 5); R(120, 404, 256, 20, '#d8c3a0', 6);
    } else {
      const y = kind === 3 ? 120 : 92; R(138, y + 12, 256, 216, 'rgba(90,40,10,.18)'); R(130, y, 252, 216, '#fffdf6'); glass(146, y + 16, 102, 184); glass(264, y + 16, 102, 184); R(114, y + 208, 284, 22, '#f1d9b0', 8);
      if (kind === 0) for (const x of [66, 388]) { R(x, y, 56, 216, '#3f8f83', 8); for (let q = 0; q < 10; q++) R(x + 8, y + 14 + q * 20, 40, 8, '#317469', 4); }
      if (kind === 1) { for (let q = 0; q < 9; q++) { g.fillStyle = q % 2 ? '#fff3dc' : '#e2583e'; g.beginPath(); g.roundRect(cx + 112 + q * 32, cy + y - 34, 32, 64, [0, 0, 16, 16]); g.fill(); } }
      if (kind === 3) { R(122, y + 218, 268, 40, '#c8693c', 10); for (let q = 0; q < 14; q++) { g.fillStyle = ['#5da23c', '#7cbc48', '#e98a9c', '#5da23c', '#f2b53c'][q % 5]; g.beginPath(); g.arc(cx + 138 + q * 18, cy + y + 208 + (q % 3) * 6, 15, 0, 7); g.fill(); } }
    }
  }
}); WALL_TEX.anisotropy = 8;
const ROOF_TEX = canvasTex(256, 256, (g, w, h) => { // clay tiles; tinted per house
  g.fillStyle = '#d8c0b0'; g.fillRect(0, 0, w, h);
  for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { const X = x * 32 + (y & 1) * 16, Y = y * 32; g.fillStyle = 'rgba(70,20,5,.35)'; g.beginPath(); g.roundRect(X, Y - 6, 32, 42, [0, 0, 16, 16]); g.fill(); g.fillStyle = ['#ffffff', '#f4e6de', '#fff4ec'][(x * 7 + y * 3 + 30) % 3]; g.beginPath(); g.roundRect(X + 1, Y - 8, 29, 38, [0, 0, 14, 14]); g.fill(); }
}); ROOF_TEX.anisotropy = 8;
const FLAT_TEX = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,90,60,.2)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); });
// roofs, shared by the hand-made centre and the streamed city: tiled hip roof with eaves, or a flat slab with a rim
const EAVE = 0.6;
function addRoof(R, F, b, hip, rc) { // R = tiled buffer, F = flat buffer; returns the height of the top
  const p = b.p, n = p.length / 2, h = b.hh ?? b.h;
  const out = (q, d) => { const dx = p[q * 2] - b.cx, dz = p[q * 2 + 1] - b.cz, L = Math.hypot(dx, dz) || 1; return [p[q * 2] + dx / L * d, p[q * 2 + 1] + dz / L * d]; };
  if (hip) {
    const top = h + Math.min(2.6, 1.3 + Math.sqrt(b.h) * 0.35);
    for (let i = 0; i < n; i++) {
      const [ex, ez] = out(i, EAVE), [fx, fz] = out((i + 1) % n, EAVE), D = Math.hypot(fx - ex, fz - ez), H = Math.hypot((ex + fx) / 2 - b.cx, (ez + fz) / 2 - b.cz);
      const a = R.v(ex, h - 0.15, ez, 0, 0, rc), c = R.v(fx, h - 0.15, fz, D / 3, 0, rc), t = R.v(b.cx, top, b.cz, D / 6, H / 3, rc); R.upTri(t, a, c);
    }
    return top;
  }
  const E = 0.22, y1 = h + 0.28, contour = [], ccw = (() => { let a = 0; for (let i = 0, j = n - 1; i < n; j = i++) a += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1]; return a > 0; })();
  const base = F.n; for (let i = 0; i < n; i++) { const [x, z] = out(i, E); contour.push(new THREE.Vector2(x, z)); F.v(x, y1, z, x / 3, z / 3, rc); }
  for (const t of THREE.ShapeUtils.triangulateShape(contour, [])) F.upTri(base + t[0], base + t[1], base + t[2]);
  for (let i = 0; i < n; i++) { const a = contour[i], c = contour[(i + 1) % n], q = [F.v(a.x, h - 0.12, a.y, 0, 0, rc), F.v(c.x, h - 0.12, c.y, 1, 0, rc), F.v(a.x, y1, a.y, 0, 0.1, rc), F.v(c.x, y1, c.y, 1, 0.1, rc)]; ccw ? F.idx.push(q[0], q[3], q[1], q[0], q[2], q[3]) : F.idx.push(q[0], q[1], q[3], q[0], q[3], q[2]); }
  return y1;
}
const wallMatV = jendela(lam({ map: WALL_TEX, vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: canvasTex(512, 448, (g, w, h) => { // lit windows after dark
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.scale(0.5, 0.5);
  for (const [x, y, ww, hh, c] of [[146, 108, 102, 184, '#ffc766'], [264, 108, 102, 184, '#ffc766'], [658, 108, 102, 184, '#3a3020'], [776, 108, 102, 184, '#e8a850'], [168, 560, 64, 96, '#ffb85a'], [264, 560, 64, 96, '#ffb85a'], [658, 584, 102, 184, '#ffd07a'], [776, 584, 102, 184, '#ffd07a']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, ww, hh, 6); g.fill(); }
}) }));
const roofMatV = lam({ map: ROOF_TEX, vertexColors: true, side: THREE.DoubleSide }), flatMatV = lam({ map: FLAT_TEX, vertexColors: true });
const C = (h) => new THREE.Color(h);
const WALLC = WALLS.map(C), TILE = ['#e0683c', '#ea7a48', '#cc5630', '#d8714a'].map(C), FLAT = ['#d9c6a6', '#c9b699', '#e3d3b6', '#c4b8a4'].map(C);
// OSM footprints often reach over the pavement or into the carriageway. Every footprint is cut back to the building line
// (street + pavement, jalan.js), so nobody walks through a house. One that lies almost wholly in the street is dropped.
const denahAman = (() => {
  const CELL = 24, grid = new Map(), key = (i, j) => i * 100003 + j;
  for (const r of MAP.roads) {
    const H = koridor(r.c, r.w); if (!H) continue; const p = r.p;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const s = [p[i], p[i + 1], p[i + 2], p[i + 3], H];
      for (let a = Math.floor((Math.min(s[0], s[2]) - H) / CELL); a <= Math.floor((Math.max(s[0], s[2]) + H) / CELL); a++)
        for (let b = Math.floor((Math.min(s[1], s[3]) - H) / CELL); b <= Math.floor((Math.max(s[1], s[3]) + H) / CELL); b++) { const k = key(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
    }
  }
  return (p) => {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
    const S = new Set(); for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) for (const s of grid.get(key(a, b)) || []) S.add(s);
    return pangkas(p, S);
  };
})();
for (const b of MAP.bld) { const p = denahAman(b.p); if (p) b.p = p; else b.cut = true; }
const BLD = MAP.bld.map((b) => { let cx = 0, cz = 0; const n = b.p.length / 2; for (let i = 0; i < b.p.length; i += 2) { cx += b.p[i]; cz += b.p[i + 1]; } return { ...b, cx: cx / n, cz: cz / n }; });
let SHOPS = null; // set once the shops are known; such a building gets its front from toko.js
const isShop = (b) => !!SHOPS && SHOPS().some((s) => Math.hypot(b.cx - s.gx, b.cz - s.gz) < 40 && KOTA.bldAt(s.gx, s.gz) === b);
const GEDUNG = createGedung({ THREE, lam, canvasTex, addRoof, TILEC: TILE, FLATC: FLAT });
await GEDUNG.load().catch((e) => console.warn('gedung', e)); // without it every building is a plain house
// landmark buildings: nearest footprint to each OSM landmark point
const LM = {}; for (const l of MAP.lm) LM[l.id] = l;
const LM_BLD = {};
for (const id of ['masjid', 'klenteng', 'mall', 'plaza']) {
  const l = LM[id]; if (!l) continue; let best = null, bd = 45;
  for (const b of BLD) { const d = Math.hypot(b.cx - l.x, b.cz - l.z); if (d < bd) { bd = d; best = b; } }
  if (best) { LM_BLD[id] = best; best.lmk = id; }
}
const LM_STYLE = { masjid: { wall: '#eeeae0', roof: '#2f7a4a', h: 9 }, klenteng: { wall: '#b3262a', roof: '#c8552a', h: 7 }, mall: { wall: '#cfcac0', roof: '#77706a', h: 16 }, plaza: { wall: '#d8d4cc', roof: '#77706a', h: 14 } };
// client-named buildings (brief): the OSM footprint under each Google Maps pin gets its own colours,
// a painted facade on the side that faces the road and a name board. Everything else stays a plain house/ruko.
const NAMED = [
  { id: 'aries', name: 'ARIES MOTOR', ll: [-7.8156213, 112.0135838], kind: 'showroom', wall: '#e9eef2', roof: '#8a8f96', accent: '#c8102e', fg: '#fff', h: 9 },
  { id: 'skdp', name: 'SKDP.', ll: [-7.8178821, 112.0128239], kind: 'cafe', wall: '#2e2c2a', roof: '#3a3634', accent: '#f2e8d2', fg: '#1a1a1a', h: 8 },
  { id: 'surya', name: 'GRAND SURYA', ll: [-7.817707, 112.0132129], kind: 'hotel', street: 'Jalan Dhoho', wall: '#e2e0da', roof: '#9a978f', accent: '#8a1f1f', fg: '#ffd86a', h: 9, hx: 9 },
  { id: 'tropis', name: 'TROPIS COFFEE', ll: [-7.8190061, 112.0106658], pick: [-136.3, -58.5], street: 'Jalan Dokter Setiabudi', kind: 'cafe', wall: '#a9a69c', roof: '#9c5a3c', accent: '#ffd86a', fg: '#1d3a22', h: 3.6, hx: 3.6 },
  { id: 'setiabudi', name: 'SETIABUDI 6AM', ll: [-7.8187911, 112.0107452], kind: 'cafe', street: 'Jalan Dokter Setiabudi', wall: '#f0ece2', roof: '#6a625c', accent: '#1f3a5a', fg: '#fff', h: 6 },
  { id: 'astonish', name: 'ASTONISH', ll: [-7.8199108, 112.0106423], kind: 'cafe', wall: '#222', roof: '#3a3634', accent: '#e9c46a', fg: '#1a1a1a', h: 6 },
  { id: 'sopo', name: 'WARKOP SOPO 1970', ll: [-7.8178701, 112.0100124], kind: 'warkop', wall: '#8a5a32', roof: '#7a3e28', accent: '#f6d36b', fg: '#3a1e0e', h: 5 },
  { id: 'rukunwarga', name: 'TOKO KOPI RUKUN WARGA', pick: [175.4, -336.3], street: 'Jalan Stasiun', kind: 'cafe', wall: '#4a4440', roof: '#3a3634', accent: '#f4f1ea', fg: '#1a1a1a', h: 5, hx: 5 },
  { id: 'st18', name: 'ST 18', pick: [233, -357.7], street: 'Jalan Stasiun', kind: 'cafe', wall: '#ece4cf', roof: '#8a8276', accent: '#1f5a46', fg: '#f4ecd4', h: 8, hx: 8 },
  { id: 'mart', name: 'DOLAN MART', pick: [64.5, 25.9], street: 'Jalan Dhoho', kind: 'mart', wall: '#fff1d2', roof: '#b5482f', accent: '#e2583e', fg: '#fff', h: 6.2, hx: 6.2 }, // across the street from Texture Coffee
  { id: 'giekie', name: 'GIE KIE KONG SOE', ll: [-7.8177181, 112.0110774], kind: 'temple', wall: '#b8302a', roof: '#2f6a4a', accent: '#b3262a', fg: '#ffd24a', h: 6 },
  { id: 'filadelfia', name: 'GEREJA FILADELFIA', ll: [-7.8180620, 112.0108344], street: 'Jalan Dokter Setiabudi', kind: 'church', wall: '#f2efe6', roof: '#7a4430', accent: '#1f3a68', fg: '#ffd86a', h: 7 },
];
{
  const lat0 = -7.81925, lon0 = 112.01125, kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 110540; // same frame as tools/build_kediri.py
  const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
  for (const nb of NAMED) {
    const [x, z] = nb.pick || toGame((nb.ll[1] - lon0) * kx, -(nb.ll[0] - lat0) * kz);
    let best = BLD.find((b) => !b.nm && !b.lmk && inPoly(b.p, x, z)) || null;
    if (!best) { let bd = 25; for (const b of BLD) { const d = Math.hypot(b.cx - x, b.cz - z); if (!b.nm && !b.lmk && d < bd) { bd = d; best = b; } } }
    if (best) { best.nm = nb; nb.b = best; }
  }
}
for (const b of BLD) if (b.nm || b.lmk) b.cut = false; // a building with a name always stays, even when its footprint could not be cut back
for (const b of BLD) if (b.l === 'stasiun') b.cut = true; // Stasiun Kediri is modelled by stasiun.js
// Mako Polres Kediri Kota: hand-built compound on Jl. Brawijaya (the OSM data here is only plain kampung ruko, no police complex).
// Gate faces Jl. Brawijaya (-z); behind it a parade ground, then the HQ block with two flagpoles. Clear the generic footprints under it.
const MAKO = { x0: -164, x1: -128, z0: -610, z1: -576 };
const CLEAR = [MAKO, BANDARA]; // hand-built compounds: no map footprints, name boards, grass or bushes inside
// Jembatan Brawijaya: a divided bridge over the Brantas (two streamed one-way carriageways). The gap between them is a
// planted MEDIAN, not road — walkers are pushed to the outer lanes and the median gets a kerb, lamps and golden gateways.
const BRW = (() => {
  const W = [-692.25, -606.25], E = [-506.45, -614.75], cx = (W[0] + E[0]) / 2, cz = (W[1] + E[1]) / 2;
  let dx = E[0] - W[0], dz = E[1] - W[1]; const len = Math.hypot(dx, dz); dx /= len; dz /= len;
  return { cx, cz, dx, dz, ax: -dz, az: dx, half: len / 2, yaw: Math.atan2(-dz, dx), carr: 3.65, span: 8.15, medHalf: 1.5 };
})();
// the old railings between the two carriageways: the planted median replaces them, only the outer pair stays
const noRail = (x, z) => { const rx = x - BRW.cx, rz = z - BRW.cz; return Math.abs(rx * BRW.dx + rz * BRW.dz) < BRW.half + 6 && Math.abs(rx * BRW.ax + rz * BRW.az) < BRW.span - 2; };
// if (x,z) is on the Brawijaya deck, the outer-lane spot on the same side (keeps walkers off the central median)
function brwOuter(x, z) {
  const rx = x - BRW.cx, rz = z - BRW.cz, along = rx * BRW.dx + rz * BRW.dz, across = rx * BRW.ax + rz * BRW.az;
  if (Math.abs(along) > BRW.half + 1 || Math.abs(across) > BRW.span + 3) return null;
  const want = (across >= 0 ? 1 : -1) * (BRW.span - 0.7);
  return [BRW.cx + BRW.dx * along + BRW.ax * want, BRW.cz + BRW.dz * along + BRW.az * want];
}
for (const b of BLD) {
  if (b.nm || b.lmk) continue;
  let a = 1e9, A = -1e9, c = 1e9, C = -1e9; const p = b.p;
  for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); A = Math.max(A, p[i]); c = Math.min(c, p[i + 1]); C = Math.max(C, p[i + 1]); }
  if (A > MAKO.x0 && a < MAKO.x1 && C > MAKO.z0 && c < MAKO.z1) b.cut = true; // footprint overlaps the compound: leave it out
}
// road mask (1 m cells, same grid as OCC): R = on the carriageway, G = on the centre line.
// Used to drop OSM footprints that sit across a street (otherwise gangs look open but are walled off)
// and to keep scattered trees off the tarmac.
const ROADM = (() => {
  const c = document.createElement('canvas'); c.width = GW; c.height = GH;
  const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(IMG_FROM_GAME); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgb(255,0,0)'; for (const r of MAP.roads) { if (r.c > 7) continue; g.lineWidth = r.w + 0.8; g.beginPath(); linePath(g, r.p); g.stroke(); }
  g.strokeStyle = 'rgb(255,255,0)'; for (const r of MAP.roads) { if (r.c > 6 || r.b) continue; g.lineWidth = 1.6; g.beginPath(); linePath(g, r.p); g.stroke(); }
  const d = g.getImageData(0, 0, GW, GH).data, m = new Uint8Array(GW * GH);
  for (let i = 0; i < m.length; i++) m[i] = (d[i * 4] >= 128 ? 1 : 0) | (d[i * 4 + 1] >= 128 ? 2 : 0);
  return m;
})();
// On the asphalt of any street of the whole city (the mask above only covers the hand-made centre). tepi = extra margin in metres.
const JALAN = new Map(), JCELL = 24; let jalanN = 0;
function siapkanJalan() {
  for (; jalanN < MAP.roads.length; jalanN++) { // MAP.roads grows once, when the streamed city loads
    const r = MAP.roads[jalanN], p = r.p, R = r.w / 2 + 4; if (r.c > 7) continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const s = [p[i], p[i + 1], p[i + 2], p[i + 3], r.w / 2, pavR(r), r.c <= 3 ? 0.06 + (3 - r.c) * 0.004 : r.c <= 6 ? 0.05 : 0.04, r.c <= 3 ? 0.032 : 0.026], n = Math.max(1, Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 12)), seen = new Set();
      for (let q = 0; q <= n; q++) for (const a of [-R, R]) for (const b of [-R, R]) { const key = `${Math.floor((s[0] + (s[2] - s[0]) * q / n + a) / JCELL)},${Math.floor((s[1] + (s[3] - s[1]) * q / n + b) / JCELL)}`; if (seen.has(key)) continue; seen.add(key); let l = JALAN.get(key); if (!l) JALAN.set(key, l = []); l.push(s); }
    }
  }
}
function onRoad(x, z, tepi = 0.4, trotoar = false) { // trotoar: the pavement counts as street too
  siapkanJalan();
  for (const s of JALAN.get(`${Math.floor(x / JCELL)},${Math.floor(z / JCELL)}`) || []) {
    const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) < s[4] + tepi + (trotoar ? s[5] : 0)) return true;
  }
  return false;
}
// tinggi muka jalan di satu titik, sama dengan lembaran yang digambar: aspal di atas trotoar, tepinya landai 20 cm supaya tidak ada langkah yang melompat
tinggiJalan = (x, z) => {
  siapkanJalan(); let y = landasan(x, z);
  for (const s of JALAN.get(`${Math.floor(x / JCELL)},${Math.floor(z / JCELL)}`) || []) {
    const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t), k = (s[4] + 0.1 - d) / 0.2;
    if (k > 0) y = Math.max(y, Math.min(1, k) * s[6]); if (s[5] && d < s[4] + s[5]) y = Math.max(y, s[7]);
  }
  return y;
};
const matTepi = lam({ map: (() => { const t = canvasTex(64, 16, gambarKansteen); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })() }); // kansteen hitam-putih: pusat kota digambar di bawah, sisanya oleh kota.js
const tanpaTepi = (x, z) => LANDMARK.tanpaTepi(x, z) || REL.di(x, z, 1.2);
// Nearest spot where someone (or a parked vehicle of radius r) can stand: free, off every street and off the bridges. null = none within R
function tepiAman(x, z, r = 0.45, R = 18) {
  for (let k = 0; k <= R; k += 0.8) for (let i = 0, n = k ? 12 : 1; i < n; i++) { const a = i * Math.PI / 6 + k * 0.4, u = x + Math.sin(a) * k, v = z + Math.cos(a) * k; if (freeAt(u, v, r) && !onRoad(u, v, r + 0.15) && !REL.di(u, v, r + 0.6) && !bridgeHalfWidth(u, v)) return [u, v]; }
  return null;
}
BLD.forEach((b, bi) => { // plain footprint over a street centre line: leave it out (mesh + collider + minimap)
  if (b.nm || b.lmk) return;
  const q = []; for (let i = 0; i < b.p.length; i += 2) q.push(...toImg(b.p[i], b.p[i + 1]));
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (let i = 0; i < q.length; i += 2) { u0 = Math.min(u0, q[i]); u1 = Math.max(u1, q[i]); v0 = Math.min(v0, q[i + 1]); v1 = Math.max(v1, q[i + 1]); }
  let hits = 0;
  for (let v = Math.max(0, Math.floor(v0)); v <= Math.min(GH - 1, Math.floor(v1)); v++) for (let u = Math.max(0, Math.floor(u0)); u <= Math.min(GW - 1, Math.floor(u1)); u++) {
    if (!(ROADM[v * GW + u] & 2)) continue;
    const x = u + 0.5, z = v + 0.5; let c = false;
    for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > z) !== (q[j + 1] > z) && x < (q[j] - q[i]) * (z - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c;
    if (c) hits++;
  }
  if (hits >= 1) { b.cut = true; MAP.bld[bi].cut = true; }
});
GEDUNG.tag('c', BLD);
{
  const chunks = new Map();
  const chunk = (b) => { const k = `${Math.floor(b.cx / 200)},${Math.floor(b.cz / 200)}`; if (!chunks.has(k)) chunks.set(k, { w: new GeoBuf(), r: new GeoBuf(), f: new GeoBuf(), gwall: new GeoBuf(), gpart: new GeoBuf() }); return chunks.get(k); };
  let hseed = 0;
  for (const b of BLD) {
    if (b.cut) continue;
    const p = b.p, n = p.length / 2, st = LM_STYLE[b.lmk] || b.nm;
    const r1 = ((hseed = (hseed * 9301 + 49297) % 233280) / 233280);
    if (b.gd && !st) { const ch = chunk(b); b.top = GEDUNG.draw({ ...ch, wall: ch.w, roof: ch.r, flat: ch.f }, b, (x, z) => !onRoad(x, z, 0.2, true), isShop(b)); gctx.fillStyle = `rgb(255,${Math.min(255, Math.round(b.h * 4))},0)`; gctx.beginPath(); polyPath(gctx, p); gctx.fill(); continue; }
    const h = st ? (st.hx || Math.max(b.h, st.h)) : b.h; b.hh = h; // hx: fixed height (Grand Surya podium; its tower is separate)
    const wc = st ? C(st.wall) : WALLC[Math.floor(r1 * WALLC.length)];
    const ch = chunk(b), W = ch.w, R = ch.r;
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const ax = p[i * 2], az = p[i * 2 + 1], j = (i + 1) % n, bx = p[j * 2], bz = p[j * 2 + 1]; const L = Math.hypot(bx - ax, bz - az);
      const u0 = acc / 8, u1 = (acc + L) / 8; acc += L;
      const a0 = W.v(ax, 0, az, u0, 0, wc), b0 = W.v(bx, 0, bz, u1, 0, wc), a1 = W.v(ax, h, az, u0, h / 7, wc), b1 = W.v(bx, h, bz, u1, h / 7, wc);
      W.idx.push(a0, b1, b0, a0, a1, b1);
    }
    { const hip = b.k === 0 && !st; b.hh = addRoof(R, ch.f, b, hip, hip ? TILE[Math.floor(r1 * 97) % TILE.length] : st ? C(st.roof) : FLAT[Math.floor(r1 * 53) % FLAT.length]); if (st) b.hh = h; }
    gctx.fillStyle = `rgb(255,${Math.min(255, Math.round(b.hh * 4))},0)`; gctx.beginPath(); polyPath(gctx, p); gctx.fill();
  }
  for (const { w, r, f, gwall, gpart } of chunks.values()) { if (w.n) w.mesh(wallMatV); if (gwall.n) gwall.mesh(GEDUNG.wallMat); if (gpart.n) gpart.mesh(GEDUNG.partMat); if (r.n) r.mesh(roofMatV); if (f.n) f.mesh(flatMatV); }
}

/* ----- Texture Coffee (partner shop) ----- */
function buildCafe() {
  const x0 = 8, x1 = 32, z0 = 10, z1 = 27, h = 9; const w = x1 - x0, d = z1 - z0;
  // two storeys of light sandstone with a shopping-bag emblem,
  // wide open door in the middle (wall is 24 m x 9 m; x from the left edge, y up from the ground)
  const front = canvasTex(512, 192, (g, W, H) => {
    const m = W / 24, R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x * m), Math.round(H - (y + hh) * m), Math.round(ww * m), Math.round(hh * m)); };
    g.fillStyle = '#d6c9b1'; g.fillRect(0, 0, W, H); // mortar
    const tints = ['#efe6d6', '#e6dbc7', '#f3ece0', '#e0d3bd', '#eadfcb'];
    for (let y = 0, row = 0; y < H; y += 10, row++) for (let x = (row % 2) * -14; x < W; x += 28) { g.fillStyle = tints[(Math.random() * tints.length) | 0]; g.fillRect(x + 1, y + 1, 26, 8); }
    const patch = (x0, y0, cols, rows) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { g.fillStyle = ['#c48464', '#d29a7a', '#b5735a'][(Math.random() * 3) | 0]; g.fillRect(x0 + c * 14 + (r % 2) * 7, y0 + r * 6, 13, 5); } };
    patch(2, 150, 4, 7); patch(W - 64, 136, 4, 9); patch(W - 118, 168, 3, 4); patch(150, 60, 3, 3);
    R(0, 4.5, 24, 0.4, '#cbbea6'); R(0, 4.42, 24, 0.08, '#a3937a'); // floor band
    R(0, 8.6, 24, 0.4, '#d2c6ae'); R(0, 8.52, 24, 0.08, '#a3937a'); // parapet
    // upper windows: dark wood frames, blue-grey glass with a sky glint
    const win = (x, ww, panes) => {
      R(x - 0.15, 6.05, ww + 0.3, 2.3, '#5a3e2c');
      const pw = (ww - 0.15 * (panes - 1)) / panes;
      for (let i = 0; i < panes; i++) { const px = x + i * (pw + 0.15); R(px, 6.15, pw, 2.1, '#3b4a58'); R(px + 0.12, 7.75, pw * 0.45, 0.12, '#93abbd'); R(px + 0.12, 7.5, pw * 0.25, 0.1, '#6f879a'); }
      R(x - 0.3, 5.95, ww + 0.6, 0.12, '#cbbea6'); // sill
    };
    win(1.6, 2.8, 2); win(9.0, 6.0, 3); win(18.6, 2.8, 2);
    // red emblem: the stepped half-sun under the middle window
    g.fillStyle = '#c8322c'; g.beginPath(); g.ellipse(12 * m, H - 5.0 * m, 1.8 * m, 0.85 * m, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#e25a4c'; g.fillRect(Math.round(10.6 * m), Math.round(H - 5.55 * m), Math.round(1.2 * m), 3);
    // ground floor: open door with a warm bar inside, wooden door leaf, two windows with green shutters
    const warm = (x, y, ww, hh) => { const gr = g.createLinearGradient(0, H - (y + hh) * m, 0, H - y * m); gr.addColorStop(0, '#7a4a24'); gr.addColorStop(1, '#f0b060'); R(x - 0.12, y - 0.12, ww + 0.24, hh + 0.24, '#4a3020'); g.fillStyle = gr; g.fillRect(Math.round(x * m), Math.round(H - (y + hh) * m), Math.round(ww * m), Math.round(hh * m)); };
    warm(8.6, 0.25, 6.2, 3.3);
    for (const sy of [1.7, 2.4, 3.05]) { R(9.0, sy, 5.4, 0.08, '#5a3a20'); for (let cx = 9.2; cx < 14.2; cx += 0.55) R(cx, sy + 0.08, 0.22, 0.22, ['#f2e8d2', '#2a2a2a', '#b3423a'][((cx * 7) | 0) % 3]); }
    R(9.4, 0.25, 4.6, 0.95, '#6b4426'); R(9.4, 1.15, 4.6, 0.1, '#8a5a32'); // counter
    R(14.95, 0.25, 1.4, 3.3, '#7a4a2a'); for (const lx of [15.3, 15.65, 16.0]) R(lx, 0.35, 0.05, 3.1, '#5a3218'); // door leaf
    const shopWin = (x) => { warm(x, 1.0, 3.0, 2.3); R(x + 1.47, 1.0, 0.06, 2.3, '#4a3020'); R(x - 0.75, 0.95, 0.6, 2.4, '#3f6a4a'); R(x + 3.15, 0.95, 0.6, 2.4, '#3f6a4a'); R(x - 0.1, 0.9, 3.2, 0.1, '#cbbea6'); };
    shopWin(2.6); shopWin(18.4);
    for (const lx of [8.1, 16.8]) { R(lx, 3.1, 0.25, 0.35, '#2a2a2a'); R(lx + 0.05, 3.15, 0.15, 0.22, '#ffd27a'); } // wall lamps
    R(10.2, 3.72, 3.6, 0.55, '#2b1c12'); g.fillStyle = '#f2e8d2'; g.font = `bold ${Math.round(0.4 * m)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TEXTURE COFFEE', 12 * m, H - 4.0 * m);
    R(0, 0, 24, 0.25, '#a3937a'); // plinth
  });
  const sideTex = canvasTex(64, 64, (g, W, H) => { g.fillStyle = '#e2d7c3'; g.fillRect(0, 0, W, H); noise(g, W, H, 30, 3); });
  const sideM = lam({ map: sideTex });
  const frontM = lam({ map: front, emissiveMap: front, emissive: new THREE.Color('#4a4a4a') }); // the wall faces away from the sun, so self-light keeps it readable
  const cafe = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideM, sideM, roofMat, roofMat, sideM, frontM]);
  cafe.position.set((x0 + x1) / 2, 0.25 + h / 2, (z0 + z1) / 2); scene.add(cafe);
  addSolid(x0, x1, z0, z1);
  // awning (corrugated)
  const aw = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 0.15, 2.6), lam({ color: '#5a4636' })); aw.position.set(20, 4.3, z0 - 1.2); aw.rotation.x = 0.16; scene.add(aw);
  // warm glow from door
  const glow = new THREE.PointLight('#ffa040', 6, 12, 1.5); glow.position.set(20, 2, z0 - 1.5); scene.add(glow);
  // terrace: 2 table sets left of the door and 2 right, all on one line along the facade
  const tableMat = lam({ color: '#7a4e2c' }), chairMat = lam({ color: '#e8e4dc' });
  const tableSet = (cx, cz) => {
    const s = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), tableMat); top.position.y = 0.75; s.add(top);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), tableMat); leg.position.y = 0.36; s.add(leg);
    for (const a of [-1, 1]) { // a chair on each side, backrest away from the table
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.5), chairMat); seat.position.set(a * 0.85, 0.46, 0); s.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.5), chairMat); back.position.set(a * 1.08, 0.72, 0); s.add(back);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.06), chairMat); l.position.set(a * 0.85 + dx * 0.2, 0.22, dz * 0.2); s.add(l); }
    }
    s.position.set(cx, 0.25, cz); scene.add(s);
    addSolid(cx - 1.15, cx + 1.15, cz - 0.4, cz + 0.4);
  };
  for (const tx of [10.8, 14.0, 26.0, 29.2]) tableSet(tx, 8.5);
  const cone = (cx, cz) => { const c = new THREE.Group(); const a = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 6), lam({ color: '#ff6a1a' })); a.position.y = 0.4; c.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 6), lam({ color: '#fff' })); b.position.y = 0.5; c.add(b); c.position.set(cx, groundY(cx, cz), cz); scene.add(c); };
  cone(14, 3.6); cone(26, 3.6);
  // small trees at the corner of the lot
  tree(6.4, 6.4, 0.55); tree(6.6, 8.9, 0.45);
  // corrugated fence on left
  const fence = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 16), lam({ color: '#6b4a32' })); fence.position.set(6, 1.55, 19); scene.add(fence);
}
function buildMako() { // Mako Polres Kediri Kota — gate (toward Jl. Brawijaya, -z) → parade ground → HQ block + flagpoles
  const { x0, x1, z0, z1 } = MAKO, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, CW = x1 - x0, CD = z1 - z0;
  const navy = '#1b396b', white = '#eceae1', gold = '#e8b53c', grey = '#c8c2b6', red = '#c8322c', steel = '#9aa3ad';
  const box = (w, h, d, c, X, Y, Z, solid = false) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), c.isMaterial ? c : lam({ color: c })); m.position.set(X, Y, Z); scene.add(m); if (solid) addSolid(X - w / 2, X + w / 2, Z - d / 2, Z + d / 2); return m; };
  // ground: apron over the whole compound, brighter paving on the parade ground, with painted lanes
  box(CW, 0.12, CD, '#d7d1c4', cx, 0.06, cz);
  box(CW - 9, 0.14, CD * 0.52, '#c6c0b2', cx, 0.08, z0 + CD * 0.31);
  for (let i = -2; i <= 2; i++) box(0.18, 0.16, CD * 0.48, '#e8e3d6', cx + i * 5.5, 0.09, z0 + CD * 0.31); // apel lane lines
  // --- HQ block at the back (z1 side), facing -z toward the parade ground / gate ---
  const bw = CW - 6, bd = 11, bh = 8.6, bz = z1 - bd / 2 - 1;
  const front = canvasTex(640, Math.round(640 * bh / bw), (g, Wc, Hc) => {
    const mm = Wc / bw, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * mm), Math.round(Hc - (y + h) * mm), Math.round(w * mm), Math.round(h * mm)); };
    g.fillStyle = white; g.fillRect(0, 0, Wc, Hc);
    R(0, 0, bw, 0.45, '#b7b0a0'); R(0, 4.25, bw, 0.18, '#d7d0c0'); // plinth + floor band
    R(0, bh - 1.5, bw, 1.5, navy); // fascia
    g.fillStyle = '#fff'; g.font = `800 ${Math.round(0.7 * mm)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLRES KEDIRI KOTA', Wc / 2, Hc - (bh - 0.75) * mm);
    // windows, two floors
    for (const fy of [1.9, 4.9]) for (let wx = 1.4; wx < bw - 2.1; wx += 3.1) { R(wx - 0.18, fy - 0.16, 2.46, 2.02, '#cfc8b8'); R(wx, fy, 2.1, 1.7, '#39506a'); R(wx + 0.14, fy + 1.15, 0.95, 0.12, '#80a1bd'); }
    // central entrance with a gold Tribrata-style shield above
    const ex = bw / 2; R(ex - 1.7, 0.3, 3.4, 3.2, '#cfc8b8'); R(ex - 1.4, 0.3, 2.8, 2.9, navy); R(ex - 0.03, 0.3, 0.06, 2.9, '#a7b4c6');
    g.fillStyle = gold; g.beginPath(); g.moveTo(ex * mm, Hc - 4.0 * mm); g.lineTo((ex - 0.7) * mm, Hc - 3.5 * mm); g.lineTo(ex * mm, Hc - 3.0 * mm); g.lineTo((ex + 0.7) * mm, Hc - 3.5 * mm); g.closePath(); g.fill();
  });
  const sideTex = canvasTex(64, 64, (g, W, H) => { g.fillStyle = white; g.fillRect(0, 0, W, H); noise(g, W, H, 22, 3); });
  const sideM = lam({ map: sideTex }), frontM = lam({ map: front, emissiveMap: front, emissive: new THREE.Color('#444') });
  const hq = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), [sideM, sideM, roofMat, lam({ color: '#b7b0a0' }), sideM, frontM]);
  hq.position.set(cx, 0.12 + bh / 2, bz); scene.add(hq); addSolid(cx - bw / 2, cx + bw / 2, bz - bd / 2, bz + bd / 2);
  box(bw + 0.8, 0.5, bd + 0.8, roofMat, cx, 0.12 + bh + 0.25, bz); // roof parapet cap
  // entrance canopy
  const can = box(5.2, 0.25, 3.2, navy, cx, 3.5, bz - bd / 2 - 1.3); can.rotation.x = 0.04;
  box(0.22, 3.3, 0.22, steel, cx - 2.3, 1.65, bz - bd / 2 - 2.7, true); box(0.22, 3.3, 0.22, steel, cx + 2.3, 1.65, bz - bd / 2 - 2.7, true);
  // --- two flagpoles on the parade ground, in front of the HQ ---
  const flagpole = (fx, fz, cloth) => {
    box(0.16, 7, 0.16, '#e8e8e8', fx, 3.5, fz, true);
    const fl = new THREE.Group(); const wflag = (c, dy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.04), lam({ color: c })); m.position.set(0.82, 6.0 + dy, 0); fl.add(m); };
    wflag(red, 0.48); wflag(white, -0.48); fl.position.set(fx, 0, fz); scene.add(fl);
    box(0.5, 0.2, 0.5, grey, fx, 0.2, fz); // base
  };
  flagpole(cx - 5, bz - bd / 2 - 4, red); flagpole(cx + 5, bz - bd / 2 - 4, red);
  // --- perimeter fence (thin rails on posts) with a gate gap at the front centre ---
  const gateHalf = 4, fh = 1.3, railC = lam({ color: '#d4cbbf' });
  const wall = (X, Z, w, d) => { box(w, fh, d, railC, X, 0.12 + fh / 2, Z, true); for (let t = 0; t <= 1; t += 0.12) box(0.18, fh + 0.3, 0.18, '#b4a99a', X + (w > d ? (t - 0.5) * w : 0), 0.12 + (fh + 0.3) / 2, Z + (d >= w ? (t - 0.5) * d : 0)); };
  wall(cx, z1, CW, 0.2);                       // back
  wall(x0, cz, 0.2, CD); wall(x1, cz, 0.2, CD); // sides
  wall((x0 + cx - gateHalf) / 2, z0, cx - gateHalf - x0, 0.2); // front-left of gate
  wall((x1 + cx + gateHalf) / 2, z0, x1 - cx - gateHalf, 0.2); // front-right of gate
  // --- gate: two brick pillars + a beam sign over the opening ---
  const pill = (X) => { box(0.7, 3.0, 0.7, '#8a7a66', X, 0.12 + 1.5, z0, true); box(0.86, 0.2, 0.86, '#6f6151', X, 0.12 + 3.1, z0); };
  pill(cx - gateHalf); pill(cx + gateHalf);
  const gsign = new THREE.Mesh(new THREE.BoxGeometry(gateHalf * 2 + 0.9, 0.9, 0.18), new THREE.MeshBasicMaterial({ map: canvasTex(512, 60, (g, W, H) => { g.fillStyle = navy; g.fillRect(0, 0, W, H); g.fillStyle = gold; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 5, W, 5); g.fillStyle = '#fff'; g.font = '800 30px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAKO POLRES KEDIRI KOTA', W / 2, H / 2 + 2); }) }));
  gsign.position.set(cx, 0.12 + 3.4, z0); scene.add(gsign);
  // guard post (pos jaga) by the gate
  box(2, 2.4, 2, '#dcd5c8', x1 - 2.2, 0.12 + 1.2, z0 + 2.2, true); box(2.3, 0.3, 2.3, navy, x1 - 2.2, 0.12 + 2.5, z0 + 2.2);
  label3D('MAKO POLRES KEDIRI KOTA', cx, bh + 4.5, bz, navy, '#fff', 1.3);
}
{ // the café lot: raised pavement slab + the café itself
  const L = CAFE_LOT, w = L.x1 - L.x0, d = L.z1 - L.z0;
  const sw = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w, 0.25, d), w, 0.25, d, 2, 2), sideMat); sw.position.set((L.x0 + L.x1) / 2, 0.125, (L.z0 + L.z1) / 2); scene.add(sw);
  buildCafe();
}
buildMako();
function buildBrawijaya() { // Jembatan Brawijaya — divided deck with a planted median and the golden "KOTA KEDIRI MAPAN" gateways
  const B = BRW, gold = '#d9a528', goldL = '#f0c75a', green = '#3fa65a', greenL = '#5bc47a', grey = '#b9b3a6', kerb = '#d7d1c4', lamp = '#2d3440';
  const grp = new THREE.Group(); grp.position.set(B.cx, 0, B.cz); grp.rotation.y = B.yaw; scene.add(grp);
  const add = (geo, mat, lx, y, lz, parent = grp) => { const m = new THREE.Mesh(geo, mat.isMaterial ? mat : lam({ color: mat })); m.position.set(lx, y, lz); parent.add(m); return m; };
  const L = B.half * 2 - 2; // deck length worked on
  // central median: raised kerb strip, green top, running the length of the deck
  add(new THREE.BoxGeometry(L, 0.26, B.medHalf * 2 + 0.3), kerb, 0, 0.19, 0);
  add(new THREE.BoxGeometry(L, 0.12, B.medHalf * 2 - 0.3), green, 0, 0.33, 0);
  // green edge lanes (bike/pedestrian) painted on the outer strips, both sides
  for (const sg of [-1, 1]) add(new THREE.BoxGeometry(L, 0.05, 1.7), lam({ color: green }), 0, 0.12, sg * (B.span - 0.85));
  // median lamp posts + shrubs along the deck
  for (let t = -B.half + 12; t <= B.half - 12; t += 17) {
    add(new THREE.BoxGeometry(0.18, 4.2, 0.18), lamp, t, 2.2, 0); // pole
    add(new THREE.BoxGeometry(2.4, 0.16, 0.16), lamp, t, 4.2, 0); // cross arm
    for (const sg of [-1, 1]) { const h = add(new THREE.SphereGeometry(0.22, 8, 6), lam({ color: '#fff3c0', emissive: '#6a5a20' }), t + sg * 1.1, 4.1, 0); }
    add(new THREE.SphereGeometry(0.9, 8, 6), lam({ color: greenL }), t + 8.5, 0.7, 0); // shrub between lamps
  }
  // golden gateways at both ends — two leaning pylons + a cross beam carrying the colourful sign
  const signTex = canvasTex(1024, 96, (g, W, H) => {
    g.fillStyle = '#fff8e6'; g.fillRect(0, 0, W, H); g.fillStyle = gold; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8); // cream board: every letter colour stays readable
    g.font = '800 54px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const cols = ['#e34b4b', '#e8902e', '#eccb2e', '#49b45a', '#3aa6c4', '#5b6ee0', '#a052c8'], txt = 'KOTA KEDIRI MAPAN';
    let tw = 0; g.font = '800 54px "Baloo 2", sans-serif'; for (const ch of txt) tw += g.measureText(ch).width; let xx = W / 2 - tw / 2;
    for (let i = 0; i < txt.length; i++) { const ch = txt[i]; g.strokeStyle = '#33261a'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeText(ch, xx + g.measureText(ch).width / 2, H / 2 + 2); g.fillStyle = cols[i % cols.length]; g.fillText(ch, xx + g.measureText(ch).width / 2, H / 2 + 2); xx += g.measureText(ch).width; }
  });
  const gateway = (lx, dir) => { // dir = +1 facing outward
    const pyH = 11, half = B.span + 0.6;
    for (const sg of [-1, 1]) { // two pylons, leaning slightly inward
      const py = new THREE.Mesh(new THREE.BoxGeometry(1.5, pyH, 1.5), lam({ color: gold })); py.position.set(lx, pyH / 2, sg * half); py.rotation.x = -dir * 0.06; grp.add(py);
      add(new THREE.BoxGeometry(1.9, 0.5, 1.9), goldL, lx, pyH, sg * half); // cap
      add(new THREE.BoxGeometry(1.7, pyH * 0.7, 0.12), lam({ color: goldL, emissive: '#3a2a08' }), lx + 0.8, pyH * 0.45, sg * half); // lit face strip
      addSolid(B.cx + B.dx * lx + B.ax * sg * half - 1, B.cx + B.dx * lx + B.ax * sg * half + 1, B.cz + B.dz * lx + B.az * sg * half - 1, B.cz + B.dz * lx + B.az * sg * half + 1);
    }
    add(new THREE.BoxGeometry(1.1, 1.1, half * 2), goldL, lx, pyH - 0.2, 0); // top cross beam
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, half * 2 - 1), new THREE.MeshBasicMaterial({ map: signTex })); sign.position.set(lx, pyH - 2.2, 0); grp.add(sign); // spans across the deck, text facing the traffic (±x along the bridge)
  };
  gateway(-B.half + 2, -1); gateway(B.half - 2, 1);
  // median colliders (axis-aligned approximations along the gently angled deck)
  for (let t = -B.half + 4; t <= B.half - 4; t += 10) { const wx = B.cx + B.dx * t, wz = B.cz + B.dz * t; addSolid(wx - 1.3, wx + 1.3, wz - 1.3, wz + 1.3); }
  label3D('JEMBATAN BRAWIJAYA', B.cx, 13, B.cz, '#b07f14', '#fff', 1.3);
}
buildBrawijaya();

/* ----- landmarks at their real OSM positions ----- */
const textSign = (txt, bg, fg, w = 256, h = 40, font = 22) => lam({ map: canvasTex(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = `bold ${font}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.fillText(txt, W / 2, H / 2 + font * 0.36); }) });
function label3D(txt, x, y, z, bg = '#1a1a1a', fg = '#ffcf3a', s = 1) { // floating landmark name (sprite, fogs out with distance)
  const K = 3, mc = canvasTex.m ??= document.createElement('canvas').getContext('2d'); mc.font = '800 19px "Baloo 2", sans-serif'; const W = Math.ceil(mc.measureText(txt).width) + 26;
  const tex = canvasTex(W * K, 28 * K, (g) => { g.scale(K, K); g.fillStyle = '#fff8ea'; g.beginPath(); g.roundRect(0, 0, W, 28, 13); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(2, 2, W - 4, 24, 11); g.fill(); g.fillStyle = fg; g.font = mc.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 15); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false })); sp.scale.set(W / 28 * 2.2 * s, 2.2 * s, 1); sp.position.set(x, y, z); scene.add(sp); return sp;
}
function bigTree(x, z, s) { // beringin (banyan)
  const g = new THREE.Group(); const dark = lam({ color: '#9cc47c', vertexColors: true });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.95, 4, 12), trunkMat); t.position.y = 2; g.add(t);
  for (const [a, b, c, r] of [[0, 5.5, 0, 1.6], [1.6, 5, 0.6, 1.1], [-1.5, 5.1, -0.4, 1.2], [0.3, 6.6, -0.8, 1.1], [-0.5, 4.8, 1.5, 1.0]]) { const l = new THREE.Mesh(leafGeo, dark); l.position.set(a, b, c); l.scale.set(r * 1.3, r * 0.8, r * 1.3); g.add(l); }
  g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); gridBox(x, z, 1.6 * s, 1.6 * s, 0);
}
{
  const N = NORTH; // game-frame unit vector pointing north
  if (LM.alun) { const { x, z } = LM.alun; bigTree(x - N[1] * 9, z + N[0] * 9, 1.6); bigTree(x + N[1] * 9, z - N[0] * 9, 1.6); label3D('ALUN-ALUN KEDIRI', x, 13, z, '#1f5a32', '#fff'); }
  const mb = LM_BLD.masjid;
  if (mb) {
    const green = lam({ color: '#2f7a4a' }), white = lam({ color: '#eeeae0' });
    const area = Math.abs(mb.p.reduce((s, _, i, p) => (i % 2 ? s : s + p[i] * p[(i + 3) % p.length] - p[(i + 2) % p.length] * p[i + 1]), 0)) / 2;
    const r = clamp(Math.sqrt(area) * 0.28, 4, 9);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), green); dome.position.set(mb.cx, mb.hh, mb.cz); scene.add(dome);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2, 6), lam({ color: '#d8b04a' })); tip.position.set(mb.cx, mb.hh + r + 0.9, mb.cz); scene.add(tip);
    const k = 0; let mx = mb.p[k * 2], mz = mb.p[k * 2 + 1]; const dx = mb.cx - mx, dz = mb.cz - mz, dl = Math.hypot(dx, dz) || 1; mx += dx / dl * 3; mz += dz / dl * 3;
    const mn = new THREE.Mesh(new THREE.BoxGeometry(2.4, 26, 2.4), white); mn.position.set(mx, 13, mz); scene.add(mn);
    const md = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.4, 8), green); md.position.set(mx, 27.7, mz); scene.add(md);
    const bc = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 3.2), white); bc.position.set(mx, 20, mz); scene.add(bc);
    gridBox(mx, mz, 2.4, 2.4, 26);
    label3D('MASJID AGUNG KEDIRI', mb.cx, mb.hh + r + 5, mb.cz, '#2f7a4a', '#fff');
  }
  const kb = LM_BLD.klenteng;
  if (kb) {
    const gold = lam({ color: '#e0b040' }), lantern = lam({ color: '#ff3a2a', emissive: '#661010' });
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 0.6), gold); ridge.position.set(kb.cx, kb.hh + 0.25, kb.cz); scene.add(ridge);
    for (const sx of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.8, 4), gold); horn.position.set(kb.cx + sx * 5.2, kb.hh + 0.9, kb.cz); horn.rotation.z = -sx * 0.6; scene.add(horn); }
    for (let i = 0; i < kb.p.length; i += 2) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), lantern); const dx = kb.cx - kb.p[i], dz = kb.cz - kb.p[i + 1], dl = Math.hypot(dx, dz) || 1; l.position.set(kb.p[i] - dx / dl * 0.6, kb.hh - 1, kb.p[i + 1] - dz / dl * 0.6); l.scale.y = 1.2; scene.add(l); }
    label3D('KLENTENG TJOE HWIE KIONG', kb.cx, kb.hh + 5, kb.cz, '#b3262a', '#ffd24a');
  } else if (LM.klenteng) label3D('KLENTENG TJOE HWIE KIONG', LM.klenteng.x, 10, LM.klenteng.z, '#b3262a', '#ffd24a');
  if (LM.stasiun) { const b = LM_BLD.stasiun; label3D('STASIUN KEDIRI', b ? b.cx : LM.stasiun.x, b ? b.hh + 5 : 14.5, b ? b.cz : LM.stasiun.z, '#f2f2f2', '#1a2a6a'); }
  if (LM.mall) { const b = LM_BLD.mall; label3D('MALL', b ? b.cx : LM.mall.x, (b ? b.hh : 14) + 5, b ? b.cz : LM.mall.z, '#b3262a', '#fff', 1.6); }
  if (LM.plaza) { const b = LM_BLD.plaza; label3D('PLAZA', b ? b.cx : LM.plaza.x, (b ? b.hh : 12) + 5, b ? b.cz : LM.plaza.z, '#2a3c8a', '#ffcf3a', 1.4); }
  if (LM.jembatan) label3D('SUNGAI BRANTAS', LM.jembatan.x, 6, LM.jembatan.z, '#3f6470', '#fff');
}
// facades for the NAMED buildings: one canvas per building on the wall edge that faces the nearest road
function roadGap(x, z, only) { // only: street name the facade must face (e.g. 'Jalan Dhoho')
  let bd = 1e9;
  for (const r of MAP.roads) { if (r.c > 6 || (only && MAP.names[r.n] !== only)) continue; const p = r.p; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L2 = dx * dx + dz * dz || 1; const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1); const d = Math.hypot(x - ax - dx * t, z - az - dz * t) - r.w / 2; if (d < bd) bd = d; } }
  return bd;
}
// Hand-drawn pixel fronts for the partner / landmark buildings, drawn from reference photos (not the photos themselves).
// Units are metres: x from the left edge of the wall, y up from the ground.
function facadePen(g, W, H, sx, sy, L, h) {
  const Y = (m) => H - m * sy;
  const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x * sx), Math.round(Y(y + hh)), Math.max(1, Math.round(w * sx)), Math.max(1, Math.round(hh * sy))); };
  const speck = (x, y, w, hh, cols, n) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(Math.random() * cols.length) | 0]; g.fillRect(Math.round((x + Math.random() * w) * sx), Math.round(Y(y + Math.random() * hh)), 2, 2); } };
  const T = (txt, x, y, size, c, align = 'center', font = 'monospace', weight = 'bold') => { g.fillStyle = c; g.font = `${weight} ${Math.max(6, Math.round(size * sy))}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(txt, x * sx, Y(y)); };
  const fit = (txt, x, y, size, maxW, c, font, weight) => { let s = size; g.font = `${weight || 'bold'} ${Math.round(s * sy)}px ${font || 'monospace'}`; while (s > 0.2 && g.measureText(txt).width > maxW * sx) { s *= 0.92; g.font = `${weight || 'bold'} ${Math.round(s * sy)}px ${font || 'monospace'}`; } T(txt, x, y, s, c, 'center', font, weight); };
  return { g, W, H, sx, sy, L, h, Y, R, speck, T, fit };
}
// bays of `bw` metres centred on the wall
const bays = (L, bw) => { const n = Math.max(1, Math.floor(L / bw)), x0 = (L - n * bw) / 2; return Array.from({ length: n }, (_, i) => x0 + i * bw); };
const FACADE = {
  // Dolan Mart: cream shop with a coral sign, shopping-bag emblem, striped awning and dressed windows
  mart(p) {
    const { L, h, R, T, fit, g, sx, sy, Y } = p, c = L / 2, top = 3.5;
    R(0, 0, L, h, '#fff1d2'); for (let y = 0.3; y < h; y += 0.42) R(0, y, L, 0.03, '#f3dfb6');
    R(0, h - 0.3, L, 0.3, '#b5482f'); R(0, h - 0.36, L, 0.06, '#8f3522');
    R(0.5, top + 0.55, L - 1, h - top - 1.15, '#e2583e'); R(0.5, top + 0.55, L - 1, 0.1, '#b5412c'); // sign
    fit('DOLAN MART', c + 0.8, top + 0.55 + (h - top - 1.1) / 2, 1.15, L - 4.2, '#fff8ea', '"Baloo 2", sans-serif', 800);
    { const bx = 1.1, by = top + 0.8, bh = h - top - 1.75; R(bx, by, 1.3, bh, '#ffd24a'); R(bx, by + bh - 0.14, 1.3, 0.14, '#f2b53c'); g.strokeStyle = '#fff8ea'; g.lineWidth = 0.09 * sx; g.beginPath(); g.ellipse((bx + 0.65) * sx, Y(by + bh), 0.32 * sx, 0.34 * sy, 0, Math.PI, 0); g.stroke(); T('D', bx + 0.65, by + bh * 0.45, 0.8, '#e2583e', 'center', '"Baloo 2", sans-serif', 800); }
    const n = Math.round(L / 0.6); for (let i = 0; i < n; i++) { const x = i * L / n, w = L / n; R(x, top - 0.5, w, 0.75, i % 2 ? '#fff8ea' : '#3f8f83'); g.fillStyle = i % 2 ? '#fff8ea' : '#3f8f83'; g.beginPath(); g.ellipse((x + w / 2) * sx, Y(top - 0.5), w / 2 * sx, 0.16 * sy, 0, 0, Math.PI); g.fill(); } // awning
    const win = (x, w) => { // lit window with shirts on a rail and folded stacks
      R(x - 0.1, 0.55, w + 0.2, 2.2, '#8a5230'); R(x, 0.65, w, 2.0, '#ffe2a0'); R(x, 2.4, w, 0.06, '#7a4a2a');
      const cols = ['#e2583e', '#3d4658', '#3f8f83', '#f2b53c', '#c86aa0', '#5b8fd0']; const m = Math.floor(w / 0.72);
      for (let i = 0; i < m; i++) { const q = x + (w - m * 0.72) / 2 + i * 0.72, k = cols[(i + Math.round(x)) % 6]; R(q + 0.14, 1.55, 0.44, 0.8, k); R(q + 0.02, 1.95, 0.68, 0.36, k); R(q + 0.29, 1.85, 0.14, 0.14, '#fff8ea'); }
      for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) R(x + (w - m * 0.72) / 2 + i * 0.72 + 0.1, 0.72 + j * 0.16, 0.52, 0.13, cols[(i * 2 + j) % 6]);
      R(x, 0.45, w, 0.1, '#8a5230');
    };
    const dw = 2.4, ww = c - dw / 2 - 1.1; win(0.6, ww); win(c + dw / 2 + 0.5, ww);
    R(c - dw / 2, 0.12, dw, 2.75, '#8a5230'); for (const s of [0, 1]) { const x = c - dw / 2 + 0.12 + s * (dw / 2 - 0.06); R(x, 0.3, dw / 2 - 0.18, 2.45, '#9fd4d6'); R(x + 0.1, 0.5, 0.12, 2.0, '#d6f0ee'); R(s ? x + 0.06 : x + dw / 2 - 0.32, 1.2, 0.08, 0.6, '#f2b53c'); }
    R(c - 0.55, 1.95, 1.1, 0.42, '#fff8ea'); T('BUKA', c, 2.17, 0.32, '#3f8f83', 'center', '"Baloo 2", sans-serif', 800);
    R(0, 0, L, 0.14, '#b8a07a');
  },
  // corner motorbike dealer + service: white tiled storeys, ribbon windows, big red panel, blue shopfront with bikes
  aries(p) {
    const { L, h, R, speck, T, fit } = p;
    R(0, 0, L, h, '#e4e6e4'); // white tile
    for (let y = 3.6; y < h; y += 0.35) R(0, y, L, 0.03, '#c9cccb');
    for (let x = 0; x < L; x += 0.35) R(x, 3.6, 0.03, h - 3.6, '#d3d6d5');
    R(0, h - 0.35, L, 0.35, '#9ea3a4'); // roof edge
    // slab bands + ribbon windows
    for (const y of [4.4, 6.8]) { R(0, y + 1.5, L, 0.35, '#f4f5f3'); R(0, y + 1.45, L, 0.06, '#a8adae'); R(0.3, y, L * 0.55, 1.3, '#3c4650'); for (let x = 0.3; x < L * 0.55; x += 1.1) R(x, y, 0.08, 1.3, '#cfd3d4'); R(0.3, y + 1.1, L * 0.55, 0.2, '#5b6b78'); }
    // red brand panel
    const px = L * 0.62, pw = Math.min(L * 0.33, 6);
    R(px, 3.9, pw, h - 4.6, '#b3242c'); R(px, 3.9, pw, 0.12, '#7a1418'); speck(px, 3.9, pw, h - 4.6, ['#c22d35', '#a11f26'], 60);
    fit('ARIES', px + pw / 2, h - 1.6, 1.0, pw - 0.4, '#fff');
    fit('MOTOR', px + pw / 2, h - 2.7, 0.8, pw - 0.4, '#fff');
    for (let i = 0; i < 3; i++) { const bx = px + 0.3 + i * (pw - 0.6) / 3; R(bx, 4.3, (pw - 0.6) / 3 - 0.2, 1.2, '#f4f1ea'); R(bx + 0.15, 4.5, (pw - 0.6) / 3 - 0.5, 0.8, '#b3242c'); }
    // canopy
    R(0, 3.1, L, 0.5, '#d8dbda'); R(0, 3.05, L, 0.08, '#6e7476');
    R(L * 0.12, 3.15, 2.6, 0.38, '#fff'); T('ARIES', L * 0.12 + 1.3, 3.34, 0.3, '#b3242c');
    R(L * 0.7, 3.15, 2.2, 0.38, '#fff'); T('SERVIS', L * 0.7 + 1.1, 3.34, 0.3, '#b3242c');
    // shopfront: blue-teal frames, dark glass, bikes on display
    R(0, 0, L, 3.05, '#26303a');
    for (const x of bays(L, 2.4)) {
      R(x + 0.08, 0.25, 2.24, 2.7, '#33414e'); R(x + 0.08, 2.5, 2.24, 0.45, '#46708c');
      R(x, 0, 0.12, 3.05, '#3f7fa6'); // frame
      // bike
      R(x + 0.5, 0.45, 1.3, 0.35, '#c8202a'); R(x + 0.6, 0.8, 0.6, 0.18, '#1a1a1a'); R(x + 1.5, 0.8, 0.25, 0.35, '#888');
      R(x + 0.4, 0.15, 0.35, 0.35, '#111'); R(x + 1.55, 0.15, 0.35, 0.35, '#111');
    }
    R(L - 0.12, 0, 0.12, 3.05, '#3f7fa6');
    R(L * 0.45, 0.4, 0.7, 1.8, '#e9e4d6'); R(L * 0.45 + 0.08, 0.5, 0.54, 1.5, '#b3242c'); // promo standee
    R(0, 0, L, 0.15, '#9a9e9e'); // step
  },
  // narrow cafe: grey concrete hood with big lettering, white fascia, open front, brick piers, plants, block bench
  skdp(p) {
    const { L, h, R, speck, T, fit } = p;
    const sw = Math.min(L, 9), s0 = (L - sw) / 2;
    R(0, 0, L, h, '#cfcac0'); speck(0, 0, L, h, ['#bdb7ac', '#d9d4ca'], 120); // neighbours
    // brick piers
    for (const bx of [s0, s0 + sw - 0.7]) { R(bx, 0, 0.7, 3.6, '#8c4a33'); for (let y = 0; y < 3.6; y += 0.18) for (let x = bx + ((y / 0.18) % 2 ? 0 : 0.12); x < bx + 0.7; x += 0.25) R(x, y, 0.2, 0.13, Math.random() < 0.5 ? '#a35a3c' : '#7a3e2a'); }
    // concrete hood
    R(s0, 3.6, sw, h - 3.6, '#7a7872'); speck(s0, 3.6, sw, h - 3.6, ['#6a6862', '#8a8882', '#5e5c57'], 260);
    R(s0, h - 0.25, sw, 0.25, '#55534f');
    fit('SKDP.', s0 + sw / 2, 3.6 + (h - 3.6) * 0.55, 1.4, sw * 0.55, '#f3e6d0', 'Georgia, serif');
    // fascia
    R(s0, 3.0, sw, 0.6, '#f4f1ea'); R(s0, 2.95, sw, 0.06, '#9a948a');
    fit('sekedap · kopian · kudapan', s0 + sw / 2, 3.3, 0.26, sw * 0.6, '#2a2622', 'monospace', 'normal');
    // open front, warm interior
    const ix = s0 + 0.7, iw = sw - 1.4;
    const gr = p.g.createLinearGradient(0, p.Y(3), 0, p.Y(0)); gr.addColorStop(0, '#2a221c'); gr.addColorStop(1, '#4a3a2c'); p.g.fillStyle = gr; p.g.fillRect(ix * p.sx, p.Y(2.95), iw * p.sx, 2.95 * p.sy);
    for (let r = 0; r < 3; r++) for (let x = ix + 0.5 + r * 0.3; x < ix + iw - 0.4; x += 1.1) R(x, 2.75 - r * 0.22, 0.35, 0.06, '#ffd890');
    R(ix + iw * 0.15, 0.9, iw * 0.4, 0.5, '#e6e1d6'); R(ix + iw * 0.15, 0.3, iw * 0.4, 0.6, '#b98a52'); // counter
    R(ix + iw * 0.2, 1.4, 0.5, 0.35, '#c02a26'); R(ix + iw * 0.35, 1.4, 0.2, 0.4, '#ddd'); // espresso machine
    R(ix + iw * 0.62, 0.3, 0.12, 2.3, '#3a2e24');
    // plants
    for (const [px, ph] of [[ix + 0.1, 1.1], [ix + iw - 1.1, 1.4]]) for (let i = 0; i < 18; i++) R(px + Math.random() * 1, 0.4 + Math.random() * ph, 0.22, 0.12, ['#2e6a32', '#3f8a3e', '#24502a'][i % 3]);
    // breeze-block bench
    for (let x = ix + iw * 0.15; x < ix + iw * 0.5; x += 0.42) { R(x, 0, 0.38, 0.45, '#c8c6c0'); R(x + 0.08, 0.1, 0.1, 0.25, '#77756f'); R(x + 0.22, 0.1, 0.1, 0.25, '#77756f'); }
    R(0, 0, L, 0.12, '#8a8780');
  },
  // hotel: pale concrete blocks, green glass bands, flat canopy, red container entrance, sun emblem near the top
  // hotel podium (the tower, canopy, stone chimney and container are 3D, see buildSurya): pale concrete parapet,
  // green glass ribbon, a row of dark-green framed windows, then a glass ground floor behind the canopy
  surya(p) {
    const { L, h, R, speck } = p;
    R(0, 0, L, h, '#e2e0da'); speck(0, 0, L, h, ['#d6d4cd', '#ecebe6'], 300); // parapet concrete
    for (let x = 0; x < L; x += 2.4) R(x, 6.9, 0.03, h - 6.9, '#cfcdc6'); // panel joints
    R(0, 6.3, L, 0.55, '#5fa58a'); R(0, 6.8, L, 0.08, '#3c7a64'); R(0, 6.3, L, 0.06, '#2e5e4e'); // green glass ribbon
    R(0, 4.4, L, 1.9, '#d9d7d0');
    for (const x of bays(L, 1.7)) { R(x + 0.12, 4.6, 1.46, 1.55, '#1e2f2b'); R(x + 0.12, 4.6, 1.46, 0.08, '#2f5a4e'); R(x + 0.12, 5.3, 1.46, 0.07, '#2f5a4e'); R(x + 0.82, 4.6, 0.07, 1.55, '#2f5a4e'); R(x + 0.2, 5.45, 0.5, 0.6, '#3d5c55'); }
    // ground floor under the canopy: dark glass with green mullions, a warm lobby glow on the left
    R(0, 0, L, 4.4, '#18221f');
    const gr = p.g.createLinearGradient(0, 0, L * 0.4 * p.sx, 0); gr.addColorStop(0, 'rgba(240,190,120,.35)'); gr.addColorStop(1, 'rgba(240,190,120,0)'); p.g.fillStyle = gr; p.g.fillRect(0, p.Y(3.6), L * 0.4 * p.sx, 3.2 * p.sy);
    for (const x of bays(L, 1.3)) { R(x, 0.3, 0.09, 3.6, '#2f5a4e'); R(x, 2.7, 1.3, 0.08, '#2f5a4e'); R(x + 0.2, 2.85, 0.9, 0.9, '#2a3d38'); }
    R(L * 0.3, 0.3, 1.6, 2.4, '#4a2a1c'); R(L * 0.3 + 0.78, 0.3, 0.05, 2.4, '#7a5a3a'); // timber door
    R(0, 0, L, 0.3, '#9a978f'); for (let x = 0; x < L; x += 0.6) R(x, 0, 0.03, 0.3, '#7d7a73'); // steps
  },
  // low cafe in an old house: terracotta roof, green trim, cement wall, open door, green window, stone pier
  tropis(p) {
    const { L, h, R, speck, T, fit } = p;
    const rt = 0; // the tiled roof is 3D (buildFrontProps)
    R(0, 0, L, h, '#a9a69c'); speck(0, 0, L, h, ['#9a978d', '#b6b3a9', '#8e8b82'], 300);
    for (let i = 0; i < 8; i++) R(Math.random() * L, 1 + Math.random() * (h - 2), 0.5 + Math.random(), 0.8 + Math.random() * 1.2, 'rgba(70,64,54,.18)'); // stains
    R(0, h - 0.5, L, 0.25, 'rgba(60,54,46,.35)'); // shadow under the eave
    for (const x of bays(L, 9)) {
      // left window with menu board
      R(x + 0.4, 1.0, 2.0, 1.4, '#2b2a28'); R(x + 0.5, 1.1, 1.8, 1.2, '#3e3a32'); R(x + 0.4, 2.4, 2.0, 0.12, '#2f6a3e');
      T('tropis', x + 1.4, h - rt - 0.8, 0.45, '#2a2a28', 'center', 'Georgia, serif');
      // open door, bright interior
      R(x + 3.2, 0, 2.0, 2.8, '#3a3a38'); R(x + 3.32, 0, 1.76, 2.68, '#e4e0d4'); R(x + 3.32, 0, 1.76, 0.5, '#bfb9aa'); R(x + 3.9, 0.6, 0.5, 1.0, '#2f2f2d'); R(x + 3.6, 0.2, 0.3, 1.2, '#fff');
      // green window
      R(x + 6.0, 1.1, 1.8, 1.3, '#2f7a3e'); R(x + 6.12, 1.2, 1.56, 1.1, '#26302c'); R(x + 6.85, 1.2, 0.08, 1.1, '#2f7a3e');
      // stone pier
      R(x + 8.2, 0, 0.8, h - rt - 0.25, '#55544e'); for (let i = 0; i < 26; i++) R(x + 8.2 + Math.random() * 0.6, Math.random() * (h - rt - 0.5), 0.2, 0.15, ['#77756c', '#3e3d38', '#8a877d'][i % 3]);
      // stools + table
      R(x + 5.6, 0.7, 0.6, 0.08, '#d9b47a'); R(x + 5.85, 0, 0.1, 0.7, '#b58e55'); R(x + 7.1, 0.5, 0.5, 0.08, '#d9b47a'); R(x + 7.3, 0, 0.08, 0.5, '#b58e55'); R(x + 2.6, 0.55, 0.5, 0.08, '#2f7a3e'); R(x + 2.8, 0, 0.08, 0.55, '#2f7a3e');
    }
    R(0, 0, L, 0.18, '#7d7a72');
  },
  // Chinese temple front: red walls, white plinth, green glazed eave, carved gold-studded doors, round lanterns
  giekie(p) {
    const { L, h, R, fit, g, sx, Y } = p;
    R(0, 0, L, h, '#b8302a'); R(0, 0, L, 0.6, '#e9e2d2'); R(0, 0.6, L, 0.08, '#8a1f1a');
    R(0, h - 0.7, L, 0.7, '#2f6a4a'); for (let x = 0; x < L; x += 0.4) R(x, h - 0.7, 0.06, 0.7, '#245238'); R(0, h - 0.8, L, 0.1, '#e0b040');
    for (const x of [0.3, L - 0.75]) R(x, 0.6, 0.45, h - 1.4, '#8a1f1a'); // pillars
    const dw = Math.min(3, L * 0.4), dx = L / 2 - dw / 2;
    R(dx - 0.3, 0.6, dw + 0.6, 3.2, '#e0b040'); R(dx, 0.6, dw, 2.9, '#7a1612'); R(L / 2 - 0.03, 0.6, 0.06, 2.9, '#3a0a08');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(dx + 0.2 + i * (dw - 0.5) / 3, 1.1 + j * 0.8, 0.1, 0.1, '#e0b040'); // door studs
    for (const x of [dx - 1.0, dx + dw + 1.0]) { R(x - 0.04, 3.7, 0.08, 0.35, '#e0b040'); g.fillStyle = '#ff3a2a'; g.beginPath(); g.ellipse(x * sx, Y(3.3), 0.38 * sx, 0.45 * sx, 0, 0, 7); g.fill(); R(x - 0.15, 2.8, 0.3, 0.08, '#e0b040'); }
    if (h > 5) { R(L / 2 - 1.7, 3.95, 3.4, 0.7, '#1a1a1a'); fit('GIE KIE KONG SOE', L / 2, 4.3, 0.42, 3.1, '#ffd24a'); }
  },
  // Pentecostal church front: warm cream walls, stone plinth, tall arched stained-glass windows, timber double doors, gold cross & signboard
  filadelfia(p) {
    const { L, h, R, speck, fit, g, sx, sy, Y } = p;
    R(0, 0, L, h, '#f2efe6'); speck(0, 0, L, h, ['#e6e2d6', '#faf7ef'], 180);
    R(0, 0, L, 0.65, '#8a847a'); R(0, 0.65, L, 0.08, '#6a645a');
    R(0, h - 0.45, L, 0.45, '#1f3a68'); R(0, h - 0.53, L, 0.08, '#d8b04a');
    for (const x of [0.25, L - 0.7]) R(x, 0.65, 0.45, h - 1.1, '#ded9cc');
    // central portal + timber double doors
    const dw = Math.min(2.6, L * 0.24), dx = L / 2 - dw / 2;
    R(dx - 0.25, 0.65, dw + 0.5, 3.1, '#d8d2c2');
    R(dx, 0.65, dw, 2.85, '#5a321e'); R(L / 2 - 0.04, 0.65, 0.08, 2.85, '#3a1e10');
    for (const s of [-1, 1]) R(L / 2 + s * 0.18 - 0.03, 1.8, 0.06, 0.35, '#e0b040');
    g.fillStyle = '#1f3a68'; g.beginPath(); g.arc((L / 2) * sx, Y(3.5), (dw / 2 + 0.12) * sx, Math.PI, 0); g.fill();
    g.fillStyle = '#ffd86a'; g.beginPath(); g.arc((L / 2) * sx, Y(3.5), (dw / 2 - 0.08) * sx, Math.PI, 0); g.fill();
    // gold Latin cross above the entrance arch
    const cy = Math.min(h - 1.55, 5.15);
    R(L / 2 - 0.1, cy - 0.55, 0.2, 1.35, '#d8a628'); R(L / 2 - 0.45, cy + 0.25, 0.9, 0.2, '#d8a628');
    // arched stained-glass windows left and right
    const span = dx - 1.3;
    for (const side of [-1, 1]) for (const off of span > 5 ? [1.6, 3.8] : [2.0]) {
      const wx = L / 2 + side * (dw / 2 + off); if (wx < 1.2 || wx > L - 1.2) continue;
      const ww = 1.1, bot = 1.35, top = Math.min(h - 1.6, 4.3);
      R(wx - ww / 2 - 0.1, bot - 0.1, ww + 0.2, top - bot + 0.1, '#d8d2c2');
      const gr = g.createLinearGradient(0, Y(top), 0, Y(bot)); gr.addColorStop(0, '#2a5a9a'); gr.addColorStop(0.55, '#4a8ad4'); gr.addColorStop(1, '#e8b84a');
      g.fillStyle = gr; g.fillRect((wx - ww / 2) * sx, Y(top), ww * sx, (top - bot) * sy);
      g.beginPath(); g.arc(wx * sx, Y(top), (ww / 2) * sx, Math.PI, 0); g.fill();
      R(wx - 0.03, bot, 0.06, top - bot, '#f2efe6'); R(wx - ww / 2, (bot + top) / 2, ww, 0.06, '#f2efe6');
    }
    const sw = Math.min(L - 1.6, 7.2);
    R(L / 2 - sw / 2, 3.85, sw, 0.65, '#1f3a68');
    fit('GPdI FILADELFIA', L / 2, 4.18, 0.38, sw - 0.5, '#ffd86a');
  },
  // Jl. Stasiun coffee shop: dark grey-brown front, white-framed glass doors, green steel canopy with bulbs,
  // white name sign with a black mark, plants on the roof edge and by the door
  rukunwarga(p) {
    const { L, h, R, speck, T, fit, g, sx, Y } = p;
    R(0, 0, L, h, '#4a4440'); speck(0, 0, L, h, ['#3e3935', '#57504a'], 120);
    R(0, h - 0.25, L, 0.25, '#2e2a27'); // parapet cap
    // white sign band with the black round mark
    const sw = Math.min(L - 0.6, 7.5), sx0 = (L - sw) / 2;
    R(sx0, 3.55, sw, 0.75, '#f4f1ea'); R(sx0, 3.52, sw, 0.04, '#1a1a1a');
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc((sx0 + 0.45) * sx, Y(3.92), 0.27 * sx, 0, 7); g.fill();
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc((sx0 + 0.45) * sx, Y(3.92), 0.12 * sx, 0, 7); g.fill();
    fit('TOKO KOPI RUKUN WARGA', sx0 + 0.85 + (sw - 1.0) / 2, 3.92, 0.42, sw - 1.1, '#1a1a1a');
    // shopfront glass with white frames, warm inside
    R(0.3, 0, L - 0.6, 3.1, '#2a2522');
    for (const x of bays(L - 0.6, 1.5)) {
      const x0 = 0.3 + x;
      const gr = g.createLinearGradient(0, Y(2.9), 0, Y(0.2)); gr.addColorStop(0, '#5a4636'); gr.addColorStop(1, '#c98a4e');
      g.fillStyle = gr; g.fillRect(Math.round((x0 + 0.08) * sx), Math.round(Y(2.9)), Math.round(1.34 * sx), Math.round(2.7 * p.sy));
      R(x0, 0, 0.08, 3.0, '#f2f2ee'); R(x0, 2.95, 1.5, 0.08, '#f2f2ee'); R(x0, 1.05, 1.5, 0.06, '#f2f2ee');
    }
    R(L - 0.38, 0, 0.08, 3.0, '#f2f2ee');
    // green canopy edge + string lights
    R(0, 3.1, L, 0.22, '#2f5a3a'); R(0, 3.05, L, 0.05, '#1e3a26');
    for (let x = 0.3; x < L; x += 0.55) R(x, 2.92 + Math.sin(x * 2.2) * 0.04, 0.1, 0.1, '#ffd98a');
    // brown hanging sign by the door
    R(L * 0.72, 2.25, 0.04, 0.4, '#1a1a1a'); R(L * 0.72 - 0.4, 1.75, 0.85, 0.5, '#7a4a2a'); T('KOPI', L * 0.72, 2.0, 0.24, '#f4e4c8');
    // potted plants
    for (const x of [0.15, L - 0.75]) { R(x, 0, 0.6, 0.45, '#3a3a38'); R(x - 0.1, 0.45, 0.8, 0.7, '#3f7a3a'); R(x + 0.1, 1.0, 0.4, 0.4, '#2c5a2c'); }
    // rooftop greenery
    if (h > 4.6) for (let x = 0.2; x < L - 0.4; x += 0.7) R(x, h - 0.25, 0.55, 0.35 + ((x * 7) % 3) * 0.08, x % 1.4 < 0.7 ? '#3f7a3a' : '#2c5a2c');
    R(0, 0, L, 0.12, '#7a756e');
  },
  // two-storey colonial corner: cream plaster, arched upper windows, pilasters and balcony rail,
  // teal shopfront with a green ST18 awning and a round green sign
  st18(p) {
    const { L, h, R, speck, T, fit, g, sx, sy, Y } = p;
    R(0, 0, L, h, '#ece4cf'); speck(0, 0, L, h, ['#e0d7c0', '#f4eedc'], 160);
    R(0, h - 0.45, L, 0.45, '#d8cfb6'); R(0, h - 0.5, L, 0.06, '#b5ab92'); // cornice
    R(0, 3.75, L, 0.3, '#ddd4bc'); R(0, 3.72, L, 0.05, '#b5ab92'); // floor band
    // pilasters
    for (const x of [0, ...bays(L, 3).slice(1), L - 0.35]) R(x, 0.0, 0.35, h - 0.5, '#f4eedc');
    // upper floor: arched windows + balcony rail
    for (const x of bays(L, 3)) {
      const cx = x + 1.5, ww = 1.1, top = Math.min(h - 1.0, 6.6), bot = 4.5;
      R(cx - ww / 2 - 0.12, bot - 0.1, ww + 0.24, top - bot + 0.1, '#cfc5aa');
      R(cx - ww / 2, bot, ww, top - bot, '#3d5a5a'); R(cx - 0.03, bot, 0.06, top - bot, '#e9e2cc');
      g.fillStyle = '#cfc5aa'; g.beginPath(); g.arc(cx * sx, Y(top), (ww / 2 + 0.12) * sx, Math.PI, 0); g.fill();
      g.fillStyle = '#5c7a78'; g.beginPath(); g.arc(cx * sx, Y(top), (ww / 2) * sx, Math.PI, 0); g.fill();
    }
    R(0, 4.05, L, 0.1, '#2a4a3e'); for (let x = 0.1; x < L; x += 0.25) R(x, 4.15, 0.05, 0.75, '#2a4a3e'); R(0, 4.9, L, 0.08, '#2a4a3e'); // balcony rail
    // green awning with ST18
    R(0.2, 3.05, L - 0.4, 0.6, '#1f5a46'); for (let x = 0.2; x < L - 0.4; x += 0.6) R(x, 3.05, 0.3, 0.6, '#246650');
    R(0.2, 2.95, L - 0.4, 0.12, '#163f32');
    fit('ST18', L / 2, 3.35, 0.4, Math.min(3, L - 1), '#f4ecd4');
    // teal shopfront, warm glass
    R(0.35, 0, L - 0.7, 2.95, '#2e6b62');
    for (const x of bays(L - 0.7, 1.6)) {
      const x0 = 0.35 + x + 0.12, w = 1.36;
      const gr = g.createLinearGradient(0, Y(2.7), 0, Y(0.3)); gr.addColorStop(0, '#4a5a50'); gr.addColorStop(1, '#d69a58');
      g.fillStyle = gr; g.fillRect(Math.round(x0 * sx), Math.round(Y(2.7)), Math.round(w * sx), Math.round(2.4 * sy));
    }
    R(L * 0.5 - 1.1, 1.95, 2.2, 0.3, '#f4ecd4'); fit('ORDER ONLINE & TAKE AWAY', L * 0.5, 2.1, 0.16, 2.1, '#1f5a46');
    // round green sign on the pilaster
    const rx = Math.min(L - 0.6, L * 0.85);
    g.fillStyle = '#1f5a46'; g.beginPath(); g.arc(rx * sx, Y(5.6), 0.55 * sx, 0, 7); g.fill();
    g.strokeStyle = '#f4ecd4'; g.lineWidth = 2; g.beginPath(); g.arc(rx * sx, Y(5.6), 0.46 * sx, 0, 7); g.stroke();
    T('ST 18', rx, 5.6, 0.26, '#f4ecd4');
    R(0, 0, L, 0.15, '#9a927e');
  },
  // colonial station hall: white walls, red dado, arched doors with fanlights, corrugated roof, KEDIRI on the gable
};
function facadeTex(nb, L, h) {
  const ppm = 24, W = Math.min(512, Math.max(64, Math.round(L * ppm))), H = Math.min(512, Math.max(64, Math.round(h * ppm))); const sx = W / L, sy = H / h;
  return canvasTex(W, H, (g) => {
    const Y = (m) => H - m * sy; // metres above ground -> canvas y
    g.fillStyle = nb.wall; g.fillRect(0, 0, W, H); noise(g, W, H, 22, 2);
    if (FACADE[nb.id]) { FACADE[nb.id](facadePen(g, W, H, sx, sy, L, h)); return; } // hand-drawn fronts for the partner / landmark buildings
    // upper floors: window rows every 3.3 m
    for (let fy = 4.6; fy + 2 < h; fy += 3.3) for (let wx = 0.8; wx + 1.4 < L; wx += 2.6) {
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(wx * sx - 1, Y(fy + 1.9) - 1, 1.4 * sx + 2, 1.7 * sy + 2);
      g.fillStyle = Math.random() < 0.3 ? '#f2c46a' : '#3a4a58'; g.fillRect(wx * sx, Y(fy + 1.9), 1.4 * sx, 1.7 * sy);
    }
    // ground floor by kind
    const gh = 3.2;
    if (nb.kind === 'showroom' || nb.kind === 'hotel') { // tall glass front
      const gr = g.createLinearGradient(0, Y(gh), 0, Y(0)); gr.addColorStop(0, '#9fc4d8'); gr.addColorStop(1, '#4a6a80'); g.fillStyle = gr; g.fillRect(0.4 * sx, Y(gh), W - 0.8 * sx, gh * sy);
      g.fillStyle = '#d8dde2'; for (let mx = 0.4; mx < L; mx += 2.2) g.fillRect(mx * sx, Y(gh), 2, gh * sy);
      if (nb.kind === 'showroom') for (let mx = 1.2; mx + 1.6 < L; mx += 3) { // motorbikes on display
        g.fillStyle = '#1a1a1a'; g.fillRect(mx * sx, Y(1.0), 1.6 * sx, 0.5 * sy);
        g.beginPath(); g.arc((mx + 0.2) * sx, Y(0.35), 0.35 * sy, 0, 7); g.arc((mx + 1.4) * sx, Y(0.35), 0.35 * sy, 0, 7); g.fill();
        g.fillStyle = nb.accent; g.fillRect((mx + 0.3) * sx, Y(1.2), 0.9 * sx, 0.3 * sy);
      }
    } else if (nb.kind === 'warkop') { // open front, wooden shutters, warm inside
      g.fillStyle = '#2a160a'; g.fillRect(0.5 * sx, Y(gh), W - 1 * sx, gh * sy);
      g.fillStyle = '#e7a14e'; g.fillRect(1 * sx, Y(gh - 0.4), W - 2 * sx, (gh - 0.9) * sy);
      g.fillStyle = '#5a3416'; for (let mx = 0.5; mx < L; mx += 0.5) g.fillRect(mx * sx, Y(gh), 2, 0.5 * sy);
      g.fillStyle = '#3a2210'; g.fillRect(1 * sx, Y(1.0), W - 2 * sx, 0.25 * sy); // bench
    } else if (nb.kind === 'station') { // arches
      for (let mx = 1; mx + 2 < L; mx += 3.2) { g.fillStyle = '#3a2a20'; g.fillRect(mx * sx, Y(2.6), 2 * sx, 2.6 * sy); g.beginPath(); g.arc((mx + 1) * sx, Y(2.6), sx, Math.PI, 0); g.fill(); g.fillStyle = '#f2c46a'; g.fillRect((mx + 0.3) * sx, Y(2.4), 1.4 * sx, 1.2 * sy); }
    } else { // cafe: warm windows + door
      const warm = (x0, w, top) => { const gr = g.createLinearGradient(0, Y(top), 0, Y(0.4)); gr.addColorStop(0, '#6a3a1a'); gr.addColorStop(1, '#e7a14e'); g.fillStyle = '#1a120c'; g.fillRect(x0 * sx - 2, Y(top) - 2, w * sx + 4, (top - 0.4) * sy + 2); g.fillStyle = gr; g.fillRect(x0 * sx, Y(top), w * sx, (top - 0.4) * sy); };
      const dw = Math.min(1.6, L * 0.25); warm(L / 2 - dw / 2, dw, 2.6);
      if (L > 5) { warm(0.6, L / 2 - dw / 2 - 1.2, 2.4); warm(L / 2 + dw / 2 + 0.6, L / 2 - dw / 2 - 1.2, 2.4); }
    }
    // name board above the ground floor; the hotel also gets a big one near the top
    const board = (by, bh) => {
      const bw = Math.min(L - 0.6, Math.max(3, nb.name.length * 0.62 * (bh / 1.1))), bx = (L - bw) / 2;
      g.fillStyle = '#000'; g.fillRect(bx * sx - 2, Y(by + bh) - 2, bw * sx + 4, bh * sy + 4);
      g.fillStyle = nb.accent; g.fillRect(bx * sx, Y(by + bh), bw * sx, bh * sy);
      g.fillStyle = nb.fg; let fs = Math.floor(bh * sy * 0.62); g.font = `bold ${fs}px "Baloo 2", sans-serif`;
      while (fs > 8 && g.measureText(nb.name).width > bw * sx - 6) { fs--; g.font = `bold ${fs}px "Baloo 2", sans-serif`; }
      g.textAlign = 'center'; g.fillText(nb.name, W / 2, Y(by + bh / 2) + fs * 0.36);
    };
    board(gh + 0.15, 1.1);
    if (nb.kind === 'hotel') board(h - 2.2, 1.9);
  });
}
// 3D roofs + street furniture for Tropis (tiled roof, stone pier, stools) and Stasiun Kediri (corrugated gable
// with KEDIRI on the fascia, porch roof, woven planters). Same local frame as buildSurya.
// Name board on two posts at the street edge of the roof (client: building name above the building, like TROPIS COFFEE).
// Both faces carry the name, unlit material so it reads at night too. Tropis sits it on the ridge of its tiled roof.
function roofBoard(nb, f, h) {
  const g = new THREE.Group(); g.position.set(f.mx, 0, f.mz); g.rotation.y = Math.atan2(f.nx, f.nz); scene.add(g);
  const bh = 1.4, bw = Math.min(Math.max(f.L - 0.6, 4), nb.name.length * 0.7 + 1.4);
  const base = nb.id === 'tropis' ? h + 2.0 : h, z = nb.id === 'tropis' ? -3.5 : -0.9;
  const face = new THREE.MeshBasicMaterial({ map: canvasTex(Math.round(bw * 40), 56, (c, W, H) => {
    c.fillStyle = '#111'; c.fillRect(0, 0, W, H); c.fillStyle = nb.accent; c.fillRect(3, 3, W - 6, H - 6);
    let fs = 36; c.font = `bold ${fs}px "Baloo 2", sans-serif`; while (fs > 10 && c.measureText(nb.name).width > W - 16) { fs--; c.font = `bold ${fs}px "Baloo 2", sans-serif`; }
    c.fillStyle = nb.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nb.name, W / 2, H / 2 + 2);
  }, false) });
  const frame = lam({ color: '#2a2a2a' });
  const board = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.2), [frame, frame, frame, frame, face, face]); board.position.set(0, base + 0.8 + bh / 2, z); g.add(board);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.9, 0.15), frame); post.position.set(s * (bw / 2 - 0.5), base + 0.45, z); g.add(post); }
}
// 3D roofs + street furniture: see the per-id branches below
function buildFrontProps(nb, f) {
  const g = new THREE.Group(); g.position.set(f.mx, 0, f.mz); g.rotation.y = Math.atan2(f.nx, f.nz); scene.add(g);
  const bx = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
  const world = (x, z) => [f.mx + f.nz * x + f.nx * z, f.mz - f.nx * x + f.nz * z];
  const solid = (x, z, w, d) => { const [wx, wz] = world(x, z), r = Math.max(w, d) / 2; addSolid(wx - r, wx + r, wz - r, wz + r); };
  const L = f.L, H = nb.b.hh;
  if (nb.id === 'tropis') {
    const tileTex = canvasTex(32, 32, (c, W, Hh) => { c.fillStyle = '#9c5a3c'; c.fillRect(0, 0, W, Hh); for (let y = 0; y < Hh; y += 6) { c.fillStyle = '#6e3a26'; c.fillRect(0, y, W, 1); for (let x = (y / 6) % 2 ? 0 : 4; x < W; x += 8) { c.fillStyle = '#b26a48'; c.fillRect(x, y + 1, 1, 5); } } });
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(Math.max(2, L / 1.5), 3);
    const tile = lam({ map: tileTex, side: THREE.DoubleSide });
    const depth = 7, rise = 2.0, over = 1.3, run = depth / 2 + over, sl = Math.hypot(run, rise); // front slope: eave over the terrace up to the ridge
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.8, sl), tile);
    slope.position.set(0, H + rise / 2, over - run / 2); slope.rotation.x = -Math.atan2(run, rise); g.add(slope);
    bx(L + 0.8, 0.3, 0.08, lam({ color: '#2f6a3e' }), 0, H - 0.05, over); // green fascia board
    bx(L + 0.8, 0.14, 0.3, lam({ color: '#6e3a26' }), 0, H + rise, over - run); // ridge
    const stoneM = lam({ map: canvasTex(16, 48, (c, W, Hh) => { c.fillStyle = '#55544e'; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 60; i++) { c.fillStyle = ['#77756c', '#3e3d38', '#8a877d'][i % 3]; c.fillRect(Math.random() * W, Math.random() * Hh, 3, 2); } }) });
    bx(0.9, H, 0.9, stoneM, L / 2 - 0.2, H / 2, 0.4); solid(L / 2 - 0.2, 0.4, 0.9, 0.9);
    const wood = lam({ color: '#d9b47a' }), legs = lam({ color: '#a8824c' });
    for (const [x, z, s] of [[L * 0.12, 1.8, 0.75], [L * 0.28, 2.0, 0.6], [-L * 0.32, 1.6, 0.55]]) { bx(s, 0.08, s, wood, x, s * 0.95, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.06, s * 0.95, 0.06, legs, x + a * s * 0.38, s * 0.47, z + b * s * 0.38); }
    bx(1.0, 0.06, 0.5, lam({ color: '#2f7a3e' }), -L * 0.05, 0.75, 1.5); bx(0.06, 0.75, 0.06, lam({ color: '#2f7a3e' }), -L * 0.05, 0.37, 1.5); // green table
    bx(2.4, 0.4, 0.5, lam({ color: '#8a7a64' }), -L * 0.32, 0.2, 0.5); // bench along the wall
  }
  if (nb.id === 'rukunwarga') {
    // green steel canopy on two posts, bulbs under it, a bench and plants on the terrace
    const green = lam({ color: '#2f5a3a' }), dark = lam({ color: '#1e2a22' });
    bx(L + 0.4, 0.12, 2.4, green, 0, 3.2, 1.2);
    for (const s of [-1, 1]) { bx(0.12, 3.2, 0.12, dark, s * (L / 2 - 0.3), 1.6, 2.3); solid(s * (L / 2 - 0.3), 2.3, 0.3, 0.3); }
    const bulb = new THREE.MeshBasicMaterial({ color: '#ffd98a' });
    for (let x = -L / 2 + 0.5; x < L / 2; x += 0.9) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), bulb); m.position.set(x, 3.0, 2.25); g.add(m); }
    const wood = lam({ color: '#7a4a2a' });
    bx(1.8, 0.1, 0.45, wood, -L * 0.22, 0.45, 0.6); bx(1.8, 0.45, 0.08, dark, -L * 0.22, 0.22, 0.6);
    for (const [x, z] of [[L * 0.25, 1.5], [L * 0.1, 1.7]]) { bx(0.5, 0.05, 0.5, wood, x, 0.72, z); bx(0.06, 0.72, 0.06, dark, x, 0.36, z); }
    for (const x of [-L / 2 + 0.5, L / 2 - 0.5]) { bx(0.55, 0.5, 0.55, lam({ color: '#3a3a38' }), x, 0.25, 0.5); const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), lam({ color: '#3f7a3a' })); pl.position.set(x, 0.85, 0.5); g.add(pl); }
  }
  if (nb.id === 'st18') {
    // green awning sticking out over the pavement, a round blade sign and two tables
    const green = lam({ color: '#1f5a46' });
    const aw = new THREE.Mesh(new THREE.BoxGeometry(L - 0.4, 0.08, 1.4), green); aw.position.set(0, 3.25, 0.65); aw.rotation.x = 0.22; g.add(aw);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (c, W, Hh) => {
      c.fillStyle = '#1f5a46'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#f4ecd4'; c.lineWidth = 3; c.beginPath(); c.arc(32, 32, 27, 0, 7); c.stroke();
      c.fillStyle = '#f4ecd4'; c.font = 'bold 18px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ST18', 32, 33);
    }, false) }));
    disc.rotation.z = Math.PI / 2; disc.position.set(L / 2 - 0.4, 4.4, 0.7); g.add(disc);
    bx(0.06, 0.06, 0.7, lam({ color: '#2a2a2a' }), L / 2 - 0.4, 4.95, 0.35);
    const wood = lam({ color: '#c9a878' }), legs = lam({ color: '#2a2a2a' });
    for (const x of [-L * 0.25, L * 0.12]) { bx(0.6, 0.05, 0.6, wood, x, 0.74, 1.6); bx(0.06, 0.74, 0.06, legs, x, 0.37, 1.6); }
  }
  if (nb.id === 'aries') {
    // projecting canopy over the showroom with two white name boards, like the dealer in the photo
    const white = lam({ color: '#e8eae8' }), grey = lam({ color: '#6e7476' });
    bx(L + 0.4, 0.5, 1.6, white, 0, 3.35, 0.8); bx(L + 0.4, 0.08, 1.6, grey, 0, 3.08, 0.8);
    const board = (txt, x, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.42), new THREE.MeshBasicMaterial({ map: canvasTex(128, 24, (c, W, Hh) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#c8102e'; c.fillRect(W * 0.72, 0, W * 0.28, Hh); c.fillStyle = '#c8102e'; c.font = 'bold 15px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W * 0.36, Hh / 2 + 1); }, false) })); m.position.set(x, 3.35, 1.61); g.add(m); };
    board('ARIES', -L * 0.22, 2.8); board('SERVIS', L * 0.3, 2.6);
    let kz = 1.5; for (; kz < 9; kz += 0.25) { const [wx, wz] = world(0, kz); if (onRoad(wx, wz)) break; }
    // potted plant by the door
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 8), lam({ color: '#3a3532' })); pot.position.set(L * 0.2, 0.3, kz - 1.2); g.add(pot); solid(L * 0.2, kz - 1.2, 0.7, 0.7);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.5, 7, 5), lam({ color: '#4e7a32' })); bush.position.set(L * 0.2, 0.95, kz - 1.2); g.add(bush);
  }
}
// Grand Surya: low podium (OSM footprint) + white tower set back on the left with the sun crown and spire,
// flat dark canopy on slim columns, stone chimney, red container entrance, black wedge planter and the
// yellow-black "GRAND SURYA HOTEL" arrow sign at the kerb. Local frame: x along the wall (left to right as seen
// from the street), z out of the facade toward the road.
function buildSurya(nb, f) {
  const g = new THREE.Group(); g.position.set(f.mx, 0, f.mz); g.rotation.y = Math.atan2(f.nx, f.nz); scene.add(g);
  const bx = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
  const world = (x, z) => [f.mx + f.nz * x + f.nx * z, f.mz - f.nx * x + f.nz * z];
  const solid = (x, z, w, d) => { const [wx, wz] = world(x, z), r = Math.max(w, d) / 2; addSolid(wx - r, wx + r, wz - r, wz + r); };
  const L = f.L, H = nb.b.hh;
  // tower
  const TW = Math.min(10, L * 0.45), TD = 9, TH = 34, tx = -L / 2 + TW / 2 + 1, tz = -TD / 2 - 4;
  const towerTex = canvasTex(64, 220, (c, W, Hh) => {
    c.fillStyle = '#eeece6'; c.fillRect(0, 0, W, Hh);
    for (let y = 10; y < Hh - 6; y += 7) for (let x = 6; x < W - 6; x += 13) { c.fillStyle = '#3f7466'; c.fillRect(x, y, 8, 4); c.fillStyle = '#7fb3a2'; c.fillRect(x, y, 8, 1); }
    c.fillStyle = '#d9d6ce'; c.fillRect(W / 2 - 3, 0, 6, Hh); // vertical rib
  });
  const towerM = lam({ map: towerTex }), white = lam({ color: '#efede7' });
  bx(TW, TH, TD, [towerM, towerM, white, white, towerM, towerM], tx, TH / 2, tz);
  bx(TW * 0.7, 5, TD * 0.7, white, tx, TH + 2.5, tz); // crown
  bx(TW * 0.8, 0.4, TD * 0.8, lam({ color: '#c9c6bd' }), tx, TH + 0.2, tz);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.35, 7, 6), lam({ color: '#d8d6d0' })); sp.position.set(tx, TH + 8.5, tz); g.add(sp);
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(64, 48, (c, W, Hh) => {
    c.fillStyle = '#e39a2e'; c.beginPath(); c.arc(W / 2, 30, 11, Math.PI, 0); c.fill();
    c.strokeStyle = '#e39a2e'; c.lineWidth = 3; for (let a = 0; a < 9; a++) { const t = Math.PI + (a + 0.5) * Math.PI / 9; c.beginPath(); c.moveTo(W / 2 + Math.cos(t) * 14, 30 + Math.sin(t) * 14); c.lineTo(W / 2 + Math.cos(t) * 21, 30 + Math.sin(t) * 21); c.stroke(); }
    c.fillStyle = '#8a1f1f'; c.fillRect(W / 2 - 14, 33, 28, 3);
  }, false) }));
  sun.position.set(tx, TH + 2.6, tz + TD * 0.35 + 0.02); g.add(sun);
  gridBox(...world(tx, tz), TW, TD, TH, g.rotation.y);
  // canopy on slim columns
  const cw = L * 0.72, cx = L * 0.06, cd = 4.6, cy = 4.4;
  bx(cw, 0.35, cd, lam({ color: '#3a3b3c' }), cx, cy, cd / 2);
  bx(cw, 0.12, 0.2, lam({ color: '#cfd2cf' }), cx, cy + 0.2, cd); // trim
  bx(cw * 0.9, 0.5, 0.15, lam({ color: '#5fa58a', emissive: '#16302a' }), cx, cy + 0.55, 0.3); // glass ribbon above
  for (const s of [-0.42, 0.42]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, cy, 6), white); col.position.set(cx + s * cw, cy / 2, cd - 0.3); g.add(col); }
  // stone chimney on the right
  const stone = lam({ map: canvasTex(16, 64, (c, W, Hh) => { c.fillStyle = '#c4b9a6'; c.fillRect(0, 0, W, Hh); for (let y = 0; y < Hh; y += 5) { c.fillStyle = '#a89c87'; c.fillRect(0, y, W, 1); c.fillRect((y / 5) % 2 ? 4 : 11, y, 1, 5); } }) });
  const chx = L * 0.36; bx(1.8, H + 3.5, 1.8, stone, chx, (H + 3.5) / 2, 0.6); bx(2.1, 0.4, 2.1, stone, chx, H + 3.7, 0.6); solid(chx, 0.6, 1.8, 1.8);
  // red ribbed container entrance
  const cont = lam({ map: canvasTex(64, 32, (c, W, Hh) => { c.fillStyle = '#b2302a'; c.fillRect(0, 0, W, Hh); for (let x = 0; x < W; x += 4) { c.fillStyle = '#851f1b'; c.fillRect(x, 0, 2, Hh); } c.fillStyle = '#c84a3e'; c.fillRect(0, 0, W, 2); c.fillRect(0, Hh - 2, W, 2); }) });
  const kx = L * 0.14; bx(4.6, 2.7, 2.2, cont, kx, 1.35 + 0.3, 1.1); solid(kx, 1.1, 4.6, 2.2);
  // black wedge planter by the drive
  const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.1, 2.4, 4), lam({ color: '#1e1f21' })); wedge.position.set(-L * 0.2, 1.2, 3.2); wedge.rotation.y = Math.PI / 4; g.add(wedge); solid(-L * 0.2, 3.2, 1.6, 1.6);
  for (let i = 0; i < 6; i++) { const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), lam({ color: i % 2 ? '#3f7a3a' : '#2c5a2c' })); sh.position.set(-L * 0.1 + i * 0.8, 0.5, 2.2); g.add(sh); }
  // yellow-black arrow sign at the kerb
  const sx = -L * 0.05, sz = 6.2, yb = lam({ map: canvasTex(8, 32, (c, W, Hh) => { for (let y = 0; y < Hh; y += 8) { c.fillStyle = '#e8c21a'; c.fillRect(0, y, W, 4); c.fillStyle = '#151515'; c.fillRect(0, y + 4, W, 4); } }) });
  for (const s of [-1.6, 1.6]) { bx(0.12, 3, 0.12, yb, sx + s, 1.5, sz); solid(sx + s, sz, 0.3, 0.3); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.75), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(160, 32, (c, W, Hh) => {
    c.fillStyle = '#151515'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#e8c21a'; c.lineWidth = 2; c.strokeRect(2, 2, W - 4, Hh - 4);
    c.fillStyle = '#e8c21a'; c.fillRect(8, 13, 18, 6); c.beginPath(); c.moveTo(4, 16); c.lineTo(12, 8); c.lineTo(12, 24); c.fill();
    c.font = 'bold 14px "Baloo 2", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('GRAND SURYA HOTEL', 32, 17);
  }, false) }));
  sign.position.set(sx, 2.55, sz + 0.07); g.add(sign);
  return { tower: TH + 12 };
}
for (const nb of NAMED) {
  const b = nb.b; if (!b) continue; const p = b.p, n = p.length / 2;
  let best = null;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1], L = Math.hypot(bx - ax, bz - az); if (L < 3) continue;
    let nx = (bz - az) / L, nz = -(bx - ax) / L; const mx = (ax + bx) / 2, mz = (az + bz) / 2; if ((mx - b.cx) * nx + (mz - b.cz) * nz < 0) { nx = -nx; nz = -nz; }
    const score = roadGap(mx + nx * 3, mz + nz * 3, nb.street) - L * 0.15;
    if (!best || score < best.score) best = { score, mx, mz, nx, nz, L };
  }
  if (!best) continue;
  const h = b.hh, f = new THREE.Mesh(new THREE.PlaneGeometry(best.L, h), lam({ map: facadeTex(nb, best.L, h) }));
  f.position.set(best.mx + best.nx * 0.06, h / 2, best.mz + best.nz * 0.06); f.rotation.y = Math.atan2(best.nx, best.nz); scene.add(f);
  nb.front = best;
  const extra = nb.id === 'surya' ? buildSurya(nb, best) : null;
  if (['tropis', 'aries', 'rukunwarga', 'st18'].includes(nb.id)) buildFrontProps(nb, best);
  if (nb.kind !== 'station') { if (extra || nb.kind === 'hotel') label3D(nb.name, b.cx, extra ? extra.tower + 3 : h + 4, b.cz, nb.accent, nb.fg, 0.8); else roofBoard(nb, best, h); }
  if (nb.kind === 'hotel' && !extra) { // rooftop billboard
    const grey = lam({ color: '#333' }), face = textSign(nb.name, nb.accent, nb.fg, 256, 56, 34);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(Math.min(14, best.L), 3, 0.3), [grey, grey, grey, grey, face, face]);
    bb.position.set(b.cx, h + 3.2, b.cz); bb.rotation.y = Math.atan2(best.nx, best.nz); scene.add(bb);
  }
}

{ // Setono Gedong: brick candi-bentar gate (client P5) across Jl. Makam Al Wasil, at the end of the road where the tomb complex starts
  const lat0 = -7.81925, lon0 = 112.01125, kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 110540;
  const [px, pz] = toGame((112.0116698 - lon0) * kx, -(-7.8163776 - lat0) * kz);
  const near = (only) => { let best = null; for (const r of MAP.roads) { if (r.c > 6 || (only && MAP.names[r.n] !== only)) continue; const p = r.p; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L2 = dx * dx + dz * dz || 1; const t = clamp(((px - ax) * dx + (pz - az) * dz) / L2, 0, 1), fx = ax + dx * t, fz = az + dz * t, d = Math.hypot(px - fx, pz - fz); if (!best || d < best.d) best = { d, t, fx, fz, dx, dz, w: r.w }; } } return best; };
  const best = near('Jalan Makam Al Wasil') || near();
  if (best && best.d < 80) {
    const m = Math.hypot(best.dx, best.dz) || 1, ux = best.dx / m, uz = best.dz / m, back = best.t > 0.99 ? -3 : best.t < 0.01 ? 3 : 0; // step off the dead end
    const cx = best.fx + ux * back, cz = best.fz + uz * back, yaw = Math.atan2(ux, uz); // local x spans the road, the sign faces along it
    const gate = new THREE.Group(); gate.position.set(cx, 0, cz); gate.rotation.y = yaw; scene.add(gate);
    const brick = lam({ map: canvasTex(32, 32, (c, W, H) => { c.fillStyle = '#7a3a24'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 4) for (let x = (y / 4) % 2 ? -4 : 0; x < W; x += 8) { c.fillStyle = ['#b0583a', '#9c4c30', '#c2653f'][(Math.random() * 3) | 0]; c.fillRect(x + 1, y + 1, 7, 3); } }) });
    const stone = lam({ color: '#8f8a7e' });
    const half = best.w / 2 + 0.4; // the opening keeps the whole carriageway free
    const tiers = [[2.4, 1.0], [2.0, 1.6], [1.7, 1.0], [1.3, 0.8], [0.9, 0.7], [0.5, 0.6]]; // [width, height] of each step, bottom up
    for (const s of [-1, 1]) {
      let y = 0;
      for (const [tw, th] of tiers) { const b = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw * 0.9), y ? brick : stone); b.position.set(s * (half + tw / 2), y + th / 2, 0); gate.add(b); y += th; }
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 4), stone); cap.position.set(s * (half + 0.25), y + 0.3, 0); gate.add(cap);
      gridBox(cx + Math.cos(yaw) * s * (half + 1.2), cz - Math.sin(yaw) * s * (half + 1.2), 2.4, 2.2, 5.7, yaw);
    }
    const signM = new THREE.MeshBasicMaterial({ map: canvasTex(208, 40, (c, W, H) => {
      c.fillStyle = '#3a2a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8b04a'; c.lineWidth = 2; c.strokeRect(2, 2, W - 4, H - 4);
      c.fillStyle = '#f2e8d2'; c.font = 'bold 15px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAKAM SETONO GEDONG', W / 2, H / 2 + 1);
    }, false) });
    const sw = Math.max(3.6, half * 2 + 0.6);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(sw, sw * 0.19, 0.12), [stone, stone, stone, stone, signM, signM]); sign.position.set(0, 4.6, 0); gate.add(sign);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 1, 0.2, 0.2), stone); beam.position.set(0, 4.0, 0); gate.add(beam);
  }
}

// the station (stasiun.js) is built after this grid: reserve its site so no tree, pole or parked vehicle lands there
gctx.fillStyle = 'rgb(255,4,0)'; for (const a of AREA_STASIUN) { gctx.beginPath(); polyPath(gctx, a.p); gctx.fill(); }
finishGrid();

// ---- power lines: concrete poles along the main roads, cables hang from pole to pole (instanced poles, one line mesh) ----
{
  const poles = [], wires = [], SP = 30, CAB = [[-1.0, 8.9], [0, 9.3], [1.0, 8.9], [-0.6, 8.0], [0.6, 8.0]];
  const clear = (x, z) => !REL.di(x, z, 2.2) && [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([dx, dz]) => !onRoad(x + dx, z + dz, 0));
  const openSky = (a, b) => { for (let t = 0.15; t < 0.9; t += 0.15) { const k = cellOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (k >= 0 && HGT[k] > 7.5) return false; } return true; };
  for (const r of MAP.roads) {
    if (r.c > 4 || r.b) continue; const p = r.p, off = r.w / 2 + 0.35; let prev = null, carry = SP * 0.5;
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L = Math.hypot(dx, dz); if (L < 0.5) continue;
      const ux = dx / L, uz = dz / L; let s = carry;
      for (; s < L; s += SP) {
        const x = ax + ux * s + uz * off, z = az + uz * s - ux * off;
        if (poles.length < 900 && freeAt(x, z, 0.3) && clear(x, z)) {
          const pl = [x, z, uz, -ux]; // position + unit vector across the road (crossarm direction)
          if (prev && Math.hypot(x - prev[0], z - prev[1]) < SP * 1.6 && openSky(prev, pl)) wires.push([prev, pl]);
          poles.push(pl); prev = pl; addSolid(x - 0.2, x + 0.2, z - 0.2, z + 0.2); // stands at the kerb, the walking lane stays free
        } else prev = null; // gap: cables never jump over a missing pole
      }
      carry = s - L;
    }
  }
  if (poles.length) {
    const shaft = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 9.6, 6), lam({ color: '#9a9b95' }), poles.length);
    const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.14, 0.14), lam({ color: '#6f706b' }), poles.length * 2);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sm = new THREE.Vector3(0.6, 1, 1);
    poles.forEach(([x, z, cx, cz], i) => {
      e.set(0, Math.atan2(-cz, cx), 0); q.setFromEuler(e);
      shaft.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 4.8, z), q, one));
      arms.setMatrixAt(i * 2, m4.compose(new THREE.Vector3(x, 8.9, z), q, one));
      arms.setMatrixAt(i * 2 + 1, m4.compose(new THREE.Vector3(x, 8.0, z), q, sm));
    });
    scene.add(shaft, arms);
    const v = [], N = 8;
    for (const [a, b] of wires) for (const [o, y] of CAB) {
      const p0 = [a[0] + a[2] * o, y, a[1] + a[3] * o], p1 = [b[0] + b[2] * o, y, b[1] + b[3] * o], sag = 0.06 * Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) * 0.25;
      for (let j = 0; j < N; j++) { for (const t of [j / N, (j + 1) / N]) v.push(p0[0] + (p1[0] - p0[0]) * t, y - sag * 4 * t * (1 - t), p0[2] + (p1[2] - p0[2]) * t); }
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#141414' })));
  }
}
// ---- street + park trees (instanced; trunks block movement) ----
{
  const spots = [];
  const clearOfRoad = (x, z) => !REL.di(x, z, 4) && [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([dx, dz]) => !onRoad(x + dx, z + dz, 0, true));
  const tryAdd = (x, z, s) => { if (spots.length < 1600 && freeAt(x, z, 1.4) && clearOfRoad(x, z)) { spots.push([x, z, s]); const k = cellOf(x, z); OCC[k] = 1; } };
  for (const pk of MAP.parks) { // scatter inside park polygons
    const p = pk.p; if (pk.k) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
    const inPoly = (x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; } return c; };
    const want = Math.min(45, (x1 - x0) * (z1 - z0) / 220);
    for (let k = 0; k < want * 3 && want > 0; k++) { const x = rr(x0, x1), z = rr(z0, z1); if (inPoly(x, z)) tryAdd(x, z, rr(0.9, 1.5)); }
  }
  for (const r of MAP.roads) { // roadside trees
    if (r.c > 5 || r.b) continue; const p = r.p;
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L = Math.hypot(dx, dz); if (L < 1) continue;
      for (let s = rr(4, 14); s < L; s += rr(14, 26)) {
        if (rand() > (r.c <= 3 ? 0.55 : 0.3)) continue;
        const sg = rand() < 0.5 ? 1 : -1, off = r.w / 2 + PAV(r.c) + 1.3;
        tryAdd(ax + dx * s / L - dz / L * off * sg, az + dz * s / L + dx / L * off * sg, rr(0.8, 1.15));
      }
    }
  }
  const tr = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length), lf = new THREE.InstancedMesh(leafGeo, Object.assign(lam({ color: '#ffffff', vertexColors: true }), { userData: { wind: [0.03, -1.6] } }), spots.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cols = ['#b6d892', '#d8f0b0', '#a4cc86', '#c4e29a'].map(C);
  spots.forEach(([x, z, s], i) => {
    e.set(0, rand() * 6, 0); q.setFromEuler(e);
    tr.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 1.5 * s, z), q, new THREE.Vector3(s, s, s)));
    lf.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 3.9 * s, z), q, new THREE.Vector3(1.1 * s, s, 1.1 * s)));
    lf.setColorAt(i, pick(cols));
  });
  scene.add(tr, lf);
}
// street centre lines stay walkable where only flat blockers (water edge, park scatter) overlap them; buildings keep their walls
for (let k = 0; k < OCC.length; k++) if ((ROADM[k] & 2) && OCC[k] && HGT[k] === 0) OCC[k] = 0;

// ---- distant mountains (follow the camera like the sky): Klotok + Wilis to the west, Kelud to the east ----
{
  const dekat = new THREE.Group(); skyGroup.add(dekat); skyGroup.userData.dekat = dekat; // bukit tiruan yang dekat; di lereng barat tanah aslinya yang tampak
  pasangGunung(skyGroup, dekat, WEST);
}

// ---- collision: prop AABBs + the building/water grid ----
function collide(p, r) {
  let hit = RAMBU?.block(p, r) || false; HIDUP?.block(p, r); BUKIT?.collide(p, r);
  for (const b of solids) {
    if (p.x + r < b.x0 || p.x - r > b.x1 || p.z + r < b.z0 || p.z - r > b.z1) continue;
    const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    hit = true;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x += dx / d * (r - d); p.z += dz / d * (r - d); }
    else { // inside: push along smallest axis
      const l = p.x - b.x0, rt = b.x1 - p.x, f = p.z - b.z0, bk = b.z1 - p.z, m = Math.min(l, rt, f, bk);
      if (m === l) p.x = b.x0 - r; else if (m === rt) p.x = b.x1 + r; else if (m === f) p.z = b.z0 - r; else p.z = b.z1 + r;
    }
  }
  if (p === P.pos && !P.onBike && pijakDermaga(p)) return hit;
  // grid cells (OSM frame)
  let [u, v] = toImg(p.x, p.z); const u0 = u, v0 = v;
  const solid = (i, j) => { const o = occUV(i, j); if (o !== -1 || !KOTA?.ready) return o !== 0; const [a, b, c, d] = KOTA.box; return i < a || i >= b || j < c || j >= d; }; // a city tile that is still loading is no wall; the edge of the map is
  if (solid(Math.floor(u), Math.floor(v))) { // stuck inside: hop to the nearest free cell
    let best = null;
    for (let rad = 1; rad < 12 && !best; rad++) for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
      const ci = Math.floor(u) + i, cj = Math.floor(v) + j; if (solid(ci, cj)) continue;
      const d = Math.hypot(ci + 0.5 - u, cj + 0.5 - v); if (!best || d < best[0]) best = [d, ci + 0.5, cj + 0.5];
    }
    if (best) { u = best[1]; v = best[2]; }
  }
  for (let j = Math.floor(v - r); j <= Math.floor(v + r); j++) for (let i = Math.floor(u - r); i <= Math.floor(u + r); i++) {
    if (!solid(i, j)) continue;
    const cx = clamp(u, i, i + 1), cz = clamp(v, j, j + 1), dx = u - cx, dz = v - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r || d2 < 1e-10) continue;
    const d = Math.sqrt(d2); u += dx / d * (r - d); v += dz / d * (r - d);
  }
  if (u !== u0 || v !== v0) { const [x, z] = toGame(u + CX0, v + CZ0); p.x = x; p.z = z; hit = true; }
  return hit;
}

// ---- names: roads, districts, landmarks ----
const ROAD_HASH = new Map();
function hashRoad(r) {
  if (!r.n || r.c > 6) return; const p = r.p;
  for (let i = 0; i < p.length - 2; i += 2) for (const k of new Set(Array.from({ length: 2 + Math.floor(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 20) }, (_, q, m = 1 + Math.floor(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 20)) => `${Math.floor((p[i] + (p[i + 2] - p[i]) * q / m) / 25)},${Math.floor((p[i + 1] + (p[i + 3] - p[i + 1]) * q / m) / 25)}`))) { if (!ROAD_HASH.has(k)) ROAD_HASH.set(k, []); ROAD_HASH.get(k).push([p[i], p[i + 1], p[i + 2], p[i + 3], r.n, r.w]); }
}
MAP.roads.forEach(hashRoad);
const prettyRoad = (n) => n.replace(/^Jalan /i, 'Jl. ').replace(/Dokter /i, 'Dr. ');
function roadAt(x, z, maxD = 22) {
  let best = null, bd = maxD;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of ROAD_HASH.get(`${Math.floor(x / 25) + i},${Math.floor(z / 25) + j}`) || []) {
    const dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz || 1; const t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / L2, 0, 1);
    const d = Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) - s[5] / 2; if (d < bd) { bd = d; best = s[4]; }
  }
  return best != null ? prettyRoad(MAP.names[best]) : null;
}
function roadNameAt(x, z) { return roadAt(x, z, 60) || 'gang kampung'; }
function districtAt(x, z) {
  const [ox, oz] = toOsm(x, z); const R = MAP.river; if (!R.length) return 'KOTA';
  let lo = 0, hi = R.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m][0] < oz) lo = m; else hi = m; }
  return ox < R[lo][1] ? 'MOJOROTO' : 'KOTA KEDIRI';
}

/* ---------------- characters (bentuk.js) ---------------- */
const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
// realistic people; if their files cannot load, the simple figures of bentuk.js take their place
const makeChar = (await orangSiap) ? buatOrang : makePerson;
// the player's own person: plain shirt (Dolan Mart items change its print), jeans, sneakers, a red sling bag
const WARGA = { wear: true, badan: 'pm', bag: '#d9583e', pants: '#4b6a94', shoes: '#f4efe4', sole: '#e2583e', build: { h: 0.98, w: 1.04 } };
// player look: merchandise from Dolan Mart (busana.js)
const BUSANA = createBusana({ THREE, canvasTex });
// and the free look (rupa.js): the body is built again only when a choice changed what it is made of
const applyLook = (c, pakai, rupa = AKUN.rupa()) => {
  let e = bersih(pakai); if (c.pinjam) e.topi = c.pinjam; if (c.kerja) { delete e.kaos; delete e.kostum; } e = sandang(e); // the uniform of a job covers styled clothes and costumes
  const k = kunci(rupa, e), o = opsi(rupa, e); c.polos = o.shirt;
  if (c.model && c.rupaKunci !== k) { rombak(c, o); c.rupaKunci = k; }
  BUSANA.pakaikan(c, e, c.kerja);
};
const player = makeChar(WARGA);
const seragam = (k) => { if (String(player.kerja || '') === String(k || '')) return; player.kerja = k; applyLook(player, AKUN.pakai()); }; // seragam kerja selama bertugas (misi.js, kopi.js)
scene.add(player.group);
const playerMarker = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 16), new THREE.MeshBasicMaterial({ color: '#f2b53c' }));
playerMarker.rotation.x = Math.PI; player.group.add(playerMarker);
applyLook(player, AKUN.pakai());

const P = { pos: new THREE.Vector3(20, 0, 4.4), vy: 0, heading: 0, speed: 0, onBike: false, grounded: true, knock: 0,
  kx: 0, kz: 0 };
player.group.rotation.order = 'YXZ';

/* ---------------- road graph: agents walk / ride along the real streets ---------------- */
const GV = MAP.graph.v, GEI = MAP.graph.e;
const vx = (i) => GV[i * 2], vz = (i) => GV[i * 2 + 1];
const ADJ = [], EDGES = [], EDGE_CELL = 100, EDGE_HASH = new Map();
function addEdges(list, from = 0) {
  while (ADJ.length < GV.length / 2) ADJ.push([]);
  for (let i = from; i < list.length; i += 3) {
    const a = list[i], b = list[i + 1], c = list[i + 2], L = Math.hypot(vx(b) - vx(a), vz(b) - vz(a)); if (L < 0.05) continue;
    const e = { a, b, c, L, w: CLS_W[c], mx: (vx(a) + vx(b)) / 2, mz: (vz(a) + vz(b)) / 2 }; e.one = onewayHit(e.mx, e.mz, vx(b) - vx(a), vz(b) - vz(a)); EDGES.push(e); ADJ[a].push(e); ADJ[b].push(e);
    const k = `${Math.floor(e.mx / EDGE_CELL)},${Math.floor(e.mz / EDGE_CELL)}`; if (!EDGE_HASH.has(k)) EDGE_HASH.set(k, []); EDGE_HASH.get(k).push(e);
  }
}
addEdges(GEI);
function edgesNear(maxC, rMin, rMax, cx = P.pos.x, cz = P.pos.z) {
  const out = [], C1 = EDGE_CELL;
  for (let i = Math.floor((cx - rMax) / C1); i <= Math.floor((cx + rMax) / C1); i++) for (let j = Math.floor((cz - rMax) / C1); j <= Math.floor((cz + rMax) / C1); j++)
    for (const e of EDGE_HASH.get(`${i},${j}`) || []) { if (e.c > maxC) continue; const d = Math.hypot(e.mx - cx, e.mz - cz); if (d >= rMin && d <= rMax) out.push(e); }
  return out;
}
const owStart = (e) => (e.one > 0 ? e.a : e.b); // the node a vehicle must enter a one-way edge from
const owOK = (ag, e, node) => !(ag.ow && e.one) || node === owStart(e); // may this vehicle travel edge e starting at node?
function placeOnEdge(ag, e, from) { ag.e = e; ag.from = (ag.ow && e.one) ? owStart(e) : (from ?? (Math.random() < 0.5 ? e.a : e.b)); ag.s = Math.random() * e.L; }
function advance(ag, d, maxC, pickFn) { // move along the graph; no U-turn unless it's a dead end; vehicles obey one-way edges
  ag.s += d; let guard = 0;
  while (ag.s >= ag.e.L && guard++ < 8) {
    ag.s -= ag.e.L; const node = ag.e.a === ag.from ? ag.e.b : ag.e.a;
    let opts = ADJ[node].filter((e) => e !== ag.e && e.c <= maxC && owOK(ag, e, node));
    if (!opts.length) opts = ADJ[node].filter((e) => e !== ag.e && e.c <= maxC); // trapped by one-way: allow a turn back rather than freeze
    if (!opts.length) opts = [ag.e];
    ag.e = pickFn ? pickFn(opts, node) : opts[Math.floor(Math.random() * opts.length)]; ag.from = node;
  }
}
function agentPos(ag, off = 0) { // off > 0 = left of travel direction (Indonesia keeps left)
  const e = ag.e, to = e.a === ag.from ? e.b : e.a, ax = vx(ag.from), az = vz(ag.from), dx = (vx(to) - ax) / e.L, dz = (vz(to) - az) / e.L, t = Math.min(ag.s, e.L);
  return [ax + dx * t + dz * off, az + dz * t - dx * off, Math.atan2(dx, dz)];
}
function respawnAgent(ag, maxC, rMin, rMax) { const pool = edgesNear(maxC, rMin, rMax); if (!pool.length) return false; placeOnEdge(ag, pool[Math.floor(Math.random() * pool.length)]); ag.h = null; return true; }

/* ---------------- vehicles (shapes and driving feel: wahana.js) ---------------- */
const bikes = [];
const UK = {}, UKUR = (k) => (UK[k] ||= ukurKendaraan(k)); // true half length and width of each kind of vehicle; bw: half width of the body alone, without the mirrors; mid: how far the middle lies in front of the vehicle's own point
function ukurKendaraan(k) {
  const g = JENIS[k].buat('#ffffff'), v = new THREE.Vector3(); let hx = 0, z0 = 0, z1 = 0, bw = 0, q0 = 0; g.updateMatrixWorld(true);
  g.traverse((m) => { const p = m.geometry?.attributes.position; if (p && !g.userData.ekor?.includes(m)) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const x = Math.abs(v.x); hx = Math.max(hx, x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); if (v.y < 0.8) bw = Math.max(bw, x); } });
  const hl = (z1 - z0) / 2, hw = Math.min(hx, hl / 1.5), mid = (z0 + z1) / 2; for (const m of g.userData.ekor || []) q0 = Math.min(q0, m.position.z - 1); // trailers: only counted when looking for a place to park
  return { hl, hw, bw: JENIS[k].tutup ? Math.min(bw, hw) : hw, mid: Math.abs(mid) < 0.12 ? 0 : mid, ekor: q0 };
}
// buildings, trees and poles against a vehicle: a row of circles as wide as its body, so it can pass as close as it looks. Returns 2 for a head-on hit, 1 for a scrape
function tabrakBadan(b) {
  const { hl, bw, mid } = b.u, s = Math.sin(b.heading), c = Math.cos(b.heading), L = Math.max(0, hl - bw), n = Math.max(2, Math.ceil(hl / bw / 1.6)), q = new THREE.Vector3(); let hasil = 0;
  for (let i = 0; i < n; i++) {
    const m = mid + L * (1 - 2 * i / (n - 1)), x = b.pos.x + s * m, z = b.pos.z + c * m; q.set(x, b.pos.y, z); if (!collide(q, bw)) continue;
    const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); b.pos.x += dx; b.pos.z += dz; if (d > 1e-5) hasil = Math.max(hasil, Math.abs(dx * s + dz * c) / d > 0.6 ? 2 : 1);
  }
  return hasil;
}
const bulatan = (x, z, h, u, v, out) => { const n = Math.max(1, Math.ceil(u.hl / u.hw)), L = Math.max(0, u.hl - u.hw); for (let i = 0; i < n; i++) { const f = u.mid + (n > 1 ? -L + 2 * L * i / (n - 1) : 0); out.push({ x: x + Math.sin(h) * f, z: z + Math.cos(h) * f, r: u.hw, v }); } }; // a vehicle as a row of circles
const ekor = (b, out) => { for (const m of b.group.userData.ekor || []) { m.getWorldPosition(EK); const h = b.heading + m.rotation.y; for (const f of [-0.1, 0.9]) out.push({ x: EK.x + Math.sin(h) * f, z: EK.z + Math.cos(h) * f, r: 0.85, v: b === bike && P.onBike ? Math.abs(b.speed) : 0 }); } }, EK = new THREE.Vector3(); // the trailers of the little road train
function penghalang() { // what the traffic must drive around or stop for: the player, every parked vehicle, the other players
  const o = [], dekat = (x, z) => Math.hypot(x - P.pos.x, z - P.pos.z) < 200;
  if (!P.onBike && diAtasTanah(P.pos) < 3) o.push({ x: P.pos.x, z: P.pos.z, r: 0.4, v: P.speed || 0 });
  for (const b of bikes) if (!b.kosong && !JENIS[b.k].air && diAtasTanah(b.pos) < 3 && dekat(b.pos.x, b.pos.z)) bulatan(b.pos.x, b.pos.z, b.heading, b.u, b === bike && P.onBike ? Math.abs(b.speed) : 0, o), ekor(b, o);
  for (const p of MP.peers.values()) if (diAtasTanah(p) < 3 && dekat(p.x, p.z)) { if (p.onBike) bulatan(p.x, p.z, p.h, UKUR(p.k), p.spd, o); else o.push({ x: p.x, z: p.z, r: 0.4, v: p.spd }); }
  return o;
}
const bebasParkir = (x, z, r) => freeAt(x, z, r) && !bikes.some((b) => { if (b.kosong) return false; const dx = x - b.pos.x, dz = z - b.pos.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) return false; const s = Math.sin(b.heading), c = Math.cos(b.heading), m = dx * s + dz * c, u = b.u; return m < u.mid + u.hl + r && m > Math.min(u.mid - u.hl, u.ekor) - r && Math.abs(dx * c - dz * s) < b.u.hw + r; }); // walkers go around parked vehicles
function addBike(x, z, heading, col, k = 'motor') {
  const bk = { u: UKUR(k), group: JENIS[k].buat(col), pos: new THREE.Vector3(x, groundY(x, z), z), heading, speed: 0, lean: 0, k };
  scene.add(bk.group); bikes.push(bk); return bk;
}
// a mission that needs one kind of vehicle: the nearest one within 45 m, otherwise one is parked beside the road; each kind is parked only once and moved along
const PINJAM = {};
function tepiParkir(k, x, z, maks) { // [x, z, heading] of the nearest free kerb for this kind of vehicle
  const u = UKUR(k), L = u.hl + Math.abs(u.mid);
  const titik = []; // every 12 m along the streets, nearest first: the middle of a long street can be far away while its kerb is right here
  for (const e of edgesNear(8, 0, 400, x, z)) { if (e.L < L * 2.4) continue; const n = Math.max(1, Math.floor((e.L - L * 2) / 12)); for (let i = 0; i < n; i++) { const p = agentPos({ e, from: e.one < 0 ? e.b : e.a, s: L + (e.L - L * 2) * (i + 0.5) / n }, e.w / 2 - u.hw - 0.25), D = Math.hypot(p[0] - x, p[1] - z); if (D < maks) titik.push([D, ...p]); } }
  for (const [, px, pz, h] of titik.sort((a, b) => a[0] - b[0])) if ([-1, -0.5, 0, 0.5, 1].every((q) => bebasParkir(px + Math.sin(h) * L * q, pz + Math.cos(h) * L * q, u.hw + 0.1))) return [px, pz, h];
  return null;
}
const parkirDi = (b, [x, z, h]) => { b.pos.set(x, groundY(x, z), z); b.heading = h; b.speed = 0; b.group.position.copy(b.pos); b.group.rotation.set(0, h, 0); b.kosong = false; b.group.visible = true; return b; };
// rare bikes from the garage (misi.js): the owner calls one and Kang Parkir brings it to the nearest kerb; one at a time
const LANGKA = {}; let panggilLagi = 0;
// motor atau sepeda rakitan (rakit.js): bentuknya dibuat ulang kalau bagian yang terpasang berubah
const rakitku = (k) => (BAGIAN[k] ? AKUN.me?.rakit?.[k] || {} : undefined);
function rakitUlang(k) {
  const b = LANGKA[k], key = JSON.stringify(rakitku(k)); if (!b || !key || b.rakit === key) return; b.rakit = key;
  const g = JENIS[k].buat('', rakitku(k)); g.position.copy(b.group.position); g.quaternion.copy(b.group.quaternion); g.visible = b.group.visible; scene.remove(b.group); b.group.traverse((o) => o.geometry?.dispose()); b.group = g; scene.add(g);
}
const motorku = () => { const g = AKUN.garasi().filter((k) => JENIS[k]?.langka); return g.includes(save.motorku) ? save.motorku : g[0]; };
function panggil(k = motorku()) {
  if (IKUT.pr) turunBonceng();
  if (!k || !AKUN.garasi().includes(k) || P.onBike) return P.onBike ? toast('Turun dulu dari kendaraanmu.', 2200) : undefined;
  if (POLISI.dikejar()) return toast('Lagi dikejar begini, Kang Parkir tidak mau ikut-ikut.', 2600);
  const sisa = Math.ceil((panggilLagi - performance.now()) / 1000); if (sisa > 0) return toast(`Kang Parkir masih jalan balik. ${sisa} detik lagi.`, 2200);
  for (const b of Object.values(LANGKA)) { b.kosong = true; b.group.visible = false; }
  const q = tepiParkir(k, P.pos.x, P.pos.z, 60); if (!q) return toast('Tidak ada tepi jalan yang kosong di sekitar sini. Coba lebih dekat ke jalan.', 2800);
  LANGKA[k] ||= addBike(q[0], q[1], q[2], JENIS[k].warna, k); rakitUlang(k); parkirDi(LANGKA[k], q); panggilLagi = performance.now() + 20000; save.motorku = k; persist(); sfx('whoosh', 0.4);
  toast(`Kang Parkir: "Aman, Bos. Dua ribu." ${JENIS[k].nama} sudah di tepi jalan, ${Math.round(Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z))} m darimu.`, 4000);
}
function siapkan(k, x, z) {
  const dekat = bikes.filter((b) => b.k === k && !b.kosong && Math.hypot(b.pos.x - x, b.pos.z - z) < 45).sort((a, b) => Math.hypot(a.pos.x - x, a.pos.z - z) - Math.hypot(b.pos.x - x, b.pos.z - z))[0]; if (dekat) return dekat;
  const q = tepiParkir(k, x, z, 260); if (!q) return null;
  let b = PINJAM[k]; if (!b || b === bike) b = PINJAM[k] = addBike(...q, { angkot: '#f0b71f', pemadam: '#c4161c', bus: '#2b6fb3', roda3: '#a92a22', kelinci: '#2f9a4a' }[k] || '#2f7d6b', k);
  return parkirDi(b, q);
}
// seat someone: [height, forward] from the vehicle's own point
const dudukkan = (o, x, y, z, h, [dy, f]) => { o.position.set(x + Math.sin(h) * f, y + dy, z + Math.cos(h) * f); o.rotation.set(0, h, 0); };
// two-wheelers do not stand on their own: when they stop, the rider's left foot goes down and the machine rests on it
const tumpu = (g, k, v, dt) => { const u = g.userData, tuju = JENIS[k].naik?.supir.pos.tumpu && Math.abs(v) < 0.6 ? 1 : 0, t = u.tumpu ?? tuju; return u.tumpu = t + clamp(tuju - t, -dt * 5, dt * 3); };
let bike = addBike(33, 6.5, Math.PI / 2, '#e9e6e0'); // the white one next to Texture Coffee
MAP.bikes.forEach(([x, z, h], i) => addBike(x, z, h, ['#e2583e', '#3f8f83', '#5b8fd0', '#f2b53c', '#fff3dc', '#7fb352'][i % 6], ['motor', 'vespa', 'bebek', 'sport'][i % 4]));
// parked cars: Texture Coffee, Stasiun Kediri forecourt, Jl. Dhoho roadside, Setiabudi corner (x, z, heading, colour, kind)
for (const s of [[38, 9.5, Math.PI / 2, '#a3141b', 'mobil'], [312, -355.5, -3.1, '#e9e6e0', 'jip'], [105, -476.5, -0.12, '#8fbcd8', 'mobil'], [-132.4, -79.2, -0.02, '#c7d98a', 'balap']]) addBike(...s);

// the map's bike spots are kerb points and many lie on the asphalt: move each to the nearest place where the whole vehicle is off the street
const parkirAman = (b, x0 = b.pos.x, z0 = b.pos.z) => {
  const { hw, mid, ekor: ek } = b.u, dep = mid + b.u.hl, blk = Math.min(mid - b.u.hl, ek), s = Math.sin(b.heading), c = Math.cos(b.heading);
  const sah = (x, z) => { if (bridgeHalfWidth(x, z) || bikes.some((o) => o !== b && !o.kosong && Math.hypot(o.pos.x - x, o.pos.z - z) < o.u.hw + hw + 0.5)) return false; for (const f of [0, 0.25, 0.5, 0.75, 1]) for (const q of [-1, 1]) { const m = blk + (dep - blk) * f, u = x + s * m + c * hw * q, v = z + c * m - s * hw * q; if (!freeAt(u, v, 0.15) || onRoad(u, v, 0, true) || REL.di(u, v, 0.8)) return false; } return true; };
  for (let r = 0; r < 70; r += r < 26 ? 0.5 : 2) for (let i = 0, n = r ? 16 : 1; i < n; i++) { const x = x0 + Math.sin(i * Math.PI / 8) * r, z = z0 + Math.cos(i * Math.PI / 8) * r; if (sah(x, z)) { b.pos.set(x, groundY(x, z), z); return true; } }
  return false;
};
for (const b of bikes) parkirAman(b);

bangunSungai(MAP.water);

/* ---------------- NPC pedestrians ---------------- */
const npcs = [];
const PED = { far: 150, r0: 25, r1: 110 };
const lihatV = new THREE.Vector3();
function terlihat(x, z, jauh = 135) { // is this spot on screen, near enough to notice someone appear or vanish?
  if (Math.hypot(x - camera.position.x, z - camera.position.z) > jauh) return false;
  lihatV.set(x, 1, z).project(camera); return lihatV.z < 1 && Math.abs(lihatV.x) < 1.15 && Math.abs(lihatV.y) < 1.25;
}
for (let i = 0; i < 30; i++) {
  const c = makeChar(randomPerson(rand));
  scene.add(c.group);
  const n = { c, spd: rr(1.1, 1.6), x: null, coba: i * 0.03 }; c.group.visible = false; npcs.push(n);
}

/* ---------------- traffic ---------------- */
const WARNA_MOBIL = { bus: ['#2b6fb3'], wisata: ['#e9eaea'], angkot: ['#f0b71f', '#2d7d4f', '#1f5fa8'], truk: ['#e0a51c', '#2a6db0'], pikap: ['#ececea', '#26282c', '#1d4f86'], jip: ['#4d5a3c', '#c9b98d', '#a92a22'] }; // paint as seen on real streets
const cars = [];
const riders = [], CAR = { hl: 2.3, hw: 1, maxC: 3, far: 175, r0: 40, r1: 150 }, RIDER = { hl: 1.05, hw: 0.45, maxC: 5, far: 175, r0: 40, r1: 150 }; // hl, hw: half length and width
let RAMBU = null; // traffic lights and level crossings: rambu.js, made after the train
const LALIN = createLalin({ ADJ, vx, vz, edgesNear, owOK, owStart, terlihat, player: P.pos, warga: npcs, penyeberang: () => PEJALAN.nyebrang, penghalang, freeAt, rambu: () => RAMBU }); // vehicles: lalin.js
for (let i = 0; i < 18; i++) {
  const k = ['mobil', 'keluarga', 'sedan', 'angkot', 'mobil', 'pikap', 'keluarga', 'truk', 'jip', 'mobil', 'bus', 'sedan', 'angkot', 'keluarga', 'pikap', 'wisata', 'mobil', 'sedan'][i % 18], g = buatLalin(k, WARNA_MOBIL[k]?.[i % WARNA_MOBIL[k].length] || ['#e9eaea', '#a9adb1', '#1f2125', '#7c1a1f', '#e9eaea', '#27425f', '#585c61'][i % 7]);
  scene.add(g);
  const car = { g, k, spd: rr(9, 13), ow: true }; g.visible = false; LALIN.tambah(car, { ...CAR, ...(k === 'bus' || k === 'wisata' ? { maxC: 2 } : {}), ...UKUR(k) }); cars.push(car);
}
// NPC motorbike riders
for (let i = 0; i < 18; i++) {
  const k = ['motor', 'vespa', 'bebek', 'laki', 'onthel', 'becak', 'bebekbaru', 'sport', 'motor', 'roda3', 'duatak', 'bebek', 'motor', 'vespa', 'bebekbaru', 'laki', 'onthel', 'sport'][i % 18], pelan = k === 'onthel' || k === 'becak', g = buatLalin(k, ['#1d1f23', '#b3222a', '#27508c', '#e9e8e4', '#3f8f83', '#6d7176', '#d4a017'][i % 7]); scene.add(g);
  const ojol = i % 4 === 0 && ['motor', 'bebek', 'bebekbaru'].includes(k), c = makeChar({ ...randomPerson(rand), style: 'short', scarf: null, hat: pelan ? 'caping' : 'helmet', bottom: 'long', shoes: '#3a3f4a', hatCol: ojol ? '#3f9b52' : pick(['#fff3dc', '#e2583e', '#5b8fd0', '#3d4658']), ...(ojol ? { shirt: '#3f9b52', sleeve: 'long', atas: 'jaket', motif: '' } : {}) });
  scene.add(c.group);
  const r = { g, c, k, spd: k === 'onthel' ? rr(4, 5) : k === 'becak' ? rr(5, 6) : k === 'roda3' ? rr(7, 9) : rr(8, 12), ow: true }; g.visible = c.group.visible = false; LALIN.tambah(r, { ...RIDER, ...UKUR(k) }); riders.push(r);
}

const PEJALAN = createPejalan({ ADJ, EDGES, vx, vz, freeAt: bebasParkir, onRoad, PAV, edgesNear, bridgeHalfWidth, brwOuter, lalin: () => [...cars, ...riders], player: P.pos, angLerp, terlihat, bebas: LALIN.bebas, rambu: () => RAMBU }); // walkers: pejalan.js

/* ---------------- places in town ---------------- */
const SPOT = { mart: [49.3, 24] }; // Dolan Mart front
const KERB_AVOID = [SPOT.mart]; // kerbFront keeps other pins clear of these
const DHOHO = [[38, 65], [69, -180], [88, -307], [94, -350], [107, -453]]; // Jl. Dhoho, south (CFD gate) -> north
function dhohoLine(t) {
  const L = []; let tot = 0;
  for (let i = 1; i < DHOHO.length; i++) { const d = Math.hypot(DHOHO[i][0] - DHOHO[i - 1][0], DHOHO[i][1] - DHOHO[i - 1][1]); L.push(d); tot += d; }
  let s = clamp(t, 0, 1) * tot;
  for (let i = 0; i < L.length; i++) {
    if (s <= L[i] || i === L.length - 1) { const k = Math.min(1, s / L[i]); return [lerp(DHOHO[i][0], DHOHO[i + 1][0], k), lerp(DHOHO[i][1], DHOHO[i + 1][1], k), i]; }
    s -= L[i];
  }
}
const SETONO = [-7.8163776, 112.0116698];
// named pins on the full map (client list). src: a NAMED building id, or [lat, lon]; null = location still unknown
const MAP_PINS = [
  ['ARIES MOTOR', 'aries'], ['STASIUN KEDIRI', 'stasiun'], ['TOKO KOPI RUKUN WARGA', 'rukunwarga'], ['ST 18', 'st18'],
  ['HOTEL GRAND SURYA', 'surya'], ['SKDP', 'skdp'], ['TROPIS COFFEE', 'tropis'], ['SETIABUDI 6AM', 'setiabudi'],
  ['ASTONISH', 'astonish'], ['WARKOP SOPO', 'sopo'], ['GIE KIE KONG SOE', 'giekie'], ['GEREJA FILADELFIA', 'filadelfia'], ['SETONO GEDONG', SETONO],
];
let PIN_POS = null;
function mapPins() { // resolved once: [name, x, z]
  if (PIN_POS) return PIN_POS;
  PIN_POS = [];
  for (const [name, src] of MAP_PINS) {
    if (!src) continue;
    let x, z;
    if (typeof src === 'string') { const nb = NAMED.find((n) => n.id === src); if (!nb) { if (LM[src]) PIN_POS.push([name, LM[src].x, LM[src].z]); continue; } if (nb.b) { x = nb.b.cx; z = nb.b.cz; } else [x, z] = latLonToGame(nb.ll[0], nb.ll[1]); }
    else [x, z] = latLonToGame(src[0], src[1]);
    PIN_POS.push([name, x, z]);
  }
  return PIN_POS;
}
// "Selamat datang di Kota Kediri" billboard on Jl. Dhoho, near Grand Surya
let billboard = null;
function ensureBillboard() {
  if (billboard) return billboard;
  // big LED board on a concrete column at the kerb, cantilevered over the street and facing traffic coming up from the south
  // stands on the east kerb in front of Grand Surya (a few metres south of its entrance)
  const sf = NAMED.find((n) => n.id === 'surya')?.front;
  let tb = 0.62, bd = 1e9; const ax0 = sf ? sf.mx + sf.nx * 4 : 81, az0 = sf ? sf.mz + sf.nz * 4 : -262;
  for (let t = 0.4; t <= 0.8; t += 0.002) { const [qx, qz] = dhohoLine(t), d = Math.hypot(qx - ax0, qz - az0); if (d < bd) { bd = d; tb = t; } }
  tb = Math.max(0, tb - 0.012); // south of the entrance so the screen faces the hotel's approach
  const [cx, cz] = dhohoLine(tb), [ax, az] = dhohoLine(tb - 0.02), [bx, bz] = dhohoLine(tb + 0.02);
  const ex = sf ? -sf.nx : 1, ez = sf ? -sf.nz : 0; // facade normal points at the street, so the hotel side is against it
  const [x, z] = kerbFront(cx + ex * 7, cz + ez * 7);
  let ux = x - cx, uz = z - cz; const m = Math.hypot(ux, uz) || 1; ux /= m; uz /= m; // away from the road
  let fx = ax - bx, fz = az - bz; const fm = Math.hypot(fx, fz) || 1; fx /= fm; fz /= fm; // screen normal: back down the street (south)
  const rot = Math.atan2(fx, fz), s = (Math.cos(rot) * -ux - Math.sin(rot) * -uz) >= 0 ? 1 : -1; // local +x*s points over the road
  const g = new THREE.Group();
  const conc = lam({ map: canvasTex(32, 128, (c, W, H) => { c.fillStyle = '#b9bcbc'; c.fillRect(0, 0, W, H); noise(c, W, H, 18, 1); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 10; y < H; y += 22) c.fillRect(0, y, W, 1); c.fillStyle = 'rgba(60,50,40,.18)'; c.fillRect(0, H - 14, W, 14); }) });
  const red = lam({ color: '#c41e24' }), steel = lam({ color: '#5a5e62' }), dark = lam({ color: '#141416' });
  const SW = 12, SH = 6.6, SY = 7.2, COL = 1.7, sx = s * (COL / 2 + SW / 2 + 0.25); // screen size, bottom height, column width
  box(COL, 15.2, COL, conc, 0, 7.6, 0, g); box(COL + 0.3, 0.35, COL + 0.3, conc, 0, 15.2, 0, g); // column + cap
  box(SW + 0.9, SH + 0.9, 0.7, red, sx, SY + SH / 2, 0, g); // red frame / cabinet
  box(SW + 0.6, 0.25, 0.9, dark, sx, SY + SH + 0.55, 0, g);  // top service walkway
  for (const k of [0.25, 0.75]) box(0.12, 0.12, 0.9, steel, s * (COL / 2 + 0.25 + SW * k), SY - 0.05, 0, g);
  { // diagonal strut: from the column up and out to the underside of the screen (stays above the traffic)
    const x0 = s * (COL / 2), y0 = SY - 3.2, x1 = s * (COL / 2 + 4.2), y1 = SY - 0.1, len = Math.hypot(x1 - x0, y1 - y0);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.26, len, 0.26), steel); st.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); st.rotation.z = -Math.atan2(x1 - x0, y1 - y0); g.add(st);
  }
  { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 4.4), steel); arm.position.set(-s * 0.2, 13.2, 2.4 + COL / 2); g.add(arm); box(0.5, 0.22, 0.9, lam({ color: '#e8e6dc', emissive: '#6a6450' }), -s * 0.2, 13.05, 4.5 + COL / 2, g); } // street lamp arm
  const scan = (c, x, y, w, h) => { c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y; yy < y + h; yy += 3) c.fillRect(x, yy, w, 1); }; // LED scanlines
  const faceTex = canvasTex(480, 264, (c, W, H) => {
    const body = H - 46;
    const gr = c.createLinearGradient(0, 0, W, body); gr.addColorStop(0, '#3a2414'); gr.addColorStop(0.55, '#7a4a22'); gr.addColorStop(1, '#2a1a10'); c.fillStyle = gr; c.fillRect(0, 0, W, body);
    c.fillStyle = 'rgba(255,214,140,.10)'; for (let i = 0; i < 7; i++) c.fillRect(30 + i * 64, 0, 26, body); // café interior light bands
    c.fillStyle = '#0c0c0c'; c.fillRect(0, body, W, H - body);
  }, false);
  const drawText = (c, W, H) => { // headline
    const body = H - 46;
    c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.35)'; c.font = 'bold 30px "Baloo 2", sans-serif'; c.fillText('SELAMAT DATANG DI', W / 2 + 2, 92);
    c.font = 'bold 58px "Baloo 2", sans-serif'; c.fillText('KOTA KEDIRI', W / 2 + 3, 160);
    c.fillStyle = '#f2e8d2'; c.font = 'bold 30px "Baloo 2", sans-serif'; c.fillText('SELAMAT DATANG DI', W / 2, 90);
    c.fillStyle = '#ffcf3a'; c.font = 'bold 58px "Baloo 2", sans-serif'; c.fillText('KOTA KEDIRI', W / 2, 157);
    c.fillStyle = '#ffcf3a'; c.font = 'bold 19px "Baloo 2", sans-serif'; c.fillText('Keliling kota, mampir tokonya', W / 2, body + 29);
    scan(c, 0, 0, W, H); faceTex.needsUpdate = true;
  };
  { const c = faceTex.image.getContext('2d'), W = faceTex.image.width, H = faceTex.image.height;
    drawText(c, W, H); }
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), faceMat);
  face.position.set(sx, SY + SH / 2, 0.36); g.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), faceMat); back.position.set(sx, SY + SH / 2, -0.36); back.rotation.y = Math.PI; g.add(back); // same screen on both sides
  const px = x + ux * 1.4, pz = z + uz * 1.4;
  g.position.set(px, groundY(px, pz), pz); g.rotation.y = rot; scene.add(g);
  addSolid(px - COL / 2 - 0.1, px + COL / 2 + 0.1, pz - COL / 2 - 0.1, pz + COL / 2 + 0.1);
  billboard = { g, spot: [x, z] };
  return billboard;
}
ensureBillboard();
let IKLAN = null; // papan iklan kecil dan halaman tarif, dibuat setelah lapak
const markerCylMat = new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, }); markerCylMat.opacity = 0.32;
const markerGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.35, 32, 1, true);
function makeMarker(label, col, mat = markerCylMat) {
  const grp = new THREE.Group(); grp.userData.marker = true; // hidden during the cutscene
  const cyl = new THREE.Mesh(markerGeo, mat); cyl.position.y = 0.2; grp.add(cyl);
  const tex = canvasTex(128, 128, (g) => { g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#3b2a20'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 72px "Baloo 2", sans-serif'; g.fillText(label, 64, 71); });
  const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true })); icon.position.y = 2.6; icon.scale.setScalar(0.9); grp.add(icon);
  return { grp, icon };
}
// Dolan Mart: walk into the ring to shop
const martMarker = makeMarker('D', '#ff9a6b');
martMarker.grp.position.set(SPOT.mart[0], groundY(...SPOT.mart), SPOT.mart[1]); scene.add(martMarker.grp);
// pintu Mall Alun-Alun: masuk ke lingkaran untuk masuk mall
const mallMarker = makeMarker('M', '#2c8f86');
mallMarker.grp.position.set(PINTU_MALL[0], groundY(PINTU_MALL[0], PINTU_MALL[1]), PINTU_MALL[1]); scene.add(mallMarker.grp);
// direction arrow above player
const arrow = new THREE.Mesh((() => { const g = new THREE.ConeGeometry(0.28, 0.7, 4); g.rotateX(Math.PI / 2); return g; })(), new THREE.MeshBasicMaterial({ color: '#ff3a2a' }));
arrow.visible = false; scene.add(arrow);

/* ---------------- lat/lon and kerbs ---------------- */
const GEO = { lat0: -7.81925, lon0: 112.01125, kz: 110540 }; // same frame as tools/build_kediri.py
GEO.kx = 111320 * Math.cos(GEO.lat0 * Math.PI / 180);
const latLonToGame = (lat, lon) => toGame((lon - GEO.lon0) * GEO.kx, -(lat - GEO.lat0) * GEO.kz);
function kerbFront(x, z) {
  let best = null;
  for (const r of MAP.roads) {
    if (r.c > 6) continue; const p = r.p;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), fx = ax + dx * t, fz = az + dz * t, d = Math.hypot(x - fx, z - fz);
      if (!best || d < best.d) best = { d, fx, fz, dx, dz, w: r.w, c: r.c };
    }
  }
  if (!best || best.d > 80) return [x, z];
  let ux = x - best.fx, uz = z - best.fz, m = Math.hypot(ux, uz);
  if (m < 0.5) { m = Math.hypot(best.dx, best.dz) || 1; ux = -best.dz; uz = best.dx; } // pin on the road: pick a side
  const off = best.w / 2 + (best.c <= 3 ? 1.35 : 0.9); let px = best.fx + ux / m * off, pz = best.fz + uz / m * off;
  // keep clear of the Dolan Mart marker
  const along = Math.hypot(best.dx, best.dz) || 1;
  for (let k = 0; k < 6 && KERB_AVOID.some(([ax, az]) => Math.hypot(ax - px, az - pz) < 3); k++) { px += best.dx / along * 1.5; pz += best.dz / along * 1.5; }
  // kerb inside a wall or obstacle: step back toward the road until the player can stand there
  // inside a wall, or on the asphalt of another street (junctions): the nearest pavement instead
  return tepiAman(px, pz, 0.6) || tepiAman(px, pz, 0.45, 40) || [px, pz];
}

/* ---------------- partner coffee shops (Supabase game_places, see supabase/places.sql) ---------------- */
// Admin adds rows (name, instagram, address, lat/lon). Each one inside the map gets a teal marker on the
// kerb in front of the shop; walking into it opens a card with the address + Instagram + Google Maps.
const placeTex = canvasTex(32, 32, (g) => {
  g.fillStyle = '#13877f'; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff'; g.fillRect(9, 12, 11, 10); g.fillRect(8, 22, 13, 2); // cup + saucer
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(21, 16, 3, -1.4, 1.4); g.stroke();
  g.fillStyle = '#5a3a1e'; g.fillRect(10, 13, 9, 3);
});
const placeCylMat = new THREE.MeshBasicMaterial({ color: '#2ad1c2', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
const placeCylGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.35, 32, 1, true);
const PLACES = [];
let placeOpen = null, placeSuppress = null;
async function loadPlaces() {
  if (!NET?.places) return;
  let rows; try { rows = await NET.places(); } catch (e) { console.warn('places', e); return; }
  for (let i = 0; i < 100 && !KOTA?.ready; i++) await new Promise((ok) => setTimeout(ok, 200)); // partners may sit anywhere in the city, not only in the centre
  for (const r of rows || []) {
    const [gx, gz] = latLonToGame(r.lat, r.lon); const [ox, oz] = toOsm(gx, gz);
    if (KOTA?.ready ? !KOTA.inCity(gx, gz) : ox < CX0 || ox > CX1 || oz < CZ0 || oz > CZ1) continue; // outside the playable map
    const [x, z] = kerbFront(gx, gz);
    const grp = new THREE.Group(); grp.userData.marker = true;
    const cyl = new THREE.Mesh(placeCylGeo, placeCylMat); cyl.position.y = 0.2; grp.add(cyl);
    const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: placeTex })); icon.position.y = 2.6; icon.scale.setScalar(0.9); grp.add(icon);
    grp.position.set(x, groundY(x, z), z); scene.add(grp);
    PLACES.push({ ...r, x, z, marker: grp, icon });
  }
}
function openPlace(pl) {
  placeOpen = pl;
  $('plName').textContent = pl.name;
  $('plAddr').textContent = pl.address || roadNameAt(pl.x, pl.z);
  $('plIg').classList.toggle('hidden', !pl.instagram);
  if (pl.instagram) { $('plIg').href = `https://www.instagram.com/${encodeURIComponent(pl.instagram)}/`; $('plIgName').textContent = '@' + pl.instagram; }
  $('plMaps').href = `https://www.google.com/maps/search/?api=1&query=${pl.lat},${pl.lon}`;
  $('placeCard').classList.remove('hidden');
  if (P.onBike) bike.speed = 0;
  NET?.placeHit(pl.id, 'view');
}
function closePlace() { $('placeCard').classList.add('hidden'); placeSuppress = placeOpen; placeOpen = null; }
$('plClose').onclick = closePlace;
$('plIg').addEventListener('click', () => { if (placeOpen) NET?.placeHit(placeOpen.id, 'ig'); });
$('plMaps').addEventListener('click', () => { if (placeOpen) NET?.placeHit(placeOpen.id, 'maps'); });
function updatePlaces() {
  let inside = null;
  for (const pl of PLACES) {
    pl.icon.position.y = 2.6 + Math.sin(clock.elapsedTime * 3 + 1) * 0.15;
    if (Math.hypot(pl.x - P.pos.x, pl.z - P.pos.z) < 1.4) inside = pl;
  }
  if (inside && inside !== placeSuppress && !placeOpen && !TOKO.diPintu()) openPlace(inside); // kedai yang bisa dimasuki: kartunya muncul setelah keluar
  if (!inside) placeSuppress = null;
}
loadPlaces();

/* ---------------- input ---------------- */
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (RUMAH.key(e)) return;
  if (TOKO.key(e)) return;
  if (MALL.inside && !paused(true)) { if (MALL.key(e)) return; }
  if (e.code === 'KeyE' && !e.repeat) aksi();
  if (e.code === 'KeyF' && !e.repeat) toggleBike();
  if (e.code === 'Escape') { closeMap(); if (placeOpen) closePlace(); MISI.tutup(); if (RUPA.open) RUPA.tutup(); else if (MART.open && !AKUN.terbuka()) MART.tutup(); }
  if (e.code === 'KeyM' && started) { if (mapOpen()) closeMap(); else if (!paused()) openMap(); }
  if (e.code === 'Space') { if (!e.repeat) jump(); if (started && !paused()) e.preventDefault(); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
// a key released while the page has no focus (alt-tab, right-click menu) never sends keyup: drop all held input
function releaseInput() { for (const k in keys) keys[k] = false; stick.x = stick.y = 0; stick.id = null; tahan.naik = tahan.turun = false; const kn = $('knob'); if (kn) kn.style.transform = ''; }
addEventListener('blur', releaseInput);
addEventListener('contextmenu', releaseInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseInput(); });
const stick = { x: 0, y: 0, id: null };
let runToggle = false; const tahan = { naik: false, turun: false }; // held touch buttons fly the helicopter
{
  const el = $('stick'), knob = $('knob');
  const move = (e) => {
    const r = el.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy), M = 46; if (m > M) { dx *= M / m; dy *= M / m; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; stick.x = dx / M; stick.y = -dy / M;
  };
  el.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; el.setPointerCapture(e.pointerId); move(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) move(e); });
  const up = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  $('btnRun').addEventListener('pointerdown', () => { if (terbangKah()) { tahan.turun = true; return; } runToggle = !runToggle; $('btnRun').classList.toggle('on', runToggle); });
  $('btnEnter').addEventListener('pointerdown', () => toggleBike());
  $('btnJump').addEventListener('pointerdown', () => { if (terbangKah()) tahan.naik = true; else jump(); });
  for (const [b, k] of [['btnRun', 'turun'], ['btnJump', 'naik']]) for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(b).addEventListener(ev, () => { tahan[k] = false; });
}
// camera orbit drag
const cam = { yaw: 0, pitch: 0.66, dist: 21, lastDrag: -10 }; // looks down on the street like a small diorama
{
  let id = null, lx = 0, ly = 0, pinch = 0; const pts = new Map(), zoom = (k) => { cam.dist = clamp(cam.dist * k, 9, 34); };
  const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  canvas.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) pinch = gap(); id = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(id); });
  canvas.addEventListener('pointermove', (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const d = gap(); if (pinch > 10 && d > 10) zoom(pinch / d); pinch = d; cam.lastDrag = clock.elapsedTime; return; }
    if (e.pointerId !== id) return;
    const k = isTouch ? 0.008 : 0.005;
    cam.yaw -= (e.clientX - lx) * k; cam.pitch = clamp(cam.pitch + (e.clientY - ly) * k * 0.7, -0.45, 1.15);
    lx = e.clientX; ly = e.clientY; cam.lastDrag = clock.elapsedTime;
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -60, 60) * 0.0025)); }, { passive: false });
  const up = (e) => { pts.delete(e.pointerId); if (e.pointerId === id) id = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
}
function jump() { if (!DLG.on && !P.onBike && !RENANG.di && P.grounded) { P.vy = 5.4; P.grounded = false; } }
function aksi() { if (paused() || DLG.on) return; if (IKUT.pr) return turunBonceng(); if (MISI.aksi()) return; if (labelBonceng()) { const s = mintaBonceng(IKUT.dekat.nama); if (s) toast(s, 2600); return; } if (!P.onBike && RUMAH.aksi()) return; if (!P.onBike && (IKLAN.aksi() || BAZAR.aksi())) return; if (!P.onBike && !nearestBike(3) && masukTempat()) return; toggleBike(); }
const terbangKah = () => P.onBike && JENIS[bike.k].terbang;
const diAir = () => P.onBike && JENIS[bike.k].air;
// is (x, z) on open water? The polygons, not the collision grid: roads punch holes in the grid under every bridge
const AIR = { n: -1, list: [] };
function airAt(x, z) {
  const n = MAP.water.length + KOTA.water.length;
  if (AIR.n !== n) { AIR.n = n; AIR.list = [...MAP.water, ...KOTA.water].map((w) => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i < w.o.length; i += 2) { a = Math.min(a, w.o[i]); b = Math.max(b, w.o[i]); c = Math.min(c, w.o[i + 1]); e = Math.max(e, w.o[i + 1]); } return { w, a, b, c, e }; }); }
  const dlm = (p) => { let k = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) k = !k; return k; };
  return AIR.list.some((q) => x > q.a && x < q.b && z > q.c && z < q.e && dlm(q.w.o) && !q.w.h.some(dlm));
}
// dry spot next to a jet ski to step off on, or null in the middle of the river
function tepiDekat(x, z, R = 13) {
  const ponton = pontonDekat(x, z); if (ponton) return ponton;
  for (let r = 1; r <= R; r += 0.5) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (!airAt(u, v) && freeAt(u, v, 0.45) && !bridgeHalfWidth(u, v)) return [u, v]; }
  return null;
}
const pakaiHelm = () => P.onBike && JENIS[bike.k].ikon === 'M' && (HELM.has(AKUN.pakai().topi) || POLISI.pinjam > 0); // berani karena pakai helm: motor terbuka 5% lebih cepat
let pesanHelm = false;
function toggleBike() {
  if (paused() || DLG.on) return;
  if (IKUT.pr) return turunBonceng();
  if (RENANG.di) { toast('Naik ke tepi kolam dulu.', 1800); return; }
  if (P.onBike) {
    if (bike.pos.y > groundY(bike.pos.x, bike.pos.z) + 0.6) { toast('Mendarat dulu di tanah yang lapang.', 2200); return; }
    const darat = diAir() && tepiDekat(bike.pos.x, bike.pos.z);
    if (diAir() && !darat) { toast('Masih di tengah sungai. Merapat dulu ke tepi.', 2200); return; }
    const off = JENIS[bike.k].r + 0.6;
    P.onBike = false; if (darat) P.pos.set(darat[0], groundY(...darat), darat[1]); else P.pos.set(bike.pos.x + Math.cos(bike.heading) * off, bike.pos.y, bike.pos.z - Math.sin(bike.heading) * off);
    collide(P.pos, 0.4); bike.speed = 0; bike.lean = 0; P.heading = bike.heading;
    $('enterTxt').textContent = 'Naik'; $('heliInfo').classList.add('hidden');
    return;
  }
  const nb = nearestBike(3);
  if (!nb && motorku()) return panggil();
  if (!nb) return toast('Tidak ada kendaraan di dekatmu. Cari ikon M (motor) atau E (mobil) di radar.');
  bike = nb; P.onBike = true; $('enterTxt').textContent = 'Turun'; cam.yaw = bike.heading;
  if (bike.k === 'kuda') WAHANA.ketemu();
  if (pakaiHelm() && !pesanHelm) { pesanHelm = true; toast('Pakai helm, jadi berani.', 1800); }
  if (diAir()) toast(isTouch ? 'Merapat ke tepi untuk turun.' : 'W gas, A/D belok. Merapat ke tepi untuk turun.', 3500);
  if (JENIS[bike.k].terbang) toast(isTouch ? 'Tahan Lompat untuk naik, tahan Lari untuk turun.' : 'Tahan Spasi untuk naik, tahan Shift untuk turun.', 4500);
}
function nearestBike(maxD) {
  let nb = null, nd = Infinity;
  for (const b of bikes) { if (b.kosong) continue; const d = Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) - (JENIS[b.k].r > 1 ? 1 : 0); if (d < nd && d < maxD + (JENIS[b.k].air ? 10 : 0)) { nd = d; nb = b; } } // jet ski: sejauh jarak turunnya (tepiDekat), jadi yang bisa ditinggal bisa dinaiki lagi
  return nb;
}
// jet ski: slides on the river, the bank and the bridge piers push it back; the decks are high enough to pass under
function berlayar(dt, ix, iy) {
  const V = JENIS[bike.k], b = bike, t = clock.elapsedTime;
  if (iy > 0) b.speed += iy * V.acc * dt; else if (iy < 0) b.speed += iy * (b.speed > 0 ? V.brake : 6) * dt;
  b.speed = clamp(b.speed - b.speed * V.drag * dt - Math.sign(b.speed) * Math.min(Math.abs(b.speed), iy ? 0 : 1.5 * dt), V.rev, V.max);
  b.heading -= ix * V.turn * clamp(Math.abs(b.speed) / 7, iy ? 0.35 : 0, 1) * (b.speed < -0.5 ? -1 : 1) * dt;
  const k = Math.min(1, 2.6 * dt); b.vx = lerp(b.vx || 0, Math.sin(b.heading) * b.speed, k); b.vz = lerp(b.vz || 0, Math.cos(b.heading) * b.speed, k); // the hull drifts through a turn
  const x0 = b.pos.x, z0 = b.pos.z; let x = x0 + b.vx * dt, z = z0 + b.vz * dt, nx = 0, nz = 0;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = Math.sin(a), c = Math.cos(a); if (!airAt(x + s * (V.r + 2.6), z + c * (V.r + 2.6)) || SUNGAI.pilarDi(x + s * V.r, z + c * V.r, 0.1) || diPonton(x + s * V.r, z + c * V.r)) { /* 2.6 m: the stone bank slopes into the river */ nx -= s; nz -= c; } }
  const L = Math.hypot(nx, nz);
  if (L > 0.01) { // touching the bank: slide along it, lose the speed that went into it
    nx /= L; nz /= L; const masuk = -(b.vx * nx + b.vz * nz);
    if (masuk > 0) { b.vx += nx * masuk; b.vz += nz * masuk; b.speed *= Math.exp(-(masuk / 5) * 6 * dt); if (masuk > 7) { b.speed *= 0.35; toast('Awas tepian!', 1000); } }
    x = x0 + b.vx * dt + nx * 2.5 * dt; z = z0 + b.vz * dt + nz * 2.5 * dt;
  }
  if (airAt(x, z) && !SUNGAI.pilarDi(x, z, 0.5) && !diPonton(x, z, 0.5)) { b.pos.x = x; b.pos.z = z; } else { b.speed *= 0.5; b.vx = b.vz = 0; }
  P.kx = P.kz = 0;
  const laju = Math.abs(b.speed) / V.max;
  b.pos.y = lerp(b.pos.y, MUKA + 0.03 + Math.sin(t * 2.1) * 0.04 + laju * 0.1, Math.min(1, 9 * dt));
  b.lean = lerp(b.lean, -ix * laju * 0.42, Math.min(1, 5 * dt)); b.angguk = lerp(b.angguk || 0, -laju * 0.13 + Math.sin(t * (3 + laju * 9)) * (0.015 + laju * 0.03), Math.min(1, 6 * dt));
  P.pos.set(b.pos.x, b.pos.y, b.pos.z); P.heading = b.heading;
  if (laju > 0.35 && (b.semprot = (b.semprot || 0) - dt) < 0) { b.semprot = 0.07; const s = Math.random() < 0.5 ? -0.5 : 0.5; PARTIKEL.cipratan(x - Math.sin(b.heading) * 1.5 + Math.cos(b.heading) * s, MUKA + 0.05, z - Math.cos(b.heading) * 1.5 - Math.sin(b.heading) * s, laju * 0.7); }
  if (t - cam.lastDrag > 1.2 && (Math.abs(b.speed) > 1 || ix)) cam.yaw = angLerp(cam.yaw, b.heading, 2.4 * dt);
}
// helicopter: lift with Space, sink with Shift; roofs carry it, walls stop it
function terbang(dt, ix, iy) {
  const V = JENIS[bike.k], b = bike, tanah = (x, z) => Math.max(groundY(x, z), bukit(x, z) + heightAt(x, z)), up = (keys.Space || tahan.naik ? 1 : 0) - (keys.ShiftLeft || keys.ShiftRight || tahan.turun ? 1 : 0);
  const atap = (x, z) => { let t = tanah(x, z); for (let i = 0; i < 8; i++) t = Math.max(t, tanah(x + Math.sin(i * Math.PI / 4) * V.r, z + Math.cos(i * Math.PI / 4) * V.r)); return t; };
  let lantai = atap(b.pos.x, b.pos.z); if (lantai > b.pos.y + 0.6) lantai = groundY(b.pos.x, b.pos.z);
  b.vy = lerp(b.vy || 0, up * 8, Math.min(1, 3 * dt)); b.pos.y += b.vy * dt;
  if (b.pos.y <= lantai) { b.pos.y = lantai; b.vy = Math.max(0, b.vy); } const langit = V.langit + bukit(b.pos.x, b.pos.z); if (b.pos.y > langit) { b.pos.y = langit; b.vy = Math.min(0, b.vy); }
  const udara = b.pos.y > lantai + 0.35;
  if (udara) { if (iy) b.speed += iy * (iy > 0 || b.speed <= 0 ? V.acc : V.brake) * dt; b.speed -= b.speed * (iy ? 0.35 : 0.9) * dt; b.heading -= ix * V.turn * dt; } else b.speed *= Math.exp(-6 * dt);
  b.speed = clamp(b.speed, V.rev, V.max);
  const nx = b.pos.x + Math.sin(b.heading) * b.speed * dt, nz = b.pos.z + Math.cos(b.heading) * b.speed * dt;
  if (atap(nx, nz) > b.pos.y + 0.6 && Math.abs(b.speed) > 0.05) { if (Math.abs(b.speed) > 6) toast('Awas gedung! Naik lagi.', 1200); b.speed *= -0.25; } else { b.pos.x = nx; b.pos.z = nz; }
  if (P.kx || P.kz) P.kx = P.kz = 0;
  b.lean = lerp(b.lean, udara ? -ix * 0.22 : 0, Math.min(1, 4 * dt)); b.angguk = lerp(b.angguk || 0, udara ? b.speed / V.max * 0.2 : 0, Math.min(1, 3 * dt));
  P.pos.copy(b.pos); P.heading = b.heading;
  if (clock.elapsedTime - cam.lastDrag > 1.2 && (Math.abs(b.speed) > 1 || ix)) cam.yaw = angLerp(cam.yaw, b.heading, 2.4 * dt);
  const t = `Tinggi ${Math.round(b.pos.y)} m · ${Math.round(Math.abs(b.speed) * 3.6)} km/jam`; $('heliInfo').classList.remove('hidden'); if (t !== b.info) $('heliInfo').innerHTML = `<b>${b.info = t}</b><br>${isTouch ? 'Tahan Lompat naik, Lari turun' : 'Spasi naik · Shift turun · F keluar'}`;
}

/* ---------------- train: runs the OSM main line through Stasiun Kediri ---------------- */
// One loco + 4 coaches. Cycle: enter from one end, stop at the station, leave, wait off-map,
// then come back the other way. Touching it works like the traffic (hitTest in update()).
function jalurKereta(p) {
  const pts = []; for (let i = 0; i < p.length; i += 2) if (!i || Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) > 0.05) pts.push([p[i], p[i + 1]]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (s) => { // position + heading at arc length s (clamped to the line)
    s = clamp(s, 0, L); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], t = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
    return [ax + (bx - ax) * t, az + (bz - az) * t, Math.atan2(bx - ax, bz - az)];
  };
  // station stop: point on the line nearest the Stasiun Kediri landmark
  const st = MAP.lm.find((l) => l.id === 'stasiun');
  let sSt = L / 2;
  if (st) { let bd = 1e9; for (let s = 0; s <= L; s += 2) { const [x, z] = at(s); const d = Math.hypot(x - st.x, z - st.z); if (d < bd) { bd = d; sSt = s; } } }
  return { L, at, sSt };
}
const TRAIN = (() => {
  const p = MAP.train; if (!p || p.length < 4) return null; const { L, at, sSt } = jalurKereta(p);
  const N = 6, SP = 15.1, LEN = N * SP;
  const contoh = gerbong(), cars = Array.from({ length: N }, (_, i) => (i ? contoh.clone() : lokomotif())), krl = rangkaianKRL(N); // the diesel train and the electric one take turns
  for (const g of [...cars, ...krl]) { g.castShadow = true; g.visible = false; scene.add(g); }
  return { lain: krl, L, at, sSt, N, SP, LEN, cars, dir: 1, head: -30, v: 13, state: 'run', wait: 25, honk: 0 };
})();
let hornCtx = null, jedaTin = 0;
function tin() { // two short beeps of a car horn
  if (save.muted || !started) return;
  try {
    hornCtx = hornCtx || new (window.AudioContext || window.webkitAudioContext)();
    for (const s of [0, 0.22]) { const t = hornCtx.currentTime + s, g = hornCtx.createGain(); g.connect(hornCtx.destination); g.gain.setValueAtTime(0.035, t); g.gain.setValueAtTime(0.035, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.16);
      for (const f of [420, 510]) { const o = hornCtx.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.17); } }
  } catch (e) {}
}
function mintaJalan(dt) { // traffic cannot drive around a player who stands right in front of it: the driver asks for room
  if ((jedaTin -= dt) > 0) return; jedaTin = 0.5;
  for (const a of [...cars, ...riders]) {
    if (a.x == null || !((a.sabar || 0) > 3)) continue; const x = P.pos.x - a.x, z = P.pos.z - a.z, s = Math.sin(a.h), c = Math.cos(a.h), depan = x * s + z * c;
    if (depan < 0 || depan > a.hl + 6 || Math.abs(x * c - z * s) > a.hw + 1.2) continue;
    tin(); toast('Kamu menghalangi jalan. Geser sedikit, ya.', 3000); jedaTin = 9; return;
  }
}
function horn() { // two-tone train horn (WebAudio, no asset needed)
  if (save.muted) return;
  try {
    hornCtx = hornCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = hornCtx.currentTime, g = hornCtx.createGain(); g.connect(hornCtx.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.08); g.gain.setValueAtTime(0.12, t + 1.1); g.gain.linearRampToValueAtTime(0, t + 1.4);
    for (const f of [311, 370]) { const o = hornCtx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 1.45); }
  } catch {}
}
function bel(k) { // one stroke of the crossing bell, k = loudness by distance
  if (save.muted || k <= 0) return;
  try {
    hornCtx = hornCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = hornCtx.currentTime, g = hornCtx.createGain(); g.connect(hornCtx.destination); g.gain.setValueAtTime(0.07 * k * k, t); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.38);
    for (const f of [1046, 2637]) { const o = hornCtx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.4); }
  } catch {}
}
RAMBU = createRambu({ scene, EDGES, ADJ, vx, vz, owStart, rel: REL, tanah: groundY, addSolid, PAV, player: P.pos, kereta: () => TRAIN, bel, ulang: () => LALIN.tandai(),
  jumlahSolid: () => solids.length, solidSejak: (n) => solids.slice(n), hapusSolid: (l) => { for (const b of l) { const i = solids.indexOf(b); if (i >= 0) solids.splice(i, 1); } } });
function updateTrain(dt, hitTest) {
  const T = TRAIN; if (!T) return;
  const jauh = !(T.near < 520), VMAX = jauh ? 90 : 17, ACC = jauh ? 40 : 1.1; // nobody sees it far away: hurry along
  if (!jauh && T.v > 17) T.v = 17;
  if (T.state === 'wait') { // off-map pause, then come back the other way
    T.wait -= dt; T.cars.forEach((c) => (c.visible = false));
    if (T.wait <= 0) { T.state = 'run'; [T.cars, T.lain] = [T.lain, T.cars]; T.dir = -T.dir; T.head = T.dir > 0 ? -30 : T.L + 30; T.v = VMAX; T.stopped = false; }
    return;
  }
  // head = arc length of the loco's front; coaches trail behind it
  const stopAt = T.sSt + T.dir * T.LEN / 2; // centre the train on the station
  const toStop = (stopAt - T.head) * T.dir;
  if (T.state === 'station') { T.wait -= dt; if (T.wait <= 0) { T.state = 'run'; T.stopped = true; } }
  else if (!T.stopped && toStop > 0) T.v = Math.min(VMAX, T.v + ACC * dt, Math.sqrt(2 * ACC * toStop) + 0.3);
  else T.v = Math.min(VMAX, T.v + ACC * dt);
  if (T.state === 'run' && !T.stopped && toStop <= 0.2) { T.state = 'station'; T.wait = 18; T.v = 0; }
  if (T.state !== 'station') T.head += T.dir * T.v * dt;
  const tail = T.head - T.dir * T.LEN;
  if ((T.dir > 0 && tail > T.L + 20) || (T.dir < 0 && tail < -20)) { T.state = 'wait'; T.wait = 12; return; }
  let near = 1e9;
  for (let i = 0; i < T.N; i++) {
    const mid = T.head - T.dir * (i * T.SP + 7.2), c = T.cars[i];
    c.visible = mid > 0 && mid < T.L;
    if (!c.visible) continue;
    const [ax, az] = T.at(mid - T.dir * 4.9), [bx, bz] = T.at(mid + T.dir * 4.9), x = (ax + bx) / 2, z = (az + bz) / 2, h = Math.atan2(bx - ax, bz - az); // carried by its two bogies
    c.position.set(x, 0.02, z); c.rotation.y = c.userData.balik ? h + Math.PI : h;
    near = Math.min(near, Math.hypot(x - P.pos.x, z - P.pos.z));
    hitTest(x, z, h, 7, 1.45, T.v, 'kereta');
  }
  T.near = near; T.honk -= dt;
  if (near < 110 && T.v > 3 && T.honk <= 0) { horn(); T.honk = 22; }
}

// a vehicle that touches the player only nudges them aside
function bump(kx, kz, msg) {
  if (P.knock > 0) return; P.knock = 2; P.kx = kx; P.kz = kz; if (P.onBike) bike.speed *= 0.4; toast(msg, 1600);
}
// Start: on the forecourt of Stasiun Kediri, just out of its north door and facing the city; far enough out that the roof is behind the camera.
const AWAL = MUKA_STASIUN(-3.5, 22), PINTU_AWAL = MUKA_STASIUN(-3.5, 1.2); let kotaAwal = false; // kotaAwal: the city around the start is loaded

/* ---------------- HUD ---------------- */
function updateHUD() {
  $('coinVal').textContent = fmt(AKUN.koin()); $('aku').textContent = AKUN.nama();
}
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms); }
let bigT = 0;
function big(a, b, fail, ms) { const el = $('bigText'); el.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; el.classList.toggle('fail', !!fail); el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(bigT); bigT = setTimeout(() => el.classList.add('hidden'), ms); }

const BX = (BANDARA.x0 + BANDARA.x1) / 2, BZ = (BANDARA.z0 + BANDARA.z1) / 2;
/* ---------------- map image (radar + full map) ---------------- */
const mapImg = document.createElement('canvas'); mapImg.width = GW; mapImg.height = GH;
{
  const g = mapImg.getContext('2d');
  g.fillStyle = '#f2e6c6'; g.fillRect(0, 0, GW, GH); g.setTransform(IMG_FROM_GAME); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#b5d58a'; for (const pk of MAP.parks) { g.beginPath(); polyPath(g, pk.p); g.fill(); }
  g.fillStyle = '#8fcfe2'; for (const w of MAP.water) { g.beginPath(); polyPath(g, w.o); for (const h of w.h) polyPath(g, h); g.fill('evenodd'); }
  g.fillStyle = '#dcc49a'; for (const b of MAP.bld) { if (b.cut) continue; g.beginPath(); polyPath(g, b.p); g.fill(); }
  g.strokeStyle = '#8d7b6a'; g.lineWidth = 2.4; for (const r of MAP.rails) { g.beginPath(); linePath(g, r); g.stroke(); }
  for (const [test, col, extra] of [[(c) => c > 6, '#e9dcc0', 0], [(c) => c > 3 && c <= 6, '#fffdf6', 0], [(c) => c <= 3, '#e0a94a', 3], [(c) => c <= 3, '#ffd978', 0]]) {
    g.strokeStyle = col; for (const r of MAP.roads) { if (!test(r.c)) continue; g.lineWidth = r.w + extra; g.beginPath(); linePath(g, r.p); g.stroke(); }
  }
}
const radar = $('radar').getContext('2d');
function drawCity(g) { // the streamed city under the core map (core-image metres)
  if (!KOTA?.ready) return; const B = KOTA.box;
  g.drawImage(KOTA.img, B[0], B[2], KOTA.img.width * KOTA.imgScale, KOTA.img.height * KOTA.imgScale);
  for (const t of KOTA.tiles.values()) if (t.img) g.drawImage(t.img, t.i * 256, t.j * 256);
  g.save(); g.transform(...['a', 'b', 'c', 'd', 'e', 'f'].map((q) => IMG_FROM_GAME[q])); g.lineCap = g.lineJoin = 'round'; // core roads that stick out past the core map image
  for (const r of MAP.edge) { g.strokeStyle = r.c <= 3 ? '#ffd978' : '#fffdf6'; g.lineWidth = r.w; g.beginPath(); linePath(g, r.p); g.stroke(); }
  g.restore();
}
function drawRadar() {
  const W = 160, C = 80, S = P.onBike ? 0.6 : 0.9; // px per metre
  const f = [Math.sin(cam.yaw), Math.cos(cam.yaw)], r = [-Math.cos(cam.yaw), Math.sin(cam.yaw)];
  const px = P.pos.x, pz = P.pos.z;
  const proj = (x, z) => { const dx = x - px, dz = z - pz; return [C + (dx * r[0] + dz * r[1]) * S, C - (dx * f[0] + dz * f[1]) * S]; };
  radar.setTransform(1, 0, 0, 1, 0, 0); radar.fillStyle = '#f2e6c6'; radar.fillRect(0, 0, W, W);
  radar.setTransform(new DOMMatrix([S * r[0], -S * f[0], S * r[1], -S * f[1], C - S * (r[0] * px + r[1] * pz), C + S * (f[0] * px + f[1] * pz)]).multiply(GAME_FROM_IMG));
  drawCity(radar); radar.drawImage(mapImg, 0, 0);
  radar.setTransform(1, 0, 0, 1, 0, 0);
  const dot = (x, z, col, rad = 3, clampEdge = false, label) => {
    let [sx, sy] = proj(x, z);
    if (clampEdge) { const dx = sx - C, dy = sy - C, m = Math.hypot(dx, dy); if (m > 70) { sx = C + dx / m * 70; sy = C + dy / m * 70; } }
    radar.fillStyle = col; radar.strokeStyle = '#5a4030'; radar.lineWidth = 1.5;
    radar.beginPath(); radar.arc(sx, sy, rad, 0, 7); radar.fill(); radar.stroke();
    if (label) { radar.fillStyle = '#000'; radar.font = 'bold 9px "Baloo 2", sans-serif'; radar.textAlign = 'center'; radar.fillText(label, sx, sy + 3); }
  };
  for (const [, x, z] of mapPins()) dot(x, z, '#2ad1c2', 3);
  if (TRAIN) for (const c of TRAIN.cars) if (c.visible) dot(c.position.x, c.position.z, '#d9622b', 2.5);
  for (const pl of PLACES) dot(pl.x, pl.z, '#2ad1c2', 4);
  dot(20, 12, '#e2583e', 5.5, false, 'T'); dot(...SPOT.mart, '#e2583e', 6, true, 'D'); dot(PINTU_MALL[0], PINTU_MALL[1], '#2c8f86', 6, true, 'M'); dot(...RUMAH.pusat, '#b5543f', 6, true, 'R');
  { const ada = bikes.filter((b) => !b.kosong && !JENIS[b.k].rahasia && !(P.onBike && b === bike)), nb = P.onBike || !ada.length ? null : ada.reduce((a, b) => (Math.hypot(b.pos.x - px, b.pos.z - pz) < Math.hypot(a.pos.x - px, a.pos.z - pz) ? b : a));
    for (const b of ada) dot(b.pos.x, b.pos.z, '#ffffff', 5, b === nb, JENIS[b.k].ikon); }
  for (const pr of MP.peers.values()) dot(pr.x, pr.z, '#7ad7ff', 3.5);
  for (const [x, z, col, s] of [...MISI.titik(), ...POLISI.titik()]) dot(x, z, col, 5.5, s === '★', s);
  for (const s of TOKO.shops) dot(s.x, s.z, '#ffcf3a', 5, s === TOKO.target);
  // north tick on the rim
  { const a = Math.atan2(-(NORTH[0] * r[0] + NORTH[1] * r[1]), NORTH[0] * f[0] + NORTH[1] * f[1]); const nx = C - Math.sin(a) * 68, ny = C - Math.cos(a) * 68;
    radar.fillStyle = '#b3262a'; radar.beginPath(); radar.arc(nx, ny, 7, 0, 7); radar.fill(); radar.fillStyle = '#fff'; radar.font = 'bold 9px "Baloo 2", sans-serif'; radar.textAlign = 'center'; radar.fillText('U', nx, ny + 3); }
  // player arrow
  const h = P.onBike ? bike.heading : P.heading; const rel = h - cam.yaw;
  radar.save(); radar.translate(C, C); radar.rotate(-rel); radar.fillStyle = '#e2583e'; radar.strokeStyle = '#fff'; radar.lineWidth = 1.5;
  radar.beginPath(); radar.moveTo(0, -7); radar.lineTo(5, 6); radar.lineTo(0, 3); radar.lineTo(-5, 6); radar.closePath(); radar.fill(); radar.stroke(); radar.restore();
}

/* ---------------- full map (click the radar or press M) ---------------- */
const MV = { zoom: 1, cx: 0, cy: 0, ptrs: new Map(), pinch: 0 };
const mapCv = $('mapCanvas'), mctx = mapCv.getContext('2d');
const mapOpen = () => !$('mapView').classList.contains('hidden');
function openMap() {
  const [u, v] = toImg(P.pos.x, P.pos.z); MV.cx = u; MV.cy = v; MV.zoom = 1.2;
  $('mapAdmin').classList.toggle('hidden', !LAPAK?.admin); $('mapView').classList.remove('hidden'); for (const k in keys) keys[k] = false; drawMap();
}
function closeMap() { $('mapView').classList.add('hidden'); }
function mapZoom(k, sx, sy) { // zoom around a screen point
  const W = mapCv.clientWidth, H = mapCv.clientHeight, z0 = MV.zoom, z1 = clamp(z0 * k, KOTA?.ready ? 0.05 : 0.25, 4);
  if (sx !== undefined) { MV.cx += (sx - W / 2) * (1 / z0 - 1 / z1); MV.cy += (sy - H / 2) * (1 / z0 - 1 / z1); }
  MV.zoom = z1;
}
function drawMap() {
  const dpr = Math.min(2, devicePixelRatio || 1), W = mapCv.clientWidth, H = mapCv.clientHeight; if (!W || !H) return;
  if (mapCv.width !== Math.round(W * dpr) || mapCv.height !== Math.round(H * dpr)) { mapCv.width = Math.round(W * dpr); mapCv.height = Math.round(H * dpr); }
  { const hx = W / 2 / MV.zoom, hy = H / 2 / MV.zoom; // keep the map filling the view (centred when it is smaller)
    const [bu0, bu1, bv0, bv1] = KOTA?.ready ? KOTA.box : [0, GW, 0, GH], fit = (c, h, a, b) => (b - a > h * 2 ? clamp(c, a + h, b - h) : (a + b) / 2);
    MV.cx = fit(MV.cx, hx, bu0, bu1); MV.cy = fit(MV.cy, hy, bv0, bv1); }
  const z = MV.zoom, g = mctx;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#e3d3ac'; g.fillRect(0, 0, W, H);
  g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - MV.cx * z), dpr * (H / 2 - MV.cy * z)); g.imageSmoothingEnabled = z < 1.5; drawCity(g);
  if (KOTA?.ready && z > 0.4) { // crisp streets outside the core when zoomed in
    const near = KOTA.roadsIn(MV.cx - W / 2 / z, MV.cx + W / 2 / z, MV.cy - H / 2 / z, MV.cy + H / 2 / z);
    g.save(); g.transform(...['a', 'b', 'c', 'd', 'e', 'f'].map((q) => IMG_FROM_GAME[q])); g.lineCap = g.lineJoin = 'round';
    for (const [t, col] of [[(c) => c > 3 && c < 8, '#fffdf6'], [(c) => c <= 3, '#ffd978']]) { g.strokeStyle = col; for (const r of near) if (t(r.c)) { g.lineWidth = r.w; g.beginPath(); linePath(g, r.p); g.stroke(); } }
    g.restore();
  }
  g.drawImage(mapImg, 0, 0);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const toS = (gx, gz) => { const [u, v] = toImg(gx, gz); return [W / 2 + (u - MV.cx) * z, H / 2 + (v - MV.cy) * z]; };
  const label = (txt, x, y, col = '#3b2a20', size = 11) => { g.font = `bold ${size}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); };
  const pin = (gx, gz, col, txt, r = 8) => { const [x, y] = toS(gx, gz); g.fillStyle = col; g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); if (txt) { g.fillStyle = '#000'; g.font = `bold ${r + 3}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.fillText(txt, x, y + r * 0.45); } return [x, y]; };
  // road names when zoomed in
  if (z >= 1.6) {
    const seen = new Set();
    const shown = KOTA?.ready ? [...MAP.core, ...KOTA.roadsIn(MV.cx - W / 2 / z, MV.cx + W / 2 / z, MV.cy - H / 2 / z, MV.cy + H / 2 / z)] : MAP.roads;
    for (const rd of shown) { if (!rd.n || rd.c > 5 || seen.has(rd.n)) continue; const p = rd.p, k = Math.floor(p.length / 4) * 2; const [x, y] = toS(p[k], p[k + 1]); if (x < 0 || y < 0 || x > W || y > H) continue; seen.add(rd.n); label(prettyRoad(MAP.names[rd.n]), x, y + 4, '#8a5a20', 11); }
  }
  const pins = mapPins(), pinned = new Set(pins.map((p) => p[0]));
  for (const l of MAP.lm) { if (l.id === 'texture' || pinned.has(l.name)) continue; const [x, y] = toS(l.x, l.z); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); label(l.id === 'plaza' ? 'PLAZA' : l.name, x, y + 14); } // below the dot: pin labels sit above theirs
  { // partner places + named landmark pins; labels dodge each other (above, then below, else hidden until zoomed in)
    const boxes = [], fits = (x, y, w) => !boxes.some((b) => Math.abs(b[0] - x) < (b[2] + w) / 2 + 2 && Math.abs(b[1] - y) < 12);
    const all = [];
    for (const s of TOKO.shops) all.unshift([s.name.toUpperCase(), s.x, s.z, '#ffcf3a']);
    for (const pl of PLACES) all.push([pl.name.toUpperCase(), pl.x, pl.z]);
    for (const p of pins) if (!all.some((a) => a[0] === p[0])) all.push(p);
    const dots = all.map(([, px, pz, col]) => (col ? null : pin(px, pz, '#2ad1c2', '', 6))); // shops last, on top of the rest
    all.forEach(([, px, pz, col], i) => { if (col) dots[i] = pin(px, pz, col, '', 9); });
    for (const [x, y] of dots) boxes.push([x, y + 4, 12]); // labels keep off the pins themselves
    for (const [i, [name]] of all.entries()) {
      const [x, y] = dots[i];
      if (z < 0.4) continue;
      g.font = 'bold 10px "Baloo 2", sans-serif'; const w = g.measureText(name).width;
      for (const ly of [y - 10, y + 18]) if (fits(x, ly, w)) { boxes.push([x, ly, w]); label(name, x, ly, '#1f5f5a', 11); break; }
    }
    if (z >= 0.7 && TEMPAT.ready) { // real places: dots, with names when zoomed in
      const R = Math.hypot(W, H) / 2 / z, [gx, gz] = toGame(MV.cx + CX0, MV.cy + CZ0); let nl = 0;
      const r = z < 1.4 ? 2.2 : 3.6, vis = []; g.lineWidth = 1; g.strokeStyle = '#5a4030';
      for (const p of TEMPAT.around(gx, gz, R)) { const [x, y] = toS(p.x, p.z); if (x < 0 || y < 0 || x > W || y > H) continue; g.fillStyle = CAT[p.cat][1]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (z >= 1.4) { g.strokeStyle = '#fff'; g.stroke(); vis.push([x, y, p]); } }
      if (z >= 1.5) for (const [x, y, p] of vis) { if (nl > 140) break; g.font = 'bold 9px "Baloo 2", sans-serif'; const w = g.measureText(p.name).width; for (const ly of [y - 6, y + 13]) if (fits(x, ly, w)) { boxes.push([x, ly, w]); label(p.name, x, ly, '#3b2a20', 10); nl++; break; } }
    }
  }
  { const [x, y] = pin(20, 12, '#b3262a', 'T', 10); label('TEXTURE COFFEE', x, y + 24, '#b5412c', 12); }
  { const [x, y] = pin(...SPOT.mart, '#e2583e', 'D', 10); label('DOLAN MART', x, y + 24, '#b5412c', 12); }
  { const [x, y] = pin(PINTU_MALL[0], PINTU_MALL[1], '#2c8f86', 'M', 10); label('MALL ALUN-ALUN', x, y + 24, '#1f6b64', 12); }
  { const [x, y] = pin(...RUMAH.pusat, '#b5543f', 'R', 10); label('GRIYA PANJI ASRI', x, y + 24, '#8a3a2b', 12); }
  { const [x, y] = pin(BX, BZ, '#c8202c', 'H', 10); label('BANDARA GUDANG GARAM', x, y + 24, '#a3141b', 12); }
  for (const [mx, mz, col, s, nama] of MISI.titik()) { const [x, y] = pin(mx, mz, col, s === '★' ? '★' : s, 9); if (nama && (MV.zoom > 0.6 || s === '★')) label(nama, x, y - 13, '#7a4a10', 11); }
  // player
  { const [x, y] = toS(P.pos.x, P.pos.z), h = P.onBike ? bike.heading : P.heading, sh = Math.sin(h), ch = Math.cos(h);
    const du = XF.nz * sh + XF.nx * ch, dv = -XF.nx * sh + XF.nz * ch;
    g.fillStyle = 'rgba(226,88,62,.22)'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(Math.atan2(du, -dv)); g.fillStyle = '#e2583e'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
    label('KAMU', x, y + 26, '#b5412c', 12); }
  // north + attribution
  g.fillStyle = '#b3262a'; g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.beginPath(); g.arc(W - 28, 72, 15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 15px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('U', W - 28, 78);
  g.font = '11px "Baloo 2", sans-serif'; g.textAlign = 'right'; g.fillStyle = 'rgba(0,0,0,.6)'; const at = '© OpenStreetMap contributors · Kemendikdasmen · Satu Peta Kota Kediri · Overture Maps: Meta, Microsoft, Google, Foursquare'; const tw = g.measureText(at).width; g.fillRect(W - tw - 14, H - 22, tw + 14, 22);
  g.fillStyle = '#f2e8d2'; g.fillText(at, W - 7, H - 7);
  // scale bar
  const m100 = 100 * z; g.fillStyle = '#000'; g.fillRect(12, H - 18, m100 + 4, 8); g.fillStyle = '#f2e8d2'; g.fillRect(14, H - 16, m100, 4); g.textAlign = 'left'; label('100 m', 14 + m100 / 2, H - 24, '#3b2a20', 10);
}
// admins: a click on the map jumps there, to the place under the pointer if there is one
function titikBebas(x, z) { // never inside a wall or the river
  for (let r = 0; r <= 150; r++) for (let i = 0, n = r ? r * 6 : 1; i < n; i++) { const a = i / n * 2 * Math.PI, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (freeAt(u, v, 0.5) && !airAt(u, v)) return [u, v]; }
  return [x, z];
}
async function pindahKe(x, z, nama = '') {
  closeMap(); toast('Pindah…', 6000); await KOTA.settle(x, z); const t = titikBebas(x, z);
  await teleport(t[0], t[1], Math.hypot(x - t[0], z - t[1]) > 0.5 ? Math.atan2(x - t[0], z - t[1]) : P.heading); toast(`Sampai di ${nama || roadNameAt(t[0], t[1]) || 'tujuan'}.`, 2500);
}
async function klikPeta(sx, sy) {
  const z = MV.zoom, u = MV.cx + (sx - mapCv.clientWidth / 2) / z, v = MV.cy + (sy - mapCv.clientHeight / 2) / z, [gx, gz] = toGame(u + CX0, v + CZ0);
  const titik = [...MISI.titik().map(([x, y, , , n]) => [n, x, y]), ...TOKO.shops.map((s) => [s.name, s.x, s.z]), ...PLACES.map((p) => [p.name, p.x, p.z]), ...mapPins(), ['Dolan Mart', ...SPOT.mart], ['Mall Alun-Alun', ...PINTU_MALL], ['Griya Panji Asri', ...RUMAH.pusat], ['Bandara', BX, BZ], ...(z >= 0.7 && TEMPAT.ready ? TEMPAT.around(gx, gz, 14 / z).map((p) => [p.name, p.x, p.z]) : [])];
  let t = ['', gx, gz], dekat = 14 / z; for (const q of titik) { const D = Math.hypot(q[1] - gx, q[2] - gz); if (D < dekat) { dekat = D; t = q; } }
  if (await ask('Pindah ke sini?', t[0] || roadNameAt(gx, gz) || 'Titik yang kamu klik.', 'Pindah')) pindahKe(t[1], t[2], t[0]);
}
let klikAwal = null;
mapCv.addEventListener('pointerdown', (e) => { klikAwal = MV.ptrs.size ? null : [e.offsetX, e.offsetY]; });
mapCv.addEventListener('pointerup', (e) => { if (LAPAK?.admin && klikAwal && Math.hypot(e.offsetX - klikAwal[0], e.offsetY - klikAwal[1]) < 6) klikPeta(e.offsetX, e.offsetY); klikAwal = null; });
mapCv.addEventListener('pointerdown', (e) => { mapCv.setPointerCapture(e.pointerId); MV.ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); MV.pinch = 0; });
mapCv.addEventListener('pointermove', (e) => {
  const prev = MV.ptrs.get(e.pointerId); if (!prev) return;
  const cur = [e.offsetX, e.offsetY]; MV.ptrs.set(e.pointerId, cur);
  if (MV.ptrs.size === 1) { MV.cx -= (cur[0] - prev[0]) / MV.zoom; MV.cy -= (cur[1] - prev[1]) / MV.zoom; }
  else if (MV.ptrs.size === 2) { const [a, b] = [...MV.ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (MV.pinch) mapZoom(d / MV.pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); MV.pinch = d; }
});
for (const ev of ['pointerup', 'pointercancel']) mapCv.addEventListener(ev, (e) => { MV.ptrs.delete(e.pointerId); MV.pinch = 0; });
mapCv.addEventListener('wheel', (e) => { e.preventDefault(); mapZoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
$('mapZoomIn').onclick = () => mapZoom(1.5); $('mapZoomOut').onclick = () => mapZoom(1 / 1.5);
$('mapCenter').onclick = () => { [MV.cx, MV.cy] = toImg(P.pos.x, P.pos.z); };
$('mapMart').onclick = () => { [MV.cx, MV.cy] = toImg(...SPOT.mart); MV.zoom = Math.max(MV.zoom, 2); };
$('mapClose').onclick = closeMap;
$('radarWrap').onclick = () => { if (started && !paused()) openMap(); };

$('btnMute').onclick = () => { save.muted = !save.muted; persist(); applyMute(); };
const paused = (diMall = false) => !started || (MALL.inside && !diMall) || mapOpen() || placeOpen || TOKO.busy() || AKUN.terbuka() || RUMAH.busy() || MART.open || RUPA.open || MISI.open || !$('askBox').classList.contains('hidden') || CINE.on || !!HP?.open || !!OJEK?.on;

let started = false, AKUN_SIAP = Promise.resolve(); // settles when the stored session was checked
/* ---------------- dialogs and start ---------------- */
function ask(title, text, okLabel, noLabel = 'Batal', altLabel = '') { // resolves true, false, or 'lain' for the optional middle button
  releaseInput();
  $('askTitle').textContent = title; $('askText').textContent = text; $('askOk').textContent = okLabel; $('askNo').textContent = noLabel; $('askAlt').textContent = altLabel; $('askAlt').classList.toggle('hidden', !altLabel); $('askBox').classList.remove('hidden');
  return new Promise((done) => { const end = (v) => { $('askBox').classList.add('hidden'); done(v); }; $('askOk').onclick = () => end(true); $('askAlt').onclick = () => end('lain'); $('askNo').onclick = () => end(false); });
}
const keMart = () => { TOKO.guide({ name: 'Dolan Mart', x: SPOT.mart[0], z: SPOT.mart[1] }); toast('Ikuti panahnya ke Dolan Mart.', 2800); };
$('coins').onclick = () => { if (!paused() && !DLG.on) AKUN.bukaDompet(); };
$('dpPulang').onclick = async () => { $('dompet').classList.add('hidden'); const [x, z, punya] = await RUMAH.tujuan(); TOKO.guide({ name: punya ? 'Rumahmu' : 'Griya Panji Asri', x, z }); toast(punya ? 'Ikuti panahnya, pulang.' : 'Kamu belum punya rumah. Ikuti panahnya ke pos satpam Griya Panji Asri.', 3600); };
$('dpMart').onclick = () => { $('dompet').classList.add('hidden'); keMart(); };
$('btnPlay').onclick = () => {
  if (started) return;
  started = true; $('title').classList.add('hidden'); $('hud').classList.remove('hidden');
  applyMute(); updateHUD(); applyLook(player, AKUN.pakai()); AKUN_SIAP.then(() => HP.segar());
  if (isTouch) { try { const luar = window.top; luar.document.documentElement.requestFullscreen?.()?.then?.(() => luar.screen.orientation?.lock?.('landscape')?.catch?.(() => {}))?.catch?.(() => {}); } catch (e) {} }
  const [gx, gz, gh] = AWAL; P.pos.set(gx, 0, gz); P.heading = gh; cam.yaw = gh;
  // first the player chooses who goes for a stroll (accounts that already chose skip this), then the opening
  AKUN_SIAP.then(() => AKUN.tawarRupa()).catch((e) => console.warn('rupa', e)).then(() => playCutscene(() => playIntro(() => toast('Tekan Misi untuk melihat siapa yang butuh bantuan.', 4500))));
};

/* ---------------- opening cutscene ---------------- */
// 1) the logo  2) morning over Stasiun Kediri  3) the station front, the player walks out of the door  4) the
// player waves. Then the short welcome talk. LEWATI jumps straight to it.
const CINE = { on: false, t: 0, shot: -1, done: null, from: null };
const CINE_SHOTS = [
  { len: 2.4, card: '<img src="assets/logo_dolan.svg" alt="Dolan Kediri"><div class="cineSub">Keliling kota, mampir tokonya</div>' },
  { len: 5.2, cap: () => 'Selamat pagi, Kediri!<small>Kota kita, toko-toko kita</small>' },
  { len: 5.2, cap: () => 'Stasiun Kediri<small>Baru turun dari kereta, siap keliling kota</small>' },
  { len: 2.6 },
];
const smooth = (x) => x * x * (3 - 2 * x);
const cineMarkers = (show) => { for (const o of scene.children) if (o.userData.marker) o.visible = show; playerMarker.visible = show; };
function playCutscene(done) {
  cineMarkers(false);
  Object.assign(CINE, { on: true, t: 0, shot: -1, done, from: [P.pos.x, P.pos.z, P.heading] });
  $('cine').classList.remove('hidden'); $('hud').classList.add('cineHide');
  for (const k in keys) keys[k] = false;
  cineShot(0);
}
function cineShot(i) {
  CINE.shot = i; CINE.t = 0;
  const s = CINE_SHOTS[i];
  $('cineCard').innerHTML = s.card || ''; $('cineCard').classList.toggle('off', !s.card);
  $('cineCap').innerHTML = s.cap?.() || ''; $('cineCap').classList.remove('on');
  if (s.cap) setTimeout(() => CINE.shot === i && $('cineCap').classList.add('on'), 600);
  const [x, z, h] = CINE.from;
  if (i === 2) { P.pos.set(PINTU_AWAL[0], 0, PINTU_AWAL[1]); P.heading = PINTU_AWAL[2]; }
  if (i === 3) { P.pos.set(x, 0, z); P.speed = 0; showEmote(player, 0); }
}
function cineUpdate(dt) {
  const s = CINE_SHOTS[CINE.shot]; CINE.t += dt; const k = clamp(CINE.t / s.len, 0, 1), e = smooth(k);
  // fade to black around every cut
  $('cineFade').classList.toggle('on', s.len - CINE.t < 0.4 || (CINE.t < 0.25 && CINE.shot > 0));
  const [hx, hz, hh] = CINE.from, [fx, fz, base] = MUKA_STASIUN(0, 0);
  if (CINE.shot === 1) { // over the roofs, gliding down
    const a = base - 1.5 + e * 1.1, d = lerp(78, 40, e);
    camera.position.set(fx + Math.sin(a) * d, lerp(44, 20, e), fz + Math.cos(a) * d); camera.lookAt(fx, 1.5, fz);
  } else if (CINE.shot === 2) { // the station front
    const sp = 1.9; P.speed = sp; P.grounded = true; P.pos.x += Math.sin(P.heading) * sp * dt; P.pos.z += Math.cos(P.heading) * sp * dt;
    const a = base + lerp(0.05, -0.2, e), d = lerp(21, 17, e);
    camera.position.set(fx + Math.sin(a) * d, lerp(4.6, 3.2, e), fz + Math.cos(a) * d); const [lx, lz] = MUKA_STASIUN(camera.aspect < 1 ? -3 : 0, 0); camera.lookAt(lx, 2.6, lz); // a narrow screen follows the player's door
  } else if (CINE.shot === 3) { // face to face, the station behind
    const d = lerp(7, 5.6, e), y = hh - 0.3;
    camera.position.set(hx + Math.sin(y) * d, 1.7, hz + Math.cos(y) * d); camera.lookAt(hx, 1.6, hz);
  } else { camera.position.set(fx + Math.sin(base) * 30, 14, fz + Math.cos(base) * 30); camera.lookAt(fx, 1.5, fz); }
  if (CINE.t >= s.len) { if (CINE.shot + 1 < CINE_SHOTS.length) cineShot(CINE.shot + 1); else cineEnd(); }
}
function cineEnd() {
  if (!CINE.on) return;
  CINE.on = false; P.speed = 0; cineMarkers(true);
  const [x, z, h] = CINE.from; P.pos.set(x, 0, z); P.heading = h; cam.yaw = h; cam.lastDrag = -10;
  $('cine').classList.add('hidden'); $('cineFade').classList.remove('on'); $('hud').classList.remove('cineHide');
  const d = CINE.done; CINE.done = null; d?.();
}
$('cineSkip').onclick = (e) => { e.stopPropagation(); if (CINE.on) cineEnd(); else OJEK?.lewati(); };

/* ---------------- intro (dialogue box, Harvest Moon-like pacing) ---------------- */
// Shown every time the game starts; returning players can press LEWATI.
const INTRO_SPEAKER = 'Pak RT';
const INTRO_LINES = [
  'Sugeng rawuh! Selamat datang di Dolan Kediri. Silakan keliling, seluruh kota ini boleh dijelajahi.',
  'Cari barang atau tempat makan? Tekan CARI, lalu ketik namanya. Papan nama di jalan itu usaha sungguhan di Kediri.',
  'Banyak warga butuh bantuan. Dekati yang ada tanda serunya, atau tekan MISI. Koinnya bisa dibelanjakan di Dolan Mart.',
  'Toko yang ada lingkaran kuningnya bisa dimasuki. Pilih barangnya, nanti pesanannya langsung ke WhatsApp toko. Monggo, mampir dulu!',
];
// say(lines, speaker, done): the same dialogue box for the intro and other talk. Calls queue up.
const DLG = { on: false, lines: [], i: 0, shown: 0, timer: 0, done: null, queue: [] };
function dlgRender() {
  const full = DLG.lines[DLG.i]; $('dlgText').textContent = full.slice(0, DLG.shown);
  $('dlgMore').classList.toggle('hidden', DLG.shown < full.length);
}
function say(lines, who = INTRO_SPEAKER, done) {
  if (typeof lines === 'string') lines = [lines];
  if (DLG.on) { DLG.queue.push([lines, who, done]); return; }
  Object.assign(DLG, { on: true, lines, i: 0, shown: 0, done });
  $('dlgName').textContent = who; $('dialog').classList.remove('hidden'); dlgRender();
  for (const k in keys) keys[k] = false;
  clearInterval(DLG.timer);
  DLG.timer = setInterval(() => { if (DLG.shown < DLG.lines[DLG.i].length) { DLG.shown++; dlgRender(); } }, 28);
}
const playIntro = (done) => say(INTRO_LINES, INTRO_SPEAKER, done);
function dlgNext() {
  if (!DLG.on) return;
  const full = DLG.lines[DLG.i];
  if (DLG.shown < full.length) { DLG.shown = full.length; dlgRender(); return; } // first tap: show the whole line
  if (++DLG.i >= DLG.lines.length) return dlgEnd();
  DLG.shown = 0; dlgRender();
}
function dlgEnd() {
  DLG.on = false; clearInterval(DLG.timer); $('dialog').classList.add('hidden');
  const d = DLG.done; DLG.done = null; d?.();
  const q = DLG.queue.shift(); if (q) say(...q);
}
$('dialog').addEventListener('pointerdown', (e) => { if (e.target.id !== 'dlgSkip') dlgNext(); });
$('dlgSkip').onclick = (e) => { e.stopPropagation(); dlgEnd(); };
addEventListener('keydown', (e) => { if (DLG.on && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); dlgNext(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) bgm.pause(); else if (started && !save.muted) playBgm(); });

/* ---------------- main bareng teman (Supabase Realtime broadcast, tidak ada yang disimpan) ---------------- */
// Hanya teman yang sudah saling setuju. Tiap pemain menyiarkan posisinya di ruangnya sendiri; nama ruang itu rahasia dan
// hanya diberikan server ke temannya (dolan__hp). Supaya hemat kuota: tidak ada teman yang main = tidak ada sambungan,
// teman jauh = satu kiriman per 10 detik (cukup untuk titik di peta), teman dekat = 2 kiriman per detik selama bergerak.
// shortcut: Supabase Free membatasi 100 pesan per detik untuk semua pemain, sekitar 3 rombongan berempat yang jalan bareng, dan 2 juta pesan per bulan, sekitar 17 jam jalan berempat; pindah ke VPS kalau lebih ramai.
const MP = { ch: null, ruang: '', siap: false, teman: new Map(), peers: new Map(), kirimT: 0, last: '', sentEmote: -99 };
const EMOTES = ['👋', '👍', '😊', '💃'];
const DEKAT = 160, JARANG = 10;
function mpSambung(r) { // r: isi HP dari server, atau null kalau keluar akun
  const ada = new Map(); if (NET?.sb && r && !r.kunci && !r.ganggu) for (const t of r.teman) if (t.online && t.ruang) ada.set(t.nama, t.ruang);
  for (const [nama, f] of MP.teman) if (ada.get(nama) !== f.ruang) { NET.sb.removeChannel(f.ch); MP.teman.delete(nama); mpDrop(nama); }
  const ruang = ada.size ? r.ruang : '';
  if (MP.ruang !== ruang) {
    if (MP.ch) NET.sb.removeChannel(MP.ch); MP.ch = null; MP.siap = false; MP.ruang = ruang;
    if (ruang) { const ch = MP.ch = mpKanal(ruang); ch.on('broadcast', { event: 'k' }, () => setTimeout(() => HP.segar(), 200 + Math.random() * 400)).subscribe((st) => { if (MP.ch === ch) { MP.siap = st === 'SUBSCRIBED'; MP.kirimT = 99; } }); }
  }
  for (const [nama, ru] of ada) if (!MP.teman.has(nama)) {
    const f = { ruang: ru, siap: false, ch: mpKanal(ru) }; MP.teman.set(nama, f);
    f.ch.on('broadcast', { event: 's' }, ({ payload }) => mpState(nama, payload)).on('broadcast', { event: 'b' }, ({ payload }) => kabarBonceng(nama, payload)).on('broadcast', { event: 'e' }, ({ payload }) => { const pr = MP.peers.get(nama); if (pr && EMOTES[payload?.k]) showEmote(pr.c, payload.k | 0); }).subscribe((st) => { f.siap = st === 'SUBSCRIBED'; });
  }
}
const mpKanal = (ruang) => NET.sb.channel(`dolan-${ruang}`, { config: { broadcast: { self: false } } });
const mpColek = (nama) => { for (const [n, f] of MP.teman) if (f.siap && n.toLowerCase() === String(nama).toLowerCase()) f.ch.send({ type: 'broadcast', event: 'k', payload: {} }); }; // "ada kabar, tanya server"
function mpState(nama, p) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || !MP.teman.has(nama)) return;
  let pr = MP.peers.get(nama);
  if (!pr) {
    const c = makeChar(WARGA); scene.add(c.group);
    pr = { c, x: p.x, z: p.z, y: +p.y || 0, h: +p.h || 0, eqKey: null, label: null, bike: null, nama };
    MP.peers.set(nama, pr); setPeerLabel(pr, nama); MP.kirimT = 99; // baru terlihat: kabari posisiku juga
  }
  pr.n = typeof p.n === 'string' ? p.n : ''; const rk = JSON.stringify(p.rk || {}); if (rk !== pr.rk) { pr.rk = rk; pr.isi = p.rk; if (pr.bike && BAGIAN[pr.bikeK]) { scene.remove(pr.bike); pr.bike = null; } }
  Object.assign(pr, { dx: pr.x, dz: pr.z, dy: pr.y, u: 0, tx: p.x, tz: p.z, ty: +p.y || 0, th: +p.h || 0, spd: +p.s || 0, onBike: !!KODE[+p.b - 1], k: KODE[+p.b - 1], seen: performance.now() });
  const ek = JSON.stringify(p.eq || {}) + p.rp; if (ek !== pr.eqKey) { pr.eqKey = ek; applyLook(pr.c, bersih(p.eq), dariKode(p.rp)); }
}
function setPeerLabel(pr, name) {
  if (!pr.label) {
    const cv = document.createElement('canvas'); cv.width = 192; cv.height = 44;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true })); sp.scale.set(2.2, 0.5, 1); sp.position.y = 2.5; pr.c.group.add(sp);
    pr.label = { cv, tex };
  }
  const { cv, tex } = pr.label, g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  g.font = 'bold 20px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#3b2a20'; g.strokeText(name, 96, 22); g.fillStyle = '#fff'; g.fillText(name, 96, 22);
  tex.needsUpdate = true;
}
function mpDrop(id) { const pr = MP.peers.get(id); if (!pr) return; if (IKUT.pr === pr) turunBonceng(true); if (IKUT.penumpang === id) IKUT.penumpang = ''; BUSANA.lepas(pr.c); scene.remove(pr.c.group); pr.c.buang?.(); if (pr.bike) scene.remove(pr.bike); MP.peers.delete(id); }
const emoteTex = EMOTES.map((e) => canvasTex(64, 64, (g) => {
  g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 28, 24, 0, 7); g.fill(); g.beginPath(); g.moveTo(26, 48); g.lineTo(32, 62); g.lineTo(38, 48); g.fill();
  g.font = '30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 32, 30);
}, false));
function showEmote(c, k) {
  if (c.emote) c.group.remove(c.emote.sp);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoteTex[k], depthWrite: false, transparent: true })); sp.scale.setScalar(0.6); sp.position.y = 2.3; c.group.add(sp);
  c.emote = { k, t: 2.6, sp };
}
function emotePose(c, dt) {
  const e = c.emote; if (!e) return;
  e.t -= dt; if (e.t <= 0) { c.group.remove(e.sp); c.emote = null; return; }
  const p = c.parts, s = Math.sin(clock.elapsedTime * 10);
  if (e.k === 0) lambai(c, 2.6 - e.t, Math.min(1, e.t / 0.35, (2.6 - e.t) / 0.35));
  else if (e.k === 1) { p.armR.rotation.x = -1.0; p.elbowR.rotation.x = -1.1; }
  else if (e.k === 2) p.head.rotation.x = 0.15 * s;
  else { p.armL.rotation.x = -2.3 + s * 0.5; p.armR.rotation.x = -2.3 - s * 0.5; p.torso.rotation.z = s * 0.15; p.pelvis.position.y = p.pelvisY + Math.abs(s) * 0.05; }
}
/* ---------- boncengan dengan teman ----------
   Semua lewat siaran ruang sendiri, tanpa server: minta, boleh atau tolak, lalu turun atau lepas. Nama pengirim diketahui
   dari ruangnya. Penumpang tidak punya kemudi; posisinya mengikuti kendaraan teman sampai salah satu berhenti. */
const IKUT = { pr: null, k: '', minta: '', kapan: 0, penumpang: '', sejak: 0, tolak: new Map(), dekat: null };
const kabari = (t, ke, s) => { if (MP.siap) MP.ch.send({ type: 'broadcast', event: 'b', payload: { t, ke, s } }); };
const muatDua = (k) => { const J = JENIS[k]; return !!J?.bonceng && !J.tutup && !J.air && !J.terbang; };
const supir = (n) => { // kendaraan yang ditumpangi seorang teman: milikku atau milik teman lain
  if (n === AKUN.me?.nama) return P.onBike && IKUT.penumpang ? { g: bike.group, x: bike.pos.x, y: bike.pos.y, z: bike.pos.z, h: bike.heading, k: bike.k, lean: bike.lean, spd: bike.speed } : null;
  const q = MP.peers.get(n); return q?.onBike && q.bike && muatDua(q.k) ? { g: q.bike, x: q.x, y: q.y, z: q.z, h: q.h, k: q.k, lean: 0, spd: q.spd } : null;
};
function boncengi(c, s, dt) { dudukkan(c.group, s.x, s.y, s.z, s.h, JENIS[s.k].bonceng); c.group.rotateZ(s.lean - MIRING * (s.g.userData.tumpu || 0)); animChar(c, 0, dt, 'ride', JENIS[s.k].naik?.bonceng); }
const takBisa = () => (MISI.sibuk() ? 'Selesaikan atau batalkan misimu dulu.' : POLISI.dikejar() ? 'Lagi dikejar Pak Pol. Nanti dulu.' : P.onBike ? 'Turun dulu dari kendaraanmu.' : RENANG.di ? 'Naik ke tepi kolam dulu.' : '');
function labelBonceng() { // tombol aksi saat berdiri di dekat teman yang kendaraannya berhenti
  IKUT.dekat = null; if (IKUT.pr || IKUT.minta || P.onBike || MISI.sibuk() || RENANG.di) return '';
  for (const pr of MP.peers.values()) if (pr.onBike && pr.spd < 1 && muatDua(pr.k) && Math.hypot(pr.x - P.pos.x, pr.z - P.pos.z) < 3.5) { IKUT.dekat = pr; return `Bonceng ${pr.nama}`; }
  return '';
}
function mintaBonceng(nama) { // hasilnya alasan kalau tidak bisa, kosong kalau permintaannya terkirim
  const pr = MP.peers.get(nama), s = takBisa(); if (s) return s; if (IKUT.pr) return 'Kamu sudah dibonceng.';
  if (!pr || Math.hypot(pr.x - P.pos.x, pr.z - P.pos.z) > 8) return `Dekati dulu ${nama}, paling jauh 8 meter.`;
  if (!pr.onBike) return `${nama} belum naik kendaraan.`; if (!muatDua(pr.k)) return 'Kendaraan itu tidak punya boncengan.'; if (pr.spd > 2) return `Tunggu ${nama} berhenti dulu.`;
  IKUT.minta = nama; IKUT.kapan = performance.now(); kabari('minta', nama); toast(`Menunggu jawaban ${nama}…`, 3000); return '';
}
async function kabarBonceng(nama, p) {
  if (!p || p.ke !== AKUN.me?.nama) return; const pr = MP.peers.get(nama);
  if (p.t === 'minta') {
    const tolak = (s) => kabari('tolak', nama, s), bisa = () => P.onBike && muatDua(bike.k) && Math.abs(bike.speed) < 3 && !IKUT.penumpang && !MISI.ikut && !POLISI.dikejar() && pr && Math.hypot(pr.tx - P.pos.x, pr.tz - P.pos.z) < 15;
    if (!bisa() || paused() || DLG.on) return tolak('sibuk'); if (performance.now() - (IKUT.tolak.get(nama) ?? -1e9) < 30000) return tolak('tidak');
    const ya = await ask(`${nama} mau dibonceng`, 'Dia ikut di belakangmu sampai salah satu dari kalian turun.', 'Boleh', 'Tidak dulu');
    if (!ya) { IKUT.tolak.set(nama, performance.now()); return tolak('tidak'); } if (!bisa()) return tolak('sibuk');
    IKUT.penumpang = nama; IKUT.sejak = performance.now(); kabari('boleh', nama); toast(`${nama} naik ke boncengan. Pelan-pelan, ya.`, 2600);
  } else if (p.t === 'boleh') {
    const tepat = IKUT.minta === nama; IKUT.minta = ''; if (!tepat || takBisa() || paused() || !pr?.onBike || Math.hypot(pr.x - P.pos.x, pr.z - P.pos.z) > 15) return kabari('turun', nama);
    Object.assign(IKUT, { pr, k: pr.k }); MP.kirimT = 99; $('enterTxt').textContent = 'Turun'; toast(isTouch ? 'Pegangan! Tekan Turun kalau mau berhenti ikut.' : 'Pegangan! Tekan F kalau mau turun.', 3000);
  } else if (p.t === 'tolak') { if (IKUT.minta === nama) { IKUT.minta = ''; toast(p.s === 'sibuk' ? `${nama} belum bisa membonceng sekarang.` : `${nama} belum mau membonceng.`, 2800); } }
  else if (p.t === 'turun') { if (IKUT.penumpang === nama) { IKUT.penumpang = ''; toast(`${nama} turun.`, 2000); } }
  else if (p.t === 'lepas' && IKUT.pr === pr && pr) turunBonceng(true);
}
function turunBonceng(paksa = false) {
  const pr = IKUT.pr; if (!pr) return; const now = performance.now();
  if (!paksa && pr.spd > 4 && now - (IKUT.yakin || -1e9) > 4000) { IKUT.yakin = now; return toast('Kendaraannya masih jalan. Tekan sekali lagi kalau tetap mau turun.', 2600); }
  IKUT.pr = null; IKUT.yakin = 0; kabari('turun', pr.nama); const off = JENIS[IKUT.k].r + 0.6; P.pos.set(pr.x + Math.cos(pr.h) * off, 0, pr.z - Math.sin(pr.h) * off); P.pos.y = groundY(P.pos.x, P.pos.z); collide(P.pos, 0.4);
  Object.assign(P, { heading: pr.h, speed: 0, vy: 0, grounded: true, last: null }); player.group.rotation.set(0, P.heading, 0); MP.kirimT = 99; $('enterTxt').textContent = 'Naik'; toast(paksa ? `Kamu turun. ${pr.nama} berhenti membonceng.` : 'Kamu turun.', 2200);
}
function mpBonceng(dt) { // sesudah semua kendaraan bergerak
  const now = performance.now(); if (IKUT.minta && now - IKUT.kapan > 30000) { IKUT.minta = ''; toast('Belum ada jawaban.', 2000); }
  if (IKUT.penumpang && (!P.onBike || !muatDua(bike.k) || MISI.ikut || (now - IKUT.sejak > 6000 && MP.peers.get(IKUT.penumpang)?.n !== AKUN.me?.nama))) { kabari('lepas', IKUT.penumpang); IKUT.penumpang = ''; }
  if (IKUT.pr) {
    const s = IKUT.pr.k === IKUT.k && supir(IKUT.pr.nama); if (!s) turunBonceng(true);
    else { P.pos.set(s.x, s.y, s.z); Object.assign(P, { heading: s.h, speed: 0, vy: 0, kx: 0, kz: 0, grounded: true }); boncengi(player, s, dt); emotePose(player, dt); }
  }
  for (const pr of MP.peers.values()) { const s = pr.n && supir(pr.n); if (!s) continue; pr.x = pr.dx = pr.tx = s.x; pr.z = pr.dz = pr.tz = s.z; pr.y = pr.dy = pr.ty = s.y; pr.h = pr.th = s.h; pr.spd = Math.abs(s.spd); pr.c.group.visible = s.g.visible; if (s.g.visible) boncengi(pr.c, s, dt); }
}
const mpDekat = () => { for (const pr of MP.peers.values()) if (Math.hypot(pr.tx - P.pos.x, pr.tz - P.pos.z) < DEKAT) return true; return false; };
function doEmote(k) {
  if (!started || paused() || clock.elapsedTime - MP.sentEmote < 1) return;
  MP.sentEmote = clock.elapsedTime; showEmote(player, k); MISI.emote(k);
  if (MP.siap && mpDekat()) MP.ch.send({ type: 'broadcast', event: 'e', payload: { k } });
}
document.querySelectorAll('#emotes button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.stopPropagation(); doEmote(+b.dataset.e); $('emotes').classList.remove('buka'); }));
$('btnEmote').addEventListener('pointerdown', (e) => { e.stopPropagation(); $('emotes').classList.toggle('buka'); });
addEventListener('keydown', (e) => { const k = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (k >= 0 && !DLG.on) doEmote(k); });
function mpUpdate(dt) {
  if (MP.siap && !OJEK.on && !TOKO.inside && !MALL.inside && !RUMAH.inside) {
    MP.kirimT += dt; const h = P.onBike ? bike.heading : P.heading, y = P.onBike ? bike.pos.y : P.pos.y, b = P.onBike ? KODE.indexOf(bike.k) + 1 : 0;
    const x = +P.pos.x.toFixed(2), z = +P.pos.z.toFixed(2), n = IKUT.pr?.nama, key = n || `${x},${z},${y.toFixed(2)},${h.toFixed(2)},${b}`; // dibonceng: cukup kirim nama pengendaranya
    if (MP.kirimT > JARANG || (MP.kirimT > 0.5 && key !== MP.last && mpDekat())) {
      MP.kirimT = 0; MP.last = key;
      MP.ch.send({ type: 'broadcast', event: 's', payload: { x, z, y: +y.toFixed(2), h: +h.toFixed(3), s: +(P.onBike ? Math.abs(bike.speed) : P.speed).toFixed(1), b, n, rk: P.onBike ? rakitku(bike.k) : undefined, eq: AKUN.pakai(), rp: kode(AKUN.rupa()) } });
    }
  }
  const now = performance.now(), k = Math.min(1, 8 * dt);
  for (const [id, pr] of MP.peers) {
    if (now - pr.seen > JARANG * 3000) { mpDrop(id); continue; }
    if (pr.n && supir(pr.n)) { if (pr.bike) { scene.remove(pr.bike); pr.bike = null; } continue; } // dibonceng: digambar sesudah pengendaranya
    if (Math.hypot(pr.tx - pr.x, pr.tz - pr.z) > 40) { pr.x = pr.dx = pr.tx; pr.z = pr.dz = pr.tz; pr.y = pr.dy = pr.ty; }
    pr.u = Math.min(1, pr.u + dt / 0.55); pr.x = lerp(pr.dx, pr.tx, pr.u); pr.z = lerp(pr.dz, pr.tz, pr.u); pr.y = lerp(pr.dy, pr.ty, pr.u); pr.h = angLerp(pr.h, pr.th, k); // rata di antara dua kiriman
    if (now - pr.seen > 1100) pr.spd = 0; // tidak ada kabar gerak lagi: dia berhenti
    const far = Math.hypot(pr.x - P.pos.x, pr.z - P.pos.z) > 140, g = pr.c.group; g.visible = !far;
    if (pr.onBike) {
      if (pr.bike && pr.bikeK !== pr.k) { scene.remove(pr.bike); pr.bike = null; }
      if (!pr.bike) { pr.bike = JENIS[pr.k].buat('#5b8fd0', pr.isi); pr.bikeK = pr.k; scene.add(pr.bike); }
      g.visible = !far && !JENIS[pr.k].tutup; if (!far) { pr.bike.userData.gerak?.(dt, pr.spd, true); jalankan(pr.bike, dt, pr.spd, pr.h); }
      pr.bike.visible = !far; pr.bike.position.set(pr.x, pr.y, pr.z); pr.bike.rotation.set(0, pr.h, 0);
      dudukkan(g, pr.x, pr.y, pr.z, pr.h, JENIS[pr.k].duduk || [0, 0]); const kk = tumpu(pr.bike, pr.k, pr.spd, dt); pr.bike.rotateZ(-MIRING * kk); g.rotateZ(-MIRING * kk);
      if (!far) animChar(pr.c, 0, dt, 'ride', JENIS[pr.k].naik?.supir, pr.bike?.userData.fase, pr.bike?.userData.jalan, kk);
    } else {
      if (pr.bike) { scene.remove(pr.bike); pr.bike = null; }
      const air = LANDMARK.kolam(pr.x, pr.z); if (!far && air && pr.y < air.y + 0.06) { renang(pr.c, pr.x, air.y, pr.z, pr.h, pr.spd, dt); continue; }
      g.position.set(pr.x, pr.y, pr.z); g.rotation.set(0, pr.h, 0);
      if (!far) animChar(pr.c, pr.spd, dt);
    }
    if (!far) { emotePose(pr.c, dt); }
  }
}

/* ---------------- greeting: Q / SAPA ---------------- */
function sapa() {
  if (!started || paused() || DLG.on) return; doEmote(0); HIDUP.sapa();
  for (const n of npcs) if (n.x != null && n.c.group.visible && Math.hypot(n.x - P.pos.x, n.z - P.pos.z) < 6) { n.hi = 2.8; setTimeout(() => showEmote(n.c, Math.random() < 0.6 ? 0 : 2), 350 + Math.random() * 300); }
}
addEventListener('keydown', (e) => { if (e.code === 'KeyQ' && !e.repeat) sapa(); });
$('btnSapa').addEventListener('pointerdown', (e) => { e.stopPropagation(); sapa(); });

/* ---------------- the rest of the city + shops ---------------- */
LANDMARK = createLandmark({ wallMat: wallMatV, scene, canvasTex, lam, trunkGeo, leafGeo, trunkMat, leafMats, roads: () => MAP.roads });
{ // walls of a hand-built landmark inside the core (kota.js only draws them into its own tiles): blue = site, red = wall
  gctx.fillStyle = '#000'; gctx.fillRect(-1e4, -1e4, 2e4, 2e4); gctx.fillStyle = '#00f'; for (const a of AREA_STASIUN) { gctx.beginPath(); polyPath(gctx, a.p); gctx.fill(); }
  for (const { p, h } of LANDMARK.solid) if (AREA_STASIUN.some((a) => p[0] > a.x0 - 2 && p[0] < a.x1 + 2 && p[1] > a.z0 - 2 && p[1] < a.z1 + 2)) { gctx.fillStyle = `rgb(255,${Math.min(255, Math.round(h * 4))},0)`; gctx.beginPath(); polyPath(gctx, p); gctx.fill(); }
  const d = gctx.getImageData(0, 0, GW, GH).data;
  for (let i = 0; i < OCC.length; i++) { const r = d[i * 4]; if (r + d[i * 4 + 2] < 128) continue; OCC[i] = r >= 128 ? 1 : 0; HGT[i] = r >= 128 ? Math.min(255, Math.round(d[i * 4 + 1] * 255 / r)) : 0; }
}
const buka = (x, z) => onRoad(x, z, 0.02) || tanpaTepi(x, z); // no kerb here: the mouth of a junction, of any road in the whole city
KOTA = createKota({ landmark: LANDMARK, kansteen, matTepi, buka, THREE, scene, GeoBuf, addStrip, offsetLine, shapeGeo, lam, toOsm, toGame, crop: MAP.crop, airInti: MAP.water, IMG_FROM_GAME, CLS_W, trunkGeo, leafGeo, trunkMat, WALLC, TILEC: TILE, FLATC: FLAT, PAV, pavR, koridor, pangkas, addRoof, gedung: GEDUNG, isShop, cleared: CLEAR, noRail, onewayHit,
  mats: { side: sideMat, serv: lam({ map: T.side, color: '#f0e4cc' }), minor: aspal(lam({ map: T.asphalt, color: '#fff2e0' })), major: aspal(lam({ map: T.asphalt })), dash: lam({ color: '#fff6dc' }), ballast: lam({ color: '#6a625a' }), rail: lam({ color: '#a0a0a0' }),
    bridge: lam({ color: '#d8d2c4', side: THREE.DoubleSide }), wall: wallMatV, roof: roofMatV, flat: flatMatV, grass: grassMat, pitch: lam({ map: T.grass, color: '#c8ffb0' }), field: lam({ map: T.grass, color: '#d6ff9a' }), leaf: leafMats[1], water: lam({ map: riverTex, emissive: '#10262a' }) },
  addRails: (list) => { REL.tambah(list); REL.gambar(); MAP.rails.push(...list); if (TRAIN) { const [x, z] = TRAIN.at(TRAIN.head), q = jalurKereta(sambung(MAP.train, list)); Object.assign(TRAIN, q); let bd = 1e9; for (let s = 0; s < q.L; s += 2) { const [a, b] = q.at(s), D = Math.hypot(a - x, b - z); if (D < bd) { bd = D; TRAIN.head = s; } } } }, diRel: REL.di, addRoads: (roads, names) => { MAP.core = MAP.roads.slice(); MAP.edge = MAP.core.filter((r) => { if (r.c >= 8) return false; for (let i = 0; i < r.p.length; i += 2) if (cellOf(r.p[i], r.p[i + 1]) < 0) return true; return false; }); MAP.names = names; for (const r of roads) { MAP.roads.push(r); hashRoad(r); } { const B = new GeoBuf(); for (const r of MAP.core) kansteen(B, r, r.p, buka); B.mesh(matTepi); } if (KOTA.base.river.length) MAP.river = KOTA.base.river; },
  addGraph: (v, e) => { for (const q of v) GV.push(q); addEdges(e); } });
const BUKIT = createBukit({ scene, map: T.ground, lam: (o) => SUNGAI.lubang(lam(o)), trunkGeo, trunkMat, leafGeo, leafMat: leafMats[2], hijau: () => KOTA.green, freeAt, onRoad, larang: (x, z) => !LANDMARK.hutan(x, z) });
// jump to a place far away: wait for its buildings first, so nobody lands inside a wall
async function teleport(x, z, h = 0) {
  if (diAir()) { P.onBike = false; bike.speed = 0; bike.vx = bike.vz = 0; $('enterTxt').textContent = 'Naik'; } // no bank needed when leaving by teleport
  if (IKUT.pr) turunBonceng(true); if (P.onBike) toggleBike();
  await KOTA.settle(x, z);
  P.pos.set(x, bukit(x, z), z); collide(P.pos, 0.4); P.heading = cam.yaw = h; P.kx = P.kz = P.vy = 0; P.last = null; MP.kirimT = 99; releaseInput();
}
function findBld(x, z) { // core footprint, else a streamed one
  const [u, v] = toImg(x, z); if (u < 0 || v < 0 || u >= GW || v >= GH) return KOTA.bldAt(x, z);
  let best = null, bd = 25; for (const b of BLD) { if (b.cut) continue; const d = Math.hypot(b.cx - x, b.cz - z); if (d < bd) { bd = d; best = b; } } return best;
}
// a name board's wall in the hand-made centre: footprints there are adjusted at load, so follow the wall; none on landmarks
function wallAt(s) {
  const [x, z, nx, nz, w, y] = s, [u, v] = toImg(x, z); if (CLEAR.some((c) => x > c.x0 - 2.5 && x < c.x1 + 2.5 && z > c.z0 - 2.5 && z < c.z1 + 2.5) || LANDMARK.di(x, z)) return null; if (u < 0 || v < 0 || u >= GW || v >= GH) return s;
  let best = null, bd = 3.5;
  for (const b of BLD) {
    if (b.cut || Math.hypot(b.cx - x, b.cz - z) > 90) continue; const p = b.p, n = p.length;
    for (let i = 0; i < n; i += 2) {
      const ax = p[i], az = p[i + 1], bx = p[(i + 2) % n], bz = p[(i + 3) % n], L = Math.hypot(bx - ax, bz - az); if (L < 1.5) continue;
      const k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L), 0, 1), D = Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z), e = Math.abs((bz - az) / L * nx - (bx - ax) / L * nz);
      if (D < bd && e > 0.9) { bd = D; best = [b, ax + (bx - ax) * k + nx * 0.22, az + (bz - az) * k + nz * 0.22, L]; }
    }
  }
  if (!best || best[0].nm || best[0].lmk || w > best[3] + 0.6 || y + 0.7 > (best[0].h || 4) + 0.3) return null;
  return [best[1], best[2], nx, nz, w, y];
}
const nameKey = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
const TEMPAT = createTempat({ depan: LANDMARK.depan, THREE, scene, P, wallAt, freeAt, onRoad, heightAt, groundY, ringGeo: markerGeo, ringMat: markerCylMat, bisa: (p) => TOKO.bisa(p),
  onPintu: (p) => { if (paused() || DLG.on || MISI.sibuk() || P.onBike) return false; tokoBelum(p); return true; }, // riding past or running an errand never opens it
  taken: (p) => TOKO.shops.some((s) => Math.hypot(s.gx - p.gx, s.gz - p.gz) < 60 && (nameKey(p.name).includes(nameKey(s.name).slice(0, 10)) || Math.hypot(s.gx - p.gx, s.gz - p.gz) < 4)),
  onNear: (p) => { $('tpNear').classList.toggle('hidden', !p); if (p) { $('tpnName').textContent = `${CAT[p.cat][3]} ${p.name}`; $('tpnInfo').textContent = [CAT[p.cat][0], p.street, p.mine ? 'usulanmu' : p.sure ? '' : 'belum dicek'].filter(Boolean).join(' · '); const buka = TOKO.bisa(p); $('tpnBelum').classList.toggle('hidden', !buka); $('tpnMasuk').classList.toggle('hidden', !buka); $('tpnFix').textContent = buka ? 'Daftarkan toko ini' : 'Toko saya / salah?'; $('tpnMap').href = TEMPAT.gmaps(p); } } });
const TOKO = createToko({ mall: () => MALL, kopi: () => KOPI, daftar: (p) => PASANG.open(p, 'klaim'), tempat: TEMPAT, CAT, THREE, $, NET, scene, renderer, camera, P, cam, keys, stick, player, save, persist, esc, fmt, toast, say, sfx, lam, canvasTex, makeChar, animChar, applyLook, makeMarker, box, arrow, addBike, freeAt, groundY,
  latLonToGame, kerbFront, findBld, teleport, releaseInput, openMap, isTouch, running: () => runToggle, look: () => AKUN.pakai(), playerName: () => AKUN.nama(), cityReady: () => KOTA.ready, roadNameAt, merge, G, propMat, randomPerson, showEmote, emotePose, addSolid, WARGA });
SHOPS = () => TOKO.shops;
const KOPI = createKopi({ NET, $, esc, fmt, toast, sfx, AKUN, seragam });
const PASANG = createPasang({ AKUN, NET, onKirim: () => LAPAK?.cek(true), $, P, save, persist, toast, CAT, tempat: TEMPAT, latLonToGame, roadNameAt, teleport, releaseInput, inCity: (x, z) => KOTA.inCity(x, z),
  gameToLatLon: (x, z) => { const [ox, oz] = toOsm(x, z); return [GEO.lat0 - oz / GEO.kz, GEO.lon0 + ox / GEO.kx]; },
  buildings: (x, z, R) => [...BLD.filter((b) => !b.cut && Math.hypot(b.cx - x, b.cz - z) < R), ...(KOTA.ready ? KOTA.near(x, z, R).bld.filter((b) => Math.hypot(b.cx - x, b.cz - z) < R + 40) : [])] });
const MALL = createMall({ $, P, cam, keys, stick, lam, canvasTex, renderer, camera, toast, esc, TOKO, NET, scene, langit: skyGroup, atap: LANDMARK.atap, pintu: PINTU_MALL, makeChar, animChar, applyLook, look: () => AKUN.pakai(), WARGA, randomPerson, releaseInput, running: () => runToggle, sfx, sibuk: () => paused(true), ajukan: (l, u) => LAPAK.ajukan(l, u), lapak: () => LAPAK.buka(), perabot: () => RUMAH.bukaKios() });
const RUMAH = createRumah({ TEMBUS, aksi, THREE, $, P, cam, keys, stick, lam, canvasTex, renderer, camera, toast, big, esc, fmt, NET, AKUN, ask, sfx, merge, G, propMat, scene, solids, makeChar, animChar, applyLook, emotePose, showEmote, look: () => AKUN.pakai(), WARGA, releaseInput, running: () => runToggle });
LAPAK = createLapak({ $, NET, AKUN, MALL, TOKO, esc, fmt, toast, ask, save, persist, releaseInput });
IKLAN = createIklan({ $, THREE, P, NET, AKUN, esc, fmt, toast, lam, canvasTex, box, scene, groundY, addSolid, releaseInput, onKirim: () => LAPAK.cek(true) });
MALL.muat();
$('btnPasang').onclick = () => { $('cari').classList.add('hidden'); PASANG.open(); };
// a business that is not in the database yet: say so, then let the player look inside or register it
async function tokoBelum(p) {
  const v = await ask(p.name, 'Toko ini belum terdaftar di game, jadi daftar barang dan harganya belum ada. Kamu tetap bisa melihat ke dalam.', 'Lihat ke dalam', 'Tutup', 'Ini toko saya, daftarkan');
  if (v === 'lain') PASANG.open(p, 'klaim'); else if (v) TOKO.masuk(p);
}
const masukTempat = () => { if (TOKO.busy() || paused() || !TOKO.bisa(TEMPAT.near)) return false; if (P.onBike) toggleBike(); if (!P.onBike) TOKO.masuk(TEMPAT.near); return true; };
$('tpnMasuk').onclick = masukTempat;
$('tpnFix').onclick = () => { if (!TOKO.busy()) PASANG.open(TEMPAT.near?.mine ? null : TEMPAT.near); };
KOTA.load().catch((e) => console.warn('kota', e)).then(() => { bangunSungai([...MAP.water, ...KOTA.water]); LOAD.city = 0.6; LOAD.show(); return Promise.allSettled([TOKO.load(), KOTA.settle(AWAL[0], AWAL[1]).then(() => { if (!started) { P.pos.set(PINTU_AWAL[0], 0, PINTU_AWAL[1]); P.heading = AWAL[2]; } kotaAwal = true; }), TEMPAT.load().then(() => PASANG.restore()).catch((e) => console.warn('tempat', e))]); }).finally(() => { LOAD.city = 1; LOAD.show(); LOAD.done(); });

const PARTIKEL = createPartikel({ scene, camera, P, tanah: (x, z) => (heightAt(x, z) > 1 ? null : LANDMARK.kolam(x, z)?.y ?? (airAt(x, z) && !bridgeHalfWidth(x, z) ? MUKA : groundY(x, z))) });
const BAZAR = createBazar({ THREE, $, P, NET, TOKO, scene, merge, G, propMat, canvasTex, lam, solids, addSolid, groundY, makePerson, randomPerson, animChar, toast, mall: () => MALL });
const ACARA = createAcara({ THREE, scene, P, canvasTex, lam, merge, G, propMat, freeAt, onRoad, edgesNear, vx, vz, addSolid, solids, event: () => MISI.EVENT });
HIDUP = createHidup({ groundY, partikel: PARTIKEL, hias: () => ACARA.warna(), diRel: (x, z, m) => REL.di(x, z, m) || lantaiDermaga(x, z) !== null, THREE, scene, P, freeAt, lam, canvasTex, merge, G, propMat, crownGeo, MAP, KOTA: () => KOTA, BLD, LOT: CAFE_LOT, wallMat: wallMatV, gedMat: GEDUNG.wallMat, WIND, makeChar, randomPerson, animChar, emotePose, toast, sfx,
  places: (x, z, r) => (TEMPAT.ready ? TEMPAT.around(x, z, r) : []), shops: () => TOKO.shops, low: () => GFX.i > 1, bikeSpeed: () => (diAir() ? 0 : bike?.speed || 0), vehicles: () => [...cars, ...riders], clear: [...CLEAR, ...LANDMARK.area, ...BALIHO.map(([x, z]) => ({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1 }))] }); // papan iklan bebas dari umbul-umbul dan tiang

/* ---------------- vehicles to borrow, Dolan Mart, missions ---------------- */
let martSkip = false; // the shop does not reopen until the player has left the ring
const polisiMat = propMat(); const WAHANA = createWahana({ catat: (apa) => catatTemuan(apa), diRel: REL.di, bridgeHalfWidth, scene, P, bikes, addBike, edgesNear, agentPos, freeAt, onRoad, canvasTex, lam, addSolid, save, persist, big, toast, sfx, naik: () => (P.onBike ? bike : null) });
const catatTemuan = (apa) => { if (AKUN.me && 'punya' in AKUN.me && !AKUN.garasi().includes(apa)) NET?.temu(apa).then((a) => AKUN.perbarui(a)).catch((e) => console.warn('temuan', e)); }; // needs an account; costs and pays nothing
const POLISI = createPolisi({ THREE, scene, P, JENIS, G, mesh: (p) => new THREE.Mesh(merge(p), polisiMat), canvasTex, freeAt, onRoad, edgesNear, agentPos, groundY, makeChar, animChar, dudukkan, jalankan, tumpu, MIRING, toast, say, emotePose, showEmote,
  bike: () => bike, laju: () => (P.onBike ? Math.abs(bike.speed) : P.speed || 0), helm: pakaiHelm, sibuk: () => MISI.sibuk() || DLG.on, pinjam: (ya) => { player.pinjam = ya ? 'helm_pinjam' : null; applyLook(player, AKUN.pakai()); },
  teladan: () => { const baru = !AKUN.garasi().includes('teladan'); catatTemuan('teladan'); if (baru) big('Warga Teladan', 'Stempel dari Pak Pol. Tidak ada koinnya, cuma bangganya.', false, 3600); } });
const gantiRupa = (cb) => RUPA.buka({ cb });
const RUPA = createRupa({ TEMBUS, THREE, $, AKUN, BUSANA, NET, toast, sfx, animChar, renderer, applyLook, makeChar: () => makeChar(WARGA), releaseInput });
const MART = createMart({ applyLook, gantiRupa, TEMBUS, THREE, $, AKUN, BUSANA, NET, esc, fmt, toast, sfx, ask, animChar, renderer, makeChar: (o) => makeChar({ ...WARGA, ...o }), releaseInput, onTutup: () => { martSkip = true; } });
const RENANG = createRenang({ THREE, scene, P, sfx, toast, isTouch, kolam: (x, z) => LANDMARK?.kolam(x, z) });
{ const riak = RENANG.riak; RENANG.riak = (x, y, z, b) => { riak(x, y, z, b); PARTIKEL.cipratan(x, y + 0.05, z, b * 0.35); }; } // tiap riak perenang ikut memercik
const MISI = createMisi({ bazar: () => BAZAR.kartu(), keBazar: () => TOKO.guide(PUSAT), TEMBUS, rakitUlang, aksiLain: () => labelBonceng(), admin: () => !!LAPAK?.admin, pindahKe, isTouch, polisi: () => POLISI, panggil, collide, depan: LANDMARK.depan, kolamId: LANDMARK.kolamId, berenang: () => !!RENANG.di, diRel: REL.di, canvasTex, cam, toggleBike, seragam, bridgeHalfWidth, THREE, scene, P, $, AKUN, TOKO, NET, BUSANA, makePerson: makeChar, animChar, randomPerson, emotePose, showEmote, makeMarker, player, say, ask, toast, big, sfx, fmt, esc, kerbFront, freeAt, onRoad, edgesNear, agentPos, advance, roadNameAt, merge, G, propMat, BANDARA, JENIS, save, releaseInput, groundY, siapkan, bike: () => bike, paused, aksi, cine: () => CINE.on, tenant: () => MALL.tenant, pintuMall: () => ({ x: PINTU_MALL[0], z: PINTU_MALL[1] }) });

OJEK = createOjek({ $, P, cam, player, camera, scene, esc, toast, makeChar: () => makeChar(WARGA), applyLook, pakaian: () => applyLook(player, AKUN.pakai()), showEmote, emotePose, edgesNear, agentPos, advance, groundY, dudukkan, tumpu, diAir: () => diAir() || !!RENANG.di, sibuk: () => MISI.sibuk(), dikejar: () => POLISI.dikejar(), penanda: cineMarkers,
  terhalang: (x, z, h) => [...cars, ...riders].some((c) => { if (c.x == null) return false; const a = c.x - x, b = c.z - z, f = a * Math.sin(h) + b * Math.cos(h); return f > 0 && f < 8 && Math.abs(a * Math.cos(h) - b * Math.sin(h)) < 1.5; }),
  turun: async (x, z) => { await KOTA.settle(x, z); const [a, b] = titikBebas(...kerbFront(x, z)); await teleport(a, b); } });
HP = createHP({ $, NET, AKUN, esc, fmt, toast, ask, sfx, releaseInput, openMap, mulai: () => started, boleh: () => !paused() && !DLG.on, tempat: () => MISI.TEMPAT || [], posisi: () => P.pos, sambung: mpSambung, colek: mpColek, ojekBisa: () => (IKUT.pr ? 'Turun dulu dari boncengan temanmu.' : OJEK.bisa()), antar: (x, z, nama) => OJEK.antar(x, z, nama), bonceng: mintaBonceng });

/* ---------------- update loop ---------------- */
const clock = new THREE.Clock();
let gameMin = 8 * 60;
const tmpV = new THREE.Vector3();

// lalu lintas dan pejalan kaki; juga jalan saat pemain melihat kota dari atap mall
function jalanan(dt, hitTest) {
  const pindah = Math.hypot(P.pos.x - (npcs.px ?? 1e9), P.pos.z - (npcs.pz ?? 1e9)) > 40; npcs.px = P.pos.x; npcs.pz = P.pos.z; // teleported: the street there is already busy
  RAMBU.update(dt); LALIN.update(dt, pindah); mintaJalan(dt);
  for (const c of cars) {
    c.g.visible = c.x != null; if (c.x == null) continue;
    c.g.position.set(c.x, groundY(c.x, c.z) + (1 + Math.sin(clock.elapsedTime * 9 + c.spd * 9)) * 0.002 * Math.min(1, c.v / 4), c.z); c.ang = (c.ang ?? 0) + (clamp(-c.ac * 0.0055, -0.02, 0.025) - (c.ang ?? 0)) * Math.min(1, dt * 5); c.g.rotation.set(0, c.h, 0); sandar(c.g, c.x, c.z, c.h, 1); c.g.rotateX(c.ang); c.g.userData.gerak?.(dt, c.v, true); jalankan(c.g, dt, c.v, c.h);
    hitTest(c.x, c.z, c.h, c.hl, c.bw, c.v, 'mobil', c);
  }
  for (const r of riders) {
    r.g.visible = r.x != null; if (r.x == null) { r.c.group.visible = false; continue; }
    const h = r.h;
    r.g.position.set(r.x, groundY(r.x, r.z), r.z); r.g.rotation.set(0, h, 0); sandar(r.g, r.x, r.z, h); jalankan(r.g, dt, r.v, h); const kk = tumpu(r.g, r.k, r.v, dt); r.g.rotateZ(-MIRING * kk);
    const far = Math.hypot(r.x - P.pos.x, r.z - P.pos.z) > 95 && !terlihat(r.x, r.z);
    r.c.group.visible = !far;
    if (!far) {
      dudukkan(r.c.group, r.x, r.g.position.y, r.z, h, JENIS[r.k].duduk); sandar(r.c.group, r.x, r.z, h); r.c.group.rotateZ(-MIRING * kk);
      r.g.userData.gerak?.(dt, r.v, true); animChar(r.c, 0, dt, 'ride', JENIS[r.k].naik.supir, r.g.userData.fase, r.g.userData.jalan, kk);
    }
    hitTest(r.x, r.z, h, r.hl, r.hw, r.v, 'motor', r);
  }
  P.knock -= dt;
  // npcs
  // everyone on foot, for giving way and not walking through each other (pejalan.js)
  const orang = PEJALAN.orang; orang.length = 0; for (const n of npcs) if (n.x != null) orang.push({ x: n.x, z: n.z, r: 0.33, v: n.v || 0, h: n.h || 0, n });
  if (!TOKO.inside) {
    if (diAtasTanah(P.pos) < 2) { if (!P.onBike) orang.push({ x: P.pos.x, z: P.pos.z, r: 0.33, v: P.speed || 0, h: P.heading, aku: true }); else if (!JENIS[bike.k].air) { const q = []; bulatan(bike.pos.x, bike.pos.z, bike.heading, bike.u, Math.abs(bike.speed), q); for (const o of q) orang.push({ x: o.x, z: o.z, r: o.r + 0.33, v: o.v, h: bike.heading, aku: true }); } }
    for (const o of MISI?.orang?.() || []) orang.push({ ...o, r: 0.33, v: 0, h: 0 });
    for (const o of HIDUP.crew) if (o.c.group.visible) orang.push({ x: o.c.group.position.x, z: o.c.group.position.z, r: 0.33, v: 0, h: 0 });
    for (const p of MP.peers.values()) if (diAtasTanah(p) < 2 && !p.onBike) orang.push({ x: p.x, z: p.z, r: 0.33, v: p.spd || 0, h: p.h });
  }
  PEJALAN.pisah(dt);
  if (pindah) for (const n of npcs) { n.coba = 0; n.pernah = false; }
  for (const n of npcs) {
    if (n.x == null || Math.hypot(n.x - P.pos.x, n.z - P.pos.z) > PED.far) { // not placed yet, or left behind: start on a pavement near the player
      n.c.group.visible = false; n.coba -= dt; if (n.coba > 0) continue;
      n.coba = 0.8; const baru = !n.pernah || pindah; if (!PEJALAN.spawn(n, baru ? 4 : PED.r0, PED.r1, baru) || orang.some((o) => o.n !== n && Math.hypot(o.x - n.x, o.z - n.z) < 1.2)) { n.x = null; continue; } n.pernah = true; orang.push({ x: n.x, z: n.z, r: 0.33, v: 0, h: n.h || 0, n });
    }
    if (n.hi > 0 && !n.over) { // greeted: stops, turns to the player, waves back
      n.hi -= dt; n.h = angLerp(n.h, Math.atan2(P.pos.x - n.x, P.pos.z - n.z), Math.min(1, 7 * dt)); n.c.group.rotation.y = n.h; animChar(n.c, 0, dt); emotePose(n.c, dt); continue;
    }
    const v = PEJALAN.step(n, dt); if (n.x == null) { n.c.group.visible = false; continue; }
    const D = Math.hypot(n.x - P.pos.x, n.z - P.pos.z), far = D > 95 && !terlihat(n.x, n.z);
    n.c.group.visible = !far; if (far) continue;
    n.c.group.position.set(n.x, groundY(n.x, n.z), n.z); n.c.group.rotation.set(0, n.h, 0);
    animChar(n.c, v, dt); n.c.parts.head.rotation.y += n.look; emotePose(n.c, dt);
  }
}
function update(dt) {
  // input vector
  let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
  let iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y;
  ix = clamp(ix, -1, 1); iy = clamp(iy, -1, 1);
  if (DLG.on) ix = iy = 0;
  const mag = Math.min(1, Math.hypot(ix, iy));

  if (IKUT.pr) { if (clock.elapsedTime - cam.lastDrag > 1.2 && IKUT.pr.spd > 1) cam.yaw = angLerp(cam.yaw, IKUT.pr.h, 2.8 * dt); } // dibonceng teman: posisinya diatur mpUpdate
  else if (terbangKah()) terbang(dt, ix, iy); else if (diAir()) berlayar(dt, ix, iy);
  else if (P.onBike) {
    const thr = iy, V = JENIS[bike.k], helm = pakaiHelm() ? 1.05 : 1;
    if (thr > 0) bike.speed += thr * V.acc * helm * dt; else if (thr < 0) bike.speed += thr * (bike.speed > 0 ? V.brake : 8) * dt;
    bike.speed -= bike.speed * V.drag * dt; if (!thr) bike.speed -= Math.sign(bike.speed) * Math.min(Math.abs(bike.speed), 4 * dt);
    bike.speed = clamp(bike.speed, V.rev, V.max * helm);
    bike.setir = -ix * 0.42; const turn = ix * V.turn * clamp(Math.abs(bike.speed) / 5, 0, 1) * Math.sign(bike.speed || 1);
    bike.heading -= turn * dt;
    bike.lean = V.tutup || V.r > 1 ? 0 : lerp(bike.lean, -ix * clamp(bike.speed / 20, 0, 1) * 0.35, 6 * dt);
    bike.pos.x += Math.sin(bike.heading) * bike.speed * dt; bike.pos.z += Math.cos(bike.heading) * bike.speed * dt;
    if (P.kx || P.kz) { bike.pos.x += P.kx * dt; bike.pos.z += P.kz * dt; const k = Math.exp(-5 * dt); P.kx *= k; P.kz *= k; }
    const kena = tabrakBadan(bike); if (LANDMARK.kolam(bike.pos.x + Math.sin(bike.heading) * bike.u.hl * Math.sign(bike.speed), bike.pos.z + Math.cos(bike.heading) * bike.u.hl * Math.sign(bike.speed))) { bike.pos.x = P.pos.x; bike.pos.z = P.pos.z; bike.speed = 0; } // kendaraan berhenti di bibir kolam
    if (kena === 2 && Math.abs(bike.speed) > 6) bike.speed *= -0.3; else if (kena) bike.speed *= Math.exp(-(kena === 2 ? 6 : 1.2) * dt);
    { const y = bukit(bike.pos.x, bike.pos.z); if (Math.abs(bike.speed) > 1) bike.speed -= 9.8 * 0.45 * Math.sin(miring(bike.pos.x, bike.pos.z, bike.heading)) * dt; // tanjakan memperlambat, turunan mempercepat
      bike.pos.y = y + lerp(bike.pos.y - (bike.dasar ?? y), groundY(bike.pos.x, bike.pos.z) - y, 12 * dt); bike.dasar = y; }
    P.pos.copy(bike.pos); P.heading = bike.heading;
    // camera trails behind bike
    if (clock.elapsedTime - cam.lastDrag > 1.2 && Math.abs(bike.speed) > 1) cam.yaw = angLerp(cam.yaw, bike.heading, 2.8 * dt);
  } else {
    const run = keys.ShiftLeft || keys.ShiftRight || runToggle, air = RENANG.masuk();
    const spd = air ? RENANG.laju(run, mag > 0.08, dt) * Math.max(mag, 0.5) : mag > 0.08 ? (run ? 8.5 : 4.2) * Math.max(mag, 0.5) : 0;
    if (spd > 0) {
      const f = [Math.sin(cam.yaw), Math.cos(cam.yaw)], r = [-Math.cos(cam.yaw), Math.sin(cam.yaw)];
      const mx = f[0] * iy + r[0] * ix, mz = f[1] * iy + r[1] * ix;
      const want = Math.atan2(mx, mz);
      P.heading = angLerp(P.heading, want, (air ? 4 : 12) * dt);
      P.pos.x += Math.sin(want) * spd * dt; P.pos.z += Math.cos(want) * spd * dt;
      if (clock.elapsedTime - cam.lastDrag > 2 && iy > 0.3) cam.yaw = angLerp(cam.yaw, P.heading, 0.9 * dt);
    }
    P.speed = lerp(P.speed, spd, (air ? 4 : 10) * dt);
    if (P.kx || P.kz) { P.pos.x += P.kx * dt; P.pos.z += P.kz * dt; const k = Math.exp(-(P.grounded ? 5 : 0.8) * dt); P.kx *= k; P.kz *= k; if (Math.hypot(P.kx, P.kz) < 0.05) P.kx = P.kz = 0; }
    if (diAtasTanah(P.pos) < 1.5) for (const o of PEJALAN.orang) { // people are solid: the player slides around them
      if (o.aku || o.ikut) continue; const dx = P.pos.x - o.x, dz = P.pos.z - o.z, D = Math.hypot(dx, dz), m = 0.66; if (D < m && D > 1e-4) { P.pos.x = o.x + dx / D * m; P.pos.z = o.z + dz / D * m; }
    }
    collide(P.pos, 0.4);
    // hint when standing next to a bike
    const nb = nearestBike(2.6);
    if (nb && !IKUT.pr && !P.bikeHint) { P.bikeHint = true; const w = JENIS[nb.k].nama; toast(isTouch ? `Tekan tombol Naik untuk naik ${w}` : `Tekan F untuk naik ${w}`, 1800); }
    if (!nearestBike(4)) P.bikeHint = false;
    { const t = IKUT.pr ? 'Turun' : motorku() && !nearestBike(3) ? 'Panggil' : 'Naik'; if ($('enterTxt').textContent !== t) $('enterTxt').textContent = t; }
    const gy = groundY(P.pos.x, P.pos.z);
    if (P.grounded && P.vy <= 0 && P.pos.y - gy < 0.6) P.pos.y = gy; // menuruni lereng: kaki tetap di tanah
    P.vy -= 18 * dt; P.pos.y += P.vy * dt;
    if (P.pos.y <= gy) { P.pos.y = gy; P.vy = 0; P.grounded = true; }
  }

  // traffic: cars + motorbike riders follow the real street graph
  const tgt = P.onBike ? bike.pos : P.pos, tu = P.onBike ? { hl: bike.u.hl, hw: bike.u.bw } : { hl: 0.4, hw: 0.4 }, ox = P.onBike ? Math.sin(bike.heading) * bike.u.mid : 0, oz = P.onBike ? Math.cos(bike.heading) * bike.u.mid : 0; // ox, oz: from the vehicle's own point to its middle
  const hitTest = (cx, cz, h, hl, hw, spd, name, a) => { // vehicle-local box test (h = heading, hl/hw = half length/width)
    if (IKUT.pr || diAtasTanah(tgt) > 3 || diAir()) return; // flying above the traffic, or on the river below it
    const s = Math.sin(h), c = Math.cos(h), dx = tgt.x + ox - cx, dz = tgt.z + oz - cz;
    const ahead = dx * s + dz * c, side = dx * c - dz * s;                  // ahead > 0: in front of the vehicle
    if (P.onBike && name !== 'kereta') { // two turned boxes: apart as soon as one of their four sides has a gap between them
      const ps = Math.sin(bike.heading), pc = Math.cos(bike.heading), qs = Math.abs(s * pc - c * ps), qc = Math.abs(s * ps + c * pc); let m = 1e9, nx = 0, nz = 0;
      for (const [x, z, r] of [[s, c, hl + tu.hl * qc + tu.hw * qs], [c, -s, hw + tu.hl * qs + tu.hw * qc], [ps, pc, tu.hl + hl * qc + hw * qs], [pc, -ps, tu.hw + hl * qs + hw * qc]]) {
        const d = dx * x + dz * z, k = r - Math.abs(d); if (k <= 0) return; if (k < m) { m = k; nx = d < 0 ? -x : x; nz = d < 0 ? -z : z; }
      }
      const maju = nx * ps + nz * pc, dekati = Math.max(0, -bike.speed * maju); // n points from the other vehicle to the player; dekati = how fast the player drives into it
      if (tu.hl * tu.hw > 2.5 * hl * hw) { // the lighter one gives way: pushed out, and aside when it is in front
        const g = Math.abs(maju) > 0.5 ? (dx * pc - dz * ps > 0 ? -3 : 3) * dt : 0; if (LALIN.dorong(a, pc * g - nx * m, -ps * g - nz * m)) { bike.speed *= Math.exp(-dt); return; }
      }
      const depan = Math.abs(maju) > 0.8, pelan = m < 0.45 && !depan, d = pelan ? Math.min(m, Math.max(2.5, dekati) * dt) : m; tgt.x += nx * d; tgt.z += nz * d;
      if (depan) { if (dekati) bike.speed *= 0.2; } else if (!pelan && spd >= 1.5) bump(s * 1.5 + nx * 3, c * 1.5 + nz * 3, `Permisi, ada ${name} lewat!`);
      return;
    }
    const q = P.onBike ? h - bike.heading : 0, qs = Math.abs(Math.sin(q)), qc = Math.abs(Math.cos(q)), ta = tu.hl * qc + tu.hw * qs, tr = tu.hl * qs + tu.hw * qc; // the player's own size along and across this vehicle
    if (Math.abs(ahead) > hl + ta || Math.abs(side) > hw + tr) return;
    if (P.onBike && hl + ta - Math.abs(ahead) < hw + tr - Math.abs(side)) { const na = (Math.sign(ahead) || 1) * (hl + ta); tgt.x = cx + s * na + c * side - ox; tgt.z = cz + c * na - s * side - oz; }
    const hard = ahead > hl * 0.45 && Math.abs(side) < hw * 0.9;           // hit by the nose = ketabrak
    const sg = Math.sign(side) || 1, ns = sg * (hw + tr);                   // push out sideways
    tgt.x = cx + s * ahead + c * ns - ox; tgt.z = cz + c * ahead - s * ns - oz;
    if (spd < 1.5) return;
    const fx = s, fz = c, sx = c * sg, sz = -s * sg;
    bump(fx * (hard ? 3 : 1.5) + sx * 3, fz * (hard ? 3 : 1.5) + sz * 3, name === 'kereta' ? 'Awas, ada kereta!' : `Permisi, ada ${name} lewat!`);
  };
  jalanan(dt, hitTest);

  updatePlaces();
  martMarker.icon.position.y = 2.6 + Math.sin(clock.elapsedTime * 3 + 1) * 0.15;
  { const di = Math.hypot(SPOT.mart[0] - P.pos.x, SPOT.mart[1] - P.pos.z) < 1.4; if (di && !martSkip && !P.onBike && !DLG.on) MART.buka(); if (!di) martSkip = false; }
  mallMarker.icon.position.y = 2.6 + Math.sin(clock.elapsedTime * 3 + 2) * 0.15; if (!DLG.on) MALL.update();
  updateTrain(dt, hitTest);
  RENANG.update(dt); WAHANA.update(dt); MISI.update(dt); POLISI.update(dt);
  TOKO.update(dt); RUMAH.update(dt);

  // clock
  gameMin = (gameMin + dt) % 1440;
  $('clock').textContent = `${String(Math.floor(gameMin / 60)).padStart(2, '0')}:${String(Math.floor(gameMin % 60)).padStart(2, '0')}`;
}

/* lampu depan: cahaya di aspal untuk kendaraan yang jalan di sekitar pemain */
const SOROT = createSorot({ THREE, scene, canvasTex, tanah: groundY });
function sorotan() {
  const m = MALAM.value = clamp((HIDUP.night - 0.25) / 0.4, 0, 1); SOROT.mulai();
  if (m > 0) {
    const t = (k, x, z, h) => { if (Math.hypot(x - P.pos.x, z - P.pos.z) < 110 && !JENIS[k].air && !JENIS[k].terbang && k !== 'kuda') { const u = UKUR(k); SOROT.tambah(x, z, h, u.mid + u.hl, u.hw > 0.62 && k !== 'becak' && k !== 'roda3'); } };
    if (P.onBike) t(bike.k, bike.pos.x, bike.pos.z, bike.heading);
    for (const c of cars) if (c.x != null && c.g.visible) t(c.k, c.x, c.z, c.h); for (const r of riders) if (r.x != null && r.g.visible) t(r.k, r.x, r.z, r.h);
    for (const [, pr] of MP.peers) if (pr.onBike && pr.bike) t(pr.k, pr.x, pr.z, pr.h);
  }
  SOROT.selesai(m);
}

let HOLE = 1.9;
function place(dt) {
  // player visuals
  if (!IKUT.pr) player.group.position.copy(P.pos);
  IKLAN?.update(!paused() && !DLG.on);
  playerMarker.visible = !arrow.visible && !MART.open && !CINE.on;
  playerMarker.position.y = (player.emote ? 3.0 : 2.55) + Math.sin(performance.now() * 0.004) * 0.08;
  playerMarker.rotation.y += dt * 2;
  player.group.visible = !(P.onBike && JENIS[bike.k].tutup);
  if (P.onBike) {
    dudukkan(player.group, bike.pos.x, bike.pos.y, bike.pos.z, bike.heading, JENIS[bike.k].duduk || [0, 0]); if (!terbangKah()) sandar(player.group, bike.pos.x, bike.pos.z, bike.heading, JENIS[bike.k].r > 1 ? 1 : 0); const kk = tumpu(bike.group, bike.k, bike.speed, dt); player.group.rotateZ(bike.lean - MIRING * kk);
    animChar(player, 0, dt, 'ride', JENIS[bike.k].naik?.supir, bike.group.userData.fase, bike.group.userData.jalan, kk);
  } else if (!IKUT.pr) {
    if (RENANG.di) renang(player, P.pos.x, RENANG.di.y, P.pos.z, P.heading, P.speed, dt);
    else { player.group.rotation.set(0, P.heading, 0);
      animChar(player, P.speed, P.grounded ? dt : 0); // the stride waits while airborne
      lompat(player, dt, !P.grounded, P.vy, P.speed);
      if (player.tendang > 0) { player.tendang -= dt; const q = 1 - player.tendang / 0.5; player.parts.legR.rotation.x = q < 0.3 ? q * 2.6 : -1.25 * Math.sin((q - 0.3) / 0.7 * Math.PI) + 0.78 * Math.max(0, 1 - (q - 0.3) * 6); } } // menendang bola: misi.js
  }
  emotePose(player, dt);
  BUSANA.update(dt, clock.elapsedTime);
  for (const b of bikes) {
    if (b.kosong) continue; const dipakai = P.onBike && b === bike; if (!dipakai && b.jalanN !== jalanN && !JENIS[b.k].air && !JENIS[b.k].terbang) { b.pos.y = groundY(b.pos.x, b.pos.z); b.jalanN = jalanN; } b.group.position.copy(b.pos); b.group.rotation.set(0, b.heading, 0); if (b.pos.y - bukit(b.pos.x, b.pos.z) < 0.6) sandar(b.group, b.pos.x, b.pos.z, b.heading, JENIS[b.k].r > 1 ? 1 : 0); if (b.angguk) b.group.rotateX(b.angguk); b.group.rotateZ(b.lean - (b.group.userData.sandar || 0) - (dipakai ? MIRING * (b.group.userData.tumpu || 0) : 0));
    if (b.group.userData.gerak && Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) < 170) b.group.userData.gerak(dt, b.speed, dipakai);
    if (dipakai || b.group.userData.jalan) jalankan(b.group, dt, b.speed, b.heading, { nyala: dipakai ? 1 : 0, setir: dipakai ? b.setir || 0 : 0 });
  }

  // camera
  let kolong = 0; if (diAir()) for (const s of [-14, -7, 0, 7, 14]) if (bridgeHalfWidth(P.pos.x + Math.sin(cam.yaw) * s, P.pos.z + Math.cos(cam.yaw) * s)) kolong = 1;
  cam.kolong = lerp(cam.kolong || 0, kolong, Math.min(1, 3 * dt)); // under a bridge the camera comes down to the water too
  if (cam.pitch < 0.3 && P.speed > 1) cam.pitch = Math.min(0.3, cam.pitch + 0.9 * dt); // mulai jalan: pandangan turun lagi
  const dongak = Math.max(0, 0.2 - cam.pitch); // digeser terus ke atas: kamera mendekat lalu menengadah, supaya menara dan gapura kelihatan utuh
  const dist = (1 - 0.6 * Math.min(1, dongak / 0.4)) * (P.onBike ? lerp(Math.max(cam.dist, terbangKah() ? 34 : JENIS[bike.k].r > 1 ? 27 : 24), 10, cam.kolong) : cam.dist), tunduk = lerp(Math.max(0.2, cam.pitch), 0.07, cam.kolong);
  const target = tmpV.set(P.pos.x, P.pos.y + 1.2, P.pos.z), cp = Math.cos(tunduk);
  const want = new THREE.Vector3(target.x - Math.sin(cam.yaw) * dist * cp, target.y + Math.sin(tunduk) * dist, target.z - Math.cos(cam.yaw) * dist * cp);
  if (P.pos.x < -3250) for (let i = 2; i <= 10; i++) { const t = i / 10, y = bukit(lerp(target.x, want.x, t), lerp(target.z, want.z, t)) + 0.9; if (lerp(target.y, want.y, t) < y) want.y = target.y + (y - target.y) / t; } // punggung bukit di belakang pemain: kamera naik
  camera.position.lerp(want, Math.min(1, 14 * dt));
  camera.lookAt(target); if (dongak) camera.rotateX(dongak * 1.1);
  { // wide hole only when a building really stands in between
    let hid = false; for (let i = 1; i < 14 && !hid; i++) { const t = i / 14, x = lerp(target.x, camera.position.x, t), z = lerp(target.z, camera.position.z, t); if (heightAt(x, z) + bukit(x, z) + 1.6 > lerp(target.y, camera.position.y, t)) hid = true; }
    HOLE = lerp(HOLE, hid ? 4.4 : 1.9, Math.min(1, 5 * dt)); TEMBUS.value.set(P.pos.x, P.pos.y + 1.1, P.pos.z, started && !CINE.on && !OJEK.on ? HOLE : 0);
  } sunAt(P.pos.x, P.pos.z);
}

let areaT = 0, areaLast = '';
const KOORDINAT = new URLSearchParams(location.search).has('koordinat'); // ?koordinat: posisi untuk menulis misi (MISI.md)
function areaName() {
  const x = P.pos.x, z = P.pos.z;
  if (diAir()) return 'KALI BRANTAS';
  if (Math.hypot(x - CAFE.x, z - CAFE.z) < 18) return 'TEXTURE COFFEE';
  if (Math.hypot(x - SPOT.mart[0], z - SPOT.mart[1]) < 9) return 'DOLAN MART';
  if (x > BANDARA.x0 - 15 && x < BANDARA.x1 + 10 && z > BANDARA.z0 - 10 && z < BANDARA.z1 + 10) return 'BANDARA GUDANG GARAM';
  { const n = LANDMARK.nama(x, z); if (n) return n; }
  let best = null, bd = 1e9;
  for (const l of MAP.lm) { if (l.id === 'texture') continue; const d = Math.hypot(l.x - x, l.z - z); if (d < l.r && d < bd) { bd = d; best = l; } }
  if (best) return best.id === 'plaza' ? 'PLAZA' : best.name;
  return `${(roadAt(x, z, 20) || 'GANG KAMPUNG').toUpperCase()} · ${districtAt(x, z)}`;
}
// behind the title: a slow look at the station front
function titleCam() {
  const [x, z, h] = MUKA_STASIUN(0, 0), a = h - 0.1 + Math.sin(clock.elapsedTime * 0.12) * 0.18, tall = camera.aspect < 1, d = tall ? 27 : 21, y = tall ? 9.5 : 5.4, off = tall ? 0 : -Math.min(4.6, 2.9 * camera.aspect);
  camera.position.set(x + Math.sin(a) * d, y, z + Math.cos(a) * d); camera.lookAt(x + Math.cos(a) * off, tall ? -2.2 : 2.4, z - Math.sin(a) * off);
}
function quality(ms) { // average real frame time over 90 frames; too slow = one step simpler
  if (ms > 250 || document.hidden) { GFX.t = GFX.n = 0; return; }
  GFX.t += ms; if (++GFX.n < 90) return; const avg = GFX.t / GFX.n; GFX.t = GFX.n = 0;
  if (avg > 31 && GFX.i < GFX.steps.length - 1) { GFX.i++; dir.castShadow = !!GFX.steps[GFX.i][1]; resize(); }
}
function loop() {
  { const now = performance.now(); if (started && GFX.last) quality(now - GFX.last); GFX.last = now; }
  const dt = Math.min(0.05, clock.getDelta());
  if (started || kotaAwal) { KOTA.update(P.pos.x, P.pos.z); LANDMARK.siap = KOTA.ready; LANDMARK.update(dt, P.pos.x, P.pos.z); if (!TOKO.inside) TEMPAT.update(); }
  if (P.last && KOTA.ready && !KOTA.inCity(P.pos.x, P.pos.z)) { // city limits
    if (P.onBike) { bike.pos.set(P.last[0], bike.pos.y, P.last[1]); bike.speed = 0; } P.pos.x = P.last[0]; P.pos.z = P.last[1]; toast('Ini batas Kota Kediri. Putar balik, ya.');
  } else P.last = [P.pos.x, P.pos.z];
  groundMesh.position.set(Math.round(P.pos.x / 5) * 5 - groundMesh.userData.x, 0, Math.round(P.pos.z / 5) * 5 - groundMesh.userData.z); BUKIT.update(P.pos.x, P.pos.z, KOTA.ready, dt); groundMesh.visible = !BUKIT.aktif; skyGroup.userData.dekat.visible = P.pos.x > -3050; for (const [t, x, z] of SUNGAI.topeng || []) t.visible = Math.hypot(x - P.pos.x, z - P.pos.z) < 130; // topengnya tembus bukit, jadi hanya saat dekat
  if (!paused()) update(dt); else if (POLISI.dikejar() && (TOKO.inside || MALL.inside || MART.open)) POLISI.ngopi();
  if (AKUN.garasi().includes('kuda')) WAHANA.ingat();
  place(paused() && !CINE.on ? 0 : dt);
  if (CINE.on) cineUpdate(dt); else if (!started) titleCam();
  if (OJEK.on) { jalanan(dt, () => {}); playerMarker.visible = false; } OJEK.update(dt); mpUpdate(dt); mpBonceng(dt);
  CAHAYA.uWaktu.value += dt; CAHAYA.hemat = GFX.i > 1; CAHAYA.uHujan.value = PARTIKEL.cuaca(); LANGIT.update(dt); // sebelum HIDUP: lampu kota membaca CAHAYA.uMalam
  TOKO.idle(dt); if (!TOKO.inside && (!MALL.inside || MALL.diAtap) && !MART.open && !RUMAH.inside) HIDUP.update(dt);
  ACARA.update(dt, MALAM.value); BAZAR.update(dt, !paused() && !DLG.on); sorotan();
  if (MALL.diAtap) { PARTIKEL.update(dt, 0, 1); jalanan(dt, () => {}); updateTrain(dt, () => {}); player.group.visible = playerMarker.visible = false; TEMBUS.value.w = 0; } // dari atap mall kota di bawah tetap hidup
  riverTex.offset.y -= dt * 0.05; // Brantas flows north
  skyGroup.position.set(camera.position.x, bukit(camera.position.x, camera.position.z), camera.position.z);
  if (mapOpen()) drawMap();
  if ((areaT -= dt) < 0) { areaT = 0.4; const a = areaName() + (KOORDINAT ? ` · [${P.pos.x.toFixed(1)}, ${P.pos.z.toFixed(1)}]` : ''); if (a !== areaLast) { areaLast = a; $('areaName').textContent = a; } }
  if (RUPA.open) RUPA.render(dt); // the character screen covers everything
  else if (RUMAH.inside) RUMAH.render(dt); // di rumah: hanya ruangannya yang digambar
  else if (TOKO.inside) TOKO.render(dt); // indoors: only the shop is drawn
  else if (MALL.inside) MALL.render(dt); // di mall: hanya mall yang digambar
  else if (MART.open) MART.render(dt); // the shop covers the whole screen: draw only the preview
  else {
    const V = P.onBike && !CINE.on ? JENIS[bike.k] : null; PARTIKEL.update(dt, V ? Math.abs(bike.speed) : 0, V ? Math.min(V.max, V.acc / V.drag) : 1);
    const f = fovDasar + (CINE.on ? 0 : PARTIKEL.fov()); if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
  }
  if (started && !MART.open && !TOKO.inside && !MALL.inside && !RUMAH.inside) drawRadar();
  requestAnimationFrame(loop);
}
AKUN_SIAP = Promise.race([AKUN.muat(), new Promise((r) => setTimeout(r, 4000))]);
// initial camera
camera.position.set(20, 14, -20); camera.lookAt(20, 2, 10);
updateHUD();
loop();
// debug handle (handy for QA in a background tab)
window.__dolan = { BAZAR, IKUT, IKLAN, HP, OJEK, CAHAYA, PARTIKEL, hujan: PARTIKEL.hujan, BUKIT, bukit, ACARA, RUMAH, POLISI, panggil, RUPA, rombak, opsi, kode, dariKode, RAMBU, groundY, MALL, LAPAK, PAV, onRoad, vx, vz, solids, BLD, JENIS, SUNGAI, REL, TRAIN, bridgeHalfWidth, tepiAman, kerbFront, airAt, wallAt, LANDMARK, GEDUNG, PASANG, BLD, HIDUP, setMin: (v) => { gameMin = v; }, DLG, TOKO_: TOKO, GFX, TEMBUS, CINE, camera, renderer, scene, AWAL, MAP, get OCC() { return OCC; }, cellOf, EDGES, PLACES, TRAIN, NAMED, toGame, toOsm, heightAt, freeAt, openMap, cars, areaName, roadNameAt, P, get bike() { return bike; }, bikes, riders, npcs, cam, save, keys, playCutscene, toggleBike, AKUN, MART, MISI, WAHANA, BUSANA, siapkan, tahan, SPOT, applyLook, player, MP, say, KOTA, TOKO, TEMPAT, heightAt, collide, edgesNear, onRoad, PEJALAN, LALIN, UKUR, makeChar, randomPerson, animChar, WARGA,
  step(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) { if (!paused()) update(dt); place(dt); } renderer.render(scene, camera); drawRadar(); } };
