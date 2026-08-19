import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { NativeDateTimePicker } from "@/components/native-date-time-picker";
import { TASK_REMINDER_OPTIONS, habitDailyTarget, normalizeTaskReminderOffsets, taskReminderLimit, type HabitFrequency, type TaskReminderOffset } from "@/lib/task-habit-planning";
import type { TaskLocation } from "@/lib/task-geofencing";
import type { IfThenPlan } from "@/lib/behavioral-recovery";

export type PlannerMode = "task" | "habit" | null;

export type TaskDraftInput = {
  title: string;
  detail: string;
  dueAt: string;
  reminderOffsets: TaskReminderOffset[];
  location?: TaskLocation;
  ifThenPlan?: IfThenPlan;
  estimatedPomodoros: number;
  project?: string;
  tags: string[];
};

export type HabitDraftInput = {
  title: string;
  detail: string;
  frequency: HabitFrequency;
  reminderTimes: string[];
  ifThenPlan?: IfThenPlan;
};

type Props = {
  mode: PlannerMode;
  isArabic: boolean;
  isPremium: boolean;
  onClose: () => void;
  onCreateTask: (input: TaskDraftInput) => void;
  onCreateHabit: (input: HabitDraftInput) => void;
  onCaptureTaskLocation: () => Promise<TaskLocation | null>;
};

const colors = { canvas: "#07111F", card: "#10233A", cyan: "#38D8FF", emerald: "#4FE1A8", warning: "#FFC36B", ink: "#F2F7FC", muted: "#91A4B9", border: "#1C3B56", coral: "#FF7A76" };

export function TaskHabitEditor({ mode, isArabic, isPremium, onClose, onCreateTask, onCreateHabit, onCaptureTaskLocation }: Props) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [dueAt, setDueAt] = useState(() => new Date(Date.now() + 60 * 60 * 1000));
  const [offsets, setOffsets] = useState<TaskReminderOffset[]>(["at_time"]);
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [reminderTimes, setReminderTimes] = useState<Date[]>([new Date(Date.now() + 60 * 60 * 1000)]);
  const [message, setMessage] = useState("");
  const [taskLocation, setTaskLocation] = useState<TaskLocation | undefined>();
  const [ifThenCondition, setIfThenCondition] = useState("");
  const [ifThenAction, setIfThenAction] = useState("");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [project, setProject] = useState("");
  const [tagsText, setTagsText] = useState("");
  const t = (ar: string, en: string) => isArabic ? ar : en;

  useEffect(() => {
    if (!mode) return;
    setTitle("");
    setDetail("");
    setDueAt(new Date(Date.now() + 60 * 60 * 1000));
    setOffsets(["at_time"]);
    setFrequency("daily");
    setReminderTimes([new Date(Date.now() + 60 * 60 * 1000)]);
    setMessage("");
    setTaskLocation(undefined);
    setIfThenCondition("");
    setIfThenAction("");
    setEstimatedPomodoros(1);
    setProject("");
    setTagsText("");
  }, [mode]);

  const toggleOffset = (offset: TaskReminderOffset) => {
    const alreadySelected = offsets.includes(offset);
    if (alreadySelected) {
      setOffsets((current) => current.filter((item) => item !== offset));
      return;
    }
    if (offsets.length >= taskReminderLimit(isPremium)) {
      setMessage(isArabic ? "الخطة المجانية تسمح بتذكيرين فقط. اشترك لفتح كل التذكيرات." : "Free includes two reminders per task. Upgrade to unlock all reminders.");
      return;
    }
    setOffsets((current) => [...current, offset]);
  };

  const addHabitTime = () => {
    if (!isPremium) {
      setMessage(isArabic ? "تكرار العادة أكثر من مرة يوميًا متاح في Pro وLifetime." : "Multiple daily habit reminders are available in Pro and Lifetime.");
      return;
    }
    setReminderTimes((current) => [...current, new Date(current[current.length - 1].getTime() + 60 * 60 * 1000)]);
  };

  const submit = () => {
    if (title.trim().length < 2) {
      setMessage(t("اكتب عنوانًا واضحًا من حرفين على الأقل.", "Enter a title of at least two characters."));
      return;
    }
    if ((ifThenCondition.trim() || ifThenAction.trim()) && (!ifThenCondition.trim() || !ifThenAction.trim())) {
      setMessage(t("أكمل العائق والإجراء البديل، أو اترك الحقلين فارغين.", "Complete both the obstacle and alternative action, or leave both blank."));
      return;
    }
    const ifThenPlan = ifThenCondition.trim() && ifThenAction.trim() ? { ifCondition: ifThenCondition.trim(), thenAction: ifThenAction.trim() } : undefined;
    if (mode === "task") {
      if (dueAt.getTime() <= Date.now()) {
        setMessage(t("اختر موعدًا مستقبليًا للمهمة.", "Choose a future due time."));
        return;
      }
      const tags = [...new Set(tagsText.split(/[,،]/).map((tag) => tag.trim()).filter(Boolean))].slice(0, 10);
      if (tags.some((tag) => tag.length > 40)) { setMessage(t("اجعل كل وسم 40 حرفًا أو أقل.", "Keep every tag to 40 characters or fewer.")); return; }
      onCreateTask({ title: title.trim(), detail: detail.trim(), dueAt: dueAt.toISOString(), reminderOffsets: normalizeTaskReminderOffsets(offsets, isPremium), location: taskLocation, ifThenPlan, estimatedPomodoros, project: project.trim() || undefined, tags });
      onClose();
      return;
    }
    onCreateHabit({ title: title.trim(), detail: detail.trim(), frequency, reminderTimes: reminderTimes.map((time) => time.toISOString()), ifThenPlan });
    onClose();
  };

  const isTask = mode === "task";
  const habitTarget = habitDailyTarget(reminderTimes.map((time) => time.toISOString()), isPremium);

  return <Modal visible={mode !== null} transparent animationType="slide" onRequestClose={onClose}>
    <View style={styles.backdrop}>
      <View style={styles.sheet}>
        <View style={styles.head}>
          <View style={styles.icon}><MaterialIcons name={isTask ? "task-alt" : "local-fire-department"} size={22} color={colors.cyan} /></View>
          <View style={{ flex: 1 }}><Text style={styles.title}>{isTask ? t("مهمة بتذكيرات ذكية", "Task with smart reminders") : t("عادة بإيقاع مرن", "Habit with a flexible rhythm")}</Text><Text style={styles.subtitle}>{isTask ? t("اختر الموعد والتذكيرات المناسبة.", "Choose its date, time, and reminders.") : t("اختر تكرار العادة ومواعيدها.", "Choose its recurrence and reminder times.")}</Text></View>
          <Pressable onPress={onClose} style={styles.close}><MaterialIcons name="close" size={20} color={colors.muted} /></Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextInput value={title} onChangeText={setTitle} maxLength={120} placeholder={t("عنوان واضح", "Clear title")} placeholderTextColor={colors.muted} style={styles.input} textAlign={isArabic ? "right" : "left"} />
          <TextInput value={detail} onChangeText={setDetail} maxLength={500} multiline placeholder={t("تفاصيل اختيارية تساعدك على التنفيذ", "Optional details that make it actionable")} placeholderTextColor={colors.muted} style={[styles.input, styles.details]} textAlign={isArabic ? "right" : "left"} textAlignVertical="top" />
          {isTask ? <View style={styles.trackingCard}><View style={styles.ifThenHead}><MaterialIcons name="folder-special" size={17} color={colors.cyan} /><View style={{ flex: 1 }}><Text style={styles.ifThenTitle}>{t("تتبع وقت التركيز", "Focus time tracking")}</Text><Text style={styles.ifThenSubtitle}>{t("اختياري: نظّم المهمة داخل مشروع أو وسوم.", "Optional: organize this task by project or tags.")}</Text></View></View><TextInput value={project} onChangeText={setProject} maxLength={120} placeholder={t("المشروع: مثال، إطلاق الموقع", "Project: e.g., Website launch")} placeholderTextColor={colors.muted} style={styles.ifThenInput} textAlign={isArabic ? "right" : "left"} /><TextInput value={tagsText} onChangeText={setTagsText} maxLength={420} placeholder={t("الوسوم مفصولة بفاصلة: عمل، عميق", "Comma-separated tags: work, deep") } placeholderTextColor={colors.muted} style={styles.ifThenInput} textAlign={isArabic ? "right" : "left"} /></View> : null}
          <View style={styles.ifThenCard}><View style={styles.ifThenHead}><MaterialIcons name="shield" size={17} color={colors.warning} /><View style={{ flex: 1 }}><Text style={styles.ifThenTitle}>{t("خطة الطوارئ البديلة", "If-Then fallback plan")}</Text><Text style={styles.ifThenSubtitle}>{t("اختيارية: اجعل العودة أسهل إذا ظهر عائق.", "Optional: make recovery easier when an obstacle appears.")}</Text></View></View><TextInput value={ifThenCondition} onChangeText={setIfThenCondition} maxLength={180} placeholder={t("إذا / العائق المحتمل: لو شعرت بالإرهاق…", "If / likely obstacle: If I feel tired…")} placeholderTextColor={colors.muted} style={styles.ifThenInput} textAlign={isArabic ? "right" : "left"} /><TextInput value={ifThenAction} onChangeText={setIfThenAction} maxLength={220} placeholder={t("فإن / الإجراء البديل: سأكتفي بـ 5 دقائق…", "Then / alternative: I will do just 5 minutes…")} placeholderTextColor={colors.muted} style={styles.ifThenInput} textAlign={isArabic ? "right" : "left"} /></View>
          {isTask ? <>
            <SectionLabel text={t("موعد المهمة", "Task due time")} />
            <NativeDateTimePicker label={t("التاريخ", "Date")} value={dueAt} mode="date" onChange={setDueAt} minimumDate={new Date()} isArabic={isArabic} />
            <NativeDateTimePicker label={t("الوقت", "Time")} value={dueAt} mode="time" onChange={setDueAt} isArabic={isArabic} />
            <View style={styles.pomodoroCard}><View style={styles.pomodoroHead}><MaterialIcons name="timer" size={18} color={colors.coral} /><View style={{ flex: 1 }}><Text style={styles.pomodoroTitle}>{t("جلسات التركيز المقدّرة", "Estimated Pomodoros")}</Text><Text style={styles.pomodoroSubtitle}>{t("كل جلسة 25 دقيقة، ويمكن تمديدها لاحقًا.", "Each session is 25 minutes; you can extend later.")}</Text></View></View><View style={styles.pomodoroControls}><Pressable onPress={() => setEstimatedPomodoros((current) => Math.max(1, current - 1))} style={styles.pomodoroButton}><MaterialIcons name="remove" size={19} color={colors.ink} /></Pressable><Text style={styles.pomodoroCount}>🍅 {estimatedPomodoros}</Text><Pressable onPress={() => setEstimatedPomodoros((current) => Math.min(99, current + 1))} style={styles.pomodoroButton}><MaterialIcons name="add" size={19} color={colors.ink} /></Pressable></View></View>
            <View style={styles.labelRow}><SectionLabel text={t("اختَر التذكيرات", "Choose reminders")} /><Text style={styles.limit}>{offsets.length}/{taskReminderLimit(isPremium)}</Text></View>
            <View style={styles.optionGrid}>{TASK_REMINDER_OPTIONS.map((option) => <Choice key={option.id} selected={offsets.includes(option.id)} label={isArabic ? option.labelAr : option.labelEn} onPress={() => toggleOffset(option.id)} />)}</View>
            <Pressable onPress={() => { void onCaptureTaskLocation().then((location) => { if (location) { setTaskLocation(location); setMessage(t(`تم ربط المهمة بـ ${location.label} ضمن نصف قطر ${location.radius}م.`, `Task linked to ${location.label} within ${location.radius}m.`)); } else setMessage(t("تعذر الحصول على الموقع. اسمح بإذن الموقع وجرب مرة أخرى.", "Could not get your location. Allow location access and try again.")); }); }} style={[styles.addTime, taskLocation && { borderColor: colors.emerald, backgroundColor: "rgba(79,225,168,0.10)" }]}><MaterialIcons name={taskLocation ? "location-on" : "add-location-alt"} size={18} color={taskLocation ? colors.emerald : colors.cyan} /><Text style={[styles.addTimeText, { color: taskLocation ? colors.emerald : colors.cyan }]}>{taskLocation ? t("تم ربط الموقع الحالي", "Current location linked") : t("ربط المهمة بموقعي الحالي", "Link task to my current location")}</Text></Pressable>
            {!isPremium ? <PremiumHint text={t("المجاني: تذكيران من الخيارات الخمسة لكل مهمة.", "Free: choose two of five reminders per task.")} /> : null}
          </> : <>
            <SectionLabel text={t("تكرار العادة", "Habit recurrence")} />
            <View style={styles.optionGrid}>{(["daily", "weekly", "monthly", "yearly"] as HabitFrequency[]).map((option) => <Choice key={option} selected={frequency === option} label={option === "daily" ? t("يومي", "Daily") : option === "weekly" ? t("أسبوعي", "Weekly") : option === "monthly" ? t("شهري", "Monthly") : t("سنوي", "Yearly")} onPress={() => setFrequency(option)} />)}</View>
            <View style={styles.labelRow}><SectionLabel text={t("مواعيد التذكير", "Reminder times")} /><Text style={styles.limit}>{habitTarget}× {t("يوميًا", "daily")}</Text></View>
            {reminderTimes.map((time, index) => <View key={`${time.getTime()}-${index}`} style={styles.timeRow}><View style={{ flex: 1 }}><NativeDateTimePicker label={index === 0 ? t("التاريخ", "Date") : t(`الموعد ${index + 1}`, `Time ${index + 1}`)} value={time} mode={index === 0 ? "date" : "time"} onChange={(next) => setReminderTimes((current) => current.map((item, itemIndex) => itemIndex === index ? next : item))} minimumDate={new Date()} isArabic={isArabic} /></View>{index === 0 ? <NativeDateTimePicker label={t("الوقت", "Time")} value={time} mode="time" onChange={(next) => setReminderTimes((current) => current.map((item, itemIndex) => itemIndex === index ? next : item))} isArabic={isArabic} /> : <Pressable onPress={() => setReminderTimes((current) => current.filter((_, itemIndex) => itemIndex !== index))} style={styles.remove}><MaterialIcons name="remove-circle-outline" size={21} color={colors.coral} /></Pressable>}</View>)}
            <Pressable onPress={addHabitTime} style={styles.addTime}><MaterialIcons name="add-alarm" size={18} color={isPremium ? colors.cyan : colors.warning} /><Text style={[styles.addTimeText, { color: isPremium ? colors.cyan : colors.warning }]}>{isPremium ? t("إضافة موعد آخر اليوم", "Add another time today") : t("عدة مرات يوميًا متاحة في Pro", "Multiple daily times are in Pro")}</Text></Pressable>
          </>}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <Pressable onPress={submit} style={({ pressed }) => [styles.submit, pressed && { opacity: 0.8 }]}><MaterialIcons name={isTask ? "event-available" : "done"} size={19} color={colors.canvas} /><Text style={styles.submitText}>{isTask ? t("إضافة وجدولة المهمة", "Add & schedule task") : t("إضافة العادة", "Add habit")}</Text></Pressable>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

function SectionLabel({ text }: { text: string }) { return <Text style={styles.sectionLabel}>{text}</Text>; }
function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={({ pressed }) => [styles.choice, selected && styles.choiceSelected, pressed && { opacity: 0.7 }]}><MaterialIcons name={selected ? "check-circle" : "radio-button-unchecked"} size={16} color={selected ? colors.cyan : colors.muted} /><Text style={[styles.choiceText, selected && { color: colors.cyan }]}>{label}</Text></Pressable>; }
function PremiumHint({ text }: { text: string }) { return <View style={styles.hint}><MaterialIcons name="workspace-premium" size={16} color={colors.warning} /><Text style={styles.hintText}>{text}</Text></View>; }

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.72)", justifyContent: "flex-end" },
  sheet: { maxHeight: "92%", backgroundColor: colors.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  head: { flexDirection: "row", gap: 10, alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.07)" },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(56,216,255,0.13)" },
  title: { color: colors.ink, fontWeight: "900", fontSize: 15 }, subtitle: { color: colors.muted, fontSize: 10, marginTop: 3 },
  close: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: "rgba(255,255,255,0.05)" },
  content: { padding: 16, gap: 10, paddingBottom: 30 }, input: { minHeight: 44, color: colors.ink, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 11, backgroundColor: colors.canvas, fontSize: 12 }, details: { minHeight: 78, paddingTop: 10 },
  sectionLabel: { color: colors.ink, fontSize: 11, fontWeight: "900", marginTop: 4, textAlign: "right" }, labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 }, limit: { color: colors.cyan, fontSize: 10, fontWeight: "900" },
  optionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, choice: { minHeight: 34, paddingHorizontal: 9, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", borderRadius: 9 }, choiceSelected: { backgroundColor: "rgba(56,216,255,0.12)", borderColor: "rgba(56,216,255,0.65)" }, choiceText: { color: colors.muted, fontSize: 9, fontWeight: "800" },
  hint: { flexDirection: "row", alignItems: "center", gap: 6, padding: 9, backgroundColor: "rgba(255,195,107,0.08)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,195,107,0.22)" }, hintText: { color: colors.warning, flex: 1, fontSize: 9, lineHeight: 14 },
  pomodoroCard: { gap: 9, padding: 10, borderRadius: 13, backgroundColor: "rgba(255,122,118,0.08)", borderWidth: 1, borderColor: "rgba(255,122,118,0.24)" }, pomodoroHead: { flexDirection: "row", alignItems: "center", gap: 7 }, pomodoroTitle: { color: colors.ink, fontSize: 10, fontWeight: "900", textAlign: "right" }, pomodoroSubtitle: { color: colors.muted, fontSize: 9, marginTop: 2, textAlign: "right" }, pomodoroControls: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 14 }, pomodoroButton: { width: 34, height: 34, borderRadius: 11, backgroundColor: "rgba(255,122,118,0.18)", alignItems: "center", justifyContent: "center" }, pomodoroCount: { color: colors.coral, fontWeight: "900", minWidth: 65, textAlign: "center", fontSize: 14 },
  ifThenCard: { gap: 8, padding: 10, borderRadius: 13, backgroundColor: "rgba(255,195,107,0.07)", borderWidth: 1, borderColor: "rgba(255,195,107,0.24)" }, ifThenHead: { flexDirection: "row", alignItems: "center", gap: 7 }, ifThenTitle: { color: colors.warning, fontSize: 10, fontWeight: "900", textAlign: "right" }, ifThenSubtitle: { color: colors.muted, fontSize: 9, marginTop: 2, textAlign: "right" }, ifThenInput: { minHeight: 40, color: colors.ink, borderWidth: 1, borderColor: "rgba(255,195,107,0.22)", borderRadius: 10, paddingHorizontal: 10, backgroundColor: colors.canvas, fontSize: 10 },
  trackingCard: { gap: 8, padding: 10, borderRadius: 13, backgroundColor: "rgba(56,216,255,0.07)", borderWidth: 1, borderColor: "rgba(56,216,255,0.24)" },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 7 }, remove: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,122,118,0.09)" },
  addTime: { minHeight: 40, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 11, borderWidth: 1, borderColor: "rgba(56,216,255,0.32)", backgroundColor: "rgba(56,216,255,0.07)" }, addTimeText: { fontWeight: "900", fontSize: 10 },
  message: { color: colors.warning, backgroundColor: "rgba(255,195,107,0.08)", borderRadius: 9, padding: 9, fontSize: 10, lineHeight: 14, textAlign: "right" },
  submit: { minHeight: 47, marginTop: 3, borderRadius: 13, backgroundColor: colors.emerald, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 }, submitText: { color: colors.canvas, fontSize: 12, fontWeight: "900" },
});
