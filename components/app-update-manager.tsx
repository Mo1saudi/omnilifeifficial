import * as Updates from "expo-updates";
import { useEffect } from "react";
import { Alert, Platform } from "react-native";
import { shouldCheckForInAppUpdate } from "@/lib/app-update-policy";

const UPDATE_CHECK_DELAY_MS = 1500;

/**
 * Checks only in compatible native release builds. The update is downloaded and
 * applied solely after the user selects "Update now"; web and development builds
 * keep their normal startup behavior.
 */
export function AppUpdateManager() {
  useEffect(() => {
    if (!shouldCheckForInAppUpdate(Platform.OS, Updates.isEnabled)) return;

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const applyUpdate = async () => {
      try {
        await Updates.fetchUpdateAsync();
        if (active) await Updates.reloadAsync();
      } catch {
        if (active) {
          Alert.alert(
            "تعذّر إكمال التحديث",
            "تحقق من اتصال الإنترنت ثم حاول مرة أخرى عند فتح التطبيق.",
          );
        }
      }
    };

    const checkForUpdate = async () => {
      try {
        const update = await Updates.checkForUpdateAsync();
        if (!active || !update.isAvailable) return;

        Alert.alert(
          "يوجد تحديث جديد",
          "يتوفر إصدار أحدث متوافق مع تطبيق OMNI LIFE. حدّثه الآن لتطبيق التحسينات.",
          [
            { text: "لاحقًا", style: "cancel" },
            { text: "تحديث الآن", onPress: () => { void applyUpdate(); } },
          ],
          { cancelable: true },
        );
      } catch {
        // Updates are intentionally silent when offline, disabled, or running in a development build.
      }
    };

    timer = setTimeout(() => { void checkForUpdate(); }, UPDATE_CHECK_DELAY_MS);
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}
