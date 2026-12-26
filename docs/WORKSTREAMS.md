# Workstreams — تقسيم الشغل والتواصل حسب الموضوع

القاعدة الأساسية: **كل موضوع ليه مساره الخاص** — محادثة/جلسة لوحدها، فرع (branch) لوحده، وبادئة (prefix) ثابتة في الـ commits والـ issues. ممنوع نخلط موضوعين في نفس المحادثة أو نفس الـ commit.

## المسارات (Topics)

| # | Topic | Label / Prefix | النطاق | الملفات |
|---|-------|----------------|--------|---------|
| 1 | Design | `design` | الألوان، الخطوط، التخطيط، التجاوب مع الموبايل | `style.css` |
| 2 | Content | `content` | النصوص، المهارات، المشاريع، بيانات التواصل | `index.html` (النصوص فقط) |
| 3 | Dev | `dev` | التفاعل، الأداء، الـ accessibility، جودة الكود | `script.js`, بنية `index.html` |
| 4 | Deploy | `deploy` | الاستضافة، الدومين، النشر | إعدادات الاستضافة |
| 5 | Outreach | `outreach` | LinkedIn، الـ CV، التقديم على شغل، نشر البورتفوليو | خارج الريبو |

> لو مهمة بتلمس أكتر من مسار، تتقسم لمهام صغيرة، كل واحدة في مسارها.

## قواعد التواصل

- **محادثة لكل مسار:** عنوان الجلسة يبدأ بالمسار، مثال: `[Design] Mobile layout`, `[Content] Projects section`.
- **سؤال أو قرار خارج المسار الحالي:** يتسجل في الـ Backlog بتاع مساره تحت، ويتناقش في محادثته — مش في المحادثة الحالية.
- **الخطوات الخارجية** (نشر، إرسال إيميلات، بوستات، تعديل الموقع الحي): تتعمل في مسار `deploy` أو `outreach` فقط، وبعد موافقة صريحة.

## قواعد Git

- **Branch:** `<topic>/<short-description>` — مثال: `design/mobile-nav`, `content/add-projects`.
- **Commit:** `<topic>: <وصف قصير>` — مثال: `dev: fix smooth scroll for empty anchors`.
- **Issue label:** نفس اسم المسار (`design`, `content`, `dev`, `deploy`, `outreach`).

## Backlog لكل مسار (من مراجعة الكود الحالي)

### Design
- [ ] الموقع مفيهوش أي `@media` queries — مش متجاوب مع الموبايل رغم إن الـ Hero بيقول "متجاوبة".
- [ ] قائمة تنقل للموبايل (hamburger menu).

### Content
- [ ] الإيميل في الـ footer placeholder (`ahmed@example.com`) — محتاج الإيميل الحقيقي أو فورم تواصل.
- [ ] قسم المشاريع فيه مشروع واحد بس ("مشروعي الأول") — محتاج 2–3 مشاريع بوصف ونتيجة واضحة.
- [ ] إضافة روابط GitHub و LinkedIn في قسم التواصل.

### Dev
- [ ] `script.js`: أي رابط `href="#"` هيعمل error (`querySelector('#')` غير صالح) — محتاج check قبل الـ scroll.
- [ ] إضافة `rel="noopener"` للروابط اللي بتفتح في `target="_blank"`.
- [ ] Meta tags للـ SEO والمشاركة (description, Open Graph).

### Deploy
- [ ] اختيار الاستضافة (GitHub Pages / Hostinger) وربط الدومين.

### Outreach
- [ ] تجهيز CV يتربط من الموقع.
- [ ] بوست إطلاق البورتفوليو (بعد ما الـ Design والـ Content يخلصوا).

## ترتيب التنفيذ المقترح

1. **Content** (المحتوى الحقيقي) ← 2. **Design** (التجاوب) ← 3. **Dev** (الإصلاحات) ← 4. **Deploy** ← 5. **Outreach**
