import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { HomeHabitsWidget } from "@/components/home/home-habits-widget";
import { HomeTasksWidget } from "@/components/home/home-tasks-widget";

type Task = {
  id: string;
  title: string;
  detail: string;
  energy: "high" | "medium" | "low";
  priority: "high" | "medium";
  done: boolean;
  reschedules: number;
  steps?: { id: string; title: string; done: boolean }[];
};

type Habit = { id: string; title: string; category: string; streak: number; emergency: boolean };

type Props = {
  isArabic: boolean;
  isSyncing: boolean;
  tasks: Task[];
  habits: Habit[];
  completedHabitIds: string[];
  onSync: () => void;
  onQuickAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onBreakFriction: (id: string) => void;
  onCompleteHabit: (id: string) => void;
  onOpenTasks: () => void;
  onOpenHabits: () => void;
  onOpenFinance: () => void;
  onOpenAdvisor: () => void;
};

const colors = { obsidian: "#070C1B", glass: "#0F172A", cyan: "#38D8FF", emerald: "#4FE1A8", amber: "#FFC36B", ink: "#F2F7FC", muted: "#91A4B9" };

export function FocusedDashboard({ isArabic, isSyncing, tasks, habits, completedHabitIds, onSync, onQuickAddTask, onToggleTask, onBreakFriction, onCompleteHabit, onOpenTasks, onOpenHabits, onOpenFinance, onOpenAdvisor }: Props) {
  const t = (ar: string, en: string) => (isArabic ? ar : en);
  const pending = tasks.filter((task) => !task.done).length;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.date}>{t("الثلاثاء، 18 أغسطس", "Tuesday, August 18")}</Text>
          <Text style={styles.greeting}>{t("صباح إنتاجي وهادئ", "A focused, calm morning")}</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>م</Text></View>
      </View>

      <View style={styles.energyCard}>
        <View style={styles.energyTop}>
          <View style={styles.energyIcon}><MaterialIcons name="bolt" size={20} color={colors.emerald} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.energyTitle}>{t("مؤشر طاقة اليوم", "Today’s energy")}</Text>
            <Text style={styles.energyHint}>{t("ذروة تركيز: ابدأ بالمهمة الأصعب", "Peak focus: start with the hardest task")}</Text>
          </View>
          <Pressable onPress={onSync} style={({ pressed }) => [styles.syncButton, pressed && styles.pressed]}>
            <MaterialIcons name={isSyncing ? "sync" : "refresh"} size={16} color={colors.emerald} />
            <Text style={styles.syncText}>{isSyncing ? t("مزامنة", "Syncing") : t("تحديث", "Refresh")}</Text>
          </Pressable>
        </View>
        <View style={styles.energyBottom}>
          <Metric label={t("الطاقة", "Energy")} value="88%" color={colors.cyan} />
          <Metric label={t("التركيز", "Focus")} value={t("عالٍ", "High")} color={colors.emerald} />
          <Metric label={t("المهام", "Tasks")} value={`${pending}`} color={colors.amber} />
        </View>
        <Text style={styles.wisdom}>{t("حكمة اليوم: البداية الصغيرة أهم من الخطة المثالية.", "Daily thought: a small start beats a perfect plan.")}</Text>
      </View>

      <HomeTasksWidget tasks={tasks} isArabic={isArabic} onAddTask={onQuickAddTask} onToggleTask={onToggleTask} onBreakFriction={onBreakFriction} onOpenTasks={onOpenTasks} />
      <HomeHabitsWidget habits={habits} completedIds={completedHabitIds} isArabic={isArabic} onCompleteHabit={onCompleteHabit} onOpenHabits={onOpenHabits} />

      <View style={styles.quickCard}>
        <Text style={styles.quickTitle}>{t("الوصول السريع", "Quick navigation")}</Text>
        <Text style={styles.quickText}>{t("المال والأفكار والعلاقات متاحة عند الحاجة، بعيدًا عن مساحة تركيزك الأساسية.", "Money, ideas, and relationships remain close without interrupting your focus.")}</Text>
        <View style={styles.quickActions}>
          <NavAction label={t("المال", "Money")} icon="account-balance-wallet" onPress={onOpenFinance} />
          <NavAction label={t("العادات", "Habits")} icon="local-fire-department" onPress={onOpenHabits} />
          <NavAction label={t("المستشار", "Advisor")} icon="psychology" onPress={onOpenAdvisor} />
        </View>
      </View>
    </ScrollView>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return <View style={styles.metric}><Text style={styles.metricLabel}>{label}</Text><Text style={[styles.metricValue, { color }]}>{value}</Text></View>;
}

function NavAction({ label, icon, onPress }: { label: string; icon: keyof typeof MaterialIcons.glyphMap; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.navAction, pressed && styles.pressed]}><MaterialIcons name={icon} size={17} color={colors.cyan} /><Text style={styles.navActionText}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 24, gap: 14 },
  greetingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  date: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  greeting: { color: colors.ink, fontSize: 23, lineHeight: 29, fontWeight: "900", marginTop: 4 },
  avatar: { width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: "#172A42", borderWidth: 1, borderColor: "rgba(56,216,255,0.28)" },
  avatarText: { color: colors.cyan, fontSize: 17, fontWeight: "900" },
  energyCard: { borderRadius: 20, padding: 14, gap: 11, backgroundColor: colors.glass, borderWidth: 1, borderColor: "rgba(79,225,168,0.38)" },
  energyTop: { flexDirection: "row", alignItems: "center", gap: 9 },
  energyIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(79,225,168,0.13)" },
  energyTitle: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  energyHint: { color: colors.emerald, fontSize: 10, marginTop: 2, fontWeight: "700" },
  syncButton: { minHeight: 31, paddingHorizontal: 8, borderRadius: 9, borderWidth: 1, borderColor: "rgba(79,225,168,0.45)", flexDirection: "row", alignItems: "center", gap: 4 },
  syncText: { color: colors.emerald, fontSize: 9, fontWeight: "900" },
  energyBottom: { flexDirection: "row", gap: 7 },
  metric: { flex: 1, backgroundColor: "rgba(255,255,255,0.035)", paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  metricLabel: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  metricValue: { fontSize: 13, fontWeight: "900", marginTop: 3 },
  wisdom: { color: "#D8E6F2", fontSize: 10, lineHeight: 15 },
  quickCard: { borderRadius: 20, padding: 14, gap: 7, backgroundColor: colors.glass, borderWidth: 1, borderColor: "rgba(56,216,255,0.20)" },
  quickTitle: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  quickText: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  quickActions: { flexDirection: "row", gap: 7, marginTop: 4 },
  navAction: { flex: 1, minHeight: 35, borderRadius: 10, backgroundColor: "rgba(56,216,255,0.09)", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 4 },
  navActionText: { color: colors.cyan, fontSize: 9, fontWeight: "900" },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
