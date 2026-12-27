/* =========================================================
   Dolan Kediri - gerak: cara orang berjalan, berlari, berdiri, dan duduk di kendaraan.
   Jalan dan lari memakai kurva sudut sendi satu siklus langkah (0 = tumit menyentuh tanah), dicampur menurut kecepatan;
   tinggi panggul mengikuti kaki yang menapak. Duduk memakai IK: tangan sampai ke stang, telapak sampai ke pijakan.
   ========================================================= */
import * as THREE from 'three';
import { mentas } from './renang.js?v=1.13.0';
const { PI, sin, cos, min, max, abs, sqrt, floor, exp } = Math, R = PI / 180, T2 = PI * 2;
const clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, halus = (t) => t * t * (3 - 2 * t);

/* sudut sendi tiap 10% siklus, derajat. pinggul + = paha ke depan, lutut + = menekuk, kaki + = ujung kaki naik */
const JALAN = { h: [28, 24, 16, 6, -4, -11, -6, 12, 26, 31], k: [4, 14, 14, 8, 5, 12, 36, 60, 48, 18], a: [1, -5, 2, 6, 9, 4, -16, -6, 2, 3], lepas: 0.6 };
const JOGING = { h: [34, 28, 14, -2, -12, -4, 16, 36, 46, 43], k: [16, 36, 34, 20, 20, 50, 82, 88, 62, 28], a: [4, 16, 20, 4, -22, -12, -2, 3, 5, 6], lepas: 0.38 };
const SPRIN = { h: [38, 24, 4, -16, -14, 10, 44, 66, 68, 54], k: [22, 34, 26, 16, 40, 86, 112, 104, 66, 32], a: [0, 13, 10, -20, -20, -6, 2, 6, 5, 2], lepas: 0.3 };
const kurva = (p, u) => { u = (u - floor(u)) * 10; const i = floor(u), t = u - i, a = p[(i + 9) % 10], b = p[i % 10], c = p[(i + 1) % 10], d = p[(i + 2) % 10]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
const A = 0.44, B = 0.42; // paha, betis (m)
// jarak yang ditempuh dalam satu siklus supaya telapak yang menapak tidak bergeser
const jejak = (g) => { const x = (u) => { const h = kurva(g.h, u) * R, k = kurva(g.k, u) * R; return A * sin(h) + B * sin(h - k); }; return (x(0.04) - x(g.lepas - 0.04)) / (g.lepas - 0.08); };
for (const g of [JALAN, JOGING, SPRIN]) g.L = jejak(g);

// titik terendah satu kaki di bawah sendi pinggul
const sampai = (h, k, a) => { const s = h - k, f = s + a, yA = A * cos(h) + B * cos(s); return yA + max(0.09 * cos(f) + 0.055 * sin(f), 0.085 * cos(f) - 0.135 * sin(f)); };

const qPanggul = new THREE.Quaternion(), qBantu = new THREE.Quaternion(), SX = new THREE.Vector3(1, 0, 0), SZ = new THREE.Vector3(0, 0, 1);
function langkah(c, v, dt, p) {
  const D = min(dt, 0.1); c.laju = c.laju == null ? v : c.laju + (v - c.laju) * (1 - exp(-(v > c.laju ? 7 : 9) * D)); if (c.laju < 0.02) c.laju = 0; const s = c.laju;
  c.napas = (c.napas ?? c.phase) + D * 1.7;
  const lari = c.gown ? 0 : halus(clamp((s - 2.1) / 1.5, 0, 1)), kencang = c.gown ? 0 : halus(clamp((s - 4) / 3.6, 0, 1)), besar = c.gown ? min(0.5, s * 0.5) : clamp(0.3 + s * 0.5, 0, 1.12) * clamp(s / 0.5, 0, 1), diam = 1 - clamp(s / 0.6, 0, 1);
  const cam = (f) => mix(mix(f(JALAN) * (f === LL ? 1 : besar), f(JOGING), lari), f(SPRIN), kencang), LL = (g) => g.L;
  const L = mix(mix(JALAN.L * max(0.25, besar), JOGING.L, lari), SPRIN.L, kencang);
  if (s > 0.03) c.phase += D * min(c.gown ? 17 : 21, s / L * T2);
  const u = c.phase / T2, kaki = (w) => { const h = cam((g) => kurva(g.h, w)) * R, k = max(0.03, cam((g) => kurva(g.k, w)) * R), a = cam((g) => kurva(g.a, w)) * R; return [h, k, a]; };
  const [h1, k1, a1] = kaki(u), [h2, k2, a2] = kaki(u + 0.5), ph = u * T2, co = cos(ph), si = sin(ph);
  const geser = sin(c.napas * 0.23) * diam, nap = sin(c.napas) * diam; // berdiri: berat badan berpindah pelan, dada naik turun
  p.kneeL.rotation.set(k1 + max(0, geser) * 0.12, 0, 0); p.kneeR.rotation.set(k2 + max(0, -geser) * 0.12, 0, 0); 
  // panggul: setinggi kaki yang menapak; saat lari melayang di antara dua tapak
  const tegak = A + B + 0.09, bawah = max(sampai(h1, k1, a1), sampai(h2, k2, a2)) - tegak, L2 = mix(JOGING.lepas, SPRIN.lepas, kencang) / 2, t0 = 0.5 * L2 + 0.03;
  const layang = -0.075 + mix(0.075, 0.07, kencang) * (1 - cos(2 * T2 * (u - t0))) / 2, y = mix(bawah, max(bawah, layang), lari);
  c.py = c.py == null || dt > 0.1 ? y : c.py + (y - c.py) * (1 - exp(-40 * D));
  p.pelvis.position.y = p.pelvisY + c.py; p.pelvis.position.x = -(1 - lari * 0.7) * 0.02 * si * besar + geser * 0.02;
  const putar = mix(0.1 * besar, 0.16, lari), miring = mix(0.05 * besar, 0.07, lari) * sin(ph + 0.5);
  p.pelvis.rotation.set(0.05 * lari, putar * co, -miring);
  // each leg swings straight forward and back: the turn and tilt of the pelvis are taken out again, otherwise the front and the rear foot
  // drift across each other like an X. rapat brings the ankle under the body: near the middle line when running, a hand's width apart when standing
  if (!c.kakiX) { const J = c.D?.J, w = c.lebar?.[0] || 1; c.kakiX = J ? abs(J.ankle_L[0]) * w : abs(p.legL.position.x); }
  const rapat = clamp((c.kakiX - mix(mix(0.07, 0.1, diam), 0.05, lari)) / (A + B), -0.06, 0.14), goyang = geser * 0.03; qPanggul.copy(p.pelvis.quaternion).invert();
  for (const [kk, ft, h, a, sd] of [[p.legL, p.footL, h1 - geser * 0.02, a1, 1], [p.legR, p.footR, h2 + geser * 0.02, a2, -1]]) {
    kk.quaternion.copy(qPanggul).multiply(qBantu.setFromAxisAngle(SZ, sd * rapat - goyang)).multiply(qBantu.setFromAxisAngle(SX, -h)); ft.rotation.set(-a, 0, -sd * rapat + goyang);
  }
  // badan condong mengikuti lari dan tarikan awal, bahu berputar melawan panggul, badan rebah ke dalam tikungan
  const ar = c.group.rotation.y, dA = c.arah == null ? 0 : ((ar - c.arah + PI * 3) % T2) - PI; c.arah = ar;
  c.belok = (c.belok || 0) + (clamp(-dA / max(D, 0.004) * s * 0.012, -0.2, 0.2) - (c.belok || 0)) * (1 - exp(-6 * D)); c.tarik = (c.tarik || 0) + (clamp((v - s) * 0.05, -0.12, 0.16) - (c.tarik || 0)) * (1 - exp(-8 * D));
  const condong = mix(0.03 * besar, mix(0.1, 0.17, kencang), lari) + c.tarik, lawan = mix(0.13 * besar, 0.24, lari);
  p.torso.rotation.set(condong + nap * 0.012 + lari * 0.02 * cos(2 * ph), -(putar + lawan) * co, miring * 0.9 + c.belok - geser * 0.02);
  p.head.rotation.set(-condong * 0.75 - 0.05 * lari - nap * 0.01, lawan * co * 0.85, -c.belok * 0.6);
  // lengan: berlawanan dengan kaki di sisi yang sama; siku baru menekuk saat mulai lari, menutup di depan dan membuka di belakang
  const lengan = (a, e, q, sd) => {
    const w = -cos(ph + q + 0.25), jl = 0.05 + 0.36 * besar * w, lr = mix(0.1, 0.12, kencang) + mix(0.62, 0.92, kencang) * w - 0.18, f = mix(jl, lr, lari), ek = mix(0.2 + 0.16 * besar * (1 + w), mix(1.62, 1.7, kencang) + 0.3 * w, lari);
    a.rotation.set(-f, sd * mix(0.05, 0.3 + 0.16 * w, lari), sd * -(mix(0.07 + nap * 0.008, 0.13, lari) + (c.longgar || 0))); e.rotation.set(-ek, 0, 0);
  };
  lengan(p.armL, p.elbowL, 0, 1); lengan(p.armR, p.elbowR, PI, -1);
  if (p.carry) { p.armL.rotation.set(-0.9, 0, 0); p.armR.rotation.set(-0.9, 0, 0); p.elbowL.rotation.x = p.elbowR.rotation.x = -0.6; }
  if (c.bones && c.D?.genggam) { // jari lemas, agak mengepal saat lari
    const kep = mix(0.22, 0.95, lari); if (abs((c.kepal ?? 9) - kep) > 0.03) { c.kepal = kep; for (const S of ['L', 'R']) jari(c, S, kep, kep * 0.9, kep * 0.35); }
    p.handL.rotation.set(0, 0, 0); p.handR.rotation.set(0, 0, 0);
  }
}
const v3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), sumbu = new THREE.Vector3();
const jari = (c, S, a, b, j) => { const g = c.D.genggam[S], n = c.bones; sumbu.fromArray(g.tekuk); n['jari1_' + S].quaternion.setFromAxisAngle(sumbu, a); n['jari2_' + S].quaternion.setFromAxisAngle(sumbu, b); n['jempol_' + S].quaternion.setFromAxisAngle(sumbu.fromArray(g.jempol), j); };

/* ---------- duduk ----------
   Titik dihitung dalam rangka kendaraan. Isi pos: pinggul [y, z], condong, stang [x, y, z] (atau tidak ada = tangan di paha), pijak [x, y, z] mata kaki, lutut = arah buka lutut. */
const dasar = (a, b) => { const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const peta = (a0, b0, a1, b1) => dasar(a1, b1).multiply(dasar(a0, b0).invert());
function duaTulang(r1, r2, tuju, kutub, kutub0) { // putaran dua tulang supaya ujungnya sampai ke `tuju` (rangka induk)
  const l1 = r1.length(), l2 = r2.length(), D = clamp(tuju.length(), abs(l1 - l2) + 0.01, (l1 + l2) * 0.998), u = tuju.clone().normalize(), p = kutub.clone().addScaledVector(u, -kutub.dot(u)).normalize(), ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D);
  const j = u.clone().multiplyScalar(ca * l1).addScaledVector(p, sqrt(max(0, 1 - ca * ca)) * l1), e = u.multiplyScalar(D).sub(j), n = u.clone().cross(p);
  // sumbu engsel sama untuk kedua tulang, jadi siku dan lutut menekuk seperti engsel
  const eng = j.clone().cross(e), en = eng.lengthSq() > 1e-8 ? eng.normalize() : n, n0 = r1.clone().cross(kutub0).negate().normalize();
  const q1 = peta(r1, n0, j, en), q2 = peta(r2, n0, e, en); return [q1, q1.clone().invert().multiply(q2), q2, j];
}
const DUDUK = new Map();
// mata kaki di atas pedal: engkol kanan (-x kendaraan) mulai dari atas dan berputar ke depan, engkol kiri setengah putaran di belakangnya
const pedal = (k, s, [y, z, r, x], fase) => { const a = fase + (s > 0 ? PI : 0); return k(s * x, y + r * cos(a) + 0.115, z + r * sin(a) - 0.1); };
const BAGI = 16; // satu putaran engkol dibagi sekian sikap, di antaranya dihaluskan
export const MIRING = 0.06; // motor rebah sedikit ke kiri di atas kaki yang menapak (radian)
/* kaki kiri (sisi +x, tulang R) menapak di aspal saat motor berhenti. Kalau kakinya kurang panjang, tumit terangkat dan ujung kaki yang menahan. */
function tapak(c, pos, geser, q) {
  const J = c.D.J, [w, h] = c.lebar, k = (x, y, z) => v3([x / w, (y - geser[0]) / h, (z - geser[1]) / w]), sel = (a, b) => v3(J[a]).sub(v3(J[b])), qp = q.out[0][1], qpi = qp.clone().invert(), r1 = sel('knee_R', 'hip_R'), r2 = sel('ankle_R', 'knee_R');
  const pinggul = q.pel.clone().add(sel('hip_R', 'pelvis').applyQuaternion(qp)), x = pos.tumpu, z = pos.pinggul[1] + 0.1, y0 = J.ankle_R[1] * h + x * sin(MIRING), L = (r1.length() + r2.length()) * 0.985; let y = y0, t; while ((t = k(x, y, z).sub(pinggul)).length() > L && y < y0 + 0.14) y += 0.005;
  const [a, b, g] = duaTulang(r1, r2, t.applyQuaternion(qpi), v3([0.3, 0.2, 1]).applyQuaternion(qpi), v3([0, 0, 1]));
  return [['hip_R', a], ['knee_R', b], ['ankle_R', qp.clone().multiply(g).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.asin(min(0.9, (y - y0) / 0.15)), 0.2, MIRING)))]];
}
function hitungDuduk(c, pos, geser, fase = 0, setir = 0, S0 = null) { // setir = sudut setang, S0 = { z0, miring } sumbunya; tangan ikut memutar
  const J = c.D.J, [w, h] = c.lebar, k = (x, y, z) => v3([x / w, (y - geser[0]) / h, (z - geser[1]) / w]), out = [], pel = k(0, pos.pinggul[0], pos.pinggul[1]);
  const sel = (a, b) => v3(J[a]).sub(v3(J[b])), X = v3([1, 0, 0]), qp = new THREE.Quaternion().setFromAxisAngle(X, (pos.condong || 0) * 0.45 - 0.08), qpi = qp.clone().invert();
  out.push(['pelvis', qp]);
  let lean = (pos.condong || 0) * 0.55 + 0.08, qs, bahu; const S2 = ['L', 'R'], sd = { L: -1, R: 1 }, putar = ([x, y, z]) => { if (!setir) return k(x, y, z); const zp = S0.z0 - S0.miring * y, a = cos(setir), b = sin(setir); return k(x * a + (z - zp) * b, y, zp + (z - zp) * a - x * b); }, st = pos.stang && { L: putar([-pos.stang[0], pos.stang[1], pos.stang[2]]), R: putar(pos.stang) };
  const qh = {}, pergel = {}; // arah tangan di stang: jari melewati atas stang, telapak menghadap bawah
  const tangan = (S, dir, nrm) => peta(v3(c.D.genggam[S].d), v3(c.D.genggam[S].n), dir, nrm);
  if (st) for (const S of S2) { qh[S] = tangan(S, v3([-sd[S] * 0.1, -0.25, 0.96]), v3([0, -0.96, -0.25])); pergel[S] = st[S].clone().sub(v3(c.D.genggam[S].p).sub(v3(J['tangan_' + S])).applyQuaternion(qh[S])); }
  for (let i = 0; i < 14; i++) { // condongkan badan sampai tangan sampai
    qs = new THREE.Quaternion().setFromAxisAngle(X, lean); const qg = qp.clone().multiply(qs), sp = pel.clone().add(sel('spine', 'pelvis').applyQuaternion(qp)); bahu = Object.fromEntries(S2.map((S) => [S, sp.clone().add(sel('shoulder_' + S, 'spine').applyQuaternion(qg))]));
    if (!st || S2.every((S) => bahu[S].distanceTo(pergel[S]) < (sel('elbow_' + S, 'shoulder_' + S).length() + sel('tangan_' + S, 'elbow_' + S).length()) * 0.94)) break; lean += 0.05;
  }
  out.push(['spine', qs], ['head', new THREE.Quaternion().setFromAxisAngle(X, -(lean + (pos.condong || 0) * 0.45 - 0.08) * 0.8)]);
  const qg = qp.clone().multiply(qs), qgi = qg.clone().invert(), lututDi = {};
  for (const S of S2) {
    const pinggul = pel.clone().add(sel('hip_' + S, 'pelvis').applyQuaternion(qp)), mk = pos.kayuh ? pedal(k, sd[S], pos.kayuh, fase) : k(sd[S] * pos.pijak[0], pos.pijak[1], pos.pijak[2]), tj = mk.clone().sub(pinggul).applyQuaternion(qpi), buka = pos.lutut ?? 0.18;
    const [a, b, g, j] = duaTulang(sel('knee_' + S, 'hip_' + S), sel('ankle_' + S, 'knee_' + S), tj, v3([sd[S] * buka, 0.35, 1]).applyQuaternion(qpi), v3([0, 0, 1])); out.push(['hip_' + S, a], ['knee_' + S, b]); lututDi[S] = pinggul.clone().add(j.applyQuaternion(qp));
    out.push(['ankle_' + S, qp.clone().multiply(g).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pos.telapak || 0, sd[S] * 0.12, 0)))]);
    if (!st) { const d = lututDi[S].clone().sub(pinggul).normalize(), n = v3([0, -1, 0]).addScaledVector(d, d.y).normalize(); qh[S] = tangan(S, d.clone().addScaledVector(n, 0.12), n); pergel[S] = pinggul.clone().addScaledVector(d, 0.27).addScaledVector(n, -0.115); }
    const [e, f, q2] = duaTulang(sel('elbow_' + S, 'shoulder_' + S), sel('tangan_' + S, 'elbow_' + S), pergel[S].clone().sub(bahu[S]).applyQuaternion(qgi), v3([sd[S] * 0.75, -0.9, -0.35]).applyQuaternion(qgi), v3([0, 0, -1])); out.push(['shoulder_' + S, e], ['elbow_' + S, f]);
    out.push(['tangan_' + S, qg.clone().multiply(q2).invert().multiply(qh[S])]);
  }
  return { out, pel, pegang: !!st };
}

/* ---------- lompat ----------
   Sudut (derajat) saat menolak, di puncak, dan menjelang mendarat. Kaki: [paha ke depan, lutut, ujung kaki naik]; lengan: [ke depan, buka ke samping, siku].
   Lompat di tempat memakai pose yang sama di kedua sisi. Lompat sambil lari melangkah lebar: satu kaki di depan, lengan seberangnya ikut maju. */
const DIAM = { kaki: [[4, 8, -38], [34, 62, -16], [20, 26, -4]], lengan: [[46, 14, 74], [28, 28, 68], [14, 30, 44]], badan: [2, 13, 9] };
const DEPAN = { kaki: [[52, 72, 0], [58, 62, 2], [30, 14, 6]], lengan: [[-34, 14, 72], [-30, 24, 62], [-14, 24, 58]] }, BELAKANG = { kaki: [[-16, 10, -34], [-20, 46, -24], [-6, 62, -14]], lengan: [[48, 8, 88], [40, 14, 78], [22, 18, 66]] }, BADAN = [8, 10, 9];
const tiga = (q, t) => { const [a, b] = t < 0 ? [q[0], q[1]] : [q[1], q[2]], w = halus(t < 0 ? t + 1 : t); return Array.isArray(a) ? a.map((x, i) => mix(x, b[i], w) * R) : mix(a, b, w) * R; };
const SENDI = ['pelvis', 'torso', 'head', 'legL', 'legR', 'kneeL', 'kneeR', 'footL', 'footR', 'armL', 'armR', 'elbowL', 'elbowR'], eul = new THREE.Euler();
/* dipanggil sesudah animChar. udara = sedang melayang, vy = kecepatan naik, v = kecepatan lari */
export function lompat(c, dt, udara, vy, v) {
  const p = c.parts; let o = c.lompat; if (!udara && !o) return;
  if (udara && !o?.udara) { const u = c.phase / T2; o = c.lompat = { udara: true, w: o?.w || 0, q: SENDI.map((n) => p[n].quaternion.clone()), y: c.py || 0, turun: 0, kiri: kurva(JOGING.h, u) > kurva(JOGING.h, u + 0.5), lari: halus(clamp((v - 0.8) / 2.4, 0, 1)) * (c.gown ? 0.3 : 1) }; }
  if (udara) {
    const s = clamp(-vy / 5.4, -1, 1), l = o.lari, camp = (a, b) => a.map((x, i) => mix(x, b[i], l)), set = (n, x, y = 0, z = 0) => o.q[SENDI.indexOf(n)].setFromEuler(eul.set(x, y, z));
    const kd = tiga(DIAM.kaki, s), ld = tiga(DIAM.lengan, s), badan = mix(tiga(DIAM.badan, s), tiga(BADAN, s), l), rapat = clamp(((c.kakiX ?? 0.1) - mix(0.1, 0.06, l)) / (A + B), -0.06, 0.14); let kakiBawah = 0;
    o.vy = vy; o.w = min(1, o.w + dt * 9); set('pelvis', badan * 0.3); set('torso', badan * 0.7); set('head', -badan * 0.7);
    for (const [S, sd] of [['L', 1], ['R', -1]]) {
      const P = (S === 'L') === o.kiri ? DEPAN : BELAKANG, [h, k, a] = camp(kd, tiga(P.kaki, s)), [m, b, e] = camp(ld, tiga(P.lengan, s)); kakiBawah = max(kakiBawah, sampai(h, k, a));
      set('leg' + S, -h - badan * 0.3, 0, sd * rapat); set('knee' + S, k); set('foot' + S, -a, 0, -sd * rapat); set('arm' + S, -m, 0, -sd * b); set('elbow' + S, -e);
    }
    o.y = (kakiBawah - (A + B + 0.09)) * abs(s) ** 3;
  } else {
    if (o.udara) { o.udara = false; o.t = 0; o.turun = clamp(-(o.vy ?? -5) / 5.4, 0.3, 1.3) * mix(0.62, 0.26, o.lari); if (o.lari > 0.5) c.phase = o.kiri ? 0 : PI; } // lari berlanjut dari kaki yang mendarat
    o.t += dt; o.w = max(0, o.w - dt * 6.5); if (!o.w && o.t > 0.42) { c.lompat = null; return; }
  }
  const w = halus(o.w), tangan = p.carry; SENDI.forEach((n, i) => { if (!(tangan && i > 8) && !(c.barang && (n === 'armR' || n === 'elbowR'))) p[n].quaternion.slerp(o.q[i], w); });
  let y = mix(c.py || 0, o.y, w);
  if (!udara && o.t < 0.42) { // lutut meredam pendaratan, telapak tetap rata di tanah
    const q = o.t / 0.42, d = o.turun * (q < 0.3 ? sin(q / 0.3 * PI / 2) : 1 - halus((q - 0.3) / 0.7)); y -= (A + B) * (1 - cos(d));
    for (const S of ['L', 'R']) { p['leg' + S].rotateX(-d); p['knee' + S].rotateX(2 * d); p['foot' + S].rotateX(-d); } p.torso.rotateX(d * 0.45); p.head.rotateX(-d * 0.3);
  }
  p.pelvis.position.y = p.pelvisY + y;
}

/* melambai: lengan atas terbuka ke samping setinggi bahu, lengan bawah tegak, telapak terbuka menghadap ke depan, yang bergoyang lengan bawahnya.
   Orang menghadap +z, jadi tangan kanannya ada di sisi -x (tulang _L). t = detik sejak mulai, w = 0..1 seberapa jauh tangan sudah terangkat */
const qS = new THREE.Quaternion();
export function lambai(c, t, w) {
  const p = c.parts, k = halus(clamp(w, 0, 1)), g = sin(t * 9.5);
  if (!c.bones || !c.D?.genggam) { p.armL.rotation.set(0, 0, -1.75 * k); p.elbowL.rotation.set(0, 0, -(0.95 + g * 0.3) * k); return; }
  const J = c.D.J, r1 = v3(J.elbow_L).sub(v3(J.shoulder_L)), r2 = v3(J.tangan_L).sub(v3(J.elbow_L)), atas = v3([-0.8, -0.42, 0.42]).normalize(), bawah = v3([-0.12 - g * 0.27, 0.95, 0.22]).normalize();
  const tuju = atas.clone().multiplyScalar(r1.length()).addScaledVector(bawah, r2.length()), [a, b, q2] = duaTulang(r1, r2, tuju, atas.clone(), v3([0, 0, -1]));
  const tangan = q2.clone().invert().multiply(peta(v3(c.D.genggam.L.d), v3(c.D.genggam.L.n), bawah, v3([0, 0, 1]).addScaledVector(bawah, -bawah.z).normalize()));
  p.armL.quaternion.slerp(a, k); p.elbowL.quaternion.slerp(b, k); p.handL.quaternion.copy(qS.identity().slerp(tangan, k)); jari(c, 'L', 0.05 + 0.17 * (1 - k), 0.05 + 0.15 * (1 - k), 0.08 * (1 - k)); c.kepal = 9;
  p.head.rotation.z -= 0.05 * k;
}

/* barang di tangan (payung, balon, es teh): lengan kiri menekuk di depan dada, jari menggenggam gagang, barang selalu tegak.
   Tangan kanan tetap bebas untuk melambai. c.barang = { o: mesh yang menempel di tulang tangan_R, miring, jari } */
const qB = new THREE.Quaternion(), GENGGAM = new Map();
function pegangBarang(c, setir) {
  const b = c.barang, p = c.parts; if (!b) return; b.o.visible = !setir && !p.carry; if (!b.o.visible) return;
  let q = GENGGAM.get(c.badan); if (!q) {
    const J = c.D.J, g = c.D.genggam.R, r1 = v3(J.elbow_R).sub(v3(J.shoulder_R)), r2 = v3(J.tangan_R).sub(v3(J.elbow_R));
    const [a, e, q2] = duaTulang(r1, r2, v3([0.03, -0.17, 0.27]), v3([0.35, -0.9, -0.25]), v3([0, 0, -1])); GENGGAM.set(c.badan, q = [a, e, q2.clone().invert().multiply(peta(v3(g.d), v3(g.n), v3([-0.25, 0.05, 0.97]).normalize(), v3([-0.97, 0, -0.25]).normalize()))]);
  }
  p.armR.quaternion.copy(q[0]); p.elbowR.quaternion.copy(q[1]); p.handR.quaternion.copy(q[2]); jari(c, 'R', b.jari, b.jari, b.jari * 0.75);
  qB.copy(p.pelvis.quaternion).multiply(p.torso.quaternion).multiply(q[0]).multiply(q[1]).multiply(q[2]).invert(); b.o.quaternion.copy(qB).multiply(qBantu.setFromAxisAngle(SZ, b.miring));
}

/* c = orang, v = kecepatan, mode 'walk' atau 'ride'; duduk = { pos, geser } untuk kendaraan yang dinaiki */
export function animChar(c, v, dt, mode = 'walk', duduk = null, fase = 0, setang = null, tumpu = 0) { // tumpu 0..1: seberapa jauh kaki kiri sudah turun
  const p = c.parts; if (c.air) mentas(c);
  if (mode !== 'ride') { if (c.duduk) { c.duduk = null; c.kepal = null; c.arah = null; p.pelvis.position.set(p.pelvis0?.x || 0, p.pelvisY, p.pelvis0?.z || 0); } langkah(c, v, dt, p); pegangBarang(c, false); return; }
  if (!c.duduk) { p.pelvis0 = { x: 0, z: p.pelvis.position.z }; c.laju = 0; c.py = null; }
  if (!c.bones || !c.D?.genggam || !duduk) { // sosok cadangan (bentuk.js)
    c.duduk = true; p.legL.rotation.set(-1.35, 0, 0); p.legR.rotation.set(-1.35, 0, 0); p.kneeL.rotation.set(1.45, 0, 0); p.kneeR.rotation.set(1.45, 0, 0); p.footL.rotation.set(0, 0, 0); p.footR.rotation.set(0, 0, 0);
    p.armL.rotation.set(-0.95, 0, 0); p.armR.rotation.set(-0.95, 0, 0); p.elbowL.rotation.set(-0.45, 0, 0); p.elbowR.rotation.set(-0.45, 0, 0); p.torso.rotation.set(0.12, 0, 0); p.head.rotation.set(0, 0, 0); p.pelvis.rotation.set(0, 0, 0); p.pelvis.position.y = p.pelvisY; return;
  }
  const kunci = `${c.badan}|${c.lebar}|${duduk.id}`, sb = setang?.miring != null && duduk.pos.stang ? Math.round(setang.belok / 0.035) : 0, ambil = (i) => { const k = i < 0 && !sb ? kunci : `${kunci}|${i}|${sb}|${sb ? setang.z0 : 0}`; let q = DUDUK.get(k); if (!q) DUDUK.set(k, q = hitungDuduk(c, duduk.pos, duduk.geser, i / BAGI * 2 * PI, sb * 0.035, setang)); return q; };
  const w = (((fase / (2 * PI)) % 1) + 1) % 1 * BAGI, i = Math.floor(w) % BAGI, q = ambil(duduk.pos.kayuh ? i : -1);
  for (const [n, r] of q.out) c.bones[n].quaternion.copy(r);
  if (duduk.pos.kayuh) for (const [n, r] of ambil((i + 1) % BAGI).out) c.bones[n].quaternion.slerp(r, w - Math.floor(w)); p.pelvis.position.copy(q.pel);
  if (tumpu > 0 && duduk.pos.tumpu) { const kt = kunci + '|tapak'; let t = DUDUK.get(kt); if (!t) DUDUK.set(kt, t = tapak(c, duduk.pos, duduk.geser, ambil(-1))); for (const [n, r] of t) c.bones[n].quaternion.slerp(r, halus(tumpu)); }
  if (c.duduk !== kunci) { c.duduk = kunci; for (const S of ['L', 'R']) q.pegang ? jari(c, S, 1.15, 1.25, 0.55) : jari(c, S, 0.3, 0.3, 0.1); }
  pegangBarang(c, q.pegang);
}
