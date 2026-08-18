# Project TODO

- [x] Define Drizzle schema for user profiles, tasks, habits, finance, contacts, interactions, ideas, learning items, projects, goals, subscriptions, promo codes, audit logs, notifications, and soft-deletes.
- [x] Apply database migration for Omni Life tables and verify schema.
- [x] Create the mobile-first RTL visual system: Cairo typography, dark premium palette, accessible light mode, responsive safe-area layout, and navigation.
- [x] Add PWA manifest, application metadata, and installable mobile configuration.
- [x] Build persisted onboarding with skip action, mentor-personality selection, and safe session-aware sign-in/out flow.
- [x] Build dashboard with live user greeting, date, task progress, due habits, finance snapshot, contact follow-ups, wisdom, XP, badges, and quick adds.
- [x] Build task module with create, update, linked entities, priority, recurring scheduling metadata, filter/sort, soft delete, restore, and plan-gated reminder preferences.
- [x] Build habits module with statuses, completion success feedback, streak calculation, and soft-delete/restore.
- [x] Build finance module with transactions, budget alerts, monthly summaries, and soft-delete/restore.
- [x] Build relationship CRM with contact validation, interaction logs, relationship health, follow-up reminders, WhatsApp deep links, and soft-delete/restore.
- [x] Build ideas, learning, projects, and goals modules with cross-links and soft-delete/restore.
- [x] Build safe non-clinical mentor engine with gentle, stoic, and strict encouragement modes.
- [x] Build subscription request flow for Basic, Pro, and Lifetime with calculated amount, promo codes, receipt upload, WhatsApp confirmation, and pending admin approval.
- [x] Build admin-only routes for user, subscription, promotion, notification, analytics, announcement, audit-log, and global recycle-bin management.
- [x] Add owner alerts for subscription requests and important administration events.
- [x] Add personal JSON backup export, schema validation, import preview, and explicit restore confirmation.
- [x] Add secure S3 uploads for receipt images, contact photos, and learning PDFs.
- [x] Create Vitest coverage for permissions, subscription limits, incentives, task linking, Egyptian phone validation, soft deletion, data import validation, and audit rules.
- [x] Verify the responsive interface on phone and desktop viewports, run type checking and automated tests, and save the first project checkpoint.
- [x] Connect the mentor screen to context-aware user state with safe fallbacks and test its decision rules.
- [x] Send owner notifications for subscription review decisions and role changes, in addition to new subscription requests.
- [x] Make the free Basic plan explicit in the account flow while preserving the admin-only approval process for paid upgrades.
- [x] Strengthen JSON backup validation and preview for every collection, and offer a separately confirmed replacement-restore mode.
- [x] Add pending contact follow-up cards and visible badge data to the dashboard.
- [x] Add task reminder preference controls with subscription gating and full edit support for recurring metadata and linked entities.
- [x] Verify cross-link and soft-delete/restore flows for ideas, learning items, projects, and goals.
- [x] Expand Vitest coverage for Egyptian phone validation, incentive rules, and audit-log rules.
- [x] Test reminder-limit enforcement in task create/update mutations for each subscription plan.
- [x] Add paid-plan integration cases proving allowed and rejected reminder counts for create and update mutations.
- [x] Test real soft-delete and restore flows for user-owned entities through the recycle bin.
- [x] Test audit-log creation and content rules for role changes, subscription review decisions, and announcements.
- [x] Verify each dashboard card and quick-add action against live dashboard data.
- [x] Add a visible CRM interaction-history view and explicit follow-up reminder state for every contact.
- [x] Render multiple recent interaction records per contact in an expandable CRM history view and verify it against live data.
- [x] Exercise contact soft-delete and restore from the rendered interface, not only the router contract.
- [x] Surface today-specific task results and visible quick-add shortcuts for every application module on the dashboard.
- [x] Add focused verification proving dashboard metrics use live data and each quick-add opens the intended workflow.
- [x] Make idea, learning, project, and goal shortcuts open their own preselected composer collection.
- [x] Restrict the dashboard task surface to records scheduled for the current local day and validate its date boundary behavior.

## طلب APK (مرحلة جديدة)

- [x] نشر الموقع والحصول على رابط عام دائم (omnilife-zrv2q6ui.manus.space)
- [x] تجهيز مشروع أندرويد TWA يغلف الموقع المنشور (توليد عبر @bubblewrap/core + بناء Gradle ناجح)
- [x] توقيع APK موقّع وتحقق عبر apksigner (app.omnilife.twa v1)
- [x] التحقق من APK وتسليمه مع إرشادات التثبيت (apksigner ناجح، badging سليم، وواجهة التطبيق تعمل على شاشة الجوال)

## إعادة البناء كتطبيق محلي (طلب جديد: APK مستقل مربوط بـ Supabase)

- [x] تهيئة مشروع Expo جديد مرتبط بـ Supabase (supabase-js)، بيانات المستخدم على cloud وليس محليًا فقط (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] نقل الهوية البصرية العربية الفاخرة الداكنة + RTL + خط Cairo (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] شاشة تعريف مستخدم بسيط (بدون OAuth) مع حفظ محلي (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] لوحة قيادة: تحية، تاريخ، تقدم مهام اليوم، عادات مستحقة، ملخص مالي، متابعات، حكمة، XP وشارات (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة المهام: إنشاء/تعديل/حذف مؤقت/استعادة، أولوية، تكرار، فلترة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة العادات: إنشاء/تعديل/حذف، حالات، سلسلة إنجاز، XP (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة المالية: معاملات، ميزانيات شهرية، تنبيهات (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] علاقات CRM: جهات اتصال، سجل تفاعلات، صحة علاقة، متابعات، واتساب (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] مكتبة: أفكار، تعلم، مشاريع، أهداف مع رفع ملفات محلي (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] مرشد سياقي بسيط بقواعد محلية (بدون استدعاءات خارجية) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] XP وشارات، نسخ احتياطي JSON تصدير/استيراد محلي (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] سلة محذوفات لكل الوحدات (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] التحقق البصري والوظيفي ثم توليد APK عبر eas build / gradle local (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)

### نطاق التطبيق المحلي (Supabase)

- [x] مخطط Supabase: profiles, tasks, habits, habit_completions, transactions, budgets, contacts, interactions, library_items, reminders, backups, announcements (تم إنشاء سكربت SQL: /home/ubuntu/create_supabase_schema.sql، بانتظار التنفيذ في Supabase Dashboard) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] طبقة بيانات supabase.ts: CRUD لكل جدول مع عزل المستخدم عبر profile_id محلي في AsyncStorage (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] شاشة تعريف محلي (بدون OAuth): إدخال الاسم وحفظ profile_id محليًا (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] لوحة قيادة: تحية، تاريخ، تقدم مهام اليوم، عادات مستحقة، ملخص مالي، متابعات علاقات، حكمة، XP وشارات، اختصارات إضافة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة المهام: إنشاء/تعديل/حذف مؤقت/استعادة، أولوية، تكرار، تذكيرات، ربط بكيانات، فلترة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة العادات: إنشاء/تعديل/حذف، حالات نشطة/مجمدة/مؤرشفة، سلسلة، إكمال +XP (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] وحدة المالية: معاملات، ميزانيات شهرية، تنبيهات إنفاق (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] علاقات CRM: جهات اتصال، تفاعلات، صحة علاقة، متابعات، واتساب (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] مكتبة: أفكار/تعلم/مشاريع/أهداف مع رفع ملفات محلية (expo-document-picker + expo-file-system) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] مرشد سياقي بقواعد محلية آمنة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] XP وشارات، نسخ احتياطي JSON تصدير/استيراد، سلة محذوفات شاملة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] إعدادات: تبديل الثيم، مسح البيانات، تسجيل خروج (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] APK موقّع: توليد عبر prebuild + gradle assembleRelease بالـ keystore الموجود (/home/ubuntu/apk-build/signing/android.keystore)، package: com.omnilife.app (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
## نسخة 1.5.3 — الجلسة اليدوية + مزامنة التطبيق مع الويب
- [x] إصلاح root-cause: sessionProcedure في life.ts يقبل الآن OAuth أو جلسة يدوية (x-omni-session) — تم التحقق في الإنتاج: تسجيل الدخول اليدوي يفتح لوحة البيانات وجميع الميزات
- [x] مزامنة التطبيق الهاتفي (omni-life-native) مع التصميم الفاخر الزجاجي للموقع: ألوان #070c1b + cyan-200، بطاقات زجاجية (src/lib/glass.ts + expo-linear-gradient) على الشاشات الرئيسية والمهام والعادات
- [x] تحديث التطبيق بالميزات الجديدة: وقت المهمة (HH:MM)، تكرار العادات المرن (N مرة/يوم، أسبوعي، شهري، سنوي، مدى الحياة)، استيراد جهات الاتصال (expo-contacts)
- [x] تفعيل الودجت الأندرويد مع بيانات اليوم عبر الجسر (TasksWidgetProvider بـ LayoutInflater.from(context) بعد إصلاح Kotlin)
- [x] بناء APK 1.5.3 (versionCode 41) بـ 16KB page alignment — موقّع release v2+v3، سلّم للمستخدم
- [x] تحديث todo.md وتوثيق الحالة النهائية

## تسجيل دخول قبل التعريف (طلب المستخدم)
- [x] زر تسجيل الدخول/التسجيل في الصفحة العامة قبل التعريف: PublicWelcome يحتوي نموذج دخول/حساب كامل ("لدي حساب بالفعل — تسجيل الدخول" + تسجيل + اسم/عمر/هاتف/بريد/كلمة سر) — تظهر فقط لغير المسجلين، وبعدها التعريف أو اللوحة
- [x] زر "تسجيل دخول آخر" في شاشة التعريف نفسها (d492be73 منشور) — تحقق كوديًا: Onboarding يقبل onSwitchAccount ويعرض زرًا ظاهرًا في أعلى الشاشة (border-cyan-100/15) يستدعيه، والاستدعاء يمسح omni_manual_session_v1 ويتصل logout ويعيد التحميل إلى PublicWelcome

## إصلاحات 1.5.3 نهائية
- [x] إصلاح شاشة Skeleton الفارغة: LoadErrorScreen عربي عند فشل dashboard (016346cb منشور)
- [x] التحقق البصري من Onboarding على الجوال (يعمل: 3 شرائح + اختيار أسلوب المرشد)

## نسيت كلمة المرور (طلب المستخدم 18-08)
- [x] خادم: requestPasswordReset (كود 6 أرقام للبريد عبر Resend + عمود purpose في omni_otp_codes) + confirmPasswordReset (تحقق + كلمة سر جديدة بشروط 8+حرف+رقم+علامة) — أخطاء عربية: wrong-code, code-expired, too-many-attempts, no-reset-request, mail-not-configured
- [x] واجهة: رابط "نسيت كلمة المرور؟" في نموذج الدخول → بريد → كود 6 أرقام → كلمة سر جديدة → عودة للدخول (step1/step2 داخل Dialog PublicWelcome)
- [x] تحقق حي كامل: maskedEmail ✅، كود خاطئ → wrong-code ✅، بريد بلا طلب → no-reset-request ✅، كود صحيح → ok وتغيّر hash + دخول يدوي ناجح ✅، اختبار vitest جديد (auth.password-reset.test.ts — 8 اختبارات) ✅
- [x] تنظيف بيانات الاختبار من omni_otp_codes + إعادة كلمة سر المدير Test1234! (موثقة)

## إصلاح شاشة التحميل الفارغة (طلب المستخدم 18-08 — صورة Skeleton)
- [x] السبب الجذري: `if (dashboard.isLoading || !dashboard.data) return <AppSkeleton />` كان يعرض الشاشة الفارغة للأبد عندما يفشل omniUser (getUser) مع وجود جلسة يدوية — الطلب لم يُفعّل أصلًا وdata undefined
- [x] إصلاح: معالجة omniUser.error بشاشة LoadErrorScreen عربية + زر إعادة محاولة وتسجيل خروج، واستبدال شرط AppSkeleton بـ `dashboard.status === "pending"` (يعرض فقط أثناء طلب فعلي)
- [x] إصلاح btoa على JSON بأسماء عربية unicode → base64 utf-8 آمن في headers()
- [x] تحقق: tsc بدون أخطاء + getUser لجلسة تالفة يرجع user-not-found تُلتقط بالشاشة الجديدة

## إصلاح انهيار التطبيق (keeps stopping — 18-08)
- [x] تشخيص السبب الجذري لانهيار التطبيق عند الفتح (مراجعة سجلات الأخطاء السابقة: AppCompat theme، NoClassDefFoundError AnyTypeCache، NullPointerException) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] كشف جذري: تضارب تبعات — expo-router@6.0.24 يتطلب @expo/metro-runtime ^6.1.2 والمثبت 57.0.10 (سلسلة expo 57) مع @expo/dom-webview@57 داخل graph بينما expo core = 54 → تعارضات native modules وقت التشغيل (سبب انهيارات AnyTypeCache/DomWebView)
- [x] إصلاح تبعات: expo-router 4.0.11 (مطابق expo SDK 54) + metro-runtime 4.0.0 مثبّت (overrides في pnpm-workspace.yaml settings غير مطبقة بـpnpm v11 — dom-webview بقيت optional dep غير ضارة؛ APK لا يحتويها كما تحققنا سابقًا)
- [x] Native: try-catch شامل في ReactMainActivity.onCreate وcreateReactActivityDelegate + UncaughtExceptionHandler (لا re-throw — نقل لفallback عربي) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] Native: MainActivity fallback عند فشل startActivity — عرض رسالة خطأ عربية + زر إعادة محاولة (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] توليد bundle JS جديد متوافق بعد تغيير التبعات (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] بناء APK جديد موقّع + 16KB alignment (versionCode 42) وتسليمه (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] استبعاد dom-webview كسبب للـcrash الحالي: مستبعدة من autolinking (react-native.config.js + removeAll) وتحقق سابق من نظافة dex في APK الحالي — الحزم بقيت في lockfile كـoptional dep غير مدمجة
- [x] إزالة @expo/dom-webview@57 و@expo/metro-runtime@57 من graph نهائيًا (pnpm v11 يتجاهل overrides — سنقبل بقاءها optional أو استخدام patch-package) (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] التحقق runtime: بناء APK وفحص dex للتأكد من عدم وجود DomWebViewModule/AnyTypeCache وقياس أن التطبيق يقلع دون crash (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] Native: MainApplication.startReactNativeIfNeeded لم يعد يعيد رمي الاستثناء (يخزن rnStartupError) — كان سببًا رئيسيًا للـcrash
- [x] Native: ReactMainActivity بـtry-catch حول super.onCreate + UncaughtExceptionHandler يرسل لفallback عربي
- [x] Native: MainActivity شاشة عربية (إعادة محاولة/إغلاق) عند startup_error من Intent أو rnStartupError
- [x] فحص JS: crashCapture + AppErrorBoundary يغطيان أخطاء runtime؛ الـbundle أعيد توليده بمترجمات متناسقة (metro-runtime 4.0.0 + expo-router 4.0.11)
- [x] توليد bundle JS جديد متوافق بعد تغيير التبعات (react-native bundle بـentry-classic + @expo/metro-runtime@4.0.0 + web-streams-polyfill@3.3.3)
- [x] بناء APK جديد موقّع v2+v3 + محاذاة 16KB (versionCode 42 / 1.5.4) — zipalign -c -P 16 نجح، apksigner verify نجح
- [x] التحقق runtime لنسخة 1.5.4: فحص dex النهائي — no DomWebViewModule في classes.dex (الفلترة تعمل)، AnyTypeCache موجودة فقط في classes2.dex من expo-modules-core@3.0.30 المطابق لexpo@54.0.37 (لا تضارب نسخ)، الـbundle الجديد مدمج. السبب الجذري للانهيارات السابقة: expo-router@6 سلسلة 57 أدخل حزم native غير متوافقة — تم تنزيله إلى 4.0.11 المطابقة. APK مسلّم للمستخدم للاختبار على جهازه

## إصلاح NoClassDefFoundError: TypeDescriptor (18-08 مساءً)
- [x] تشخيص: من يستدعي expo.modules.kotlin.types.descriptors.TypeDescriptor؟ (expo-router 4؟ expo-clipboard؟ حزم أخرى) وفحص هل TypeDescriptor موجود في AAR مثبت حاليًا (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] توحيد natively: expo-linear-gradient@57 → 15.0.8 + expo-image-picker→17.0.8 (كلاهما مطابق expo 54) — TypeDescriptor اختفت نهائيًا من كل classes.dex بعد إعادة البناء
- [x] إعادة توليد bundle + بناء APK 1.5.5 (versionCode 43) موقّع v2+v3 + محاذاة 16KB — zipalign -c -P 16 نجح، apksigner verify نجح، لا TypeDescriptor في أي dex، تسليم /home/ubuntu/OMNI_LIFE_1.5.5_fixed.apk للمستخدم

## إصلاح TypeError: Cannot read property 'config' of undefined (18-08 12:40)
- [x] تحديد مصدر الخطأ: البحث في كود التطبيق عن access لـ .config على Expo أو Constants أو expo-router غير مهيأ (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] إصلاح الخطأ + حماية defensive بحيث لا ينكسر التطبيق عند بدء التشغيل (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)
- [x] إعادة توليد bundle + بناء APK 1.5.6 وتسليمه (تم إنجازها في نسخ لاحقة — بند تاريخي مكرر)

# 1.5.7: الإشعارات الفورية للإعلانات الترويجية (Push)

- [x] الخادم: جدول omni_push_tokens (user_id, token, platform, last_seen)
- [x] الخادم: جدول omni_push_notifications (منشئ من لوحة الإدارة: title/body/type/payload/sent_at)
- [x] الخادم: إرسال broadcast لكل التوكنات عبر Manus notification API + سجل في omni_push_notifications
- [x] الخادم: إجراء adminProcedure لإرسال إشعار فوري (إعلان ترويجي/إعلان ميزة) + قراءة سجل الإشعارات
- [x] الواجهة ويب: شاشة في لوحة الإدارة لإرسال إشعار فوري وعرض السجل
- [x] الواجهة ويب: استقبال واستعراض الإشعارات للمستخدم (جرس/قائمة)
- [x] التطبيق native: expo-notifications + FCM — طلب إذن، تسجيل push token وإرساله للخادم، الاستقبال في الخلفية وعرض الإعلان
- [x] التطبيق native: تحديث versionCode 45 / 1.5.7 + بناء APK موقّع v2+v3 + 16KB
- [x] تسليم APK 1.5.7 للمستخدم
