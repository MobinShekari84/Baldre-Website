# وب‌سایت روشنایی بالدر (Baldr)

صفحهٔ خانهٔ فارسی و انگلیسی فعال است. صفحات داخلی در حال بازطراحی‌اند و فعلاً پیام موقت دارند. [وضعیت فعلی](md-files/CURRENT_STATE.md) و [راهنمای کار با ایجنت‌ها](md-files/AGENT_WORKFLOW_FA.md) را برای جزئیات ببینید.

## اجرای روزمره روی لینوکس

پس از نصب وابستگی‌ها و اجرای migrationها، از ریشهٔ مخزن `./start-baldr.sh` را اجرا کنید. اسکریپت Django و Next.js را روی پورت‌های ۸۰۰۰ و ۳۰۰۰ اجرا می‌کند، پاسخ خانه و حساب کاربری را می‌سنجد و در صورت موفقیت مرورگر را باز می‌کند. برای توقف هر دو سرور از Ctrl+C استفاده کنید. در همین زمان سرور دیگری روی این پورت‌ها اجرا نکنید.

- [خانه](http://127.0.0.1:3000/) و [نسخهٔ انگلیسی](http://127.0.0.1:3000/en)
- [مدیریت](http://127.0.0.1:8000/admin/)
- در صورت خطای حساب، ابتدا `/api/account/` در Django و سپس `/member` در Next را بررسی کنید. مسیر دوم در `frontend/src/app/member/route.ts` تعریف شده است.

در حالت توسعه، اگر `DJANGO_SECRET_KEY` در محیط تنظیم نشده باشد، کلید موقت ساخته می‌شود و با راه‌اندازی دوبارهٔ Django باید دوباره وارد حساب شوید. کلید خصوصی را در Git ذخیره نکنید.

## پیش‌نیازها (Prerequisites)

برای اجرای لوکال پروژه روی سیستم خود (macOS / Windows / Linux)، موارد زیر را نصب داشته باشید:
- **Node.js** (نسخه `18.18+` یا `20+`) و `npm`
- **Python** (نسخه `3.10+`)
- **Git**

---

## ۱. دریافت پروژه (Clone)

```bash
git clone git@github.com:MobinShekari84/Baldre-Website.git
cd Baldre-Website
```

---

## ۲. راه‌اندازی و اجرای لوکال فرانت‌اند (Next.js Frontend)

فرانت‌اند دارای دیتای پیش‌فرض توکار (`FALLBACK_HOMEPAGE_DATA`) است و حتی بدون روشن بودن بک‌اند نیز به‌صورت مستقل کار می‌کند.

### الف) اجرای محیط توسعه (Development Mode)
```bash
cd frontend
npm install
npm run dev
```
سایت روی آدرس زیر در دسترس خواهد بود:
- **آدرس سایت:** `http://localhost:3000`

### ب) بیلد و اجرای نسخه پروداکشن لوکال (Production Local Deploy)
اگر می‌خواهید نسخه نهایی و پرسرعت (Production Build) را روی سیستم خود بالا بیاورید:
```bash
cd frontend
npm install
npm run build
npm run start -- -p 3000
```
- **آدرس سایت:** `http://localhost:3000`

---

## ۳. راه‌اندازی و اجرای لوکال بک‌اند (Django API & Admin Panel)

برای بالا آوردن پنل مدیریت جنگو (جهت ویرایش محصولات، پروژه‌ها، اخبار و مشاهده فرم‌های مشاوره) و اتصال زنده API به فرانت‌اند، در یک ترمینال جداگانه دستورات زیر را اجرا کنید:

### در macOS / Linux:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# اعمال تغییرات ساختار دیتابیس
python manage.py migrate

# اجرای سرور جنگو روی پورت 8000
python manage.py runserver 127.0.0.1:8000
```

### در Windows (PowerShell / CMD):
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

### مدیریت محلی

برای ساخت مدیر محلی در محیط مجازی از `python manage.py createsuperuser` استفاده کنید. اجرای `python manage.py seed_baldr` فقط برای دیتابیس آزمایشی خالی و پس از بررسی دادهٔ نمونه مناسب است. در اجرای روزمره به این دستور نیازی نیست.

## ۴. راهنمای دپلوی آنلاین آزمایشی روی Vercel

1. وارد سایت **[vercel.com](https://vercel.com)** شوید و با اکانت GitHub خود لاگین کنید.
2. روی **Add New -> Project** کلیک کنید و مخزن **`Baldre-Website`** را انتخاب (**Import**) نمایید.
3. در بخش **Root Directory** روی **Edit** کلیک کرده و پوشه **`frontend`** را انتخاب کنید.
4. روی دکمه **Deploy** کلیک کنید تا لینک آنلاین سایت در کمتر از ۱ دقیقه آماده شود.

---

## ۵. ساختار پوشه‌های پروژه (Directory Structure)

```text
Baldre-Website/
├── frontend/                  # اپلیکیشن Next.js 15 (فرانت‌اند دو زبانه فارسی/انگلیسی)
│   ├── public/
│   │   ├── fonts/             # فونت‌های محلی Yekan Bakh Fa (8 وزن woff2)
│   │   ├── images/            # تصاویر استودیویی و معماری محصولات و فضاها
│   │   └── diagrams/          # نقشه‌های مهندسی SVG ابعاد چراغ‌ها
│   └── src/
│       ├── app/               # صفحات و استایل‌های اصلی (page.tsx, layout.tsx, globals.css)
│       └── data/              # دیتای ساختاریافته و دیکشنری دو زبانه (baldrData.ts)
├── backend/                   # بک‌اند Django 6.1 + Django REST Framework
│   ├── baldr_api/            # تنظیمات اصلی پروژه جنگو و روتینگ
│   ├── catalog/               # مدل‌ها، سریالایزرها، ویوها، پنل ادمین و اسکریپت seed_baldr
│   └── requirements.txt       # پکیج‌های پایتون مورد نیاز بک‌اند
├── fonts/                     # آرشیو اصلی فونت‌های فارسی یکان بخ (woff2)
├── data-templates/            # قالب استاندارد JSON شناسنامه فنی محصولات
├── md-files/                  # مستندات معماری، استراتژی سئو و قوانین طراحی UI/UX
└── pdf-reports/               # گزارش‌های مدیریتی و فازبندی پروژه (PDF)
```
## ویرایش صفحهٔ خانه

پس از نصب وابستگی‌های بک‌اند، از پوشهٔ `backend` دستور `python manage.py migrate` را اجرا کنید. در پنل Django از مسیر **ویرایش صفحهٔ خانه**، یکی از بخش‌های Hero، Studio، Projects، Product، Catalogue و Craft را باز کنید. مدیر می‌تواند مجوز تغییر «بخش صفحهٔ خانه» را به حساب کارفرما بدهد.

عنوان و متن فارسی و انگلیسی را وارد و تصویر WebP بارگذاری کنید. Studio تا سه عکس را به ترتیب شماره نشان می‌دهد و اگر فقط یک عکس داشته باشد، قالب تصویر مکمل اضافه می‌کند. برای Product دو عکس هم‌قاب روز و شب بارگذاری کنید. بدون عکس دوم، حالت شب با کاهش روشنایی شبیه‌سازی می‌شود. در بخش Catalogue عکس و عنوان به PDF لینک می‌شوند. تغییر متن این بخش فایل PDF را جایگزین نمی‌کند.

برای بخش‌های روشن، عکس‌هایی با تون کلی تیره انتخاب کنید. برای بخش‌های تیره، عکس‌هایی با تون کلی روشن انتخاب کنید.

در سرور، مسیر دائمی و قابل نوشتن تصاویر را با `BALDR_MEDIA_ROOT` تنظیم کنید و همان مسیر را از وب‌سرور با `BALDR_MEDIA_URL` ارائه دهید. مسیرهای پیش‌فرض در توسعه `backend/media/` و `/media/` هستند. فرانت‌اند محتوای خانه را از آدرس بک‌اند در `NEXT_PUBLIC_API_URL` دریافت می‌کند.
