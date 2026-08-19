import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import { buildOmniNotificationRoute, parseOmniNotificationTarget, supportsNativeNotifications, type OmniNotificationTarget } from "@/lib/notification-routing";

export const OMNI_HIGH_PRIORITY_CHANNEL = "omni-life-high-priority";

export type OmniNotificationInput = {
  title: string;
  body: string;
  target: OmniNotificationTarget;
  badge?: number;
};

export type OmniNotificationPermission = "granted" | "denied" | "unsupported";
export type HabitReminderRepeat = "once" | "daily" | "weekly" | "monthly" | "yearly";

if (supportsNativeNotifications(Platform.OS)) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    }),
  });
}

export async function configureOmniNotificationChannel() {
  if (Platform.OS !== "android") return null;

  return Notifications.setNotificationChannelAsync(OMNI_HIGH_PRIORITY_CHANNEL, {
    name: "OMNI LIFE High Priority",
    description: "Critical task and habit reminders from OMNI LIFE",
    importance: Notifications.AndroidImportance.MAX,
    sound: "default",
    enableVibrate: true,
    vibrationPattern: [0, 250, 160, 250],
    enableLights: true,
    lightColor: "#38D8FF",
    showBadge: true,
  });
}

export async function requestOmniNotificationPermissions(): Promise<OmniNotificationPermission> {
  if (Platform.OS === "web") return "unsupported";
  await configureOmniNotificationChannel();

  const existing = await Notifications.getPermissionsAsync();
  let permissions = existing;
  if (!existing.granted) {
    permissions = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
  }

  const iOSAuthorized = Platform.OS !== "ios" || permissions.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED || permissions.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL || permissions.ios?.status === Notifications.IosAuthorizationStatus.EPHEMERAL;
  return permissions.granted && iOSAuthorized ? "granted" : "denied";
}

function notificationContent({ title, body, target, badge = 1 }: OmniNotificationInput): Notifications.NotificationContentInput {
  return {
    title,
    body,
    sound: "default",
    badge,
    color: "#38D8FF",
    priority: Notifications.AndroidNotificationPriority.MAX,
    interruptionLevel: "timeSensitive",
    data: {
      target,
      url: buildOmniNotificationRoute(target),
    },
  };
}

export async function sendInstantHighPriorityNotification(input: OmniNotificationInput) {
  const permission = await requestOmniNotificationPermissions();
  if (permission !== "granted") return null;

  return Notifications.scheduleNotificationAsync({
    content: notificationContent(input),
    trigger: Platform.OS === "android" ? { channelId: OMNI_HIGH_PRIORITY_CHANNEL } : null,
  });
}

export async function scheduleHighPriorityNotification(input: OmniNotificationInput, scheduledAt: Date) {
  const permission = await requestOmniNotificationPermissions();
  if (permission !== "granted") return null;
  if (scheduledAt.getTime() <= Date.now()) throw new Error("The notification time must be in the future.");

  return Notifications.scheduleNotificationAsync({
    content: notificationContent(input),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: scheduledAt,
      ...(Platform.OS === "android" ? { channelId: OMNI_HIGH_PRIORITY_CHANNEL } : {}),
    },
  });
}

/** Schedules a habit reminder once, every day at the selected time, or every week on the selected weekday and time. */
export async function scheduleHabitReminderNotification(input: OmniNotificationInput, scheduledAt: Date, repeat: HabitReminderRepeat) {
  const permission = await requestOmniNotificationPermissions();
  if (permission !== "granted") return null;
  if (repeat === "once" && scheduledAt.getTime() <= Date.now()) throw new Error("The notification time must be in the future.");

  const channel = Platform.OS === "android" ? { channelId: OMNI_HIGH_PRIORITY_CHANNEL } : {};
  if (repeat === "daily") {
    return Notifications.scheduleNotificationAsync({
      content: notificationContent(input),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: scheduledAt.getHours(),
        minute: scheduledAt.getMinutes(),
        ...channel,
      },
    });
  }
  if (repeat === "weekly") {
    return Notifications.scheduleNotificationAsync({
      content: notificationContent(input),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: scheduledAt.getDay() + 1,
        hour: scheduledAt.getHours(),
        minute: scheduledAt.getMinutes(),
        ...channel,
      },
    });
  }
  if (repeat === "monthly") {
    return Notifications.scheduleNotificationAsync({
      content: notificationContent(input),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
        day: scheduledAt.getDate(),
        hour: scheduledAt.getHours(),
        minute: scheduledAt.getMinutes(),
        ...channel,
      },
    });
  }
  if (repeat === "yearly") {
    return Notifications.scheduleNotificationAsync({
      content: notificationContent(input),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.YEARLY,
        month: scheduledAt.getMonth() + 1,
        day: scheduledAt.getDate(),
        hour: scheduledAt.getHours(),
        minute: scheduledAt.getMinutes(),
        ...channel,
      },
    });
  }
  return Notifications.scheduleNotificationAsync({
    content: notificationContent(input),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: scheduledAt,
      ...channel,
    },
  });
}

export function observeOmniNotificationResponses(onTarget: (target: OmniNotificationTarget) => void) {
  if (!supportsNativeNotifications(Platform.OS)) return () => undefined;
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const target = parseOmniNotificationTarget(response.notification.request.content.data);
    if (target) onTarget(target);
  });
  return () => subscription.remove();
}

export async function handleLastOmniNotificationResponse(onTarget: (target: OmniNotificationTarget) => void) {
  if (!supportsNativeNotifications(Platform.OS)) return;
  const response = await Notifications.getLastNotificationResponseAsync();
  const target = parseOmniNotificationTarget(response?.notification.request.content.data);
  if (target) onTarget(target);
  if (response) await Notifications.clearLastNotificationResponseAsync();
}
