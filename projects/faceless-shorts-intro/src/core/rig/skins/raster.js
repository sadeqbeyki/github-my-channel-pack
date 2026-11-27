// raster.js - turns cut-out artwork into a rig skin (so your own character can use the same skeleton as Box Buddy).
// You provide the PARTS as images of the same size as the source drawing (everything outside the part transparent), and the joints in source pixels:
//   rasterSkin({
//     geometry: { hipX, thigh, shin, ankleH, shoulderX, shoulderY, upper, fore, ... },     // bone lengths in source px (measure from the joints below)
//     torso: { img, origin: [x, y] },                       // origin = pelvis: bottom centre of the body in source px
//     armL/armR: { up: {img, shoulder:[x,y], elbow:[x,y]}, low: {img, elbow:[x,y], hand:[x,y]} },
//     legL/legR: { up: {img, hip:[x,y], knee:[x,y]}, low: {img, knee:[x,y], ankle:[x,y]}, shoe: {img, ankle:[x,y]} },
//     mouth: optional function (ctx, J) painting a mouth over the face (for lip-sync)
//   })
// Each segment is drawn rotated about its start joint so it follows the bone the solver computed. A small cap hides the seam at elbows and knees.
const INK = '#1A1A1E';
const seg = (ctx, img, p0, p1, A, B, cap) => {                              // draw `img` so its joint p0 sits at A and the segment p0->p1 points along the angle of A->B
  const rest = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), now = Math.atan2(B[1] - A[1], B[0] - A[0]);
  ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(now - rest); ctx.drawImage(img, -p0[0], -p0[1]); ctx.restore();
};
const joint = (ctx, p, r, fill) => { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); };
export function rasterSkin(S) {
  const G = S.geometry, capFill = S.capFill || '#EFEFEC', capR = S.capR || 17;
  return {
    geometry: G,
    shadow(ctx, J) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(J.pelvis[0], 6, G.shadowW || 140, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); },
    leg(ctx, L) {
      const P = L.side < 0 ? S.legL : S.legR;
      seg(ctx, P.up.img, P.up.hip, P.up.knee, L.hip, L.knee); seg(ctx, P.low.img, P.low.knee, P.low.ankle, L.knee, L.ankle);
      if (Math.abs(L.a2 - L.a1) > 0.1) joint(ctx, L.knee, capR * 0.62, capFill);
      ctx.save(); ctx.translate(L.ankle[0], L.ankle[1]); ctx.rotate(L.footAngle + L.side * 0.06); ctx.drawImage(P.shoe.img, -P.shoe.ankle[0], -P.shoe.ankle[1]); ctx.restore();
    },
    arm(ctx, A, J) {
      const P = A.side < 0 ? S.armL : S.armR;
      seg(ctx, P.up.img, P.up.shoulder, P.up.elbow, A.sh, A.el); seg(ctx, P.low.img, P.low.elbow, P.low.hand, A.el, A.hand);
      const bent = Math.abs(((A.a2 - A.a1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (Math.abs(A.a2 - A.a1) > 0.12) joint(ctx, A.el, capR * 0.8, capFill);
    },
    torso(ctx, J) {
      ctx.save(); ctx.translate(J.torsoOrigin[0], J.torsoOrigin[1]); ctx.rotate(J.lean); ctx.scale(1, J.sq);
      ctx.drawImage(S.torso.img, -S.torso.origin[0], -S.torso.origin[1]); if (S.mouth) S.mouth(ctx, J); ctx.restore();
    },
  };
}
export default rasterSkin;
