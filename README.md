# مدیر هوشمند جشنواره خوارزمی — نسخه‌ی Apps Script (هسته‌ی مدیریتی) v1.0.0-gas

وب‌اپ مستقل Google Apps Script که **مستقیماً و فقط‌خواندنی** از شیت‌ها می‌خواند. پروژه‌ی پایتون (فاز ۱–۳) دست‌نخورده و جداست.

## چه چیزی دارد
خانه (KPI) · دانش‌آموزان (علاقه به محور، مقایسه پایه/کلاس، موانع، فهرست پیگیری با شناسه‌ی ناشناس) · دبیران و پوشش محورها · گفت‌وگو (۱۲ دسته، RAG محلی با فایل/صفحه/نقل مستقیم) · گزارش روزانه/هفتگی/جامع (ذخیره در برگه‌ی Reports) · مصرف Gemini.
Gemini فقط اختیاری و فقط برای «توضیح» نتایج تجمیعی ناشناس یا خلاصه‌ی متن عمومی اسناد؛ اعداد خروجی با واقعیت‌ها تطبیق داده می‌شوند.

## چه چیزی ندارد (صادقانه)
پیشنهاد تطبیق فردی دانش‌آموز↔دبیر، نقش‌های دبیر/مدیر مدرسه، Embedding معنایی، خروجی Excel/PDF سرور (PDF با «چاپ» مرورگر)، همگام‌سازی Snapshot (لازم نیست؛ مستقیم از شیت می‌خواند).

## نصب (حدود ۱۰ دقیقه)
1. یک Google Sheet خالی بسازید با نام `Kharazmi_Agent_DB` (جدول داخلی؛ فقط گزارش/مصرف/audit در آن نوشته می‌شود). از منوی Extensions ← Apps Script باز کنید (اسکریپت به آن متصل می‌شود).
2. محتوای هر فایل `src/*.gs` را به فایل هم‌نام اضافه کنید، `Index.html` را به‌عنوان فایل HTML، و در Project Settings گزینه‌ی «Show appsscript.json» را روشن کنید و محتوای `appsscript.json` را جایگزین کنید (دامنه‌ی Sheets باید کامل باشد چون `SpreadsheetApp.openById` دامنه‌ی فقط‌خواندنی را قبول نمی‌کند).
3. Project Settings ← Script properties:
   - `FORM_SHEET_ID` = شناسه‌ی شیت پاسخ فرم، `MANAGER_DB_ID` = شناسه‌ی Kharazmi_Manager_DB
   - `FORM_TEST_ROWS` = شماره‌ی ردیف(های) آزمایشی شیت (پیش‌فرض 2)
   - برای Gemini (اختیاری): `LLM_PROVIDER=hybrid`، `GEMINI_API_KEY=<کلید جدید>`، `GEMINI_MODEL=<نام مدل خودتان>`؛ سقف‌ها: `LLM_DAILY_REQUEST_LIMIT=20`، `LLM_MONTHLY_REQUEST_LIMIT=300`. برای هزینه‌ی پولی باید `LLM_MONTHLY_BUDGET_LIMIT` و `LLM_PRICE_PER_1M_INPUT/OUTPUT` را خودتان بدهید.
4. تابع `setup` را یک‌بار اجرا کنید (دسترسی‌ها را تأیید کنید)، سپس `installTriggers` (گزارش روزانه ۲۰:۰۰ و هفتگی پنجشنبه).
5. Deploy ← New deployment ← Web app (Execute as: User accessing the web app، Who has access: Only myself). برای مدیر دوم: ایمیل را به `ADMIN_EMAILS`/`VIEWER_EMAILS` (جدا با ویرگول) بدهید و دسترسی را روی «Anyone with Google account» بگذارید؛ نقش فقط از روی ایمیل تعیین می‌شود.

کلید را هرگز در کد یا چت ننویسید؛ فقط Script Properties.

## نکته‌ی دسترسی (صادقانه)
دامنه‌ی `spreadsheets` از نظر فنی اجازه‌ی نوشتن هم می‌دهد؛ فقط‌خواندنی بودن با کد تضمین می‌شود: فایل‌های Common/Data/Analytics هیچ فراخوانی نوشتن ندارند و تست خودکار این را بررسی می‌کند. نوشتن فقط در `agentSheet_` (جدول داخلی) است. `GEMINI_MODEL` باید نام فنی مدل باشد (بدون فاصله)، نه نام کلید؛ در غیر این صورت Gemini غیرفعال و هشدار نشان داده می‌شود.

## حریم خصوصی و امنیت
- نام دانش‌آموز هرگز در خروجی/لاگ/Gemini نیست؛ شناسه‌ی ناشناس HMAC با pepper (در Script Properties).
- ستون‌های Phone/PasswordHash/Salt شیت مدیر خوانده نمی‌شوند. نام دبیران در پاسخ‌ها نیست.
- پیش از هر ارسال به Gemini: بررسی تلفن/کد ملی/ایمیل/URL/شناسه/توکن نام‌ها؛ خروجی هم برای شناسه‌ها اسکن می‌شود. هر شکست ⇒ پاسخ محلی.
- نقش‌ها: admin (همه‌چیز + تولید گزارش + Gemini explain) / viewer (فقط خواندن). audit برای AUTH_FAIL/FORBIDDEN/CHAT/REPORT.
- محدودیت: ردیف‌های شیت نام‌ها را موقتاً در حافظه‌ی اجرای اسکریپت دارند (ناگزیر برای محاسبه).

## تست
`cd kharazmi_appsscript && node --test tests/gas.test.js` — ۲۳ تست با شبیه‌ساز سرویس‌ها. `node tests/parity_real.js` فقط روی دستگاه شما با داده‌ی واقعی export‌شده (در بسته فایلی ندارد).
**اجرای واقعی روی Google و تماس واقعی Gemini آزمایش نشده است (NOT TESTED).**


## فاز ۴ — مرحله ۲
دستیار صوتی مستقل در `standalone/` است؛ دروازه‌ی امن: `src/Gateway.gs`. راهنماها: `PHASE4_STAGE2_REPORT.md`، `STANDALONE_DEPLOY_GUIDE.md`، `BACKEND_CONNECT_GUIDE.md`. آزمون: `node --test tests/gas.test.js tests/assistant.test.js tests/gateway.test.js` و `node tests/ui_standalone.js`.

