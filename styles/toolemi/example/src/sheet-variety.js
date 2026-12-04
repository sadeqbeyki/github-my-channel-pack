// Contact sheets of the variety kit (what the new components look like). Open sheet-variety.html?sheet=icons|graphics|backdrops|trans
import { setCtx, ctx, W, H } from './core/lib.js';
import { T, art, tag, text } from './core/toolemi.js';
import { makeVariety, backdrop, trans, ic, doodle, sticky, lineChart, donut, shareBar, network, timeline, ledger, orbit, venn, pyramid, flow, kinetic, roll, layout, ICONS, DOODLES, TEXTURES, TRANS } from './core/variety.js';

const q = new URLSearchParams(location.search), which = q.get('sheet') || 'icons', tt = +(q.get('t') || 3);
const cv = document.getElementById('cv'); const cx = cv.getContext('2d');
const panel = (col, row, pw, ph, s, fn, label) => { cx.save(); cx.translate(col * pw, row * ph); cx.beginPath(); cx.rect(0, 0, pw, ph); cx.clip(); cx.scale(s, s); fn(); cx.restore(); cx.fillStyle = '#E8EEF0'; cx.font = '700 22px Vazirmatn'; cx.fillText(label, col * pw + 10, row * ph + 28); };
(async () => {
  for (const f of ['700 100px Shabnam', '400 100px Shabnam', '400 100px Lalezar', '300 100px SGKara', '700 100px Vazirmatn']) await document.fonts.load(f, 'تولمی Ab');
  setCtx(cx); const V = makeVariety(+(q.get('seed') || 5));
  if (which === 'icons') { cv.width = 1800; cv.height = 1500; cx.fillStyle = '#0B1020'; cx.fillRect(0, 0, 1800, 1500); setCtx(cx);
    ICONS.forEach((k, i) => panel(i % 6, Math.floor(i / 6), 300, 250, 1, () => { ic[k](150 / 1, 130, 0.9, 1, tt); }, k));
    DOODLES.forEach((k, i) => panel(i % 6, 4 + Math.floor(i / 6), 300, 250, 1, () => { doodle(k, 150, 125, 0.8, 1, T.amber); }, k)); sticky('نکته', 150, 1380, 150, 0.05, 1); }
  else {
    const PW = 432, PH = 560, S = 0.4; cv.width = PW * 4; cv.height = PH * 3; cx.fillStyle = '#000'; cx.fillRect(0, 0, cv.width, cv.height); setCtx(cx);
    const prof = V.profile, light = false, bgp = (t) => backdrop(t, light, prof), Y = -250;
    const G = {
      graphics: [
        ['lineChart', () => { bgp(tt); lineChart(140, 600, 800, 500, [30, 34, 33, 41, 38, 52, 60, 58, 71], 0.9, { hi: 5, hiLabel: '+22', labels: ['۱۳۸۰', '۱۳۹۰', '۱۴۰۰', '۱۴۰۵'] }); }],
        ['donut', () => { bgp(tt); donut(540, 820, 250, 0.6, 1, T.amber, 'نمونه'); }],
        ['shareBar', () => { bgp(tt); shareBar(540, 820, 880, 150, [{ v: 60, label: 'گروه الف' }, { v: 40, label: 'گروه ب' }], 1); }],
        ['network', () => { bgp(tt); network(540, 820, 420, 9, 1, tt, { hub: 0, labels: ['شبکه', '', '', 'الف', '', '', 'ب', '', ''] }); }],
        ['timeline', () => { bgp(tt); timeline(540, 820, 820, [{ at: 0.05, year: 1990, label: 'آغاز' }, { at: 0.4, year: 2006, label: 'نقطه‌ی عطف', hot: true }, { at: 0.75, year: 2020, label: 'بازبینی' }, { at: 1, year: 2024, label: 'امروز' }], 1); }],
        ['ledger', () => { bgp(tt); ledger(540, 600, 860, [{ a: 'گروه الف', b: '60%' }, { a: 'گروه ب', b: '50%', hot: true }, { a: 'گروه ج', b: '55%' }], 1, { head: ['گروه', 'دقت'] }); }],
        ['orbit', () => { bgp(tt); orbit(540, 820, 330, ['قاضی', 'معلم', 'دانشجو', 'پژوهشگر'], tt, 1, 'نقش'); }],
        ['venn', () => { bgp(tt); venn(540, 820, 260, 1, ['باور', 'شواهد', 'سوگیری']); }],
        ['pyramid', () => { bgp(tt); pyramid(540, 820, 760, 700, ['قدرت', 'نخبگان', 'طبقه‌ی میانی', 'مردم'], 1); }],
        ['flow', () => { bgp(tt); flow([200, 1000], [880, 560], 1, tt); tag('پول', 200, 1060, 46, 'dark'); tag('قدرت', 880, 500, 46, 'amber'); }],
        ['kinetic rise', () => { bgp(tt); kinetic(['متن', 'متحرک', 'نمونه'], 540, 820, 120, tt, { stack: true, hi: 1 }); }],
        ['roll', () => { bgp(tt); roll(12345, 540, 820, 190, 0.85); roll(78, 540, 1100, 150, 0.6, T.fog); }],
      ],
      backdrops: TEXTURES.map((k, i) => [k, () => { backdrop(tt, i === 5, { texture: k, pool: i % 2 ? [0.8, 0.14] : [0.2, 0.12] }); art.head(250, 500, 1.4, 1); tag(k, 540, 1200, 60, 'amber'); }]),
      trans: TRANS.map((k, i) => [k, () => { backdrop(tt, false, { texture: 'graph', pool: [0.2, 0.12] }); art.person(540, 800, 3, 1); trans(k, 0.3, false, 0.7); }]),
    }[which];
    G.slice(0, 12).forEach(([label, fn], i) => panel(i % 4, Math.floor(i / 4), PW, PH, S, () => { cx.translate(0, Y); fn(); }, label));
    if (which === 'trans') { /* second frame of each transition at a later time */ }
  }
  document.title = 'done';
})();
