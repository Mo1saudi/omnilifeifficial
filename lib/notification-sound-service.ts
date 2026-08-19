import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export type NotificationSoundSection = "tasks" | "habits" | "finance" | "persona" | "evening" | "admin";
export type SoundPreferences = { useCustomSounds: boolean };

export const SOUND_PREFERENCES_STORAGE_KEY = "omni-life:notification-sounds:v1";
export const DEFAULT_SOUND_PREFERENCES: SoundPreferences = { useCustomSounds: true };

const SOUND_SIGNATURES: Record<NotificationSoundSection, { channelId: string; channelName: string; fileName: string; vibration: number[]; asset: number }> = {
  tasks: { channelId: "omni-life-tasks", channelName: "OMNI LIFE · Tasks & focus", fileName: "sound_tasks.wav", vibration: [0, 90, 70, 90], asset: require("@/assets/audio/sound_tasks.wav") },
  habits: { channelId: "omni-life-habits", channelName: "OMNI LIFE · Habits", fileName: "sound_habits.wav", vibration: [0, 80, 90, 120], asset: require("@/assets/audio/sound_habits.wav") },
  finance: { channelId: "omni-life-finance", channelName: "OMNI LIFE · Finance", fileName: "sound_finance.wav", vibration: [0, 60, 70, 60], asset: require("@/assets/audio/sound_finance.wav") },
  persona: { channelId: "omni-life-persona", channelName: "OMNI LIFE · Advisor", fileName: "sound_persona.wav", vibration: [0, 70, 130], asset: require("@/assets/audio/sound_persona.wav") },
  evening: { channelId: "omni-life-evening", channelName: "OMNI LIFE · Evening closure", fileName: "sound_evening.wav", vibration: [0, 55, 180], asset: require("@/assets/audio/sound_evening.wav") },
  admin: { channelId: "omni-life-admin", channelName: "OMNI LIFE · Administration", fileName: "sound_admin.wav", vibration: [0, 110, 90, 110], asset: require("@/assets/audio/sound_admin.wav") },
};

let activePreferences: SoundPreferences = DEFAULT_SOUND_PREFERENCES;

export function getNotificationSoundSection(section?: NotificationSoundSection): NotificationSoundSection { return section ?? "tasks"; }
export function getSoundFile(section: NotificationSoundSection) { return activePreferences.useCustomSounds ? SOUND_SIGNATURES[section].fileName : "default"; }
export function getSoundChannel(section: NotificationSoundSection) { return `${SOUND_SIGNATURES[section].channelId}-${activePreferences.useCustomSounds ? "custom" : "system"}`; }

export async function loadSoundPreferences(): Promise<SoundPreferences> {
  const stored = await AsyncStorage.getItem(SOUND_PREFERENCES_STORAGE_KEY);
  try { activePreferences = { ...DEFAULT_SOUND_PREFERENCES, ...(stored ? JSON.parse(stored) : {}) }; } catch { activePreferences = DEFAULT_SOUND_PREFERENCES; }
  await configureNotificationSoundChannels(activePreferences.useCustomSounds);
  return activePreferences;
}

export async function saveSoundPreferences(next: SoundPreferences) {
  activePreferences = next;
  await AsyncStorage.setItem(SOUND_PREFERENCES_STORAGE_KEY, JSON.stringify(next));
  await configureNotificationSoundChannels(next.useCustomSounds);
}

export async function configureNotificationSoundChannels(useCustomSounds = activePreferences.useCustomSounds) {
  activePreferences = { useCustomSounds };
  if (Platform.OS !== "android") return;
  await Promise.all(Object.values(SOUND_SIGNATURES).map((signature) => Notifications.setNotificationChannelAsync(`${signature.channelId}-${useCustomSounds ? "custom" : "system"}`, {
    name: signature.channelName,
    description: "Section-specific OMNI LIFE notification channel",
    importance: Notifications.AndroidImportance.MAX,
    sound: useCustomSounds ? signature.fileName : "default",
    enableVibrate: true,
    vibrationPattern: signature.vibration,
    enableLights: true,
    lightColor: "#38D8FF",
    showBadge: true,
  })));
}

export async function previewNotificationSound(section: NotificationSoundSection) {
  await setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  const player = createAudioPlayer(SOUND_SIGNATURES[section].asset);
  player.seekTo(0);
  player.play();
  setTimeout(() => player.remove(), 3_100);
}

export const SECTION_SOUND_SIGNATURES = SOUND_SIGNATURES;
