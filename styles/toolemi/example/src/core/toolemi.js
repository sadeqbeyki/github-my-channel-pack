// toolemi.js - the visual language of the Toolemi style ("the detective's notebook in the fog").
// World: dark fog-night (or paper-cream in light mode), thin glowing amber/white line-art, evidence cards with pins and red thread,
// rejected claims struck out in brick red. Everything is a pure function of time (shots call these with their local time).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, TAU, rr, isRTL } from './lib.js';

export const T = { night: '#0B1020', navy: '#141A33', slate: '#2A3A4A', mist: '#A9BCC6', fog: '#E8EEF0', amber: '#F2B33D', amberD: '#C1884C', brick: '#B6402E', paper: '#E9DFC8', ink: '#1A1A1E', cream: '#F1EADB', ok: '#7FB77E' };
export const FONT = { cap: '700 {s}px Shabnam', body: '400 {s}px Shabnam', num: '400 {s}px Lalezar', note: '300 {s}px SGKara', lat: '700 {s}px Vazirmatn' };
export const font = (k, s) => FONT[k].replace('{s}', s);
export const pop = (lt, t0, d = 0.3) => (lt < t0 ? 0 : eob(seg(lt, t0, t0 + d)));
export const fade = (lt, t0, d = 0.3) => eo(seg(lt, t0, t0 + d));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mk = (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } return globalThis.__makeCanvas(w, h); };

// ───────────── fog background (cached; only the drifting mist is drawn per frame) ─────────────
const CACHE = {};
function base(light) {
  if (CACHE[light]) return CACHE[light];
  const c = mk(W, H), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, H);
  if (light) { gr.addColorStop(0, '#F4EEE0'); gr.addColorStop(1, '#E3DAC6'); } else { gr.addColorStop(0, '#10172C'); gr.addColorStop(0.6, T.night); gr.addColorStop(1, '#070A16'); }
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const lp = g.createRadialGradient(W * 0.2, H * 0.12, 0, W * 0.2, H * 0.12, W * 0.9); lp.addColorStop(0, light ? 'rgba(242,179,61,.28)' : 'rgba(242,179,61,.20)'); lp.addColorStop(1, 'rgba(242,179,61,0)'); g.fillStyle = lp; g.fillRect(0, 0, W, H);
  seed = 11; for (let i = 0; i < 30000; i++) { g.fillStyle = light ? `rgba(60,40,20,${rnd() * 0.05})` : `rgba(255,255,255,${rnd() * 0.035})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  return (CACHE[light] = c);
}
function blob(light) {
  const k = 'b' + light; if (CACHE[k]) return CACHE[k];
  const c = mk(900, 500), g = c.getContext('2d'); const rg = g.createRadialGradient(450, 250, 0, 450, 250, 450);
  rg.addColorStop(0, light ? 'rgba(120,110,90,.20)' : 'rgba(150,175,195,.20)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.save(); g.translate(450, 250); g.scale(1, 0.55); g.translate(-450, -250); g.fillRect(0, 0, 900, 500); g.restore(); return (CACHE[k] = c);
}
export function bg(t, light = false) {
  ctx.drawImage(base(light), 0, 0); const b = blob(light);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.9; const x = ((i * 397 + t * (9 + 4 * i)) % (W + 1100)) - 700, y = 160 + i * 380 + Math.sin(t * 0.25 + i * 2) * 50; ctx.drawImage(b, x, y, 1100, 620); }
  ctx.globalAlpha = 1;
}
/** mist that clears at the start of a shot: the transition between scenes */
export function mistWipe(lt, light = false, d = 0.7) {
  if (lt >= d) return; const k = 1 - eio(lt / d); ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.drawImage(blob(light), -300 - lt * 200, 300, 1700, 900); ctx.drawImage(blob(light), -100 + lt * 260, 1000, 1500, 800); ctx.fillStyle = light ? '#E7DFCD' : '#0B1020'; ctx.globalAlpha = 0.55 * k; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ───────────── glowing line-art ─────────────
/** stroke `path()` three times (wide faint, medium, thin bright) = a glow without shadowBlur (fast). p = draw-on progress 0..1, L = rough path length */
export function glow(path, col = T.amber, w = 5, p = 1, L = 1400, a = 1) {
  if (p <= 0) return; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col;
  if (p < 1) { ctx.setLineDash([L, L * 2]); ctx.lineDashOffset = L * (1 - eio(p)); }
  for (const [lw, al] of [[w * 6, 0.06], [w * 3, 0.14], [w, 1]]) { ctx.globalAlpha = al * a; ctx.lineWidth = lw; path(); ctx.stroke(); }
  ctx.restore();
}
const tr = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
const dark = (a = 0.55) => (ctx.fillStyle = `rgba(8,12,26,${a})`);   // translucent fill so thin lines stay readable over mist

export const art = {
  head(x, y, s, p = 1, col = T.fog) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(120, 470); ctx.bezierCurveTo(110, 380, 90, 330, 90, 270); ctx.bezierCurveTo(60, 200, 80, 100, 170, 60); ctx.bezierCurveTo(260, 20, 360, 60, 380, 150); ctx.bezierCurveTo(385, 190, 392, 215, 402, 240); ctx.lineTo(425, 285); ctx.lineTo(400, 295); ctx.bezierCurveTo(398, 320, 396, 335, 388, 350); ctx.bezierCurveTo(396, 370, 380, 390, 360, 395); ctx.bezierCurveTo(330, 430, 300, 440, 285, 470); }, col, 3.2, p, 1500); }); },
  spiral(x, y, r, p = 1, col = T.amber) { glow(() => { ctx.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * 6 * Math.PI, rr_ = r * (0.1 + 0.9 * t); i ? ctx.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_) : ctx.moveTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); } }, col, 3.4, p, 1200); },
  person(x, y, s, p = 1, o = {}) { tr(x, y, s, () => { const c = o.col || T.fog; glow(() => { ctx.beginPath(); ctx.arc(0, -52, 40, 0, TAU); }, c, 4, p, 260); glow(() => { ctx.beginPath(); ctx.moveTo(-58, 80); ctx.quadraticCurveTo(-58, -6, 0, -6); ctx.quadraticCurveTo(58, -6, 58, 80); }, c, 4, p, 360);
    if (o.hat) glow(() => { ctx.beginPath(); ctx.ellipse(0, -86, 62, 12, 0, 0, TAU); ctx.moveTo(-34, -88); ctx.lineTo(-34, -126); ctx.quadraticCurveTo(0, -140, 34, -126); ctx.lineTo(34, -88); }, T.amber, 4, p, 420);
    if (o.glasses) glow(() => { ctx.beginPath(); ctx.arc(-16, -54, 13, 0, TAU); ctx.moveTo(29, -54); ctx.arc(16, -54, 13, 0, TAU); ctx.moveTo(-3, -54); ctx.lineTo(3, -54); }, T.amber, 3, p, 200);
    if (o.cap) glow(() => { ctx.beginPath(); ctx.moveTo(-62, -86); ctx.lineTo(0, -108); ctx.lineTo(62, -86); ctx.lineTo(0, -66); ctx.closePath(); ctx.moveTo(44, -84); ctx.lineTo(44, -50); }, T.amber, 4, p, 360); }); },
  gavel(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.save(); ctx.rotate(-0.5); ctx.beginPath(); ctx.roundRect(-70, -34, 100, 58, 14); ctx.moveTo(26, -4); ctx.lineTo(90, 60); ctx.restore(); }, T.amber, 4.5, p, 420); glow(() => { ctx.beginPath(); ctx.roundRect(-90, 70, 150, 26, 10); }, T.fog, 4, p, 360); }); },
  magnifier(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(-12, -12, 44, 0, TAU); ctx.moveTo(20, 20); ctx.lineTo(62, 62); }, T.amber, 5, p, 400); }); },
  flask(x, y, s, p = 1, t = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(-26, -90); ctx.lineTo(26, -90); ctx.lineTo(26, -30); ctx.lineTo(80, 70); ctx.quadraticCurveTo(88, 90, 66, 90); ctx.lineTo(-66, 90); ctx.quadraticCurveTo(-88, 90, -80, 70); ctx.lineTo(-26, -30); ctx.closePath(); }, T.fog, 4.5, p, 700); if (p > 0.8) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = T.amber; ctx.beginPath(); ctx.moveTo(-50, 30 + Math.sin(t * 3) * 3); ctx.lineTo(50, 30 + Math.sin(t * 3) * 3); ctx.lineTo(74, 70); ctx.lineTo(-74, 70); ctx.closePath(); ctx.fill(); ctx.restore(); } }); },
  room(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(0, -130); ctx.moveTo(-34, -112); ctx.quadraticCurveTo(0, -150, 34, -112); ctx.closePath(); ctx.moveTo(-20, -120); ctx.lineTo(-90, 10); ctx.moveTo(20, -120); ctx.lineTo(90, 10); }, T.amber, 3.5, p, 700); glow(() => { ctx.beginPath(); ctx.roundRect(-120, 10, 240, 26, 8); ctx.moveTo(-90, 36); ctx.lineTo(-90, 90); ctx.moveTo(90, 36); ctx.lineTo(90, 90); ctx.roundRect(-192, 20, 48, 40, 8); ctx.roundRect(144, 20, 48, 40, 8); }, T.fog, 4, p, 900); }); },
  eye(x, y, s, p = 1, look = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -90, 110, 0); ctx.quadraticCurveTo(0, 90, -110, 0); ctx.closePath(); }, T.fog, 4.5, p, 700); glow(() => { ctx.beginPath(); ctx.arc(look, 0, 44, 0, TAU); }, T.amber, 4.5, p, 300); if (p > 0.7) { ctx.fillStyle = T.amber; ctx.beginPath(); ctx.arc(look, 0, 20, 0, TAU); ctx.fill(); } }); },
  gauge(x, y, s, p = 1, v = 0.5, wob = 0) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(0, 40, 130, Math.PI, 0); ctx.closePath(); }, T.fog, 4.5, p, 700); glow(() => { ctx.beginPath(); ctx.arc(0, 40, 105, Math.PI * 1.02, Math.PI * 1.98); }, T.amberD, 10, p, 400, 0.5); const a = Math.PI + clamp(v + Math.sin(wob) * 0.12) * Math.PI; glow(() => { ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(Math.cos(a) * 100, 40 + Math.sin(a) * 100); }, T.amber, 5, p, 140); }); },
  heart(x, y, s, p = 1, col = T.brick) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-120, -20, -60, -90, 0, -34); ctx.bezierCurveTo(60, -90, 120, -20, 0, 60); ctx.closePath(); }, col, 5, p, 600); }); },
  coin(x, y, s, p = 1, squash = 1) { tr(x, y, s, () => { ctx.scale(squash, 1); glow(() => { ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.moveTo(60, 0); ctx.arc(0, 0, 60, 0, TAU); }, T.amber, 4.5, p, 700); }); },
  pages(x, y, s, p = 1, spread = 1, n = 4) { tr(x, y, s, () => { for (let i = n - 1; i >= 0; i--) { ctx.save(); ctx.translate((i - (n - 1) / 2) * 56 * spread, (i % 2 ? 8 : -8) * spread); ctx.rotate((i - (n - 1) / 2) * 0.12 * spread); dark(0.7); ctx.beginPath(); ctx.roundRect(-70, -92, 140, 184, 12); ctx.fill(); glow(() => { ctx.beginPath(); ctx.roundRect(-70, -92, 140, 184, 12); for (let j = 0; j < 5; j++) { ctx.moveTo(-44, -58 + j * 28); ctx.lineTo(j % 2 ? 26 : 44, -58 + j * 28); } }, i === 0 ? T.amber : T.fog, 3.5, p, 900); ctx.restore(); } }); },
  qmark(x, y, s, p = 1) { tr(x, y, s, () => { glow(() => { ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); }, T.amber, 5, p, 700); if (p > 0.6) { ctx.font = font('num', 170); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillStyle = T.amber; ctx.globalAlpha = fade(p, 0.6, 0.4); ctx.fillText('؟', 0, 14); } }); },
};
/** a grid of small glowing dots = people. k = filled fraction */
export function dots(x, y, w, h, k, col = T.amber) { const gap = 28, cols = Math.floor(w / gap), rows = Math.floor(h / gap), n = cols * rows, m = Math.floor(n * clamp(k)); for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i % cols) * gap + gap / 2, cy = y - h / 2 + Math.floor(i / cols) * gap + gap / 2; ctx.beginPath(); ctx.arc(cx, cy, i < m ? 7 : 4.5, 0, TAU); ctx.fillStyle = i < m ? col : 'rgba(169,188,198,.22)'; if (i < m && i > m - 40) { ctx.globalAlpha = 0.35; ctx.arc(cx, cy, 14, 0, TAU); } ctx.fill(); ctx.globalAlpha = 1; } }
/** a glowing bar (stroke + faint fill) */
export function bar(x, base, w, h, col, p = 1) { if (h * p <= 1) return; const y = base - h * p; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h * p, 18); ctx.fill(); ctx.restore(); glow(() => { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h * p, 18); }, col, 5, 1, 1200); }

// ───────────── text, tags, cards ─────────────
/** text with the style's fonts. o: { f: 'cap'|'body'|'num'|'note'|'lat', col, align, glow, sc, rot } */
export function text(s, x, y, size, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(sc, sc);
  ctx.font = font(o.f || 'cap', size); ctx.letterSpacing = '0px'; ctx.direction = isRTL(s) ? 'rtl' : 'ltr'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.glow) { ctx.globalAlpha = 0.25; ctx.strokeStyle = o.col || T.amber; ctx.lineWidth = size * 0.09; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.col || T.fog; ctx.fillText(s, 0, 0); ctx.restore();
}
export const num = (v, x, y, size, col = T.amber, sc = 1) => text(Math.round(v).toLocaleString('en-US'), x, y, size, { f: 'num', col, sc, glow: true });
/** a label tag: kind 'dark' (default), 'amber', 'red', 'paper' */
export function tag(s, x, y, size, kind = 'dark', sc = 1, rot = 0, light = false) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = font(/[\u0600-\u06FF]/.test(s) ? 'cap' : 'lat', size); ctx.letterSpacing = '0px';
  const w = ctx.measureText(s).width + size * 1.2, h = size * 1.7; const K = { dark: [light ? 'rgba(20,26,51,.85)' : 'rgba(8,12,26,.72)', T.fog, 'rgba(169,188,198,.35)'], amber: [T.amber, T.ink, 'rgba(0,0,0,0)'], red: [T.brick, '#F6EDE0', 'rgba(0,0,0,0)'], paper: [T.paper, T.ink, 'rgba(0,0,0,0)'] }[kind];
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillStyle = K[0]; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, kind === 'paper' ? 8 : h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = K[2]; ctx.stroke(); ctx.fillStyle = K[1]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = isRTL(s) ? 'rtl' : 'ltr'; ctx.fillText(s, 0, size * 0.05); ctx.restore();
}
/** an evidence card (paper, torn bottom edge, optional pin). content: { big, title, sub } */
export function card(x, y, w, h, rot, sc, c = {}) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = T.paper; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2 - 12);
  for (let i = 0; i <= 18; i++) ctx.lineTo(w / 2 - (w / 18) * i, h / 2 - (i % 2 ? 0 : 12) - (i % 3) * 2); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';
  if (c.big) text(c.big, 0, -h * 0.08, c.bigSize || 150, { f: 'num', col: T.ink }); if (c.title) text(c.title, 0, h * 0.26, c.titleSize || 44, { f: 'cap', col: T.ink }); if (c.sub) text(c.sub, 0, h * 0.40, 26, { f: 'lat', col: '#4A4034' });
  if (c.pin !== false) pin(0, -h / 2 + 2, 1 / 1); ctx.restore();
}
export function pin(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; ctx.fillStyle = T.brick; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-4, -4, 4, 0, TAU); ctx.fill(); ctx.restore(); }
/** red thread from a to b, drawn on by p (0..1) */
export function thread(a, b, p = 1, sag = 60, col = T.brick) {
  if (p <= 0) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.2; ctx.setLineDash([L, L * 2]); ctx.lineDashOffset = L * (1 - eio(p)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke(); ctx.restore(); if (p > 0.02) pin(a[0], a[1]); if (p > 0.98) pin(b[0], b[1]);
}
/** a figure label: leader line + small SG Kara note ("شکل ۱ · ..."). from -> to is the leader, the text sits at `to` */
export function fig(s, from, to, p = 1, align = 'right', light = false) {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha = fade(p, 0, 1); ctx.strokeStyle = light ? 'rgba(20,26,51,.55)' : 'rgba(232,238,240,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(lerp(from[0], to[0], eo(p)), lerp(from[1], to[1], eo(p))); ctx.stroke();
  text(s, to[0] + (align === 'right' ? 6 : -6), to[1] - 16, 34, { f: 'note', col: light ? T.navy : T.fog, align }); ctx.restore();
}
/** a claim that gets struck out in red (a wrong theory). p = how much of the strike is drawn */
export function claim(s, x, y, p = 0, sc = 1, rot = 0.04, light = false) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = font('body', 44); const w = ctx.measureText(s).width + 70; ctx.fillStyle = light ? 'rgba(20,26,51,.08)' : 'rgba(232,238,240,.08)'; ctx.beginPath(); ctx.roundRect(-w / 2, -58, w, 116, 18); ctx.fill();
  text(s, 0, 4, 44, { f: 'body', col: light ? T.navy : T.fog }); if (p > 0) { ctx.strokeStyle = T.brick; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 - 12, 8); ctx.lineTo(lerp(-w / 2 - 12, w / 2 + 12, eo(p)), 8 - 20 * eo(p)); ctx.stroke(); } ctx.restore();
}
export function stamp(s, x, y, sc = 1, rot = -0.12, col = T.brick) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.92; ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-150, -62, 300, 124, 16); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-140, -52, 280, 104, 10); ctx.stroke(); text(s, 0, 6, 62, { f: 'num', col }); ctx.restore(); }
