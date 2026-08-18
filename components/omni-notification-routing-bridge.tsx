import { useEffect } from "react";
import { Platform } from "react-native";

import { handleLastOmniNotificationResponse, observeOmniNotificationResponses } from "@/lib/omni-notifications";
import type { OmniNotificationTarget } from "@/lib/notification-routing";

export function OmniNotificationRoutingBridge({ onTarget }: { onTarget: (target: OmniNotificationTarget) => void }) {
  useEffect(() => {
    if (Platform.OS === "web") return;
    void handleLastOmniNotificationResponse(onTarget);
    return observeOmniNotificationResponses(onTarget);
  }, [onTarget]);

  return null;
}
