# امتحان ع السخان 🔥

منصة امتحانات لمستر عمرو البارودي باستخدام Next.js وFirebase.

## التشغيل
1. ثبّت Node.js إصدار 20 أو أحدث.
2. نفّذ `npm install`.
3. انسخ `.env.example` إلى `.env.local` وضع بيانات مشروع Firebase.
4. من Firebase Authentication فعّل Email/Password وAnonymous.
5. أنشئ قاعدة Firestore، ثم انشر محتوى `firestore.rules` في تبويب Rules.
6. نفّذ `npm run dev` للتشغيل المحلي.

## إعداد حساب الإدارة
- أنشئ حسابًا من Firebase Authentication باستخدام Email/Password.
- انسخ UID الخاص بالحساب.
- من Firestore أنشئ مجموعة `users` ثم مستندًا اسمه UID نفسه.
- أضف الحقل `role` وقيمته النصية `admin`.
- قواعد Firestore تمنع المستخدم العادي من تعديل بيانات الإدارة أو قراءة تسليمات الطلاب.

## صيغة الأسئلة في لوحة الإدارة
اكتب مصفوفة JSON. مثال:
```json
[
  {
    "id": "q1",
    "text": "ما وحدة قياس القوة؟",
    "type": "mcq",
    "options": ["نيوتن", "جول", "وات"],
    "correctAnswers": [0],
    "maxSelections": 1,
    "points": 2
  },
  {
    "id": "q2",
    "text": "اشرح قانون نيوتن الثاني.",
    "type": "essay",
    "points": 5
  }
]
```
يمكن وضع أكثر من رقم داخل `correctAnswers` للسؤال متعدد الإجابات.

## ملاحظات مهمة
- لا تضع مفاتيح Firebase Admin أو أسرار خادم داخل ملفات الواجهة.
- أضف متغيرات `.env.local` نفسها في Vercel Project Settings > Environment Variables.
- بعد إضافة حساب الإدارة في Firestore، سجّل الدخول من `/admin`.
- اختبر إرسال امتحان وظهور التسليم ومراجعة النتيجة قبل نشر الرابط للطلاب.
- الصورة الشخصية للمستر غير مرفقة هنا؛ يمكن وضعها لاحقًا داخل `public/images/teacher.webp` ثم تحديث واجهة الصفحة لاستخدامها.
