# Toolemi: "the detective's notebook in the fog"  (استایل تولمی)

> **Channel-only style.** This is the Toolemi channel's own style (it lives in the channel pack, not in the public styles repo). Use it only for videos made for the Toolemi channel; any other topic or channel uses a public style.

For talk-style explainers on society, psychology, economics, philosophy, religion and politics (Persian first, any language works). Ideas are *investigated*: a clue is pinned,
linked with red thread to a claim, and wrong theories are struck out. 9:16, built on the Inside Out engine (canvas 2D, no 3D, no graphics card needed).

## Look
- **World:** dark fog-night, vertical gradient `#10172C → #0B1020 → #070A16`, slow drifting mist, one warm light pool top-left, fixed grain. Light mode (sometimes): paper-cream `#F4EEE0`, same shapes in navy ink (`bg(t, true)`, shot flag `light: true`).
- **Palette:** night `#0B1020` · navy `#141A33` · slate mist `#2A3A4A` · light mist `#A9BCC6` · fog white `#E8EEF0` · **amber `#F2B33D` (the accent: one key word / number per beat)** · old amber `#C1884C` · **brick red `#B6402E` only for clues, thread and rejection** · paper `#E9DFC8`.
- **Type (all SIL OFL, in `fonts/`):** Shabnam Bold = captions and tags · Lalezar = titles and big numbers · SG Kara Light = figure labels and notes ("شکل ۱ · ...") · Vazirmatn = Latin names, sources, small UI text. Numbers: Latin digits (54, 24,483). Names of researchers: ALWAYS in English with the real spelling.
- **Line-art:** thin white (`#E8EEF0`) or amber glowing lines, never filled shapes; fills are translucent navy only to keep lines readable. Glow = three strokes (wide faint, medium, thin bright), no shadowBlur (fast).
- **No realistic people.** Researchers are faceless line-art portraits on paper cards (real photos only with a licence the author confirms).

## Motion
Slow push-in (5-8 %) during each shot, **no flashes or punches**; a **mist wipe** (0.7 s) opens every shot; line-art **draws itself** (`draw-on`), one idea = one figure; counters count up with Lalezar;
thread draws from clue to claim; a wrong claim gets a red line drawn through it. Pop-ins are soft (0.3 s). Sounds: soft room tone, paper, pin, low "thud" for a verdict (the cue types in `cues` are quiet: gain 0.2-0.5).

## Captions
Dark translucent rounded box (`rgba(8,12,26,.76)`), Shabnam Bold 62 px, ONE amber word with an underline, bottom (y 1585). 1-4 words per caption; Persian is right-to-left, Latin names stay one unit (`Bella DePaulo`).

## Components (`src/core/toolemi.js`)
`bg(t, light)` fog · `mistWipe(lt)` · `glow(path, col, w, p, L)` · `art.head / spiral / person({hat|glasses|cap}) / gavel / magnifier / flask / room / eye / gauge / heart / coin / pages / qmark` ·
`dots(x,y,w,h,k)` people grid · `bar()` glowing bar · `num()` Lalezar counter · `text()` · `tag(s,x,y,size,'dark'|'amber'|'red'|'paper')` · `card()` paper evidence card (torn edge, pin) · `pin()` ·
`thread(a,b,p,sag)` red thread · `fig(label,from,to,p)` figure label with leader line · `claim(s,x,y,p)` struck-out theory · `stamp('رد شد',x,y)`. `src/shots.js` shows each in use (14 shots). The variety kit (`variety.js`) is described below.

## Scene recipes (pick one per beat)
1. **A question / a thought:** `art.head` draws, `art.spiral` inside, `fig('شکل ۱ · ...')`.
2. **A source:** two `researcher()` cards (see shots.js), thread between them, year as red `tag`.
3. **A number:** `num()` counts up, label `tag('...','dark')`; a group = `dots()`.
4. **A comparison:** two `bar()`s, dashed baseline, `thread` + red `+4` tag.
5. **Wrong idea:** `claim('...')` then `p` 0→1 draws the red strike; or `redX()` over an icon; verdict `stamp()`.
6. **A set of actors:** `art.person` with accessories on the board, `tag` under each.
7. **End card:** brand name in Lalezar (amber glow), Latin name tag, heart, "همراه شو".

## Rules
- One accent colour per beat. Red only means clue / thread / rejection. At most ~6 elements on screen. Keep everything above y 1450 (the caption zone).
- Every shot is timed to spoken words with `Wd('word', line)`; the shot list never shows something before it is said.
- Start a new video: `node scripts/faceless.mjs new toolemi my-video`, keep `core/`, rewrite `script.json` and `src/shots.js`, run `words.py` on the recording, render with `render_parts.mjs`.
- Render time: heavy on a 1-core sandbox (about 2 fps: ~12 min for 72 s); a normal PC with several cores is much faster.

## Variety kit (v2): same style, never the same video  (`src/core/variety.js`)
Videos in this style used to repeat the same shapes, stickers and figures. The variety kit adds more of the *same language* and a seeded system that keeps every video different:
- **Seed.** `script.json` has `"seed": <number>`; `buildShots(script)` calls `const V = makeVariety(script.seed)`. The seed gives the video its own backdrop texture (`plain · graph · contour · rules · dots · blueprint`), light-pool position, transition order and corner marks. **A new video = a new seed.** `backdrop(t, light, V.profile)` replaces `bg(t)`; every shot gets `trans:` from `V.nextTrans()` (mostly the mist wipe, every 3rd shot one of `ink · paper · iris · grid · page · thread`).
- **No-repeat picker.** `V.pick(category, list)` deals items like a shuffled deck (nothing twice until the list is used up, never twice in a row): `V.icon()`, `V.doodle()`, `V.layout()`, `V.graphic()`.
- **24 more icons** `ic.*`: scales, book, clock, lock, key, chain, megaphone, flag, bulb, hourglass, mask, building, compass, dice, scroll, crowd, wall, ladder, bridge, handshake, phone, chart, shield, map (the 14 in `art.*` stay). Pick the icon for the *idea* of the beat (a law → scales, a rule that locks → lock, a rumour → megaphone, an institution → building, a barrier → wall, social mobility → ladder).
- **Marks and stickers:** `doodle('underline'|'loop'|'arrow'|'bracket'|'burst'|'sparks'|'tape'|'clip'|'ring'|'check'|'cross'|'hatch', x, y, size, p, col)` and `sticky(text, x, y, w, rot, sc, 'amber'|'paper'|'mist')`. Marks point at or frame a thing; do not scatter them as decoration (the example only puts one small mark in a free corner).
- **12 motion-graphic components:** `lineChart` (a trend draws itself, one point marked red) · `donut` · `shareBar` (a 100 % bar split in parts) · `network` (hub + links, a pulse travels) · `timeline` · `ledger` (a two-column table that draws) · `orbit` · `venn` · `pyramid` (hierarchy / class) · `flow` (money / people / ideas moving between two places) · `kinetic` (words rise / scale / type in, side by side or stacked, Persian right-to-left) · `roll` (odometer number).
- **`layout(kind, n)`** gives anchor points (`center · split · triad · diagonal · grid · stairs · ring`) so scenes are composed differently, not always centred.
- **Contact sheets:** `node tools/snap.mjs "sheet-variety.html?sheet=icons|graphics|backdrops|trans" review/x.png` renders what each piece looks like.

### Variety rules (check before planning a video)
1. Choose the scene recipe for each beat (see above), then choose the **icon / graphic by meaning**, not by habit. Do not start from the last video's shots.
2. Over a video: no icon, figure or graphic in 3+ shots, none in two shots in a row; at least one motion graphic from the kit per ~7 shots (a chart for a trend, `ledger` for a comparison table, `network` for who-influences-whom, `timeline` for history, `venn` for overlap, `flow` for exchange); mix at least 3 transitions.
3. Researcher cards: not every source is a pinned portrait card. Use a card for the *first* appearance of a study or person; later mentions use a `tag`, a `sticky`, a `ledger` row or a `timeline` event.
4. Same style rules still hold: dark fog, thin line-art, one amber accent per beat, red only for clue / thread / rejection, everything timed to a spoken word with `Wd()`, nothing above y 1450 collides with the caption.
5. Run `node tools/variety_lint.mjs` before rendering; fix every warning (it also reminds you to set a new seed).
