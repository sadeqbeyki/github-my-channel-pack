// poses.js - ready-made poses and motion for the rig. Every function returns a pose (see rig.js); blend() mixes two poses.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
export const blend = (a, b, k) => {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => blend(v, b[i], k));
  if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? blend(a[key], b[key], k) : (key in a ? a[key] : b[key]); return o; }
  return k < 0.5 ? a : b;
};
/** blink: closes the eyes for ~0.14 s every 3-5 s (deterministic, so frames are repeatable) */
export const blinkAt = (t) => { const T = 3.6, ph = ((t % T) + T) % T, st = (Math.floor(t / T) % 3) * 0.25; const x = ph - (2.4 + st); return x > 0 && x < 0.14 ? Math.sin(Math.PI * x / 0.14) : 0; };
/** breathing + tiny sway: the base of every other pose */
export const idle = (t = 0) => ({ dy: Math.sin(t * 2.4) * 3, lean: Math.sin(t * 1.3) * 0.012, squash: 1 + Math.sin(t * 2.4) * 0.006, armL: { raise: 0.16 + Math.sin(t * 2.4) * 0.02, bend: 0.3 }, armR: { raise: 0.16 + Math.sin(t * 2.4 + 0.5) * 0.02, bend: 0.3 }, footL: {}, footR: {}, blink: blinkAt(t) });
/** wave hello with one arm (side 'L'|'R' = the screen side) */
export const wave = (t, side = 'R', k = 1) => { const A = { raise: lerp(0.16, 2.55, k), bend: lerp(0.3, 1.05 + Math.sin(t * 13) * 0.4, k) }; return { ...idle(t), ['arm' + side]: A, lean: (side === 'R' ? -1 : 1) * 0.03 * k }; };
/** point toward a direction: raise = angle from hanging (π/2 = horizontal), straight arm; the other arm relaxed */
export const point = (t, side = 'R', raise = 1.5, k = 1) => ({ ...idle(t), ['arm' + side]: { raise: lerp(0.16, raise, k), bend: lerp(0.3, 0.08, k) }, lean: (side === 'R' ? 1 : -1) * 0.025 * k });
/** hand goes to a point (relative to its shoulder, px): elbows bend by themselves */
export const reach = (t, side, x, y, k = 1) => ({ ...idle(t), ['arm' + side]: k >= 1 ? { reach: [x, y] } : { reach: [lerp(side === 'R' ? 40 : -40, x, k), lerp(150, y, k)] } });
export const shrug = (t, k = 1) => ({ ...idle(t), dy: -6 * k, squash: 1 - 0.02 * k, armL: { raise: lerp(0.16, 0.95, k), bend: lerp(0.3, 1.3, k) }, armR: { raise: lerp(0.16, 0.95, k), bend: lerp(0.3, 1.3, k) } });
export const bothArmsUp = (t, k = 1) => ({ ...idle(t), armL: { raise: lerp(0.16, 2.7, k), bend: 0.2 }, armR: { raise: lerp(0.16, 2.7, k), bend: 0.2 } });
/** a hop: phase 0..1 (0 = crouch start, 0.5 = top, 1 = landing); feet leave the ground */
export const hop = (phase, h = 70) => { const p = clamp(phase), up = Math.sin(Math.PI * p), crouch = p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 0; return { ...idle(0), dy: -h * up + 10 * crouch, squash: 1 - 0.06 * crouch + 0.05 * up, footL: { lift: h * up * 0.9 }, footR: { lift: h * up * 0.9 }, armL: { raise: 0.5 + 1.0 * up, bend: 0.4 }, armR: { raise: 0.5 + 1.0 * up, bend: 0.4 } }; };
/** walk cycle: phase in turns (one full step cycle per 1.0); dir +1 walks to the screen right (the character leans a little that way) */
export const walk = (phase, dir = 1, stride = 46, liftH = 26) => {
  const a = phase * Math.PI * 2, sL = Math.sin(a), sR = Math.sin(a + Math.PI);
  const foot = (s, c) => ({ x: dir * stride * s, lift: Math.max(0, c) * liftH });
  return { dy: -Math.abs(Math.cos(a)) * 7, lean: dir * 0.045 + Math.sin(a) * 0.01 * dir, squash: 1,
    footL: foot(sL, Math.cos(a)), footR: foot(sR, Math.cos(a + Math.PI)),
    armL: { raise: 0.2 + 0.28 * sR * dir, bend: 0.5 }, armR: { raise: 0.2 + 0.28 * sL * dir, bend: 0.5 }, blink: 0 };
};
/** talking: openness from the mouth track (0..1); a hand gesture that follows the emphasis */
export const talk = (t, open = 0, round = 0, gesture = 0) => ({ ...idle(t), mouth: open, round, armR: { raise: 0.16 + 0.9 * gesture, bend: 0.5 + 0.3 * gesture }, lean: Math.sin(t * 1.7) * 0.015 });
/** mouth opening from data/mouth.json ({fps, open:[...]}), made by tools/mouth_track.py; returns {open, round} */
export const mouthAt = (track, t) => { if (!track) return { open: 0, round: 0 }; const i = clamp(t * track.fps, 0, track.open.length - 1), a = Math.floor(i), b = Math.min(track.open.length - 1, a + 1), o = lerp(track.open[a], track.open[b], i - a); return { open: o, round: o > 0.25 && Math.floor(t * 7) % 5 === 0 ? 0.7 : 0 }; };
/** walking from x0 to x1 over [t0, t0+dur]: returns { x, pose } (pose = walk while moving, idle otherwise) */
export const walkTo = (t, x0, x1, t0, dur, speedSteps = 2.2) => { const p = clamp((t - t0) / dur), moving = p > 0 && p < 1; return { x: lerp(x0, x1, ease(p)), pose: moving ? walk((t - t0) * speedSteps, x1 > x0 ? 1 : -1) : idle(t) }; };
