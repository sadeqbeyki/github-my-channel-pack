// "Box Buddy": the default generic skin (flat colours, canvas shapes only, no images). Copy this file to make your own skin:
// a skin = geometry (bone lengths) + painters for torso / arm / leg (+ shadow). Swap the painters for ctx.drawImage(...) to use artwork.
const INK = '#1A1A1E', BODY = '#7FD6EA', BODY2 = '#B5ECF6', WHITE = '#FFFFFF', CUFF = '#FFD23F', SHOE = '#F4F1EA', MOUTH = '#5A1E26', TONGUE = '#E86A7A';
export const geometry = { hipX: 62, thigh: 88, shin: 84, ankleH: 20, footSpread: 6, shoulderX: 204, shoulderY: 118, upper: 86, fore: 80, bodyW: 400, bodyH: 330, drawW: 560 };

const tube = (ctx, p, q, w, fill) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = INK; ctx.lineWidth = w + 12; ctx.stroke(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

export const shadow = (ctx, J) => { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(J.pelvis[0], 6, Math.max(120, 190 - Math.abs(J.pelvis[1]) * 0.6), 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };

export function leg(ctx, L, J) {
  ctx.save(); tube(ctx, L.hip, L.knee, 30, WHITE); tube(ctx, L.knee, L.ankle, 27, WHITE);
  // shoe: a rounded blob under the ankle, toes pointing slightly outward
  ctx.translate(L.ankle[0], L.ankle[1]); ctx.rotate(L.footAngle + L.side * 0.1);
  rr(ctx, -34 + L.side * 4, -6, 74, 32, 16); ctx.fillStyle = SHOE; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

export function arm(ctx, A, J, layer) {
  ctx.save(); tube(ctx, A.sh, A.el, 28, WHITE); tube(ctx, A.el, A.hand, 25, WHITE);
  // cuff + glove (a mitten with a thumb), oriented along the forearm
  const ang = A.a2; ctx.translate(A.hand[0], A.hand[1]); ctx.rotate(ang - Math.PI / 2);
  rr(ctx, -19, -34, 38, 14, 6); ctx.fillStyle = CUFF; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 30, 0, 0, Math.PI * 2); ctx.fillStyle = WHITE; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-A.side * 24, -2, 10, 16, -A.side * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(A.sh[0], A.sh[1], 3, 0, 0);
}

export function torso(ctx, J) {
  const G = geometry; ctx.save(); ctx.translate(J.torsoOrigin[0], J.torsoOrigin[1]); ctx.rotate(J.lean); ctx.scale(1, J.sq);
  rr(ctx, -G.bodyW / 2, -G.bodyH, G.bodyW, G.bodyH, 70); ctx.fillStyle = INK; ctx.fill();
  ctx.translate(0, -8); rr(ctx, -G.bodyW / 2, -G.bodyH, G.bodyW, G.bodyH, 70); ctx.fillStyle = BODY; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  rr(ctx, -G.bodyW / 2 + 26, -G.bodyH + 24, 90, 18, 9); ctx.fillStyle = BODY2; ctx.fill();            // highlight
  // face
  const ex = 68, ey = -G.bodyH + 118, look = J.look, bl = 1 - J.blink * 0.92;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * ex + look[0], ey + look[1]); ctx.scale(1, Math.max(0.08, bl));
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 34, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(s * ex - 30, ey - 58); ctx.quadraticCurveTo(s * ex, ey - 72 - (J.mouth * 8), s * ex + 30, ey - 58); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  }
  mouth(ctx, 0, ey + 98, J.mouth, J.round);
  ctx.restore();
}

/** mouth: openness 0 = closed smile … 1 = wide open; round 0..1 = "oo" */
export function mouth(ctx, x, y, open, round) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (open < 0.07 && round < 0.1) { ctx.beginPath(); ctx.moveTo(-46, -4); ctx.quadraticCurveTo(0, 34, 46, -4); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); }
  else {
    const w = 46 * (1 - round * 0.55) + open * 8, h = 12 + open * 46 + round * 22;
    ctx.beginPath(); ctx.ellipse(0, h * 0.45, w, h, 0, 0, Math.PI * 2); ctx.fillStyle = MOUTH; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    if (open > 0.3) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, h * 0.45, w, h, 0, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, h * 1.25, w * 0.6, h * 0.55, 0, 0, Math.PI * 2); ctx.fillStyle = TONGUE; ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
}
export default { geometry, shadow, leg, arm, torso };
