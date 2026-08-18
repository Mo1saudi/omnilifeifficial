import { useEffect } from "react";

import { handleLastOmniNotificationResponse, observeOmniNotificationResponses } from "@/lib/omni-notifications";
import type { OmniNotificationTarget } from "@/lib/notification-routing";

export function OmniNotificationRoutingBridge({ onTarget }: { onTarget: (target: OmniNotificationTarget) => void }) {
  useEffect(() => {
    void handleLastOmniNotificationResponse(onTarget);
    return observeOmniNotificationResponses(onTarget);
  }, [onTarget]);

  return null;
}
