// Toolemi style example: a neutral demo narration (14 shots, invented content) that shows each scene recipe. Every beat is timed to a spoken word with Wd('word', line).
// Patterns used: line-art figures that draw themselves, evidence cards pinned on the board, red thread linking clue to claim, struck-out claims, mist wipes.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T as TM } from './core/timing.js';
import { makeVariety, backdrop, doodle, roll, ic, kinetic } from './core/variety.js';
import { T, art, dots, bar, text, num, tag, card, pin, thread, fig, claim, stamp, bg, pop, fade, glow } from './core/toolemi.js';

const cnt = (lt, t0, d) => eo(clamp((lt - t0) / d));
const draw_ = (lt, t0, d = 0.9) => clamp((lt - t0) / d);                       // draw-on progress for line-art
/** draw in the local frame of a card (position, tilt, scale): used to put a portrait and a name on a card */
const onCard = (x, y, rot, sc, fn) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); fn(); ctx.restore(); };
const redX = (x, y, s, p) => { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = T.brick; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; for (const [a, b] of [[[-110, -110], [110, 110]], [[110, -110], [-110, 110]]]) { const k = a === undefined ? 0 : clamp(a === [-110, -110] ? p * 2 : p * 2 - (b[0] > 0 ? 0 : 0)); } const p1 = clamp(p * 2), p2 = clamp(p * 2 - 1); ctx.beginPath(); ctx.moveTo(-110, -110); ctx.lineTo(lerp(-110, 110, p1), lerp(-110, 110, p1)); ctx.stroke(); if (p2 > 0) { ctx.beginPath(); ctx.moveTo(110, -110); ctx.lineTo(lerp(110, -110, p2), lerp(-110, 110, p2)); ctx.stroke(); } ctx.restore(); };
/** a researcher card: faceless portrait + the real name in English (as written in the source) + a source note */
function researcher(x, y, rot, sc, p, name, note, col) {
  card(x, y, 400, 540, rot, sc, { pin: true });
  onCard(x, y, rot, sc, () => { ctx.fillStyle = 'rgba(8,12,26,.88)'; ctx.beginPath(); ctx.roundRect(-170, -215, 340, 320, 14); ctx.fill(); art.person(0, -20, 1.55, p, { col, glasses: true }); text(name, 0, 150, 36, { f: 'lat', col: T.ink }); text(note, 0, 200, 26, { f: 'lat', col: '#4A4034' }); });
}

export function buildShots(script = {}) {
  const S = [], CUES = [];
  // variety: script.json "seed" gives this video its own backdrop texture, light pool, transition order and corner marks (change the seed = a different-looking video, same style)
  const V = makeVariety(script.seed ?? 1), CORNERS = [[150, 220], [930, 220], [130, 1260], [950, 1260]];
  const add = (o) => {
    const i = S.length; o.trans = o.trans || (i === 0 ? 'mist' : V.nextTrans());
    if (o.deco !== false && i > 0 && i < 13) { const kind = V.pick('deco', ['sparks', 'burst', 'ring', 'hatch']), [dx, dy] = V.pick('corner', CORNERS), d0 = o.draw; o.draw = (lt, d, t) => { d0(lt, d, t); ctx.save(); ctx.globalAlpha = 0.75; doodle(kind, dx, dy, 0.6, clamp((lt - 0.9) / 0.8), T.amber); ctx.restore(); }; }
    S.push(o); return o;
  };
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08), cutW = (w, l) => Wd(w, l) - 0.08;

  { const st = 0, fk = Wd('نمونه‌ی', 0) - st, dr = Wd('سؤال', 0) - st, lie = Wd('سرنخ', 0) - st;
    add({ id: 'S01', at: st, zoom: 0.07, note: 'head profile draws itself; thought spiral; question; red "clue" tag with thread',
      draw(lt, d, t) { backdrop(t, false, V.profile); art.head(250, 330, 1.5, draw_(lt, 0.15, 1.4)); art.spiral(632, 615, 93, draw_(lt, fk, 1.0));
        fig('شکل ۱ · یک سؤال', [660, 560], [960, 450], draw_(lt, fk + 0.3, 0.6)); art.qmark(850, 1040, 1.0, draw_(lt, dr, 0.8)); const tp = draw_(lt, lie, 0.7);
        thread([632, 615], [540, 1210], tp, 40); tag('سرنخ', 540, 1210, 80, 'red', pop(lt, lie + 0.5, 0.3)); } });
    cue(0.2, 'whoosh', { gain: 0.3 }); cue(fk, 'pop', { gain: 0.5 }); cue(dr, 'pop', { gain: 0.5 }); cue(lie, 'tock', { gain: 0.5 }); }

  { const st = cut(1), ps = Wd('محقق', 1) - st, n1 = Wd('الف', 1) - st, n2 = Wd('ب', 1) - st, yr = Wd('سال', 1) - st;
    add({ id: 'S02', at: st, note: 'two researcher cards pinned, linked by thread, year',
      draw(lt, d, t) { backdrop(t, false, V.profile); tag('محقق', 540, 300, 74, 'amber', pop(lt, ps, 0.3));
        researcher(770, 760, 0.04, pop(lt, n1 - 0.1, 0.4), draw_(lt, n1, 0.9), 'Researcher A', 'Sample Journal', T.ink);
        researcher(310, 760, -0.04, pop(lt, n2 - 0.1, 0.4), draw_(lt, n2, 0.9), 'Researcher B', 'Sample Journal · 20XX', T.ink);
        thread([770, 500], [310, 500], draw_(lt, yr - 0.1, 0.6), 70); tag('20XX', 540, 590, 84, 'red', pop(lt, yr + 0.3, 0.3)); tag('Sample Journal · 20XX', 540, 1190, 36, 'dark', pop(lt, yr + 0.5, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(ps, 'pop', { gain: 0.5 }); cue(n1, 'tock', { gain: 0.5 }); cue(n2, 'tock', { gain: 0.5 }); cue(yr, 'thud', { gain: 0.5 }); }

  { const st = cutW('نتیجه', 1), nm = Wd('صد', 1) - st, pj = Wd('پژوهش', 1) - st, gl = Wd('کنار', 1) - st;
    add({ id: 'S03', at: st, note: 'study pages gather into one pile',
      draw(lt, d, t) { backdrop(t, false, V.profile); const sp = lerp(2.5, 0.4, eio(clamp((lt - gl) / 0.8))); art.pages(540, 600, 2.0, draw_(lt, 0.05, 1.0), sp, 5);
        num(100 * cnt(lt, nm, 1.9), 540, 1060, 250, T.amber, pop(lt, nm - 0.1, 0.3)); tag('پژوهش', 540, 1220, 72, 'dark', pop(lt, pj, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 6; i++) cue(st + nm + i * 0.32, 'tock', { gain: 0.25 }); cue(st + gl, 'zip', { gain: 0.45 }); }

  { const st = cutW('این', 1), nm = Wd('هزار', 1) - st, nf = Wd('نفر', 1) - st;
    add({ id: 'S04', at: st, note: 'glowing dots fill up: a count of people',
      draw(lt, d, t) { backdrop(t, false, V.profile); const k = cnt(lt, nm, 2.3); ctx.save(); ctx.globalAlpha = fade(lt, 0.05, 0.4); dots(540, 580, 900, 540, k); ctx.restore(); ctx.save(); ctx.globalAlpha = fade(lt, nm - 0.1, 0.3); roll(1000, 540, 1020, 220, k, T.amber); ctx.restore(); tag('نفر', 540, 1190, 72, 'dark', pop(lt, nf, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 7; i++) cue(st + nm + i * 0.33, 'tock', { gain: 0.2 }); }

  { const st = cutW('فقط', 1), vz = Wd('وظیفه', 1) - st, dr = Wd('نادرست', 1) - st, rs = Wd('درست', 1) - st;
    add({ id: 'S05', at: st, note: 'one task: right or wrong, two cards',
      draw(lt, d, t) { backdrop(t, false, V.profile); tag('فقط یک وظیفه', 540, 300, 74, 'amber', pop(lt, vz, 0.3)); ic.mask(540, 560, 2.0, draw_(lt, 0.05, 1.0));
        card(780, 1060, 400, 270, 0.05, pop(lt, dr, 0.35), { big: 'نادرست', bigSize: 105 }); card(300, 1060, 400, 270, -0.05, pop(lt, rs, 0.35), { big: 'درست', bigSize: 130 });
        thread([540, 700], [780, 940], draw_(lt, dr + 0.2, 0.5), 40); thread([540, 700], [300, 940], draw_(lt, rs + 0.2, 0.5), 40, T.amber); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(vz, 'pop', { gain: 0.5 }); cue(dr, 'thud', { gain: 0.5 }); cue(rs, 'tock', { gain: 0.5 }); }

  { const st = cut(2), mg = Wd('میانگین', 2) - st, dr = Wd('درصد', 2) - st;
    add({ id: 'S06', at: st, zoom: 0.08, note: 'big glowing question mark',
      draw(lt, d, t) { backdrop(t, false, V.profile); art.qmark(540, 620, 2.7, draw_(lt, 0.05, 1.0)); tag('میانگین', 540, 1100, 80, 'amber', pop(lt, mg, 0.3)); text('٪', 220, 430, 150, { f: 'num', col: T.amberD, sc: pop(lt, dr, 0.4), glow: true }); text('٪', 860, 430, 150, { f: 'num', col: T.amberD, sc: pop(lt, dr + 0.1, 0.4), glow: true }); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(0.1, 'pop', { gain: 0.5 }); cue(mg, 'pop', { gain: 0.5 }); cue(dr, 'tock', { gain: 0.5 }); }

  { const st = cutW('شصت', 2), yn = Wd('یعنی', 2) - st, f4 = Wd('ده', 2) - st, sh = Wd('بیشتر', 2) - st; const base = 1160, hh = (v) => v / 60 * 560;
    add({ id: 'S07', at: st, note: 'glowing bars: group A 60% vs group B 50%, +10 linked by thread',
      draw(lt, d, t) { backdrop(t, false, V.profile); const g54 = eo(clamp(lt / 0.9)), g50 = eo(clamp((lt - yn) / 0.8));
        ctx.save(); ctx.strokeStyle = 'rgba(169,188,198,.4)'; ctx.lineWidth = 3; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(110, base - hh(50)); ctx.lineTo(970, base - hh(50)); ctx.stroke(); ctx.restore();
        glow(() => { ctx.beginPath(); ctx.moveTo(90, base); ctx.lineTo(990, base); }, T.fog, 3, 1, 900);
        bar(790, base, 280, hh(60), T.amber, g54); bar(290, base, 280, hh(50), T.fog, g50);
        num(60 * g54, 780, base - hh(60) * g54 - 80, 150, T.amber, pop(lt, 0.05, 0.2)); text('٪', 940, base - hh(60) * g54 - 80, 90, { f: 'num', col: T.amberD, sc: pop(lt, 0.05, 0.2) }); if (g50 > 0) { num(50 * g50, 280, base - hh(50) * g50 - 80, 150, T.fog, 1); text('٪', 420, base - hh(50) * g50 - 80, 90, { f: 'num', col: T.mist }); }
        tag('گروه الف', 790, base + 85, 56, 'dark', pop(lt, 0.4, 0.3)); tag('گروه ب', 290, base + 85, 56, 'dark', pop(lt, yn + 0.4, 0.3));
        const b = draw_(lt, f4, 0.5); thread([560, base - hh(50)], [560, base - hh(60)], b, 0); if (b > 0.5) tag('+10', 540, base - hh(60) - 230, 90, 'red', pop(lt, f4 + 0.3, 0.3)); const fl = pop(lt, sh, 0.3); if (fl > 0) ic.scales(290, base - hh(50) - 300, 0.5 * fl, 1, lt); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + yn, 'pop', { gain: 0.5 }); cue(st + f4, 'thud', { gain: 0.5 }); cue(st + sh, 'tock', { gain: 0.5 }); }

  { const st = cut(3), og = Wd('نقش', 3) - st, d1 = Wd('خبرنگار', 3) - st, d2 = Wd('قاضی', 3) - st, d3 = Wd('پژوهشگر', 3) - st;
    add({ id: 'S08', at: st, note: 'journalist, judge, researcher as line-art on the board',
      draw(lt, d, t) { backdrop(t, false, V.profile); tag('نقش‌ها', 540, 330, 80, 'amber', pop(lt, og, 0.3));
        art.person(800, 660, 2.1, draw_(lt, d1 - 0.1, 0.9), { hat: true }); art.magnifier(920, 730, 1.2, draw_(lt, d1 + 0.2, 0.8)); art.gavel(540, 670, 1.8, draw_(lt, d2 - 0.1, 0.9)); art.person(280, 660, 2.1, draw_(lt, d3 - 0.1, 0.9), { glasses: true });
        tag('خبرنگار', 800, 960, 60, 'dark', pop(lt, d1, 0.3)); tag('قاضی', 540, 960, 60, 'dark', pop(lt, d2, 0.3)); tag('پژوهشگر', 280, 960, 60, 'dark', pop(lt, d3, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(og, 'pop', { gain: 0.5 }); cue(d1, 'tock', { gain: 0.5 }); cue(d2, 'thud', { gain: 0.5 }); cue(d3, 'tock', { gain: 0.5 }); }

  { const st = cutW('فرض', 3), a1 = Wd('دیگر', 3) - st, a2 = Wd('همان', 3) - st, yr = Wd('سال', 3) - st, n = Wd('هشتاد', 3) - st;
    add({ id: 'S09', at: st, note: 'two more researchers, a year, a count of studies',
      draw(lt, d, t) { backdrop(t, false, V.profile); tag('Researchers C & D · Sample Journal', 540, 215, 34, 'dark', pop(lt, yr + 0.3, 0.3)); tag('دو پژوهشگر دیگر', 540, 300, 70, 'amber', pop(lt, 0.05, 0.3));
        researcher(790, 640, 0.04, pop(lt, a1 - 0.1, 0.4), draw_(lt, a1, 0.9), 'Researcher C', 'Sample Journal · 20XX', T.ink); researcher(290, 640, -0.04, pop(lt, a2 - 0.1, 0.4), draw_(lt, a2, 0.9), 'Researcher D', 'Sample Journal · 20XX', T.ink);
        tag('20XX', 540, 960, 76, 'red', pop(lt, yr, 0.3)); art.pages(540, 1100, 0.7, draw_(lt, n - 0.1, 0.8), 1.3, 4); num(80 * cnt(lt, n, 1.6), 540, 1245, 110, T.amber, pop(lt, n - 0.1, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(a1, 'tock', { gain: 0.5 }); cue(a2, 'tock', { gain: 0.5 }); cue(yr, 'thud', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(st + n + i * 0.35, 'tock', { gain: 0.2 }); }

  { const st = cutW('نتیجه', 3), ao = Wd('نقش‌ها', 3) - st, eq = Wd('هم‌سطح', 3) - st, sd = Wd('دانشجوها', 3) - st, nm = Wd('آدم‌های', 3) - st, nb = Wd('بودند', 3) - st;
    add({ id: 'S10', at: st, note: 'roles level with students and ordinary people',
      draw(lt, d, t) { backdrop(t, false, V.profile); const p = draw_(lt, ao, 0.9);
        art.person(800, 520, 1.3, p, { hat: true }); art.gavel(540, 540, 1.1, p); art.person(280, 520, 1.3, p, { glasses: true });
        tag('خبرنگار', 800, 700, 52, 'dark', pop(lt, ao, 0.3)); tag('قاضی', 540, 700, 52, 'dark', pop(lt, ao, 0.3)); tag('پژوهشگر', 280, 700, 52, 'dark', pop(lt, ao, 0.3));
        glow(() => { ctx.beginPath(); ctx.roundRect(500, 800, 80, 18, 9); ctx.roundRect(500, 840, 80, 18, 9); }, T.amber, 5, draw_(lt, eq, 0.5), 400);
        ic.book(700, 1010, 0.95, draw_(lt, sd, 0.9)); ic.crowd(380, 1010, 1.0, draw_(lt, nm, 0.9), t);
        tag('دانشجو', 700, 1190, 52, 'dark', pop(lt, sd, 0.3)); tag('آدم عادی', 380, 1190, 52, 'dark', pop(lt, nm, 0.3)); tag('هم‌سطح بودند', 540, 1300, 70, 'red', pop(lt, nb, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(ao, 'pop', { gain: 0.5 }); cue(eq, 'thud', { gain: 0.5 }); cue(sd, 'tock', { gain: 0.5 }); cue(nm, 'tock', { gain: 0.5 }); cue(nb, 'thud', { gain: 0.5 }); }

  { const st = cut(4), bs = Wd('محیط', 4) - st, lab = Wd('آزمایشی', 4) - st;
    add({ id: 'S11', at: st, note: 'flask: a test setting', draw(lt, d, t) { backdrop(t, false, V.profile); kinetic(['محیط', 'آزمایشی'], 540, 330, 84, lt - bs, { hi: 1 }); art.flask(540, 680, 2.7, draw_(lt, 0.15, 1.2), t); tag('آزمایشگاه', 540, 1100, 84, 'dark', pop(lt, lab, 0.3)); fig('شکل ۳ · محیط مصنوعی', [700, 560], [980, 470], draw_(lt, lab + 0.3, 0.6)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(bs, 'pop', { gain: 0.5 }); cue(lab, 'tock', { gain: 0.5 }); }

  { const st = cutW('نه', 4), bj = Wd('واقعی', 4) - st;
    add({ id: 'S12', at: st, note: 'room crossed out: not a real setting', draw(lt, d, t) { backdrop(t, false, V.profile); art.room(540, 660, 2.4, draw_(lt, 0.05, 1.0)); redX(540, 680, 1.55, draw_(lt, bj, 0.7)); tag('موقعیت واقعی', 540, 1100, 80, 'dark', pop(lt, bj, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(bj, 'thud', { gain: 0.6 }); }

  { const st = cutW('اما', 4), nsh = Wd('ساختار', 4) - st, ds = Wd('روشن', 4) - st;
    add({ id: 'S13', at: st, note: 'eye + gauge: the structure of the scenes is clear',
      draw(lt, d, t) { backdrop(t, false, V.profile); art.eye(540, 440, 1.5, draw_(lt, 0.1, 0.9), Math.sin(t * 2) * 18); tag('ساختار صحنه‌ها', 540, 640, 66, 'dark', pop(lt, nsh + 0.1, 0.3));
        art.gauge(540, 900, 1.7, draw_(lt, ds, 0.9), 0.85, t * 5); tag('روشن', 540, 1170, 76, 'amber', pop(lt, ds + 0.1, 0.3)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(nsh, 'pop', { gain: 0.5 }); cue(ds, 'pop', { gain: 0.5 }); }

  { const st = cut(5), hm = Wd('همراه', 5) - st, az = Wd('عزیز', 5) - st;
    add({ id: 'S14', at: st, zoom: 0.04, note: 'end card: Toolemi + follow',
      draw(lt, d, t) { backdrop(t, false, V.profile); text('تولمی', 540, 600, 260, { f: 'num', col: T.amber, glow: true, sc: pop(lt, 0.15, 0.5) }); tag('Toolemi', 540, 790, 60, 'dark', pop(lt, 0.5, 0.3)); art.heart(540, 1010, 1.4 * (1 + Math.sin(lt * 5) * 0.03), draw_(lt, hm - 0.3, 0.8), T.brick); tag('همراه شو', 540, 1230, 100, 'amber', pop(lt, hm, 0.35)); } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(hm, 'pop', { gain: 0.5 }); cue(az, 'tock', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
