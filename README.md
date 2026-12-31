# إيجي باي — Egypay

منصة مدفوعات رقمية لمصر: شحن رصيد وفواتير (WE / Vodafone / Orange / Etisalat)، مرافق، تعليم وتأمينات، دفع بالرقم المرجعي، وحلول تجار.

## المعمارية
- **الفرونت + الباك معًا على Vercel**: Next.js (App Router) — الصفحات فرونت، و`app/api/*` هي الباك إند (API Routes). مشروع واحد على Vercel أبسط وأرخص من فصلهم، ويمكن فصل الباك لاحقًا عند الحاجة.
- **قاعدة البيانات**: Neon Postgres عبر Prisma (`prisma/schema.prisma`).
- **الكود**: GitHub، وVercel ينشر تلقائيًا مع كل Push.
- **مزود الدفع**: `lib/providers/mock.ts` تجريبي الآن؛ يُستبدل بمحول المجمّع المرخص المتعاقد معه دون تغيير الفرونت.

## التشغيل محليًا
```bash
npm install
cp .env.example .env   # ضع روابط Neon
npm run db:push
npm run db:seed
npm run dev            # http://localhost:3000
```
من غير `DATABASE_URL` يعمل الموقع في وضع تجريبي (Demo) ولا يحفظ العمليات.

## خطوات الربط والنشر
1. **Neon**: أنشئ مشروعًا على neon.tech → انسخ Connection String بنوعيه: Pooled لـ `DATABASE_URL` وDirect لـ `DIRECT_URL`.
2. **GitHub**: أنشئ Repo فارغًا باسم `egypay` ثم:
   ```bash
   git remote add origin https://github.com/<username>/egypay.git
   git push -u origin main
   ```
3. **Vercel**: Add New Project → استورد Repo من GitHub → أضف Environment Variables: `DATABASE_URL`, `DIRECT_URL`, `PAYMENT_PROVIDER=mock` → Deploy.
4. بعد أول نشر: شغّل `npm run db:push && npm run db:seed` مرة واحدة من جهازك (متصلًا بنفس Neon) لإنشاء الجداول والخدمات.
5. تحقق: افتح `/api/health` على رابط Vercel.

## ملاحظة قانونية
راجع `docs/ROADMAP.md` — الخدمات الفعلية والكروت والمحافظ والوكالة المصرفية تحتاج تعاقدات وتراخيص في مصر قبل الإطلاق التجاري.
