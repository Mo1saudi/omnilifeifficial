import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { IfThenPlan } from "@/lib/behavioral-recovery";

type TunnelTask = { id: string; title: string; detail: string; isMicroGoal?: boolean; ifThenPlan?: IfThenPlan };

type Props = {
  isArabic: boolean;
  task: TunnelTask | null;
  remaining: number;
  onComplete: (id: string) => void;
  onDefer: (id: string) => void;
  onExit: () => void;
};

const colors = { canvas: "#07111F", cyan: "#38D8FF", emerald: "#4FE1A8", amber: "#FFC36B", ink: "#F2F7FC", muted: "#91A4B9", coral: "#FF7A76" };

export function TunnelVisionScreen({ isArabic, task, remaining, onComplete, onDefer, onExit }: Props) {
  const t = (ar: string, en: string) => isArabic ? ar : en;
  const [seconds, setSeconds] = useState(25 * 60);

  useEffect(() => { setSeconds(25 * 60); }, [task?.id]);
  useEffect(() => {
    if (!task || seconds <= 0) return;
    const timer = setInterval(() => setSeconds((current) => current - 1), 1000);
    return () => clearInterval(timer);
  }, [seconds, task]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  if (!task) return <View style={styles.empty}><View style={styles.emptyIcon}><MaterialIcons name="task-alt" size={30} color={colors.emerald} /></View><Text style={styles.emptyTitle}>{t("لا توجد مهام معلّقة الآن", "No pending tasks right now")}</Text><Text style={styles.emptyCopy}>{t("أنجزت ما يحتاج انتباهك. خذ لحظة هادئة أو أضف مهمة عند الحاجة.", "You cleared what needs your attention. Take a calm moment or add a task when needed.")}</Text><Pressable onPress={onExit} style={styles.exitButton}><Text style={styles.exitText}>{t("العودة للمهام", "Back to tasks")}</Text></Pressable></View>;

  return <View style={styles.screen}>
    <View style={styles.top}><Pressable onPress={onExit} style={styles.back}><MaterialIcons name="close" size={21} color={colors.muted} /></Pressable><View style={styles.modePill}><MaterialIcons name="center-focus-strong" size={15} color={colors.cyan} /><Text style={styles.modeText}>{t("وضع الرؤية النفقية", "Tunnel Vision")}</Text></View><Text style={styles.remaining}>{remaining} {t("متبقية", "left")}</Text></View>
    <View style={styles.center}>
      <View style={styles.timerOuter}><View style={styles.timerInner}><Text style={styles.timer}>{time}</Text><Text style={styles.timerCaption}>{t("جلسة واحدة. خطوة واحدة.", "One session. One step.")}</Text></View></View>
      {task.isMicroGoal ? <View style={styles.microBadge}><MaterialIcons name="spa" size={14} color={colors.emerald} /><Text style={styles.microText}>{t("هدف مرن 50%", "Flexible 50% goal")}</Text></View> : null}
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.detail}>{task.detail}</Text>
      {task.ifThenPlan ? <View style={styles.planCard}><MaterialIcons name="shield" size={18} color={colors.amber} /><View style={{ flex: 1 }}><Text style={styles.planEyebrow}>{t("خطة طوارئك", "Your fallback plan")}</Text><Text style={styles.planText}>{t(`إذا ${task.ifThenPlan.ifCondition}، ${task.ifThenPlan.thenAction}`, `If ${task.ifThenPlan.ifCondition}, ${task.ifThenPlan.thenAction}`)}</Text></View></View> : null}
    </View>
    <View style={styles.actions}><Pressable onPress={() => onComplete(task.id)} style={({ pressed }) => [styles.complete, pressed && styles.pressed]}><MaterialIcons name="check" size={21} color={colors.canvas} /><Text style={styles.completeText}>{t("تم الإنجاز", "Done")}</Text></Pressable><Pressable onPress={() => onDefer(task.id)} style={({ pressed }) => [styles.defer, pressed && styles.pressed]}><MaterialIcons name="schedule" size={18} color={colors.amber} /><Text style={styles.deferText}>{t("تأجيل للغد", "Defer to tomorrow")}</Text></Pressable></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, padding: 20, justifyContent: "space-between" },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, back: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.05)" }, modePill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 11, borderWidth: 1, borderColor: "rgba(56,216,255,0.35)", backgroundColor: "rgba(56,216,255,0.08)" }, modeText: { color: colors.cyan, fontSize: 10, fontWeight: "900" }, remaining: { color: colors.muted, fontSize: 10, fontWeight: "800" },
  center: { alignItems: "center", gap: 13 }, timerOuter: { width: 212, height: 212, borderRadius: 106, padding: 7, borderWidth: 3, borderColor: colors.cyan, backgroundColor: "rgba(56,216,255,0.08)", shadowColor: colors.cyan, shadowOpacity: 0.22, shadowRadius: 20, elevation: 6 }, timerInner: { flex: 1, borderRadius: 96, alignItems: "center", justifyContent: "center", backgroundColor: "#0A192B" }, timer: { color: colors.ink, fontSize: 42, lineHeight: 50, fontWeight: "900" }, timerCaption: { color: colors.muted, fontSize: 10, marginTop: 3 },
  microBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9, backgroundColor: "rgba(79,225,168,0.10)" }, microText: { color: colors.emerald, fontSize: 10, fontWeight: "900" }, title: { color: colors.ink, fontSize: 23, lineHeight: 31, fontWeight: "900", textAlign: "center" }, detail: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: "center", paddingHorizontal: 10 },
  planCard: { width: "100%", flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 14, backgroundColor: "rgba(255,195,107,0.08)", borderWidth: 1, borderColor: "rgba(255,195,107,0.28)" }, planEyebrow: { color: colors.amber, fontSize: 10, fontWeight: "900" }, planText: { color: colors.ink, fontSize: 11, lineHeight: 17, marginTop: 3, textAlign: "right" },
  actions: { gap: 9 }, complete: { minHeight: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 7, backgroundColor: colors.emerald }, completeText: { color: colors.canvas, fontSize: 14, fontWeight: "900" }, defer: { minHeight: 47, borderRadius: 15, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6, borderWidth: 1, borderColor: "rgba(255,195,107,0.42)", backgroundColor: "rgba(255,195,107,0.07)" }, deferText: { color: colors.amber, fontSize: 12, fontWeight: "900" }, pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
  empty: { flex: 1, backgroundColor: colors.canvas, padding: 26, alignItems: "center", justifyContent: "center", gap: 10 }, emptyIcon: { width: 70, height: 70, borderRadius: 25, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(79,225,168,0.12)" }, emptyTitle: { color: colors.ink, fontSize: 19, fontWeight: "900", textAlign: "center" }, emptyCopy: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: "center" }, exitButton: { marginTop: 8, paddingHorizontal: 16, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 13, borderWidth: 1, borderColor: "rgba(56,216,255,0.38)" }, exitText: { color: colors.cyan, fontSize: 11, fontWeight: "900" },
});
