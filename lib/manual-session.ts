import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export type ManualProfileSession = {
  id: string;
  fullName: string;
  birthDate: string | Date;
  email: string;
  phone: string;
  secondaryContact: string | null;
  telegramLinked?: boolean;
  manualAdminToken?: string;
};

const SESSION_KEY = "omni-life.manual-profile";
const WELCOME_KEY = "omni-life.welcome-seen";

async function setValue(key: string, value: string) {
  if (Platform.OS === "web") {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getValue(key: string) {
  if (Platform.OS === "web") {
    const persistent = localStorage.getItem(key);
    if (persistent) return persistent;
    const legacy = sessionStorage.getItem(key);
    if (legacy) {
      localStorage.setItem(key, legacy);
      sessionStorage.removeItem(key);
    }
    return legacy;
  }
  return SecureStore.getItemAsync(key);
}

async function removeValue(key: string) {
  if (Platform.OS === "web") {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function loadManualProfile() {
  const raw = await getValue(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ManualProfileSession;
  } catch {
    await removeValue(SESSION_KEY);
    return null;
  }
}

export async function saveManualProfile(profile: ManualProfileSession) {
  await setValue(SESSION_KEY, JSON.stringify(profile));
}

export async function clearManualProfile() {
  await removeValue(SESSION_KEY);
}

export async function loadWelcomeSeen() {
  if (Platform.OS === "web") return localStorage.getItem(WELCOME_KEY) === "true";
  return (await SecureStore.getItemAsync(WELCOME_KEY)) === "true";
}

export async function markWelcomeSeen() {
  if (Platform.OS === "web") {
    localStorage.setItem(WELCOME_KEY, "true");
    return;
  }
  await SecureStore.setItemAsync(WELCOME_KEY, "true");
}
