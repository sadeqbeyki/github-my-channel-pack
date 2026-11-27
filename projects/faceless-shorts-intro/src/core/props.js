// Props for the "Faceless Shorts" intro: the mascot (the person's own character image), Persian labels and flat icons.
// Everything is flat shapes in the Inside Out palette (STYLE.md). Persian text: Vazirmatn, letterSpacing always 0.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU, rr, circle, ell, line, fillAll } from './lib.js';
import { IMG } from './assets.js';
import { makeRig, drawRig } from './rig/rig.js';
import boxBuddy from './rig/skins/boxbuddy.js';
import { idle, walk } from './rig/poses.js';

export const GREEN = C.leaf;
export const dirOf = (s) => (/[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr');

/** background: cream with a few soft drifting colour discs */
export function bg(t, tint = C.bg) {
  fillAll(tint);
  const cols = [C.cyan, C.pink, C.yellow];
  ctx.save();
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.13; circle(rnd(i) * W + Math.sin(t * 0.5 + i) * 30, 120 + rnd(i + 5) * 1100 + Math.cos(t * 0.4 + i) * 24, 90 + rnd(i + 2) * 120, cols[i % 3]); }
  ctx.restore();
}

/** Persian (or any) text, centred. o: { w: weight, stroke: true, rot, sc } */
export function fa(text, x, y, size, fill = C.ink, o = {}) {
  if ((o.sc ?? 1) <= 0) return;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.sc != null) ctx.scale(o.sc, o.sc);
  ctx.font = `${o.w || 900} ${size}px Vazirmatn`; ctx.letterSpacing = '0px'; ctx.direction = dirOf(text);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.stroke) { ctx.lineWidth = size * 0.2; ctx.strokeStyle = C.ink; ctx.strokeText(text, 0, 0); }
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
}
/** rounded label with Persian text, pops with sc */
export function chip(text, x, y, size, bgc = C.ink, fg = C.white, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Vazirmatn`; ctx.letterSpacing = '0px'; ctx.direction = dirOf(text);
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.75;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bgc; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04);
  ctx.restore();
}
export const pop = (lt, t0, d = 0.3) => (lt < t0 ? 0 : eob(seg(lt, t0, t0 + d)));
export const fadeIn = (lt, t0, d = 0.2) => seg(lt, t0, t0 + d);

/** the mascot, drawn by the skeleton in ./rig (Box Buddy by default; a project can plug in its own artwork, see assets.js). Anchored at its feet.
 *  o: { pose: 'front' | 'left' | 'right' (left/right = walking that way), armL/armR: raise in radians (0 hanging, 1.6 horizontal, 2.6 up),
 *       hop (px), rot, sx, sy, a (alpha), t (seconds), mouth 0..1 }  - the same call as before, now every joint can move: pass `pose: {...}` for a full rig pose. */
const RIGS = {};
export function mascot(x, feetY, w, o = {}) {
  const key = IMG.skin ? 'custom' : 'box'; const rig = RIGS[key] || (RIGS[key] = makeRig(IMG.skin || boxBuddy)), t = o.t || 0, G = rig.g;
  let pose;
  if (o.rig) pose = o.rig;                                           // a complete pose from rig/poses.js
  else {
    const walking = o.pose === 'left' || o.pose === 'right', hop = o.hop || 0;
    pose = walking ? walk(t * 2.2, o.pose === 'right' ? 1 : -1, G.thigh * 0.55, 18) : idle(t);
    if (!walking) { pose.footL = { lift: hop * 0.9 }; pose.footR = { lift: hop * 0.9 }; pose.dy = (pose.dy || 0) - hop; }
    if (o.armL != null) pose.armL = { raise: o.armL, bend: o.armL > 1.2 ? 0.5 : 0.3 }; if (o.armR != null) pose.armR = { raise: o.armR, bend: o.armR > 1.2 ? 0.5 : 0.3 };
    if (o.mouth != null) pose.mouth = o.mouth; pose.squash = (pose.squash || 1) * (o.sy ?? 1);
  }
  const scale = w / (G.drawW || 560);   // w = drawn width of the whole character incl. arms
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; if (o.rot) { ctx.translate(x, feetY); ctx.rotate(o.rot); ctx.translate(-x, -feetY); }
  drawRig(ctx, rig, pose, { x, ground: feetY, scale });
  ctx.restore();
}
/** 0 → 1 → 0 hop curve starting at t0 */
export const hopAt = (lt, t0, h = 70, d = 0.45) => (lt < t0 || lt > t0 + d ? 0 : Math.sin(Math.PI * (lt - t0) / d) * h);

// ───────────────────────── icons (centred at x, y; s = scale, base size ≈ 200 px) ─────────────────────────
function begin(x, y, s, a = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
const out = (c = C.ink, w = 10) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };

export function playIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-110, -80, 220, 160, 36); ctx.fillStyle = C.red; ctx.fill(); out();
  ctx.beginPath(); ctx.moveTo(-26, -42); ctx.lineTo(48, 0); ctx.lineTo(-26, 42); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
}
export function cameraIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-40, -102, 80, 36, 10); ctx.fillStyle = C.ink; ctx.fill();
  rr(-110, -76, 220, 160, 26); ctx.fillStyle = C.navy; ctx.fill(); out();
  circle(0, 4, 56, C.white); circle(0, 4, 40, C.cyan); circle(-12, -8, 12, C.white);
  circle(82, -50, 9, C.red); ctx.restore();
}
export function coin(x, y, s, label = '$', a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  circle(0, 0, 92, C.yellow); ctx.beginPath(); ctx.arc(0, 0, 92, 0, TAU); out(C.ink, 10);
  ctx.beginPath(); ctx.arc(0, 0, 68, 0, TAU); out('#E5B800', 8);
  ctx.font = '900 96px Vazirmatn'; ctx.letterSpacing = '0px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(label, 0, 6); ctx.restore();
}
/** big red cross over something */
export function cross(x, y, s, a = 1) {
  if (a <= 0 || s <= 0) return; begin(x, y, s, a);
  for (const [w, c] of [[64, C.ink], [44, C.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-130, -130); ctx.lineTo(130, 130); ctx.moveTo(130, -130); ctx.lineTo(-130, 130); ctx.stroke(); }
  ctx.restore();
}
export function check(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  circle(0, 0, 70, GREEN); ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); out();
  ctx.beginPath(); ctx.moveTo(-32, 2); ctx.lineTo(-8, 28); ctx.lineTo(36, -24); ctx.strokeStyle = C.white; ctx.lineWidth = 18; ctx.stroke(); ctx.restore();
}
export function pageIcon(x, y, s, kind = 'text', a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-80, -105, 160, 210, 16); ctx.fillStyle = C.white; ctx.fill(); out();
  if (kind === 'text') { for (let i = 0; i < 5; i++) { rr(-50, -66 + i * 30, i === 4 ? 56 : 100, 12, 6); ctx.fillStyle = i === 0 ? C.pink : C.ink; ctx.fill(); } }
  if (kind === 'doc') { rr(-50, -70, 70, 14, 7); ctx.fillStyle = C.red; ctx.fill(); for (let i = 0; i < 4; i++) { rr(-50, -36 + i * 28, 100 - (i % 2) * 24, 12, 6); ctx.fillStyle = C.ink; ctx.fill(); } }
  ctx.restore();
}
export function speakerIcon(x, y, s, t = 0, a = 1) {
  if (s <= 0) return; begin(x, y, s, a); const A = ctx.globalAlpha;
  ctx.beginPath(); ctx.moveTo(-70, -34); ctx.lineTo(-30, -34); ctx.lineTo(24, -80); ctx.lineTo(24, 80); ctx.lineTo(-30, 34); ctx.lineTo(-70, 34); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill(); out();
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(30, 0, 40 + i * 34, -0.9, 0.9); out(C.ink, 11); ctx.globalAlpha = A * (0.55 + 0.45 * Math.sin(t * 9 - i * 1.4)); }
  ctx.restore();
}
export function captionIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-110, -80, 220, 160, 22); ctx.fillStyle = C.navy; ctx.fill(); out();
  rr(-78, 6, 156, 22, 11); ctx.fillStyle = C.white; ctx.fill(); rr(-46, 40, 60, 22, 11); ctx.fillStyle = C.yellow; ctx.fill(); rr(24, 40, 52, 22, 11); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}
export function filmIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-110, -80, 220, 160, 18); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(-98 + i * 52, -72, 28, 18, 5); ctx.fillStyle = C.white; ctx.fill(); rr(-98 + i * 52, 54, 28, 18, 5); ctx.fillStyle = C.white; ctx.fill(); }
  rr(-84, -40, 168, 80, 10); ctx.fillStyle = C.pink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(32, 0); ctx.lineTo(-18, 22); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
}
export function noteIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  ctx.beginPath(); ctx.moveTo(-26, 60); ctx.lineTo(-26, -70); ctx.lineTo(62, -90); ctx.lineTo(62, 40); out(C.ink, 14);
  ell(-52, 62, 34, 26, C.yellow, -0.3); ell(36, 42, 34, 26, C.yellow, -0.3);
  ctx.beginPath(); ctx.ellipse(-52, 62, 34, 26, -0.3, 0, TAU); out(C.ink, 9); ctx.beginPath(); ctx.ellipse(36, 42, 34, 26, -0.3, 0, TAU); out(C.ink, 9); ctx.restore();
}
export function codeBadge(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-130, -90, 260, 180, 36); ctx.fillStyle = C.ink; ctx.fill();
  ctx.font = '900 110px Vazirmatn'; ctx.letterSpacing = '0px'; ctx.direction = 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.yellow; ctx.fillText('</>', 0, 4); ctx.restore();
}
export function pictureIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-120, -90, 240, 180, 18); ctx.fillStyle = C.sky; ctx.fill(); out();
  circle(56, -36, 22, C.yellow);
  ctx.beginPath(); ctx.moveTo(-120, 90); ctx.lineTo(-50, -10); ctx.lineTo(0, 50); ctx.lineTo(40, 10); ctx.lineTo(120, 90); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill(); ctx.restore();
}
export function sparkle(x, y, s, rot = 0, col = C.yellow) {
  if (s <= 0) return; begin(x, y, s); ctx.rotate(rot);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 14 : 48, an = i * Math.PI / 4 - Math.PI / 2; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); out(C.ink, 6); ctx.restore();
}
export function micIcon(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  rr(-42, -110, 84, 150, 42); ctx.fillStyle = C.pink; ctx.fill(); out();
  for (let i = 0; i < 3; i++) line([[-24, -72 + i * 30], [24, -72 + i * 30]], C.pinkDark, 7);
  ctx.beginPath(); ctx.arc(0, 8, 76, 0.15 * Math.PI, 0.85 * Math.PI); out(C.ink, 12);
  line([[0, 84], [0, 124]], C.ink, 12); line([[-44, 126], [44, 126]], C.ink, 12); ctx.restore();
}
export function recDot(x, y, s, t) { if (s <= 0) return; circle(x, y, 22 * s, C.red); ctx.save(); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 9); ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, TAU); out(C.red, 6); ctx.restore(); }
export function bulb(x, y, s, a = 1) {
  if (s <= 0) return; begin(x, y, s, a);
  circle(0, -20, 70, C.yellow); ctx.beginPath(); ctx.arc(0, -20, 70, 0, TAU); out();
  rr(-34, 40, 68, 46, 12); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.62; line([[Math.cos(an) * 96, -20 + Math.sin(an) * 96], [Math.cos(an) * 134, -20 + Math.sin(an) * 134]], C.ink, 11); }
  ctx.restore();
}
/** audio waveform bars inside a panel (centre x, y; width w) */
export function wave(x, y, w, h, t, amp = 1, col = C.pink) {
  const n = Math.floor(w / 26);
  for (let i = 0; i < n; i++) { const hh = (0.25 + 0.75 * Math.abs(Math.sin(t * 6 + i * 0.7) * Math.cos(i * 0.31 + t * 2))) * h * amp; rr(x - w / 2 + i * 26, y - hh / 2, 16, Math.max(8, hh), 8); ctx.fillStyle = col; ctx.fill(); }
}
/** vertical 9:16 phone; returns nothing, screen is the inner rect */
export function phone(x, y, w, screen = C.navy, a = 1) {
  const h = w * 1.78; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  rr(-w / 2, -h / 2, w, h, w * 0.13); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2 + w * 0.05, -h / 2 + w * 0.05, w * 0.9, h - w * 0.1, w * 0.09); ctx.fillStyle = screen; ctx.fill();
  rr(-w * 0.12, -h / 2 + w * 0.08, w * 0.24, w * 0.05, w * 0.025); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
}
/** style card used for the six styles */
export function styleCard(x, y, w, h, col, label, icon, sc = 1, glow = 0) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc * (1 + 0.05 * glow), sc * (1 + 0.05 * glow));
  rr(-w / 2, -h / 2 + 10, w, h, 34); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -h / 2, w, h, 34); ctx.fillStyle = col; ctx.fill(); out(C.ink, 8);
  if (glow > 0) { rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 40); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.globalAlpha = glow; ctx.stroke(); ctx.globalAlpha = 1; }
  icon(0, -26, 0.82);
  fa(label, 0, h / 2 - 52, 50, C.ink); ctx.restore();
}
// six small style icons (flat)
export function iCube(x, y, s) { begin(x, y, s); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(70, -40); ctx.lineTo(70, 40); ctx.lineTo(0, 80); ctx.lineTo(-70, 40); ctx.lineTo(-70, -40); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); out();
  ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(0, 0); ctx.lineTo(70, -40); ctx.moveTo(0, 0); ctx.lineTo(0, 80); out(C.ink, 8); ctx.restore(); }
export function iMagnifier(x, y, s) { begin(x, y, s); circle(-14, -14, 56, C.white); ctx.beginPath(); ctx.arc(-14, -14, 56, 0, TAU); out(C.ink, 14); line([[26, 26], [76, 76]], C.ink, 22); ctx.restore(); }
export function iXray(x, y, s) { begin(x, y, s); rr(-72, -80, 144, 160, 16); ctx.fillStyle = C.navy; ctx.fill(); out(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, -30 + i * 26, 46 - i * 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.stroke(); } line([[0, -56], [0, 66]], C.cyan, 8); ctx.restore(); }
export function iStick(x, y, s) { begin(x, y, s); ctx.beginPath(); ctx.arc(0, -56, 26, 0, TAU); out(C.ink, 11); line([[0, -30], [0, 30]], C.ink, 11); line([[-44, -6], [44, -6]], C.ink, 11); line([[0, 30], [-34, 80]], C.ink, 11); line([[0, 30], [34, 80]], C.ink, 11); ctx.restore(); }
export function iPaper(x, y, s) { begin(x, y, s); ctx.beginPath(); ctx.moveTo(-84, -56); ctx.lineTo(-28, -76); ctx.lineTo(28, -56); ctx.lineTo(84, -76); ctx.lineTo(84, 56); ctx.lineTo(28, 76); ctx.lineTo(-28, 56); ctx.lineTo(-84, 76); ctx.closePath(); ctx.fillStyle = '#F7E7B8'; ctx.fill(); out(); line([[-28, -76], [-28, 56]], C.ink, 6); line([[28, -56], [28, 76]], C.ink, 6); circle(0, -4, 12, C.red); ctx.restore(); }
export function iLaugh(x, y, s) { begin(x, y, s); rr(-82, -62, 164, 110, 34); ctx.fillStyle = C.white; ctx.fill(); out(); ctx.beginPath(); ctx.moveTo(-30, 48); ctx.lineTo(-48, 84); ctx.lineTo(0, 48); ctx.fillStyle = C.white; ctx.fill(); out();
  circle(-28, -20, 7, C.ink); circle(28, -20, 7, C.ink); ctx.beginPath(); ctx.arc(0, 4, 30, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); out(C.ink, 7); ctx.restore(); }
