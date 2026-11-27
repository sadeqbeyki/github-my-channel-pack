# Persian example (Inside Out + custom mascot): «معرفی مهارت فیس‌لس شُرتز»

A complete, published 9:16 Persian reel: 12 shots, right-to-left captions, Vazirmatn, a custom mascot (body + animated arms + 45° walking poses),
own-recording timing. Use it as the reference for how a Persian project looks:
- `script.json` (`lang: fa`, `caps` with `*` and `|`), `data/words.json` + `lines.json` (made by `scripts/fa_align.py`), `src/shots.js` (presenter choreography: `walk()` / `g()` gestures), `src/core/props.js` (mascot + icons).
- The recording and the mixed audio are not included (`data/narration.wav`, `data/mix.wav`): record your own voice, run `words.py --audio`, then `tools/mix.py`.
- The character is Box Buddy (generic, drawn in code by the skeleton in `src/core/rig/`). To use your own artwork put `assets/mascot-skin.js` + `assets/parts/` (see rig/README.md); it is loaded automatically.
- Copy this folder as a starting point (it already contains the rig in `src/core/rig/`).
