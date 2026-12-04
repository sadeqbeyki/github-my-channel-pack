// Captions (Persian, right-to-left): 1-4 words, Vazirmatn Black, white with a thick ink outline, ONE yellow word, lower third.
// Each script line has "caps": "میخوای *ویدیو بسازی | ولی نه میخوای"  ("|" = next caption, "*" = the yellow word).
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
// RTL rules: letterSpacing is ALWAYS 0 (any spacing breaks the joined Arabic-script letters), and words are laid out right → left.
import { ctx, clamp, lerp, seg, eo, eob, isRTL } from './lib.js';
import { T, lineWords, norm } from './timing.js';

export const CAP = { y: 1585, size: 62, maxW: 820 };
let caps = [];

// Latin names/words that follow each other (e.g. two Latin names in a row) stay ONE unit in an RTL caption, so their left-to-right order is not reversed
const isLat = (s) => /[A-Za-z]/.test(s) && !/[\u0600-\u06FF]/.test(s);
const mergeLatin = (ws) => { const out = []; for (const w of ws) { const l = out[out.length - 1]; if (l && isLat(l.txt) && isLat(w.txt)) { l.txt += ' ' + w.txt; l.hi = l.hi || w.hi; } else out.push({ ...w }); } return out; };

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps || ln.text).split('|').map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = norm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (norm(w.w) === first || (first.length > 2 && norm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: mergeLatin(c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') }))) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size, RTL = c.words.some((w) => isRTL(w.txt)), a = eo(clamp(lt / 0.2));
  ctx.save(); ctx.font = `700 ${size}px Shabnam`; ctx.letterSpacing = '0px';
  c.words.forEach((w) => { ctx.direction = isRTL(w.txt) ? 'rtl' : 'ltr'; w.w = ctx.measureText(w.txt).width; });
  const sp = size * 0.28, width = (ws) => ws.reduce((x, w) => x + w.w, 0) + sp * Math.max(0, ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) { let best = null; for (let i = 1; i < c.words.length; i++) { const x = c.words.slice(0, i), y = c.words.slice(i), m = Math.max(width(x), width(y)); if (!best || m < best.m) best = { m, l: [x, y] }; } lines = best.l; }
  const lh = size * 1.3, bw = Math.min(900, Math.max(...lines.map(width)) + 96), bh = lines.length * lh + 44, cy = CAP.y + (1 - a) * 18;
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,12,26,.76)'; ctx.beginPath(); ctx.roundRect(540 - bw / 2, cy - bh / 2, bw, bh, 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((ln, li) => {
    let x = RTL ? width(ln) / 2 : -width(ln) / 2; const y = cy - ((lines.length - 1) * lh) / 2 + li * lh, order = RTL ? ln : ln;
    for (const w of order) {
      ctx.direction = isRTL(w.txt) ? 'rtl' : 'ltr'; if (RTL) x -= w.w; const px = 540 + x;
      ctx.fillStyle = w.hi ? '#F2B33D' : '#F4F1EA'; ctx.fillText(w.txt, px, y); if (w.hi) ctx.fillRect(px, y + size * 0.52, w.w, 5);
      x = RTL ? x - sp : x + w.w + sp;
    }
  });
  ctx.restore();
}
