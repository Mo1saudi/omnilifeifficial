import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

export type AdminTaskAction = "toggle" | "delete";
export type AdminHabitAction = "toggle" | "delete";
export type AdminBulkAction = "complete_all_tasks" | "reopen_all_tasks" | "complete_all_habits" | "reset_all_habits";

type AdminTask = { id: string; title: string; done: boolean };
type AdminHabit = { id: string; title: string; complete: boolean };
type AuditEntry = { id: number; action: string; targetType: string; targetId: string | null; details: string | null; createdAt: Date | string };

type SettingsViewProps = {
  isArabic: boolean;
  hapticsEnabled: boolean;
  dailyBriefingEnabled: boolean;
  t: (ar: string, en: string) => string;
  onToggleLanguage: () => void;
  onToggleHaptics: (value: boolean) => void;
  onToggleDailyBriefing: (value: boolean) => void;
  onOpenNotifications: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  adminEmail: string | null;
  onSignIn: () => void;
  adminSummary: { activeTasks: number; habits: number; unreadAlerts: number };
  onLogout: () => void;
  adminBusy: boolean;
  adminTasks: AdminTask[];
  adminHabits: AdminHabit[];
  auditEntries: AuditEntry[];
  onAdminTaskAction: (id: string, action: AdminTaskAction) => void;
  onAdminHabitAction: (id: string, action: AdminHabitAction) => void;
  onAdminBulkAction: (action: AdminBulkAction) => void;
};

const colors = { canvas: "#07111F", card: "#101F33", cyan: "#38D8FF", emerald: "#4FE1A8", warning: "#FFC36B", ink: "#F2F7FC", muted: "#91A4B9", border: "#1C3B56" };

export function SettingsView({ isArabic, hapticsEnabled, dailyBriefingEnabled, t, onToggleLanguage, onToggleHaptics, onToggleDailyBriefing, onOpenNotifications, isAuthenticated, isAdmin, adminEmail, onSignIn, adminSummary, onLogout, adminBusy, adminTasks, adminHabits, auditEntries, onAdminTaskAction, onAdminHabitAction, onAdminBulkAction }: SettingsViewProps) {
  return <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}><View style={styles.heroIcon}><MaterialIcons name="settings" size={23} color={colors.cyan} /></View><View style={{ flex: 1 }}><Text style={styles.title}>{t("الإعدادات والإدارة", "Settings & administration")}</Text><Text style={styles.subtitle}>{t("خصص الإيقاع والتنبيهات وتجربة OMNI LIFE.", "Personalize your rhythm, alerts, and OMNI LIFE experience.")}</Text></View></View>

    <SectionTitle label={t("التجربة", "Experience")} />
    <SettingsRow icon="language" title={t("لغة التطبيق", "App language")} description={isArabic ? "العربية" : "English"} action={<Pressable onPress={onToggleLanguage} style={({ pressed }) => [styles.languageButton, pressed && styles.pressed]}><Text style={styles.languageText}>{isArabic ? "EN" : "ع"}</Text></Pressable>} />
    <SettingsRow icon="vibration" title={t("الاستجابة اللمسية", "Haptic feedback")} description={t("تأكيد خفيف عند إنجاز المهام والعادات.", "Light confirmation for task and habit completion.")} action={<Switch value={hapticsEnabled} onValueChange={onToggleHaptics} trackColor={{ false: colors.border, true: "#1F6B80" }} thumbColor={hapticsEnabled ? colors.cyan : colors.muted} />} />

    <SectionTitle label={t("التنبيهات", "Notifications")} />
    <SettingsRow icon="notifications-active" title={t("ملخص اليوم", "Daily briefing")} description={t("ملخص أولوياتك في بداية اليوم.", "A summary of your priorities at the start of the day.")} action={<Switch value={dailyBriefingEnabled} onValueChange={onToggleDailyBriefing} trackColor={{ false: colors.border, true: "#1F6B80" }} thumbColor={dailyBriefingEnabled ? colors.cyan : colors.muted} />} />
    <SettingsRow icon="tune" title={t("إدارة التنبيهات", "Manage alerts")} description={t("إذن الإشعارات والتجارب الفورية والمجدولة.", "Permissions plus instant and scheduled notification tests.")} action={<Pressable onPress={onOpenNotifications} style={({ pressed }) => [styles.openButton, pressed && styles.pressed]}><MaterialIcons name="arrow-back" size={17} color={colors.cyan} /></Pressable>} />

    <SectionTitle label={t("لوحة الإدارة", "Administration")} />
    {isAdmin ? <View style={styles.adminCard}>
      <View style={styles.adminHead}><View style={styles.adminIcon}><MaterialIcons name="admin-panel-settings" size={20} color={colors.emerald} /></View><View style={{ flex: 1 }}><Text style={styles.adminTitle}>{t("لوحة إدارة OMNI LIFE", "OMNI LIFE admin panel")}</Text><Text style={styles.adminEmail}>{adminEmail}</Text></View><View style={styles.grantedBadge}><Text style={styles.grantedText}>{t("مسموح", "Granted")}</Text></View></View>
      <View style={styles.adminGrid}><AdminMetric label={t("مهام نشطة", "Active tasks")} value={adminSummary.activeTasks} /><AdminMetric label={t("عادات", "Habits")} value={adminSummary.habits} /><AdminMetric label={t("تنبيهات", "Alerts")} value={adminSummary.unreadAlerts} /></View>
      <Text style={styles.adminNote}>{t("تحكم فعلي في محتوى اليوم، مع حفظ كل إجراء في سجل التدقيق.", "Live control over today's content, with every action saved to the audit trail.")}</Text>
      <Text style={styles.managerTitle}>{t("إجراءات سريعة", "Bulk actions")}</Text>
      <View style={styles.controlGrid}><AdminAction label={t("إنهاء المهام", "Complete tasks")} icon="done-all" disabled={adminBusy} onPress={() => onAdminBulkAction("complete_all_tasks")} /><AdminAction label={t("إعادة فتحها", "Reopen tasks")} icon="restart-alt" disabled={adminBusy} onPress={() => onAdminBulkAction("reopen_all_tasks")} /><AdminAction label={t("إنجاز العادات", "Complete habits")} icon="local-fire-department" disabled={adminBusy} onPress={() => onAdminBulkAction("complete_all_habits")} /><AdminAction label={t("إعادة ضبط", "Reset habits")} icon="refresh" disabled={adminBusy} onPress={() => onAdminBulkAction("reset_all_habits")} /></View>
      <Text style={styles.managerTitle}>{t("إدارة المهام", "Manage tasks")}</Text>
      {adminTasks.map((task) => <AdminItem key={task.id} title={task.title} status={task.done ? t("مكتملة", "Done") : t("قيد التنفيذ", "Active")} primaryLabel={task.done ? t("إعادة فتح", "Reopen") : t("إكمال", "Complete")} primaryIcon={task.done ? "restart-alt" : "check"} onPrimary={() => onAdminTaskAction(task.id, "toggle")} onDelete={() => onAdminTaskAction(task.id, "delete")} disabled={adminBusy} />)}
      <Text style={styles.managerTitle}>{t("إدارة العادات", "Manage habits")}</Text>
      {adminHabits.map((habit) => <AdminItem key={habit.id} title={habit.title} status={habit.complete ? t("منجزة اليوم", "Done today") : t("بانتظار الإنجاز", "Pending")} primaryLabel={habit.complete ? t("إلغاء الإنجاز", "Undo") : t("إنجاز", "Complete")} primaryIcon={habit.complete ? "restart-alt" : "check"} onPrimary={() => onAdminHabitAction(habit.id, "toggle")} onDelete={() => onAdminHabitAction(habit.id, "delete")} disabled={adminBusy} />)}
      <Text style={styles.managerTitle}>{t("سجل التدقيق", "Audit trail")}</Text>
      {auditEntries.length === 0 ? <Text style={styles.auditEmpty}>{t("لا توجد عمليات إدارية مسجلة بعد.", "No administrative actions have been recorded yet.")}</Text> : auditEntries.slice(0, 8).map((entry) => <View key={entry.id} style={styles.auditRow}><MaterialIcons name="history" size={16} color={colors.emerald} /><View style={{ flex: 1 }}><Text style={styles.auditAction}>{entry.action.replaceAll("_", " ")}</Text><Text style={styles.auditMeta}>{entry.details ?? entry.targetType} · {new Date(entry.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US")}</Text></View></View>)}
    </View> : <View style={styles.lockedCard}><View style={styles.lockedIcon}><MaterialIcons name="lock-outline" size={20} color={colors.warning} /></View><View style={{ flex: 1 }}><Text style={styles.lockedTitle}>{t("لوحة الإدارة مقيدة", "Administration is restricted")}</Text><Text style={styles.lockedText}>{isAuthenticated ? t("الحساب الحالي غير مخول لعرض لوحة الإدارة.", "The signed-in account is not authorized to view the admin panel.") : t("سجّل الدخول بالحساب المخول للوصول إلى لوحة الإدارة.", "Sign in with the authorized account to access administration.")}</Text></View>{!isAuthenticated ? <Pressable onPress={onSignIn} style={({ pressed }) => [styles.signInButton, pressed && styles.pressed]}><Text style={styles.signInText}>{t("دخول", "Sign in")}</Text></Pressable> : null}</View>}

    <SectionTitle label={t("حول التطبيق", "About")} />
    <View style={styles.aboutCard}><Text style={styles.aboutBrand}>OMNI LIFE</Text><Text style={styles.aboutText}>{t("منصة يومية هادئة للمهام والعادات والطاقة.", "A calm daily operating system for tasks, habits, and energy.")}</Text><Text style={styles.version}>v1.0.0</Text></View>
    {isAuthenticated ? <Pressable onPress={onLogout} style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}><MaterialIcons name="logout" size={19} color="#FFF4F4" /><Text style={styles.logoutText}>{t("تسجيل الخروج", "Sign out")}</Text></Pressable> : null}
  </ScrollView>;
}

function SectionTitle({ label }: { label: string }) { return <Text style={styles.sectionTitle}>{label}</Text>; }

function SettingsRow({ icon, title, description, action }: { icon: keyof typeof MaterialIcons.glyphMap; title: string; description: string; action: React.ReactNode }) {
  return <View style={styles.row}><View style={styles.rowIcon}><MaterialIcons name={icon} size={19} color={colors.cyan} /></View><View style={styles.rowCopy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowDescription}>{description}</Text></View>{action}</View>;
}

function AdminMetric({ label, value }: { label: string; value: number }) { return <View style={styles.adminMetric}><Text style={styles.adminValue}>{value}</Text><Text style={styles.adminLabel}>{label}</Text></View>; }

function AdminAction({ label, icon, disabled, onPress }: { label: string; icon: keyof typeof MaterialIcons.glyphMap; disabled: boolean; onPress: () => void }) { return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.adminAction, (pressed || disabled) && styles.pressed]}><MaterialIcons name={icon} size={17} color={colors.cyan} /><Text style={styles.adminActionText}>{label}</Text></Pressable>; }

function AdminItem({ title, status, primaryLabel, primaryIcon, onPrimary, onDelete, disabled }: { title: string; status: string; primaryLabel: string; primaryIcon: keyof typeof MaterialIcons.glyphMap; onPrimary: () => void; onDelete: () => void; disabled: boolean }) { return <View style={styles.itemRow}><View style={{ flex: 1 }}><Text style={styles.itemTitle}>{title}</Text><Text style={styles.itemStatus}>{status}</Text></View><Pressable disabled={disabled} onPress={onPrimary} style={({ pressed }) => [styles.itemAction, pressed && styles.pressed]}><MaterialIcons name={primaryIcon} size={16} color={colors.emerald} /><Text style={styles.itemActionText}>{primaryLabel}</Text></Pressable><Pressable disabled={disabled} onPress={onDelete} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}><MaterialIcons name="delete-outline" size={17} color="#FF9D9A" /></Pressable></View>; }

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 108, gap: 10 },
  hero: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(56,216,255,0.30)" },
  heroIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "rgba(56,216,255,0.14)", alignItems: "center", justifyContent: "center" },
  title: { color: colors.ink, fontSize: 18, fontWeight: "900" },
  subtitle: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 3 },
  sectionTitle: { color: colors.muted, fontSize: 11, fontWeight: "900", letterSpacing: 0.4, marginTop: 8 },
  row: { minHeight: 70, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  rowIcon: { width: 37, height: 37, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.11)" },
  rowCopy: { flex: 1 },
  rowTitle: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  rowDescription: { color: colors.muted, fontSize: 9, lineHeight: 14, marginTop: 2 },
  languageButton: { width: 38, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.12)", borderWidth: 1, borderColor: "rgba(56,216,255,0.42)" },
  languageText: { color: colors.cyan, fontSize: 11, fontWeight: "900" },
  openButton: { width: 38, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.12)", borderWidth: 1, borderColor: "rgba(56,216,255,0.42)" },
  adminCard: { padding: 13, borderRadius: 17, backgroundColor: "#102A31", borderWidth: 1, borderColor: "rgba(79,225,168,0.38)", gap: 11 },
  adminHead: { flexDirection: "row", alignItems: "center", gap: 9 },
  adminIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: "rgba(79,225,168,0.13)", alignItems: "center", justifyContent: "center" },
  adminTitle: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  adminEmail: { color: colors.muted, fontSize: 9, marginTop: 2 },
  grantedBadge: { paddingHorizontal: 7, paddingVertical: 4, borderRadius: 7, backgroundColor: "rgba(79,225,168,0.14)" },
  grantedText: { color: colors.emerald, fontSize: 9, fontWeight: "900" },
  adminGrid: { flexDirection: "row", gap: 7 },
  adminMetric: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.045)" },
  adminValue: { color: colors.emerald, fontSize: 16, fontWeight: "900" },
  adminLabel: { color: colors.muted, fontSize: 8, marginTop: 2, fontWeight: "700" },
  adminNote: { color: "#B7CBD5", fontSize: 9, lineHeight: 14 },
  lockedCard: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,195,107,0.24)" },
  lockedIcon: { width: 37, height: 37, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,195,107,0.11)" },
  lockedTitle: { color: colors.ink, fontSize: 12, fontWeight: "900" },
  lockedText: { color: colors.muted, fontSize: 9, marginTop: 2, lineHeight: 14 },
  signInButton: { minHeight: 33, paddingHorizontal: 10, borderRadius: 9, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.14)", borderWidth: 1, borderColor: "rgba(56,216,255,0.40)" },
  signInText: { color: colors.cyan, fontSize: 10, fontWeight: "900" },
  managerTitle: { color: colors.ink, fontSize: 11, fontWeight: "900", marginTop: 2 },
  controlGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  adminAction: { width: "48.5%", minHeight: 38, paddingHorizontal: 9, borderRadius: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "rgba(56,216,255,0.09)", borderWidth: 1, borderColor: "rgba(56,216,255,0.20)" },
  adminActionText: { color: colors.cyan, fontSize: 9, fontWeight: "900" },
  itemRow: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 6, padding: 9, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.04)" },
  itemTitle: { color: colors.ink, fontSize: 10, fontWeight: "800" },
  itemStatus: { color: colors.muted, fontSize: 8, marginTop: 2 },
  itemAction: { minHeight: 29, paddingHorizontal: 7, flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 8, backgroundColor: "rgba(79,225,168,0.10)" },
  itemActionText: { color: colors.emerald, fontSize: 8, fontWeight: "900" },
  deleteButton: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 8, backgroundColor: "rgba(255,122,118,0.10)" },
  auditRow: { flexDirection: "row", alignItems: "flex-start", gap: 7, padding: 9, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.035)" },
  auditAction: { color: colors.ink, fontSize: 9, fontWeight: "900" },
  auditMeta: { color: colors.muted, fontSize: 8, lineHeight: 13, marginTop: 2 },
  auditEmpty: { color: colors.muted, fontSize: 9, lineHeight: 14, paddingVertical: 5 },
  logoutButton: { minHeight: 48, marginTop: 4, borderRadius: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, backgroundColor: "#A84646", borderWidth: 1, borderColor: "rgba(255,190,190,0.45)" },
  logoutText: { color: "#FFF4F4", fontSize: 12, fontWeight: "900" },
  aboutCard: { padding: 14, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  aboutBrand: { color: colors.cyan, fontSize: 13, letterSpacing: 1.1, fontWeight: "900" },
  aboutText: { color: colors.muted, fontSize: 10, marginTop: 5, lineHeight: 15 },
  version: { color: colors.muted, fontSize: 9, marginTop: 10 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
