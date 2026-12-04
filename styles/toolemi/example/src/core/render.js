// draw(t, shots): renders film time t (a pure function of t). Shared by main.js (browser) and the Node preview.
// Toolemi look: no flashes or punches; a slow push-in during each shot and a mist wipe between shots.
import { W, H, ctx, clamp, eio } from './lib.js';
import { T } from './timing.js';
import { drawCaption } from './captions.js';
import { trans } from './variety.js';

export function draw(t, S) {
  t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const push = 1 + (sh.zoom ?? 0.05) * eio(clamp(lt / d)); const [cx, cy] = sh.cam || [540, 820];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(push, push); ctx.translate(-cx, -cy); sh.draw(lt, d, t); ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; if (i > 0) trans(sh.trans, lt, !!sh.light);
  const fade = Math.min(clamp(t / 0.35), clamp((T.dur - t) / 0.45)); if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawCaption(t);
}
