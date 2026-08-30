import { useEffect } from "react";
import { Platform } from "react-native";

import { handleLastOmniNotificationResponse, observeOmniNotificationResponses } from "@/lib/omni-notifications";
import type { CampaignLinkClick, OmniNotificationTarget } from "@/lib/notification-routing";

export function OmniNotificationRoutingBridge({ onTarget, onCampaignLinkClick }: { onTarget: (target: OmniNotificationTarget) => void; onCampaignLinkClick?: (click: CampaignLinkClick) => void }) {
  useEffect(() => {
    if (Platform.OS === "web") return;
    void handleLastOmniNotificationResponse(onTarget, onCampaignLinkClick);
    const responseSubscription = observeOmniNotificationResponses(onTarget, onCampaignLinkClick);
    return () => {
      responseSubscription();
    };
  }, [onCampaignLinkClick, onTarget]);

  return null;
}
