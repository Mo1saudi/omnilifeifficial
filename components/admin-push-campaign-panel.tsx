import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { NativeDateTimePicker } from "@/components/native-date-time-picker";

export type PushAudience = "all_opted_in" | "manual_users" | "oauth_users" | "free_users" | "paid_users" | "selected_manual_users";

export type PushCampaignSummary = {
  id: number;
  title: string;
  audience: PushAudience;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed" | "cancelled";
  sentAt?: Date | string | null;
};

export type PushTestResult = {
  accepted: number;
  failed: number;
  recipients: number;
  warning?: string;
  error?: string;
};

type Props = {
  isArabic: boolean;
  busy: boolean;
  campaigns: PushCampaignSummary[];
  onCreate: (input: { title: string; body: string; destinationUrl?: string; audience: PushAudience; recipientEmails: string[]; delivery: "send_now" | "schedule"; scheduledAt?: Date }) => Promise<boolean>;
  onTest: (input: { title: string; body: string }) => Promise<PushTestResult>;
};

const colors = { card: "#10233A", canvas: "#07111F", cyan: "#38D8FF", emerald: "#4FE1A8", ink: "#F2F7FC", muted: "#91A4B9", border: "#1C3B56", coral: "#FF7A76", amber: "#FFC36B" };

export function AdminPushCampaignPanel({ isArabic, busy, campaigns, onCreate, onTest }: Props) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [audience, setAudience] = useState<PushAudience>("all_opted_in");
  const [recipientEmailsText, setRecipientEmailsText] = useState("");
  const [delivery, setDelivery] = useState<"send_now" | "schedule">("send_now");
  const [scheduledAt, setScheduledAt] = useState(() => new Date(Date.now() + 60 * 60 * 1000));
  const [testResult, setTestResult] = useState<PushTestResult | null>(null);
  const t = (ar: string, en: string) => isArabic ? ar : en;
  const canSubmit = !busy && title.trim().length >= 3 && body.trim().length >= 3;
  const audienceLabel = (value: PushAudience) => value === "all_opted_in" ? t("كل الأجهزة المفعّلة", "All opted-in devices") : value === "manual_users" ? t("الحسابات اليدوية", "Manual accounts") : value === "oauth_users" ? t("حسابات OAuth", "OAuth accounts") : value === "free_users" ? t("الخطة المجانية", "Free accounts") : value === "paid_users" ? t("Pro وLifetime", "Pro and Lifetime") : t("حسابات محددة", "Selected accounts");
  const statusLabel = (status: PushCampaignSummary["status"]) => status === "sent" ? t("تم الإرسال", "Sent") : status === "failed" ? t("فشل الإرسال", "Failed") : status === "sending" ? t("جارٍ الإرسال", "Sending") : status === "scheduled" ? t("مجدولة", "Scheduled") : status === "cancelled" ? t("ملغاة", "Cancelled") : t("مسودة", "Draft");
  const statusColor = (status: PushCampaignSummary["status"]) => status === "sent" ? colors.emerald : status === "failed" ? colors.coral : status === "sending" ? colors.amber : colors.muted;

  const parsedRecipientEmails = recipientEmailsText.split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean);
  const submit = async () => {
    if (!canSubmit) return;
    if (audience === "selected_manual_users" && parsedRecipientEmails.length === 0) { Alert.alert(t("أضف حسابًا واحدًا على الأقل", "Add at least one account"), t("اكتب بريد الحساب اليدوي المستهدف قبل الإرسال.", "Enter the target manual-account email before sending.")); return; }
    const saved = await onCreate({ title: title.trim(), body: body.trim(), destinationUrl: destinationUrl.trim() || undefined, audience, recipientEmails: parsedRecipientEmails, delivery, scheduledAt: delivery === "schedule" ? scheduledAt : undefined });
    if (saved) { setTitle(""); setBody(""); setDestinationUrl(""); setRecipientEmailsText(""); }
  };
  const confirmSubmit = () => {
    if (!canSubmit) return;
    Alert.alert(delivery === "schedule" ? t("تأكيد جدولة الحملة", "Confirm campaign schedule") : t("تأكيد إرسال الحملة", "Confirm campaign delivery"), delivery === "schedule" ? t("لن تُرسل الرسالة الآن؛ ستُرسل في الوقت المحدد إلى الجمهور المختار.", "The message will be delivered at the selected time to the selected audience.") : t("سيصل الإشعار إلى أجهزة الجمهور المختار فقط. يفضّل إجراء اختبار الإدارة أولًا.", "The notification will reach only the selected audience. Run an administrator test first when possible."), [{ text: t("إلغاء", "Cancel"), style: "cancel" }, { text: delivery === "schedule" ? t("جدولة", "Schedule") : t("إرسال", "Send"), onPress: () => { void submit(); } }]);
  };
  const runTest = async () => {
    if (!canSubmit) return;
    setTestResult(await onTest({ title: title.trim(), body: body.trim() }));
  };
  const testResultText = testResult?.error ? t(`تعذر اختبار الإشعار: ${testResult.error}`, `Test failed: ${testResult.error}`) : testResult?.warning ? t("لا يوجد جهاز إداري مفعّل لاستقبال الاختبار. افتح التطبيق على جهاز الإدارة واسمح بالإشعارات.", "No opted-in administrator device is available. Open the app on the administrator device and allow notifications.") : testResult ? t(`تم قبول الاختبار لـ ${testResult.accepted} من ${testResult.recipients} جهاز إداري${testResult.failed ? `، وفشل ${testResult.failed}` : ""}.`, `Test accepted for ${testResult.accepted} of ${testResult.recipients} administrator devices${testResult.failed ? `; ${testResult.failed} failed` : ""}.`) : null;

  return <View style={styles.card}>
    <View style={styles.head}><View style={styles.icon}><MaterialIcons name="campaign" size={18} color={colors.cyan} /></View><View style={{ flex: 1 }}><Text style={styles.title}>{t("حملة إشعار للهاتف", "Phone notification campaign")}</Text><Text style={styles.sub}>{t("تصل إلى شريط إشعارات الهاتف فقط؛ لا تنشر إعلانًا داخل صفحات التطبيق.", "Delivered to the phone notification tray only; it does not create an in-app advertisement.")}</Text></View></View>
    <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder={t("عنوان الإشعار", "Notification title")} placeholderTextColor={colors.muted} textAlign={isArabic ? "right" : "left"} maxLength={120} />
    <TextInput value={body} onChangeText={setBody} style={[styles.input, styles.body]} placeholder={t("نص الإشعار", "Notification message")} placeholderTextColor={colors.muted} textAlign={isArabic ? "right" : "left"} textAlignVertical="top" multiline maxLength={500} />
    <TextInput value={destinationUrl} onChangeText={setDestinationUrl} style={styles.input} placeholder={t("رابط اختياري يبدأ بـ https://", "Optional https:// link")} placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="url" textAlign="left" maxLength={1024} />
    <Text style={styles.label}>{t("نوع التسليم", "Delivery")}</Text><View style={styles.choices}>{(["send_now", "schedule"] as const).map((item) => <Pressable key={item} onPress={() => setDelivery(item)} style={({ pressed }) => [styles.choice, delivery === item && styles.choiceActive, pressed && styles.pressed]}><Text style={[styles.choiceText, delivery === item && styles.choiceTextActive]}>{item === "send_now" ? t("إرسال الآن", "Send now") : t("جدولة لاحقًا", "Schedule")}</Text></Pressable>)}</View>
    {delivery === "schedule" ? <View style={styles.scheduleGrid}><NativeDateTimePicker label={t("تاريخ الإرسال", "Send date")} value={scheduledAt} mode="date" minimumDate={new Date()} isArabic={isArabic} onChange={setScheduledAt} /><NativeDateTimePicker label={t("وقت الإرسال", "Send time")} value={scheduledAt} mode="time" isArabic={isArabic} onChange={setScheduledAt} /></View> : null}
    <Pressable disabled={!canSubmit} onPress={() => { void runTest(); }} style={({ pressed }) => [styles.test, (!canSubmit || pressed) && styles.pressed]}><MaterialIcons name="science" size={17} color={colors.cyan} /><Text style={styles.testText}>{busy ? t("جارٍ الاختبار…", "Testing…") : t("اختبار على جهاز الإدارة فقط", "Test on administrator device only")}</Text></Pressable>
    {testResultText ? <View style={[styles.testResult, testResult?.error ? styles.testResultError : testResult?.warning ? styles.testResultWarning : styles.testResultSuccess]}><MaterialIcons name={testResult?.error ? "error-outline" : testResult?.warning ? "info-outline" : "check-circle-outline"} size={15} color={testResult?.error ? colors.coral : testResult?.warning ? colors.amber : colors.emerald} /><Text style={styles.testResultText}>{testResultText}</Text></View> : null}
    <Text style={styles.label}>{t("الجمهور", "Audience")}</Text><View style={styles.choices}>{(["all_opted_in", "free_users", "paid_users", "manual_users", "oauth_users", "selected_manual_users"] as const).map((item) => <Pressable key={item} onPress={() => setAudience(item)} style={({ pressed }) => [styles.choice, audience === item && styles.choiceActive, pressed && styles.pressed]}><Text style={[styles.choiceText, audience === item && styles.choiceTextActive]}>{audienceLabel(item)}</Text></Pressable>)}</View>
    {audience === "selected_manual_users" ? <TextInput value={recipientEmailsText} onChangeText={setRecipientEmailsText} style={styles.input} placeholder={t("بريد كل حساب، مفصول بفاصلة", "Account emails, separated by commas")} placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" textAlign="left" maxLength={4000} /> : null}
    <View style={styles.preview}><MaterialIcons name="notifications-active" size={17} color={colors.cyan} /><View style={{ flex: 1 }}><Text style={styles.previewTitle}>{title.trim() || t("عنوان الإشعار", "Notification title")}</Text><Text numberOfLines={2} style={styles.previewBody}>{body.trim() || t("ستظهر هنا معاينة نص الرسالة قبل الإرسال.", "Your message preview appears here before delivery.")}</Text><Text style={styles.previewMeta}>{audienceLabel(audience)} · {delivery === "schedule" ? scheduledAt.toLocaleString(isArabic ? "ar-EG" : "en-GB") : t("فوري", "Immediate")}</Text></View></View>
    <Pressable disabled={!canSubmit} onPress={confirmSubmit} style={({ pressed }) => [styles.publish, (!canSubmit || pressed) && styles.pressed]}><MaterialIcons name={delivery === "schedule" ? "schedule-send" : "send"} size={17} color={colors.canvas} /><Text style={styles.publishText}>{busy ? t("جارٍ التنفيذ…", "Working…") : delivery === "schedule" ? t("تأكيد جدولة الإشعار", "Confirm schedule") : t("تأكيد إرسال إشعار الهاتف", "Confirm phone notification")}</Text></Pressable>
    <Text style={styles.listTitle}>{t("آخر الحملات", "Recent campaigns")}</Text>
    {campaigns.length === 0 ? <Text style={styles.empty}>{t("لا توجد حملات إشعار بعد.", "No phone-notification campaigns yet.")}</Text> : campaigns.slice(0, 8).map((campaign) => <View key={campaign.id} style={styles.row}><View style={{ flex: 1 }}><Text style={styles.rowTitle}>{campaign.title}</Text><Text style={styles.rowSub}>{audienceLabel(campaign.audience)}</Text></View><Text style={[styles.status, { color: statusColor(campaign.status) }]}>{statusLabel(campaign.status)}</Text></View>)}
  </View>;
}

const styles = StyleSheet.create({
  card: { gap: 8, padding: 10, borderRadius: 12, backgroundColor: "rgba(56,216,255,0.045)", borderWidth: 1, borderColor: "rgba(56,216,255,0.28)" }, head: { flexDirection: "row", gap: 7, alignItems: "center" }, icon: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.12)" }, title: { color: colors.ink, fontSize: 11, fontWeight: "900" }, sub: { color: colors.muted, fontSize: 8, lineHeight: 12, marginTop: 2 }, input: { minHeight: 40, color: colors.ink, fontSize: 10, paddingHorizontal: 9, backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.border, borderRadius: 10 }, body: { minHeight: 64, paddingTop: 8 }, scheduleGrid: { gap: 7 }, preview: { minHeight: 68, padding: 9, gap: 7, flexDirection: "row", alignItems: "flex-start", borderRadius: 10, backgroundColor: "rgba(255,255,255,0.045)", borderWidth: 1, borderColor: "rgba(56,216,255,0.20)" }, previewTitle: { color: colors.ink, fontSize: 10, fontWeight: "900", textAlign: "right" }, previewBody: { color: colors.muted, fontSize: 9, lineHeight: 13, marginTop: 2, textAlign: "right" }, previewMeta: { color: colors.cyan, fontSize: 8, fontWeight: "800", marginTop: 4, textAlign: "right" }, test: { minHeight: 36, borderRadius: 10, borderWidth: 1, borderColor: "rgba(56,216,255,0.5)", backgroundColor: "rgba(56,216,255,0.08)", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 }, testText: { color: colors.cyan, fontWeight: "900", fontSize: 10 }, testResult: { minHeight: 38, paddingHorizontal: 9, borderRadius: 10, flexDirection: "row", alignItems: "center", gap: 6 }, testResultSuccess: { backgroundColor: "rgba(79,225,168,0.09)", borderWidth: 1, borderColor: "rgba(79,225,168,0.30)" }, testResultWarning: { backgroundColor: "rgba(255,195,107,0.09)", borderWidth: 1, borderColor: "rgba(255,195,107,0.30)" }, testResultError: { backgroundColor: "rgba(255,122,118,0.09)", borderWidth: 1, borderColor: "rgba(255,122,118,0.30)" }, testResultText: { flex: 1, color: colors.ink, fontSize: 8, lineHeight: 13, textAlign: "right" }, label: { color: colors.muted, fontSize: 9, fontWeight: "900", textAlign: "right" }, choices: { flexDirection: "row", flexWrap: "wrap", gap: 5 }, choice: { paddingHorizontal: 8, minHeight: 28, borderRadius: 8, justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.10)" }, choiceActive: { backgroundColor: "rgba(56,216,255,0.13)", borderColor: "rgba(56,216,255,0.62)" }, choiceText: { color: colors.muted, fontSize: 8, fontWeight: "800" }, choiceTextActive: { color: colors.cyan }, publish: { minHeight: 38, borderRadius: 10, backgroundColor: colors.emerald, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 }, publishText: { color: colors.canvas, fontWeight: "900", fontSize: 10 }, listTitle: { color: colors.ink, fontSize: 10, fontWeight: "900", marginTop: 3 }, empty: { color: colors.muted, fontSize: 9, paddingVertical: 4 }, row: { minHeight: 48, paddingHorizontal: 9, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.04)", flexDirection: "row", alignItems: "center", gap: 7 }, rowTitle: { color: colors.ink, fontSize: 9, fontWeight: "800" }, rowSub: { color: colors.muted, fontSize: 8, marginTop: 2 }, status: { fontSize: 8, fontWeight: "900" }, pressed: { opacity: 0.7 },
});
