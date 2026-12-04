# بسته‌ی کانال من (برای اسکیل faceless-shorts-fa)

این بسته فایل‌های اختصاصی کانال است و داخل اسکیل نیست.

| پوشه | چیست |
|---|---|
| `rules/channel-rules-fa.md` | قواعد نوشتن و همکاری برای این کانال (اسکیل قبل از هر ویدیو می‌خواند) |
| `styles/toolemi/` | **استایل اختصاصی تولمی** (فقط برای ویدیوهای کانال تولمی؛ با کیت تنوع: آیکون، دودل، موشن‌گرافیک، ترنزیشن و seed) |
| `character/` | کاراکتر کتابی با اسکلت: `assets/parts/*.png`، `assets/mascot-skin.js`، `assets/load-skin.js` |

## نصب (یک بار)
`node SKILL/scripts/faceless.mjs channel add https://github.com/<شما>/<مخزن>`  (یا مسیر پوشه / فایل zip)

## استفاده در یک ویدیوی تازه
1. `node SKILL/scripts/faceless.mjs new inside-out <اسم> --rig`
2. محتوای `character/assets/` را داخل `assets/` پروژه کپی کن.
3. در `src/main.js` پیش از ساخت شات‌ها: `await (await import('../assets/load-skin.js')).installSkin();`
4. در `src/shots.js`: `import { mascot } from './core/rig/mascot.js'` و صدا زدن `mascot(ctx, x, feetY, w, {...})` (راهنما: `rig/README.md` اسکیل).

## استایل تولمی (فقط برای کانال تولمی)
استایل `toolemi` داخل همین بسته است، نه در مخزن استایل‌های عمومی. بعد از نصب بسته، `node SKILL/scripts/faceless.mjs new toolemi <اسم>` آن را پیدا می‌کند. برای ویدیوی هر کانال یا موضوع دیگر از استایل‌های عمومی استفاده کن.
قبل از رندر: `node tools/variety_lint.mjs` و برای هر ویدیوی تازه یک `seed` جدید در `script.json`.
