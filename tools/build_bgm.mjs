// Background music of Dolan Kediri: an original tune, fully synthesised here (no samples, no licences needed).
// Ukulele, soft bass, wooden gambang, saron, suling, kendang, shaker and gong. 96 BPM, 40 bars, loops seamlessly.
// Run: node tools/build_bgm.mjs out.wav && ffmpeg -i out.wav -b:a 96k assets/bgm.mp3
import { writeFileSync } from 'node:fs';
const SR = 44100, BPM = 96, BEAT = 60 / BPM, BARS = 40, N = Math.round(BARS * 4 * BEAT * SR), TAU = Math.PI * 2;
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const L = new Float32Array(N), R = new Float32Array(N), WL = new Float32Array(N), WR = new Float32Array(N); // dry, reverb send
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = (n) => 440 * 2 ** ((SEMI[n[0]] + 12 * (+n.at(-1) + 1) - 69) / 12);
function put(t, buf, vol, pan = 0, wet = 0.2) { // tails wrap around to the start, so the loop has no seam
  let s = Math.round(t * SR); const a = Math.cos((pan + 1) * Math.PI / 4) * vol, b = Math.sin((pan + 1) * Math.PI / 4) * vol;
  for (let i = 0; i < buf.length; i++) { const k = (((s + i) % N) + N) % N, v = buf[i]; L[k] += v * a; R[k] += v * b; WL[k] += v * a * wet; WR[k] += v * b * wet; }
}
// ---- instruments ----
function pluck(f, dur, bright = 0.5, damp = 0.996) { // Karplus-Strong string with fractional tuning
  const n = Math.round(dur * SR), P = SR / f - 0.5, d = Math.floor(P), fr = P - d, ln = new Float32Array(d + 2), o = new Float32Array(n); let lp = 0;
  for (let i = 0; i < ln.length; i++) { lp += ((rnd() * 2 - 1) - lp) * bright; ln[i] = lp; }
  let p = 0, last = 0; const M = ln.length; for (let i = 0; i < n; i++) { const a = ln[(p - d + M * 2) % M], b = ln[(p - d - 1 + M * 2) % M], x = a * (1 - fr) + b * fr, y = (x + last) * 0.5 * damp; last = x; ln[p] = y; p = (p + 1) % M; o[i] = x * Math.min(1, i / 60) * Math.min(1, (n - i) / 1500); }
  return o;
}
function bar(f, dur, parts, hit = 0.1) { // struck wood or metal: [ratio, level, decay seconds]
  const n = Math.round(dur * SR), o = new Float32Array(n); for (const [r, a, d] of parts) { if (f * r > 15000) continue; for (let i = 0; i < n; i++) o[i] += Math.sin(TAU * f * r * i / SR) * a * Math.exp(-i / SR / d); }
  for (let i = 0; i < 400; i++) o[i] += (rnd() * 2 - 1) * hit * (1 - i / 400); for (let i = 0; i < n; i++) o[i] *= Math.min(1, i / 40) * Math.min(1, (n - i) / 1500); return o;
}
const gambang = (f) => bar(f, 0.9, [[1, 0.9, 0.22], [3.93, 0.2, 0.06], [9.2, 0.06, 0.02], [2, 0.08, 0.12]], 0.07);
const saron = (f) => bar(f, 2.4, [[1, 0.6, 0.75], [2.01, 0.12, 0.5], [2.76, 0.2, 0.3], [5.4, 0.07, 0.1], [1.004, 0.35, 0.8]], 0.03);
const gong = bar(65.4, 6, [[1, 1, 2.4], [1.01, 0.6, 2.2], [1.52, 0.3, 1.3], [2.03, 0.28, 1.0], [2.72, 0.12, 0.6]], 0);
function suling(f, dur) { const n = Math.round(dur * SR), o = new Float32Array(n); let ph = 0, nz = 0; for (let i = 0; i < n; i++) { const t = i / SR, v = Math.min(1, Math.max(0, (t - 0.22) / 0.3)), ff = f * (1 - 0.025 * Math.exp(-t * 28) + 0.006 * v * Math.sin(TAU * 5.1 * t)); ph += TAU * ff / SR; nz += ((rnd() * 2 - 1) - nz) * 0.22; const e = Math.min(1, t / 0.05) * Math.min(1, (dur - t) / 0.09) * (0.9 + 0.1 * v * Math.sin(TAU * 5.1 * t)); o[i] = (Math.sin(ph) + 0.16 * Math.sin(2 * ph) + 0.07 * Math.sin(3 * ph) + nz * (0.1 + 0.4 * Math.exp(-t * 30))) * e; } return o; }
function bass(f, dur) { const n = Math.round(dur * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (Math.sin(TAU * f * t) + 0.32 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 5) + 0.12 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 9)) * Math.min(1, t / 0.008) * Math.exp(-t * 1.9) * Math.min(1, (dur - t) / 0.04); } return o; }
function drum(f0, f1, dec, tone, noise) { const n = Math.round(dec * 6 * SR), o = new Float32Array(n); let ph = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t * 32)) / SR; z += ((rnd() * 2 - 1) - z) * 0.5; o[i] = (Math.sin(ph) * tone * Math.exp(-t / dec) + z * noise * Math.exp(-t * 70)) * Math.min(1, i / 30) * Math.min(1, (n - i) / 500); } return o; }
const DUNG = drum(170, 82, 0.13, 1, 0.12), TAK = drum(430, 330, 0.035, 0.6, 0.6), TUNG = drum(300, 205, 0.08, 0.8, 0.15);
const shake = (d) => { const n = Math.round(d * SR), o = new Float32Array(n); let z = 0; for (let i = 0; i < n; i++) { const w = rnd() * 2 - 1; z += (w - z) * 0.45; o[i] = (w - z) * Math.min(1, i / 200) * Math.exp(-i / SR * 42); } return o; };
// ---- the tune ----
const CH = { C: ['G4', 'C4', 'E4', 'C5'], Am: ['A4', 'C4', 'E4', 'A4'], F: ['A4', 'C4', 'F4', 'C5'], G: ['G4', 'D4', 'G4', 'B4'], Em: ['G4', 'B3', 'E4', 'B4'], Dm: ['A4', 'D4', 'F4', 'A4'] }, ROOT = { C: 'C3', Am: 'A2', F: 'F2', G: 'G2', Em: 'E2', Dm: 'D3' }, FIFTH = { C: 'G2', Am: 'E2', F: 'C3', G: 'D3', Em: 'B2', Dm: 'A2' };
const A = 'C Am F G C Am F/G C'.split(' '), B = 'F G Em Am F G C C'.split(' '), prog = [...'C Am F G'.split(' '), ...A, ...A, ...B, ...'Dm G Dm G'.split(' '), ...A];
// 8 eighth notes a bar; - holds the note, . rests
const mA = ['E5 - G5 - A5 G5 E5 -', 'C5 - D5 E5 - D5 C5 A4', 'A4 - C5 - D5 - C5 A4', 'G4 - - - . G4 A4 D5', 'E5 - G5 - A5 G5 C6 -', 'A5 - G5 E5 - D5 C5 D5', 'E5 - D5 C5 D5 - E5 D5', 'C5 - - - . . . .'];
const mA2 = ['E5 E5 G5 - A5 G5 E5 G5', 'A5 - G5 E5 - D5 C5 A4', 'A4 C5 D5 - E5 D5 C5 A4', 'G4 - D5 - . G4 A4 D5', 'E5 E5 G5 - A5 C6 A5 G5', 'A5 - G5 E5 D5 E5 C5 -', 'D5 - E5 D5 G5 - D5 E5', 'C5 - - - . G4 C5 -'];
const mB = ['A5 - - - G5 - A5 -', 'G5 - - D5 - - E5 -', 'G5 - - - E5 - D5 -', 'E5 - - - - - C5 D5', 'A5 - - - C6 - A5 -', 'G5 - - A5 - G5 D5 -', 'E5 - - - D5 - C5 -', 'C5 - - - - - . .'];
const mBr = ['D5 A4 D5 E5 G5 E5 D5 A4', 'D5 E5 G5 A5 G5 E5 D5 -', 'D5 A4 D5 E5 G5 A5 C6 A5', 'G5 E5 D5 E5 D5 - - -'];
const at = (b, e) => (b * 4 + e * 0.5 + (e % 1 === 0 && e % 2 ? 0.055 : 0)) * BEAT + (rnd() - 0.5) * 0.008; // light swing, human timing
function line(bars, from, play) { bars.forEach((s, b) => { const q = s.split(' '); q.forEach((n, i) => { if (n === '-' || n === '.') return; let k = 1; while (q[i + k] === '-') k++; play(at(from + b, i), n, k * BEAT / 2, i); }); }); }
const lead = (v) => (t, n, d, i) => put(t, gambang(hz(n)), v * (i % 4 ? 0.85 : 1) * (0.92 + rnd() * 0.16), -0.18, 0.28);
const metal = (v, o = 0) => (t, n) => put(t, saron(hz(n) * 2 ** o), v, 0.3, 0.45);
line(mA, 4, lead(0.26)); line(mA2, 12, lead(0.25)); line(mA2, 12, metal(0.05, -1)); line(mB, 20, (t, n, d) => put(t, suling(hz(n), d * 0.97 + 0.03), 0.105, 0.12, 0.5));
line(mBr, 28, metal(0.13)); line(mBr, 28, lead(0.12)); line(mA, 32, lead(0.24)); line(mA.slice(0, 7), 32, (t, n, d) => put(t, suling(hz(n), d), 0.05, 0.2, 0.55));
for (let b = 0; b < BARS; b++) {
  const cs = prog[b].split('/'), quiet = b < 2, sect = b >= 20 && b < 28, br = b >= 28 && b < 32;
  for (let h = 0; h < 2; h++) {
    const c = cs[h] || cs[0];
    // ukulele: down . down-up . up-down-up
    for (const [e, up, v] of h ? [[5, 1, 0.7], [6, 0, 0.8], [7, 1, 0.55]] : [[0, 0, 1], [2, 0, 0.75], [3, 1, 0.6]]) { if (br && e % 2) continue; const s = up ? [...CH[c]].reverse() : CH[c]; s.forEach((n, i) => put(at(b, e) + i * 0.011, pluck(hz(n), up ? 0.55 : 1.1, 0.42, 0.9935), (br ? 0.06 : 0.085) * v * (0.9 + rnd() * 0.2), 0.32, 0.16)); }
    if (!quiet) { put(at(b, h * 4), bass(hz(ROOT[c]), BEAT * 1.5), 0.2, 0, 0.03); put(at(b, h * 4 + 3), bass(hz(h ? ROOT[c] : FIFTH[c]), BEAT * 0.7), 0.13, 0, 0.03); }
  }
  // gambang ripples under the intro and the flute part
  if (b < 4 || sect) { const s = CH[cs[0]], p = [1, 2, 0, 2, 3, 2, 0, 2]; p.forEach((k, i) => put(at(b, i), gambang(hz(s[k])), (sect ? 0.075 : 0.12) * (i % 2 ? 0.8 : 1), -0.4, 0.3)); }
  // kendang and shaker
  if (b >= 3) { const soft = sect ? 0.75 : 1; for (const [e, d, v] of [[0, DUNG, 0.2], [1.5, TUNG, 0.07], [2, TAK, 0.075], [3, DUNG, 0.12], [4, TUNG, 0.1], [5, DUNG, 0.14], [6, TAK, 0.08], [7, TUNG, 0.07]]) if (!(br && e % 2)) put(at(b, e), d, v * soft * (0.9 + rnd() * 0.2), -0.1, 0.12); if (b % 4 === 3) for (const [e, v] of [[6.5, 0.07], [7.5, 0.08]]) put(at(b, e), TUNG, v, 0.05, 0.12); }
  if (b >= 4 && !br) for (let e = 0; e < 8; e++) put(at(b, e), shake(0.09), e % 2 ? 0.045 : 0.026, 0.45, 0.06);
  if ([0, 4, 12, 20, 28, 32].includes(b)) put(at(b, 0), gong, 0.16, -0.05, 0.4);
  if (b >= 12 && b % 2 === 0 && !br) put(at(b, 4), saron(hz(CH[cs[0]][1]) * 2), 0.035, 0.5, 0.5);
}
// ---- small warm room, run twice over the loop so its tail also wraps ----
function room(x, off) { const o = new Float32Array(N), cb = [1557, 1617, 1491, 1422].map((d) => ({ b: new Float32Array(d + off), p: 0, l: 0 })), ap = [225, 556].map((d) => ({ b: new Float32Array(d + off), p: 0 }));
  for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { let s = 0; for (const c of cb) { const y = c.b[c.p]; c.l = y * 0.65 + c.l * 0.35; c.b[c.p] = x[i] + c.l * 0.8; c.p = (c.p + 1) % c.b.length; s += y; } for (const a of ap) { const y = a.b[a.p], v = s + y * 0.5; a.b[a.p] = v; s = y - v * 0.5; a.p = (a.p + 1) % a.b.length; } o[i] = s * 0.3; } return o; }
const rl = room(WL, 0), rr = room(WR, 23); let pk = 0; for (let i = 0; i < N; i++) { L[i] = Math.tanh((L[i] + rl[i]) * 1.25); R[i] = Math.tanh((R[i] + rr[i]) * 1.25); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
const g = 0.86 / pk, out = Buffer.alloc(44 + N * 4); out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { out.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); out.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
writeFileSync(process.argv[2], out); console.log('ok', (N / SR).toFixed(1) + ' s', 'peak', pk.toFixed(2));
