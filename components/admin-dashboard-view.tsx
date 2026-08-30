import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { AdminPushCampaignPanel, type PushAudience, type PushCampaignSummary, type PushTestResult } from "@/components/admin-push-campaign-panel";
import { AdminSupportLinksPanel } from "@/components/admin-support-links-panel";
import { AdminUserProfilesPanel } from "@/components/admin-user-profiles-panel";
import { AdminNotificationControlsPanel } from "@/components/admin-notification-controls-panel";
import { getApiBaseUrl } from "@/constants/oauth";
import { trpc } from "@/lib/trpc";
import type { FAQItem, InformationContent } from "@/lib/information-content";
import type { SpendingWarningTone } from "@/lib/finance-cycle";
import type { NotificationDensityPreferences } from "@/lib/notification-density";
import type { NotificationSoundSection } from "@/lib/notification-sound-service";

const colors = { canvas: "#07111F", card: "#101F33", cyan: "#38D8FF", emerald: "#4FE1A8", ink: "#F2F7FC", muted: "#91A4B9", border: "#1C3B56", coral: "#FF7A76", amber: "#FFC36B", purple: "#B59CFF" };

export type AdminRecentAddition = { id: string; type: "task" | "habit" | "idea" | "expense"; title: string; detail?: string; amountEgp?: number; category?: string; createdAt?: string };

type Props = { isArabic: boolean; onToast: (message: string) => void; recentItems: AdminRecentAddition[]; onQuickEdit: (item: AdminRecentAddition) => void; informationContent: InformationContent; onSaveInformationContent: (content: InformationContent) => void; notificationDensity: NotificationDensityPreferences; onChangeNotificationDensity: (next: NotificationDensityPreferences) => void; financeWarningTone: SpendingWarningTone; onChangeFinanceWarningTone: (next: SpendingWarningTone) => void; onPreviewNotificationSound: (section: NotificationSoundSection) => void };
type AdminSection = "hub" | "overview" | "recent" | "campaigns" | "subscriptions" | "feedback" | "support" | "insights" | "content" | "users" | "notification-controls";

export function AdminDashboardView({ isArabic, onToast, recentItems, onQuickEdit, informationContent, onSaveInformationContent, notificationDensity, onChangeNotificationDensity, financeWarningTone, onChangeFinanceWarningTone, onPreviewNotificationSound }: Props) {
  const [activeSection, setActiveSection] = useState<AdminSection>("hub");
  const [editingItem, setEditingItem] = useState<AdminRecentAddition | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDetail, setEditingDetail] = useState("");
  const [editingAmount, setEditingAmount] = useState("");
  const [editingCategory, setEditingCategory] = useState("");
  const metrics = trpc.admin.dashboard.metrics.useQuery();
  const feedback = trpc.admin.dashboard.feedback.useQuery();
  const links = trpc.admin.dashboard.supportLinks.useQuery();
  const subscriptions = trpc.admin.dashboard.subscriptions.useQuery();
  const campaigns = trpc.admin.campaigns.list.useQuery();
  const users = trpc.admin.dashboard.users.useQuery();
  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);
  const userProfile = trpc.admin.dashboard.userProfile.useQuery({ email: selectedUserEmail ?? "admin@omni.life" }, { enabled: Boolean(selectedUserEmail) });
  const status = trpc.admin.dashboard.setFeedbackStatus.useMutation({ onSuccess: () => { void feedback.refetch(); } });
  const addLink = trpc.admin.dashboard.addSupportLink.useMutation();
  const updateLink = trpc.admin.dashboard.updateSupportLink.useMutation();
  const deleteLink = trpc.admin.dashboard.deleteSupportLink.useMutation();
  const review = trpc.admin.dashboard.reviewSubscription.useMutation({ onSuccess: () => { void subscriptions.refetch(); void metrics.refetch(); } });
  const createCampaign = trpc.admin.campaigns.create.useMutation({ onSuccess: () => { void campaigns.refetch(); } });
  const testCampaign = trpc.admin.campaigns.testPush.useMutation();
  const setUserBlocked = trpc.admin.dashboard.setUserBlocked.useMutation({ onSuccess: () => { void users.refetch(); void userProfile.refetch(); } });
  const setExceptionalAccess = trpc.admin.dashboard.setExceptionalAccess.useMutation({ onSuccess: () => { void users.refetch(); void userProfile.refetch(); } });
  const replyToSupport = trpc.admin.dashboard.replyToSupport.useMutation({ onSuccess: () => { void users.refetch(); void userProfile.refetch(); } });
  const setSupportConversationStatus = trpc.admin.dashboard.setSupportConversationStatus.useMutation({ onSuccess: () => { void users.refetch(); void userProfile.refetch(); } });
  const deviceCleanupPreview = trpc.admin.devices.cleanupPreview.useQuery();
  const cleanupOldDeviceTokens = trpc.admin.devices.cleanupOlderTokens.useMutation();
  const t = (ar: string, en: string) => isArabic ? ar : en;
  const trackedCampaigns = (campaigns.data ?? []).filter((campaign) => campaign.status === "sent" || campaign.status === "failed");
  const busy = status.isPending || addLink.isPending || updateLink.isPending || deleteLink.isPending || review.isPending || createCampaign.isPending || testCampaign.isPending || cleanupOldDeviceTokens.isPending;
  const refreshAll = async () => {
    await Promise.all([metrics.refetch(), feedback.refetch(), links.refetch(), subscriptions.refetch(), campaigns.refetch(), deviceCleanupPreview.refetch()]);
    onToast(t("تم تحديث بيانات تحكم التطبيق.", "App-control data refreshed."));
  };
  const updateFeedback = async (id: number, next: "read" | "resolved") => { try { await status.mutateAsync({ id, status: next }); onToast(t("تم تحديث حالة الرسالة.", "Feedback status updated.")); } catch { onToast(t("تعذر تحديث الرسالة.", "Could not update feedback.")); } };
  const submitLink = async (input: { label: string; url: string; type: "support" | "faq" }) => {
    if (addLink.isPending) return false;
    try {
      const saved = await addLink.mutateAsync(input);
      const refreshed = await links.refetch();
      if (!(refreshed.data ?? []).some((link) => link.id === saved.id && link.active)) throw new Error(t("تمت العملية لكن لم يتأكد ظهور الرابط بعد. حدّث القائمة وحاول مرة أخرى.", "The save did not appear in the refreshed list. Please retry."));
      onToast(t(`تم حفظ رابط ${input.type === "support" ? "الدعم" : "الأسئلة"} وظهر للمستخدمين.`, `${input.type === "support" ? "Support" : "FAQ"} link saved and visible to users.`));
      return true;
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : t("تعذر حفظ الرابط الآن.", "The link could not be saved now.");
      onToast(message);
      return false;
    }
  };
  const updateSupportLink = async (input: { id: number; label: string; url: string; type: "support" | "faq" }) => {
    if (updateLink.isPending) return false;
    try {
      const saved = await updateLink.mutateAsync(input);
      const refreshed = await links.refetch();
      if (!(refreshed.data ?? []).some((link) => link.id === saved.id && link.label === saved.label && link.url === saved.url)) throw new Error(t("لم يتأكد ظهور التعديلات بعد. حدّث القائمة وحاول مرة أخرى.", "The updated link did not appear after refresh. Please retry."));
      onToast(t("تم حفظ تعديلات الرابط وظهرت للمستخدمين.", "Link changes were saved and are visible to users."));
      return true;
    } catch (error) {
      onToast(error instanceof Error && error.message ? error.message : t("تعذر تعديل الرابط الآن.", "The link could not be updated now."));
      return false;
    }
  };
  const removeSupportLink = async (id: number) => {
    if (deleteLink.isPending) return false;
    try {
      await deleteLink.mutateAsync({ id });
      const refreshed = await links.refetch();
      if ((refreshed.data ?? []).some((link) => link.id === id)) throw new Error(t("لم يتأكد حذف الرابط بعد. حدّث القائمة وحاول مرة أخرى.", "The deleted link still appears after refresh. Please retry."));
      onToast(t("تم حذف الرابط من صفحة الدعم.", "The link was removed from support."));
      return true;
    } catch (error) {
      onToast(error instanceof Error && error.message ? error.message : t("تعذر حذف الرابط الآن.", "The link could not be deleted now."));
      return false;
    }
  };
  const reviewRequest = async (id: number, decision: "approved" | "rejected") => { try { await review.mutateAsync({ id, decision }); onToast(decision === "approved" ? t("تم اعتماد الاشتراك وإشعار المستخدم.", "Subscription approved and user notified.") : t("تم رفض الطلب.", "Request rejected.")); } catch { onToast(t("تعذر مراجعة الطلب.", "Could not review the request.")); } };
  const createPhoneCampaign = async (input: { title: string; body: string; destinationUrl?: string; audience: PushAudience; recipientEmails: string[]; delivery: "send_now" | "schedule"; scheduledAt?: Date }) => {
    try {
      const campaign = await createCampaign.mutateAsync({ ...input, category: "announcement" });
      if (!("delivery" in campaign)) {
        onToast(t("تم حفظ الحملة، لكنها جُدولت بدل إرسالها فورًا. حدّث القائمة للتحقق.", "Campaign was saved but scheduled instead of being sent immediately. Refresh the list to verify."));
        return true;
      }
      const delivery = campaign.delivery;
      if ("error" in delivery) { onToast(t(`تم حفظ الحملة لكن تعذر الإرسال: ${delivery.error}`, `Campaign saved, but delivery failed: ${delivery.error}`)); return false; }
      if (delivery.recipients === 0) { onToast(t("تم حفظ الحملة، لكن لا توجد أجهزة مفعّلة لهذا الجمهور. افتح التطبيق على هاتف المستلم ووافق على الإشعارات أولًا.", "Campaign saved, but there are no active opted-in devices for this audience.")); return true; }
      onToast(t(`تم قبول الإشعار لـ ${delivery.accepted} من ${delivery.recipients} جهاز.`, `Notification accepted for ${delivery.accepted} of ${delivery.recipients} devices.`));
      return true;
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : t("تعذر حفظ حملة الإشعار. راجع العنوان والنص والرابط ثم حاول مجددًا.", "Could not save the notification campaign. Check the title, message, and link, then retry.");
      onToast(message);
      return false;
    }
  };
  const testPhoneCampaign = async (input: { title: string; body: string }): Promise<PushTestResult> => {
    try {
      return await testCampaign.mutateAsync(input);
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : "";
      const sessionExpired = /administrator access is restricted|administrator test-device identity/i.test(message);
      return {
        accepted: 0,
        failed: 0,
        recipients: 0,
        error: sessionExpired
          ? t("انتهت جلسة الإدارة القديمة. سجّل الخروج ثم سجّل الدخول بحساب الإدارة مرة واحدة لتفعيل الاختبار.", "The administrator session has expired. Sign out, then sign in once again to enable testing.")
          : message || t("تعذر تشغيل اختبار الإشعار الآن.", "Could not run the push-notification test now."),
      };
    }
  };
  const confirmDeviceTokenCleanup = () => {
    const preview = deviceCleanupPreview.data;
    if (!preview || preview.disableCount === 0) {
      onToast(t("لا توجد رموز قديمة نشطة تحتاج إلى تعطيل الآن.", "There are no older active device tokens to disable."));
      return;
    }
    Alert.alert(
      t("تعطيل رموز الأجهزة القديمة؟", "Disable old device tokens?"),
      t(`سيُحتفَظ بـ ${preview.preservedCount} جهاز حديث وسيُعطَّل ${preview.disableCount} رمز قديم. لن تُحذف بيانات المستخدمين أو الحملات.`, `This keeps ${preview.preservedCount} recent devices and disables ${preview.disableCount} old tokens. User data and campaigns will not be deleted.`),
      [
        { text: t("إلغاء", "Cancel"), style: "cancel" },
        {
          text: t("تعطيل الرموز القديمة", "Disable old tokens"),
          style: "destructive",
          onPress: () => {
            void cleanupOldDeviceTokens.mutateAsync({ confirmation: "DISABLE_OLD_TOKENS" })
              .then(async (result) => {
                await deviceCleanupPreview.refetch();
                onToast(t(`تم تعطيل ${result.disabledCount} رمز قديم مع الاحتفاظ بـ ${result.preservedCount} جهاز حديث.`, `Disabled ${result.disabledCount} old tokens and preserved ${result.preservedCount} recent devices.`));
              })
              .catch((error) => onToast(error instanceof Error && error.message ? error.message : t("تعذر تنظيف رموز الأجهزة الآن.", "Could not clean device tokens now.")));
          },
        },
      ],
    );
  };
  const beginQuickEdit = (item: AdminRecentAddition) => { setEditingItem(item); setEditingTitle(item.title); setEditingDetail(item.detail ?? ""); setEditingAmount(item.amountEgp?.toString() ?? ""); setEditingCategory(item.category ?? ""); };
  const saveQuickEdit = () => {
    if (!editingItem || editingTitle.trim().length < 2) { onToast(t("اكتب عنوانًا واضحًا من حرفين على الأقل.", "Enter a clear title of at least two characters.")); return; }
    const amountEgp = editingItem.type === "expense" ? Number(editingAmount.replace(/,/g, "")) : undefined;
    if (editingItem.type === "expense" && (!Number.isFinite(amountEgp) || amountEgp! <= 0)) { onToast(t("أدخل مبلغًا صحيحًا أكبر من صفر.", "Enter a valid amount greater than zero.")); return; }
    onQuickEdit({ ...editingItem, title: editingTitle.trim(), detail: editingDetail.trim(), amountEgp, category: editingCategory.trim() || editingItem.category });
    setEditingItem(null);
    onToast(t("تم حفظ التعديل السريع.", "Quick edit saved."));
  };
  const card = (icon: keyof typeof MaterialIcons.glyphMap, value: number | string, labelText: string, tint = colors.cyan) => <View style={styles.metric}><MaterialIcons name={icon} size={17} color={tint} /><Text style={[styles.metricValue, { color: tint }]}>{value}</Text><Text style={styles.metricLabel}>{labelText}</Text></View>;

  if (activeSection === "hub") return <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="settings-suggest" size={23} color={colors.canvas} /></View><View style={{ flex: 1 }}><Text style={styles.hubEyebrow}>OMNI LIFE · ADMIN</Text><Text style={styles.title}>{t("مركز التحكم", "Control Center")}</Text><Text style={styles.subtitle}>{t("اضغط على أي كارت لفتح أدواته فقط.", "Tap a card to open only its tools.")}</Text></View><Pressable disabled={busy} onPress={() => { void refreshAll(); }} style={({ pressed }) => [styles.refresh, (pressed || busy) && styles.pressed]}><MaterialIcons name="refresh" size={17} color={colors.cyan} /></Pressable></View>
    <View style={styles.hubStatus}><MaterialIcons name="sports-esports" size={16} color={colors.cyan} /><Text style={styles.hubStatusText}>{t("لوحة الإدارة جاهزة", "Admin dashboard ready")}</Text><View style={styles.hubDot} /><Text style={styles.hubStatusHint}>{t("اختر مساحة عمل", "Choose a workspace")}</Text></View>
    <View style={styles.hubGrid}>
      <DashboardCard icon="dashboard" title={t("نظرة التحكم", "Control overview")} detail={t("الأرقام وحالة التطبيق", "App health and totals")} value={metrics.data?.manualUsers ?? "—"} tint={colors.cyan} onPress={() => setActiveSection("overview")} />
      <DashboardCard icon="manage-accounts" title={t("ملفات المستخدمين", "User profiles")} detail={t("النشاط والدعم والوصول", "Activity, support, and access")} value={users.data?.length ?? 0} tint={colors.emerald} onPress={() => setActiveSection("users")} />
      <DashboardCard icon="campaign" title={t("الحملات والمحتوى", "Campaigns & content")} detail={t("روابط الحملات ومحتوى الحسابات", "Campaign links and account content")} value={campaigns.data?.length ?? 0} tint={colors.purple} onPress={() => setActiveSection("campaigns")} />
      <DashboardCard icon="tune" title={t("تحكم إشعارات التطبيق", "App notification controls")} detail={t("الإذن والاختبار والجدولة — منفصلة عن حملات الإدارة", "Permissions, testing, and schedules — separate from admin campaigns")} value={t("ضبط", "Control")} tint={colors.cyan} onPress={() => setActiveSection("notification-controls")} />
      <DashboardCard icon="workspace-premium" title={t("الاشتراكات", "Subscriptions")} detail={t("مراجعة واعتماد الطلبات", "Review payment requests")} value={metrics.data?.pendingSubscriptions ?? 0} tint={colors.emerald} onPress={() => setActiveSection("subscriptions")} />
      <DashboardCard icon="forum" title={t("رسائل المستخدمين", "User messages")} detail={t("الأسئلة والمقترحات", "Questions and suggestions")} value={metrics.data?.pendingFeedback ?? 0} tint={colors.amber} onPress={() => setActiveSection("feedback")} />
      <DashboardCard icon="support-agent" title={t("الدعم والأسئلة", "Support & FAQ")} detail={t("روابط المساعدة المنشورة", "Published help links")} value={links.data?.length ?? 0} tint={colors.cyan} onPress={() => setActiveSection("support")} />
      <DashboardCard icon="article" title={t("محتوى الصفحات والأسئلة", "Pages & FAQ content")} detail={t("تعديل سياسة الخصوصية ومن نحن وكيفية الاستخدام والأسئلة", "Edit app pages and FAQs")} value={informationContent.faq.length} tint={colors.purple} onPress={() => setActiveSection("content")} />
      <DashboardCard icon="history" title={t("الإضافات الحديثة", "Recent additions")} detail={t("تعديل سريع للمحتوى", "Quick content edits")} value={recentItems.length} tint={colors.coral} onPress={() => setActiveSection("recent")} />
      <DashboardCard icon="query-stats" title={t("إحصاءات الاستخدام", "Usage insights")} detail={t("أكثر الميزات استخدامًا", "Most-used app features")} value={metrics.data?.topFeatures?.length ?? 0} tint={colors.emerald} onPress={() => setActiveSection("insights")} />
    </View>
  </ScrollView>;

  if (activeSection === "content") return <ContentManagementCard isArabic={isArabic} content={informationContent} onBack={() => setActiveSection("hub")} onSave={(next) => { onSaveInformationContent(next); onToast(t("تم حفظ محتوى الصفحات والأسئلة الشائعة.", "Pages and FAQ content saved.")); }} />;

  if (activeSection === "users") return <AdminUserProfilesPanel
    isArabic={isArabic}
    users={users.data ?? []}
    selectedEmail={selectedUserEmail}
    detail={userProfile.data ?? null}
    loading={users.isLoading || userProfile.isLoading}
    busy={busy || setUserBlocked.isPending || setExceptionalAccess.isPending || replyToSupport.isPending || setSupportConversationStatus.isPending}
    onBack={() => { setSelectedUserEmail(null); setActiveSection("hub"); }}
    onSelect={setSelectedUserEmail}
    onBlock={async (email, blocked) => {
      await setUserBlocked.mutateAsync({ email, blocked, reason: blocked ? t("مراجعة إدارية", "Administrative review") : undefined });
      onToast(blocked ? t("تم حظر المستخدم وتعطيل أجهزته للإشعارات.", "User blocked and notification devices disabled.") : t("تم إلغاء حظر المستخدم.", "User unblocked."));
    }}
    onExceptionalAccess={async (email, enabled) => {
      await setExceptionalAccess.mutateAsync({ email, enabled });
      onToast(enabled ? t("تم منح اشتراك استثنائي مجاني.", "Exceptional free access granted.") : t("تم إلغاء الاشتراك الاستثنائي.", "Exceptional access removed."));
    }}
    onSendPush={async (email, title, body) => {
      const campaign = await createCampaign.mutateAsync({ title, body, category: "announcement", audience: "selected_manual_users", recipientEmails: [email], delivery: "send_now" });
      if ("delivery" in campaign && "error" in campaign.delivery) throw new Error(campaign.delivery.error);
      onToast(t("تم إرسال الإشعار الخاص أو تسجيله للتسليم.", "Private notification sent or queued for delivery."));
      await campaigns.refetch();
    }}
    onReply={async (feedbackId, recipientEmail, message) => {
      await replyToSupport.mutateAsync({ feedbackId, recipientEmail, message });
      onToast(t("تم إرسال رد الإدارة داخل المحادثة.", "Administrator reply sent in the conversation."));
    }}
    onSetSupportStatus={async (feedbackId, status) => {
      await setSupportConversationStatus.mutateAsync({ feedbackId, status });
      onToast(t("تم إغلاق المحادثة ويمكن للمستخدم إعادة فتحها عند الحاجة.", "Conversation closed; the user can reopen it if needed."));
    }}
  />;

  if (activeSection === "notification-controls") return <AdminNotificationControls isArabic={isArabic} density={notificationDensity} financeWarningTone={financeWarningTone} onChangeDensity={onChangeNotificationDensity} onChangeFinanceWarningTone={onChangeFinanceWarningTone} onPreviewSound={onPreviewNotificationSound} onTestAdministratorAccount={testPhoneCampaign} onBack={() => setActiveSection("hub")} onOpenCampaigns={() => setActiveSection("campaigns")} onStatus={onToast} />;

  return <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="settings-suggest" size={23} color={colors.canvas} /></View><View style={{ flex: 1 }}><Text style={styles.title}>{t("مركز تحكم OMNI LIFE", "OMNI LIFE app control")}</Text><Text style={styles.subtitle}>{t("إدارة تشغيل التطبيق ومحتواه ومستخدموه من مكان واحد.", "Operate app content, users, and communications from one place.")}</Text></View><Pressable disabled={busy} onPress={() => { void refreshAll(); }} style={({ pressed }) => [styles.refresh, (pressed || busy) && styles.pressed]}><MaterialIcons name="refresh" size={17} color={colors.cyan} /></Pressable></View>
    <Pressable onPress={() => { setEditingItem(null); setActiveSection("hub"); }} style={({ pressed }) => [styles.backToHub, pressed && styles.pressed]}><MaterialIcons name={isArabic ? "arrow-forward" : "arrow-back"} size={17} color={colors.ink} /><Text style={styles.backToHubText}>{t("كل الكروت", "All cards")}</Text></Pressable>

    <View style={styles.metricGrid}>{card("people", metrics.data?.manualUsers ?? "—", t("حسابات يدوية", "Manual users"))}{card("mail", metrics.data?.oauthUsers ?? "—", t("حسابات OAuth", "OAuth users"), colors.emerald)}{card("forum", metrics.data?.pendingFeedback ?? "—", t("رسائل جديدة", "New feedback"), colors.amber)}{card("payments", metrics.data?.pendingSubscriptions ?? "—", t("طلبات دفع", "Payment requests"), colors.coral)}</View>

    <Panel title={t("تشغيل سريع", "Operational overview")}><View style={styles.operationGrid}><Operation icon="campaign" value={campaigns.data?.length ?? 0} label={t("حملات إشعار", "Push campaigns")} color={colors.cyan} /><Operation icon="send" value={campaigns.data?.filter((campaign) => campaign.status === "sent").length ?? 0} label={t("حملات تم إرسالها", "Sent campaigns")} color={colors.emerald} /><Operation icon="support-agent" value={links.data?.length ?? 0} label={t("روابط دعم", "Support links")} color={colors.purple} /><Operation icon="mark-email-unread" value={metrics.data?.pendingFeedback ?? 0} label={t("تحتاج متابعة", "Need attention")} color={colors.amber} /></View><Pressable disabled={busy} onPress={() => { void refreshAll(); }} style={({ pressed }) => [styles.refreshAll, (pressed || busy) && styles.pressed]}><MaterialIcons name="sync" size={16} color={colors.canvas} /><Text style={styles.refreshAllText}>{busy ? t("جارٍ التحديث…", "Refreshing…") : t("تحديث بيانات التحكم", "Refresh operational data")}</Text></Pressable></Panel>

    <Panel title={t("الإضافات الحديثة", "Recent additions")}>
      {editingItem ? <View style={recentStyles.editor}><Text style={recentStyles.editorTitle}>{t("تعديل سريع", "Quick edit")} · {recentLabel(editingItem.type, isArabic)}</Text><TextInput value={editingTitle} onChangeText={setEditingTitle} placeholder={t("العنوان", "Title")} placeholderTextColor={colors.muted} style={recentStyles.input} textAlign={isArabic ? "right" : "left"} />{editingItem.type === "expense" ? <><TextInput value={editingAmount} onChangeText={setEditingAmount} placeholder={t("المبلغ بالجنيه", "Amount in EGP")} placeholderTextColor={colors.muted} keyboardType="decimal-pad" style={recentStyles.input} textAlign={isArabic ? "right" : "left"} /><TextInput value={editingCategory} onChangeText={setEditingCategory} placeholder={t("التصنيف", "Category")} placeholderTextColor={colors.muted} style={recentStyles.input} textAlign={isArabic ? "right" : "left"} /></> : <TextInput value={editingDetail} onChangeText={setEditingDetail} placeholder={t("تفاصيل اختيارية", "Optional details")} placeholderTextColor={colors.muted} multiline style={[recentStyles.input, recentStyles.details]} textAlign={isArabic ? "right" : "left"} textAlignVertical="top" />}<View style={recentStyles.actions}><Pressable onPress={() => setEditingItem(null)} style={recentStyles.cancel}><Text style={recentStyles.cancelText}>{t("إلغاء", "Cancel")}</Text></Pressable><Pressable onPress={saveQuickEdit} style={recentStyles.save}><Text style={recentStyles.saveText}>{t("حفظ", "Save")}</Text></Pressable></View></View> : null}
      {recentItems.length ? recentItems.slice(0, 8).map((item) => <View key={`${item.type}-${item.id}`} style={recentStyles.row}><View style={[recentStyles.typeIcon, { backgroundColor: recentTint(item.type) }]}><MaterialIcons name={recentIcon(item.type)} size={16} color={colors.ink} /></View><View style={{ flex: 1 }}><Text style={recentStyles.itemTitle}>{item.title}</Text><Text numberOfLines={1} style={recentStyles.itemMeta}>{item.type === "expense" ? `${item.amountEgp?.toLocaleString(isArabic ? "ar-EG" : "en-US")} ${t("ج.م", "EGP")} · ${item.category ?? ""}` : item.detail || recentLabel(item.type, isArabic)}</Text></View><Pressable onPress={() => beginQuickEdit(item)} style={recentStyles.edit}><MaterialIcons name="edit" size={15} color={colors.cyan} /><Text style={recentStyles.editText}>{t("تعديل", "Edit")}</Text></Pressable></View>) : <Text style={styles.empty}>{t("ستظهر هنا أحدث المهام والعادات والأفكار والمصروفات المضافة.", "The newest tasks, habits, ideas, and expenses will appear here.")}</Text>}
    </Panel>

    <Panel title={t("نتائج حملات الإشعارات", "Push campaign results")}>{campaigns.isLoading ? <Text style={styles.empty}>{t("جارٍ تحميل إحصاءات الحملات…", "Loading campaign analytics…")}</Text> : trackedCampaigns.length ? trackedCampaigns.slice(0, 8).map((campaign) => { const rate = campaign.recipients > 0 ? Math.round((campaign.linkClicks / campaign.recipients) * 100) : 0; return <View key={campaign.id} style={styles.engagementCard}><View style={styles.engagementHead}><View style={{ flex: 1 }}><Text style={styles.requestTitle}>{campaign.title}</Text><Text numberOfLines={1} style={styles.meta}>{campaign.destinationUrl ? campaign.destinationUrl : t("من دون رابط خارجي", "No external link")}</Text></View><View style={styles.engagementRate}><Text style={styles.engagementRateText}>{campaign.destinationUrl ? `${rate}%` : "—"}</Text><Text style={styles.engagementRateLabel}>{t("نقر الرابط", "Link taps")}</Text></View></View><View style={styles.engagementGrid}><EngagementMetric icon="send" value={campaign.recipients} label={t("مقبول", "Accepted")} color={colors.emerald} /><EngagementMetric icon="error-outline" value={campaign.failed} label={t("فشل", "Failed")} color={campaign.failed ? colors.coral : colors.muted} /><EngagementMetric icon="touch-app" value={campaign.linkClicks} label={t("نقرات فريدة", "Unique taps")} color={colors.cyan} /></View></View>; }) : <Text style={styles.empty}>{t("ستظهر نتائج القبول والفشل والنقر بعد إرسال أول حملة.", "Acceptance, failure, and click results appear after the first sent campaign.")}</Text>}</Panel>

    <AdminPushCampaignPanel isArabic={isArabic} busy={busy} campaigns={(campaigns.data ?? []) as PushCampaignSummary[]} onCreate={createPhoneCampaign} onTest={testPhoneCampaign} />

    <Panel title={t("صحة أجهزة الإشعارات", "Notification device health")}>
      {deviceCleanupPreview.isLoading ? <Text style={styles.empty}>{t("جارٍ فحص رموز الأجهزة…", "Checking device tokens…")}</Text> : <>
        <Text style={styles.meta}>{t(`الأجهزة النشطة: ${deviceCleanupPreview.data?.activeDeviceCount ?? 0} · الحسابات: ${deviceCleanupPreview.data?.accountCount ?? 0}`, `Active devices: ${deviceCleanupPreview.data?.activeDeviceCount ?? 0} · Accounts: ${deviceCleanupPreview.data?.accountCount ?? 0}`)}</Text>
        <Text style={styles.meta}>{t(`سيُحتفظ بـ ${deviceCleanupPreview.data?.preservedCount ?? 0} جهاز حديث، ويمكن تعطيل ${deviceCleanupPreview.data?.disableCount ?? 0} رمز قديم.`, `Keeps ${deviceCleanupPreview.data?.preservedCount ?? 0} recent devices; ${deviceCleanupPreview.data?.disableCount ?? 0} old tokens can be disabled.`)}</Text>
        <Pressable disabled={busy || !deviceCleanupPreview.data?.disableCount} onPress={confirmDeviceTokenCleanup} style={({ pressed }) => [cleanupStyles.button, (pressed || busy || !deviceCleanupPreview.data?.disableCount) && styles.pressed]}><MaterialIcons name="cleaning-services" size={16} color={colors.canvas} /><Text style={cleanupStyles.buttonText}>{cleanupOldDeviceTokens.isPending ? t("جارٍ التنظيف…", "Cleaning…") : t("تنظيف الأجهزة القديمة", "Clean old devices")}</Text></Pressable>
      </>}
    </Panel>

    <Panel title={t("أكثر الميزات استخدامًا", "Most-used features")}>{metrics.data?.topFeatures?.length ? metrics.data.topFeatures.map((item) => <View key={item.feature} style={styles.listRow}><Text style={styles.count}>{item.total}</Text><Text style={styles.listText}>{item.feature}</Text></View>) : <Text style={styles.empty}>{t("ستظهر البيانات بعد استخدام الميزات.", "Usage data will appear after features are used.")}</Text>}</Panel>

    <Panel title={t("طلبات الاشتراك", "Subscription requests")}>{subscriptions.data?.length ? subscriptions.data.map((request) => <View key={request.id} style={styles.request}><View style={styles.requestHead}><View style={{ flex: 1 }}><Text style={styles.requestTitle}>{request.userName} · {request.plan}</Text><Text style={styles.meta}>{request.amountEgp} EGP · {request.paymentMethod} · {request.senderPhone}</Text><Text style={styles.meta}>{request.status}</Text></View><Text style={[styles.status, request.status === "pending" ? { color: colors.amber } : request.status === "approved" ? { color: colors.emerald } : { color: colors.coral }]}>{request.status}</Text></View>{request.receiptUrl ? <Image source={{ uri: request.receiptUrl.startsWith("http") ? request.receiptUrl : `${getApiBaseUrl()}${request.receiptUrl}` }} style={styles.receipt} /> : null}{request.status === "pending" ? <View style={styles.actions}><Pressable onPress={() => { void reviewRequest(request.id, "rejected"); }} style={styles.reject}><Text style={styles.rejectText}>{t("رفض", "Reject")}</Text></Pressable><Pressable onPress={() => { void reviewRequest(request.id, "approved"); }} style={styles.approve}><Text style={styles.approveText}>{t("اعتماد", "Approve")}</Text></Pressable></View> : null}</View>) : <Text style={styles.empty}>{t("لا توجد طلبات اشتراك.", "No subscription requests.")}</Text>}</Panel>

    <Panel title={t("الأسئلة والمقترحات", "Questions & suggestions")}>{feedback.data?.length ? feedback.data.map((item) => <View key={item.id} style={styles.feedback}><Text style={styles.requestTitle}>{item.userName} · {item.type}</Text><Text style={styles.message}>{item.message}</Text><View style={styles.actions}>{item.status !== "resolved" ? <Pressable onPress={() => { void updateFeedback(item.id, "resolved"); }} style={styles.resolve}><Text style={styles.resolveText}>{t("تم الحل", "Resolve")}</Text></Pressable> : null}{item.status === "new" ? <Pressable onPress={() => { void updateFeedback(item.id, "read"); }} style={styles.mark}><Text style={styles.markText}>{t("تمت القراءة", "Mark read")}</Text></Pressable> : null}</View></View>) : <Text style={styles.empty}>{t("لا توجد رسائل حتى الآن.", "No feedback yet.")}</Text>}</Panel>

    <AdminSupportLinksPanel isArabic={isArabic} links={links.data ?? []} isSaving={addLink.isPending || updateLink.isPending} pendingLinkId={updateLink.isPending ? updateLink.variables?.id ?? null : deleteLink.isPending ? deleteLink.variables?.id ?? null : null} onAdd={submitLink} onUpdate={updateSupportLink} onDelete={removeSupportLink} />
  </ScrollView>;
}

function AdminNotificationControls({ isArabic, density, financeWarningTone, onChangeDensity, onChangeFinanceWarningTone, onPreviewSound, onTestAdministratorAccount, onBack, onOpenCampaigns, onStatus }: { isArabic: boolean; density: NotificationDensityPreferences; financeWarningTone: SpendingWarningTone; onChangeDensity: (next: NotificationDensityPreferences) => void; onChangeFinanceWarningTone: (next: SpendingWarningTone) => void; onPreviewSound: (section: NotificationSoundSection) => void; onTestAdministratorAccount: (input: { title: string; body: string }) => Promise<PushTestResult>; onBack: () => void; onOpenCampaigns: () => void; onStatus: (message: string) => void }) {
  const t = (ar: string, en: string) => isArabic ? ar : en;
  return <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><View style={[styles.heroIcon, { backgroundColor: colors.cyan }]}><MaterialIcons name="tune" size={23} color={colors.canvas} /></View><View style={{ flex: 1 }}><Text style={styles.title}>{t("تحكم إشعارات التطبيق", "App notification controls")}</Text><Text style={styles.subtitle}>{t("اضبط إذن الهاتف واختبر التذكيرات وجدولتها على جهاز الإدارة. إرسال الرسائل للمستخدمين له مساحة حملات مستقلة.", "Manage phone permission, test reminders, and schedule them on the administrator device. User messaging has its own campaigns workspace.")}</Text></View></View>
    <Pressable onPress={onBack} style={({ pressed }) => [styles.backToHub, pressed && styles.pressed]}><MaterialIcons name={isArabic ? "arrow-forward" : "arrow-back"} size={17} color={colors.ink} /><Text style={styles.backToHubText}>{t("كل الكروت", "All cards")}</Text></Pressable>
    <AdminNotificationControlsPanel isArabic={isArabic} density={density} financeWarningTone={financeWarningTone} onChangeDensity={onChangeDensity} onChangeFinanceWarningTone={onChangeFinanceWarningTone} onPreviewSound={onPreviewSound} onStatus={onStatus} onTestAdministratorAccount={onTestAdministratorAccount} />
    <Panel title={t("الحملات الإدارية المنفصلة", "Separate administrator campaigns")}><Text style={styles.meta}>{t("لإرسال إشعار فوري أو مجدول للمستخدمين وتحديد الجمهور والرابط، استخدم مساحة الحملات. لا تتغير هذه الإعدادات عند اختبار جهاز الإدارة.", "For immediate or scheduled user campaigns, audiences, and links, use the campaigns workspace. These controls do not change when testing the administrator device.")}</Text><Pressable onPress={onOpenCampaigns} style={({ pressed }) => [styles.refreshAll, pressed && styles.pressed]}><MaterialIcons name="campaign" size={16} color={colors.canvas} /><Text style={styles.refreshAllText}>{t("فتح حملات الإشعارات الإدارية", "Open administrator notification campaigns")}</Text></Pressable></Panel>
  </ScrollView>;
}

function ContentManagementCard({ isArabic, content, onBack, onSave }: { isArabic: boolean; content: InformationContent; onBack: () => void; onSave: (content: InformationContent) => void }) {
  const [draft, setDraft] = useState<InformationContent>(content);
  const t = (ar: string, en: string) => isArabic ? ar : en;
  const updateFaq = (id: string, patch: Partial<FAQItem>) => setDraft((current) => ({ ...current, faq: current.faq.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  const addFaq = () => setDraft((current) => ({ ...current, faq: [...current.faq, { id: `faq-${Date.now()}`, questionAr: "سؤال جديد", answerAr: "اكتب الإجابة هنا", questionEn: "New question", answerEn: "Write the answer here" }] }));
  return <ScrollView contentContainerStyle={contentCardStyles.content} showsVerticalScrollIndicator={false}><View style={contentCardStyles.hero}><View style={contentCardStyles.icon}><MaterialIcons name="article" size={24} color={colors.canvas} /></View><View style={{ flex: 1 }}><Text style={contentCardStyles.title}>{t("محتوى الصفحات والأسئلة", "Pages & FAQ content")}</Text><Text style={contentCardStyles.copy}>{t("كل التعديلات هنا تظهر للمستخدمين داخل التطبيق بعد الحفظ.", "Changes here appear in the app for users after saving.")}</Text></View></View><Pressable onPress={onBack} style={contentCardStyles.back}><MaterialIcons name={isArabic ? "arrow-forward" : "arrow-back"} size={17} color={colors.ink} /><Text style={contentCardStyles.backText}>{t("العودة إلى كروت التحكم", "Back to control cards")}</Text></Pressable>{(["privacy", "about", "howTo"] as const).map((key) => <View key={key} style={contentCardStyles.card}><Text style={contentCardStyles.label}>{key === "privacy" ? t("سياسة الخصوصية", "Privacy Policy") : key === "about" ? t("من نحن", "About Us") : t("كيفية استخدام التطبيق", "How to Use")}</Text><TextInput value={draft[key]} onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))} multiline textAlign={isArabic ? "right" : "left"} textAlignVertical="top" style={contentCardStyles.textarea} placeholderTextColor={colors.muted} /></View>)}<View style={contentCardStyles.card}><View style={contentCardStyles.faqHead}><View style={{ flex: 1 }}><Text style={contentCardStyles.label}>{t("الأسئلة الشائعة", "Frequently asked questions")}</Text><Text style={contentCardStyles.copy}>{t("عدّل السؤال والإجابة بالعربية، أو أضف سؤالًا جديدًا.", "Edit Arabic question/answer or add a new one.")}</Text></View><Pressable onPress={addFaq} style={contentCardStyles.addFaq}><MaterialIcons name="add" size={16} color={colors.canvas} /><Text style={contentCardStyles.addFaqText}>{t("سؤال", "FAQ")}</Text></Pressable></View>{draft.faq.map((item, index) => <View key={item.id} style={contentCardStyles.faqItem}><Text style={contentCardStyles.faqIndex}>{t(`سؤال ${index + 1}`, `FAQ ${index + 1}`)}</Text><TextInput value={item.questionAr} onChangeText={(value) => updateFaq(item.id, { questionAr: value })} placeholder={t("السؤال", "Question")} placeholderTextColor={colors.muted} textAlign={isArabic ? "right" : "left"} style={contentCardStyles.input} /><TextInput value={item.answerAr} onChangeText={(value) => updateFaq(item.id, { answerAr: value })} placeholder={t("الإجابة", "Answer")} placeholderTextColor={colors.muted} textAlign={isArabic ? "right" : "left"} textAlignVertical="top" multiline style={contentCardStyles.answer} /><Pressable onPress={() => setDraft((current) => ({ ...current, faq: current.faq.filter((faq) => faq.id !== item.id) }))} style={contentCardStyles.deleteFaq}><MaterialIcons name="delete-outline" size={15} color={colors.coral} /><Text style={contentCardStyles.deleteFaqText}>{t("حذف السؤال", "Delete FAQ")}</Text></Pressable></View>)}</View><Pressable onPress={() => onSave(draft)} style={contentCardStyles.save}><MaterialIcons name="save" size={18} color={colors.canvas} /><Text style={contentCardStyles.saveText}>{t("حفظ محتوى التطبيق", "Save app content")}</Text></Pressable></ScrollView>;
}

function Operation({ icon, value, label, color }: { icon: keyof typeof MaterialIcons.glyphMap; value: number; label: string; color: string }) { return <View style={styles.operation}><MaterialIcons name={icon} size={17} color={color} /><Text style={[styles.operationValue, { color }]}>{value}</Text><Text style={styles.operationLabel}>{label}</Text></View>; }
function EngagementMetric({ icon, value, label, color }: { icon: keyof typeof MaterialIcons.glyphMap; value: number; label: string; color: string }) { return <View style={styles.engagementMetric}><MaterialIcons name={icon} size={16} color={color} /><Text style={[styles.engagementValue, { color }]}>{value}</Text><Text style={styles.engagementLabel}>{label}</Text></View>; }
function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <View style={styles.panel}><Text style={styles.panelTitle}>{title}</Text>{children}</View>; }
function DashboardCard({ icon, title, detail, value, tint, onPress }: { icon: keyof typeof MaterialIcons.glyphMap; title: string; detail: string; value: string | number; tint: string; onPress: () => void }) { return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.hubCard, { borderColor: `${tint}5c` }, pressed && styles.hubCardPressed]}><View style={[styles.hubCardIcon, { backgroundColor: tint }]}><MaterialIcons name={icon} size={21} color={colors.canvas} /></View><View style={{ flex: 1 }}><Text style={styles.hubCardTitle}>{title}</Text><Text style={styles.hubCardDetail}>{detail}</Text></View><View style={[styles.hubCardValue, { borderColor: `${tint}90` }]}><Text style={[styles.hubCardValueText, { color: tint }]}>{value}</Text></View><MaterialIcons name="arrow-back" size={17} color={tint} /></Pressable>; }

function recentLabel(type: AdminRecentAddition["type"], isArabic: boolean) { const labels = isArabic ? { task: "مهمة", habit: "عادة", idea: "فكرة", expense: "مصروف" } : { task: "Task", habit: "Habit", idea: "Idea", expense: "Expense" }; return labels[type]; }
function recentIcon(type: AdminRecentAddition["type"]): keyof typeof MaterialIcons.glyphMap { return type === "task" ? "task-alt" : type === "habit" ? "local-fire-department" : type === "idea" ? "lightbulb" : "receipt-long"; }
function recentTint(type: AdminRecentAddition["type"]) { return type === "task" ? "rgba(56,216,255,0.18)" : type === "habit" ? "rgba(255,195,107,0.18)" : type === "idea" ? "rgba(181,156,255,0.18)" : "rgba(79,225,168,0.18)"; }

const recentStyles = StyleSheet.create({
  row: { minHeight: 57, flexDirection: "row", alignItems: "center", gap: 8, padding: 8, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.035)" }, typeIcon: { width: 31, height: 31, borderRadius: 10, alignItems: "center", justifyContent: "center" }, itemTitle: { color: colors.ink, fontSize: 10, fontWeight: "900", textAlign: "right" }, itemMeta: { color: colors.muted, fontSize: 8, marginTop: 3, textAlign: "right" }, edit: { minHeight: 30, paddingHorizontal: 8, borderRadius: 8, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3, backgroundColor: "rgba(56,216,255,0.10)", borderWidth: 1, borderColor: "rgba(56,216,255,0.24)" }, editText: { color: colors.cyan, fontSize: 8, fontWeight: "900" }, editor: { gap: 7, padding: 10, borderRadius: 12, backgroundColor: "rgba(56,216,255,0.06)", borderWidth: 1, borderColor: "rgba(56,216,255,0.24)" }, editorTitle: { color: colors.cyan, fontSize: 10, fontWeight: "900", textAlign: "right" }, input: { minHeight: 38, paddingHorizontal: 9, color: colors.ink, fontSize: 10, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.canvas }, details: { minHeight: 62, paddingTop: 8 }, actions: { flexDirection: "row", justifyContent: "flex-end", gap: 7 }, cancel: { minHeight: 32, paddingHorizontal: 11, borderRadius: 8, justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)" }, cancelText: { color: colors.muted, fontSize: 9, fontWeight: "900" }, save: { minHeight: 32, paddingHorizontal: 14, borderRadius: 8, justifyContent: "center", backgroundColor: colors.emerald }, saveText: { color: colors.canvas, fontSize: 9, fontWeight: "900" },
});

const cleanupStyles = StyleSheet.create({
  button: { minHeight: 40, borderRadius: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.coral },
  buttonText: { color: colors.canvas, fontSize: 10, fontWeight: "900" },
});

const contentCardStyles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 112, gap: 12 },
  hero: { flexDirection: "row", alignItems: "center", gap: 10, padding: 15, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(181,156,255,0.42)" },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.purple },
  title: { color: colors.ink, fontSize: 17, fontWeight: "900", textAlign: "right" },
  copy: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 3, textAlign: "right" },
  back: { alignSelf: "flex-start", minHeight: 36, paddingHorizontal: 10, borderRadius: 10, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.06)" },
  backText: { color: colors.ink, fontSize: 9, fontWeight: "900" },
  card: { gap: 9, padding: 13, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  label: { color: colors.ink, fontSize: 12, fontWeight: "900", textAlign: "right" },
  textarea: { minHeight: 132, padding: 10, color: colors.ink, fontSize: 10, lineHeight: 16, borderRadius: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.canvas },
  faqHead: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  addFaq: { minHeight: 32, paddingHorizontal: 9, borderRadius: 9, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3, backgroundColor: colors.purple },
  addFaqText: { color: colors.canvas, fontSize: 9, fontWeight: "900" },
  faqItem: { gap: 7, padding: 10, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.035)" },
  faqIndex: { color: colors.cyan, fontSize: 9, fontWeight: "900", textAlign: "right" },
  input: { minHeight: 38, paddingHorizontal: 9, color: colors.ink, fontSize: 10, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.canvas },
  answer: { minHeight: 72, paddingHorizontal: 9, paddingTop: 8, color: colors.ink, fontSize: 10, lineHeight: 15, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.canvas },
  deleteFaq: { alignSelf: "flex-start", minHeight: 30, paddingHorizontal: 8, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(255,122,118,0.10)" },
  deleteFaqText: { color: colors.coral, fontSize: 8, fontWeight: "900" },
  save: { minHeight: 46, borderRadius: 13, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, backgroundColor: colors.emerald },
  saveText: { color: colors.canvas, fontSize: 11, fontWeight: "900" },
});

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 110, gap: 12 }, hero: { flexDirection: "row", alignItems: "center", gap: 10, padding: 15, borderRadius: 18, borderWidth: 1, borderColor: "rgba(56,216,255,0.32)", backgroundColor: colors.card }, heroIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.cyan }, hubEyebrow: { color: colors.cyan, fontSize: 8, fontWeight: "900", letterSpacing: 1.2, textAlign: "right" }, title: { color: colors.ink, fontSize: 18, fontWeight: "900", textAlign: "right" }, subtitle: { color: colors.muted, fontSize: 10, marginTop: 3, textAlign: "right" }, refresh: { width: 36, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.10)", borderWidth: 1, borderColor: "rgba(56,216,255,0.30)" }, hubStatus: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 11, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.035)", borderWidth: 1, borderColor: "rgba(255,255,255,0.065)" }, hubStatusText: { color: colors.ink, fontSize: 10, fontWeight: "900" }, hubDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.emerald }, hubStatusHint: { color: colors.muted, fontSize: 9, marginLeft: "auto" }, hubGrid: { gap: 10 }, hubCard: { minHeight: 84, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1.2 }, hubCardPressed: { opacity: 0.82, transform: [{ scale: 0.985 }] }, hubCardIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" }, hubCardTitle: { color: colors.ink, fontSize: 13, fontWeight: "900", textAlign: "right" }, hubCardDetail: { color: colors.muted, fontSize: 9, marginTop: 3, textAlign: "right" }, hubCardValue: { minWidth: 34, minHeight: 30, paddingHorizontal: 7, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1, backgroundColor: "rgba(7,17,31,0.45)" }, hubCardValueText: { fontSize: 13, fontWeight: "900" }, backToHub: { alignSelf: "flex-start", minHeight: 37, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 11, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.09)" }, backToHubText: { color: colors.ink, fontSize: 10, fontWeight: "900" }, metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, metric: { width: "48.5%", minHeight: 76, padding: 10, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" }, metricValue: { fontSize: 18, fontWeight: "900", marginTop: 5 }, metricLabel: { color: colors.muted, fontSize: 9, marginTop: 3, textAlign: "right" }, panel: { gap: 9, padding: 13, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" }, panelTitle: { color: colors.ink, fontSize: 13, fontWeight: "900", textAlign: "right" }, operationGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, operation: { width: "48.5%", minHeight: 70, borderRadius: 12, padding: 9, backgroundColor: "rgba(255,255,255,0.035)", borderWidth: 1, borderColor: "rgba(255,255,255,0.055)" }, operationValue: { fontSize: 17, fontWeight: "900", marginTop: 4 }, operationLabel: { color: colors.muted, fontSize: 8, fontWeight: "800", marginTop: 2, textAlign: "right" }, refreshAll: { minHeight: 40, borderRadius: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.cyan }, refreshAllText: { color: colors.canvas, fontSize: 10, fontWeight: "900" }, engagementCard: { gap: 9, padding: 10, borderRadius: 12, backgroundColor: "rgba(56,216,255,0.055)", borderWidth: 1, borderColor: "rgba(56,216,255,0.19)" }, engagementHead: { flexDirection: "row", alignItems: "flex-start", gap: 8 }, engagementRate: { minWidth: 54, paddingVertical: 6, paddingHorizontal: 5, borderRadius: 9, alignItems: "center", backgroundColor: "rgba(79,225,168,0.12)" }, engagementRateText: { color: colors.emerald, fontSize: 14, fontWeight: "900" }, engagementRateLabel: { color: colors.muted, fontSize: 7, marginTop: 2 }, engagementGrid: { flexDirection: "row", gap: 7 }, engagementMetric: { flex: 1, minHeight: 52, padding: 8, borderRadius: 9, backgroundColor: "rgba(7,17,31,0.55)", alignItems: "center", justifyContent: "center" }, engagementValue: { fontSize: 14, fontWeight: "900", marginTop: 3 }, engagementLabel: { color: colors.muted, fontSize: 8, fontWeight: "800", marginTop: 2, textAlign: "center" }, listRow: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 34, paddingHorizontal: 8, borderRadius: 9, backgroundColor: "rgba(255,255,255,0.035)" }, listText: { flex: 1, color: colors.ink, fontSize: 10, fontWeight: "800", textAlign: "right" }, count: { color: colors.cyan, fontSize: 11, fontWeight: "900" }, empty: { color: colors.muted, fontSize: 10, textAlign: "right" }, request: { gap: 8, padding: 10, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.035)" }, requestHead: { flexDirection: "row", gap: 8 }, requestTitle: { color: colors.ink, fontSize: 11, fontWeight: "900", textAlign: "right" }, meta: { color: colors.muted, fontSize: 9, marginTop: 2, textAlign: "right" }, status: { fontSize: 9, fontWeight: "900" }, receipt: { height: 170, width: "100%", borderRadius: 9, backgroundColor: "#0A1727" }, actions: { flexDirection: "row", justifyContent: "flex-end", gap: 7 }, approve: { minHeight: 32, paddingHorizontal: 12, borderRadius: 9, justifyContent: "center", backgroundColor: colors.emerald }, approveText: { color: "#062C3A", fontSize: 10, fontWeight: "900" }, reject: { minHeight: 32, paddingHorizontal: 12, borderRadius: 9, justifyContent: "center", backgroundColor: "rgba(255,122,118,0.14)", borderWidth: 1, borderColor: "rgba(255,122,118,0.35)" }, rejectText: { color: colors.coral, fontSize: 10, fontWeight: "900" }, feedback: { gap: 6, padding: 10, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.035)" }, message: { color: colors.muted, fontSize: 10, lineHeight: 15, textAlign: "right" }, resolve: { minHeight: 30, paddingHorizontal: 10, borderRadius: 8, justifyContent: "center", backgroundColor: "rgba(79,225,168,0.13)" }, resolveText: { color: colors.emerald, fontSize: 9, fontWeight: "900" }, mark: { minHeight: 30, paddingHorizontal: 10, borderRadius: 8, justifyContent: "center", backgroundColor: "rgba(56,216,255,0.13)" }, markText: { color: colors.cyan, fontSize: 9, fontWeight: "900" }, typeRow: { flexDirection: "row", gap: 7 }, type: { minHeight: 32, paddingHorizontal: 10, borderRadius: 9, borderWidth: 1, borderColor: colors.border, justifyContent: "center" }, typeActive: { backgroundColor: "rgba(56,216,255,0.14)", borderColor: "rgba(56,216,255,0.65)" }, typeText: { color: colors.ink, fontSize: 10, fontWeight: "800" }, input: { minHeight: 42, paddingHorizontal: 10, color: colors.ink, fontSize: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: "#0A1727" }, add: { minHeight: 40, borderRadius: 10, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6, backgroundColor: colors.cyan }, addText: { color: colors.canvas, fontSize: 10, fontWeight: "900" }, pressed: { opacity: 0.7 },
});
