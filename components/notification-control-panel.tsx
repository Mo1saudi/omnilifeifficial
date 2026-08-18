import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { configureOmniNotificationChannel, requestOmniNotificationPermissions, scheduleHighPriorityNotification, sendInstantHighPriorityNotification } from "@/lib/omni-notifications";

type Props = { t: (ar: string, en: string) => string; onStatus: (message: string) => void };

const colors = { cyan: "#38D8FF", emerald: "#4FE1A8", muted: "#91A4B9", card: "#101F33", ink: "#F2F7FC" };

export function NotificationControlPanel({ t, onStatus }: Props) {
  const [busy, setBusy] = useState(false);

  const perform = async (action: () => Promise<string>) => {
    setBusy(true);
    try {
      onStatus(await action());
    } catch {
      onStatus(t("حدث خطأ أثناء إعداد التنبيه. تحقق من إعدادات الجهاز.", "An alert setup error occurred. Check device settings."));
    } finally {
      setBusy(false);
    }
  };

  const requestAccess = () => perform(async () => {
    await configureOmniNotificationChannel();
    const result = await requestOmniNotificationPermissions();
    return result === "granted" ? t("تم تفعيل إشعارات OMNI LIFE عالية الأولوية.", "OMNI LIFE high-priority alerts are enabled.") : result === "unsupported" ? t("اختبر الإشعارات على هاتف فعلي.", "Test notifications on a physical phone.") : t("لم يتم منح إذن الإشعارات. فعّله من إعدادات الهاتف.", "Notification permission was not granted. Enable it in phone settings.");
  });

  const sendTaskAlert = () => perform(async () => {
    const identifier = await sendInstantHighPriorityNotification({
      title: t("OMNI LIFE · مهمة ذات أولوية", "OMNI LIFE · Priority task"),
      body: t("ابدأ الآن: مراجعة خطة الربع القادم", "Start now: review the quarterly plan"),
      target: { kind: "task", id: "t1" },
    });
    return identifier ? t("أُرسل التنبيه عالي الأولوية للمهمة الآن.", "High-priority task alert sent now.") : t("فعّل الإذن أولًا لإرسال التنبيه.", "Enable permission before sending the alert.");
  });

  const scheduleHabitAlert = () => perform(async () => {
    const identifier = await scheduleHighPriorityNotification({
      title: t("OMNI LIFE · تذكير عادة", "OMNI LIFE · Habit reminder"),
      body: t("بعد 5 دقائق: مشي الصباح", "In five minutes: morning walk"),
      target: { kind: "habit", id: "h1" },
    }, new Date(Date.now() + 5 * 60 * 1000));
    return identifier ? t("تمت جدولة تذكير العادة بعد 5 دقائق.", "Habit reminder scheduled for five minutes from now.") : t("فعّل الإذن أولًا لجدولة التذكير.", "Enable permission before scheduling the reminder.");
  });

  return <View style={styles.card}>
    <View style={styles.titleRow}><MaterialIcons name="notifications-active" size={21} color={colors.cyan} /><View style={{ flex: 1 }}><Text style={styles.title}>{t("محرك الأولوية الفورية", "Instant priority engine")}</Text><Text style={styles.caption}>{t("قناة MAX وصوت واهتزاز وشارة، مع توجيه عند الضغط.", "MAX channel, sound, vibration, badge, and tap routing.")}</Text></View></View>
    <View style={styles.actions}>
      <Control label={t("تفعيل الإذن", "Enable alerts")} icon="notifications-active" onPress={requestAccess} disabled={busy} />
      <Control label={t("مهمة الآن", "Task now")} icon="bolt" onPress={sendTaskAlert} disabled={busy} tone="emerald" />
      <Control label={t("عادة بعد 5 د", "Habit in 5m")} icon="schedule" onPress={scheduleHabitAlert} disabled={busy} />
    </View>
  </View>;
}

function Control({ label, icon, onPress, disabled, tone = "cyan" }: { label: string; icon: keyof typeof MaterialIcons.glyphMap; onPress: () => void; disabled: boolean; tone?: "cyan" | "emerald" }) {
  const color = tone === "emerald" ? colors.emerald : colors.cyan;
  return <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.button, { borderColor: `${color}88`, backgroundColor: `${color}14` }, (pressed || disabled) && styles.pressed]}><MaterialIcons name={icon} size={15} color={color} /><Text style={[styles.buttonText, { color }]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: "rgba(56,216,255,0.28)", borderRadius: 16, padding: 13, gap: 11, marginTop: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  title: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  caption: { color: colors.muted, fontSize: 10, lineHeight: 14, marginTop: 2 },
  actions: { flexDirection: "row", gap: 6 },
  button: { flex: 1, minHeight: 33, paddingHorizontal: 5, borderRadius: 9, borderWidth: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 3 },
  buttonText: { fontSize: 9, fontWeight: "900" },
  pressed: { opacity: 0.65, transform: [{ scale: 0.98 }] },
});
