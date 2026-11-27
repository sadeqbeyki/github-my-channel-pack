// معرفی مهارت «فیس‌لس شُرتز»: the shot list (Inside Out style, the user's own mascot, Persian RTL).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// A shot runs until the next shot's `at`. Cut = L(i) - 0.08 (the picture changes just before the line is spoken).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as P from './core/props.js';

const { fa, chip, pop, fadeIn, mascot, hopAt } = P;
const g = (lt, t0, d = 1.0, peak = 1.7, wave = 0) => { const k = eo(clamp((lt - t0) / 0.22)) * (1 - eio(clamp((lt - t0 - d) / 0.28))); return k * peak + (k > 0.5 ? wave * Math.sin((lt - t0) * 13) * k : 0); };
const walk = (lt, x0, x1, t0 = 0.05, dur = 0.7) => { const p = clamp((lt - t0) / dur), mv = x0 !== x1 && p > 0 && p < 1; return { x: lerp(x0, x1, eio(p)), pose: mv ? (x1 > x0 ? 'right' : 'left') : 'front', hop: mv ? Math.abs(Math.sin(lt * 9)) * 16 : 0 }; };
// the five "what it makes" icons, positions read right → left in the order they are spoken
const GRID = [
  { w: 'متن', line: 3, x: 850, y: 400, icon: (x, y, s) => P.pageIcon(x, y, s, 'text'), label: 'متن' },
  { w: 'صدا', line: 3, x: 540, y: 400, icon: (x, y, s) => P.speakerIcon(x, y, s, 0), label: 'صدا' },
  { w: 'زیرنویس', line: 3, x: 230, y: 400, icon: (x, y, s) => P.captionIcon(x, y, s), label: 'زیرنویس' },
  { w: 'تصویر', line: 3, x: 695, y: 740, icon: (x, y, s) => P.filmIcon(x, y, s), label: 'تصویر متحرک' },
  { w: 'موسیقی', line: 3, x: 385, y: 740, icon: (x, y, s) => P.noteIcon(x, y, s), label: 'موسیقی' },
];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cutW = (w, l) => Wd(w, l) - 0.08;

  // ── 1 · hook: no camera, no money ───────────────────────────────────────
  {
    const st = 0, v = Wd('ویدیو', 0) - st, cam = Wd('دوربین', 0) - st, cx = Wd('دوربین', 0, 'e') - st, mo = Wd('دستت', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 800], note: 'mascot + video icon, camera ✗, money ✗',
      draw(lt, d, t) {
        P.bg(t);
        mascot(540, 1290, 520, { sx: pop(lt, 0.05, 0.35), sy: pop(lt, 0.05, 0.35), hop: hopAt(lt, v, 60) + hopAt(lt, mo, 60), armR: Math.min(2.8, g(lt, 0.05, 0.9, 2.5, 0.3) + g(lt, mo - 0.1, 0.9, 1.6)), armL: g(lt, cam - 0.1, 0.9, 1.6), t });
        P.playIcon(540, 500, 1.35 * pop(lt, v, 0.3));
        P.cameraIcon(240, 560, 1.15 * pop(lt, cam, 0.3)); P.cross(240, 560, 0.85 * pop(lt, cam + 0.5, 0.25), 1);
        P.coin(840, 560, 1.15 * pop(lt, mo, 0.3), '$'); P.cross(840, 560, 0.85 * pop(lt, mo + 0.55, 0.25), 1);
        chip('ویدیو', 540, 700, 64, C.ink, C.white, pop(lt, v + 0.15, 0.25));
        chip('دوربین', 240, 730, 58, C.pink, C.white, pop(lt, cam + 0.15, 0.25));
        chip('پول', 840, 730, 58, C.cyan, C.ink, pop(lt, mo + 0.15, 0.25));
      } });
    cue(0.15, 'pop', { gain: 0.5 }); cue(v, 'pop'); cue(cam, 'pop'); cue(cam + 0.5, 'thud', { gain: 0.5 }); cue(mo, 'pop'); cue(mo + 0.55, 'thud', { gain: 0.5 });
  }

  // ── 2 · the skill's name, and where it runs ─────────────────────────────
  {
    const st = cut(1), sk = Wd('مهارت', 1) - st, nm = Wd('فیس‌لس', 1) - st, c1 = Wd('Claude', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'skill name card + Claude chip',
      draw(lt, d, t) {
        P.bg(t);
        const m = walk(lt, 540, 250, 0.1, 0.7); mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop + hopAt(lt, nm, 70), armR: g(lt, nm - 0.1, 1.4, 1.5, 0.2), t });
        const s1 = pop(lt, sk, 0.3); if (s1 > 0 && lt < nm + 0.05) { P.sparkle(300, 420, 1.2 * s1, lt * 1.5); P.sparkle(780, 520, 0.9 * s1, -lt); chip('مهارت', 540, 470, 90, C.yellow, C.ink, s1); }
        const s2 = pop(lt, nm, 0.4);
        if (s2 > 0) {
          ctx.save(); ctx.translate(540, 440); ctx.scale(s2, s2);
          rr(-440, -165, 880, 330, 48); ctx.fillStyle = C.ink; ctx.fill(); ctx.translate(0, -14);
          rr(-440, -165, 880, 330, 48); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke();
          ctx.restore();
          fa('فیس‌لس شُرتز', 540, 400, 150, C.ink, { sc: s2 });
          chip('Faceless Shorts', 540, 520, 54, C.pink, C.white, s2);
        }
        chip('Claude', 760, 790, 84, C.ink, C.white, pop(lt, c1, 0.3));
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(sk, 'pop'); cue(nm, 'sparkle', { gain: 0.8 }); cue(c1, 'pop', { gain: 0.6 });
  }

  // ── 3 · one topic in → a finished vertical video out ────────────────────
  {
    const st = cut(2), tp = Wd('موضوع', 2) - st, vd = Wd('ویدیوی', 2) - st, ov = Wd('عمودی', 2) - st, fin = Wd('کامل', 2) - st;
    const TXT = 'چرا آسمون آبیه؟';
    add({ id: 'S03', at: st, cam: [540, 760], note: 'topic box types a topic, vertical phone pops out',
      draw(lt, d, t) {
        P.bg(t);
        // input box
        const bp = pop(lt, 0.05, 0.35); ctx.save(); ctx.translate(540, 470); ctx.scale(bp, bp);
        rr(-430, -85, 860, 190, 40); ctx.fillStyle = C.ink; ctx.fill(); ctx.translate(0, -12);
        rr(-430, -85, 860, 190, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        chip('موضوع', 830, 330, 48, C.yellow, C.ink, pop(lt, tp, 0.3));
        const n = Math.floor(clamp((lt - tp - 0.1) / 0.9) * TXT.length);
        if (n > 0 && bp > 0.9) { ctx.save(); ctx.font = '900 84px Vazirmatn'; ctx.letterSpacing = '0px'; ctx.direction = 'ltr'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(TXT.slice(0, n), 800, 458);
          if (Math.sin(lt * 10) > 0) { const w = ctx.measureText(TXT.slice(0, n)).width; rr(800 - w - 26, 418, 8, 80, 4); ctx.fill(); } ctx.restore(); }
        // arrow + phone
        const ps = pop(lt, vd, 0.4);
        if (ps > 0) { ctx.save(); ctx.globalAlpha = clamp(ps); ctx.translate(560, 700); ctx.beginPath(); ctx.moveTo(-28, -40); ctx.lineTo(28, -40); ctx.lineTo(28, 0); ctx.lineTo(62, 0); ctx.lineTo(0, 62); ctx.lineTo(-62, 0); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
        if (ps > 0) { ctx.save(); ctx.translate(700, 1020); ctx.scale(ps, ps); ctx.translate(-700, -1020); P.phone(700, 1020, 310, C.navy); P.playIcon(700, 1020, 0.9); ctx.restore(); }
        chip('۹:۱۶', 330, 770, 70, C.pink, C.white, pop(lt, ov, 0.3));
        P.check(910, 800, 1.1 * pop(lt, fin, 0.3));
        mascot(250, 1290, 420, { armR: g(lt, vd - 0.05, 1.3, 1.3), hop: hopAt(lt, fin, 60), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tp + 0.1, 'tock', { gain: 0.4 }); cue(tp + 0.3, 'tock', { gain: 0.4 }); cue(tp + 0.5, 'tock', { gain: 0.4 }); cue(tp + 0.7, 'tock', { gain: 0.4 });
    cue(vd, 'zip', { gain: 0.6 }); cue(vd + 0.3, 'plop'); cue(fin, 'sparkle', { gain: 0.6 });
  }

  // ── 4 · text, voice, captions, animation, music ─────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 720], note: 'five icons pop in spoken order (right → left)',
      draw(lt, d, t) {
        P.bg(t);
        GRID.forEach((g) => { const e = Wd(g.w, g.line) - st, s = pop(lt, e, 0.32); g.icon(g.x, g.y, s); chip(g.label, g.x, g.y + 150, 54, C.ink, C.white, pop(lt, e + 0.1, 0.25)); });
        const m = walk(lt, 250, 540, 0.05, 0.6), ev = (w) => Wd(w, 3) - st;
        mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop, armR: Math.max(g(lt, ev('متن') - 0.1, 0.8, 1.9), g(lt, ev('تصویر') - 0.1, 0.8, 1.5)), armL: Math.max(g(lt, ev('زیرنویس') - 0.1, 0.8, 1.9), g(lt, ev('موسیقی') - 0.1, 0.8, 1.5)), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); GRID.forEach((g) => cue(Wd(g.w, g.line), 'pop', { gain: 0.7 }));
  }
  {
    const st = cutW('همه‌اش', 3);
    add({ id: 'S05', at: st, cam: [540, 620], zoom: 0.08, note: 'icons fly into a </> badge: "all made with code"',
      draw(lt, d, t) {
        P.bg(t);
        const k = eio(seg(lt, 0.05, 0.5));
        GRID.forEach((g, i) => { const x = lerp(g.x, 540, k), y = lerp(g.y, 560, k), s = 1 - 0.78 * k; g.icon(x, y, Math.max(0.02, s)); });
        P.codeBadge(540, 560, 2.0 * pop(lt, 0.4, 0.35));
        chip('با کد', 540, 790, 78, C.yellow, C.ink, pop(lt, Wd('کد', 3) - st, 0.3));
        mascot(540, 1290, 420, { armL: g(lt, 0.4, 1.2, 1.7), armR: g(lt, 0.4, 1.2, 1.7), hop: hopAt(lt, 0.45, 50), t });
      } });
    cue(st, 'zip', { gain: 0.7 }); cue(st + 0.45, 'slam', { gain: 0.4 });
  }

  // ── 5 · no AI images or video, no cost ──────────────────────────────────
  {
    const st = cut(4), pic = Wd('عکس', 4) - st, vid = Wd('ویدیوی', 4) - st, ai = Wd('هوش', 4) - st, hz = Wd('هیچ', 4) - st, cost = Wd('هزینه', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'AI picture/video ✗, then a zero coin + "free"',
      draw(lt, d, t) {
        P.bg(t);
        const gone = 1 - seg(lt, hz - 0.1, hz + 0.2);
        ctx.save(); ctx.globalAlpha = gone;
        P.pictureIcon(330, 520, 1.3 * pop(lt, pic, 0.3)); P.filmIcon(750, 520, 1.3 * pop(lt, vid, 0.3));
        const sp = pop(lt, ai, 0.3); P.sparkle(190, 380, 1.1 * sp, lt * 2); P.sparkle(890, 400, 1.0 * sp, -lt * 2); P.sparkle(540, 400, 0.8 * sp, lt);
        chip('هوش مصنوعی', 540, 805, 66, C.pink, C.white, pop(lt, ai + 0.05, 0.3));
        P.cross(540, 520, 1.45 * pop(lt, ai + 0.35, 0.3));
        ctx.restore();
        const cs = pop(lt, cost, 0.4);
        P.coin(540, 520, 2.1 * cs, '۰'); chip('رایگان', 540, 790, 90, P.GREEN, C.white, pop(lt, cost + 0.2, 0.3));
        const m = walk(lt, 540, 840, 0.1, 0.8); mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop + hopAt(lt, cost + 0.1, 70), armL: g(lt, pic - 0.1, 1.2, 1.6), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(pic, 'pop'); cue(vid, 'pop'); cue(ai, 'sparkle', { gain: 0.5 }); cue(ai + 0.35, 'thud', { gain: 0.6 }); cue(cost, 'plop'); cue(cost + 0.2, 'sparkle', { gain: 0.7 });
  }

  // ── 6 · according to the skill's own documentation ──────────────────────
  {
    const st = cut(5), doc = Wd('مستندات', 5) - st, sk = Wd('Skill', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 640], note: 'source on screen: the skill documentation (SKILL.md)',
      draw(lt, d, t) {
        P.bg(t);
        P.pageIcon(540, 500, 2.5 * pop(lt, 0.1, 0.35), 'doc');
        chip('مستندات', 540, 230, 84, C.yellow, C.ink, pop(lt, doc, 0.3));
        chip('SKILL.md', 540, 830, 76, C.ink, C.white, pop(lt, sk, 0.3));
        mascot(840, 1290, 420, { armL: g(lt, doc - 0.05, 1.5, 1.7), hop: hopAt(lt, doc, 50), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(doc, 'pop'); cue(sk, 'pop', { gain: 0.7 });
  }

  // ── 7 · six styles ──────────────────────────────────────────────────────
  {
    const st = cutW('شش', 5), a = Wd('سبک', 5) - st, g1 = Wd('سه‌بعدی', 5) - st, g2 = Wd('کاغذ', 5) - st;
    const CARDS = [
      { x: 790, y: 345, c: C.cyan, l: 'علمی سه‌بعدی', i: P.iCube }, { x: 290, y: 345, c: C.pinkLight, l: 'معمایی', i: P.iMagnifier },
      { x: 790, y: 675, c: C.yellow, l: 'اشعه‌ی ایکس', i: P.iXray }, { x: 290, y: 675, c: C.skin, l: 'استیک‌من', i: P.iStick },
      { x: 790, y: 1005, c: '#CFE8D2', l: 'تاریخ روی کاغذ', i: P.iPaper }, { x: 290, y: 1005, c: C.pink, l: 'قصه‌ی بامزه', i: P.iLaugh },
    ];
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.03, note: 'six style cards; 3D science and paper history highlighted',
      draw(lt, d, t) {
        P.bg(t);
        chip('۶ سبک', 540, 100, 66, C.ink, C.yellow, pop(lt, 0.02, 0.3));
        CARDS.forEach((c, i) => P.styleCard(c.x, c.y, 440, 290, c.c, c.l, c.i, pop(lt, a - 0.1 + i * 0.3, 0.35),
          (i === 0 ? clamp(1 - Math.abs(lt - g1 - 0.3) * 1.4) : i === 4 ? clamp(1 - Math.abs(lt - g2 - 0.3) * 1.4) : 0)));
      } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + a - 0.1 + i * 0.3, 'pop', { gain: 0.5 }); cue(st + g1, 'sparkle', { gain: 0.5 }); cue(st + g2, 'sparkle', { gain: 0.5 });
  }

  // ── 8 · the voice: made locally for free … ──────────────────────────────
  {
    const st = cut(6), mk = Wd('بسازه', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], note: 'waveform panel + speaker: it can make the voice itself',
      draw(lt, d, t) {
        P.bg(t);
        const ps = pop(lt, 0.05, 0.35); ctx.save(); ctx.translate(540, 560); ctx.scale(ps, ps);
        rr(-430, -210, 860, 440, 48); ctx.fillStyle = C.ink; ctx.fill(); ctx.translate(0, -14); rr(-430, -210, 860, 440, 48); ctx.fillStyle = C.navy; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        if (ps > 0.9) { P.wave(540, 550, 700, 260, t, clamp((lt - 0.2) * 2), C.pink); P.speakerIcon(850, 400, 0.8 * pop(lt, 0.2, 0.3), t); }
        chip('صدای رایگان', 720, 900, 80, C.cyan, C.ink, pop(lt, mk, 0.3));
        const m = walk(lt, -150, 270, 0, 0.9); mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop + hopAt(lt, mk, 60), armR: g(lt, 1.0, 1.4, 1.4, 0.2), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.6 }); cue(mk, 'sparkle', { gain: 0.5 });
  }
  // ── … or your own recording ─────────────────────────────────────────────
  {
    const st = cutW('یا', 6), yo = Wd('خودت', 6) - st, rec = Wd('ضبط', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 700], note: 'microphone + REC dot: your own voice',
      draw(lt, d, t) {
        P.bg(t);
        P.micIcon(540, 520, 2.3 * pop(lt, 0.05, 0.35)); P.recDot(800, 330, pop(lt, rec, 0.25), t);
        chip('REC', 900, 330, 44, C.red, C.white, pop(lt, rec, 0.25));
        chip('صدای خودت', 380, 910, 80, C.yellow, C.ink, pop(lt, yo, 0.3));
        const m = walk(lt, 270, 840, 0.05, 0.8); mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop + hopAt(lt, yo, 60), armL: g(lt, yo - 0.1, 1.2, 1.6), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop'); cue(yo, 'pop', { gain: 0.7 });
  }

  // ── 9 · three steps: topic → plan → "build" ─────────────────────────────
  {
    const st = cut(7), s1 = Wd('موضوع', 7) - st, s2 = Wd('طرح', 7) - st, s3 = Wd('بساز', 7) - st;
    const ROWS = [{ y: 300, n: '۱', t: 'موضوع رو بگو', at: s1, col: C.cyan }, { y: 530, n: '۲', t: 'طرح رو ببین', at: s2, col: C.pink }, { y: 760, n: '۳', t: 'بگو «بساز»', at: s3, col: C.yellow }];
    add({ id: 'S11', at: st, cam: [540, 700], note: 'three steps, last one is a pressed "build" button',
      draw(lt, d, t) {
        P.bg(t);
        ROWS.forEach((r, i) => {
          const s = pop(lt, r.at - 0.05, 0.35); if (s <= 0) return;
          ctx.save(); ctx.translate(540, r.y); ctx.scale(s, s);
          rr(-430, -90, 860, 190, 46); ctx.fillStyle = C.ink; ctx.fill(); ctx.translate(0, -12);
          rr(-430, -90, 860, 190, 46); ctx.fillStyle = i === 2 ? C.yellow : C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
          circle(340, 5, 62, r.col); ctx.beginPath(); ctx.arc(340, 5, 62, 0, 7); ctx.stroke(); ctx.restore();
          fa(r.n, 540 + 340, r.y - 7, 78, C.ink, { sc: s }); fa(r.t, 540 + 20, r.y - 7, 74, C.ink, { sc: s });
          if (i < 2) P.check(540 - 340, r.y - 7, 0.85 * pop(lt, r.at + 0.5, 0.3));
        });
        if (lt > s3 + 0.3) { const k = clamp((lt - s3 - 0.3) * 4); for (let i = 0; i < 5; i++) P.sparkle(120 + i * 210, 660 + (i % 2) * 220, 0.9 * k * (0.7 + 0.3 * Math.sin(t * 6 + i)), t * 2 + i); }
        const m = walk(lt, 840, 540, 0, 0.7); mascot(m.x, 1290, 420, { pose: m.pose, hop: m.hop + hopAt(lt, s3 + 0.2, 80), armL: g(lt, s1 - 0.1, 0.9, 1.9), armR: Math.max(g(lt, s2 - 0.1, 0.9, 1.9), g(lt, s3, 1.3, 2.6, 0.3)), t });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(s1, 'pop'); cue(s1 + 0.5, 'tock'); cue(s2, 'pop'); cue(s2 + 0.5, 'tock'); cue(s3, 'pop'); cue(s3 + 0.3, 'sparkle', { gain: 0.8 });
  }

  // ── 10 · no face, no cost: only your idea ───────────────────────────────
  {
    const st = cut(8), no = Wd('چهره', 8) - st, id = Wd('ایده‌ی', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.07, note: 'the video plays on a phone with the mascot inside; idea bulb',
      draw(lt, d, t) {
        P.bg(t);
        const ps = pop(lt, 0.02, 0.4); ctx.save(); ctx.translate(540, 620); ctx.scale(ps, ps); ctx.translate(-540, -620);
        P.phone(540, 620, 400, C.yellow);
        ctx.save(); rr(540 - 180, 620 - 330, 360, 660, 40); ctx.clip(); mascot(540, 880, 300, { hop: hopAt(lt, no, 40), t }); ctx.restore();
        ctx.restore();
        P.bulb(840, 300, 1.7 * pop(lt, id, 0.35)); P.sparkle(230, 330, 1.0 * pop(lt, id + 0.1, 0.3), t * 2); P.sparkle(930, 640, 0.8 * pop(lt, id + 0.2, 0.3), -t * 2);
        chip('فیس‌لس شُرتز', 540, 1130, 72, C.ink, C.white, pop(lt, no + 0.2, 0.3));
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop'); cue(id, 'sparkle', { gain: 0.9 });
  }

  return { shots: S, cues: CUES };
}
