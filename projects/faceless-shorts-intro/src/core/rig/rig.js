// rig.js - a small 2D skeleton for faceless-shorts characters (canvas 2D, no dependencies).
// A character = a SKIN (how each body part is drawn) + the SKELETON in this file (pelvis, torso, 2-bone arms, 2-bone legs, feet, mouth, blink).
// Poses are plain objects; the rig solves arms and legs with two-bone IK, so feet stay planted on the ground and hands reach where you point.
//
//   const rig = makeRig(skin);                       // skin: see skins/boxbuddy.js
//   drawRig(ctx, rig, pose, { x: 540, ground: 1290, scale: 1, flip: false });
//
// Units: the skin's own pixels (about 560 px tall at scale 1). y points down. Angles in radians.
// pose = {
//   dx, dy          pelvis offset (px)            lean       torso lean around the pelvis (+ = toward the character's right = screen right when unflipped)
//   squash          1 = normal; <1 squashes (a landing), >1 stretches
//   armL, armR      { raise: 0..π  (0 = hanging, π/2 = horizontal outward, π = straight up), bend: 0..2 (elbow bend)  }   or   { reach: [x, y] }  (hand target, relative to the shoulder, screen px)
//   footL, footR    { x, lift }  foot offset from its rest spot (px; lift = height above the ground, px)
//   mouth           0..1 openness (1 = wide open)   round: 0..1 (round "oo" shape)     blink 0..1 (1 = eyes closed)     look [dx, dy] pupils (px)
// }
export const TAU = Math.PI * 2;

/** two-bone IK in the plane: returns [angle of bone 1, angle of bone 2] (absolute) so the end reaches (tx, ty) from (0, 0). dir = +1/-1 picks the elbow/knee side. */
export function ik2(l1, l2, tx, ty, dir = 1) {
  let d = Math.hypot(tx, ty); const max = l1 + l2 - 0.01, min = Math.abs(l1 - l2) + 0.01;
  if (d > max) { tx *= max / d; ty *= max / d; d = max; } else if (d < min) { const k = min / Math.max(d, 1e-6); tx *= k; ty *= k; d = min; }
  const base = Math.atan2(ty, tx), a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const a1 = base + dir * a, ex = Math.cos(a1) * l1, ey = Math.sin(a1) * l1;
  return [a1, Math.atan2(ty - ey, tx - ex)];
}
export function makeRig(skin) { return { skin, g: skin.geometry }; }

/** forward kinematics for one pose: returns joint positions in the character's own space (origin = pelvis, y down) */
export function solve(rig, pose = {}) {
  const G = rig.g, P = pose, sq = P.squash ?? 1, lean = P.lean || 0;
  const out = { lean, sq, pelvis: [P.dx || 0, P.dy || 0] };
  // legs: hips on the pelvis; feet planted on the ground (ground = y of the soles when the pelvis is at its standing height)
  const stand = G.thigh + G.shin;                                    // pelvis height above the soles when the legs are straight
  const hipH = (stand * (G.kneeRest ?? 0.985) + G.ankleH - (G.hipInset || 0)) * sq;     // pelvis height: legs almost straight at rest (ankle height added)
  out.pelvisY = -hipH + out.pelvis[1];
  out.legs = [-1, 1].map((side, i) => {
    const f = (i === 0 ? P.footL : P.footR) || {}; const hx = side * G.hipX + out.pelvis[0];
    const hip = [hx, out.pelvisY - (G.hipInset || 0)];             // hips sit a little inside the torso so the legs never detach from it
    const ft = [hx + (f.x || 0) + side * (G.footSpread || 0), -(f.lift || 0) - G.ankleH];       // ankle target (ground = y 0)
    let best = null;
    for (const dir of [1, -1]) {                                       // the knee bends outward (away from the other leg)
      const [q1, q2] = ik2(G.thigh, G.shin, ft[0] - hip[0], ft[1] - hip[1], dir), k = [hip[0] + Math.cos(q1) * G.thigh, hip[1] + Math.sin(q1) * G.thigh];
      const score = side * (k[0] - (hip[0] + ft[0]) / 2); if (!best || score > best.score) best = { score, a1: q1, a2: q2, knee: k };
    }
    const { a1, a2, knee } = best;
    return { side, hip, knee, ankle: ft, a1, a2, footAngle: (f.angle || 0) - 0 };
  });
  // torso rotates around the pelvis; shoulders in the torso frame
  const tp = [out.pelvis[0], out.pelvisY];
  const rot = (x, y) => [tp[0] + x * Math.cos(lean) - y * Math.sin(lean), tp[1] + x * Math.sin(lean) + y * Math.cos(lean)];
  out.torsoOrigin = tp;
  out.arms = [-1, 1].map((side, i) => {
    const A = (i === 0 ? P.armL : P.armR) || {}; const sh = rot(side * G.shoulderX, -G.shoulderY * sq);
    let a1, a2;
    if (A.reach) {                                                       // hand target relative to the shoulder; the elbow goes down/out
      let bestA = null;
      for (const dir of [1, -1]) { const [q1, q2] = ik2(G.upper, G.fore, A.reach[0], A.reach[1], dir), ey = Math.sin(q1) * G.upper; if (!bestA || ey > bestA.ey) bestA = { q1, q2, ey }; }
      a1 = bestA.q1; a2 = bestA.q2;
    } else {
      const raise = A.raise || 0, bend = A.bend ?? 0.25;
      a1 = Math.atan2(Math.cos(raise), side * Math.sin(raise));       // raise 0 = hanging down, π/2 = horizontal outward, π = straight up
      const hy = (q) => Math.sin(a1) * G.upper + Math.sin(q) * G.fore;  // the elbow folds so the hand moves UP (toward the head)
      a2 = hy(a1 + bend) < hy(a1 - bend) ? a1 + bend : a1 - bend;
    }
    const el = [sh[0] + Math.cos(a1) * G.upper, sh[1] + Math.sin(a1) * G.upper], hand = [el[0] + Math.cos(a2) * G.fore, el[1] + Math.sin(a2) * G.fore];
    return { side, sh, el, hand, a1, a2 };
  });
  out.mouth = P.mouth || 0; out.round = P.round || 0; out.blink = P.blink || 0; out.look = P.look || [0, 0];
  return out;
}

/** draw: the skin paints each part in the right place. flip mirrors the whole character. */
export function drawRig(ctx, rig, pose, o = {}) {
  const S = rig.skin, J = solve(rig, pose), sc = o.scale ?? 1;
  ctx.save(); ctx.translate(o.x ?? 0, o.ground ?? 0); ctx.scale(sc * (o.flip ? -1 : 1), sc * (o.sy ?? 1));
  if (S.shadow) S.shadow(ctx, J);
  // order: far arm/leg behind the torso, torso, near parts in front (arm behind torso when it hangs, in front when raised)
  for (const L of J.legs) S.leg(ctx, L, J);
  for (const A of J.arms) if (A.hand[1] > A.sh[1] - 20 && Math.abs(A.hand[0] - A.sh[0]) < 90) S.arm(ctx, A, J, 'behind');
  S.torso(ctx, J);
  for (const A of J.arms) S.arm(ctx, A, J, (A.hand[1] > A.sh[1] - 20 && Math.abs(A.hand[0] - A.sh[0]) < 90) ? 'front-of-hanging' : 'front');
  ctx.restore();
  return J;
}
