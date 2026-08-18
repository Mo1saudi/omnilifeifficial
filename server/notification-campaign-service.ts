import * as db from "./db";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

type ExpoTicket = { status: "ok" | "error"; id?: string; message?: string; details?: { error?: string } };
type ExpoResponse = { data?: ExpoTicket[]; errors?: Array<{ message?: string }> };

function chunks<T>(items: T[], size: number) {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

/** Sends a campaign only to active, opted-in devices and records Expo acceptance tickets per device. */
export async function dispatchNotificationCampaign(campaignId: number) {
  const campaign = await db.getNotificationCampaign(campaignId);
  if (!campaign) throw new Error("Campaign not found");
  if (campaign.status === "sent" || campaign.status === "cancelled" || campaign.status === "sending") return { skipped: campaign.status, accepted: 0, failed: 0 };

  await db.updateNotificationCampaign(campaign.id, { status: "sending" });
  const devices = await db.listActiveNotificationDevices(campaign.audience);
  let accepted = 0;
  let failed = 0;
  try {
    for (const batch of chunks(devices, 100)) {
      const payload = batch.map((device) => ({
        to: device.expoPushToken,
        title: campaign.title,
        body: campaign.body,
        sound: "default",
        priority: campaign.category === "announcement" ? "high" : "default",
        data: { campaignId: campaign.id, category: campaign.category, url: "/?screen=notifications" },
      }));
      const response = await fetch(EXPO_PUSH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25_000),
      });
      const body = await response.json().catch(() => ({})) as ExpoResponse;
      if (!response.ok || !body.data) throw new Error(body.errors?.[0]?.message ?? `Expo Push request failed (${response.status})`);

      await Promise.all(batch.map(async (device, index) => {
        const ticket = body.data?.[index];
        if (ticket?.status === "ok") {
          accepted += 1;
          return db.createNotificationCampaignDelivery({ campaignId: campaign.id, deviceId: device.id, expoTicketId: ticket.id ?? null, status: "accepted" });
        }
        failed += 1;
        const error = ticket?.details?.error ?? ticket?.message ?? "Expo rejected the notification";
        if (error === "DeviceNotRegistered") await db.deactivateNotificationDevice(device.id);
        return db.createNotificationCampaignDelivery({ campaignId: campaign.id, deviceId: device.id, status: error === "DeviceNotRegistered" ? "invalid_token" : "failed", error });
      }));
    }
    await db.updateNotificationCampaign(campaign.id, { status: "sent", sentAt: new Date() });
    return { accepted, failed, recipients: devices.length };
  } catch (error) {
    await db.updateNotificationCampaign(campaign.id, { status: "failed" });
    throw error;
  }
}
