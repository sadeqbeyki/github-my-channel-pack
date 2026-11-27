# بسته‌ی کانال من (برای اسکیل faceless-shorts-fa)

این بسته فایل‌های اختصاصی کانال است و داخل اسکیل نیست.

| پوشه | چیست |
|---|---|
| `rules/channel-rules-fa.md` | قواعد نوشتن و همکاری برای این کانال (اسکیل قبل از هر ویدیو می‌خواند) |
| `character/` | کاراکتر کتابی با اسکلت: `assets/parts/*.png`، `assets/mascot-skin.js`، `assets/load-skin.js` |
| `projects/faceless-shorts-intro/` | پروژه‌ی کامل ریلز معرفی (برای مرجع/کپی کردن) |

## نصب (یک بار)
`node SKILL/scripts/faceless.mjs channel add https://github.com/<شما>/<مخزن>`  (یا مسیر پوشه / فایل zip)

## استفاده در یک ویدیوی تازه
1. `node SKILL/scripts/faceless.mjs new inside-out <اسم> --rig`
2. محتوای `character/assets/` را داخل `assets/` پروژه کپی کن.
3. در `src/main.js` پیش از ساخت شات‌ها: `await (await import('../assets/load-skin.js')).installSkin();`
4. در `src/shots.js`: `import { mascot } from './core/rig/mascot.js'` و صدا زدن `mascot(ctx, x, feetY, w, {...})` (راهنما: `rig/README.md` اسکیل).
